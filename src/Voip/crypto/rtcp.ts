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
var _SrtcpSendContext_instances, _SrtcpSendContext_cipherKey, _SrtcpSendContext_authKey, _SrtcpSendContext_salt, _SrtcpSendContext_index, _SrtcpSendContext_ssrcBuffer, _SrtcpSendContext_ivBuffer, _SrtcpSendContext_indexBuffer, _SrtcpSendContext_generateIv;
import { writeUInt32BE, writeBigUInt64BE } from '../bytes.js';
import { aesCtr128, hmacSha1 } from './primitives.js';
import { RTCP_AUTH_TAG_LEN, SRTCP_LABEL } from '../types.js';
const RTCP_HEADER_LEN = 8;
function deriveKey(masterKey, masterSalt, label, length) {
    const iv = new Uint8Array(16);
    iv.set(masterSalt.subarray(0, 14), 0);
    iv[7] ^= label;
    const zeros = new Uint8Array(length);
    return aesCtr128(masterKey, iv, zeros);
}
export class SrtcpSendContext {
    constructor(keying) {
        _SrtcpSendContext_instances.add(this);
        _SrtcpSendContext_cipherKey.set(this, void 0);
        _SrtcpSendContext_authKey.set(this, void 0);
        _SrtcpSendContext_salt.set(this, void 0);
        _SrtcpSendContext_index.set(this, 1);
        _SrtcpSendContext_ssrcBuffer.set(this, new Uint8Array(4));
        _SrtcpSendContext_ivBuffer.set(this, new Uint8Array(16));
        _SrtcpSendContext_indexBuffer.set(this, new Uint8Array(8));
        __classPrivateFieldSet(this, _SrtcpSendContext_cipherKey, deriveKey(keying.masterKey, keying.masterSalt, SRTCP_LABEL.ENCRYPTION, 16), "f");
        __classPrivateFieldSet(this, _SrtcpSendContext_authKey, deriveKey(keying.masterKey, keying.masterSalt, SRTCP_LABEL.AUTH, 20), "f");
        __classPrivateFieldSet(this, _SrtcpSendContext_salt, deriveKey(keying.masterKey, keying.masterSalt, SRTCP_LABEL.SALT, 14), "f");
    }
    protect(senderSsrc, rtcpPacket) {
        const splitAt = Math.min(rtcpPacket.length, RTCP_HEADER_LEN);
        const header = rtcpPacket.subarray(0, splitAt);
        const body = rtcpPacket.subarray(splitAt);
        const index = __classPrivateFieldGet(this, _SrtcpSendContext_index, "f") >>> 0;
        __classPrivateFieldSet(this, _SrtcpSendContext_index, (__classPrivateFieldGet(this, _SrtcpSendContext_index, "f") + 1) >>> 0, "f");
        const roc = index >>> 16;
        const seq = index & 0xffff;
        const iv = __classPrivateFieldGet(this, _SrtcpSendContext_instances, "m", _SrtcpSendContext_generateIv).call(this, senderSsrc, roc, seq);
        const encryptedBody = aesCtr128(__classPrivateFieldGet(this, _SrtcpSendContext_cipherKey, "f"), iv, body);
        const withIndexWord = new Uint8Array(header.length + encryptedBody.length + 4);
        withIndexWord.set(header, 0);
        withIndexWord.set(encryptedBody, header.length);
        writeUInt32BE(withIndexWord, 0x80000000 | index, header.length + encryptedBody.length);
        const tag = hmacSha1(__classPrivateFieldGet(this, _SrtcpSendContext_authKey, "f"), withIndexWord).subarray(0, RTCP_AUTH_TAG_LEN);
        const out = new Uint8Array(withIndexWord.length + RTCP_AUTH_TAG_LEN);
        out.set(withIndexWord, 0);
        out.set(tag, withIndexWord.length);
        return out;
    }
}
_SrtcpSendContext_cipherKey = new WeakMap(), _SrtcpSendContext_authKey = new WeakMap(), _SrtcpSendContext_salt = new WeakMap(), _SrtcpSendContext_index = new WeakMap(), _SrtcpSendContext_ssrcBuffer = new WeakMap(), _SrtcpSendContext_ivBuffer = new WeakMap(), _SrtcpSendContext_indexBuffer = new WeakMap(), _SrtcpSendContext_instances = new WeakSet(), _SrtcpSendContext_generateIv = function _SrtcpSendContext_generateIv(ssrc, roc, seq) {
    __classPrivateFieldGet(this, _SrtcpSendContext_ivBuffer, "f").fill(0);
    __classPrivateFieldGet(this, _SrtcpSendContext_ivBuffer, "f").set(__classPrivateFieldGet(this, _SrtcpSendContext_salt, "f").subarray(0, 14), 0);
    writeUInt32BE(__classPrivateFieldGet(this, _SrtcpSendContext_ssrcBuffer, "f"), ssrc, 0);
    for (let i = 0; i < 4; i++)
        __classPrivateFieldGet(this, _SrtcpSendContext_ivBuffer, "f")[4 + i] ^= __classPrivateFieldGet(this, _SrtcpSendContext_ssrcBuffer, "f")[i];
    const index = (BigInt(roc >>> 0) << 16n) | BigInt(seq & 0xffff);
    writeBigUInt64BE(__classPrivateFieldGet(this, _SrtcpSendContext_indexBuffer, "f"), index, 0);
    for (let i = 0; i < 6; i++)
        __classPrivateFieldGet(this, _SrtcpSendContext_ivBuffer, "f")[8 + i] ^= __classPrivateFieldGet(this, _SrtcpSendContext_indexBuffer, "f")[2 + i];
    return __classPrivateFieldGet(this, _SrtcpSendContext_ivBuffer, "f");
};
//# sourceMappingURL=rtcp.js.map