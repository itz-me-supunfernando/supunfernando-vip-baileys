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
import { Boom } from '../Core/errors.js';
import { proto } from '../../WAProto/index.js';
import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { DisconnectReason } from '../Types/index.js';
import { makeEventBuffer } from '../Utils/event-buffer.js';
import { bindOnConnected, bindWaitForConnectionUpdate, fetchLatestWaWebVersion, getLiveWaWebVersion } from '../Utils/generics.js';
import { getContentType, normalizeMessageContent } from '../Utils/messages.js';
import { applyPerformanceMode } from '../Utils/performance.js';
import { prepareModernMessageContent } from '../Utils/modern-messages.js';
import { makeNewsletterStatusFetcher, makeNewsletterStatusUpdatesFetcher, makeNewsletterStatusReactionSender, makeNewsletterStatusRevokeSender, makeNewsletterStatusSender } from '../Utils/newsletter-status.js';
import { bindVoiceRecognition } from '../Utils/voice-recognition.js';
import { setupConnectBanner } from '../Utils/connect-banner.js';
import { makeCommunitiesSocket } from './communities.js';
import { makePrivateRelay } from './spr.js';
import { makeWWeb } from './wweb.js';
import { makeGroupTheme } from './group-theme.js';
import { makeNewsletterTheme } from './newsletter-theme.js';
import { attachChatTheme } from './chat-theme.js';
import { makePollQuizExtras } from '../Utils/poll-quiz-extras.js';
import { resolveAutoAndroidBrowser } from '../Utils/auto-android-identity.js';
import { isStatusMessage } from '../Utils/status-helpers.js';
import { createAutoStatusHandler, markStatusSeen, reactToStatus as reactToStatusV2 } from '../Utils/status.js';
import { sendStickerAudio } from '../Utils/sticker-audio.js';
import { analyzeMessageForScam, attachScamAlert } from '../Utils/scam-alert.js';
import { buildCalendarInvite, createScheduledCall } from '../Utils/calendar-call.js';
import { sendVipDock } from '../Utils/vip-dock.js';
import { isStickerAutoReactTarget } from '../Utils/sticker-reaction.js';
import { attachViewOnceCache } from '../Utils/view-once-cache.js';
import { sendViewOnceSticker, sendViewOnceText } from '../Utils/view-once-media.js';
import { formatInteractiveAsContent } from '../Utils/interactive-fallback.js';
import { attachGroupAdminLabel } from '../Utils/group-admin-label.js';
import { attachChatLists } from '../Utils/chat-lists.js';
import { attachBusinessAiAgent } from '../Utils/business-ai-agent.js';
import Voip, { VoipClient } from '../Voip/index.js';
import { wrapSocket } from '../Core/antiban.js';

const NON_RECONNECTABLE_CODES = new Set([
    DisconnectReason.loggedOut,
    DisconnectReason.forbidden,
    DisconnectReason.connectionReplaced,
    DisconnectReason.badSession,
    DisconnectReason.multideviceMismatch
]);
const getDisconnectStatusCode = (error) => error?.output?.statusCode ?? error?.statusCode;
const defaultShouldReconnect = ({ error }) => !NON_RECONNECTABLE_CODES.has(getDisconnectStatusCode(error));

const VIEW_ONCE_WRAPPERS = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension'];
const MESSAGE_WRAPPERS = ['ephemeralMessage', 'documentWithCaptionMessage', 'editedMessage', 'associatedChildMessage'];
const VIEW_ONCE_MEDIA_TYPES = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage'];

const getViewOnceMediaType = (message) => {
    let content = message;
    for (let depth = 0; depth < 10 && content && typeof content === 'object'; depth++) {
        for (const wrapper of VIEW_ONCE_WRAPPERS) {
            if (content[wrapper]?.message) {
                return getContentType(normalizeMessageContent(content[wrapper].message)) || 'unknown';
            }
        }
        const nestedWrapper = MESSAGE_WRAPPERS.find(wrapper => content[wrapper]?.message);
        if (nestedWrapper) {
            content = content[nestedWrapper].message;
            continue;
        }
        return VIEW_ONCE_MEDIA_TYPES.find(type => content[type]?.viewOnce === true);
    }
};

const bindOnViewOnceMessage = (ev, logger) => (handler) => {
    if (typeof handler !== 'function') {
        throw new TypeError('onViewOnceMessage requires a callback');
    }
    const listener = ({ messages = [] } = {}) => {
        for (const message of messages) {
            if (message?.key?.fromMe)
                continue;
            const mediaType = getViewOnceMediaType(message?.message);
            if (!mediaType)
                continue;
            const metadata = {
                chatJid: message.key?.remoteJid,
                participant: message.key?.participant,
                messageId: message.key?.id,
                timestamp: message.messageTimestamp,
                mediaType
            };
            try {
                Promise.resolve(handler(metadata)).catch(err => {
                    logger?.error?.({ err }, 'view-once callback failed');
                });
            }
            catch (err) {
                logger?.error?.({ err }, 'view-once callback failed');
            }
        }
    };
    ev.on('messages.upsert', listener);
    return () => ev.off('messages.upsert', listener);
};

const isPairingPending = (config) => {
    const creds = config.auth?.creds;
    if (!creds?.pairingCode) {
        return false;
    }
    return !(creds.me?.id && (creds.registered || creds.account));
};

const attachSupunEnhancements = (sock, newConfig) => {
    Object.defineProperties(sock, {
        connectionState: {
            get: () => sock.getConnectionHealth().state,
            enumerable: true,
            configurable: true
        },
        isConnected: {
            get: () => sock.getConnectionHealth().state === 'open',
            enumerable: true,
            configurable: true
        },
        user: {
            get: () => sock.authState?.creds?.me,
            enumerable: true,
            configurable: true
        }
    });
    setupConnectBanner(sock, newConfig);
    sock.groupTheme = makeGroupTheme(sock);
    sock.newsletterTheme = makeNewsletterTheme(sock);
    const chatThemeHelpers = attachChatTheme(sock);
    sock.setChatWallpaperFromImage = chatThemeHelpers.setChatWallpaperFromImage;
    bindVoiceRecognition(sock, newConfig);
    const sendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = (jid, content, options = {}) => sendMessage(jid, prepareModernMessageContent(content), options);
    const pollQuizExtras = makePollQuizExtras(sock, newConfig);
    Object.assign(sock, pollQuizExtras);
    makePrivateRelay(sock, newConfig);
    makeWWeb(sock, newConfig);
    sock.sendNewsletterStatus = makeNewsletterStatusSender(sock, newConfig);
    sock.sendNewsletterStatusReaction = makeNewsletterStatusReactionSender(sock);
    sock.revokeNewsletterStatus = makeNewsletterStatusRevokeSender(sock);
    sock.getNewsletterStatuses = makeNewsletterStatusFetcher(sock);
    sock.getNewsletterStatusUpdates = makeNewsletterStatusUpdatesFetcher(sock);
    sock.newsletterSendStatus = sock.sendNewsletterStatus;
    sock.newsletterReactStatus = sock.sendNewsletterStatusReaction;
    sock.newsletterRevokeStatus = sock.revokeNewsletterStatus;
    sock.newsletterFetchStatus = sock.getNewsletterStatuses;
    sock.newsletterFetchStatusUpdates = sock.getNewsletterStatusUpdates;
    sock.newsletter = {
        ...(sock.newsletter || {}),
        sendStatus: async (inputOrJid, content, options = {}) => {
            if (typeof inputOrJid === 'object' && inputOrJid !== null && !content) {
                const { jid, content: c, ...opts } = inputOrJid;
                return sock.sendNewsletterStatus(jid, c, opts);
            }
            return sock.sendNewsletterStatus(inputOrJid, content, options);
        },
        reactToStatus: async (inputOrJid, parentServerId, reaction, options = {}) => {
            if (typeof inputOrJid === 'object' && inputOrJid !== null && !parentServerId) {
                const { jid, parentServerId: p, reaction: r, ...opts } = inputOrJid;
                return sock.sendNewsletterStatusReaction(jid, p, r, opts);
            }
            return sock.sendNewsletterStatusReaction(inputOrJid, parentServerId, reaction, options);
        },
        revokeStatus: async (inputOrJid, statusId, options = {}) => {
            if (typeof inputOrJid === 'object' && inputOrJid !== null && !statusId) {
                const { jid, statusId: s, ...opts } = inputOrJid;
                return sock.revokeNewsletterStatus(jid, s, opts);
            }
            return sock.revokeNewsletterStatus(inputOrJid, statusId, options);
        },
        fetchStatuses: async (inputOrJid, options = {}) => {
            if (typeof inputOrJid === 'object' && inputOrJid !== null && !options) {
                const { jid, ...opts } = inputOrJid;
                return sock.getNewsletterStatuses(jid, opts);
            }
            return sock.getNewsletterStatuses(inputOrJid, options);
        },
        fetchStatusUpdates: async (inputOrJid, options = {}) => {
            if (typeof inputOrJid === 'object' && inputOrJid !== null && !options) {
                const { jid, ...opts } = inputOrJid;
                return sock.getNewsletterStatusUpdates(jid, opts);
            }
            return sock.getNewsletterStatusUpdates(inputOrJid, options);
        }
    };
    sock.onViewOnceMessage = bindOnViewOnceMessage(sock.ev, newConfig.logger);
    let viewOnceCache;
    if (newConfig.viewOnceCache) {
        viewOnceCache = attachViewOnceCache(sock, newConfig.viewOnceCache === true ? {} : newConfig.viewOnceCache, newConfig.logger);
    }
    sock.viewOnceCache = viewOnceCache;
    sock.getViewOnce = (messageId) => viewOnceCache?.get(messageId);
    const groupAdminLabelMethods = attachGroupAdminLabel(sock, newConfig);
    const chatListsMethods = attachChatLists(sock);
    const businessAiMethods = attachBusinessAiAgent(sock, newConfig);
    const origSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = async (jid, content, options = {}) => {
        if (content && typeof content === 'object') {
            if (content.stickerAudio) {
                return sendStickerAudio(sock, jid, content.stickerAudio);
            }
            if (content.statusReact) {
                const { key, emoji, ...stOpts } = content.statusReact;
                return reactToStatusV2(sock, key, emoji, stOpts);
            }
            if (content.viewOnceVoice) {
                const v = content.viewOnceVoice;
                const voiceOpts = Buffer.isBuffer(v) || typeof v === 'string' || v?.url ? { audio: v } : v;
                return origSendMessage(jid, {
                    ptt: true,
                    viewOnce: true,
                    mimetype: 'audio/ogg; codecs=opus',
                    ...voiceOpts
                }, options);
            }
            if (content.viewOnceText) {
                const t = content.viewOnceText;
                if (typeof t === 'object' && t !== null && 'text' in t) {
                    const { text, ...textOpts } = t;
                    return sendViewOnceText(sock, jid, text, { ...textOpts, ...options });
                }
                return sendViewOnceText(sock, jid, t, options);
            }
            if (content.viewOnceSticker) {
                return sendViewOnceSticker(sock, jid, content.viewOnceSticker, options);
            }
            if (content.interactive && !options?.rawInteractive && !content.interactive?.raw) {
                return origSendMessage(jid, formatInteractiveAsContent(content.interactive), options);
            }
            if (content.liveLocation) {
                return sock.sendLiveLocation(jid, content.liveLocation, options);
            }
            if (content.vipDock) {
                return sendVipDock(sock, jid, content.vipDock, options);
            }
        }
        return origSendMessage(jid, content, options);
    };
    sock.sendVipDock = (jid, opts, relayOpts) => sendVipDock(sock, jid, opts, relayOpts);
    sock.sendLiveLocation = async (jid, loc = {}, options = {}) => {
        const lat = Number(loc.degreesLatitude ?? loc.lat ?? loc.latitude);
        const lng = Number(loc.degreesLongitude ?? loc.lng ?? loc.lon ?? loc.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
            throw new Boom('sendLiveLocation requires valid degreesLatitude and degreesLongitude', { statusCode: 400 });
        }
        const liveLocationMessage = proto.Message.LiveLocationMessage.create({
            degreesLatitude: lat,
            degreesLongitude: lng,
            accuracyInMeters: loc.accuracyInMeters ?? 10,
            speedInMps: loc.speedInMps ?? 0,
            degreesClockwiseFromMagneticNorth: loc.degreesClockwiseFromMagneticNorth ?? 0,
            caption: loc.caption ?? '',
            sequenceNumber: loc.sequenceNumber ?? 1,
            timeOffset: loc.timeOffset ?? loc.durationSeconds ?? 900,
            ...(loc.jpegThumbnail ? { jpegThumbnail: loc.jpegThumbnail } : {}),
            ...(loc.contextInfo ? { contextInfo: loc.contextInfo } : {})
        });
        const messageId = await sock.relayMessage(jid, { liveLocationMessage }, {
            ...options,
            additionalAttributes: {
                type: 'media',
                mediatype: 'livelocation',
                ...(options?.additionalAttributes || {})
            }
        });
        return { key: { remoteJid: jid, fromMe: true, id: messageId }, message: { liveLocationMessage } };
    };
    sock.updateLiveLocation = (jid, loc = {}, options = {}) => sock.sendLiveLocation(jid, {
        ...loc,
        sequenceNumber: loc.sequenceNumber ?? Math.floor(Date.now() / 1000)
    }, options);
    sock.setSilenceUnknownCallers = (enabled = true) => sock.updateCallPrivacy(enabled ? 'known' : 'all');
    sock.sendViewOnceVoice = (jid, audio, opts = {}) => origSendMessage(jid, {
        audio,
        ptt: true,
        viewOnce: true,
        mimetype: opts.mimetype || 'audio/ogg; codecs=opus',
        ...opts
    }, opts);
    sock.sendViewOnceText = (jid, text, opts = {}) => sendViewOnceText(sock, jid, text, opts);
    sock.sendViewOnceSticker = (jid, sticker, opts = {}) => sendViewOnceSticker(sock, jid, sticker, opts);
    sock.analyzeScam = (msgOrText, opts) => analyzeMessageForScam(msgOrText, opts);
    sock.createScheduledCall = (jid, opts) => createScheduledCall(sock, jid, opts);
    sock.buildCalendarInvite = buildCalendarInvite;
    sock.pinChannel = (jid) => sock.pinChat(jid, true);
    sock.unpinChannel = (jid) => sock.pinChat(jid, false);
    sock.newsletterPin = (jid, serverIds) => (serverIds !== undefined ? sock.newsletterPinMessages(jid, serverIds) : sock.pinChat(jid, true));
    sock.newsletterUnpin = (jid, serverIds) => (serverIds !== undefined ? sock.newsletterUnpinMessages(jid, serverIds) : sock.pinChat(jid, false));
    if (newConfig.scamAlert) {
        attachScamAlert(sock, newConfig.scamAlert, newConfig.logger);
    }
    sock.sendStickerAudio = (jid, opts) => sendStickerAudio(sock, jid, opts);
    sock.markStatusSeen = (keyOrKeys) => markStatusSeen(sock, keyOrKeys);
    sock.reactStatus = (keyOrMsg, emoji, opts) => reactToStatusV2(sock, keyOrMsg, emoji, opts);
    sock.statusReact = (keyOrMsg, emoji, opts) => reactToStatusV2(sock, keyOrMsg, emoji, opts);
    sock.enableAutoStatus = (opts) => createAutoStatusHandler(sock, opts);
    if (newConfig.autoStatus) {
        sock.autoStatusHandler = createAutoStatusHandler(
            sock,
            newConfig.autoStatus === true ? { view: true, react: true } : newConfig.autoStatus
        );
    }
    if (newConfig.statusAutoSeen || newConfig.statusAutoReact) {
        sock.ev.on('messages.upsert', ({ messages }) => {
            const statusMessages = messages.filter(isStatusMessage);
            if (!statusMessages.length) {
                return;
            }
            if (newConfig.statusAutoSeen) {
                sock.readStatus(statusMessages.map((msg) => msg.key)).catch((err) => {
                    newConfig.logger.debug({ err }, 'status auto-seen failed');
                });
            }
            if (newConfig.statusAutoReact) {
                for (const msg of statusMessages) {
                    sock.reactToStatus(msg.key, newConfig.statusAutoReact).catch((err) => {
                        newConfig.logger.debug({ err }, 'status auto-react failed');
                    });
                }
            }
        });
    }
    if (newConfig.stickerAutoReact) {
        const stickers = newConfig.stickerReactions ?? [];
        if (!stickers.length) {
            newConfig.logger.warn('stickerAutoReact is on but stickerReactions is empty — nothing to react with');
        }
        else {
            const lastAutoReactAt = new Map();
            let stickerIndex = 0;
            sock.ev.on('messages.upsert', ({ messages }) => {
                for (const msg of messages) {
                    if (!isStickerAutoReactTarget(msg)) {
                        continue;
                    }
                    const chat = msg.key.remoteJid;
                    const now = Date.now();
                    if (now - (lastAutoReactAt.get(chat) ?? 0) < 800) {
                        continue;
                    }
                    lastAutoReactAt.set(chat, now);
                    const sticker = stickers[stickerIndex++ % stickers.length];
                    sock.reactWithSticker(msg.key, sticker).catch((err) => {
                        newConfig.logger.debug({ err }, 'sticker auto-react failed');
                    });
                }
            });
        }
    }
    let voipClient = null;
    const getVoipClient = async () => {
        if (!voipClient) {
            voipClient = new VoipClient({ existingSocket: sock, socket: sock });
            await voipClient.connect();
        }
        return voipClient;
    };
    let voipInstance = null;
    const getVoip = () => {
        if (!voipInstance) {
            voipInstance = new Voip(sock);
        }
        return voipInstance;
    };
    const callFn = async (phoneNumber, opts) => {
        const client = await getVoipClient();
        return client.call(phoneNumber, opts);
    };
    callFn.voice = async (phoneNumber, opts) => {
        const client = await getVoipClient();
        return client.call(phoneNumber, { ...opts, video: false, isVideo: false });
    };
    callFn.video = async (phoneNumber, opts) => {
        const client = await getVoipClient();
        return client.call(phoneNumber, { ...opts, video: true, isVideo: true });
    };
    callFn.client = getVoipClient;
    sock.call = callFn;
    Object.defineProperty(sock, 'voip', {
        get: getVoip,
        enumerable: true,
        configurable: true
    });
    let autoCallController = null;
    sock.enableAutoCallAnswer = async (opts = {}) => {
        const cfg = typeof opts === 'object' && opts !== null ? opts : {};
        if (!autoCallController) {
            autoCallController = getVoip().createController({
                autoCall: true,
                mode: 'both',
                ...cfg
            });
        }
        else {
            autoCallController.configure({ autoCall: true, ...cfg });
        }
        await autoCallController.start();
        sock.autoCallController = autoCallController;
        return autoCallController;
    };
    sock.disableAutoCallAnswer = () => {
        if (autoCallController) {
            autoCallController.configure({ autoCall: false });
            autoCallController.stop();
        }
        return true;
    };
    if (newConfig.autoCallAnswer) {
        const autoOpts = newConfig.autoCallAnswer === true ? { autoCall: true, mode: 'both' } : { autoCall: true, ...newConfig.autoCallAnswer };
        sock.ev.on('connection.update', ({ connection }) => {
            if (connection === 'open') {
                sock.enableAutoCallAnswer(autoOpts).catch((err) => {
                    newConfig.logger?.debug?.({ err }, 'autoCallAnswer startup failed');
                });
            }
        });
    }
    if (newConfig.AnchorGuard) {
        sock.anchorGuard = {
            enabled: true,
            config: newConfig.AnchorGuardConfig || {},
            destroy: () => {}
        };
    }
    if (newConfig.antiban !== false && wrapSocket) {
        const antibanConfig = typeof newConfig.antiban === 'object' ? newConfig.antiban : undefined;
        const wrapped = wrapSocket(sock, antibanConfig);
        Object.assign(wrapped, pollQuizExtras, groupAdminLabelMethods, chatListsMethods, businessAiMethods);
        wrapped.call = callFn;
        wrapped.newsletterTheme = sock.newsletterTheme;
        wrapped.sendChannelStatus = sock.sendChannelStatus;
        wrapped.setChatWallpaperFromImage = sock.setChatWallpaperFromImage;
        wrapped.sendStickerAudio = sock.sendStickerAudio;
        wrapped.markStatusSeen = sock.markStatusSeen;
        wrapped.reactStatus = sock.reactStatus;
        wrapped.statusReact = sock.statusReact;
        wrapped.enableAutoStatus = sock.enableAutoStatus;
        wrapped.sendViewOnceVoice = sock.sendViewOnceVoice;
        wrapped.analyzeScam = sock.analyzeScam;
        wrapped.createScheduledCall = sock.createScheduledCall;
        wrapped.buildCalendarInvite = sock.buildCalendarInvite;
        wrapped.pinChannel = sock.pinChannel;
        wrapped.unpinChannel = sock.unpinChannel;
        wrapped.newsletterPin = sock.newsletterPin;
        wrapped.newsletterUnpin = sock.newsletterUnpin;
        wrapped.sendLiveLocation = sock.sendLiveLocation;
        wrapped.updateLiveLocation = sock.updateLiveLocation;
        wrapped.setSilenceUnknownCallers = sock.setSilenceUnknownCallers;
        wrapped.sendVipDock = sock.sendVipDock;
        wrapped.enableAutoCallAnswer = sock.enableAutoCallAnswer;
        wrapped.disableAutoCallAnswer = sock.disableAutoCallAnswer;
        if (sock.autoStatusHandler) {
            wrapped.autoStatusHandler = sock.autoStatusHandler;
        }
        Object.defineProperty(wrapped, 'voip', {
            get: getVoip,
            enumerable: true,
            configurable: true
        });
        return wrapped;
    }
    return sock;
};

export const makeReconnectableSocket = (config) => {
    const logger = config.logger;
    const createSocket = config.socketFactory || ((cfg) => attachSupunEnhancements(makeCommunitiesSocket(cfg), cfg));
    const publicEv = makeEventBuffer(logger, config.maxEventListeners);
    let currentSocket;
    let reconnectTimer;
    let stopped = false;
    let suppressReconnect = false;
    let reconnectAttempts = 0;

    const getConnectionState = () => {
        if (stopped) {
            return 'close';
        }
        if (reconnectTimer) {
            return 'connecting';
        }
        return currentSocket?.connectionState ?? 'connecting';
    };
    const isConnected = () => getConnectionState() === 'open';
    const waitForConnection = async (timeoutMs = config.defaultQueryTimeoutMs) => {
        const state = getConnectionState();
        if (state === 'open') {
            return;
        }
        if (state === 'close') {
            throw new Boom('Connection Closed', { statusCode: DisconnectReason.connectionClosed });
        }
        await bindWaitForConnectionUpdate(publicEv)(update => update.connection === 'open', timeoutMs);
    };

    const attachSocket = (socket) => {
        currentSocket = socket;
        socket.ev.on('event', (eventMap) => {
            const connectionUpdate = eventMap['connection.update'];
            for (const [event, data] of Object.entries(eventMap)) {
                publicEv.emit(event, data);
            }
            if (connectionUpdate?.connection === 'open') {
                reconnectAttempts = 0;
            }
            else if (connectionUpdate?.connection === 'close') {
                scheduleReconnect(connectionUpdate.lastDisconnect?.error);
            }
        });
    };

    const scheduleReconnect = (error) => {
        if (stopped || suppressReconnect || !config.autoReconnect || reconnectTimer || isPairingPending(config) ||
            !(config.shouldReconnect ?? defaultShouldReconnect)({ error, attempt: reconnectAttempts + 1 })) {
            return;
        }
        const attempt = reconnectAttempts + 1;
        if (Number.isFinite(config.maxReconnectAttempts) && attempt > config.maxReconnectAttempts) {
            logger.warn({ attempt, error }, 'maximum automatic reconnect attempts reached');
            publicEv.emit('connection.update', {
                connection: 'close',
                lastDisconnect: { error, date: new Date() },
                reconnectFailed: true,
                reconnectAttempts
            });
            return;
        }
        reconnectAttempts = attempt;
        const delay = Math.min(config.reconnectMaxDelayMs, config.reconnectInitialDelayMs * 2 ** (attempt - 1));
        logger.info({ attempt, delay }, 'scheduling automatic reconnect');
        publicEv.emit('connection.update', {
            connection: 'connecting',
            isReconnecting: true,
            reconnectAttempt: attempt,
            reconnectDelayMs: delay
        });
        reconnectTimer = setTimeout(() => {
            reconnectTimer = undefined;
            if (stopped) {
                return;
            }
            try {
                attachSocket(createSocket(config));
            }
            catch (reconnectError) {
                logger.error({ error: reconnectError, attempt }, 'failed to create replacement socket');
                scheduleReconnect(reconnectError);
            }
        }, delay);
    };

    const reconnect = async () => {
        if (stopped) {
            throw new Error('Socket has been ended');
        }
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = undefined;
        }
        reconnectAttempts = 0;
        const previousSocket = currentSocket;
        suppressReconnect = true;
        try {
            if (previousSocket && previousSocket.connectionState !== 'close') {
                await previousSocket.end();
            }
        }
        finally {
            suppressReconnect = false;
        }
        attachSocket(createSocket(config));
        return proxy;
    };

    attachSocket(createSocket(config));

    const proxy = new Proxy({}, {
        get(target, property) {
            if (property === 'ev') {
                return publicEv;
            }
            if (property === 'end') {
                return async (error) => {
                    stopped = true;
                    if (reconnectTimer) {
                        clearTimeout(reconnectTimer);
                        reconnectTimer = undefined;
                    }
                    return await currentSocket?.end(error);
                };
            }
            if (property === 'reconnect') {
                return reconnect;
            }
            if (property === 'connectionState') {
                return getConnectionState();
            }
            if (property === 'isConnected') {
                return isConnected();
            }
            if (property === 'waitForConnection') {
                return waitForConnection;
            }
            if (property === 'onConnected') {
                return bindOnConnected(publicEv, isConnected);
            }
            if (property === 'waitForConnectionUpdate') {
                return bindWaitForConnectionUpdate(publicEv);
            }
            if (property === 'onViewOnceMessage') {
                return bindOnViewOnceMessage(publicEv, logger);
            }
            if (property === 'getConnectionHealth') {
                return () => ({
                    ...(currentSocket?.getConnectionHealth?.() ?? {}),
                    state: getConnectionState(),
                    isReconnecting: Boolean(reconnectTimer)
                });
            }
            if (Object.prototype.hasOwnProperty.call(target, property)) {
                return target[property];
            }
            const value = currentSocket?.[property];
            return typeof value === 'function' ? value.bind(currentSocket) : value;
        },
        set(target, property, value) {
            target[property] = value;
            return true;
        },
        defineProperty(target, property, descriptor) {
            Object.defineProperty(target, property, descriptor);
            return true;
        },
        deleteProperty(target, property) {
            delete target[property];
            return true;
        }
    });
    return proxy;
};

const makeWASocket = (config) => {
    config = config || {};
    const browser = resolveAutoAndroidBrowser({
        autoAndroidIdentity: config.autoAndroidIdentity,
        explicitBrowser: config.browser,
        registered: !!config.auth?.creds?.me
    });
    const newConfig = applyPerformanceMode({
        ...DEFAULT_CONNECTION_CONFIG,
        ...config,
        ...(browser ? { browser } : {})
    }, config);
    if (config.version === undefined && (newConfig.autoUpdateWaWebVersion || newConfig.fetchLiveWaWebVersion)) {
        newConfig.versionReady = getLiveWaWebVersion(newConfig.waWebVersionFetchOptions).then(resolvedVersion => {
            newConfig.version = resolvedVersion;
            newConfig.logger.info({ version: resolvedVersion }, 'using live cached WhatsApp Web version');
        }).catch(error => {
            newConfig.version = DEFAULT_CONNECTION_CONFIG.version;
            newConfig.logger.warn({ error, fallbackVersion: newConfig.version }, 'could not fetch latest WhatsApp Web version; using bundled version');
        });
    }
    if (newConfig.autoReconnect) {
        return makeReconnectableSocket(newConfig);
    }
    return attachSupunEnhancements(makeCommunitiesSocket(newConfig), newConfig);
};

export const makeWASocketWithLatestVersion = async (config = {}, fetchOptions = {}) => {
    if (config.version) {
        return makeWASocket(config);
    }
    const version = await getLiveWaWebVersion(fetchOptions);
    const logger = config.logger || DEFAULT_CONNECTION_CONFIG.logger;
    logger.info({ version }, 'using live cached WhatsApp Web version');
    return makeWASocket({
        ...config,
        version
    });
};

export default makeWASocket;
