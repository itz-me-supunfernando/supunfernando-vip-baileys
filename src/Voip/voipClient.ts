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
var _ActiveCall_coordinator, _ActiveCall_endResolver, _ActiveCall_endPromise, _ActiveCall_endTimer, _ActiveCall_ended, _ActiveCall_connectedEmitted, _VoipClient_instances, _VoipClient_config, _VoipClient_sock, _VoipClient_coordinator, _VoipClient_activeCalls, _VoipClient_offSocketClose, _VoipClient_connecting, _VoipClient_setup, _VoipClient_teardown, _VoipClient_track;
import { EventEmitter } from 'node:events';
import { WaVoipCoordinator } from './WaVoipCoordinator.js';
import { createVoipDeps } from './voip-deps.js';
import { createConsoleLogger } from './shim/core.js';
async function resolvePeerLid(sock, target) {
    const raw = String(target || '').trim();
    if (!raw)
        throw new Error('resolvePeerLid: target is required');
    if (raw.endsWith('@lid'))
        return raw;
    const pnJid = raw.includes('@') ? raw : `${raw.replace(/\D/g, '')}@s.whatsapp.net`;
    const lid = await sock.signalRepository.lidMapping?.getLIDForPN(pnJid);
    return lid || pnJid;
}
function createVoipCtx(sock, deps, stores, logger, emitter) {
    return {
        deps,
        stores,
        logger,
        registerIncomingHandler({ tag, prepend, handler }) {
            const listener = (node) => {
                Promise.resolve(handler(node)).catch((err) => {
                    logger.error('voip incoming handler failed', { tag, message: err?.message });
                });
            };
            const key = `CB:${tag}`;
            if (prepend && typeof sock.ws.prependListener === 'function') {
                sock.ws.prependListener(key, listener);
            }
            else {
                sock.ws.on(key, listener);
            }
            return () => {
                try {
                    sock.ws.off(key, listener);
                }
                catch { }
            };
        },
        emit(event, payload) {
            emitter.emit(event, payload);
        }
    };
}
export class ActiveCall extends EventEmitter {
    constructor(coordinator, callId, durationMs) {
        super();
        _ActiveCall_coordinator.set(this, void 0);
        _ActiveCall_endResolver.set(this, void 0);
        _ActiveCall_endPromise.set(this, void 0);
        _ActiveCall_endTimer.set(this, null);
        _ActiveCall_ended.set(this, false);
        _ActiveCall_connectedEmitted.set(this, false);
        this.setMute = (muted) => __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").setMute(this.callId, !!muted);
        this.raiseHand = (raised = true) => __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").setHandRaised(this.callId, !!raised);
        this.shareScreen = (sharing = true) => __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").setScreenShare(this.callId, !!sharing);
        this.react = (emoji) => __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").sendReaction(this.callId, emoji);
        this.upgradeToVideo = () => __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").startVideoMidCall(this.callId);
        this.end = async () => {
            if (__classPrivateFieldGet(this, _ActiveCall_ended, "f"))
                return;
            if (__classPrivateFieldGet(this, _ActiveCall_endTimer, "f")) {
                clearTimeout(__classPrivateFieldGet(this, _ActiveCall_endTimer, "f"));
                __classPrivateFieldSet(this, _ActiveCall_endTimer, null, "f");
            }
            try {
                await __classPrivateFieldGet(this, _ActiveCall_coordinator, "f").endCall(this.callId);
            }
            catch (e) {
                this._forceEnd('ended');
                throw e;
            }
        };
        this.waitForEnd = () => __classPrivateFieldGet(this, _ActiveCall_endPromise, "f");
        this._forceEnd = (reason) => {
            if (__classPrivateFieldGet(this, _ActiveCall_ended, "f"))
                return;
            __classPrivateFieldSet(this, _ActiveCall_ended, true, "f");
            if (__classPrivateFieldGet(this, _ActiveCall_endTimer, "f")) {
                clearTimeout(__classPrivateFieldGet(this, _ActiveCall_endTimer, "f"));
                __classPrivateFieldSet(this, _ActiveCall_endTimer, null, "f");
            }
            this.emit('ended', reason);
            __classPrivateFieldGet(this, _ActiveCall_endResolver, "f").call(this, reason);
        };
        this.callId = callId;
        __classPrivateFieldSet(this, _ActiveCall_coordinator, coordinator, "f");
        __classPrivateFieldSet(this, _ActiveCall_endPromise, new Promise((res) => { __classPrivateFieldSet(this, _ActiveCall_endResolver, res, "f"); }), "f");
        if (durationMs > 0)
            __classPrivateFieldSet(this, _ActiveCall_endTimer, setTimeout(() => this.end(), durationMs), "f");
    }
    _onState(call) {
        if (call.callId !== this.callId)
            return;
        if (call.isRinging)
            this.emit('ringing');
        if (call.isActive && !__classPrivateFieldGet(this, _ActiveCall_connectedEmitted, "f")) {
            __classPrivateFieldSet(this, _ActiveCall_connectedEmitted, true, "f");
            this.emit('connected');
        }
    }
    _onEnded(call) {
        if (call.callId !== this.callId)
            return;
        this._forceEnd(call.stateData?.endReason ?? 'ended');
    }
    _onError(err) {
        this.emit('error', err);
    }
    get connected() {
        return __classPrivateFieldGet(this, _ActiveCall_connectedEmitted, "f");
    }
    get ended() {
        return __classPrivateFieldGet(this, _ActiveCall_ended, "f");
    }
}
_ActiveCall_coordinator = new WeakMap(), _ActiveCall_endResolver = new WeakMap(), _ActiveCall_endPromise = new WeakMap(), _ActiveCall_endTimer = new WeakMap(), _ActiveCall_ended = new WeakMap(), _ActiveCall_connectedEmitted = new WeakMap();
export class VoipClient {
    constructor(config) {
        _VoipClient_instances.add(this);
        _VoipClient_config.set(this, void 0);
        _VoipClient_sock.set(this, null);
        _VoipClient_coordinator.set(this, null);
        _VoipClient_activeCalls.set(this, new Map());
        _VoipClient_offSocketClose.set(this, null);
        _VoipClient_connecting.set(this, null);
        this.connectWithSocket = async (socket) => {
            __classPrivateFieldSet(this, _VoipClient_config, { ...__classPrivateFieldGet(this, _VoipClient_config, "f"), existingSocket: socket }, "f");
            return this.connect();
        };
        this.attach = async (socket) => {
            return this.connectWithSocket(socket);
        };
        this.acceptCall = async (callId, opts) => {
            return this.answer(callId, opts);
        };
        this.resetCallState = () => {
            __classPrivateFieldGet(this, _VoipClient_activeCalls, "f").clear();
        };
        this.connect = () => {
            if (__classPrivateFieldGet(this, _VoipClient_coordinator, "f") && __classPrivateFieldGet(this, _VoipClient_sock, "f") === __classPrivateFieldGet(this, _VoipClient_config, "f").existingSocket) {
                return Promise.resolve();
            }
            if (!__classPrivateFieldGet(this, _VoipClient_connecting, "f")) {
                __classPrivateFieldSet(this, _VoipClient_connecting, __classPrivateFieldGet(this, _VoipClient_setup, "f").call(this).finally(() => {
                    __classPrivateFieldSet(this, _VoipClient_connecting, null, "f");
                }), "f");
            }
            return __classPrivateFieldGet(this, _VoipClient_connecting, "f");
        };
        _VoipClient_setup.set(this, async () => {
            __classPrivateFieldSet(this, _VoipClient_sock, __classPrivateFieldGet(this, _VoipClient_config, "f").existingSocket, "f");
            if (!__classPrivateFieldGet(this, _VoipClient_sock, "f")) {
                throw new Error('VoipClient requires a socket: provide { existingSocket: sock } or call connectWithSocket(sock).');
            }
            const { deps, stores } = await createVoipDeps(__classPrivateFieldGet(this, _VoipClient_sock, "f"));
            const logger = createConsoleLogger(__classPrivateFieldGet(this, _VoipClient_config, "f").voipLogLevel ?? 'warn');
            const emitter = new EventEmitter();
            const ctx = createVoipCtx(__classPrivateFieldGet(this, _VoipClient_sock, "f"), deps, stores, logger, emitter);
            __classPrivateFieldSet(this, _VoipClient_coordinator, new WaVoipCoordinator(ctx, {
                maxConcurrentCalls: __classPrivateFieldGet(this, _VoipClient_config, "f").maxConcurrentCalls ?? 1,
                logLevel: __classPrivateFieldGet(this, _VoipClient_config, "f").voipLogLevel ?? 'warn'
            }), "f");
            const sock = __classPrivateFieldGet(this, _VoipClient_sock, "f");
            const onUpdate = (update) => {
                if (update?.connection !== 'close')
                    return;
                if (__classPrivateFieldGet(this, _VoipClient_sock, "f") !== sock)
                    return;
                logger.warn('voip: socket closed, tearing down active calls');
                __classPrivateFieldGet(this, _VoipClient_instances, "m", _VoipClient_teardown).call(this, 'connection_closed');
            };
            sock.ev?.on?.('connection.update', onUpdate);
            __classPrivateFieldSet(this, _VoipClient_offSocketClose, () => {
                try {
                    sock.ev?.off?.('connection.update', onUpdate);
                }
                catch { }
            }, "f");
        });
        this.call = async (phoneNumber, opts = {}) => {
            const coordinator = __classPrivateFieldGet(this, _VoipClient_coordinator, "f");
            if (!__classPrivateFieldGet(this, _VoipClient_sock, "f") || !coordinator)
                throw new Error('Not connected. Call connect() first.');
            const durationMs = opts.durationMs ?? 120000;
            const peerJid = await resolvePeerLid(__classPrivateFieldGet(this, _VoipClient_sock, "f"), phoneNumber);
            const audioFile = opts.audioSource && opts.audioSource !== 'silence' ? opts.audioSource : undefined;
            const callId = await coordinator.startCall({
                peerJid,
                isVideo: !!opts.isVideo,
                audioFile,
                videoConfig: opts.videoConfig
            });
            if (__classPrivateFieldGet(this, _VoipClient_coordinator, "f") !== coordinator) {
                throw new Error('Connection closed while placing the call.');
            }
            if (audioFile) {
                try {
                    await coordinator.loadAudio(callId, audioFile);
                }
                catch (e) {
                    console.error(`[ VOIP ] Failed to load audio "${audioFile}" for call ${callId}:`, e?.message || e);
                }
            }
            if (opts.isVideo && opts.videoSource) {
                try {
                    await coordinator.loadVideo(callId, opts.videoSource);
                }
                catch (e) {
                    console.error(`[ VOIP ] Failed to load video "${opts.videoSource}" for call ${callId}:`, e?.message || e);
                }
            }
            if (__classPrivateFieldGet(this, _VoipClient_coordinator, "f") !== coordinator) {
                throw new Error('Connection closed while placing the call.');
            }
            return __classPrivateFieldGet(this, _VoipClient_track, "f").call(this, coordinator, callId, durationMs);
        };
        _VoipClient_track.set(this, (coordinator, callId, durationMs) => {
            const call = new ActiveCall(coordinator, callId, durationMs);
            __classPrivateFieldGet(this, _VoipClient_activeCalls, "f").set(callId, call);
            call.coordinator = coordinator;
            const onState = (info) => call._onState(info);
            const onEnded = (info) => call._onEnded(info);
            const onError = (err) => {
                if (err?.callId && err.callId !== callId)
                    return;
                call._onError(err);
            };
            coordinator.on('call_state', onState);
            coordinator.on('call_ended', onEnded);
            coordinator.on('call_error', onError);
            const forwarded = [
                ['call_peer_mute', 'peer_mute', (c, muted) => [muted]],
                ['call_hand_raise', 'hand_raise', (c, jid, raised) => [{ jid, raised }]],
                ['call_reaction', 'reaction', (c, reaction) => [reaction]],
                ['call_screen_share', 'screen_share', (c, share) => [share]],
                ['call_video_state', 'peer_video', (c, change) => [change]],
                ['call_inbound_audio', 'inbound_audio', (c, pcm) => [pcm]],
                ['call_inbound_video', 'inbound_video', (c, frame) => [frame]],
                ['call_outbound_audio_finished', 'audio_finished', () => []]
            ].map(([source, target, shape]) => {
                const listener = (info, ...rest) => {
                    if (info?.callId === callId)
                        call.emit(target, ...shape(info, ...rest));
                };
                coordinator.on(source, listener);
                return [source, listener];
            });
            call.once('ended', () => {
                for (const [source, listener] of forwarded)
                    coordinator.off(source, listener);
                coordinator.off('call_state', onState);
                coordinator.off('call_ended', onEnded);
                coordinator.off('call_error', onError);
                if (__classPrivateFieldGet(this, _VoipClient_activeCalls, "f").get(callId) === call)
                    __classPrivateFieldGet(this, _VoipClient_activeCalls, "f").delete(callId);
            });
            return call;
        });
        this.answer = async (callId, opts = {}) => {
            const coordinator = __classPrivateFieldGet(this, _VoipClient_coordinator, "f");
            if (!__classPrivateFieldGet(this, _VoipClient_sock, "f") || !coordinator)
                throw new Error('Not connected. Call connect() first.');
            const info = coordinator.getCall(callId);
            if (!info)
                throw new Error(`Unknown call ${callId}.`);
            if (!info.canAccept)
                throw new Error(`Call ${callId} cannot be accepted right now.`);
            const call = __classPrivateFieldGet(this, _VoipClient_track, "f").call(this, coordinator, callId, opts.durationMs ?? 0);
            try {
                await coordinator.acceptCall(callId);
            }
            catch (err) {
                call._forceEnd('failed');
                throw err;
            }
            const audioFile = opts.audioSource && opts.audioSource !== 'silence' ? opts.audioSource : undefined;
            if (audioFile) {
                try {
                    await coordinator.loadAudio(callId, audioFile);
                }
                catch (e) {
                    console.error(`[ VOIP ] Failed to load audio "${audioFile}" for call ${callId}:`, e?.message || e);
                }
            }
            if (opts.videoSource) {
                try {
                    await coordinator.loadVideo(callId, opts.videoSource);
                }
                catch (e) {
                    console.error(`[ VOIP ] Failed to load video "${opts.videoSource}" for call ${callId}:`, e?.message || e);
                }
            }
            return call;
        };
        this.disconnect = () => {
            for (const call of __classPrivateFieldGet(this, _VoipClient_activeCalls, "f").values()) {
                try {
                    call.end()?.catch?.(() => { });
                }
                catch { }
            }
            __classPrivateFieldGet(this, _VoipClient_instances, "m", _VoipClient_teardown).call(this, 'disconnected');
        };
        let normalizedConfig = config;
        if (config?.ws || config?.ev || config?.query) {
            normalizedConfig = { existingSocket: config };
        }
        else if (config && (config.socket || config.sock || config.conn)) {
            normalizedConfig = { ...config, existingSocket: config.existingSocket || config.socket || config.sock || config.conn };
        }
        __classPrivateFieldSet(this, _VoipClient_config, normalizedConfig || {}, "f");
    }
    get coordinator() {
        return __classPrivateFieldGet(this, _VoipClient_coordinator, "f");
    }
    get activeCalls() {
        return [...__classPrivateFieldGet(this, _VoipClient_activeCalls, "f").values()];
    }
}
_VoipClient_config = new WeakMap(), _VoipClient_sock = new WeakMap(), _VoipClient_coordinator = new WeakMap(), _VoipClient_activeCalls = new WeakMap(), _VoipClient_offSocketClose = new WeakMap(), _VoipClient_connecting = new WeakMap(), _VoipClient_setup = new WeakMap(), _VoipClient_track = new WeakMap(), _VoipClient_instances = new WeakSet(), _VoipClient_teardown = function _VoipClient_teardown(reason) {
    const calls = [...__classPrivateFieldGet(this, _VoipClient_activeCalls, "f").values()];
    __classPrivateFieldGet(this, _VoipClient_activeCalls, "f").clear();
    __classPrivateFieldGet(this, _VoipClient_offSocketClose, "f")?.call(this);
    __classPrivateFieldSet(this, _VoipClient_offSocketClose, null, "f");
    for (const call of calls) {
        try {
            call._forceEnd(reason);
        }
        catch { }
    }
    try {
        __classPrivateFieldGet(this, _VoipClient_coordinator, "f")?.dispose();
    }
    catch { }
    __classPrivateFieldSet(this, _VoipClient_sock, null, "f");
    __classPrivateFieldSet(this, _VoipClient_coordinator, null, "f");
};
//# sourceMappingURL=voipClient.js.map