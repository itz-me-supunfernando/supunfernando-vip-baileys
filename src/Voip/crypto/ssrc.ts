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
import { hkdf } from '../shim/crypto.js';
import { readUInt32LE, TEXT_ENCODER, writeUInt32LE } from '../bytes.js';
export function generateSecureSsrc(callId, selfJid, counter = 0) {
    const key = TEXT_ENCODER.encode(callId);
    const salt = new Uint8Array(4);
    writeUInt32LE(salt, counter, 0);
    const info = TEXT_ENCODER.encode(selfJid);
    const result = hkdf(key, salt, info, 4);
    return readUInt32LE(result, 0);
}
export const WASM_RELAY_STREAM_SLOT_WORDS = [0, 1, 4, 2, 3, 5, 7, 8, 6];
export function deriveWasmRelayStreamSsrcs(callId, participantId) {
    return WASM_RELAY_STREAM_SLOT_WORDS.map((slotWord) => generateSecureSsrc(callId, participantId, slotWord));
}
//# sourceMappingURL=ssrc.js.map