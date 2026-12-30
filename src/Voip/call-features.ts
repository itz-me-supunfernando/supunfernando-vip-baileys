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
import { PassThrough, Readable } from 'node:stream';
import { spawn } from 'node:child_process';
import { Voip } from './index.js';

/**
 * Create a Writable stream that muxes incoming H.264 Annex-B chunks into an MP4 file using ffmpeg.
 */
export function createVideoFileWriter(outputPath, { fps = 15, ffmpegPath = 'ffmpeg' } = {}) {
    if (!outputPath || typeof outputPath !== 'string') {
        throw new TypeError('createVideoFileWriter requires an output file path');
    }
    const stream = new PassThrough();
    const proc = spawn(ffmpegPath, [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-f', 'h264',
        '-r', String(fps),
        '-i', 'pipe:0',
        '-c:v', 'copy',
        '-movflags', '+faststart',
        outputPath
    ], {
        stdio: ['pipe', 'ignore', 'pipe']
    });

    let stderr = '';
    proc.stderr?.on('data', (chunk) => {
        stderr = (stderr + chunk).slice(-2000);
    });
    proc.on('error', (err) => {
        stream.destroy(err);
    });
    proc.on('close', (code) => {
        if (code !== 0 && !stream.destroyed) {
            stream.emit('error', new Error(`ffmpeg video writer exited with code ${code}: ${stderr.trim()}`));
        }
        stream.emit('written', outputPath);
    });

    stream.pipe(proc.stdin);
    stream.on('close', () => {
        if (!proc.killed) {
            try { proc.stdin.end(); } catch {}
        }
    });
    return stream;
}

/**
 * Create an audio resource descriptor for `VipAudioPlayer`.
 */
export function createAudioResource(source, options = {}) {
    if (!source) {
        throw new TypeError('createAudioResource requires a file path, URL, or Buffer');
    }
    return { kind: 'audio', source, ...options };
}

/**
 * Create a video resource descriptor for `VipVideoPlayer`.
 */
export function createVideoResource(source, options = {}) {
    if (!source) {
        throw new TypeError('createVideoResource requires a file path, URL, or Buffer');
    }
    return {
        kind: 'video',
        source,
        width: options.width ?? 640,
        height: options.height ?? 360,
        fps: options.fps ?? 15,
        ...options
    };
}

/**
 * Dynamic audio player that can attach to an active call and play/swap/pause audio resources.
 */
export class VipAudioPlayer extends EventEmitter {
    constructor() {
        super();
        this.state = { status: 'idle', resource: null };
        this._attachments = new Set();
    }

    attach(voip, callId) {
        const entry = { voip, callId };
        this._attachments.add(entry);
        return () => this._attachments.delete(entry);
    }

    async play(resource) {
        const res = typeof resource === 'string' || Buffer.isBuffer(resource)
            ? createAudioResource(resource)
            : resource;
        this.state = { status: 'playing', resource: res };
        this.emit('stateChange', this.state);
        for (const { voip, callId } of this._attachments) {
            const coord = voip?.coordinator || voip;
            if (typeof coord?.loadAudio === 'function' && typeof res.source === 'string') {
                await coord.loadAudio(callId, res.source);
            }
        }
        return this;
    }

    pause() {
        this.state = { ...this.state, status: 'paused' };
        this.emit('stateChange', this.state);
        return true;
    }

    unpause() {
        if (this.state.resource) {
            this.state = { ...this.state, status: 'playing' };
            this.emit('stateChange', this.state);
        }
        return true;
    }

    stop() {
        this.state = { status: 'idle', resource: null };
        this.emit('stateChange', this.state);
        return true;
    }
}

export const createAudioPlayer = () => new VipAudioPlayer();

/**
 * Dynamic video player that can attach to an active call and play/swap/pause H.264/MP4 video resources.
 */
export class VipVideoPlayer extends EventEmitter {
    constructor() {
        super();
        this.state = { status: 'idle', resource: null };
        this._attachments = new Set();
    }

    attach(voip, callId) {
        const entry = { voip, callId };
        this._attachments.add(entry);
        return () => this._attachments.delete(entry);
    }

    async play(resource) {
        const res = typeof resource === 'string' || Buffer.isBuffer(resource)
            ? createVideoResource(resource)
            : resource;
        this.state = { status: 'playing', resource: res };
        this.emit('stateChange', this.state);
        for (const { voip, callId } of this._attachments) {
            const coord = voip?.coordinator || voip;
            if (typeof res.source === 'string') {
                if (typeof coord?.swapVideoSource === 'function') {
                    await coord.swapVideoSource(callId, res.source);
                } else if (typeof coord?.loadVideo === 'function') {
                    await coord.loadVideo(callId, res.source);
                }
            }
        }
        return this;
    }

    async stop() {
        this.state = { status: 'idle', resource: null };
        this.emit('stateChange', this.state);
        for (const { voip, callId } of this._attachments) {
            const coord = voip?.coordinator || voip;
            if (typeof coord?.stopVideoMidCall === 'function') {
                await coord.stopVideoMidCall(callId).catch(() => {});
            }
        }
        return true;
    }
}

export const createVideoPlayer = () => new VipVideoPlayer();

/**
 * Create a Readable stream of incoming PCM audio frames from a VoIP call/coordinator.
 */
export function createAudioReceiverStream(voipOrCoordinator, callId, peerJid) {
    const stream = new Readable({ read() {} });
    const target = voipOrCoordinator?.coordinator || voipOrCoordinator;
    const onFrame = (ev) => {
        if (callId && ev?.callId && ev.callId !== callId) return;
        if (peerJid && ev?.jid && ev.jid !== peerJid && ev?.from !== peerJid) return;
        const buf = ev?.pcm || ev?.data || ev?.buffer || ev;
        if (Buffer.isBuffer(buf) || buf instanceof Uint8Array) {
            stream.push(Buffer.from(buf));
        }
    };
    target?.on?.('audio_frame', onFrame);
    target?.on?.('audioFrame', onFrame);
    stream.on('close', () => {
        target?.off?.('audio_frame', onFrame);
        target?.off?.('audioFrame', onFrame);
    });
    return stream;
}

/**
 * Create a Readable stream of incoming H.264 Annex-B video frames from a VoIP call/coordinator.
 */
export function createVideoReceiverStream(voipOrCoordinator, callId, peerJid) {
    const stream = new Readable({ read() {} });
    const target = voipOrCoordinator?.coordinator || voipOrCoordinator;
    const onFrame = (ev) => {
        if (callId && ev?.callId && ev.callId !== callId) return;
        if (peerJid && ev?.jid && ev.jid !== peerJid && ev?.from !== peerJid) return;
        const buf = ev?.frame || ev?.data || ev?.h264 || ev?.buffer || ev;
        if (Buffer.isBuffer(buf) || buf instanceof Uint8Array) {
            stream.push(Buffer.from(buf));
        }
    };
    target?.on?.('video_frame', onFrame);
    target?.on?.('videoFrame', onFrame);
    stream.on('close', () => {
        target?.off?.('video_frame', onFrame);
        target?.off?.('videoFrame', onFrame);
    });
    return stream;
}

/**
 * Place a group call to a WhatsApp group JID (`@g.us`) or an explicit list of participant JIDs.
 */
export async function placeGroupCall(sock, groupJidOrJids, media = 'silence', options = {}) {
    if (!sock) {
        throw new TypeError('placeGroupCall requires a Baileys socket');
    }
    let groupJid = null;
    let participants = [];
    if (Array.isArray(groupJidOrJids)) {
        participants = groupJidOrJids.filter(Boolean);
        groupJid = options.groupJid || null;
    } else if (typeof groupJidOrJids === 'string' && groupJidOrJids.endsWith('@g.us')) {
        groupJid = groupJidOrJids;
        const meta = await sock.groupMetadata(groupJid);
        const selfId = sock.user?.id?.split(':')[0];
        participants = (meta?.participants || [])
            .map((p) => p.id)
            .filter((id) => id && (!selfId || !id.startsWith(selfId)));
    } else if (typeof groupJidOrJids === 'string') {
        participants = [groupJidOrJids];
    }

    if (!participants.length) {
        throw new Error('placeGroupCall found no participants to ring');
    }

    const voip = new Voip(sock, {
        ffprobePath: options.ffprobePath,
        tmpDir: options.tmpDir,
        voipLogLevel: options.voipLogLevel,
        maxConcurrentCalls: Math.max(1, participants.length)
    });
    await voip.listen();

    const firstTarget = participants[0];
    const call = await voip.call(firstTarget, media, options.resolution || '720p', {
        autoEndCall: options.autoEndCall !== false,
        loop: Boolean(options.loop)
    });

    if (participants.length > 1 && call?.callId && typeof voip.coordinator?.manager?.inviteToCall === 'function') {
        for (const peer of participants.slice(1)) {
            await voip.coordinator.manager.inviteToCall(call.callId, peer).catch(() => {});
        }
    }

    return { voip, call, groupJid, participants };
}

/**
 * Listen for incoming group call notices (when a group call starts without ringing you).
 */
export function onGroupCallNotice(sock, handler) {
    if (!sock?.ws || typeof handler !== 'function') {
        return () => {};
    }
    const listener = (node) => {
        const children = Array.isArray(node?.content) ? node.content : [];
        for (const child of children) {
            if (child?.tag === 'group_call' || child?.tag === 'call_notice' || (child?.attrs?.['group-jid'])) {
                handler({
                    callId: child.attrs?.['call-id'],
                    groupJid: child.attrs?.['group-jid'] || node.attrs?.from,
                    creator: child.attrs?.['call-creator'] || node.attrs?.from,
                    isVideo: child.attrs?.video === 'true',
                    raw: node
                });
            }
        }
    };
    sock.ws.on('CB:call', listener);
    return () => sock.ws.off?.('CB:call', listener);
}

/**
 * Mid-call video, reaction, hand-raise & screen-share helpers.
 */
export const startVideo = (voip, callId) =>
    (voip?.coordinator || voip)?.startVideoMidCall?.(callId) ?? (voip?.coordinator || voip)?.enableVideoMidCall?.(callId);

export const acceptVideo = (voip, callId) =>
    (voip?.coordinator || voip)?.enableVideoMidCall?.(callId);

export const stopVideo = (voip, callId, options) =>
    (voip?.coordinator || voip)?.stopVideoMidCall?.(callId, options) ?? (voip?.coordinator || voip)?.disableVideoMidCall?.(callId, options);

export const resumeVideo = (voip, callId) =>
    (voip?.coordinator || voip)?.enableVideoMidCall?.(callId);

export const swapCallVideo = (voip, callId, videoPath) =>
    (voip?.coordinator || voip)?.swapVideoSource?.(callId, videoPath);

export const raiseCallHand = (voip, callId, raised = true) =>
    (voip?.coordinator || voip)?.setHandRaised?.(callId, raised);

export const reactToCall = (voip, callId, emoji) =>
    (voip?.coordinator || voip)?.sendReaction?.(callId, emoji);

export const setCallScreenShare = (voip, callId, enabled = true) =>
    (voip?.coordinator || voip)?.setScreenShare?.(callId, enabled);
