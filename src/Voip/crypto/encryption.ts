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
import { TEXT_ENCODER } from '../bytes.js';
import { randomBytes } from './primitives.js';
export function derivePerJidSrtpKey(callKey, deviceJid) {
    const output = hkdf(callKey, null, TEXT_ENCODER.encode(deviceJid), 46);
    return {
        masterKey: output.subarray(0, 16),
        masterSalt: output.subarray(16, 30)
    };
}
export function generateCallKey() {
    return randomBytes(32);
}
//# sourceMappingURL=encryption.js.map