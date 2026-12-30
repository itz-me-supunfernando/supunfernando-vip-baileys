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
/* baileys-1.1.1 Core — Native Zlib Compression & Zero-Dependency ZIP Builder */
import {
    crc32,
    deflateRawSync,
    deflateSync,
    gunzipSync,
    gzipSync,
    inflateRawSync,
    inflateSync
} from 'node:zlib';

const toUint8 = (data) => (data instanceof Uint8Array ? data : new Uint8Array(data));

export const inflateSyncCompat = (data) => new Uint8Array(inflateSync(toUint8(data)));
export const deflateSyncCompat = (data, opts) => new Uint8Array(deflateSync(toUint8(data), opts));
export const gzipSyncCompat = (data, opts) => new Uint8Array(gzipSync(toUint8(data), opts));
export const gunzipSyncCompat = (data) => new Uint8Array(gunzipSync(toUint8(data)));
export const inflateRaw = (data) => new Uint8Array(inflateRawSync(toUint8(data)));
export const deflateRaw = (data, opts) => new Uint8Array(deflateRawSync(toUint8(data), opts));

export function zipSync(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, entry] of Object.entries(files || {})) {
        const rawData = Array.isArray(entry) ? entry[0] : entry;
        const opts = Array.isArray(entry) ? (entry[1] || {}) : {};
        const level = opts.level ?? 6;
        const data = Buffer.isBuffer(rawData) ? rawData : Buffer.from(rawData);
        const nameBuf = Buffer.from(name, 'utf8');
        const crc = crc32(data) >>> 0;
        const compressed = level === 0 ? data : deflateRawSync(data, { level });
        const method = level === 0 ? 0 : 8;

        const localHeader = Buffer.allocUnsafe(30);
        localHeader.writeUInt32LE(0x04034b50, 0);
        localHeader.writeUInt16LE(20, 4);
        localHeader.writeUInt16LE(0, 6);
        localHeader.writeUInt16LE(method, 8);
        localHeader.writeUInt16LE(0, 10);
        localHeader.writeUInt16LE(0, 12);
        localHeader.writeUInt32LE(crc, 14);
        localHeader.writeUInt32LE(compressed.length, 18);
        localHeader.writeUInt32LE(data.length, 22);
        localHeader.writeUInt16LE(nameBuf.length, 26);
        localHeader.writeUInt16LE(0, 28);

        localParts.push(localHeader, nameBuf, compressed);

        const centralHeader = Buffer.allocUnsafe(46);
        centralHeader.writeUInt32LE(0x02014b50, 0);
        centralHeader.writeUInt16LE(20, 4);
        centralHeader.writeUInt16LE(20, 6);
        centralHeader.writeUInt16LE(0, 8);
        centralHeader.writeUInt16LE(method, 10);
        centralHeader.writeUInt16LE(0, 12);
        centralHeader.writeUInt16LE(0, 14);
        centralHeader.writeUInt32LE(crc, 16);
        centralHeader.writeUInt32LE(compressed.length, 20);
        centralHeader.writeUInt32LE(data.length, 24);
        centralHeader.writeUInt16LE(nameBuf.length, 28);
        centralHeader.writeUInt16LE(0, 30);
        centralHeader.writeUInt16LE(0, 32);
        centralHeader.writeUInt16LE(0, 34);
        centralHeader.writeUInt16LE(0, 36);
        centralHeader.writeUInt32LE(0, 38);
        centralHeader.writeUInt32LE(offset, 42);

        centralParts.push(centralHeader, nameBuf);
        offset += 30 + nameBuf.length + compressed.length;
    }

    const centralDir = Buffer.concat(centralParts);
    const count = Object.keys(files || {}).length;
    const eocd = Buffer.allocUnsafe(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(count, 8);
    eocd.writeUInt16LE(count, 10);
    eocd.writeUInt32LE(centralDir.length, 12);
    eocd.writeUInt32LE(offset, 16);
    eocd.writeUInt16LE(0, 20);

    return new Uint8Array(Buffer.concat([...localParts, centralDir, eocd]));
}

export function zip(files, optsOrCb, maybeCb) {
    const cb = typeof optsOrCb === 'function' ? optsOrCb : maybeCb;
    try {
        const out = zipSync(files);
        if (typeof cb === 'function') cb(null, out);
        return out;
    } catch (err) {
        if (typeof cb === 'function') cb(err);
        else throw err;
    }
}

export {
    inflateSyncCompat as inflateSync,
    deflateSyncCompat as deflateSync,
    gzipSyncCompat as gzipSync,
    gunzipSyncCompat as gunzipSync
};
