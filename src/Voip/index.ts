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
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _VoipCall_activeCall, _VoipCall_coordinator, _VoipCall_items, _VoipCall_index, _VoipCall_ended, _VoipCall_onRelease, _VoipCall_autoEndCall, _VoipCall_loop, _VoipCall_onItemAdvance, _VoipCall_target, _VoipCall_autoDowngrade, _VoipCall_startVideoOnFirst, _VoipCall_videoDown, _VoipCall_silenced, _Voip_instances, _Voip_conn, _Voip_client, _Voip_clientForConn, _Voip_calls, _Voip_pending, _Voip_maxConcurrentCalls, _Voip_ffprobePath, _Voip_tmpDir, _Voip_voipLogLevel, _Voip_getClient, _Voip_assertCapacity, _Voip_launch, _Voip_requireCoordinator;
import fs from 'node:fs';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { VoipClient, ActiveCall } from './voipClient.js';
import { WaVoipCoordinator } from './WaVoipCoordinator.js';
import { CallDirection, CallMediaType, CallState, EndCallReason, PayloadType } from './types.js';
import { CallRecorder, float32ToPcm16, startRecording, stopRecording, stopAndSendRecording, isRecording, getRecording, getActiveRecordingIds, listRecordings } from './recorder.js';
import { VoipController, createVoipController } from './controller.js';
const RESOLUTION_PRESETS = {
    '240p': { width: 320, height: 240, frameRate: 20 },
    '360p': { width: 640, height: 360, frameRate: 30 },
    '480p': { width: 854, height: 480, frameRate: 30 },
    '720p': { width: 1280, height: 720, frameRate: 30 },
    '1080p': { width: 1920, height: 1080, frameRate: 30 },
};
function resolveVideoConfig(resolution, sourceDims) {
    if (!resolution) {
        if (!sourceDims?.width || !sourceDims?.height)
            return undefined;
        return applyOrientation(RESOLUTION_PRESETS['480p'], sourceDims);
    }
    if (typeof resolution === 'object')
        return resolution;
    const key = String(resolution).trim().toLowerCase();
    const preset = RESOLUTION_PRESETS[key];
    if (!preset) {
        const known = Object.keys(RESOLUTION_PRESETS).join(', ');
        throw new Error(`Unknown resolution "${resolution}". Use one of: ${known}, or pass { width, height, frameRate } directly.`);
    }
    return applyOrientation(preset, sourceDims);
}
function applyOrientation(preset, sourceDims) {
    if (!sourceDims?.width || !sourceDims?.height)
        return { ...preset };
    const sourceIsPortrait = sourceDims.height > sourceDims.width;
    const presetIsPortrait = preset.height > preset.width;
    if (sourceIsPortrait === presetIsPortrait)
        return { ...preset };
    return { ...preset, width: preset.height, height: preset.width };
}
const VIDEO_EXTENSIONS = /\.(mp4|mov|webm|mkv|avi|m4v|3gp)(\?|#|$)/i;
const AUDIO_EXTENSIONS = /\.(mp3|ogg|opus|wav|m4a|aac|flac|weba)(\?|#|$)/i;
function detectKind(source) {
    if (VIDEO_EXTENSIONS.test(source))
        return 'video';
    if (AUDIO_EXTENSIONS.test(source))
        return 'audio';
    return null;
}
function isUrl(source) {
    return /^https?:\/\//i.test(source);
}
async function downloadToTemp(url, extHint, maxBytes, tmpDirOverride) {
    const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(30000),
    });
    if (!response.ok)
        throw new Error(`Download failed: HTTP ${response.status}`);
    const declared = Number(response.headers.get('content-length') || 0);
    if (declared && declared > maxBytes)
        throw new Error(`Download too large: ${declared} bytes (max ${maxBytes})`);
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > maxBytes)
        throw new Error(`Download too large: ${data.length} bytes (max ${maxBytes})`);
    const os = await import('node:os');
    const tmpDir = tmpDirOverride || os.tmpdir();
    if (!fs.existsSync(tmpDir))
        fs.mkdirSync(tmpDir, { recursive: true });
    const filePath = path.join(tmpDir, `voip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${extHint}`);
    fs.writeFileSync(filePath, data);
    return filePath;
}
async function probeMedia(filePath, ffprobePath) {
    try {
        const { execFile } = await import('node:child_process');
        const { promisify } = await import('node:util');
        const execFileAsync = promisify(execFile);
        const { stdout } = await execFileAsync(ffprobePath, [
            '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', filePath
        ]);
        const parsed = JSON.parse(stdout);
        const duration = parsed?.format?.duration;
        const durationMs = (!duration || isNaN(duration)) ? null : Math.ceil(parseFloat(duration) * 1000);
        const videoStream = parsed?.streams?.find((s) => s.codec_type === 'video');
        let width = videoStream?.width || null;
        let height = videoStream?.height || null;
        const rotation = getEffectiveRotation(videoStream);
        if (width && height && Math.abs(rotation) % 180 === 90) {
            [width, height] = [height, width];
        }
        return { durationMs, width, height };
    }
    catch {
        return { durationMs: null, width: null, height: null };
    }
}
function getEffectiveRotation(videoStream) {
    const tagRotate = videoStream?.tags?.rotate;
    if (tagRotate !== undefined) {
        const n = parseInt(tagRotate, 10);
        if (!isNaN(n))
            return ((n % 360) + 360) % 360;
    }
    const matrixSideData = videoStream?.side_data_list?.find((sd) => sd.rotation !== undefined);
    if (matrixSideData) {
        const n = Math.round(matrixSideData.rotation);
        if (!isNaN(n))
            return ((n % 360) + 360) % 360;
    }
    return 0;
}
async function normalizeItem(item, ffprobePath, tmpDir) {
    let kind;
    let rawSource;
    let autoAdvance = false;
    if (typeof item === 'string') {
        rawSource = item;
        kind = detectKind(item) ?? 'audio';
    }
    else if (item && typeof item === 'object') {
        autoAdvance = !!item.autoAdvance;
        if (item.video) {
            rawSource = item.video;
            kind = 'video';
        }
        else if (item.audio) {
            rawSource = item.audio;
            kind = 'audio';
        }
        else {
            throw new Error('Playlist item must be a string, or an object with a "video" or "audio" key.');
        }
    }
    else {
        throw new Error('Playlist item must be a string or an object.');
    }
    let source = rawSource;
    let isTemp = false;
    if (isUrl(rawSource)) {
        const extHint = kind === 'video' ? '.mp4' : '.audio';
        const maxBytes = kind === 'video' ? 50 * 1024 * 1024 : 20 * 1024 * 1024;
        source = await downloadToTemp(rawSource, extHint, maxBytes, tmpDir);
        isTemp = true;
    }
    else if (!fs.existsSync(rawSource)) {
        throw new Error(`Media file not found: ${rawSource}`);
    }
    const probed = await probeMedia(source, ffprobePath);
    const durationMs = probed.durationMs ?? undefined;
    const result = { kind, source, isTemp, durationMs, autoAdvance };
    if (kind === 'video' && probed.width && probed.height) {
        result.sourceWidth = probed.width;
        result.sourceHeight = probed.height;
    }
    return result;
}
class VoipCall extends EventEmitter {
    constructor(items, onRelease, opts = {}) {
        super();
        _VoipCall_activeCall.set(this, null);
        _VoipCall_coordinator.set(this, null);
        _VoipCall_items.set(this, void 0);
        _VoipCall_index.set(this, -1);
        _VoipCall_ended.set(this, false);
        _VoipCall_onRelease.set(this, void 0);
        _VoipCall_autoEndCall.set(this, void 0);
        _VoipCall_loop.set(this, void 0);
        _VoipCall_onItemAdvance.set(this, void 0);
        _VoipCall_target.set(this, void 0);
        _VoipCall_autoDowngrade.set(this, void 0);
        _VoipCall_startVideoOnFirst.set(this, void 0);
        _VoipCall_videoDown.set(this, false);
        _VoipCall_silenced.set(this, false);
        this._itemTimer = null;
        __classPrivateFieldSet(this, _VoipCall_items, items, "f");
        __classPrivateFieldSet(this, _VoipCall_onRelease, onRelease, "f");
        __classPrivateFieldSet(this, _VoipCall_autoEndCall, opts.autoEndCall === undefined ? true : !!opts.autoEndCall, "f");
        __classPrivateFieldSet(this, _VoipCall_loop, !!opts.loop, "f");
        __classPrivateFieldSet(this, _VoipCall_onItemAdvance, opts.onItemAdvance, "f");
        __classPrivateFieldSet(this, _VoipCall_target, opts.target ?? null, "f");
        __classPrivateFieldSet(this, _VoipCall_autoDowngrade, opts.autoDowngrade === undefined ? true : !!opts.autoDowngrade, "f");
        __classPrivateFieldSet(this, _VoipCall_startVideoOnFirst, !!opts.startVideoOnFirst, "f");
    }
    async _attach(activeCall) {
        __classPrivateFieldSet(this, _VoipCall_activeCall, activeCall, "f");
        __classPrivateFieldSet(this, _VoipCall_coordinator, activeCall.coordinator, "f");
        activeCall.on('ringing', () => this.emit('ringing'));
        activeCall.on('connected', () => {
            this.emit('connected');
            this._advance().catch((err) => this.emit('error', err));
        });
        activeCall.on('ended', (reason) => this._finish(reason));
        activeCall.on('error', (err) => this.emit('error', err));
        activeCall.on('peer_video', (change) => {
            this._onPeerVideo(change).catch((err) => this.emit('error', err));
        });
        if (activeCall.ended) {
            this._finish('ended');
            return;
        }
        if (activeCall.connected) {
            this.emit('connected');
            this._advance().catch((err) => this.emit('error', err));
        }
        for (const ev of ['peer_mute', 'hand_raise', 'reaction', 'screen_share', 'peer_video', 'inbound_audio', 'inbound_video', 'audio_finished']) {
            activeCall.on(ev, (...args) => this.emit(ev, ...args));
        }
    }
    get callId() {
        return __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.callId ?? null;
    }
    get target() {
        return __classPrivateFieldGet(this, _VoipCall_target, "f");
    }
    mute(value = true) {
        return __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.setMute(value);
    }
    raiseHand(value = true) {
        return __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.raiseHand(value);
    }
    shareScreen(value = true) {
        return __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.shareScreen(value);
    }
    react(emoji) {
        return __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.react(emoji) ?? false;
    }
    async upgradeToVideo() {
        await __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.upgradeToVideo();
        __classPrivateFieldSet(this, _VoipCall_videoDown, false, "f");
    }
    get isVideoDowngraded() {
        return __classPrivateFieldGet(this, _VoipCall_videoDown, "f");
    }
    async _onPeerVideo(change) {
        if (!__classPrivateFieldGet(this, _VoipCall_autoDowngrade, "f") || __classPrivateFieldGet(this, _VoipCall_ended, "f") || __classPrivateFieldGet(this, _VoipCall_silenced, "f") || __classPrivateFieldGet(this, _VoipCall_videoDown, "f"))
            return;
        if (change?.direction !== 'inbound' || change.active || !change.allOff)
            return;
        const current = __classPrivateFieldGet(this, _VoipCall_items, "f")[__classPrivateFieldGet(this, _VoipCall_index, "f")];
        if (current?.kind !== 'video')
            return;
        const callId = __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.callId;
        if (!callId)
            return;
        __classPrivateFieldSet(this, _VoipCall_videoDown, true, "f");
        try {
            await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").stopVideoMidCall(callId, { keepSource: true });
            this.emit('downgraded');
        }
        catch (err) {
            __classPrivateFieldSet(this, _VoipCall_videoDown, false, "f");
            throw new Error(`Failed to downgrade call to audio: ${err?.message || err}`);
        }
    }
    async _advance() {
        if (__classPrivateFieldGet(this, _VoipCall_silenced, "f"))
            return;
        const previous = __classPrivateFieldGet(this, _VoipCall_items, "f")[__classPrivateFieldGet(this, _VoipCall_index, "f")] ?? null;
        __classPrivateFieldSet(this, _VoipCall_index, __classPrivateFieldGet(this, _VoipCall_index, "f") + 1, "f");
        let next = __classPrivateFieldGet(this, _VoipCall_items, "f")[__classPrivateFieldGet(this, _VoipCall_index, "f")];
        if (!next) {
            if (__classPrivateFieldGet(this, _VoipCall_loop, "f") && __classPrivateFieldGet(this, _VoipCall_items, "f").length > 0) {
                this.emit('playlist_looped');
                __classPrivateFieldSet(this, _VoipCall_index, 0, "f");
                next = __classPrivateFieldGet(this, _VoipCall_items, "f")[0];
            }
            else {
                this.emit('playlist_ended');
                if (__classPrivateFieldGet(this, _VoipCall_autoEndCall, "f")) {
                    this.end().catch((err) => this.emit('error', err));
                }
                return;
            }
        }
        const isFirst = previous === null && __classPrivateFieldGet(this, _VoipCall_index, "f") === 0;
        if (isFirst && next.kind === 'video' && __classPrivateFieldGet(this, _VoipCall_startVideoOnFirst, "f")) {
            try {
                await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").startVideoMidCall(__classPrivateFieldGet(this, _VoipCall_activeCall, "f").callId);
            }
            catch (err) {
                this.emit('error', new Error(`Failed to start video: ${err?.message || err}`));
            }
        }
        if (!isFirst) {
            const callId = __classPrivateFieldGet(this, _VoipCall_activeCall, "f").callId;
            const videoRunning = previous?.kind === 'video' && !__classPrivateFieldGet(this, _VoipCall_videoDown, "f");
            try {
                if (next.kind === 'video') {
                    if (previous && previous.kind === 'video') {
                        await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").swapVideoSource(callId, next.source);
                    }
                    else {
                        await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").loadVideo(callId, next.source);
                    }
                    await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").loadAudio(callId, next.source);
                    if (!videoRunning) {
                        await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").startVideoMidCall(callId);
                    }
                }
                else {
                    await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").loadAudio(callId, next.source);
                    if (videoRunning) {
                        await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").stopVideoMidCall(callId, { keepSource: true });
                    }
                }
                __classPrivateFieldSet(this, _VoipCall_videoDown, false, "f");
            }
            catch (err) {
                this.emit('error', new Error(`Failed to advance to playlist item ${__classPrivateFieldGet(this, _VoipCall_index, "f")} (${next.kind} "${next.source}"): ${err?.message || err}`));
            }
            finally {
                if (!__classPrivateFieldGet(this, _VoipCall_loop, "f")) {
                    this._cleanupItem(previous);
                }
            }
        }
        this.emit('item', { index: __classPrivateFieldGet(this, _VoipCall_index, "f"), kind: next.kind, source: next.source });
        __classPrivateFieldGet(this, _VoipCall_onItemAdvance, "f")?.call(this, next);
        if ((next.kind !== 'video' || next.autoAdvance) && next.durationMs) {
            this._itemTimer = setTimeout(() => {
                this._advance().catch((err) => this.emit('error', err));
            }, next.durationMs);
        }
    }
    _cleanupItem(item) {
        if (item?.isTemp && fs.existsSync(item.source)) {
            fs.unlink(item.source, () => { });
        }
    }
    _finish(reason) {
        if (__classPrivateFieldGet(this, _VoipCall_ended, "f"))
            return;
        __classPrivateFieldSet(this, _VoipCall_ended, true, "f");
        if (this._itemTimer)
            clearTimeout(this._itemTimer);
        for (const item of __classPrivateFieldGet(this, _VoipCall_items, "f"))
            this._cleanupItem(item);
        __classPrivateFieldGet(this, _VoipCall_onRelease, "f").call(this);
        this.emit('ended', reason);
    }
    async hangup() {
        if (__classPrivateFieldGet(this, _VoipCall_ended, "f"))
            return;
        await __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.end();
    }
    async silent(value) {
        if (__classPrivateFieldGet(this, _VoipCall_ended, "f"))
            return __classPrivateFieldGet(this, _VoipCall_silenced, "f");
        const next = value === undefined ? !__classPrivateFieldGet(this, _VoipCall_silenced, "f") : !!value;
        if (next === __classPrivateFieldGet(this, _VoipCall_silenced, "f"))
            return __classPrivateFieldGet(this, _VoipCall_silenced, "f");
        __classPrivateFieldSet(this, _VoipCall_silenced, next, "f");
        const callId = __classPrivateFieldGet(this, _VoipCall_activeCall, "f")?.callId;
        if (!callId)
            return __classPrivateFieldGet(this, _VoipCall_silenced, "f");
        const current = __classPrivateFieldGet(this, _VoipCall_items, "f")[__classPrivateFieldGet(this, _VoipCall_index, "f")];
        try {
            if (next) {
                await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").setMute(callId, true);
                if (current?.kind === 'video' && !__classPrivateFieldGet(this, _VoipCall_videoDown, "f")) {
                    await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").stopVideoMidCall(callId, { keepSource: true });
                    __classPrivateFieldSet(this, _VoipCall_videoDown, true, "f");
                }
                if (this._itemTimer) {
                    clearTimeout(this._itemTimer);
                    this._itemTimer = null;
                }
            }
            else {
                await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").setMute(callId, false);
                if (current?.kind === 'video') {
                    await __classPrivateFieldGet(this, _VoipCall_coordinator, "f").startVideoMidCall(callId);
                    __classPrivateFieldSet(this, _VoipCall_videoDown, false, "f");
                }
            }
            this.emit('silent', __classPrivateFieldGet(this, _VoipCall_silenced, "f"));
        }
        catch (err) {
            __classPrivateFieldSet(this, _VoipCall_silenced, !next, "f");
            this.emit('error', new Error(`Failed to ${next ? 'silence' : 'resume'} call: ${err?.message || err}`));
        }
        return __classPrivateFieldGet(this, _VoipCall_silenced, "f");
    }
    get isSilenced() {
        return __classPrivateFieldGet(this, _VoipCall_silenced, "f");
    }
    record(options = {}) {
        return startRecording(this, options);
    }
    stopRecording() {
        return this.callId ? stopRecording(this.callId) : Promise.resolve(null);
    }
    stopAndSendRecording(options = {}) {
        return this.callId ? stopAndSendRecording(this.callId, options) : Promise.resolve(null);
    }
    get isRecording() {
        return this.callId ? isRecording(this.callId) : false;
    }
    async end() {
        return this.hangup();
    }
}
_VoipCall_activeCall = new WeakMap(), _VoipCall_coordinator = new WeakMap(), _VoipCall_items = new WeakMap(), _VoipCall_index = new WeakMap(), _VoipCall_ended = new WeakMap(), _VoipCall_onRelease = new WeakMap(), _VoipCall_autoEndCall = new WeakMap(), _VoipCall_loop = new WeakMap(), _VoipCall_onItemAdvance = new WeakMap(), _VoipCall_target = new WeakMap(), _VoipCall_autoDowngrade = new WeakMap(), _VoipCall_startVideoOnFirst = new WeakMap(), _VoipCall_videoDown = new WeakMap(), _VoipCall_silenced = new WeakMap();
class Voip {
    constructor(conn, opts = {}) {
        _Voip_instances.add(this);
        _Voip_conn.set(this, void 0);
        _Voip_client.set(this, null);
        _Voip_clientForConn.set(this, null);
        _Voip_calls.set(this, new Set());
        _Voip_pending.set(this, 0);
        _Voip_maxConcurrentCalls.set(this, void 0);
        _Voip_ffprobePath.set(this, void 0);
        _Voip_tmpDir.set(this, void 0);
        _Voip_voipLogLevel.set(this, void 0);
        __classPrivateFieldSet(this, _Voip_conn, conn, "f");
        __classPrivateFieldSet(this, _Voip_ffprobePath, opts.ffprobePath || 'ffprobe', "f");
        __classPrivateFieldSet(this, _Voip_voipLogLevel, opts.voipLogLevel ?? 'warn', "f");
        __classPrivateFieldSet(this, _Voip_maxConcurrentCalls, opts.maxConcurrentCalls ?? 1, "f");
        if (!Number.isSafeInteger(__classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f")) || __classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f") < 1)
            throw new Error('maxConcurrentCalls must be a positive integer.');
        __classPrivateFieldSet(this, _Voip_tmpDir, opts.tmpDir, "f");
    }
    get calls() {
        return [...__classPrivateFieldGet(this, _Voip_calls, "f")];
    }
    get maxConcurrentCalls() {
        return __classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f");
    }
    async call(jid, media, resolution, options = {}) {
        __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_assertCapacity).call(this);
        const raw = String(jid || '').trim();
        const targetJid = raw.includes('@') ? raw : raw.replace(/\D/g, '');
        if (!targetJid)
            throw new Error('Invalid phone number / jid.');
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_launch).call(this, targetJid, media, resolution, options, (client, first, videoConfig) => client.call(targetJid, {
            audioSource: first.source,
            isVideo: first.kind === 'video',
            ...(first.kind === 'video' ? { videoSource: first.source } : {}),
            durationMs: 0,
            videoConfig,
        }));
    }
    async accept(callId, media, resolution, options = {}) {
        await this.listen();
        __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_assertCapacity).call(this);
        const info = this.coordinator.getCall(callId);
        if (!info)
            throw new Error(`Unknown call ${callId}.`);
        if (!info.canAccept)
            throw new Error(`Call ${callId} cannot be accepted right now.`);
        const callIsVideo = info.mediaType === CallMediaType.Video;
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_launch).call(this, info.peerJid, media, resolution, { ...options, startVideoOnFirst: !callIsVideo }, (client, first) => client.answer(callId, {
            audioSource: first.source,
            videoSource: first.kind === 'video' ? first.source : undefined,
            durationMs: 0,
        }));
    }
    async reject(callId, reason) {
        await this.listen();
        return this.coordinator.rejectCall(callId, reason);
    }
    get incoming() {
        return (this.coordinator?.getCalls() ?? []).filter((info) => info.direction === CallDirection.Incoming && info.isRinging);
    }
    onIncoming(listener) {
        const coordinator = __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this);
        const wrapped = (info) => listener({
            callId: info.callId,
            jid: info.peerJid,
            creator: info.callCreator,
            isVideo: info.mediaType === CallMediaType.Video,
            canAccept: info.canAccept,
            info,
        });
        coordinator.on('call_incoming', wrapped);
        return () => coordinator.off('call_incoming', wrapped);
    }
    async callMany(targets, media, resolution, options = {}) {
        const seen = new Set();
        const list = [];
        for (const target of Array.isArray(targets) ? targets : [targets]) {
            const key = String(target ?? '').replace(/\D/g, '') || String(target ?? '');
            if (seen.has(key))
                continue;
            seen.add(key);
            list.push(target);
        }
        if (!list.length)
            throw new Error('callMany needs at least one target.');
        await this.listen();
        const settled = await Promise.allSettled(list.map((jid) => this.call(jid, media, resolution, options)));
        return settled.map((result, index) => result.status === 'fulfilled'
            ? { jid: list[index], call: result.value }
            : { jid: list[index], error: result.reason });
    }
    async listen() {
        await __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_getClient).call(this).connect();
        return this;
    }
    get coordinator() {
        return __classPrivateFieldGet(this, _Voip_client, "f")?.coordinator ?? null;
    }
    on(event, listener) {
        if (!this.coordinator)
            throw new Error('Call listen() before subscribing to voip events.');
        this.coordinator.on(event, listener);
        return this;
    }
    off(event, listener) {
        this.coordinator?.off(event, listener);
        return this;
    }
    async acceptCall(callId) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).acceptCall(callId);
    }
    async rejectCall(callId, reason) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).rejectCall(callId, reason);
    }
    async hangup(callId) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).endCall(callId);
    }
    setMuted(callId, muted = true) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).setMute(callId, !!muted);
    }
    async setHandRaised(callId, raised = true) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).setHandRaised(callId, !!raised);
    }
    async setVideoEnabled(callId, enabled = true) {
        const c = __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this);
        return enabled ? c.startVideoMidCall(callId) : c.stopVideoMidCall(callId, { keepSource: true });
    }
    async setScreenShare(callId, sharing = true) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).setScreenShare(callId, !!sharing);
    }
    sendReaction(callId, emoji) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).sendReaction(callId, emoji);
    }
    async loadAudio(callId, source) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).loadAudio(callId, source);
    }
    async loadVideo(callId, source) {
        return __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_requireCoordinator).call(this).loadVideo(callId, source);
    }
    startRecording(callId, options = {}) {
        const call = [...__classPrivateFieldGet(this, _Voip_calls, "f")].find((c) => c.callId === callId);
        if (!call)
            throw new Error(`Active call ${callId} not found.`);
        return startRecording(call, { sock: __classPrivateFieldGet(this, _Voip_conn, "f"), ...options });
    }
    stopRecording(callId) {
        return stopRecording(callId);
    }
    stopAndSendRecording(callId, options = {}) {
        return stopAndSendRecording(callId, { sock: __classPrivateFieldGet(this, _Voip_conn, "f"), ...options });
    }
    listRecordings(dir = './recordings', limit = 10) {
        return listRecordings(dir, limit);
    }
    createController(options = {}) {
        return createVoipController(this, { sock: __classPrivateFieldGet(this, _Voip_conn, "f"), ...options });
    }
    getActiveCalls() {
        return this.calls;
    }
    async end(force = false) {
        if (force) {
            __classPrivateFieldGet(this, _Voip_calls, "f").clear();
            return;
        }
        await Promise.all([...__classPrivateFieldGet(this, _Voip_calls, "f")].map((call) => call.hangup()));
    }
}
_Voip_conn = new WeakMap(), _Voip_client = new WeakMap(), _Voip_clientForConn = new WeakMap(), _Voip_calls = new WeakMap(), _Voip_pending = new WeakMap(), _Voip_maxConcurrentCalls = new WeakMap(), _Voip_ffprobePath = new WeakMap(), _Voip_tmpDir = new WeakMap(), _Voip_voipLogLevel = new WeakMap(), _Voip_instances = new WeakSet(), _Voip_getClient = function _Voip_getClient() {
    if (__classPrivateFieldGet(this, _Voip_client, "f") && __classPrivateFieldGet(this, _Voip_clientForConn, "f") === __classPrivateFieldGet(this, _Voip_conn, "f"))
        return __classPrivateFieldGet(this, _Voip_client, "f");
    __classPrivateFieldSet(this, _Voip_client, new VoipClient({
        existingSocket: __classPrivateFieldGet(this, _Voip_conn, "f"),
        voipLogLevel: __classPrivateFieldGet(this, _Voip_voipLogLevel, "f"),
        maxConcurrentCalls: __classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f")
    }), "f");
    __classPrivateFieldSet(this, _Voip_clientForConn, __classPrivateFieldGet(this, _Voip_conn, "f"), "f");
    return __classPrivateFieldGet(this, _Voip_client, "f");
}, _Voip_assertCapacity = function _Voip_assertCapacity() {
    if (__classPrivateFieldGet(this, _Voip_calls, "f").size + __classPrivateFieldGet(this, _Voip_pending, "f") >= __classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f"))
        throw new Error(`Maximum concurrent calls reached (${__classPrivateFieldGet(this, _Voip_maxConcurrentCalls, "f")}), wait for a call to end.`);
}, _Voip_launch = async function _Voip_launch(targetJid, media, resolution, options, begin) {
    var _a;
    __classPrivateFieldSet(this, _Voip_pending, (_a = __classPrivateFieldGet(this, _Voip_pending, "f"), _a++, _a), "f");
    let reserved = true;
    const releaseReservation = () => {
        var _a;
        if (!reserved)
            return;
        reserved = false;
        __classPrivateFieldSet(this, _Voip_pending, (_a = __classPrivateFieldGet(this, _Voip_pending, "f"), _a--, _a), "f");
    };
    const items = [];
    const cleanupItems = () => {
        for (const item of items) {
            if (item?.isTemp && fs.existsSync(item.source))
                fs.unlink(item.source, () => { });
        }
    };
    try {
        const rawItems = Array.isArray(media) ? media : [media ?? 'silence'];
        for (const raw of rawItems) {
            if (raw === 'silence' || raw == null) {
                items.push({ kind: 'audio', source: 'silence', isTemp: false });
                continue;
            }
            items.push(await normalizeItem(raw, __classPrivateFieldGet(this, _Voip_ffprobePath, "f"), __classPrivateFieldGet(this, _Voip_tmpDir, "f")));
        }
        const first = items[0];
        const videoConfig = resolveVideoConfig(resolution, { width: first.sourceWidth, height: first.sourceHeight });
        const client = __classPrivateFieldGet(this, _Voip_instances, "m", _Voip_getClient).call(this);
        await client.connect();
        const safetyTimer = { handle: null };
        const scheduleSafety = (ms) => {
            if (safetyTimer.handle)
                clearTimeout(safetyTimer.handle);
            safetyTimer.handle = setTimeout(() => {
                call.emit('error', new Error('Safety timeout — call never reached ended/error.'));
                __classPrivateFieldGet(this, _Voip_calls, "f").delete(call);
            }, ms);
        };
        const rescheduleSafetyForItem = (item) => {
            const windowMs = item?.kind === 'video'
                ? 10 * 60000
                : Math.max(item?.durationMs ?? 120000, 45000) + 60000;
            scheduleSafety(windowMs);
        };
        const call = new VoipCall(items, () => {
            if (safetyTimer.handle)
                clearTimeout(safetyTimer.handle);
            __classPrivateFieldGet(this, _Voip_calls, "f").delete(call);
        }, {
            autoEndCall: options.autoEndCall,
            loop: options.loop,
            autoDowngrade: options.autoDowngrade,
            startVideoOnFirst: options.startVideoOnFirst,
            target: targetJid,
            onItemAdvance: rescheduleSafetyForItem,
        });
        __classPrivateFieldGet(this, _Voip_calls, "f").add(call);
        releaseReservation();
        scheduleSafety(105000);
        let activeCall;
        try {
            activeCall = await begin(client, first, videoConfig);
        }
        catch (err) {
            clearTimeout(safetyTimer.handle);
            call._finish('failed');
            throw err;
        }
        if (activeCall.ended) {
            clearTimeout(safetyTimer.handle);
        }
        else {
            activeCall.once('ended', () => clearTimeout(safetyTimer.handle));
            activeCall.once('error', () => clearTimeout(safetyTimer.handle));
        }
        await call._attach(activeCall);
        return call;
    }
    catch (err) {
        cleanupItems();
        throw err;
    }
    finally {
        releaseReservation();
    }
}, _Voip_requireCoordinator = function _Voip_requireCoordinator() {
    if (!this.coordinator)
        throw new Error('Call listen() first.');
    return this.coordinator;
};
export { Voip, VoipCall, VoipClient, ActiveCall, WaVoipCoordinator, RESOLUTION_PRESETS, CallRecorder, VoipController, createVoipController, float32ToPcm16, startRecording, stopRecording, stopAndSendRecording, isRecording, getRecording, getActiveRecordingIds, listRecordings };
export { VipCallController, CallConcurrencyLimiter, CallMemoryGuard, PlaylistPicker, createCallAutoAnswer, startFakeVideoCall, createWhatsAppCallLink, previewWhatsAppCallLink, joinWhatsAppCallLink } from './call-auto-answer.js';
export * from './call-features.js';
export * from './types.js';
export function makeVoipClient(socket, options = {}) {
    return new VoipClient({ existingSocket: socket, ...options });
}
export default Voip;
//# sourceMappingURL=index.js.map