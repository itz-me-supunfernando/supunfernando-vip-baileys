// @ts-nocheck
/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import { EventEmitter } from 'node:events';
import { Voip } from './index.js';

/**
 * Simple async-safe concurrency semaphore for per-bot and global call limits.
 */
export class CallConcurrencyLimiter {
    constructor(limit = 1) {
        this.limit = Math.max(1, Number(limit) || 1);
        this.active = 0;
        this.queue = [];
    }

    get activeCount() {
        return this.active;
    }

    tryAcquire() {
        if (this.active >= this.limit) {
            return null;
        }
        this.active += 1;
        let released = false;
        return () => {
            if (!released) {
                released = true;
                this.active = Math.max(0, this.active - 1);
                const next = this.queue.shift();
                if (next) {
                    next();
                }
            }
        };
    }

    acquire() {
        const immediate = this.tryAcquire();
        if (immediate) {
            return Promise.resolve(immediate);
        }
        return new Promise((resolve) => {
            this.queue.push(() => {
                resolve(this.tryAcquire());
            });
        });
    }
}

/**
 * Lightweight RSS memory pressure guard for constrained dynos (e.g. 512MB Heroku).
 */
export class CallMemoryGuard {
    constructor({ softLimitMb = 380, hardLimitMb = 450 } = {}) {
        this.softLimitBytes = softLimitMb * 1024 * 1024;
        this.hardLimitBytes = hardLimitMb * 1024 * 1024;
    }

    level() {
        const rss = process.memoryUsage().rss;
        if (rss >= this.hardLimitBytes) {
            return 'hard';
        }
        if (rss >= this.softLimitBytes) {
            return 'soft';
        }
        return 'ok';
    }

    isHardPressure() {
        return this.level() === 'hard';
    }
}

/**
 * Sequential or random playlist picker for call audio/video media items.
 */
export class PlaylistPicker {
    constructor(items = [], mode = 'sequential') {
        this.items = Array.isArray(items) ? [...items] : (items ? [items] : []);
        this.mode = mode === 'random' ? 'random' : 'sequential';
        this.index = 0;
    }

    get length() {
        return this.items.length;
    }

    next() {
        if (!this.items.length) {
            return undefined;
        }
        if (this.items.length === 1) {
            return this.items[0];
        }
        if (this.mode === 'random') {
            return this.items[Math.floor(Math.random() * this.items.length)];
        }
        const item = this.items[this.index % this.items.length];
        this.index = (this.index + 1) % this.items.length;
        return item;
    }
}

const normalizeCallerDigits = (jid = '') =>
    String(jid).split('@')[0].split(':')[0].replace(/\D/g, '') || String(jid).toLowerCase();

const isCallerInList = (list, call) => {
    if (!Array.isArray(list) || !list.length) {
        return false;
    }
    const candidates = new Set(
        [call.from, call.caller, call.callerPn, call.chatId]
            .filter(Boolean)
            .flatMap((v) => [String(v).toLowerCase(), normalizeCallerDigits(v)])
    );
    return list.some((entry) => {
        const clean = String(entry || '').trim().toLowerCase();
        const digits = normalizeCallerDigits(clean);
        return candidates.has(clean) || (digits.length > 0 && candidates.has(digits));
    });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randomBetween = (min, max) => {
    const lo = Math.max(0, Number(min) || 0);
    const hi = Math.max(lo, Number(max) || lo);
    return lo === hi ? lo : Math.floor(lo + Math.random() * (hi - lo + 1));
};

/**
 * High-level VoIP Auto-Answer Policy & Lifecycle Controller for `supunfernando-vip-baileys`.
 */
export class VipCallController extends EventEmitter {
    constructor(sock, options = {}) {
        super();
        if (!sock) {
            throw new TypeError('VipCallController requires a Baileys socket');
        }
        this.sock = sock;
        this.botId = options.botId || sock.user?.id || 'default';
        this.config = {
            enabled: options.enabled ?? false,
            audio: options.audio,
            video: options.video,
            playlistMode: options.playlistMode || 'sequential',
            groupPolicy: options.groupPolicy || 'reject',
            maxConcurrentCalls: options.maxConcurrentCalls ?? 1,
            globalMaxConcurrentCalls: options.globalMaxConcurrentCalls ?? 2,
            minDelayMs: options.minDelayMs ?? 1000,
            maxDelayMs: options.maxDelayMs ?? 2500,
            callerCooldownMs: options.callerCooldownMs ?? 10 * 60 * 1000,
            maxDurationMs: options.maxDurationMs ?? 60 * 1000,
            hangupOnEnd: options.hangupOnEnd ?? true,
            resolution: options.resolution || '720p',
            allowList: options.allowList,
            blockList: options.blockList,
            busyMessage: options.busyMessage,
            afterCallMessage: options.afterCallMessage,
            cooldownStore: options.cooldownStore,
            autoRecordCalls: options.autoRecordCalls ?? false,
            recordToJid: options.recordToJid,
            voicemail: options.voicemail || { enabled: false }
        };

        this.botLimiter = new CallConcurrencyLimiter(this.config.maxConcurrentCalls);
        this.globalLimiter = options.globalCallLimiter || new CallConcurrencyLimiter(this.config.globalMaxConcurrentCalls);
        this.memoryGuard = options.memoryGuard;
        this.sharedCooldowns = options.sharedCooldowns || new Map();

        this.audioPicker = new PlaylistPicker(this.config.audio, this.config.playlistMode);
        this.videoPicker = new PlaylistPicker(this.config.video, this.config.playlistMode);

        this._stats = {
            answeredTotal: 0,
            rejectedTotal: 0,
            failedTotal: 0
        };
        this._voip = null;
        this._unsubIncoming = null;
        this._onEvCall = null;
        this._destroyed = false;
    }

    updateConfig(patch = {}) {
        Object.assign(this.config, patch);
        if ('audio' in patch || 'playlistMode' in patch) {
            this.audioPicker = new PlaylistPicker(this.config.audio, this.config.playlistMode);
        }
        if ('video' in patch || 'playlistMode' in patch) {
            this.videoPicker = new PlaylistPicker(this.config.video, this.config.playlistMode);
        }
        if ('maxConcurrentCalls' in patch) {
            this.botLimiter = new CallConcurrencyLimiter(this.config.maxConcurrentCalls);
        }
    }

    setEnabled(enabled) {
        this.config.enabled = Boolean(enabled);
    }

    stats() {
        return {
            botId: this.botId,
            enabled: Boolean(this.config.enabled),
            activeBotCalls: this.botLimiter.activeCount,
            globalActiveCalls: this.globalLimiter.activeCount,
            answeredTotal: this._stats.answeredTotal,
            rejectedTotal: this._stats.rejectedTotal,
            failedTotal: this._stats.failedTotal
        };
    }

    async _hasCooldown(callerKey) {
        if (!this.config.callerCooldownMs || this.config.callerCooldownMs <= 0) {
            return false;
        }
        if (this.config.cooldownStore) {
            return Boolean(await this.config.cooldownStore.has(callerKey));
        }
        const entry = this.sharedCooldowns.get(callerKey);
        if (!entry) {
            return false;
        }
        if (Date.now() > entry.expiresAt) {
            this.sharedCooldowns.delete(callerKey);
            return false;
        }
        return true;
    }

    async _setCooldown(callerKey) {
        const ttl = this.config.callerCooldownMs;
        if (!ttl || ttl <= 0) {
            return;
        }
        if (this.config.cooldownStore) {
            await this.config.cooldownStore.set(callerKey, ttl);
            return;
        }
        this.sharedCooldowns.set(callerKey, { expiresAt: Date.now() + ttl });
    }

    async _sendBusyMessage(jid) {
        if (!this.config.busyMessage || !jid) {
            return;
        }
        const content = typeof this.config.busyMessage === 'string'
            ? { text: this.config.busyMessage }
            : this.config.busyMessage;
        await this.sock.sendMessage(jid, content).catch(() => {});
    }

    async _sendAfterCallMessage(jid) {
        if (!this.config.afterCallMessage || !jid) {
            return;
        }
        const content = typeof this.config.afterCallMessage === 'string'
            ? { text: this.config.afterCallMessage }
            : this.config.afterCallMessage;
        await this.sock.sendMessage(jid, content).catch(() => {});
    }

    async _rejectCall(callId, callerJid, reason = 'busy') {
        this._stats.rejectedTotal += 1;
        this.emit('call_rejected', { callId, caller: callerJid, reason });
        try {
            if (this._voip) {
                await this._voip.reject(callId, reason);
            } else if (typeof this.sock.rejectCall === 'function') {
                await this.sock.rejectCall(callId, callerJid);
            }
        } catch {
            // ignore reject failures on already-terminated calls
        }
        await this._sendBusyMessage(callerJid);
    }

    async _handleIncomingOffer(offer) {
        if (this._destroyed || !this.config.enabled) {
            return;
        }
        const callId = offer.id || offer.callId;
        const callerJid = offer.jid || offer.from || offer.caller || offer.creator || offer.chatId;
        const isGroup = Boolean(offer.info?.isGroup || offer.isGroup || (offer.chatId && String(offer.chatId).endsWith('@g.us')));
        const isVideo = Boolean(offer.isVideo);

        if (!callId || !callerJid) {
            return;
        }

        // Group call policy
        if (isGroup) {
            if (this.config.groupPolicy === 'ignore') {
                return;
            }
            if (this.config.groupPolicy !== 'answer') {
                await this._rejectCall(callId, callerJid, 'group_policy');
                return;
            }
        }

        // Allow / Block list checks
        if (Array.isArray(this.config.blockList) && isCallerInList(this.config.blockList, offer)) {
            await this._rejectCall(callId, callerJid, 'blocked');
            return;
        }
        if (Array.isArray(this.config.allowList) && this.config.allowList.length > 0 && !isCallerInList(this.config.allowList, offer)) {
            await this._rejectCall(callId, callerJid, 'not_allowed');
            return;
        }

        // Memory guard check
        if (this.memoryGuard?.isHardPressure?.()) {
            await this._rejectCall(callId, callerJid, 'memory_pressure');
            return;
        }

        // Cooldown check
        const cooldownKey = `${this.botId}:${normalizeCallerDigits(callerJid)}`;
        if (await this._hasCooldown(cooldownKey)) {
            await this._rejectCall(callId, callerJid, 'cooldown');
            return;
        }

        // Concurrency limits
        const releaseBot = this.botLimiter.tryAcquire();
        if (!releaseBot) {
            await this._rejectCall(callId, callerJid, 'bot_busy');
            return;
        }
        const releaseGlobal = this.globalLimiter.tryAcquire();
        if (!releaseGlobal) {
            releaseBot();
            await this._rejectCall(callId, callerJid, 'global_busy');
            return;
        }

        let durationTimer = null;
        try {
            // Natural delay before answering
            const delayMs = randomBetween(this.config.minDelayMs, this.config.maxDelayMs);
            if (delayMs > 0) {
                await sleep(delayMs);
            }
            if (this._destroyed || !this.config.enabled) {
                return;
            }

            await this._setCooldown(cooldownKey);

            const isVoicemail = Boolean(this.config.voicemail?.enabled);
            const shouldRecord = isVoicemail || Boolean(this.config.autoRecordCalls);
            const mediaItem = isVoicemail && this.config.voicemail?.greetingAudio
                ? this.config.voicemail.greetingAudio
                : isVideo
                    ? (this.videoPicker.next() ?? this.audioPicker.next() ?? 'silence')
                    : (this.audioPicker.next() ?? 'silence');

            const voipCall = await this._voip.accept(callId, mediaItem, this.config.resolution, {
                autoEndCall: isVoicemail ? false : (this.config.hangupOnEnd !== false)
            });

            this._stats.answeredTotal += 1;
            this.emit('call_answered', { callId, caller: callerJid, isVideo, voicemail: isVoicemail });

            if (shouldRecord && typeof voipCall.startRecording === 'function') {
                await voipCall.startRecording({ sock: this.sock }).catch(() => {});
            }

            const recordLimitMs = isVoicemail
                ? (this.config.voicemail?.maxRecordMs ?? this.config.maxDurationMs)
                : this.config.maxDurationMs;

            await new Promise((resolve) => {
                let settled = false;
                const done = () => {
                    if (!settled) {
                        settled = true;
                        if (durationTimer) {
                            clearTimeout(durationTimer);
                        }
                        resolve();
                    }
                };
                if (recordLimitMs > 0) {
                    durationTimer = setTimeout(() => {
                        voipCall?.end?.().catch?.(() => {});
                        done();
                    }, recordLimitMs);
                }
                voipCall.once('ended', done);
                voipCall.once('error', done);
            });

            if (shouldRecord && typeof voipCall.stopAndSendRecording === 'function') {
                const targetOwner = this.config.voicemail?.ownerJid || this.config.recordToJid || this.sock.user?.id;
                if (targetOwner) {
                    const label = isVoicemail ? '📩 *Voicemail*' : '🎙️ *Call Recording*';
                    await voipCall.stopAndSendRecording({
                        sock: this.sock,
                        to: targetOwner,
                        ptt: this.config.voicemail?.ptt !== false,
                        caption: `${label} from ${callerJid}`
                    }).catch(() => {});
                }
            }

            await this._sendAfterCallMessage(callerJid);
            this.emit('call_ended', { callId, caller: callerJid });
        } catch (err) {
            this._stats.failedTotal += 1;
            this.emit('call_failed', { callId, caller: callerJid, error: err });
        } finally {
            if (durationTimer) {
                clearTimeout(durationTimer);
            }
            releaseGlobal();
            releaseBot();
        }
    }

    async attach() {
        if (this._destroyed) {
            throw new Error('VipCallController has been destroyed');
        }
        if (this._voip) {
            return this._voip;
        }
        this._voip = new Voip(this.sock);
        await this._voip.listen();
        this._unsubIncoming = this._voip.onIncoming((offer) => {
            void this._handleIncomingOffer(offer);
        });
        return this._voip;
    }

    async destroy() {
        this._destroyed = true;
        if (this._unsubIncoming) {
            this._unsubIncoming();
            this._unsubIncoming = null;
        }
        if (this._onEvCall && this.sock?.ev?.off) {
            this.sock.ev.off('call', this._onEvCall);
            this._onEvCall = null;
        }
        this._voip = null;
        this.removeAllListeners();
    }
}

/**
 * Convenience factory to create and attach a `VipCallController` to a socket.
 */
export async function createCallAutoAnswer(sock, options = {}) {
    const controller = new VipCallController(sock, options);
    await controller.attach();
    return controller;
}

const extractCallLinkToken = (linkOrToken = '') => {
    const raw = String(linkOrToken || '').trim();
    const parts = raw.split('/').filter(Boolean);
    return parts[parts.length - 1] || raw;
};

/**
 * Place an outgoing fake video call to a number/JID and play a video file/URL in the call.
 */
export async function startFakeVideoCall(sock, numberOrJid, videoMedia, options = {}) {
    if (!sock) {
        throw new TypeError('startFakeVideoCall requires a Baileys socket');
    }
    if (!videoMedia) {
        throw new TypeError('startFakeVideoCall requires a video file path, URL, or media object');
    }
    const voip = new Voip(sock, {
        ffprobePath: options.ffprobePath,
        tmpDir: options.tmpDir,
        voipLogLevel: options.voipLogLevel
    });
    const call = await voip.call(numberOrJid, videoMedia, options.resolution || '720p', {
        autoEndCall: options.autoEndCall !== false,
        loop: Boolean(options.loop),
        startVideoOnFirst: true
    });
    if (options.autoRecord && typeof call.startRecording === 'function') {
        await call.startRecording({ sock }).catch(() => {});
        const target = options.recordToJid || sock.user?.id;
        if (target && typeof call.stopAndSendRecording === 'function') {
            call.once('ended', () => {
                void call.stopAndSendRecording({
                    sock,
                    to: target,
                    ptt: options.ptt !== false,
                    caption: `🎙️ *Outgoing Video Call Recording* (${numberOrJid})`
                }).catch(() => {});
            });
        }
    }
    return { voip, call };
}

/**
 * Create a WhatsApp audio or video call link.
 */
export async function createWhatsAppCallLink(sock, { type = 'video', startTime, timeoutMs } = {}) {
    if (!sock || typeof sock.createCallLink !== 'function') {
        throw new Error('sock.createCallLink is not available on this socket');
    }
    const callType = type === 'audio' ? 'audio' : 'video';
    const event = startTime ? { startTime } : undefined;
    const token = await sock.createCallLink(callType, event, timeoutMs);
    return {
        token,
        type: callType,
        url: `https://call.whatsapp.com/${callType}/${token}`
    };
}

/**
 * Preview a WhatsApp call link using the VoIP coordinator.
 */
export async function previewWhatsAppCallLink(sock, linkOrToken, { videoEnabled = true, lobbyEntryType = 0, username } = {}) {
    const token = extractCallLinkToken(linkOrToken);
    if (!token) {
        throw new Error('previewWhatsAppCallLink requires a valid call link URL or token');
    }
    const voip = new Voip(sock);
    await voip.listen();
    const coordinator = voip.coordinator;
    if (typeof coordinator?.previewCallLink === 'function') {
        return await coordinator.previewCallLink(token, videoEnabled, lobbyEntryType, username || sock.user?.name || 'User');
    }
    if (typeof sock?.query === 'function') {
        const id = typeof sock.generateMessageTag === 'function' ? sock.generateMessageTag() : `${Date.now()}`;
        const result = await sock.query({
            tag: 'call',
            attrs: { id, to: '@call' },
            content: [{ tag: 'link_preview', attrs: { token, ...(videoEnabled ? { video: 'true' } : {}) } }]
        });
        return { token, attrs: result?.attrs, content: result?.content };
    }
    throw new Error('previewCallLink is not supported on this socket');
}

/**
 * Preview and join a WhatsApp call link.
 */
export async function joinWhatsAppCallLink(sock, linkOrToken, { videoEnabled = true, lobbyEntryType = 0, username } = {}) {
    const token = extractCallLinkToken(linkOrToken);
    if (!token) {
        throw new Error('joinWhatsAppCallLink requires a valid call link URL or token');
    }
    const voip = new Voip(sock);
    await voip.listen();
    const coordinator = voip.coordinator;
    if (typeof coordinator?.previewAndJoinCallLink === 'function') {
        return await coordinator.previewAndJoinCallLink(token, videoEnabled, lobbyEntryType, username || sock.user?.name || 'User');
    }
    if (typeof coordinator?.joinCallLink === 'function') {
        await previewWhatsAppCallLink(sock, token, { videoEnabled, lobbyEntryType, username });
        return await coordinator.joinCallLink();
    }
    if (typeof sock?.query === 'function') {
        const id = typeof sock.generateMessageTag === 'function' ? sock.generateMessageTag() : `${Date.now()}`;
        const result = await sock.query({
            tag: 'call',
            attrs: { id, to: '@call' },
            content: [{ tag: 'link_join', attrs: { token, ...(videoEnabled ? { video: 'true' } : {}) } }]
        });
        return { token, attrs: result?.attrs, content: result?.content };
    }
    throw new Error('joinCallLink is not supported on this socket');
}
