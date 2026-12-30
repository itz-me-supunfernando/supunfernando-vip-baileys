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
/* baileys-1.1.1 Utils — Sticker Maker with EXIF Metadata */
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';

function buildExifBuffer(pack = 'baileys-1.1.1', author = 'Supun Fernando', emojis = ['✨'], id = randomBytes(16).toString('hex')) {
    const json = JSON.stringify({
        'sticker-pack-id': id,
        'sticker-pack-name': pack,
        'sticker-pack-publisher': author,
        emojis
    });
    const exifHeader = Buffer.from([
        0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
        0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x16, 0x00, 0x00, 0x00
    ]);
    const jsonBuf = Buffer.from(json, 'utf8');
    exifHeader.writeUInt32LE(jsonBuf.length, 14);
    return Buffer.concat([exifHeader, jsonBuf]);
}

async function resolveInputBuffer(input) {
    if (Buffer.isBuffer(input)) return input;
    if (input instanceof Uint8Array) return Buffer.from(input);
    if (typeof input === 'string') {
        if (/^https?:\/\//i.test(input)) {
            const res = await fetch(input);
            if (!res.ok) throw new Error(`Failed to fetch sticker source: HTTP ${res.status}`);
            return Buffer.from(await res.arrayBuffer());
        }
        return readFile(input);
    }
    throw new TypeError('Sticker input must be a Buffer, Uint8Array, file path, or URL');
}

export async function makeSticker(input, options = {}) {
    let buf = await resolveInputBuffer(input);
    // Use optional sharp if installed to resize/convert to 512x512 WebP
    try {
        const sharpMod = await import('sharp');
        const sharp = sharpMod.default || sharpMod;
        buf = await sharp(buf)
            .resize(512, 512, { fit: options.type === 'crop' ? 'cover' : 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: options.quality ?? 80 })
            .toBuffer();
    } catch {
        // Zero-dep fallback: return input WebP buffer directly
    }

    const exif = buildExifBuffer(options.pack, options.author, options.categories || options.emojis, options.id);
    return {
        sticker: buf,
        exif,
        pack: options.pack || 'baileys-1.1.1',
        author: options.author || 'Supun Fernando'
    };
}

export async function createSticker(input, options = {}) {
    const res = await makeSticker(input, options);
    return res.sticker;
}
