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
/* baileys-1.1.1 Core — Zero-Dependency Media, Audio, Thumbnail & Link Helpers */

export function parseAudioDuration(buffer) {
    if (!buffer || buffer.length < 16) return undefined;
    const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    // WAV (RIFF....WAVE)
    if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WAVE') {
        const byteRate = buf.readUInt32LE(28);
        if (byteRate > 0) {
            return Math.max(1, Math.round((buf.length - 44) / byteRate));
        }
    }
    // OGG Opus/Vorbis: scan last OggS page granule position (48kHz for Opus)
    if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
        for (let i = buf.length - 14; i >= 0; i--) {
            if (buf[i] === 0x4f && buf[i + 1] === 0x67 && buf[i + 2] === 0x67 && buf[i + 3] === 0x53) {
                const lo = buf.readUInt32LE(i + 6);
                const hi = buf.readUInt32LE(i + 10);
                const granule = hi * 4294967296 + lo;
                if (granule > 0) return Math.max(1, Math.round(granule / 48000));
            }
        }
    }
    return undefined;
}

export function generateWaveformSamples(buffer, points = 64) {
    const samples = new Uint8Array(points);
    if (!buffer || buffer.length === 0) return samples;
    const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    const step = Math.max(1, Math.floor(buf.length / points));
    for (let i = 0; i < points; i++) {
        const offset = Math.min(buf.length - 1, i * step);
        samples[i] = Math.min(100, Math.round((buf[offset] / 255) * 100));
    }
    return samples;
}

export function parseImageDimensions(buffer) {
    if (!buffer || buffer.length < 24) return undefined;
    const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), mime: 'image/png' };
    }
    // WEBP VP8X / VP8
    if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
        if (buf.subarray(12, 16).toString('ascii') === 'VP8X' && buf.length >= 30) {
            const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
            const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
            return { width: w, height: h, mime: 'image/webp' };
        }
    }
    // JPEG SOF0/SOF2
    if (buf[0] === 0xff && buf[1] === 0xd8) {
        let i = 2;
        while (i + 9 < buf.length) {
            if (buf[i] !== 0xff) break;
            const marker = buf[i + 1];
            const len = buf.readUInt16BE(i + 2);
            if (marker === 0xc0 || marker === 0xc2) {
                return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5), mime: 'image/jpeg' };
            }
            i += 2 + len;
        }
    }
    return undefined;
}

export async function fetchLinkMetadata(url, timeoutMs = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { 'user-agent': 'WhatsApp/2.24.0 A' }
        });
        if (!res.ok) return null;
        const html = await res.text();
        const pickMeta = (prop) => {
            const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i');
            return re.exec(html)?.[1];
        };
        const titleMatch = /<title[^>]*>([^<]+)<\/title>/i.exec(html);
        return {
            url,
            title: pickMeta('og:title') || titleMatch?.[1]?.trim() || url,
            description: pickMeta('og:description') || pickMeta('description') || '',
            image: pickMeta('og:image') || undefined
        };
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}
