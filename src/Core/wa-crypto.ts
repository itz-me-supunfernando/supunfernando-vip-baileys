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
/* baileys-1.1.1 Core — Native WhatsApp App-State HKDF, MD5 & LTHash Engine */
import { createHash, hkdfSync } from 'node:crypto';

const toBuffer = (data) => (Buffer.isBuffer(data) ? data : Buffer.from(data));

export function md5(buffer) {
    return createHash('md5').update(toBuffer(buffer)).digest();
}

export function hkdf(buffer, expandedLength, info) {
    const ikm = toBuffer(buffer);
    const salt = info?.salt ? toBuffer(info.salt) : Buffer.alloc(0);
    const infoBytes = info?.info ? Buffer.from(info.info, 'utf8') : Buffer.alloc(0);
    return Buffer.from(hkdfSync('sha256', ikm, salt, infoBytes, expandedLength));
}

export function expandAppStateKeys(keyData) {
    const expanded = hkdf(keyData, 160, { info: 'WhatsApp Mutation Keys' });
    return {
        indexKey: expanded.subarray(0, 32),
        valueEncryptionKey: expanded.subarray(32, 64),
        valueMacKey: expanded.subarray(64, 96),
        snapshotMacKey: expanded.subarray(96, 128),
        patchMacKey: expanded.subarray(128, 160)
    };
}

export class LTHashAntiTampering {
    constructor(salt = 'WhatsApp Patch Integrity') {
        this.salt = salt;
    }

    _expand(input) {
        return hkdf(input, 128, { info: this.salt });
    }

    _apply(base, items, add) {
        const out = Buffer.from(base);
        const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
        for (const item of items) {
            const expanded = this._expand(item);
            const itemView = new DataView(expanded.buffer, expanded.byteOffset, expanded.byteLength);
            for (let i = 0; i < 128; i += 2) {
                const a = view.getUint16(i, true);
                const b = itemView.getUint16(i, true);
                view.setUint16(i, (add ? a + b : a - b) & 0xffff, true);
            }
        }
        return out;
    }

    subtractThenAdd(base, subtract, add) {
        let state = Buffer.from(base);
        if (subtract && subtract.length > 0) {
            state = this._apply(state, subtract, false);
        }
        if (add && add.length > 0) {
            state = this._apply(state, add, true);
        }
        return state;
    }
}

export default { md5, hkdf, expandAppStateKeys, LTHashAntiTampering };
