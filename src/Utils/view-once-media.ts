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
import crypto from 'crypto';
import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import { deflateSync } from 'zlib';

const execFileAsync = promisify(execFile);

const wrapTextLines = (text, maxChars = 32) => {
    const paragraphs = String(text ?? '').split(/\r?\n/);
    const lines = [];
    for (const paragraph of paragraphs) {
        const words = paragraph.split(/\s+/);
        let current = '';
        for (const word of words) {
            if (!word)
                continue;
            const candidate = current ? `${current} ${word}` : word;
            if (candidate.length <= maxChars) {
                current = candidate;
            }
            else {
                if (current)
                    lines.push(current.trimEnd());
                let rest = word;
                while (rest.length > maxChars) {
                    lines.push(rest.slice(0, maxChars));
                    rest = rest.slice(maxChars);
                }
                current = rest;
            }
        }
        if (current.trimEnd() || !paragraph.trim()) {
            lines.push(current.trimEnd());
        }
    }
    return lines.length ? lines : [''];
};

const escapeXml = (s) => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const FONT_5X7 = {
    ' ': [0, 0, 0, 0, 0], '!': [0, 0, 95, 0, 0], '"': [0, 7, 0, 7, 0], '#': [20, 127, 20, 127, 20],
    '$': [36, 42, 127, 42, 18], '%': [35, 19, 8, 100, 98], '&': [54, 73, 85, 34, 80], "'": [0, 5, 3, 0, 0],
    '(': [0, 28, 34, 65, 0], ')': [0, 65, 34, 28, 0], '*': [20, 8, 62, 8, 20], '+': [8, 8, 62, 8, 8],
    ',': [0, 80, 48, 0, 0], '-': [8, 8, 8, 8, 8], '.': [0, 96, 96, 0, 0], '/': [32, 16, 8, 4, 2],
    '0': [62, 81, 73, 69, 62], '1': [0, 66, 127, 64, 0], '2': [66, 97, 81, 73, 70], '3': [33, 65, 69, 75, 49],
    '4': [24, 20, 18, 127, 16], '5': [39, 69, 69, 69, 57], '6': [60, 74, 73, 73, 48], '7': [1, 113, 9, 5, 3],
    '8': [54, 73, 73, 73, 54], '9': [6, 73, 73, 41, 30], ':': [0, 54, 54, 0, 0], ';': [0, 86, 54, 0, 0],
    '<': [8, 20, 34, 65, 0], '=': [20, 20, 20, 20, 20], '>': [0, 65, 34, 20, 8], '?': [2, 1, 81, 9, 6],
    '@': [50, 73, 121, 65, 62], 'A': [126, 17, 17, 17, 126], 'B': [127, 73, 73, 73, 54], 'C': [62, 65, 65, 65, 34],
    'D': [127, 65, 65, 34, 28], 'E': [127, 73, 73, 73, 65], 'F': [127, 9, 9, 9, 1], 'G': [62, 65, 73, 73, 122],
    'H': [127, 8, 8, 8, 127], 'I': [0, 65, 127, 65, 0], 'J': [32, 64, 65, 63, 1], 'K': [127, 8, 20, 34, 65],
    'L': [127, 64, 64, 64, 64], 'M': [127, 2, 12, 2, 127], 'N': [127, 4, 8, 16, 127], 'O': [62, 65, 65, 65, 62],
    'P': [127, 9, 9, 9, 6], 'Q': [62, 65, 81, 33, 94], 'R': [127, 9, 25, 41, 70], 'S': [70, 73, 73, 73, 49],
    'T': [1, 1, 127, 1, 1], 'U': [63, 64, 64, 64, 63], 'V': [31, 32, 64, 32, 31], 'W': [63, 64, 56, 64, 63],
    'X': [99, 20, 8, 20, 99], 'Y': [7, 8, 112, 8, 7], 'Z': [97, 81, 73, 69, 67], '[': [0, 127, 65, 65, 0],
    '\\': [2, 4, 8, 16, 32], ']': [0, 65, 65, 127, 0], '^': [4, 2, 1, 2, 4], '_': [64, 64, 64, 64, 64],
    '`': [0, 1, 2, 4, 0], 'a': [32, 84, 84, 84, 120], 'b': [127, 72, 68, 68, 56], 'c': [56, 68, 68, 68, 32],
    'd': [56, 68, 68, 72, 127], 'e': [56, 84, 84, 84, 24], 'f': [8, 126, 9, 1, 2], 'g': [12, 82, 82, 82, 62],
    'h': [127, 8, 4, 4, 120], 'i': [0, 68, 125, 64, 0], 'j': [32, 64, 68, 61, 0], 'k': [127, 16, 40, 68, 0],
    'l': [0, 65, 127, 64, 0], 'm': [124, 4, 24, 4, 120], 'n': [124, 8, 4, 4, 120], 'o': [56, 68, 68, 68, 56],
    'p': [124, 20, 20, 20, 8], 'q': [8, 20, 20, 24, 124], 'r': [124, 8, 4, 4, 8], 's': [72, 84, 84, 84, 32],
    't': [4, 63, 68, 64, 32], 'u': [60, 64, 64, 32, 124], 'v': [28, 32, 64, 32, 28], 'w': [60, 64, 48, 64, 60],
    'x': [68, 40, 16, 40, 68], 'y': [12, 80, 80, 80, 60], 'z': [68, 100, 84, 76, 68], '{': [0, 8, 54, 65, 0],
    '|': [0, 0, 127, 0, 0], '}': [0, 65, 54, 8, 0], '~': [8, 4, 8, 16, 8]
};

const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        c ^= buf[i];
        for (let k = 0; k < 8; k++)
            c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
};

const pngChunk = (type, data) => {
    const typeBuf = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crc]);
};

const encodePngRgba = (width, height, rgba) => {
    const stride = width * 4;
    const raw = Buffer.alloc((stride + 1) * height);
    for (let y = 0; y < height; y++) {
        raw[y * (stride + 1)] = 0;
        rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        pngChunk('IHDR', ihdr),
        pngChunk('IDAT', deflateSync(raw)),
        pngChunk('IEND', Buffer.alloc(0))
    ]);
};

const renderBitmapTextPng = (text) => {
    const lines = wrapTextLines(text, 28);
    const scale = 4;
    const charW = 6 * scale;
    const lineH = 10 * scale;
    const padX = 48;
    const padY = 56;
    const headerH = 44;
    const maxLen = Math.max(10, ...lines.map(l => l.length));
    const width = Math.max(480, Math.min(960, maxLen * charW + padX * 2));
    const height = Math.max(260, padY * 2 + headerH + lines.length * lineH);
    const rgba = Buffer.alloc(width * height * 4);
    const fillRect = (x0, y0, w, h, r, g, b, a = 255) => {
        const x1 = Math.min(width, Math.max(0, x0 + w));
        const y1 = Math.min(height, Math.max(0, y0 + h));
        for (let y = Math.max(0, y0); y < y1; y++) {
            for (let x = Math.max(0, x0); x < x1; x++) {
                const idx = (y * width + x) * 4;
                rgba[idx] = r;
                rgba[idx + 1] = g;
                rgba[idx + 2] = b;
                rgba[idx + 3] = a;
            }
        }
    };
    fillRect(0, 0, width, height, 15, 23, 42);
    fillRect(20, 20, width - 40, height - 40, 30, 41, 59);
    const drawString = (str, startX, startY, s, r, g, b) => {
        for (let i = 0; i < str.length; i++) {
            const glyph = FONT_5X7[str[i]] || FONT_5X7['?'];
            const gx = startX + i * 6 * s;
            for (let col = 0; col < 5; col++) {
                const bits = glyph[col];
                for (let row = 0; row < 7; row++) {
                    if (bits & (1 << row)) {
                        fillRect(gx + col * s, startY + row * s, s, s, r, g, b);
                    }
                }
            }
        }
    };
    drawString('VIEW ONCE', padX, 40, 2, 148, 163, 184);
    lines.forEach((line, idx) => {
        const lineW = line.length * charW;
        const x = Math.max(padX, Math.floor((width - lineW) / 2));
        const y = padY + headerH + idx * lineH;
        drawString(line, x, y, scale, 248, 250, 252);
    });
    return encodePngRgba(width, height, rgba);
};

export const renderViewOnceTextImage = async (text, opts = {}) => {
    const bg = opts.background || '#0f172a';
    const card = opts.card || '#1e293b';
    const color = opts.color || '#f8fafc';
    const title = opts.title || 'VIEW ONCE MESSAGE';
    const lines = wrapTextLines(text, 32);
    const lineHeight = 46;
    const width = 800;
    const height = Math.max(360, 180 + lines.length * lineHeight);
    const startY = Math.round((height - lines.length * lineHeight) / 2) + 46;
    const sharpMod = await import('sharp').catch(() => null);
    const sharpFn = sharpMod?.default || sharpMod;
    if (typeof sharpFn === 'function') {
        const tspans = lines
            .map((line, i) => `<tspan x="400" dy="${i === 0 ? 0 : lineHeight}">${escapeXml(line || ' ')}</tspan>`)
            .join('');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
            <rect width="100%" height="100%" fill="${escapeXml(bg)}"/>
            <rect x="32" y="32" width="${width - 64}" height="${height - 64}" rx="28" fill="${escapeXml(card)}" stroke="#334155" stroke-width="2"/>
            <text x="400" y="84" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" letter-spacing="3" fill="#94a3b8">${escapeXml(title)}</text>
            <text x="400" y="${startY}" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="600" fill="${escapeXml(color)}">${tspans}</text>
        </svg>`;
        return sharpFn(Buffer.from(svg)).png().toBuffer();
    }
    return renderBitmapTextPng(text);
};

export const sendViewOnceText = async (sock, jid, text, options = {}) => {
    const { wrap = true, background, card, color, title, ...rest } = options;
    const str = String(text ?? '');
    if (!wrap) {
        return sock.sendMessage(jid, { text: str }, rest);
    }
    const image = await renderViewOnceTextImage(str, { background, card, color, title });
    return sock.sendMessage(jid, { image, viewOnce: true }, rest);
};

export const sendViewOnceSticker = async (sock, jid, sticker, options = {}) => {
    const { asImage = true, ...rest } = options;
    let input = sticker;
    if (sticker && typeof sticker === 'object' && !Buffer.isBuffer(sticker) && !sticker.url && !sticker.stream) {
        if (typeof sticker.download === 'function') {
            input = await sticker.download();
        }
    }
    else if (typeof sticker === 'string') {
        input = /^https?:\/\//i.test(sticker)
            ? Buffer.from(await (await fetch(sticker)).arrayBuffer())
            : await fs.promises.readFile(sticker);
    }
    else if (sticker && typeof sticker === 'object' && typeof sticker.url === 'string') {
        input = /^https?:\/\//i.test(sticker.url)
            ? Buffer.from(await (await fetch(sticker.url)).arrayBuffer())
            : await fs.promises.readFile(sticker.url);
    }
    if (asImage && Buffer.isBuffer(input)) {
        const isPng = input.length >= 4 && input[0] === 0x89 && input[1] === 0x50 && input[2] === 0x4e && input[3] === 0x47;
        const isJpg = input.length >= 3 && input[0] === 0xff && input[1] === 0xd8 && input[2] === 0xff;
        if (isPng || isJpg) {
            return sock.sendMessage(jid, { image: input, viewOnce: true }, rest);
        }
        try {
            const sharpMod = await import('sharp').catch(() => null);
            const sharpFn = sharpMod?.default || sharpMod;
            if (typeof sharpFn === 'function') {
                const png = await sharpFn(input, { animated: false }).png().toBuffer();
                return sock.sendMessage(jid, { image: png, viewOnce: true }, rest);
            }
        }
        catch { }
        try {
            const jimpMod = await import('jimp').catch(() => null);
            const JimpCls = jimpMod?.Jimp || jimpMod?.default;
            if (JimpCls?.read) {
                const img = await JimpCls.read(input);
                const png = await img.getBuffer('image/png');
                return sock.sendMessage(jid, { image: png, viewOnce: true }, rest);
            }
        }
        catch { }
        try {
            const tmpDir = os.tmpdir();
            const id = crypto.randomUUID();
            const inPath = path.join(tmpDir, `vosticker_${id}.webp`);
            const outPath = path.join(tmpDir, `vosticker_${id}.png`);
            await fs.promises.writeFile(inPath, input);
            try {
                await execFileAsync('ffmpeg', ['-y', '-i', inPath, '-frames:v', '1', outPath]);
                const png = await fs.promises.readFile(outPath);
                return sock.sendMessage(jid, { image: png, viewOnce: true }, rest);
            }
            finally {
                await fs.promises.unlink(inPath).catch(() => { });
                await fs.promises.unlink(outPath).catch(() => { });
            }
        }
        catch { }
    }
    return sock.sendMessage(jid, { sticker: input, viewOnce: true }, rest);
};
