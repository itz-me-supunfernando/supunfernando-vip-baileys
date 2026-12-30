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
var _SctpAssociation_instances, _SctpAssociation_sendDtlsPayload, _SctpAssociation_logger, _SctpAssociation_state, _SctpAssociation_myTag, _SctpAssociation_peerVerificationTag, _SctpAssociation_initialTsn, _SctpAssociation_nextTsn, _SctpAssociation_peerInitialTsn, _SctpAssociation_cumulativeAckReceived, _SctpAssociation_stateCookie, _SctpAssociation_retransmitTimer, _SctpAssociation_initRetries, _SctpAssociation_heartbeatTimer, _SctpAssociation_outboundStreamSeq, _SctpAssociation_outboundVideoStreamSeq, _SctpAssociation_inboundExpectedStreamSeq, _SctpAssociation_reorderBuffer, _SctpAssociation_inFlight, _SctpAssociation_videoInFlightCount, _SctpAssociation_videoFlushCount, _SctpAssociation_audioQueue, _SctpAssociation_videoQueue, _SctpAssociation_inboundCumulativeTsn, _SctpAssociation_inboundReceivedAheadTsns, _SctpAssociation_sendInit, _SctpAssociation_sendCookieEcho, _SctpAssociation_onConnected, _SctpAssociation_pumpSendQueue, _SctpAssociation_retransmitCount, _SctpAssociation_armDataRetransmit, _SctpAssociation_handleChunk, _SctpAssociation_handleIncomingData, _SctpAssociation_recordInboundTsn, _SctpAssociation_buildAndSendSack, _SctpAssociation_handleSack, _SctpAssociation_sendHeartbeat, _SctpAssociation_fail;
import { randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { createNoopLogger } from '../../shim/core.js';
import * as sctp from './wire.js';
const SCTP_PORT = 5000;
const RETRANSMIT_TIMEOUT_MS = 1000;
const MAX_INIT_RETRIES = 5;
const HEARTBEAT_INTERVAL_MS = 5000;
const SEND_WINDOW_SIZE = 32;
const MAX_VIDEO_QUEUE_AGE_MS = 400;
const MAX_QUEUED_VIDEO_PACKETS = 200;
const MAX_QUEUED_AUDIO_FRAMES = 20;
const MAX_VIDEO_IN_FLIGHT = 24;
const STALE_GAP_TSN_LIMIT = 512;
function randomUint32() {
    return randomBytes(4).readUInt32BE(0);
}
export class SctpAssociation extends EventEmitter {
    constructor({ sendDtlsPayload, logger }) {
        super();
        _SctpAssociation_instances.add(this);
        _SctpAssociation_sendDtlsPayload.set(this, void 0);
        _SctpAssociation_logger.set(this, void 0);
        _SctpAssociation_state.set(this, 'idle');
        _SctpAssociation_myTag.set(this, randomUint32());
        _SctpAssociation_peerVerificationTag.set(this, 0);
        _SctpAssociation_initialTsn.set(this, randomUint32());
        _SctpAssociation_nextTsn.set(this, void 0);
        _SctpAssociation_peerInitialTsn.set(this, 0);
        _SctpAssociation_cumulativeAckReceived.set(this, -1);
        _SctpAssociation_stateCookie.set(this, null);
        _SctpAssociation_retransmitTimer.set(this, null);
        _SctpAssociation_initRetries.set(this, 0);
        _SctpAssociation_heartbeatTimer.set(this, null);
        _SctpAssociation_outboundStreamSeq.set(this, 0);
        _SctpAssociation_outboundVideoStreamSeq.set(this, 0);
        _SctpAssociation_inboundExpectedStreamSeq.set(this, 0);
        _SctpAssociation_reorderBuffer.set(this, new Map());
        _SctpAssociation_inFlight.set(this, new Map());
        _SctpAssociation_videoInFlightCount.set(this, 0);
        _SctpAssociation_videoFlushCount.set(this, 0);
        _SctpAssociation_audioQueue.set(this, []);
        _SctpAssociation_videoQueue.set(this, []);
        _SctpAssociation_inboundCumulativeTsn.set(this, -1);
        _SctpAssociation_inboundReceivedAheadTsns.set(this, new Set());
        _SctpAssociation_retransmitCount.set(this, 0);
        __classPrivateFieldSet(this, _SctpAssociation_sendDtlsPayload, sendDtlsPayload, "f");
        __classPrivateFieldSet(this, _SctpAssociation_logger, logger ?? createNoopLogger(), "f");
        __classPrivateFieldSet(this, _SctpAssociation_nextTsn, __classPrivateFieldGet(this, _SctpAssociation_initialTsn, "f"), "f");
    }
    start() {
        __classPrivateFieldSet(this, _SctpAssociation_state, 'wait_init_ack', "f");
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_sendInit).call(this);
    }
    close() {
        __classPrivateFieldSet(this, _SctpAssociation_state, 'closed', "f");
        clearTimeout(__classPrivateFieldGet(this, _SctpAssociation_retransmitTimer, "f"));
        clearInterval(__classPrivateFieldGet(this, _SctpAssociation_heartbeatTimer, "f"));
        for (const entry of __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").values())
            clearTimeout(entry.timer);
        __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").clear();
        __classPrivateFieldSet(this, _SctpAssociation_videoInFlightCount, 0, "f");
        __classPrivateFieldSet(this, _SctpAssociation_audioQueue, [], "f");
        __classPrivateFieldSet(this, _SctpAssociation_videoQueue, [], "f");
        __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").clear();
        __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").clear();
    }
    get isConnected() { return __classPrivateFieldGet(this, _SctpAssociation_state, "f") === 'connected'; }
    getSendBacklog() {
        return {
            queued: __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").length + __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").length,
            queuedAudio: __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").length,
            queuedVideo: __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").length,
            inFlight: __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").size,
            retransmits: __classPrivateFieldGet(this, _SctpAssociation_retransmitCount, "f"),
            videoFlushes: __classPrivateFieldGet(this, _SctpAssociation_videoFlushCount, "f")
        };
    }
    send(payload, isAudio = true) {
        var _a;
        if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") === 'closed')
            return;
        if (isAudio) {
            __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").push(payload);
            if (__classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").length > MAX_QUEUED_AUDIO_FRAMES) {
                __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").splice(0, __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").length - MAX_QUEUED_AUDIO_FRAMES);
            }
        }
        else {
            const now = Date.now();
            __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").push({ payload, queuedAtMs: now });
            const oldest = __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f")[0];
            if (__classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").length > MAX_QUEUED_VIDEO_PACKETS ||
                now - oldest.queuedAtMs > MAX_VIDEO_QUEUE_AGE_MS) {
                const dropped = __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").length;
                __classPrivateFieldSet(this, _SctpAssociation_videoQueue, [], "f");
                __classPrivateFieldSet(this, _SctpAssociation_videoFlushCount, (_a = __classPrivateFieldGet(this, _SctpAssociation_videoFlushCount, "f"), _a++, _a), "f");
                __classPrivateFieldGet(this, _SctpAssociation_logger, "f").trace('sctp flushed stale video queue to protect audio latency', {
                    dropped
                });
            }
        }
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_pumpSendQueue).call(this);
    }
    handleDtlsPayload(plaintext) {
        if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") === 'closed')
            return;
        let header;
        try {
            header = sctp.parsePacketHeader(plaintext);
        }
        catch (e) {
            __classPrivateFieldGet(this, _SctpAssociation_logger, "f").trace('sctp payload failed to parse', {
                message: e.message, bytes: plaintext.length, hex: Buffer.from(plaintext).toString('hex')
            });
            return;
        }
        const chunkTypesForLog = sctp.splitChunks(plaintext, header.chunksStart).map((c) => c.type);
        __classPrivateFieldGet(this, _SctpAssociation_logger, "f").trace('sctp recv packet', {
            vtag: `0x${header.verificationTag.toString(16)}`,
            expectVtag: `0x${__classPrivateFieldGet(this, _SctpAssociation_myTag, "f").toString(16)}`,
            chunkTypes: chunkTypesForLog,
            state: __classPrivateFieldGet(this, _SctpAssociation_state, "f")
        });
        if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'wait_init_ack' && header.verificationTag !== __classPrivateFieldGet(this, _SctpAssociation_myTag, "f")) {
            return;
        }
        const chunks = sctp.splitChunks(plaintext, header.chunksStart);
        for (const chunk of chunks)
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_handleChunk).call(this, chunk, header);
    }
}
_SctpAssociation_sendDtlsPayload = new WeakMap(), _SctpAssociation_logger = new WeakMap(), _SctpAssociation_state = new WeakMap(), _SctpAssociation_myTag = new WeakMap(), _SctpAssociation_peerVerificationTag = new WeakMap(), _SctpAssociation_initialTsn = new WeakMap(), _SctpAssociation_nextTsn = new WeakMap(), _SctpAssociation_peerInitialTsn = new WeakMap(), _SctpAssociation_cumulativeAckReceived = new WeakMap(), _SctpAssociation_stateCookie = new WeakMap(), _SctpAssociation_retransmitTimer = new WeakMap(), _SctpAssociation_initRetries = new WeakMap(), _SctpAssociation_heartbeatTimer = new WeakMap(), _SctpAssociation_outboundStreamSeq = new WeakMap(), _SctpAssociation_outboundVideoStreamSeq = new WeakMap(), _SctpAssociation_inboundExpectedStreamSeq = new WeakMap(), _SctpAssociation_reorderBuffer = new WeakMap(), _SctpAssociation_inFlight = new WeakMap(), _SctpAssociation_videoInFlightCount = new WeakMap(), _SctpAssociation_videoFlushCount = new WeakMap(), _SctpAssociation_audioQueue = new WeakMap(), _SctpAssociation_videoQueue = new WeakMap(), _SctpAssociation_inboundCumulativeTsn = new WeakMap(), _SctpAssociation_inboundReceivedAheadTsns = new WeakMap(), _SctpAssociation_retransmitCount = new WeakMap(), _SctpAssociation_instances = new WeakSet(), _SctpAssociation_sendInit = function _SctpAssociation_sendInit() {
    const chunk = sctp.buildInit({
        initiateTag: __classPrivateFieldGet(this, _SctpAssociation_myTag, "f"),
        advertisedReceiverWindow: 131072,
        outboundStreams: 65535,
        inboundStreams: 65535,
        initialTsn: __classPrivateFieldGet(this, _SctpAssociation_initialTsn, "f"),
    });
    const packet = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: 0, chunks: [chunk] });
    __classPrivateFieldGet(this, _SctpAssociation_logger, "f").trace('sctp sending INIT', {
        myTag: `0x${__classPrivateFieldGet(this, _SctpAssociation_myTag, "f").toString(16)}`, initialTsn: __classPrivateFieldGet(this, _SctpAssociation_initialTsn, "f"), attempt: __classPrivateFieldGet(this, _SctpAssociation_initRetries, "f")
    });
    if (__classPrivateFieldGet(this, _SctpAssociation_initRetries, "f") === 0) {
        __classPrivateFieldGet(this, _SctpAssociation_logger, "f").trace('sctp INIT packet hex (first attempt only)', { hex: packet.toString('hex') });
    }
    __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, packet);
    clearTimeout(__classPrivateFieldGet(this, _SctpAssociation_retransmitTimer, "f"));
    __classPrivateFieldSet(this, _SctpAssociation_retransmitTimer, setTimeout(() => {
        if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'wait_init_ack')
            return;
        __classPrivateFieldSet(this, _SctpAssociation_initRetries, __classPrivateFieldGet(this, _SctpAssociation_initRetries, "f") + 1, "f");
        if (__classPrivateFieldGet(this, _SctpAssociation_initRetries, "f") > MAX_INIT_RETRIES) {
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_fail).call(this, new Error('SCTP: INIT retransmit limit exceeded'));
            return;
        }
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_sendInit).call(this);
    }, RETRANSMIT_TIMEOUT_MS * Math.min(2 ** __classPrivateFieldGet(this, _SctpAssociation_initRetries, "f"), 8)), "f");
}, _SctpAssociation_sendCookieEcho = function _SctpAssociation_sendCookieEcho() {
    const chunk = sctp.buildCookieEcho(__classPrivateFieldGet(this, _SctpAssociation_stateCookie, "f"));
    const packet = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: __classPrivateFieldGet(this, _SctpAssociation_peerVerificationTag, "f"), chunks: [chunk] });
    __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, packet);
    clearTimeout(__classPrivateFieldGet(this, _SctpAssociation_retransmitTimer, "f"));
    __classPrivateFieldSet(this, _SctpAssociation_retransmitTimer, setTimeout(() => {
        if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'wait_cookie_ack')
            return;
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_sendCookieEcho).call(this);
    }, RETRANSMIT_TIMEOUT_MS), "f");
}, _SctpAssociation_onConnected = function _SctpAssociation_onConnected() {
    __classPrivateFieldSet(this, _SctpAssociation_state, 'connected', "f");
    clearTimeout(__classPrivateFieldGet(this, _SctpAssociation_retransmitTimer, "f"));
    __classPrivateFieldSet(this, _SctpAssociation_heartbeatTimer, setInterval(() => __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_sendHeartbeat).call(this), HEARTBEAT_INTERVAL_MS), "f");
    this.emit('connected');
    __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_pumpSendQueue).call(this);
}, _SctpAssociation_pumpSendQueue = function _SctpAssociation_pumpSendQueue() {
    var _a, _b, _c, _d, _e;
    if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'connected')
        return;
    while (__classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").size < SEND_WINDOW_SIZE) {
        let payload, isAudio;
        if (__classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").length > 0) {
            payload = __classPrivateFieldGet(this, _SctpAssociation_audioQueue, "f").shift();
            isAudio = true;
        }
        else if (__classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").length > 0 && __classPrivateFieldGet(this, _SctpAssociation_videoInFlightCount, "f") < MAX_VIDEO_IN_FLIGHT) {
            payload = __classPrivateFieldGet(this, _SctpAssociation_videoQueue, "f").shift().payload;
            isAudio = false;
        }
        else {
            break;
        }
        const tsn = __classPrivateFieldGet(this, _SctpAssociation_nextTsn, "f");
        __classPrivateFieldSet(this, _SctpAssociation_nextTsn, (__classPrivateFieldGet(this, _SctpAssociation_nextTsn, "f") + 1) >>> 0, "f");
        const streamSeq = isAudio ? (__classPrivateFieldSet(this, _SctpAssociation_outboundStreamSeq, (_b = __classPrivateFieldGet(this, _SctpAssociation_outboundStreamSeq, "f"), _a = _b++, _b), "f"), _a) : (__classPrivateFieldSet(this, _SctpAssociation_outboundVideoStreamSeq, (_d = __classPrivateFieldGet(this, _SctpAssociation_outboundVideoStreamSeq, "f"), _c = _d++, _d), "f"), _c);
        const chunk = sctp.buildData({ tsn, streamId: 0, streamSeq, ppid: 53, payload, unordered: isAudio });
        const packet = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: __classPrivateFieldGet(this, _SctpAssociation_peerVerificationTag, "f"), chunks: [chunk] });
        const entry = { packet, timer: null, isAudio };
        __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").set(tsn, entry);
        if (!isAudio)
            __classPrivateFieldSet(this, _SctpAssociation_videoInFlightCount, (_e = __classPrivateFieldGet(this, _SctpAssociation_videoInFlightCount, "f"), _e++, _e), "f");
        __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, packet);
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_armDataRetransmit).call(this, tsn, entry);
    }
}, _SctpAssociation_armDataRetransmit = function _SctpAssociation_armDataRetransmit(tsn, entry) {
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => {
        var _a;
        if (!__classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").has(tsn))
            return;
        __classPrivateFieldSet(this, _SctpAssociation_retransmitCount, (_a = __classPrivateFieldGet(this, _SctpAssociation_retransmitCount, "f"), _a++, _a), "f");
        __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, entry.packet);
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_armDataRetransmit).call(this, tsn, entry);
    }, RETRANSMIT_TIMEOUT_MS);
}, _SctpAssociation_handleChunk = function _SctpAssociation_handleChunk(chunk, header) {
    switch (chunk.type) {
        case sctp.ChunkType.INIT_ACK: {
            if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'wait_init_ack')
                return;
            const parsed = sctp.parseInitOrInitAck(chunk.value);
            if (!parsed.stateCookie) {
                __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_fail).call(this, new Error('SCTP: INIT ACK missing State Cookie'));
                return;
            }
            __classPrivateFieldSet(this, _SctpAssociation_peerVerificationTag, parsed.initiateTag, "f");
            __classPrivateFieldSet(this, _SctpAssociation_peerInitialTsn, parsed.initialTsn, "f");
            __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, 0, "f");
            __classPrivateFieldSet(this, _SctpAssociation_inboundCumulativeTsn, (parsed.initialTsn - 1) >>> 0, "f");
            __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").clear();
            __classPrivateFieldSet(this, _SctpAssociation_stateCookie, parsed.stateCookie, "f");
            __classPrivateFieldSet(this, _SctpAssociation_state, 'wait_cookie_ack', "f");
            __classPrivateFieldSet(this, _SctpAssociation_initRetries, 0, "f");
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_sendCookieEcho).call(this);
            return;
        }
        case sctp.ChunkType.COOKIE_ACK: {
            if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'wait_cookie_ack')
                return;
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_onConnected).call(this);
            return;
        }
        case sctp.ChunkType.DATA: {
            const parsed = sctp.parseData(chunk.flags, chunk.value);
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_handleIncomingData).call(this, parsed);
            return;
        }
        case sctp.ChunkType.SACK: {
            const parsed = sctp.parseSack(chunk.value);
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_handleSack).call(this, parsed);
            return;
        }
        case sctp.ChunkType.HEARTBEAT: {
            const info = sctp.parseHeartbeatInfo(chunk.value);
            const ackChunk = sctp.buildHeartbeatAck(info);
            const packet = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: __classPrivateFieldGet(this, _SctpAssociation_peerVerificationTag, "f"), chunks: [ackChunk] });
            __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, packet);
            return;
        }
        case sctp.ChunkType.HEARTBEAT_ACK:
            return;
        case sctp.ChunkType.ABORT:
            __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_fail).call(this, new Error('SCTP: received ABORT from peer'));
            return;
        case sctp.ChunkType.ERROR:
            return;
        default:
            return;
    }
}, _SctpAssociation_handleIncomingData = function _SctpAssociation_handleIncomingData({ tsn, streamId, streamSeq, ppid, payload, unordered }) {
    __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_recordInboundTsn).call(this, tsn);
    __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_buildAndSendSack).call(this);
    if (streamId !== 0 || ppid !== 53)
        return;
    if (unordered) {
        this.emit('message', payload);
        return;
    }
    if (streamSeq === __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f")) {
        __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f") + 1, "f");
        this.emit('message', payload);
        while (__classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").has(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"))) {
            const buffered = __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").get(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
            __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").delete(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
            __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f") + 1, "f");
            this.emit('message', buffered);
        }
    }
    else if (streamSeq > __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f")) {
        __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").set(streamSeq, payload);
        if (__classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").size > STALE_GAP_TSN_LIMIT) {
            const bufferedSeqs = [...__classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").keys()].sort((a, b) => a - b);
            __classPrivateFieldGet(this, _SctpAssociation_logger, "f").debug('sctp: forcing stream sequence past a stuck gap', {
                from: __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"), bufferedCount: bufferedSeqs.length
            });
            __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, bufferedSeqs[0], "f");
            const buffered = __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").get(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
            __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").delete(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
            __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f") + 1, "f");
            this.emit('message', buffered);
            while (__classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").has(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"))) {
                const next = __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").get(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
                __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").delete(__classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f"));
                __classPrivateFieldSet(this, _SctpAssociation_inboundExpectedStreamSeq, __classPrivateFieldGet(this, _SctpAssociation_inboundExpectedStreamSeq, "f") + 1, "f");
                this.emit('message', next);
            }
        }
    }
}, _SctpAssociation_recordInboundTsn = function _SctpAssociation_recordInboundTsn(tsn) {
    if (sackAcksTsn(__classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f"), tsn)) {
        return;
    }
    __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").add(tsn);
    let next = (__classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f") + 1) >>> 0;
    while (__classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").has(next)) {
        __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").delete(next);
        __classPrivateFieldSet(this, _SctpAssociation_inboundCumulativeTsn, next, "f");
        next = (__classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f") + 1) >>> 0;
    }
    if (__classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").size > STALE_GAP_TSN_LIMIT) {
        let maxAheadOffset = 0;
        for (const aheadTsn of __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f")) {
            const offset = (aheadTsn - __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f")) >>> 0;
            if (offset > maxAheadOffset)
                maxAheadOffset = offset;
        }
        const jumpTo = (__classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f") + maxAheadOffset) >>> 0;
        __classPrivateFieldGet(this, _SctpAssociation_logger, "f").debug('sctp: forcing cumulative TSN past a stuck gap', {
            from: __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f"), to: jumpTo, aheadCount: __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").size
        });
        __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").delete(jumpTo);
        __classPrivateFieldSet(this, _SctpAssociation_inboundCumulativeTsn, jumpTo, "f");
    }
}, _SctpAssociation_buildAndSendSack = function _SctpAssociation_buildAndSendSack() {
    const gapAckBlocks = [];
    if (__classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").size > 0) {
        const sorted = [...__classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f")].sort((a, b) => {
            const diffA = (a - __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f")) >>> 0;
            const diffB = (b - __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f")) >>> 0;
            return diffA - diffB;
        });
        let blockStart = null;
        let blockEnd = null;
        for (const tsn of sorted) {
            const offset = (tsn - __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f")) >>> 0;
            if (offset > 0xffff)
                continue;
            if (blockStart !== null && offset === blockEnd + 1) {
                blockEnd = offset;
            }
            else {
                if (blockStart !== null)
                    gapAckBlocks.push({ start: blockStart, end: blockEnd });
                blockStart = offset;
                blockEnd = offset;
            }
        }
        if (blockStart !== null)
            gapAckBlocks.push({ start: blockStart, end: blockEnd });
    }
    const sackChunk = sctp.buildSack({
        cumulativeTsnAck: __classPrivateFieldGet(this, _SctpAssociation_inboundCumulativeTsn, "f"),
        advertisedReceiverWindow: 131072,
        gapAckBlocks
    });
    const sackPacket = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: __classPrivateFieldGet(this, _SctpAssociation_peerVerificationTag, "f"), chunks: [sackChunk] });
    __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, sackPacket);
}, _SctpAssociation_handleSack = function _SctpAssociation_handleSack({ cumulativeTsnAck, gapAckBlocks }) {
    var _a, _b;
    if (__classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").size === 0)
        return;
    let acked = false;
    for (const [tsn, entry] of __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f")) {
        if (sackAcksTsn(cumulativeTsnAck, tsn)) {
            clearTimeout(entry.timer);
            __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").delete(tsn);
            if (!entry.isAudio)
                __classPrivateFieldSet(this, _SctpAssociation_videoInFlightCount, (_a = __classPrivateFieldGet(this, _SctpAssociation_videoInFlightCount, "f"), _a--, _a), "f");
            acked = true;
        }
    }
    if (gapAckBlocks && gapAckBlocks.length > 0 && __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").size > 0) {
        for (const block of gapAckBlocks) {
            for (const [tsn, entry] of __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f")) {
                const offset = (tsn - cumulativeTsnAck) >>> 0;
                if (offset >= block.start && offset <= block.end) {
                    clearTimeout(entry.timer);
                    __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").delete(tsn);
                    if (!entry.isAudio)
                        __classPrivateFieldSet(this, _SctpAssociation_videoInFlightCount, (_b = __classPrivateFieldGet(this, _SctpAssociation_videoInFlightCount, "f"), _b--, _b), "f");
                    acked = true;
                }
            }
        }
    }
    if (acked)
        __classPrivateFieldGet(this, _SctpAssociation_instances, "m", _SctpAssociation_pumpSendQueue).call(this);
}, _SctpAssociation_sendHeartbeat = function _SctpAssociation_sendHeartbeat() {
    if (__classPrivateFieldGet(this, _SctpAssociation_state, "f") !== 'connected')
        return;
    const info = randomBytes(16);
    const chunk = sctp.buildHeartbeat(info);
    const packet = sctp.buildPacket({ sourcePort: SCTP_PORT, destinationPort: SCTP_PORT, verificationTag: __classPrivateFieldGet(this, _SctpAssociation_peerVerificationTag, "f"), chunks: [chunk] });
    __classPrivateFieldGet(this, _SctpAssociation_sendDtlsPayload, "f").call(this, packet);
}, _SctpAssociation_fail = function _SctpAssociation_fail(err) {
    __classPrivateFieldSet(this, _SctpAssociation_state, 'closed', "f");
    clearTimeout(__classPrivateFieldGet(this, _SctpAssociation_retransmitTimer, "f"));
    clearInterval(__classPrivateFieldGet(this, _SctpAssociation_heartbeatTimer, "f"));
    for (const entry of __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").values())
        clearTimeout(entry.timer);
    __classPrivateFieldGet(this, _SctpAssociation_inFlight, "f").clear();
    __classPrivateFieldSet(this, _SctpAssociation_videoInFlightCount, 0, "f");
    __classPrivateFieldSet(this, _SctpAssociation_audioQueue, [], "f");
    __classPrivateFieldSet(this, _SctpAssociation_videoQueue, [], "f");
    __classPrivateFieldGet(this, _SctpAssociation_reorderBuffer, "f").clear();
    __classPrivateFieldGet(this, _SctpAssociation_inboundReceivedAheadTsns, "f").clear();
    this.emit('error', err);
};
function sackAcksTsn(cumAck, tsn) {
    const diff = (cumAck - tsn) >>> 0;
    return diff < 0x80000000;
}
//# sourceMappingURL=association.js.map