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
var _DtlsClient_instances, _DtlsClient_sendDatagram, _DtlsClient_logger, _DtlsClient_state, _DtlsClient_messageSeq, _DtlsClient_reassembler, _DtlsClient_handshakeMessages, _DtlsClient_clientRandom, _DtlsClient_serverRandom, _DtlsClient_cookie, _DtlsClient_ecdhe, _DtlsClient_cert, _DtlsClient_peerCertificates, _DtlsClient_pendingServerKeyExchange, _DtlsClient_serverRequestedClientCert, _DtlsClient_masterSecret, _DtlsClient_writeEpoch, _DtlsClient_writeSeq, _DtlsClient_readSeqByEpoch, _DtlsClient_keys, _DtlsClient_retransmitTimer, _DtlsClient_retransmitAttempt, _DtlsClient_lastFlightDatagrams, _DtlsClient_overallTimeoutTimer, _DtlsClient_sendFlight1, _DtlsClient_sendFlight3, _DtlsClient_packHandshakeMessage, _DtlsClient_transmitFlight, _DtlsClient_armRetransmit, _DtlsClient_handleRecord, _DtlsClient_handleHandshakeMessage, _DtlsClient_onServerHelloDone, _DtlsClient_tryDecryptServerFinished, _DtlsClient_fail, _DtlsServer_instances, _DtlsServer_sendDatagram, _DtlsServer_logger, _DtlsServer_state, _DtlsServer_messageSeq, _DtlsServer_reassembler, _DtlsServer_handshakeMessages, _DtlsServer_clientRandom, _DtlsServer_serverRandom, _DtlsServer_ecdhe, _DtlsServer_cert, _DtlsServer_masterSecret, _DtlsServer_writeEpoch, _DtlsServer_writeSeq, _DtlsServer_readSeqByEpoch, _DtlsServer_keys, _DtlsServer_retransmitTimer, _DtlsServer_retransmitAttempt, _DtlsServer_lastFlightDatagrams, _DtlsServer_overallTimeoutTimer, _DtlsServer_handleRecord, _DtlsServer_handleHandshakeMessage, _DtlsServer_sendFlight2, _DtlsServer_finishKeyExchange, _DtlsServer_tryDecryptClientFinished, _DtlsServer_sendServerFinished, _DtlsServer_packHandshakeMessage, _DtlsServer_transmitFlight, _DtlsServer_armRetransmit, _DtlsServer_fail;
import { randomBytes, createHash, X509Certificate } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { ContentType, encodeRecord, decodeRecords } from './record.js';
import { HandshakeType, encodeHandshakeMessage, decodeHandshakeFragment, HandshakeReassembler, logicalHandshakeBytes } from './handshake-framing.js';
import * as msg from './handshake-messages.js';
import { generateSelfSignedCert } from './cert-builder.js';
import { generateEcdheKeypair, buildEcdheSignedParams, verifyEcdheParams, signEcdheParams } from './ecdhe.js';
import { deriveMasterSecret, deriveKeyBlock, deriveVerifyData } from './prf.js';
import { encryptRecord, decryptRecord, aes128GcmParams } from './aead.js';
import { createNoopLogger } from '../../shim/core.js';
const RETRANSMIT_TIMEOUTS_MS = [1000, 2000, 4000, 8000, 8000];
const HANDSHAKE_TIMEOUT_MS = 25000;
export class DtlsClient extends EventEmitter {
    constructor({ sendDatagram, logger }) {
        super();
        _DtlsClient_instances.add(this);
        _DtlsClient_sendDatagram.set(this, void 0);
        _DtlsClient_logger.set(this, void 0);
        _DtlsClient_state.set(this, 'idle');
        _DtlsClient_messageSeq.set(this, 0);
        _DtlsClient_reassembler.set(this, new HandshakeReassembler());
        _DtlsClient_handshakeMessages.set(this, []);
        _DtlsClient_clientRandom.set(this, void 0);
        _DtlsClient_serverRandom.set(this, void 0);
        _DtlsClient_cookie.set(this, Buffer.alloc(0));
        _DtlsClient_ecdhe.set(this, void 0);
        _DtlsClient_cert.set(this, void 0);
        _DtlsClient_peerCertificates.set(this, []);
        _DtlsClient_pendingServerKeyExchange.set(this, null);
        _DtlsClient_serverRequestedClientCert.set(this, false);
        _DtlsClient_masterSecret.set(this, void 0);
        _DtlsClient_writeEpoch.set(this, 0);
        _DtlsClient_writeSeq.set(this, 0n);
        _DtlsClient_readSeqByEpoch.set(this, new Map([[0, -1n]]));
        _DtlsClient_keys.set(this, null);
        _DtlsClient_retransmitTimer.set(this, null);
        _DtlsClient_retransmitAttempt.set(this, 0);
        _DtlsClient_lastFlightDatagrams.set(this, []);
        _DtlsClient_overallTimeoutTimer.set(this, null);
        __classPrivateFieldSet(this, _DtlsClient_sendDatagram, sendDatagram, "f");
        __classPrivateFieldSet(this, _DtlsClient_logger, logger ?? createNoopLogger(), "f");
    }
    start() {
        __classPrivateFieldSet(this, _DtlsClient_clientRandom, randomBytes(32), "f");
        __classPrivateFieldSet(this, _DtlsClient_cert, generateSelfSignedCert('wa-voip'), "f");
        __classPrivateFieldSet(this, _DtlsClient_state, 'wait_hvr', "f");
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_sendFlight1).call(this);
        __classPrivateFieldSet(this, _DtlsClient_overallTimeoutTimer, setTimeout(() => __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error('DTLS handshake timed out overall')), HANDSHAKE_TIMEOUT_MS), "f");
    }
    close() {
        __classPrivateFieldSet(this, _DtlsClient_state, 'closed', "f");
        clearTimeout(__classPrivateFieldGet(this, _DtlsClient_retransmitTimer, "f"));
        clearTimeout(__classPrivateFieldGet(this, _DtlsClient_overallTimeoutTimer, "f"));
    }
    handleDatagram(datagram) {
        if (__classPrivateFieldGet(this, _DtlsClient_state, "f") === 'closed')
            return;
        let records;
        try {
            records = decodeRecords(datagram);
        }
        catch {
            return;
        }
        for (const record of records)
            __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_handleRecord).call(this, record);
    }
    get isConnected() { return __classPrivateFieldGet(this, _DtlsClient_state, "f") === 'connected'; }
    encryptApplicationData(plaintext) {
        var _a, _b;
        if (!this.isConnected)
            throw new Error('DtlsClient.encryptApplicationData: not connected yet');
        const seq = (__classPrivateFieldSet(this, _DtlsClient_writeSeq, (_b = __classPrivateFieldGet(this, _DtlsClient_writeSeq, "f"), _a = _b++, _b), "f"), _a);
        const fragment = encryptRecord({
            writeKey: __classPrivateFieldGet(this, _DtlsClient_keys, "f").clientWriteKey, salt: __classPrivateFieldGet(this, _DtlsClient_keys, "f").clientWriteIv,
            epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: seq, type: ContentType.APPLICATION_DATA, plaintext,
        });
        return encodeRecord({ type: ContentType.APPLICATION_DATA, epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: seq, fragment });
    }
    decryptApplicationData(datagram) {
        const out = [];
        let records;
        try {
            records = decodeRecords(datagram);
        }
        catch (e) {
            __classPrivateFieldGet(this, _DtlsClient_logger, "f").trace('post-handshake datagram failed to decode as DTLS records', {
                message: e.message, bytes: datagram.length, hex: Buffer.from(datagram).toString('hex')
            });
            return out;
        }
        for (const record of records) {
            if (record.type !== ContentType.APPLICATION_DATA) {
                __classPrivateFieldGet(this, _DtlsClient_logger, "f").trace('post-handshake non-application_data record', {
                    type: record.type, epoch: record.epoch, seq: record.sequenceNumber, fragmentLen: record.fragment.length
                });
                __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_handleRecord).call(this, record);
                continue;
            }
            const readFloor = __classPrivateFieldGet(this, _DtlsClient_readSeqByEpoch, "f").get(record.epoch) ?? -1n;
            if (record.sequenceNumber <= readFloor) {
                __classPrivateFieldGet(this, _DtlsClient_logger, "f").trace('dropping application_data as replay/duplicate', {
                    epoch: record.epoch, seq: record.sequenceNumber.toString(), readFloor: readFloor.toString()
                });
                continue;
            }
            try {
                const plaintext = decryptRecord({
                    readKey: __classPrivateFieldGet(this, _DtlsClient_keys, "f").serverWriteKey, salt: __classPrivateFieldGet(this, _DtlsClient_keys, "f").serverWriteIv,
                    epoch: record.epoch, sequenceNumber: record.sequenceNumber, type: record.type, fragment: record.fragment,
                });
                __classPrivateFieldGet(this, _DtlsClient_readSeqByEpoch, "f").set(record.epoch, record.sequenceNumber);
                __classPrivateFieldGet(this, _DtlsClient_logger, "f").trace('decrypted application_data', {
                    epoch: record.epoch, seq: record.sequenceNumber.toString(), plaintextLen: plaintext.length
                });
                out.push(plaintext);
            }
            catch (e) {
                __classPrivateFieldGet(this, _DtlsClient_logger, "f").trace('FAILED to decrypt post-handshake record', {
                    epoch: record.epoch, seq: record.sequenceNumber.toString(), fragmentLen: record.fragment.length, message: e.message
                });
            }
        }
        return out;
    }
}
_DtlsClient_sendDatagram = new WeakMap(), _DtlsClient_logger = new WeakMap(), _DtlsClient_state = new WeakMap(), _DtlsClient_messageSeq = new WeakMap(), _DtlsClient_reassembler = new WeakMap(), _DtlsClient_handshakeMessages = new WeakMap(), _DtlsClient_clientRandom = new WeakMap(), _DtlsClient_serverRandom = new WeakMap(), _DtlsClient_cookie = new WeakMap(), _DtlsClient_ecdhe = new WeakMap(), _DtlsClient_cert = new WeakMap(), _DtlsClient_peerCertificates = new WeakMap(), _DtlsClient_pendingServerKeyExchange = new WeakMap(), _DtlsClient_serverRequestedClientCert = new WeakMap(), _DtlsClient_masterSecret = new WeakMap(), _DtlsClient_writeEpoch = new WeakMap(), _DtlsClient_writeSeq = new WeakMap(), _DtlsClient_readSeqByEpoch = new WeakMap(), _DtlsClient_keys = new WeakMap(), _DtlsClient_retransmitTimer = new WeakMap(), _DtlsClient_retransmitAttempt = new WeakMap(), _DtlsClient_lastFlightDatagrams = new WeakMap(), _DtlsClient_overallTimeoutTimer = new WeakMap(), _DtlsClient_instances = new WeakSet(), _DtlsClient_sendFlight1 = function _DtlsClient_sendFlight1() {
    const chBody = msg.buildClientHello({ clientRandom: __classPrivateFieldGet(this, _DtlsClient_clientRandom, "f"), cookie: __classPrivateFieldGet(this, _DtlsClient_cookie, "f") });
    const datagram = __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_packHandshakeMessage).call(this, HandshakeType.CLIENT_HELLO, chBody);
    __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_transmitFlight).call(this, [datagram]);
}, _DtlsClient_sendFlight3 = function _DtlsClient_sendFlight3(serverPublicKeyPoint) {
    var _a, _b, _c, _d, _e, _f;
    __classPrivateFieldSet(this, _DtlsClient_ecdhe, generateEcdheKeypair(), "f");
    const preMasterSecret = __classPrivateFieldGet(this, _DtlsClient_ecdhe, "f").computeSharedSecret(serverPublicKeyPoint);
    __classPrivateFieldSet(this, _DtlsClient_masterSecret, deriveMasterSecret(preMasterSecret, __classPrivateFieldGet(this, _DtlsClient_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsClient_serverRandom, "f")), "f");
    const certPart = __classPrivateFieldGet(this, _DtlsClient_serverRequestedClientCert, "f")
        ? __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_packHandshakeMessage).call(this, HandshakeType.CERTIFICATE, msg.buildCertificate(__classPrivateFieldGet(this, _DtlsClient_cert, "f").certDer))
        : Buffer.alloc(0);
    const cke = __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_packHandshakeMessage).call(this, HandshakeType.CLIENT_KEY_EXCHANGE, msg.buildClientKeyExchange(__classPrivateFieldGet(this, _DtlsClient_ecdhe, "f").publicKeyPoint));
    const certVerifyPart = __classPrivateFieldGet(this, _DtlsClient_serverRequestedClientCert, "f")
        ? __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_packHandshakeMessage).call(this, HandshakeType.CERTIFICATE_VERIFY, msg.buildCertificateVerify({
            signatureScheme: msg.SIGNATURE_SCHEME_ECDSA_SECP256R1_SHA256,
            signature: signEcdheParams(__classPrivateFieldGet(this, _DtlsClient_cert, "f").privateKey, Buffer.concat(__classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f"))),
        }))
        : Buffer.alloc(0);
    __classPrivateFieldSet(this, _DtlsClient_keys, deriveKeyBlock(__classPrivateFieldGet(this, _DtlsClient_masterSecret, "f"), __classPrivateFieldGet(this, _DtlsClient_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsClient_serverRandom, "f"), aes128GcmParams), "f");
    const handshakeHashBeforeFinished = createHash('sha256').update(Buffer.concat(__classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f"))).digest();
    const verifyData = deriveVerifyData(__classPrivateFieldGet(this, _DtlsClient_masterSecret, "f"), 'client finished', handshakeHashBeforeFinished);
    const finishedBody = msg.buildFinished(verifyData);
    const finishedMsgSeq = (__classPrivateFieldSet(this, _DtlsClient_messageSeq, (_b = __classPrivateFieldGet(this, _DtlsClient_messageSeq, "f"), _a = _b++, _b), "f"), _a);
    const finishedLogical = logicalHandshakeBytes({ msgType: HandshakeType.FINISHED, messageSeq: finishedMsgSeq, body: finishedBody });
    const finishedFragments = encodeHandshakeMessage({ msgType: HandshakeType.FINISHED, messageSeq: finishedMsgSeq, body: finishedBody });
    __classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f").push(finishedLogical);
    const ccsRecord = encodeRecord({ type: ContentType.CHANGE_CIPHER_SPEC, epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: (__classPrivateFieldSet(this, _DtlsClient_writeSeq, (_d = __classPrivateFieldGet(this, _DtlsClient_writeSeq, "f"), _c = _d++, _d), "f"), _c), fragment: Buffer.from([1]) });
    __classPrivateFieldSet(this, _DtlsClient_writeEpoch, 1, "f");
    __classPrivateFieldSet(this, _DtlsClient_writeSeq, 0n, "f");
    const finishedSeq = (__classPrivateFieldSet(this, _DtlsClient_writeSeq, (_f = __classPrivateFieldGet(this, _DtlsClient_writeSeq, "f"), _e = _f++, _f), "f"), _e);
    const encryptedFinished = encryptRecord({
        writeKey: __classPrivateFieldGet(this, _DtlsClient_keys, "f").clientWriteKey, salt: __classPrivateFieldGet(this, _DtlsClient_keys, "f").clientWriteIv,
        epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: finishedSeq, type: ContentType.HANDSHAKE, plaintext: finishedFragments[0],
    });
    const finishedRecord = encodeRecord({ type: ContentType.HANDSHAKE, epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: finishedSeq, fragment: encryptedFinished });
    __classPrivateFieldSet(this, _DtlsClient_state, 'wait_server_finished', "f");
    __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_transmitFlight).call(this, [Buffer.concat([certPart, cke, certVerifyPart, ccsRecord, finishedRecord])]);
}, _DtlsClient_packHandshakeMessage = function _DtlsClient_packHandshakeMessage(msgType, body) {
    var _a, _b;
    const seq = (__classPrivateFieldSet(this, _DtlsClient_messageSeq, (_b = __classPrivateFieldGet(this, _DtlsClient_messageSeq, "f"), _a = _b++, _b), "f"), _a);
    const fragments = encodeHandshakeMessage({ msgType, messageSeq: seq, body });
    __classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f").push(logicalHandshakeBytes({ msgType, messageSeq: seq, body }));
    return Buffer.concat(fragments.map((f) => { var _a, _b; return encodeRecord({ type: ContentType.HANDSHAKE, epoch: __classPrivateFieldGet(this, _DtlsClient_writeEpoch, "f"), sequenceNumber: (__classPrivateFieldSet(this, _DtlsClient_writeSeq, (_b = __classPrivateFieldGet(this, _DtlsClient_writeSeq, "f"), _a = _b++, _b), "f"), _a), fragment: f }); }));
}, _DtlsClient_transmitFlight = function _DtlsClient_transmitFlight(datagrams) {
    __classPrivateFieldSet(this, _DtlsClient_lastFlightDatagrams, datagrams, "f");
    __classPrivateFieldSet(this, _DtlsClient_retransmitAttempt, 0, "f");
    for (const d of datagrams)
        __classPrivateFieldGet(this, _DtlsClient_sendDatagram, "f").call(this, d);
    __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_armRetransmit).call(this);
}, _DtlsClient_armRetransmit = function _DtlsClient_armRetransmit() {
    clearTimeout(__classPrivateFieldGet(this, _DtlsClient_retransmitTimer, "f"));
    if (__classPrivateFieldGet(this, _DtlsClient_state, "f") === 'connected' || __classPrivateFieldGet(this, _DtlsClient_state, "f") === 'closed')
        return;
    const timeout = RETRANSMIT_TIMEOUTS_MS[Math.min(__classPrivateFieldGet(this, _DtlsClient_retransmitAttempt, "f"), RETRANSMIT_TIMEOUTS_MS.length - 1)];
    __classPrivateFieldSet(this, _DtlsClient_retransmitTimer, setTimeout(() => {
        __classPrivateFieldSet(this, _DtlsClient_retransmitAttempt, __classPrivateFieldGet(this, _DtlsClient_retransmitAttempt, "f") + 1, "f");
        for (const d of __classPrivateFieldGet(this, _DtlsClient_lastFlightDatagrams, "f"))
            __classPrivateFieldGet(this, _DtlsClient_sendDatagram, "f").call(this, d);
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_armRetransmit).call(this);
    }, timeout), "f");
}, _DtlsClient_handleRecord = function _DtlsClient_handleRecord(record) {
    if (record.type === ContentType.HANDSHAKE) {
        if (record.epoch === 0) {
            const decoded = decodeHandshakeFragment(record.fragment);
            const complete = __classPrivateFieldGet(this, _DtlsClient_reassembler, "f").addFragment(decoded);
            if (complete)
                __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_handleHandshakeMessage).call(this, complete);
            return;
        }
        if (record.epoch === 1 && __classPrivateFieldGet(this, _DtlsClient_state, "f") === 'wait_server_finished') {
            __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_tryDecryptServerFinished).call(this, record);
            return;
        }
        return;
    }
    if (record.type === ContentType.CHANGE_CIPHER_SPEC) {
        return;
    }
    if (record.type === ContentType.ALERT) {
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error(`DTLS alert received (epoch ${record.epoch}): ${record.fragment.toString('hex')}`));
        return;
    }
}, _DtlsClient_handleHandshakeMessage = function _DtlsClient_handleHandshakeMessage({ msgType, messageSeq, body }) {
    if (__classPrivateFieldGet(this, _DtlsClient_state, "f") === 'wait_hvr' && msgType === HandshakeType.HELLO_VERIFY_REQUEST) {
        const { cookie } = msg.parseHelloVerifyRequest(body);
        __classPrivateFieldSet(this, _DtlsClient_cookie, cookie, "f");
        __classPrivateFieldSet(this, _DtlsClient_handshakeMessages, [], "f");
        __classPrivateFieldSet(this, _DtlsClient_messageSeq, 0, "f");
        __classPrivateFieldSet(this, _DtlsClient_state, 'wait_server_flight', "f");
        const chBody = msg.buildClientHello({ clientRandom: __classPrivateFieldGet(this, _DtlsClient_clientRandom, "f"), cookie: __classPrivateFieldGet(this, _DtlsClient_cookie, "f") });
        const datagram = __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_packHandshakeMessage).call(this, HandshakeType.CLIENT_HELLO, chBody);
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_transmitFlight).call(this, [datagram]);
        return;
    }
    if (__classPrivateFieldGet(this, _DtlsClient_state, "f") === 'wait_server_flight' || __classPrivateFieldGet(this, _DtlsClient_state, "f") === 'wait_hvr') {
        __classPrivateFieldSet(this, _DtlsClient_state, 'wait_server_flight', "f");
        __classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f").push(logicalHandshakeBytes({ msgType, messageSeq, body }));
        if (msgType === HandshakeType.SERVER_HELLO) {
            const parsed = msg.parseServerHello(body);
            __classPrivateFieldSet(this, _DtlsClient_serverRandom, parsed.serverRandom, "f");
            return;
        }
        if (msgType === HandshakeType.CERTIFICATE) {
            __classPrivateFieldSet(this, _DtlsClient_peerCertificates, msg.parseCertificate(body).certificates, "f");
            return;
        }
        if (msgType === HandshakeType.SERVER_KEY_EXCHANGE) {
            __classPrivateFieldSet(this, _DtlsClient_pendingServerKeyExchange, msg.parseServerKeyExchange(body), "f");
            return;
        }
        if (msgType === HandshakeType.CERTIFICATE_REQUEST) {
            __classPrivateFieldSet(this, _DtlsClient_serverRequestedClientCert, true, "f");
            return;
        }
        if (msgType === HandshakeType.SERVER_HELLO_DONE) {
            __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_onServerHelloDone).call(this);
            return;
        }
    }
}, _DtlsClient_onServerHelloDone = function _DtlsClient_onServerHelloDone() {
    if (!__classPrivateFieldGet(this, _DtlsClient_serverRandom, "f") || __classPrivateFieldGet(this, _DtlsClient_peerCertificates, "f").length === 0 || !__classPrivateFieldGet(this, _DtlsClient_pendingServerKeyExchange, "f")) {
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error('DTLS: ServerHelloDone arrived before a required prior message'));
        return;
    }
    try {
        const { publicKeyPoint, signature } = __classPrivateFieldGet(this, _DtlsClient_pendingServerKeyExchange, "f");
        const signedParams = buildEcdheSignedParams(__classPrivateFieldGet(this, _DtlsClient_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsClient_serverRandom, "f"), publicKeyPoint);
        const leaf = new X509Certificate(__classPrivateFieldGet(this, _DtlsClient_peerCertificates, "f")[0]);
        const ok = verifyEcdheParams(leaf.publicKey, signedParams, signature);
        if (!ok)
            throw new Error('ServerKeyExchange signature verification failed');
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_sendFlight3).call(this, publicKeyPoint);
    }
    catch (e) {
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error(`DTLS: ServerKeyExchange verification failed: ${e.message}`));
    }
}, _DtlsClient_tryDecryptServerFinished = function _DtlsClient_tryDecryptServerFinished(record) {
    const readFloor = __classPrivateFieldGet(this, _DtlsClient_readSeqByEpoch, "f").get(1) ?? -1n;
    if (record.sequenceNumber <= readFloor)
        return;
    let plaintext;
    try {
        plaintext = decryptRecord({
            readKey: __classPrivateFieldGet(this, _DtlsClient_keys, "f").serverWriteKey, salt: __classPrivateFieldGet(this, _DtlsClient_keys, "f").serverWriteIv,
            epoch: 1, sequenceNumber: record.sequenceNumber, type: ContentType.HANDSHAKE, fragment: record.fragment,
        });
    }
    catch (e) {
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error(`DTLS: failed to decrypt server Finished: ${e.message}`));
        return;
    }
    __classPrivateFieldGet(this, _DtlsClient_readSeqByEpoch, "f").set(1, record.sequenceNumber);
    const decoded = decodeHandshakeFragment(plaintext);
    if (decoded.msgType !== HandshakeType.FINISHED)
        return;
    const { verifyData } = msg.parseFinished(decoded.body);
    const handshakeHash = createHash('sha256').update(Buffer.concat(__classPrivateFieldGet(this, _DtlsClient_handshakeMessages, "f"))).digest();
    const expected = deriveVerifyData(__classPrivateFieldGet(this, _DtlsClient_masterSecret, "f"), 'server finished', handshakeHash);
    if (!expected.equals(verifyData)) {
        __classPrivateFieldGet(this, _DtlsClient_instances, "m", _DtlsClient_fail).call(this, new Error('DTLS: server Finished verify_data mismatch — handshake integrity check failed'));
        return;
    }
    __classPrivateFieldSet(this, _DtlsClient_state, 'connected', "f");
    clearTimeout(__classPrivateFieldGet(this, _DtlsClient_retransmitTimer, "f"));
    clearTimeout(__classPrivateFieldGet(this, _DtlsClient_overallTimeoutTimer, "f"));
    this.emit('connected');
}, _DtlsClient_fail = function _DtlsClient_fail(err) {
    __classPrivateFieldSet(this, _DtlsClient_state, 'closed', "f");
    clearTimeout(__classPrivateFieldGet(this, _DtlsClient_retransmitTimer, "f"));
    clearTimeout(__classPrivateFieldGet(this, _DtlsClient_overallTimeoutTimer, "f"));
    this.emit('error', err);
};
export class DtlsServer extends EventEmitter {
    constructor({ sendDatagram, logger }) {
        super();
        _DtlsServer_instances.add(this);
        _DtlsServer_sendDatagram.set(this, void 0);
        _DtlsServer_logger.set(this, void 0);
        _DtlsServer_state.set(this, 'idle');
        _DtlsServer_messageSeq.set(this, 0);
        _DtlsServer_reassembler.set(this, new HandshakeReassembler());
        _DtlsServer_handshakeMessages.set(this, []);
        _DtlsServer_clientRandom.set(this, void 0);
        _DtlsServer_serverRandom.set(this, void 0);
        _DtlsServer_ecdhe.set(this, void 0);
        _DtlsServer_cert.set(this, void 0);
        _DtlsServer_masterSecret.set(this, void 0);
        _DtlsServer_writeEpoch.set(this, 0);
        _DtlsServer_writeSeq.set(this, 0n);
        _DtlsServer_readSeqByEpoch.set(this, new Map([[0, -1n]]));
        _DtlsServer_keys.set(this, null);
        _DtlsServer_retransmitTimer.set(this, null);
        _DtlsServer_retransmitAttempt.set(this, 0);
        _DtlsServer_lastFlightDatagrams.set(this, []);
        _DtlsServer_overallTimeoutTimer.set(this, null);
        __classPrivateFieldSet(this, _DtlsServer_sendDatagram, sendDatagram, "f");
        __classPrivateFieldSet(this, _DtlsServer_logger, logger ?? createNoopLogger(), "f");
    }
    startPassive() {
        __classPrivateFieldSet(this, _DtlsServer_cert, generateSelfSignedCert('wa-voip'), "f");
        __classPrivateFieldSet(this, _DtlsServer_state, 'wait_client_hello', "f");
        __classPrivateFieldSet(this, _DtlsServer_overallTimeoutTimer, setTimeout(() => __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_fail).call(this, new Error('DTLS handshake timed out overall (passive/server role)')), HANDSHAKE_TIMEOUT_MS), "f");
    }
    close() {
        __classPrivateFieldSet(this, _DtlsServer_state, 'closed', "f");
        clearTimeout(__classPrivateFieldGet(this, _DtlsServer_retransmitTimer, "f"));
        clearTimeout(__classPrivateFieldGet(this, _DtlsServer_overallTimeoutTimer, "f"));
    }
    handleDatagram(datagram) {
        if (__classPrivateFieldGet(this, _DtlsServer_state, "f") === 'closed')
            return;
        let records;
        try {
            records = decodeRecords(datagram);
        }
        catch {
            return;
        }
        for (const record of records)
            __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_handleRecord).call(this, record);
    }
    get isConnected() { return __classPrivateFieldGet(this, _DtlsServer_state, "f") === 'connected'; }
    encryptApplicationData(plaintext) {
        var _a, _b;
        if (!this.isConnected)
            throw new Error('DtlsServer.encryptApplicationData: not connected yet');
        const seq = (__classPrivateFieldSet(this, _DtlsServer_writeSeq, (_b = __classPrivateFieldGet(this, _DtlsServer_writeSeq, "f"), _a = _b++, _b), "f"), _a);
        const fragment = encryptRecord({
            writeKey: __classPrivateFieldGet(this, _DtlsServer_keys, "f").serverWriteKey, salt: __classPrivateFieldGet(this, _DtlsServer_keys, "f").serverWriteIv,
            epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: seq, type: ContentType.APPLICATION_DATA, plaintext,
        });
        return encodeRecord({ type: ContentType.APPLICATION_DATA, epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: seq, fragment });
    }
    decryptApplicationData(datagram) {
        const out = [];
        let records;
        try {
            records = decodeRecords(datagram);
        }
        catch (e) {
            __classPrivateFieldGet(this, _DtlsServer_logger, "f").trace('post-handshake datagram failed to decode as DTLS records', {
                message: e.message, bytes: datagram.length, hex: Buffer.from(datagram).toString('hex')
            });
            return out;
        }
        for (const record of records) {
            if (record.type !== ContentType.APPLICATION_DATA) {
                __classPrivateFieldGet(this, _DtlsServer_logger, "f").trace('post-handshake non-application_data record', {
                    type: record.type, epoch: record.epoch, seq: record.sequenceNumber, fragmentLen: record.fragment.length
                });
                __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_handleRecord).call(this, record);
                continue;
            }
            const readFloor = __classPrivateFieldGet(this, _DtlsServer_readSeqByEpoch, "f").get(record.epoch) ?? -1n;
            if (record.sequenceNumber <= readFloor)
                continue;
            try {
                const plaintext = decryptRecord({
                    readKey: __classPrivateFieldGet(this, _DtlsServer_keys, "f").clientWriteKey, salt: __classPrivateFieldGet(this, _DtlsServer_keys, "f").clientWriteIv,
                    epoch: record.epoch, sequenceNumber: record.sequenceNumber, type: record.type, fragment: record.fragment,
                });
                __classPrivateFieldGet(this, _DtlsServer_readSeqByEpoch, "f").set(record.epoch, record.sequenceNumber);
                out.push(plaintext);
            }
            catch (e) {
                __classPrivateFieldGet(this, _DtlsServer_logger, "f").trace('FAILED to decrypt post-handshake record', {
                    epoch: record.epoch, seq: record.sequenceNumber.toString(), fragmentLen: record.fragment.length, message: e.message
                });
            }
        }
        return out;
    }
}
_DtlsServer_sendDatagram = new WeakMap(), _DtlsServer_logger = new WeakMap(), _DtlsServer_state = new WeakMap(), _DtlsServer_messageSeq = new WeakMap(), _DtlsServer_reassembler = new WeakMap(), _DtlsServer_handshakeMessages = new WeakMap(), _DtlsServer_clientRandom = new WeakMap(), _DtlsServer_serverRandom = new WeakMap(), _DtlsServer_ecdhe = new WeakMap(), _DtlsServer_cert = new WeakMap(), _DtlsServer_masterSecret = new WeakMap(), _DtlsServer_writeEpoch = new WeakMap(), _DtlsServer_writeSeq = new WeakMap(), _DtlsServer_readSeqByEpoch = new WeakMap(), _DtlsServer_keys = new WeakMap(), _DtlsServer_retransmitTimer = new WeakMap(), _DtlsServer_retransmitAttempt = new WeakMap(), _DtlsServer_lastFlightDatagrams = new WeakMap(), _DtlsServer_overallTimeoutTimer = new WeakMap(), _DtlsServer_instances = new WeakSet(), _DtlsServer_handleRecord = function _DtlsServer_handleRecord(record) {
    if (record.type === ContentType.HANDSHAKE) {
        if (record.epoch === 0) {
            const decoded = decodeHandshakeFragment(record.fragment);
            const complete = __classPrivateFieldGet(this, _DtlsServer_reassembler, "f").addFragment(decoded);
            if (complete)
                __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_handleHandshakeMessage).call(this, complete);
            return;
        }
        if (record.epoch === 1 && __classPrivateFieldGet(this, _DtlsServer_state, "f") === 'wait_client_finished') {
            __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_tryDecryptClientFinished).call(this, record);
            return;
        }
        return;
    }
    if (record.type === ContentType.CHANGE_CIPHER_SPEC)
        return;
    if (record.type === ContentType.ALERT) {
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_fail).call(this, new Error(`DTLS alert received (epoch ${record.epoch}): ${record.fragment.toString('hex')}`));
        return;
    }
}, _DtlsServer_handleHandshakeMessage = function _DtlsServer_handleHandshakeMessage({ msgType, messageSeq, body }) {
    if (__classPrivateFieldGet(this, _DtlsServer_state, "f") === 'wait_client_hello' && msgType === HandshakeType.CLIENT_HELLO) {
        __classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f").push(logicalHandshakeBytes({ msgType, messageSeq, body }));
        const { clientRandom } = msg.parseClientHello(body);
        __classPrivateFieldSet(this, _DtlsServer_clientRandom, clientRandom, "f");
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_sendFlight2).call(this);
        return;
    }
    if (__classPrivateFieldGet(this, _DtlsServer_state, "f") === 'wait_client_finished' && msgType === HandshakeType.CLIENT_KEY_EXCHANGE) {
        __classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f").push(logicalHandshakeBytes({ msgType, messageSeq, body }));
        const { publicKeyPoint } = msg.parseClientKeyExchange(body);
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_finishKeyExchange).call(this, publicKeyPoint);
        return;
    }
}, _DtlsServer_sendFlight2 = function _DtlsServer_sendFlight2() {
    __classPrivateFieldSet(this, _DtlsServer_serverRandom, randomBytes(32), "f");
    __classPrivateFieldSet(this, _DtlsServer_ecdhe, generateEcdheKeypair(), "f");
    const shBody = msg.buildServerHello({ serverRandom: __classPrivateFieldGet(this, _DtlsServer_serverRandom, "f"), cipherSuite: msg.CIPHER_SUITE_ECDHE_ECDSA_AES_128_GCM_SHA256 });
    const shDatagram = __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_packHandshakeMessage).call(this, HandshakeType.SERVER_HELLO, shBody);
    const certBody = msg.buildCertificate(__classPrivateFieldGet(this, _DtlsServer_cert, "f").certDer);
    const certDatagram = __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_packHandshakeMessage).call(this, HandshakeType.CERTIFICATE, certBody);
    const signedParams = buildEcdheSignedParams(__classPrivateFieldGet(this, _DtlsServer_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsServer_serverRandom, "f"), __classPrivateFieldGet(this, _DtlsServer_ecdhe, "f").publicKeyPoint);
    const signature = signEcdheParams(__classPrivateFieldGet(this, _DtlsServer_cert, "f").privateKey, signedParams);
    const skeBody = msg.buildServerKeyExchange({ publicKeyPoint: __classPrivateFieldGet(this, _DtlsServer_ecdhe, "f").publicKeyPoint, signature });
    const skeDatagram = __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_packHandshakeMessage).call(this, HandshakeType.SERVER_KEY_EXCHANGE, skeBody);
    const shdBody = msg.buildServerHelloDone();
    const shdDatagram = __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_packHandshakeMessage).call(this, HandshakeType.SERVER_HELLO_DONE, shdBody);
    __classPrivateFieldSet(this, _DtlsServer_state, 'wait_client_finished', "f");
    __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_transmitFlight).call(this, [Buffer.concat([shDatagram, certDatagram, skeDatagram, shdDatagram])]);
}, _DtlsServer_finishKeyExchange = function _DtlsServer_finishKeyExchange(clientPublicKeyPoint) {
    try {
        const preMasterSecret = __classPrivateFieldGet(this, _DtlsServer_ecdhe, "f").computeSharedSecret(clientPublicKeyPoint);
        __classPrivateFieldSet(this, _DtlsServer_masterSecret, deriveMasterSecret(preMasterSecret, __classPrivateFieldGet(this, _DtlsServer_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsServer_serverRandom, "f")), "f");
        __classPrivateFieldSet(this, _DtlsServer_keys, deriveKeyBlock(__classPrivateFieldGet(this, _DtlsServer_masterSecret, "f"), __classPrivateFieldGet(this, _DtlsServer_clientRandom, "f"), __classPrivateFieldGet(this, _DtlsServer_serverRandom, "f"), aes128GcmParams), "f");
    }
    catch (e) {
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_fail).call(this, new Error(`DTLS: server-side key derivation failed: ${e.message}`));
    }
}, _DtlsServer_tryDecryptClientFinished = function _DtlsServer_tryDecryptClientFinished(record) {
    const readFloor = __classPrivateFieldGet(this, _DtlsServer_readSeqByEpoch, "f").get(1) ?? -1n;
    if (record.sequenceNumber <= readFloor)
        return;
    if (!__classPrivateFieldGet(this, _DtlsServer_keys, "f")) {
        __classPrivateFieldGet(this, _DtlsServer_logger, "f").trace('client Finished arrived before key derivation completed', {});
        return;
    }
    let plaintext;
    try {
        plaintext = decryptRecord({
            readKey: __classPrivateFieldGet(this, _DtlsServer_keys, "f").clientWriteKey, salt: __classPrivateFieldGet(this, _DtlsServer_keys, "f").clientWriteIv,
            epoch: 1, sequenceNumber: record.sequenceNumber, type: ContentType.HANDSHAKE, fragment: record.fragment,
        });
    }
    catch (e) {
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_fail).call(this, new Error(`DTLS: failed to decrypt client Finished: ${e.message}`));
        return;
    }
    __classPrivateFieldGet(this, _DtlsServer_readSeqByEpoch, "f").set(1, record.sequenceNumber);
    const decoded = decodeHandshakeFragment(plaintext);
    if (decoded.msgType !== HandshakeType.FINISHED)
        return;
    const { verifyData } = msg.parseFinished(decoded.body);
    const handshakeHashForClient = createHash('sha256').update(Buffer.concat(__classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f"))).digest();
    const expected = deriveVerifyData(__classPrivateFieldGet(this, _DtlsServer_masterSecret, "f"), 'client finished', handshakeHashForClient);
    if (!expected.equals(verifyData)) {
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_fail).call(this, new Error('DTLS: client Finished verify_data mismatch — handshake integrity check failed'));
        return;
    }
    const clientFinishedLogical = logicalHandshakeBytes({ msgType: decoded.msgType, messageSeq: decoded.messageSeq, body: decoded.body });
    __classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f").push(clientFinishedLogical);
    __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_sendServerFinished).call(this);
}, _DtlsServer_sendServerFinished = function _DtlsServer_sendServerFinished() {
    var _a, _b, _c, _d, _e, _f;
    const handshakeHash = createHash('sha256').update(Buffer.concat(__classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f"))).digest();
    const verifyData = deriveVerifyData(__classPrivateFieldGet(this, _DtlsServer_masterSecret, "f"), 'server finished', handshakeHash);
    const finishedBody = msg.buildFinished(verifyData);
    const finishedMsgSeq = (__classPrivateFieldSet(this, _DtlsServer_messageSeq, (_b = __classPrivateFieldGet(this, _DtlsServer_messageSeq, "f"), _a = _b++, _b), "f"), _a);
    const finishedFragments = encodeHandshakeMessage({ msgType: HandshakeType.FINISHED, messageSeq: finishedMsgSeq, body: finishedBody });
    const ccsRecord = encodeRecord({ type: ContentType.CHANGE_CIPHER_SPEC, epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: (__classPrivateFieldSet(this, _DtlsServer_writeSeq, (_d = __classPrivateFieldGet(this, _DtlsServer_writeSeq, "f"), _c = _d++, _d), "f"), _c), fragment: Buffer.from([1]) });
    __classPrivateFieldSet(this, _DtlsServer_writeEpoch, 1, "f");
    __classPrivateFieldSet(this, _DtlsServer_writeSeq, 0n, "f");
    const finishedSeq = (__classPrivateFieldSet(this, _DtlsServer_writeSeq, (_f = __classPrivateFieldGet(this, _DtlsServer_writeSeq, "f"), _e = _f++, _f), "f"), _e);
    const encryptedFinished = encryptRecord({
        writeKey: __classPrivateFieldGet(this, _DtlsServer_keys, "f").serverWriteKey, salt: __classPrivateFieldGet(this, _DtlsServer_keys, "f").serverWriteIv,
        epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: finishedSeq, type: ContentType.HANDSHAKE, plaintext: finishedFragments[0],
    });
    const finishedRecord = encodeRecord({ type: ContentType.HANDSHAKE, epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: finishedSeq, fragment: encryptedFinished });
    __classPrivateFieldSet(this, _DtlsServer_state, 'connected', "f");
    clearTimeout(__classPrivateFieldGet(this, _DtlsServer_retransmitTimer, "f"));
    clearTimeout(__classPrivateFieldGet(this, _DtlsServer_overallTimeoutTimer, "f"));
    __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_transmitFlight).call(this, [Buffer.concat([ccsRecord, finishedRecord])]);
    this.emit('connected');
}, _DtlsServer_packHandshakeMessage = function _DtlsServer_packHandshakeMessage(msgType, body) {
    var _a, _b;
    const seq = (__classPrivateFieldSet(this, _DtlsServer_messageSeq, (_b = __classPrivateFieldGet(this, _DtlsServer_messageSeq, "f"), _a = _b++, _b), "f"), _a);
    const fragments = encodeHandshakeMessage({ msgType, messageSeq: seq, body });
    __classPrivateFieldGet(this, _DtlsServer_handshakeMessages, "f").push(logicalHandshakeBytes({ msgType, messageSeq: seq, body }));
    return Buffer.concat(fragments.map((f) => { var _a, _b; return encodeRecord({ type: ContentType.HANDSHAKE, epoch: __classPrivateFieldGet(this, _DtlsServer_writeEpoch, "f"), sequenceNumber: (__classPrivateFieldSet(this, _DtlsServer_writeSeq, (_b = __classPrivateFieldGet(this, _DtlsServer_writeSeq, "f"), _a = _b++, _b), "f"), _a), fragment: f }); }));
}, _DtlsServer_transmitFlight = function _DtlsServer_transmitFlight(datagrams) {
    __classPrivateFieldSet(this, _DtlsServer_lastFlightDatagrams, datagrams, "f");
    __classPrivateFieldSet(this, _DtlsServer_retransmitAttempt, 0, "f");
    for (const d of datagrams)
        __classPrivateFieldGet(this, _DtlsServer_sendDatagram, "f").call(this, d);
    __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_armRetransmit).call(this);
}, _DtlsServer_armRetransmit = function _DtlsServer_armRetransmit() {
    clearTimeout(__classPrivateFieldGet(this, _DtlsServer_retransmitTimer, "f"));
    if (__classPrivateFieldGet(this, _DtlsServer_state, "f") === 'connected' || __classPrivateFieldGet(this, _DtlsServer_state, "f") === 'closed')
        return;
    const timeout = RETRANSMIT_TIMEOUTS_MS[Math.min(__classPrivateFieldGet(this, _DtlsServer_retransmitAttempt, "f"), RETRANSMIT_TIMEOUTS_MS.length - 1)];
    __classPrivateFieldSet(this, _DtlsServer_retransmitTimer, setTimeout(() => {
        __classPrivateFieldSet(this, _DtlsServer_retransmitAttempt, __classPrivateFieldGet(this, _DtlsServer_retransmitAttempt, "f") + 1, "f");
        for (const d of __classPrivateFieldGet(this, _DtlsServer_lastFlightDatagrams, "f"))
            __classPrivateFieldGet(this, _DtlsServer_sendDatagram, "f").call(this, d);
        __classPrivateFieldGet(this, _DtlsServer_instances, "m", _DtlsServer_armRetransmit).call(this);
    }, timeout), "f");
}, _DtlsServer_fail = function _DtlsServer_fail(err) {
    __classPrivateFieldSet(this, _DtlsServer_state, 'closed', "f");
    clearTimeout(__classPrivateFieldGet(this, _DtlsServer_retransmitTimer, "f"));
    clearTimeout(__classPrivateFieldGet(this, _DtlsServer_overallTimeoutTimer, "f"));
    this.emit('error', err);
};
//# sourceMappingURL=handshake.js.map