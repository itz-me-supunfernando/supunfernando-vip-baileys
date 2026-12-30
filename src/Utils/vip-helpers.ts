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
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { Boom } from '../Core/errors.js';
import { proto } from '../../WAProto/index.js';

/**
 * Build a WhatsApp ContextInfo object from a shorthand specification.
 */
export function makeContextInfo(options = {}) {
    if (!options || typeof options !== 'object') {
        return {};
    }
    const {
        mentions,
        mentionedJid,
        newsletter,
        externalAdReply,
        quoted,
        forwardingScore,
        isForwarded,
        ...rest
    } = options;

    const contextInfo = { ...rest };

    const resolvedMentions = mentionedJid ?? mentions;
    if (Array.isArray(resolvedMentions)) {
        contextInfo.mentionedJid = resolvedMentions;
    }

    if (newsletter && typeof newsletter === 'object') {
        contextInfo.forwardedNewsletterMessageInfo = {
            newsletterJid: newsletter.jid ?? newsletter.newsletterJid,
            newsletterName: newsletter.name ?? newsletter.newsletterName ?? '',
            ...(newsletter.serverMessageId !== undefined ? { serverMessageId: newsletter.serverMessageId } : {})
        };
        if (contextInfo.isForwarded === undefined && isForwarded === undefined) {
            contextInfo.isForwarded = true;
        }
        if (contextInfo.forwardingScore === undefined && forwardingScore === undefined) {
            contextInfo.forwardingScore = 1;
        }
    }

    if (isForwarded !== undefined) {
        contextInfo.isForwarded = isForwarded;
    }
    if (forwardingScore !== undefined) {
        contextInfo.forwardingScore = forwardingScore;
    }

    if (externalAdReply && typeof externalAdReply === 'object') {
        const rawMediaType = externalAdReply.mediaType;
        let mediaType = 1;
        if (rawMediaType === 'video' || rawMediaType === 2) {
            mediaType = 2;
        } else if (rawMediaType === 'none' || rawMediaType === 0) {
            mediaType = 0;
        } else if (typeof rawMediaType === 'number') {
            mediaType = rawMediaType;
        }

        contextInfo.externalAdReply = {
            ...externalAdReply,
            mediaType,
            ...(externalAdReply.renderLargerThumbnail !== undefined
                ? { renderLargerThumbnail: externalAdReply.renderLargerThumbnail }
                : { renderLargerThumbnail: false })
        };
    }

    if (quoted?.key) {
        contextInfo.stanzaId = quoted.key.id;
        contextInfo.participant = quoted.key.participant || quoted.key.remoteJid;
        if (quoted.message) {
            contextInfo.quotedMessage = quoted.message;
        }
    }

    return contextInfo;
}

/**
 * Check whether a Buffer is an OGG Opus audio stream.
 */
export function isOggOpus(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 36) {
        return false;
    }
    return buffer.subarray(0, 4).toString('ascii') === 'OggS' && buffer.includes(Buffer.from('OpusHead'));
}

function resolveFfmpegBin(customPath) {
    if (customPath) {
        return customPath;
    }
    try {
        const req = createRequire(import.meta.url);
        return req('@ffmpeg-installer/ffmpeg').path || 'ffmpeg';
    } catch {
        return 'ffmpeg';
    }
}

/**
 * Convert an audio Buffer (or file path) to an OGG Opus voice note Buffer using ffmpeg.
 */
export async function convertToVoiceNote(input, options = {}) {
    const buffer = typeof input === 'string'
        ? await fs.promises.readFile(input)
        : Buffer.isBuffer(input)
            ? input
            : null;
    if (!buffer) {
        throw new Boom('convertToVoiceNote requires a Buffer or file path', { statusCode: 400 });
    }
    if (isOggOpus(buffer)) {
        return buffer;
    }

    const id = crypto.randomBytes(6).toString('hex');
    const tmpDir = os.tmpdir();
    const inPath = path.join(tmpDir, `baileys_vn_${id}.input`);
    const outPath = path.join(tmpDir, `baileys_vn_${id}.ogg`);
    const bin = resolveFfmpegBin(options.ffmpegPath);

    try {
        await fs.promises.writeFile(inPath, buffer);
        await new Promise((resolve, reject) => {
            let stderr = '';
            const proc = spawn(bin, [
                '-y',
                '-hide_banner',
                '-i', inPath,
                '-vn',
                '-c:a', 'libopus',
                '-b:a', options.bitrate || '64k',
                '-vbr', 'on',
                '-compression_level', '10',
                '-ar', '48000',
                '-ac', '1',
                '-f', 'ogg',
                outPath
            ], {
                stdio: ['ignore', 'ignore', 'pipe'],
                timeout: options.timeoutMs || 120000,
                killSignal: 'SIGKILL'
            });
            proc.stderr.on('data', chunk => {
                stderr = (stderr + chunk).slice(-4000);
            });
            proc.on('error', () => reject(new Boom('ffmpeg is not available in PATH for convertToVoiceNote', { statusCode: 500 })));
            proc.on('close', code => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Boom(`ffmpeg voice note conversion failed: ${stderr.split(/[\r\n]+/).filter(Boolean).pop() || `code ${code}`}`, { statusCode: 500 }));
                }
            });
        });
        return await fs.promises.readFile(outPath);
    } finally {
        fs.promises.unlink(inPath).catch(() => {});
        fs.promises.unlink(outPath).catch(() => {});
    }
}

/**
 * Normalize sticker pack options into `{ stickerPack: ... }` for `sendMessage`.
 */
export function makeStickerPack(pack = {}) {
    if (!pack || typeof pack !== 'object') {
        throw new Boom('makeStickerPack requires a pack object', { statusCode: 400 });
    }
    const rawStickers = Array.isArray(pack.stickers) ? pack.stickers : [];
    const normalizedStickers = rawStickers.map((item) => {
        if (Buffer.isBuffer(item) || typeof item === 'string') {
            return { data: Buffer.isBuffer(item) ? item : { url: item } };
        }
        if (item && typeof item === 'object') {
            return {
                ...item,
                data: item.data ?? item.sticker ?? item.url
            };
        }
        return item;
    });

    const cover = pack.cover ?? normalizedStickers[0]?.data;
    return {
        stickerPack: {
            name: pack.name ?? 'Sticker Pack',
            publisher: pack.publisher ?? 'Mr. Supun Fernando',
            description: pack.description ?? '',
            cover,
            stickers: normalizedStickers
        }
    };
}

function unwrapMessageNode(msg) {
    if (!msg || typeof msg !== 'object') {
        return undefined;
    }
    const m = msg.message ?? msg;
    return m?.ephemeralMessage?.message
        ?? m?.viewOnceMessage?.message
        ?? m?.viewOnceMessageV2?.message
        ?? m?.viewOnceMessageV2Extension?.message
        ?? m;
}

/**
 * Check if a WAMessage contains an audio sticker.
 */
export function isAudioSticker(msg) {
    const inner = unwrapMessageNode(msg);
    if (!inner) {
        return false;
    }
    const sticker = inner.stickerMessage ?? inner.audioStickerMessage?.message?.stickerMessage;
    return Boolean(sticker?.audioMessage);
}

/**
 * Extract the audio sticker payload (`{ stickerMessage, audioMessage, emojis }`) from a WAMessage.
 */
export function getAudioSticker(msg) {
    const inner = unwrapMessageNode(msg);
    if (!inner) {
        return null;
    }
    const stickerMessage = inner.stickerMessage ?? inner.audioStickerMessage?.message?.stickerMessage;
    if (!stickerMessage?.audioMessage) {
        return null;
    }
    return {
        stickerMessage,
        audioMessage: stickerMessage.audioMessage,
        emojis: stickerMessage.emojis ?? []
    };
}

function normalizeNativeFlowButtonsList(buttons = []) {
    return (Array.isArray(buttons) ? buttons : []).map((btn) => {
        if (!btn || typeof btn !== 'object') {
            return btn;
        }
        const icon = btn.icon ? String(btn.icon).toUpperCase() : undefined;

        if (typeof btn.buttonParamsJson === 'string') {
            const rawJson = btn.buttonParamsJson.trim() || '{}';
            if (!icon) {
                return { name: btn.name, buttonParamsJson: rawJson };
            }
            try {
                const parsed = JSON.parse(rawJson);
                if (!parsed.icon) {
                    parsed.icon = icon;
                }
                return { name: btn.name, buttonParamsJson: JSON.stringify(parsed) };
            } catch {
                return { name: btn.name, buttonParamsJson: rawJson };
            }
        }

        if (btn.name && btn.params !== undefined) {
            const payload = { ...(btn.params || {}), ...(icon ? { icon } : {}) };
            return { name: btn.name, buttonParamsJson: JSON.stringify(payload) };
        }

        const type = btn.type || (btn.url ? 'url' : btn.phone || btn.call ? 'call' : btn.code || btn.copy ? 'copy' : btn.sections ? 'list' : 'reply');
        if (type === 'url' || type === 'cta_url') {
            return {
                name: 'cta_url',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.text ?? btn.displayText ?? 'Open',
                    url: btn.url,
                    merchant_url: btn.merchantUrl ?? btn.url,
                    ...(icon ? { icon } : {})
                })
            };
        }
        if (type === 'call' || type === 'cta_call') {
            return {
                name: 'cta_call',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.text ?? btn.displayText ?? 'Call',
                    phone_number: btn.phone ?? btn.call ?? btn.phoneNumber,
                    ...(icon ? { icon } : {})
                })
            };
        }
        if (type === 'copy' || type === 'cta_copy') {
            return {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                    display_text: btn.text ?? btn.displayText ?? 'Copy',
                    copy_code: btn.code ?? btn.copy ?? btn.copyCode,
                    ...(icon ? { icon } : {})
                })
            };
        }
        if (type === 'list' || type === 'single_select') {
            return {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: btn.title ?? btn.text ?? 'Select',
                    sections: btn.sections ?? btn.params?.sections ?? [],
                    ...(icon ? { icon } : {})
                })
            };
        }
        return {
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: btn.text ?? btn.displayText ?? btn.title ?? 'OK',
                id: btn.id ?? btn.rowId ?? btn.text ?? 'btn',
                ...(icon ? { icon } : {})
            })
        };
    });
}

/**
 * Normalize shorthand `sendInteractive` / `interactive` payloads into a `sendMessage`-compatible payload.
 */
export function normalizeInteractivePayload(content = {}) {
    if (!content || typeof content !== 'object') {
        throw new Boom('sendInteractive requires a content object', { statusCode: 400 });
    }
    if (content.interactiveMessage) {
        return {
            rawMessage: {
                viewOnceMessage: {
                    message: {
                        interactiveMessage: proto.Message.InteractiveMessage.fromObject(content.interactiveMessage)
                    }
                }
            }
        };
    }

    const spec = content.interactive && typeof content.interactive === 'object' ? content.interactive : content;
    const buttons = normalizeNativeFlowButtonsList(spec.buttons || []);
    const messageParamsJson = spec.messageParams
        ? (typeof spec.messageParams === 'string' ? spec.messageParams : JSON.stringify(spec.messageParams))
        : JSON.stringify({});

    const payload = {
        text: spec.body ?? spec.text ?? '',
        footer: spec.footer ?? '',
        title: spec.title ?? spec.header?.title,
        subtitle: spec.subtitle ?? spec.header?.subtitle,
        interactiveButtons: buttons,
        messageParamsJson
    };

    if (spec.image) {
        payload.image = typeof spec.image === 'string' ? { url: spec.image } : spec.image;
    } else if (spec.video) {
        payload.video = typeof spec.video === 'string' ? { url: spec.video } : spec.video;
    } else if (spec.document) {
        payload.document = typeof spec.document === 'string' ? { url: spec.document } : spec.document;
    } else if (spec.location) {
        payload.location = spec.location;
    } else if (spec.header?.imageMessage) {
        payload.header = spec.header;
        payload.rawMessage = {
            viewOnceMessage: {
                message: {
                    interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                        header: spec.header,
                        body: { text: payload.text },
                        footer: payload.footer ? { text: payload.footer } : undefined,
                        nativeFlowMessage: {
                            buttons,
                            messageParamsJson,
                            messageVersion: 1
                        }
                    })
                }
            }
        };
        return payload;
    }

    if (spec.contextInfo) {
        payload.contextInfo = spec.contextInfo;
    }
    return payload;
}

/**
 * Build an `interactiveMessage` for `{ buttonLocation: { ... } }`.
 */
export function buildButtonLocationInteractive(spec = {}) {
    const buttons = normalizeNativeFlowButtonsList(spec.buttons || []);
    return proto.Message.InteractiveMessage.fromObject({
        header: {
            title: spec.title || '',
            subtitle: spec.address || '',
            hasMediaAttachment: false,
            locationMessage: {
                degreesLatitude: spec.degreesLatitude ?? 0,
                degreesLongitude: spec.degreesLongitude ?? 0,
                name: spec.title || '',
                address: spec.address || ''
            }
        },
        body: { text: spec.caption ?? spec.body ?? '' },
        footer: spec.footer ? { text: spec.footer } : undefined,
        nativeFlowMessage: {
            buttons,
            messageVersion: 1
        }
    });
}

/**
 * Fluent builder for interactive messages (compatible with `CarouselBuilder`).
 */
export class InteractiveBuilder {
    constructor() {
        this._data = { buttons: [] };
    }
    setTitle(title) {
        this._data.title = title;
        return this;
    }
    setSubtitle(subtitle) {
        this._data.subtitle = subtitle;
        return this;
    }
    setBody(body) {
        this._data.body = body;
        return this;
    }
    setFooter(footer) {
        this._data.footer = footer;
        return this;
    }
    setImage(image) {
        this._data.image = typeof image === 'string' ? { url: image } : image;
        return this;
    }
    setVideo(video) {
        this._data.video = typeof video === 'string' ? { url: video } : video;
        return this;
    }
    addReply(text, id) {
        this._data.buttons.push({ id: id ?? text, text });
        return this;
    }
    addUrl(text, url) {
        this._data.buttons.push({ type: 'url', text, url });
        return this;
    }
    addCall(text, phone) {
        this._data.buttons.push({ type: 'call', text, phone });
        return this;
    }
    addCopy(text, code) {
        this._data.buttons.push({ type: 'copy', text, code });
        return this;
    }
    addList(title, sections) {
        this._data.buttons.push({ type: 'list', title, sections });
        return this;
    }
    build() {
        return { ...this._data, buttons: [...this._data.buttons] };
    }
    async send(sock, jid, options = {}) {
        return sock.sendInteractive
            ? sock.sendInteractive(jid, this.build(), options)
            : sock.sendMessage(jid, normalizeInteractivePayload(this.build()), options);
    }
}

/**
 * Fluent builder for carousel messages.
 */
export class CarouselBuilder {
    constructor(sock) {
        this._sock = sock;
        this._body = '';
        this._footer = '';
        this._cards = [];
    }
    setBody(body) {
        this._body = body;
        return this;
    }
    setFooter(footer) {
        this._footer = footer;
        return this;
    }
    addCard(card) {
        const spec = card instanceof InteractiveBuilder ? card.build() : card;
        this._cards.push(spec);
        return this;
    }
    build() {
        return {
            body: this._body,
            ...(this._footer ? { footer: this._footer } : {}),
            cards: this._cards.map((c) => ({
                ...c,
                buttons: normalizeNativeFlowButtonsList(c.buttons || [])
            }))
        };
    }
    async send(jid, options = {}) {
        const spec = this.build();
        if (this._sock?.sendCarousel) {
            return this._sock.sendCarousel(jid, spec, options);
        }
        return this._sock.sendMessage(jid, { carousel: spec }, options);
    }
}
