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
import { Boom } from '../Core/errors.js';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { zip } from '../Core/compression.js';
import { promises as fs } from 'fs';
import { proto } from '../../WAProto/index.js';
import { CALL_AUDIO_PREFIX, CALL_VIDEO_PREFIX, DONATE_URL, LIBRARY_NAME, MEDIA_KEYS, URL_REGEX, WA_DEFAULT_EPHEMERAL } from '../Defaults/index.js';
import { ButtonHeaderType, ButtonType, CarouselCardType, ListType, WAMessageStatus, WAProto } from '../Types/index.js';
import { isLidUser, isPnUser, isJidGroup, isJidNewsletter, isJidStatusBroadcast, jidDecode, jidNormalizedUser } from '../WABinary/index.js';
import { aesEncryptGCM, hmacSign, sha256 } from './crypto.js';
import { generateMessageIDV2, getKeyAuthor, unixTimestampSeconds } from './generics.js';
import { downloadContentFromMessage, encryptedStream, extractImageThumb, generateThumbnail, getAudioDuration, getAudioWaveform, getImageProcessingLibrary, getRawMediaUploadData, getStream, toBuffer } from './messages-media.js';
import { shouldIncludeReportingToken } from './reporting-utils.js';
import { buildMusicMessage, normalizeStickers } from './status-stickers.js';
import { buildSocialPreview } from './link-preview-metadata.js';
import { buildPaymentReminder, buildSplitPayment, buildSplitPaymentUpdate } from './payment-messages.js';
import { NATIVE_FLOW_BUTTON_LIMIT, WEB_SUPPORTED_INTERACTIVE_FLOWS, getNativeFlowNameByButtonName } from './native-flow.js';
import { buildButtonsMessage, buildInteractiveMessage, buildListMessage, buildNativeFlowButton, buildNativeFlowResponse, buildTemplateMessage } from './interactive.js';
import { buildButtonLocationInteractive, makeStickerPack } from './vip-helpers.js';

const trimEmptyValues = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key];
        }
    }
    return object;
};

/**
 * externalAdReply wants the artwork inline as jpeg bytes, and a full cover is
 * far past what a thumbnail may weigh, so it is downscaled when an image
 * library is around and passed through untouched when none is.
 */
const songThumbnail = async (artwork, width, logger) => {
    const source = Buffer.isBuffer(artwork) ? artwork : await toBuffer(await getStream(artwork).then(({ stream }) => stream));
    try {
        const { buffer } = await extractImageThumb(source, width);
        return buffer;
    }
    catch (error) {
        logger?.warn?.({ trace: error?.message }, 'could not downscale the song artwork, sending it whole');
        return source;
    }
};
const normalizeExternalAdReply = async (content, logger) => {
    if (content.thumbnail != null && !Buffer.isBuffer(content.thumbnail)) {
        throw new Boom('Thumbnail must in buffer type', { statusCode: 400 });
    }
    let thumbnail = content.thumbnail;
    if (Buffer.isBuffer(thumbnail) && thumbnail.length > 65536) {
        thumbnail = await songThumbnail(thumbnail, 640, logger);
    }
    const sourceUrl = (typeof content.sourceUrl === 'string' && content.sourceUrl)
        ? content.sourceUrl
        : (typeof content.url === 'string' && content.url)
            ? content.url
            : DONATE_URL;
    const renderLargerThumbnail = content.renderLargerThumbnail !== undefined
        ? content.renderLargerThumbnail
        : content.largeThumbnail;
    const externalAdReply = {
        ...content,
        body: content.body,
        mediaType: content.mediaType || 1,
        renderLargerThumbnail,
        sourceUrl,
        thumbnail,
        title: content.title || LIBRARY_NAME
    };
    if (content.thumbnailUrl) {
        externalAdReply.thumbnailUrl = content.thumbnailUrl;
    }
    if (content.mediaUrl) {
        externalAdReply.mediaUrl = content.mediaUrl;
    }
    delete externalAdReply.subTitle;
    delete externalAdReply.largeThumbnail;
    delete externalAdReply.url;
    if (!externalAdReply.thumbnail && !externalAdReply.thumbnailUrl) {
        logger?.warn?.('externalAdReply has no thumbnail and no thumbnailUrl, so the card draws without a picture');
    }
    return trimEmptyValues(externalAdReply);
};
const CONCURRENCY_LIMIT = 15;
const MIMETYPE_MAP = {
    image: 'image/jpeg',
    video: 'video/mp4',
    document: 'application/pdf',
    audio: 'audio/ogg; codecs=opus',
    sticker: 'image/webp',
    'product-catalog-image': 'image/jpeg'
};
const MessageTypeProto = {
    image: WAProto.Message.ImageMessage,
    video: WAProto.Message.VideoMessage,
    audio: WAProto.Message.AudioMessage,
    sticker: WAProto.Message.StickerMessage,
    document: WAProto.Message.DocumentMessage
};

export const extractUrlFromText = (text) => text.match(URL_REGEX)?.[0];
export const generateLinkPreviewIfRequired = async (text, getUrlInfo, logger) => {
    const url = extractUrlFromText(text);
    if (!!getUrlInfo && url) {
        try {
            const urlInfo = await getUrlInfo(url);
            return urlInfo;
        }
        catch (error) {

            logger?.warn({ trace: error.stack }, 'url generation failed');
        }
    }
};
export const prepareLinkThumbnail = async (image, options, { thumbnailWidth = 640, upload = true } = {}) => {
    if (upload && typeof options?.upload !== 'function') {
        throw new Boom('a large link thumbnail has to be uploaded, so this needs an upload function', { statusCode: 400 });
    }
    const source = Buffer.isBuffer(image) ? image : await toBuffer(await getStream(image).then(({ stream }) => stream));
    let full;
    let width;
    let height;
    try {
        const probe = await extractImageThumb(source, thumbnailWidth);
        const original = probe.original;
        width = Math.min(thumbnailWidth, original.width);
        height = Math.round(original.height * width / original.width);
        full = width === thumbnailWidth ? probe.buffer : (await extractImageThumb(source, width)).buffer;
    }
    catch (error) {
        options.logger?.warn?.({ trace: error?.message }, 'no image library could measure the link thumbnail, so the card stays small');
        return { jpegThumbnail: source };
    }
    let jpegThumbnail;
    try {
        jpegThumbnail = (await extractImageThumb(source, Math.min(192, width))).buffer;
    }
    catch {
        jpegThumbnail = full;
    }
    if (!upload) {
        return { jpegThumbnail };
    }
    const blob = await encryptedStream(full, 'thumbnail-link', {
        logger: options.logger,
        opts: options.options
    });
    let result;
    try {
        result = await options.upload(blob.encFilePath, {
            fileEncSha256B64: blob.fileEncSha256.toString('base64'),
            mediaType: 'thumbnail-link',
            timeoutMs: options.mediaUploadTimeoutMs
        });
    }
    finally {
        fs.unlink(blob.encFilePath).catch(() => options.logger?.warn?.('failed to remove tmp file'));
    }
    return {
        jpegThumbnail,
        highQualityThumbnail: {
            directPath: result.directPath,
            mediaKey: blob.mediaKey,
            mediaKeyTimestamp: unixTimestampSeconds(),
            fileSha256: blob.fileSha256,
            fileEncSha256: blob.fileEncSha256,
            width,
            height
        }
    };
};
const eventSeconds = (value, name) => {
    if (value instanceof Date) {
        return Math.floor(value.getTime() / 1000);
    }
    const number = Number(value);
    if (!Number.isFinite(number)) {
        throw new Boom(`event ${name} must be a Date or a unix timestamp`, { statusCode: 400 });
    }
    return Math.floor(number > 1e11 ? number / 1000 : number);
};
const assertColor = async (color) => {
    if (typeof color === 'number') {
        if (!Number.isFinite(color)) {
            throw new Boom(`invalid color: ${color}`, { statusCode: 400 });
        }
        return color >= 0 ? color >>> 0 : (0xffffffff + Math.trunc(color) + 1) >>> 0;
    }
    if (typeof color !== 'string') {
        throw new Boom('color must be a hex string or a number', { statusCode: 400 });
    }
    let hex = color.trim().replace(/^#|^0x/i, '');
    if (!/^[0-9a-f]+$/i.test(hex)) {
        throw new Boom(`invalid color: ${color}`, { statusCode: 400 });
    }
    // #RGB / #RGBA -> #RRGGBB / #RRGGBBAA (dulu "#FFF" salah jadi 0x000FFF)
    if (hex.length === 3 || hex.length === 4) {
        hex = hex.split('').map(c => c + c).join('');
    }
    if (hex.length === 6) {
        hex = 'FF' + hex;
    }
    else if (hex.length !== 8) {
        throw new Boom(`invalid color: ${color} (use #RGB, #RRGGBB or AARRGGBB)`, { statusCode: 400 });
    }
    return parseInt(hex, 16) >>> 0;
};
const assertStatusFont = (font) => {
    if (typeof font === 'string') {
        const value = WAProto.Message.ExtendedTextMessage.FontType[font.trim().toUpperCase()];
        if (value === undefined) {
            throw new Boom(`unknown status font: ${font}`, { statusCode: 400 });
        }
        return value;
    }
    return font;
};
export const getPollOptionHash = (optionName, fileSha256) => {
    const nameHash = createHash('sha256').update(String(optionName), 'utf-8').digest('hex');
    const fileHash = fileSha256 ? Buffer.from(fileSha256).toString('base64') : '';
    return createHash('sha256').update(nameHash + fileHash, 'utf-8').digest('hex');
};
export const prepareWAMessageMedia = async (message, options) => {
    const logger = options.logger;
    let mediaType;
    for (const key of MEDIA_KEYS) {
        if (key in message) {
            mediaType = key;
        }
    }
    if (!mediaType) {
        throw new Boom('Invalid media type', { statusCode: 400 });
    }
    const uploadData = {
        ...message,
        media: message[mediaType]
    };
    delete uploadData[mediaType];

    const annotations = uploadData.statusStickers ?? uploadData.interactiveAnnotations;
    delete uploadData.statusStickers;
    if (annotations) {
        if (mediaType !== 'image' && mediaType !== 'video') {
            throw new Boom('status stickers only ride on an image or a video', { statusCode: 400 });
        }
        uploadData.interactiveAnnotations = normalizeStickers(annotations);
    }

    const cacheableKey = typeof uploadData.media === 'object' &&
        'url' in uploadData.media &&
        !!uploadData.media.url &&
        !!options.mediaCache &&
        mediaType + ':' + uploadData.media.url.toString();
    if (mediaType === 'document' && !uploadData.fileName) {
        uploadData.fileName = 'file';
    }
    if (!uploadData.mimetype) {
        uploadData.mimetype = MIMETYPE_MAP[mediaType];
    }
    if (cacheableKey) {
        const mediaBuff = await options.mediaCache.get(cacheableKey);
        if (mediaBuff) {
            logger?.debug({ cacheableKey }, 'got media cache hit');
            const obj = proto.Message.decode(mediaBuff);
            const key = `${mediaType}Message`;
            Object.assign(obj[key], { ...uploadData, media: undefined });
            return obj;
        }
    }
    const isNewsletter = !!options.jid && isJidNewsletter(options.jid);
    if (isNewsletter) {
        logger?.info({ key: cacheableKey }, 'Preparing raw media for newsletter');
        const { filePath, fileSha256, fileLength } = await getRawMediaUploadData(uploadData.media, options.mediaTypeOverride || mediaType, logger);
        const fileSha256B64 = fileSha256.toString('base64');
        const { mediaUrl, directPath, thumbnailDirectPath, thumbnailSha256 } = await options.upload(filePath, {
            fileEncSha256B64: fileSha256B64,
            mediaType: mediaType,
            timeoutMs: options.mediaUploadTimeoutMs,
            newsletter: isNewsletter
        });
        await fs.unlink(filePath);
        const obj = WAProto.Message.fromObject({

            [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
                url: mediaUrl,
                directPath,
                fileSha256,
                fileLength,
                thumbnailDirectPath,
                thumbnailSha256,
                ...uploadData,
                media: undefined
            })
        });
        if (uploadData.ptv) {
            obj.ptvMessage = obj.videoMessage;
            delete obj.videoMessage;
        }
        if (obj.stickerMessage) {
            obj.stickerMessage.stickerSentTs = Date.now();
        }
        if (cacheableKey) {
            logger?.debug({ cacheableKey }, 'set cache');
            await options.mediaCache.set(cacheableKey, WAProto.Message.encode(obj).finish());
        }
        return obj;
    }
    const requiresDurationComputation = mediaType === 'audio' && typeof uploadData.seconds === 'undefined';
    const requiresThumbnailComputation = (mediaType === 'image' || mediaType === 'video') && typeof uploadData['jpegThumbnail'] === 'undefined';
    const requiresWaveformProcessing = mediaType === 'audio' && uploadData.ptt === true && typeof uploadData.waveform === 'undefined';
    const requiresAudioBackground = options.backgroundColor != null && mediaType === 'audio' && uploadData.ptt === true;
    const requiresOriginalForSomeProcessing = requiresDurationComputation || requiresThumbnailComputation;
    const { mediaKey, encFilePath, originalFilePath, fileEncSha256, fileSha256, fileLength } = await encryptedStream(uploadData.media, options.mediaTypeOverride || mediaType, {
        logger,
        saveOriginalFileIfRequired: requiresOriginalForSomeProcessing,
        opts: options.options
    });
    const fileEncSha256B64 = fileEncSha256.toString('base64');
    const [{ mediaUrl, directPath }] = await Promise.all([
        (async () => {
            const result = await options.upload(encFilePath, {
                fileEncSha256B64,
                mediaType,
                timeoutMs: options.mediaUploadTimeoutMs
            });
            logger?.debug({ mediaType, cacheableKey }, 'uploaded media');
            return result;
        })(),
        (async () => {
            if (requiresAudioBackground) {
                uploadData.backgroundArgb = await assertColor(options.backgroundColor);
                logger?.debug('computed backgroundColor audio status');
            }
            try {
                if (requiresThumbnailComputation) {
                    const { thumbnail, originalImageDimensions } = await generateThumbnail(originalFilePath, mediaType, options);
                    uploadData.jpegThumbnail = thumbnail;
                    if (!uploadData.width && originalImageDimensions) {
                        uploadData.width = originalImageDimensions.width;
                        uploadData.height = originalImageDimensions.height;
                        logger?.debug('set dimensions');
                    }
                    logger?.debug('generated thumbnail');
                }
                if (requiresDurationComputation) {
                    uploadData.seconds = await getAudioDuration(originalFilePath);
                    logger?.debug('computed audio duration');
                }
                if (requiresWaveformProcessing) {
                    uploadData.waveform = await getAudioWaveform(originalFilePath, logger);
                    logger?.debug('processed waveform');
                }
            }
            catch (error) {
                logger?.warn({ trace: error.stack }, 'failed to obtain extra info');
            }
        })()
    ]).finally(async () => {
        try {
            await fs.unlink(encFilePath);
            if (originalFilePath) {
                await fs.unlink(originalFilePath);
            }
            logger?.debug('removed tmp files');
        }
        catch (error) {
            logger?.warn('failed to remove tmp file');
        }
    });
    const obj = WAProto.Message.fromObject({
        [`${mediaType}Message`]: MessageTypeProto[mediaType].fromObject({
            url: mediaUrl,
            directPath,
            mediaKey,
            fileEncSha256,
            fileSha256,
            fileLength,
            mediaKeyTimestamp: unixTimestampSeconds(),
            ...uploadData,
            media: undefined
        })
    });
    if (uploadData.ptv) {
        obj.ptvMessage = obj.videoMessage;
        delete obj.videoMessage;
    }
    if (cacheableKey) {
        logger?.debug({ cacheableKey }, 'set cache');
        await options.mediaCache.set(cacheableKey, WAProto.Message.encode(obj).finish());
    }
    return obj;
};

const toArgbColor = (value, fallback) => {
    if (typeof value === 'number') {
        return value >>> 0;
    }
    if (typeof value !== 'string') {
        return fallback;
    }
    const hex = value.trim().replace('#', '');
    if (/^[0-9a-f]{6}$/i.test(hex)) {
        return (0xff000000 | parseInt(hex, 16)) >>> 0;
    }
    if (/^[0-9a-f]{8}$/i.test(hex)) {
        return parseInt(hex, 16) >>> 0;
    }
    return fallback;
};

export const generateVCard = ({ name, displayName, number, phone, org, organization } = {}) => {
    const contactName = displayName || name || 'Contact';
    const rawNum = String(number || phone || '').replace(/[^\d]/g, '');
    const orgLine = org || organization ? `\nORG:${org || organization};` : '';
    return `BEGIN:VCARD\nVERSION:3.0\nN:;${contactName};;;;\nFN:${contactName}${orgLine}\nitem1.TEL;waid=${rawNum || 'unknown'}:${rawNum || 'unknown'}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`;
};

export const normalizeContactItem = (contact) => {
    if (typeof contact === 'string') {
        const rawNumber = contact.includes('@') ? contact.split('@')[0] : contact;
        return {
            displayName: rawNumber,
            vcard: generateVCard({ name: rawNumber, number: rawNumber })
        };
    }
    if (!contact || typeof contact !== 'object') {
        throw new Boom('Invalid contact structure', { statusCode: 400 });
    }
    if (contact.vcard) {
        return {
            displayName: contact.displayName || contact.name || '',
            vcard: contact.vcard
        };
    }
    if (contact.number || contact.phone) {
        const name = contact.displayName || contact.name || String(contact.number || contact.phone);
        return {
            displayName: name,
            vcard: generateVCard({
                name,
                number: contact.number || contact.phone,
                org: contact.org || contact.organization
            })
        };
    }
    return contact;
};

export const createFakeContact = ({ name = 'WhatsApp', displayName, number = '0', jid, vcard, key = {} } = {}) => {
    const contactName = displayName || name || 'WhatsApp';
    const cleanNumber = jid ? jid.split('@')[0] : (number ? String(number).replace(/[^\d]/g, '') : 'unknown');
    const contactVcard = vcard || generateVCard({ name: contactName, number: cleanNumber });
    return {
        key: {
            fromMe: false,
            participant: '0@s.whatsapp.net',
            remoteJid: 'status@broadcast',
            id: generateMessageIDV2(),
            ...key
        },
        message: {
            contactMessage: {
                displayName: contactName,
                vcard: contactVcard
            }
        }
    };
};

export const BOT_HTML_RENDERING_CONFIG = {
    bloksVersioningId: '0903aa5f7f47de66789d5f4c86d3bd6e05e4bc3ff85e454a9f907d5ed7fef97c',
    pixelDensity: 2.75
};
const normalizeTrustedSources = (value) => (Array.isArray(value)
    ? value.filter(source => typeof source === 'string' && source.trim()).map(source => source.trim())
    : []);
const buildBotHtmlSection = (html, trustedSources) => ({
    __typename: 'GenAIUnifiedResponseSection',
    view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
            __typename: 'FOAHtmlPrimitiveDemoDONOTUSE',
            trusted_sources: normalizeTrustedSources(trustedSources),
            payload: String(html).trim()
        }
    }
});
const buildRichBotHtmlSection = (html, trustedSources, url) => ({
    __typename: 'GenAIUnifiedResponseSection',
    view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
            __typename: 'GenAIaeacdsnwHtmlPrimitive',
            payload: String(html).trim(),
            url: url || '',
            trusted_sources: normalizeTrustedSources(trustedSources)
        }
    }
});
const buildRichBotHtmlScreen = ({ html, tabs, title, tabHeader, trustedSources, url }) => {
    const validTabs = (Array.isArray(tabs) ? tabs : []).filter(tab => String(tab?.html ?? tab?.payload ?? '').trim());
    const tabItems = validTabs.length
        ? validTabs
        : [{ id: 'tab_0', tab_header: tabHeader, html }];
    const embeddedTabs = tabItems
        .map((tab, index) => {
        const tabHtml = String(tab?.html ?? tab?.payload ?? html ?? '').trim();
        return {
            id: tab?.id || `tab_${index}`,
            tab_header: tab?.tab_header || tab?.title || `HTML ${index + 1}`,
            sections: [buildRichBotHtmlSection(tabHtml, tab?.trustedSources || trustedSources, tab?.url || url)],
            step_entries: []
        };
    })
        .filter(tab => tab.sections[0].view_model.primitive.payload);
    return {
        title,
        embeddedScreen: {
            title,
            content: [
                {
                    __typename: 'FOAEmbeddedScreenContentTabbed',
                    tabs: embeddedTabs
                }
            ]
        }
    };
};
export const generateBotHtmlResponse = (html, options = {}) => {
    const content = html && typeof html === 'object' && !Array.isArray(html)
        ? { ...options, ...html }
        : { ...options, html };
    const htmlPayload = typeof content.html === 'string' ? content.html.trim() : '';
    const hasTabs = Array.isArray(content.tabs) && content.tabs.some(tab => String(tab?.html ?? tab?.payload ?? '').trim());
    if (!htmlPayload && !hasTabs) {
        throw new Boom('bot HTML responses require non-empty HTML content', { statusCode: 400 });
    }
    const responseId = content.responseId || randomUUID();
    const trustedSources = content.trustedSources;
    const rich = hasTabs || content.rich === true || content.richHtml === true;
    const title = String(content.title || 'Preview');
    let payload;
    let submessages = [];
    if (rich) {
        const { embeddedScreen } = buildRichBotHtmlScreen({
            html: htmlPayload,
            tabs: content.tabs,
            title,
            tabHeader: content.tabHeader,
            trustedSources,
            url: content.url
        });
        payload = {
            __typename: 'GenAIUnifiedResponse',
            response_id: responseId,
            sections: [
                {
                    __typename: 'GenAIUnifiedResponseSection',
                    view_model: {
                        __typename: 'GenAISingleLayoutViewModel',
                        primitive: {
                            __typename: 'GenAIMarkdownTextUXPrimitive',
                            text: `> ${title}`
                        }
                    }
                }
            ],
            embedded_screens: [embeddedScreen]
        };
        submessages = [{ messageType: 1, messageText: `> ${title}` }];
    }
    else {
        payload = {
            __typename: 'GenAIUnifiedResponse',
            response_id: responseId,
            sections: [buildBotHtmlSection(htmlPayload, trustedSources)]
        };
    }
    const existingBotMetadata = content.messageContextInfo?.botMetadata || {};
    return {
        messageContextInfo: {
            ...content.messageContextInfo,
            botMetadata: {
                pluginMetadata: {},
                ...existingBotMetadata,
                botRenderingConfigMetadata: content.botRenderingConfigMetadata || existingBotMetadata.botRenderingConfigMetadata || BOT_HTML_RENDERING_CONFIG
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    submessages,
                    messageType: 1,
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify(payload)).toString('base64')
                    },
                    contextInfo: {
                        isForwarded: true,
                        forwardOrigin: 4,
                        ...(content.contextInfo ?? {})
                    }
                }
            }
        }
    };
};

const normalizeListRows = (rows) => {
    if (!Array.isArray(rows) || rows.length < 1) {
        throw new Boom('list sections require at least one row', { statusCode: 400 });
    }
    if (rows.length > 10) {
        throw new Boom('list sections cannot contain more than 10 rows', { statusCode: 400 });
    }
    const ids = new Set();
    return rows.map((row, index) => {
        const rowId = row?.id ?? row?.rowId;
        const title = row?.title ?? row?.displayText;
        if (typeof rowId !== 'string' || !rowId.trim() || rowId.length > 200) {
            throw new Boom(`list rows[${index}].id must be a non-empty string no longer than 200 characters`, { statusCode: 400 });
        }
        if (typeof title !== 'string' || !title.trim() || title.length > 24) {
            throw new Boom(`list rows[${index}].title must be a non-empty string no longer than 24 characters`, { statusCode: 400 });
        }
        const normalizedId = rowId.trim();
        if (ids.has(normalizedId)) {
            throw new Boom(`duplicate list row id: ${normalizedId}`, { statusCode: 400 });
        }
        ids.add(normalizedId);
        const description = typeof row?.description === 'string' ? row.description.trim() : undefined;
        return {
            title: title.trim(),
            ...(description ? { description } : {}),
            rowId: normalizedId
        };
    });
};

const normalizeListMessage = (list) => {
    if (!list || typeof list !== 'object') {
        throw new Boom('list must be an object', { statusCode: 400 });
    }
    const title = list.title ?? list.header;
    if (typeof title !== 'string' || !title.trim()) {
        throw new Boom('list.title must be a non-empty string', { statusCode: 400 });
    }
    const sectionsInput = list.sections ?? (list.rows ? [{ title: list.sectionTitle, rows: list.rows }] : undefined);
    if (!Array.isArray(sectionsInput) || sectionsInput.length < 1) {
        throw new Boom('list.sections must contain at least one section', { statusCode: 400 });
    }
    if (sectionsInput.length > 10) {
        throw new Boom('list cannot contain more than 10 sections', { statusCode: 400 });
    }
    const buttonText = list.buttonText ?? list.button ?? 'Menu';
    if (typeof buttonText !== 'string' || !buttonText.trim() || buttonText.length > 20) {
        throw new Boom('list.buttonText must be a non-empty string no longer than 20 characters', { statusCode: 400 });
    }
    return {
        title: title.trim(),
        ...(list.description ? { description: String(list.description) } : {}),
        buttonText: buttonText.trim(),
        listType: WAProto.Message.ListMessage.ListType.SINGLE_SELECT,
        sections: sectionsInput.map(section => ({
            ...(section.title ? { title: String(section.title) } : {}),
            rows: normalizeListRows(section.rows)
        })),
        ...(list.footer ? { footerText: String(list.footer) } : {})
    };
};

const normalizeNativeFlowButtons = (buttons) => {
    if (!Array.isArray(buttons) || buttons.length < 1) {
        throw new Boom('interactiveRows must contain at least one row', { statusCode: 400 });
    }
    const names = {
        quick_reply: 'quick_reply',
        quickReply: 'quick_reply',
        url: 'cta_url',
        url_button: 'cta_url',
        cta: 'cta_url',
        cta_url: 'cta_url',
        call: 'cta_call',
        call_button: 'cta_call',
        cta_call: 'cta_call',
        copy: 'cta_copy',
        copy_button: 'cta_copy',
        cta_copy: 'cta_copy',
        catalog: 'cta_catalog',
        cta_catalog: 'cta_catalog',
        mpm: 'mpm',
        cta_mpm: 'mpm',
        flow: 'cta_flow',
        cta_flow: 'cta_flow',
        reminder: 'cta_reminder',
        cta_reminder: 'cta_reminder',
        cancel_reminder: 'cta_cancel_reminder',
        cta_cancel_reminder: 'cta_cancel_reminder',
        address: 'address_message',
        address_message: 'address_message',
        location: 'send_location',
        send_location: 'send_location',
        webview: 'open_webview',
        open_webview: 'open_webview',
        transaction_details: 'wa_payment_transaction_details',
        wa_payment_transaction_details: 'wa_payment_transaction_details',
        greeting_catalog: 'automated_greeting_message_view_catalog',
        automated_greeting_message_view_catalog: 'automated_greeting_message_view_catalog',
        galaxy: 'galaxy_message',
        galaxy_message: 'galaxy_message',
        select: 'single_select',
        single_select: 'single_select',
        review_and_pay: 'review_and_pay',
        payment_info: 'payment_info',
        call_permission_request: 'call_permission_request',
        booking_confirmation: 'booking_confirmation',
        order_details: 'order_details',
        order_status: 'order_status',
        review_order: 'review_order',
        payment_status: 'payment_status',
        payment_method: 'payment_method',
        payment_reminder: 'payment_reminder',
        payment_request: 'payment_request',
        message_with_link: 'message_with_link',
        message_with_link_status: 'message_with_link_status',
        catalog_message: 'catalog_message',
        cta_app: 'cta_app',
        api_signup: 'api_signup',
        inapp_signup: 'inapp_signup',
        form_message: 'form_message',
        menu_options: 'menu_options',
        a2ui_reply_action: 'a2ui_reply_action',
        account_authentication_request: 'account_authentication_request'
    };
    const rawNames = new Set([...Object.values(names), 'flow']);
    const textRequired = new Set([
        'quick_reply',
        'cta_url',
        'cta_call',
        'cta_copy',
        'cta_reminder',
        'cta_cancel_reminder',
        'address_message',
        'send_location'
    ]);
    const ids = new Set();
    return buttons.map((button, index) => {
        const legacyQuickReply = !button?.type && !button?.name && (
            (button?.buttonId && button?.buttonText?.displayText) ||
            button?.id != null || button?.text != null || button?.displayText != null
        );
        if (button?.name && button?.buttonParamsJson != null && !button?.type) {
            const name = String(button.name);
            if (!rawNames.has(name)) {
                throw new Boom(`interactiveRows[${index}].name is not a supported native flow type`, { statusCode: 400 });
            }
            const buttonParamsJson = typeof button.buttonParamsJson === 'string'
                ? button.buttonParamsJson
                : JSON.stringify(button.buttonParamsJson);
            try {
                const parsed = JSON.parse(buttonParamsJson);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    throw new Error('expected a JSON object');
                }
            }
            catch (err) {
                throw new Boom(`interactiveRows[${index}].buttonParamsJson is invalid: ${err.message}`, { statusCode: 400 });
            }
            return { name, buttonParamsJson };
        }
        const name = names[button?.type ?? button?.name ?? (legacyQuickReply ? 'quick_reply' : undefined)];
        if (!name) {
            throw new Boom(`interactiveRows[${index}].type must be a supported CTA type`, { statusCode: 400 });
        }
        let displayText = button?.displayText ?? button?.buttonText?.displayText ?? button?.text ?? button?.title;
        if (name === 'quick_reply' && legacyQuickReply && (typeof displayText !== 'string' || !displayText.trim())) {
            displayText = `Button ${index + 1}`;
        }
        if (textRequired.has(name) && (typeof displayText !== 'string' || !displayText.trim() || displayText.length > 30)) {
            throw new Boom(`interactiveRows[${index}].displayText must be a non-empty string no longer than 30 characters`, { statusCode: 400 });
        }
        const params = {};
        if (typeof displayText === 'string' && displayText.trim()) {
            params.display_text = displayText.trim();
        }
        if (name === 'quick_reply') {
            let id = button?.id ?? button?.buttonId;
            if (legacyQuickReply && (typeof id !== 'string' || !id.trim())) {
                id = `quick_${index + 1}`;
            }
            if (typeof id !== 'string' || !id.trim() || id.length > 256) {
                throw new Boom(`interactiveRows[${index}].id must be a non-empty string no longer than 256 characters`, { statusCode: 400 });
            }
            if (ids.has(id.trim())) {
                throw new Boom(`duplicate interactive row id: ${id.trim()}`, { statusCode: 400 });
            }
            ids.add(id.trim());
            params.id = id.trim();
        }
        else if (name === 'cta_url') {
            const url = button?.url ?? button?.displayUrl;
            if (typeof url !== 'string' || !url.trim()) {
                throw new Boom(`interactiveRows[${index}].url must be a non-empty string`, { statusCode: 400 });
            }
            params.url = url.trim();
            if (typeof button?.merchantUrl === 'string' && button.merchantUrl.trim()) {
                params.merchant_url = button.merchantUrl.trim();
            }
        }
        else if (name === 'cta_call') {
            const phoneNumber = button?.phoneNumber ?? button?.phone;
            if (typeof phoneNumber !== 'string' || !phoneNumber.trim()) {
                throw new Boom(`interactiveRows[${index}].phoneNumber must be a non-empty string`, { statusCode: 400 });
            }
            params.phone_number = phoneNumber.trim();
        }
        else if (name === 'cta_copy') {
            const couponCode = button?.couponCode ?? button?.code ?? button?.copy;
            if (typeof couponCode !== 'string' || !couponCode.trim()) {
                throw new Boom(`interactiveRows[${index}].couponCode must be a non-empty string`, { statusCode: 400 });
            }
            params.copy_code = couponCode.trim();
        }
        else if (name === 'cta_catalog') {
            const businessPhoneNumber = button?.businessPhoneNumber ?? button?.businessPhone;
            if (typeof businessPhoneNumber === 'string' && businessPhoneNumber.trim()) {
                params.business_phone_number = businessPhoneNumber.trim();
            }
            if (!params.display_text && !params.business_phone_number) {
                throw new Boom(`interactiveRows[${index}] requires displayText or businessPhoneNumber`, { statusCode: 400 });
            }
        }
        else if (name === 'mpm') {
            const productId = button?.productId ?? button?.id;
            if (typeof productId !== 'string' || !productId.trim()) {
                throw new Boom(`interactiveRows[${index}].productId must be a non-empty string`, { statusCode: 400 });
            }
            params.product_id = productId.trim();
            if (typeof button?.catalogId === 'string' && button.catalogId.trim()) {
                params.catalog_id = button.catalogId.trim();
            }
        }
        else if (name === 'cta_flow') {
            const flowId = button?.flowId ?? button?.flowCtaId;
            if (typeof flowId !== 'string' && typeof flowId !== 'number') {
                throw new Boom(`interactiveRows[${index}].flowId must be a string or number`, { statusCode: 400 });
            }
            params.flow_id = String(flowId);
            if (button?.flowToken != null) {
                params.flow_token = String(button.flowToken);
            }
        }
        else if (name === 'open_webview') {
            const title = button?.title ?? button?.displayText;
            const link = button?.link ?? (button?.url ? { url: button.url } : undefined);
            const linkUrl = typeof link === 'string' ? link : link?.url;
            if (typeof title !== 'string' || !title.trim()) {
                throw new Boom(`interactiveRows[${index}].title must be a non-empty string`, { statusCode: 400 });
            }
            if (typeof linkUrl !== 'string' || !linkUrl.trim()) {
                throw new Boom(`interactiveRows[${index}].link.url must be a non-empty string`, { statusCode: 400 });
            }
            delete params.display_text;
            params.title = title.trim();
            params.link = {
                ...(link && typeof link === 'object' ? link : {}),
                url: linkUrl.trim()
            };
        }
        else if (name === 'single_select') {
            const title = button?.title ?? button?.displayText;
            if (typeof title !== 'string' || !title.trim()) {
                throw new Boom(`interactiveRows[${index}].title must be a non-empty string`, { statusCode: 400 });
            }
            if (!Array.isArray(button?.sections) || button.sections.length < 1) {
                throw new Boom(`interactiveRows[${index}].sections must be a non-empty array`, { statusCode: 400 });
            }
            delete params.display_text;
            params.title = title.trim();
            params.sections = button.sections;
        }
        else if (name === 'wa_payment_transaction_details') {
            const transactionId = button?.transactionId;
            if (typeof transactionId !== 'string' || !transactionId.trim()) {
                throw new Boom(`interactiveRows[${index}].transactionId must be a non-empty string`, { statusCode: 400 });
            }
            params.transaction_id = transactionId.trim();
        }
        else if (name === 'automated_greeting_message_view_catalog') {
            const businessPhoneNumber = button?.businessPhoneNumber ?? button?.businessPhone;
            const catalogProductId = button?.catalogProductId;
            if (typeof businessPhoneNumber !== 'string' || !businessPhoneNumber.trim()) {
                throw new Boom(`interactiveRows[${index}].businessPhoneNumber must be a non-empty string`, { statusCode: 400 });
            }
            if (typeof catalogProductId !== 'string' || !catalogProductId.trim()) {
                throw new Boom(`interactiveRows[${index}].catalogProductId must be a non-empty string`, { statusCode: 400 });
            }
            delete params.display_text;
            params.business_phone_number = businessPhoneNumber.trim();
            params.catalog_product_id = catalogProductId.trim();
        }
        else if (name === 'galaxy_message') {
            const flowToken = button?.flowToken;
            const flowId = button?.flowId;
            if (flowToken == null || String(flowToken).length < 1) {
                throw new Boom(`interactiveRows[${index}].flowToken must be a non-empty string`, { statusCode: 400 });
            }
            if (flowId == null || String(flowId).length < 1) {
                throw new Boom(`interactiveRows[${index}].flowId must be a non-empty string`, { statusCode: 400 });
            }
            delete params.display_text;
            params.flow_token = String(flowToken);
            params.flow_id = String(flowId);
        }
        else {
            if (button?.params && typeof button.params === 'object' && !Array.isArray(button.params)) {
                Object.assign(params, button.params);
            }
        }
        return { name, buttonParamsJson: JSON.stringify(params) };
    });
};

const isCtaButtonList = (buttons) => Array.isArray(buttons) && buttons.some(button => (
    button?.url != null ||
    button?.displayUrl != null ||
    button?.phoneNumber != null ||
    button?.phone != null ||
    button?.couponCode != null ||
    button?.code != null ||
    button?.productId != null ||
    button?.catalogId != null ||
    button?.flowId != null ||
    button?.flowCtaId != null ||
    button?.merchantUrl != null ||
    button?.businessPhoneNumber != null ||
    button?.businessPhone != null ||
    button?.catalogProductId != null ||
    button?.transactionId != null ||
    button?.link != null ||
    button?.buttonParamsJson != null ||
    (button?.params && typeof button.params === 'object') ||
    typeof button?.type === 'string' ||
    typeof button?.name === 'string'
));

const buildInteractiveHeader = async (message, options) => {
    if (message.image) {
        const mediaContent = await prepareWAMessageMedia({
            image: message.image,
            gifPlayback: message.gifPlayback,
            fileName: message.fileName,
            mimetype: message.mimetype
        }, options);
        return {
            hasMediaAttachment: true,
            imageMessage: mediaContent.imageMessage
        };
    }
    if (message.video) {
        const mediaContent = await prepareWAMessageMedia({
            video: message.video,
            gifPlayback: message.gifPlayback,
            fileName: message.fileName,
            mimetype: message.mimetype
        }, options);
        return {
            hasMediaAttachment: true,
            videoMessage: mediaContent.videoMessage
        };
    }
    if (message.document) {
        const mediaContent = await prepareWAMessageMedia({
            document: message.document,
            fileName: message.fileName,
            mimetype: message.mimetype
        }, options);
        return {
            hasMediaAttachment: true,
            documentMessage: mediaContent.documentMessage
        };
    }
    if (message.location) {
        return {
            hasMediaAttachment: true,
            locationMessage: WAProto.Message.LocationMessage.create(message.location)
        };
    }
    if (message.product) {
        const productContent = await prepareWAMessageMedia({ image: message.product.productImage }, options);
        return {
            hasMediaAttachment: true,
            productMessage: WAProto.Message.ProductMessage.create({
                ...message.product,
                productImage: productContent.imageMessage
            })
        };
    }
    if (message.title) {
        return {
            title: String(message.title),
            ...(message.subtitle ? { subtitle: String(message.subtitle) } : {}),
            hasMediaAttachment: false
        };
    }
    return undefined;
};

export const prepareAudioStickerMessage = async (content, options) => {
    const audioSticker = content?.audioSticker && typeof content.audioSticker === 'object' ? content.audioSticker : content;
    const stickerSource = audioSticker?.sticker || audioSticker?.stickerMessage;
    const audioSource = audioSticker?.audio || audioSticker?.audioMessage;
    if (!stickerSource) {
        throw new Boom('Audio stickers require a sticker image', { statusCode: 400 });
    }
    if (!audioSource) {
        throw new Boom('Audio stickers require audio', { statusCode: 400 });
    }
    const stickerContent = await prepareWAMessageMedia({
        sticker: stickerSource,
        isAnimated: audioSticker.isAnimated,
        ...(audioSticker.contextInfo ? { contextInfo: audioSticker.contextInfo } : {})
    }, options);
    const stickerMessage = stickerContent.stickerMessage;
    const preparedAudio = audioSource.url && audioSource.directPath
        ? { audioMessage: audioSource }
        : await prepareWAMessageMedia({
            audio: audioSource,
            mimetype: 'audio/ogg; codecs=opus',
            ptt: false,
            ...(audioSticker.seconds !== undefined ? { seconds: audioSticker.seconds } : {}),
            ...(audioSticker.waveform ? { waveform: audioSticker.waveform } : {})
        }, options);
    stickerMessage.audioMessage = preparedAudio.audioMessage;
    if (audioSticker.emojis !== undefined) {
        stickerMessage.emojis = audioSticker.emojis;
    }
    if (audioSticker.premium !== undefined) {
        stickerMessage.premium = audioSticker.premium;
    }
    return {
        stickerMessage,
        audioStickerMessage: { message: { stickerMessage } },
        messageContextInfo: {
            ...(options.messageContextInfo || {}),
            messageSecret: audioSticker.messageSecret || randomBytes(32)
        }
    };
};

const prepareProductMessage = async (message, options) => {
    if (!message.businessOwnerJid) {
        throw new Boom('"businessOwnerJid" is missing from the content', { statusCode: 400 });
    }
    const { imageMessage } = await prepareWAMessageMedia({ image: message.image || message.product.productImage }, options);

    const { image, ...content } = message;
    content.product = {
        currencyCode: 'IDR',
        priceAmount1000: 1000,
        title: LIBRARY_NAME,
        ...message.product,
        productImage: imageMessage
    };
    return content;
};

const prepareStickerPackMessage = async (message, options) => {
    const { cover, stickers = [], name = '📦 Sticker Pack', publisher = 'Mr. Supun Fernando', description = '🏷️ supunfernando-vip-baileys' } = message;
    if (stickers.length > 60) {
        throw new Boom('Sticker pack exceeds the maximum limit of 60 stickers', { statusCode: 400 });
    }
    if (stickers.length === 0) {
        throw new Boom('Sticker pack must contain at least one sticker', { statusCode: 400 });
    }
    if (!cover) {
        throw new Boom('Sticker pack must contain a cover', { statusCode: 400 });
    }
    const logger = options.logger;

    let cacheableKey = false;
    if (Array.isArray(stickers) && stickers.length && options.mediaCache) {
        const urls = [];
        for (let i = 0; i < stickers.length; i++) {
            const data = stickers[i].data;
            if (typeof data === 'object' && data?.url) {
                urls.push(data.url);
            }
        }
        if (urls.length > 0) {
            cacheableKey = 'sticker:' + urls.join('@');
        }
    }
    if (cacheableKey) {
        const mediaBuff = await options.mediaCache.get(cacheableKey);
        if (mediaBuff) {
            logger?.debug({ cacheableKey }, 'got media cache hit');
            return proto.Message.StickerPackMessage.decode(mediaBuff);
        }
    }
    const lib = await getImageProcessingLibrary();
    const hasSharp = 'sharp' in lib && !!lib.sharp?.default;
    const hasImage = 'image' in lib && !!lib.image?.Transformer;
    const hasJimp = 'jimp' in lib && !!lib.jimp?.Jimp;
    if (!hasSharp && !hasImage) {
        throw new Boom('No image processing library (sharp or @napi-rs/image) available for converting sticker to WebP.');
    }
    const stickerPackIdValue = generateMessageIDV2();
    const stickerData = {};
    const stickerMetadata = new Array(stickers.length);
    for (let i = 0; i < stickers.length; i += CONCURRENCY_LIMIT) {
        const promises = [];
        const chunkEnd = Math.min(i + CONCURRENCY_LIMIT, stickers.length);
        for (let j = i; j < chunkEnd; j++) {
            promises.push((async (index) => {
                const sticker = stickers[index];
                const { stream } = await getStream(sticker.data);
                const buffer = await toBuffer(stream);
                let webpBuffer;
                let isAnimated = false;
                if (isWebPBuffer(buffer)) {
                    webpBuffer = buffer;
                    isAnimated = isAnimatedWebP(buffer);
                }
                else if (hasSharp) {
                    webpBuffer = await lib.sharp.default(buffer)
                        .resize(512, 512, { fit: 'inside' })
                        .webp({ quality: 80 })
                        .toBuffer();
                }
                else {
                    webpBuffer = await new lib.image.Transformer(buffer)
                        .resize(512, 512)
                        .webp(80);
                }
                if (webpBuffer.length > 1024 * 1024) {
                    throw new Boom(`Sticker at index ${index} exceeds the 1MB size limit`, { statusCode: 400 });
                }
                const hash = sha256(webpBuffer).toString('base64').replace(/\//g, '-');
                const fileName = `${hash}.webp`;
                stickerData[fileName] = [new Uint8Array(webpBuffer), { level: 0 }];
                stickerMetadata[index] = {
                    fileName,
                    mimetype: 'image/webp',
                    isAnimated,
                    emojis: sticker.emojis || ['✨'],
                    accessibilityLabel: sticker.accessibilityLabel || '‎'
                };
            })(j));
        }
        await Promise.all(promises);
    }
    const trayIconFileName = `${stickerPackIdValue}.webp`;
    const { stream: coverStream } = await getStream(cover);
    const coverBuffer = await toBuffer(coverStream);
    let coverWebpBuffer;
    if (isWebPBuffer(coverBuffer)) {
        coverWebpBuffer = coverBuffer;
    }
    else if (hasSharp) {
        coverWebpBuffer = await lib.sharp.default(coverBuffer)
            .resize(512, 512, { fit: 'inside' })
            .webp({ quality: 80 })
            .toBuffer();
    }
    else {
        coverWebpBuffer = await new lib.image.Transformer(coverBuffer)
            .resize(512, 512)
            .webp(80);
    }
    stickerData[trayIconFileName] = [new Uint8Array(coverWebpBuffer), { level: 0 }];
    const zipBuffer = await new Promise((resolve, reject) => {
        zip(stickerData, (error, data) => error ? reject(error) : resolve(Buffer.from(data)));
    });
    const stickerPackUpload = await encryptedStream(zipBuffer, 'sticker-pack', {
        logger,
        opts: options.options
    });
    let stickerPackUploadResult;
    try {
        stickerPackUploadResult = await options.upload(stickerPackUpload.encFilePath, {
            fileEncSha256B64: stickerPackUpload.fileEncSha256.toString('base64'),
            mediaType: 'sticker-pack',
            timeoutMs: options.mediaUploadTimeoutMs
        });
    }
    finally {
        fs.unlink(stickerPackUpload.encFilePath).catch(() => logger?.warn('failed to remove tmp file'));
    }
    const obj = {
        name,
        publisher,
        stickerPackId: stickerPackIdValue,
        packDescription: description,
        stickerPackOrigin: proto.Message.StickerPackMessage.StickerPackOrigin.USER_CREATED,
        stickerPackSize: zipBuffer.length,
        stickers: stickerMetadata,
        fileSha256: stickerPackUpload.fileSha256,
        fileEncSha256: stickerPackUpload.fileEncSha256,
        mediaKey: stickerPackUpload.mediaKey,
        directPath: stickerPackUploadResult.directPath,
        fileLength: stickerPackUpload.fileLength,
        mediaKeyTimestamp: unixTimestampSeconds(),
        trayIconFileName
    };
    try {
        let thumbnailBuffer;
        if (hasSharp) {
            thumbnailBuffer = await lib.sharp.default(coverBuffer).resize(252, 252).jpeg().toBuffer();
        }
        else if (hasImage) {
            thumbnailBuffer = await new lib.image.Transformer(coverBuffer).resize(252, 252).jpeg();
        }
        else if (hasJimp) {
            const jimpImage = await lib.jimp.Jimp.read(coverBuffer);
            thumbnailBuffer = await jimpImage.resize({ w: 252, h: 252 }).getBuffer('image/jpeg');
        }
        else {
            throw new Error('No image processing library available for thumbnail generation');
        }
        if (!thumbnailBuffer || thumbnailBuffer.length === 0) {
            throw new Error('Failed to generate thumbnail buffer');
        }
        const thumbUpload = await encryptedStream(thumbnailBuffer, 'thumbnail-sticker-pack', {
            logger,
            opts: options.options,
            mediaKey: stickerPackUpload.mediaKey
        });
        let thumbUploadResult;
        try {
            thumbUploadResult = await options.upload(thumbUpload.encFilePath, {
                fileEncSha256B64: thumbUpload.fileEncSha256.toString('base64'),
                mediaType: 'thumbnail-sticker-pack',
                timeoutMs: options.mediaUploadTimeoutMs
            });
        }
        finally {
            fs.unlink(thumbUpload.encFilePath).catch(() => logger?.warn('failed to remove tmp file'));
        }
        Object.assign(obj, {
            thumbnailDirectPath: thumbUploadResult.directPath,
            thumbnailSha256: thumbUpload.fileSha256,
            thumbnailEncSha256: thumbUpload.fileEncSha256,
            thumbnailHeight: 252,
            thumbnailWidth: 252,
            imageDataHash: sha256(thumbnailBuffer).toString('base64')
        });
    }
    catch (error) {
        logger?.warn(`Thumbnail generation failed: ${error}`);
    }
    if (cacheableKey) {
        logger?.debug({ cacheableKey }, 'set cache (background)');
        options.mediaCache.set(cacheableKey, WAProto.Message.StickerPackMessage.encode(obj).finish());
    }
    return WAProto.Message.StickerPackMessage.fromObject(obj);
};

const buttonLimitFor = buttons => buttons[0]?.name === 'quick_reply'
    ? NATIVE_FLOW_BUTTON_LIMIT.quickReply
    : NATIVE_FLOW_BUTTON_LIMIT.other;

export const nativeFlowButtonsViolateConstraints = (buttons = []) => {
    if (!buttons.length) {
        return false;
    }
    const isQuickReply = button => button?.name === 'quick_reply';
    const firstIsQuickReply = isQuickReply(buttons[0]);
    if (buttons.length > buttonLimitFor(buttons)) {
        return true;
    }
    return !buttons.slice(1).every(button => {
        const mapped = getNativeFlowNameByButtonName(button?.name);
        const nameAllowed = mapped == null || WEB_SUPPORTED_INTERACTIVE_FLOWS.includes(mapped);
        return nameAllowed && firstIsQuickReply === isQuickReply(button);
    });
};

const warnOnNativeFlowConstraints = (buttons, logger) => {
    if (!logger?.warn || !nativeFlowButtonsViolateConstraints(buttons)) {
        return;
    }
    const limit = buttonLimitFor(buttons);
    const kinds = [...new Set(buttons.map(button => button?.name))];
    logger.warn({ buttons: buttons.length, limit, kinds }, 'these native flow buttons break the client\'s button constraints, '
        + 'so it cannot work out a flow name and draws the whole message as unsupported: keep every button the same kind as the first '
        + `and at most ${limit} of them`);
};

const prepareNativeFlowButtons = (message, options) => {
    const buttons = message.nativeFlow;
    const isButtonsFieldArray = Array.isArray(buttons);
    const correctedField = isButtonsFieldArray ? buttons : buttons.buttons;
    const messageParamsJson = {};

    if (hasOptionalProperty(message, 'offerText') && !!message.offerText) {
        Object.assign(messageParamsJson, {
            limited_time_offer: {
                text: message.offerText || LIBRARY_NAME,
                url: message.offerUrl || DONATE_URL,
                copy_code: message.offerCode,
                expiration_time: message.offerExpiration
            }
        });
    }
    if (hasOptionalProperty(message, 'optionText') && !!message.optionText) {
        Object.assign(messageParamsJson, {
            bottom_sheet: {
                in_thread_buttons_limit: 1,
                divider_indices: Array.from({ length: correctedField.length }, (_, index) => index),
                list_title: message.optionTitle || '📄 Select Options',
                button_title: message.optionText
            }
        });
    }
    const prepared = correctedField.map(button => {
            const buttonText = button.text || button.buttonText;
            const buttonIcon = button.icon?.toUpperCase();
            if (hasOptionalProperty(button, 'id') && !!button.id) {
                return {
                    name: 'quick_reply',
                    buttonParamsJson: JSON.stringify({
                        display_text: buttonText || '👉🏻 Click',
                        id: button.id,
                        icon: buttonIcon
                    })
                };
            }
            else if (hasOptionalProperty(button, 'copy') && !!button.copy) {
                return {
                    name: 'cta_copy',
                    buttonParamsJson: JSON.stringify({
                        display_text: buttonText || '📋 Copy',
                        copy_code: button.copy,
                        icon: buttonIcon
                    })
                };
            }
            else if (hasOptionalProperty(button, 'url') && !!button.url) {
                return {
                    name: 'cta_url',
                    buttonParamsJson: JSON.stringify({
                        display_text: buttonText || '🌐 Visit',
                        url: button.url,
                        merchant_url: button.url,
                        webview_interaction: button.useWebview,
                        icon: buttonIcon
                    })
                };
            }
            else if (hasOptionalProperty(button, 'call') && !!button.call) {
                return {
                    name: 'cta_call',
                    buttonParamsJson: JSON.stringify({
                        display_text: buttonText || '📞 Call',
                        phone_number: button.call,
                        icon: buttonIcon
                    })
                };
            }

            else if (hasOptionalProperty(button, 'sections') && !!button.sections) {
                return {
                    name: 'single_select',
                    buttonParamsJson: JSON.stringify({
                        title: buttonText || '📋 Select',
                        sections: button.sections,
                        icon: buttonIcon
                    })
                };
            }
            return buildNativeFlowButton(button);
        });
    warnOnNativeFlowConstraints(prepared, options?.logger);
    const hasCustomParams = message.messageParamsJson !== undefined;
    const resolvedParamsJson = hasCustomParams
        ? (typeof message.messageParamsJson === 'string' ? message.messageParamsJson : JSON.stringify(message.messageParamsJson))
        : (Object.keys(messageParamsJson).length > 0 ? JSON.stringify(messageParamsJson) : undefined);
    return {
        buttons: prepared,
        ...(resolvedParamsJson !== undefined ? { messageParamsJson: resolvedParamsJson } : {}),
        messageVersion: message.messageVersion ?? 1
    };
};
export const prepareDisappearingMessageSettingContent = (ephemeralExpiration) => {
    ephemeralExpiration = ephemeralExpiration || 0;
    const content = {
        ephemeralMessage: {
            message: {
                protocolMessage: {
                    type: WAProto.Message.ProtocolMessage.Type.EPHEMERAL_SETTING,
                    ephemeralExpiration
                }
            }
        }
    };
    return WAProto.Message.fromObject(content);
};

export const generateForwardMessageContent = (message, forceForward) => {
    let content = message.message;
    if (!content) {
        throw new Boom('no content in message', { statusCode: 400 });
    }

    content = normalizeMessageContent(content);
    content = proto.Message.decode(proto.Message.encode(content).finish());
    let key = Object.keys(content)[0];
    let score = content?.[key]?.contextInfo?.forwardingScore || 0;
    score += message.key.fromMe && !forceForward ? 0 : 1;
    if (key === 'conversation') {
        content.extendedTextMessage = { text: content[key] };
        delete content.conversation;
        key = 'extendedTextMessage';
    }
    const key_ = content?.[key];
    if (score > 0) {
        key_.contextInfo = { forwardingScore: score, isForwarded: true };
    }
    else {
        key_.contextInfo = {};
    }
    return content;
};
export const hasNonNullishProperty = (message, key) => {
    return message != null &&
        typeof message === 'object' &&
        key in message &&
        message[key] != null;
};
export const hasOptionalProperty = (obj, key) => {
    return obj != null &&
        typeof obj === 'object' &&
        key in obj &&
        obj[key] != null;
};

export const hasValidAlbumMedia = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage);
};
export const hasValidInteractiveHeader = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage ||
        message.documentMessage ||
        message.productMessage ||
        message.locationMessage);
};

const headerText = ({ title, subtitle }) => ({
    ...(title ? { title } : {}),
    ...(subtitle ? { subtitle } : {})
});

export const hasValidCarouselHeader = (message) => {
    return !!(message.imageMessage ||
        message.videoMessage ||
        message.productMessage);
};
export const generateWAMessageContent = async (message, options) => {
    var _a, _b;
    let m = {};
    // Jangan mutasi objek milik pemanggil: bagian bawah fungsi ini me-delete groupStatus/spoiler/ephemeral,
    // jadi kalau objek content yang sama dipakai ulang (kirim ke banyak grup / retry), pengiriman kedua dst.
    // kehilangan groupStatus dan terkirim sebagai pesan biasa ("kadang jalan, kadang tidak").
    if (message && typeof message === 'object' && !Array.isArray(message)) {
        message = { ...message };
        if (options) {
            if (options.backgroundColor === undefined && message.backgroundColor !== undefined) {
                options = { ...options, backgroundColor: message.backgroundColor };
            }
            if (options.textColor === undefined && message.textColor !== undefined) {
                options = { ...options, textColor: message.textColor };
            }
            if (options.font === undefined && message.font !== undefined) {
                options = { ...options, font: message.font };
            }
        }
    }
    const prepareInteractiveMedia = media => prepareWAMessageMedia(media, options);

    if (hasNonNullishProperty(message, 'interactive')) {
        m.interactiveMessage = await buildInteractiveMessage(message.interactive, prepareInteractiveMedia, options.logger);
    }
    else if (hasNonNullishProperty(message, 'replyButtons')) {
        m.buttonsMessage = await buildButtonsMessage(message.replyButtons, prepareInteractiveMedia);
    }
    else if (hasNonNullishProperty(message, 'template')) {
        m.templateMessage = await buildTemplateMessage(message.template, prepareInteractiveMedia);
    }
    else if (hasNonNullishProperty(message, 'nativeFlowResponse')) {
        m.interactiveResponseMessage = buildNativeFlowResponse(message.nativeFlowResponse);
    }
    else if (hasNonNullishProperty(message, 'raw')) {
        delete message.raw;
        return message;
    }
    if (hasNonNullishProperty(message, 'message') && typeof message.message === 'object') {
        message = { ...message.message };
    }
    const useNativeInteractiveButtons = hasNonNullishProperty(message, 'buttons') && !message.useLegacyButtons && Array.isArray(message.buttons) && message.buttons.length > 0;
    if (useNativeInteractiveButtons) {
        const bodyText = message.text ?? message.caption ?? '';
        if (typeof bodyText !== 'string' || !bodyText.trim()) {
            throw new Boom('button messages require non-empty text or caption', { statusCode: 400 });
        }
        const buttons = normalizeNativeFlowButtons(message.buttons.map(button => {
            if (button?.name && button?.buttonParamsJson != null && !button?.type) {
                return button;
            }
            return {
                type: button?.type ?? button?.name ??
                    (button?.url ?? button?.displayUrl ? 'url' :
                        button?.phoneNumber ?? button?.phone ? 'call' :
                            button?.couponCode ?? button?.code ? 'copy' : 'quick_reply'),
                id: button?.id ?? button?.buttonId,
                displayText: button?.displayText ?? button?.buttonText?.displayText ?? button?.text,
                url: button?.url ?? button?.displayUrl,
                phoneNumber: button?.phoneNumber ?? button?.phone,
                couponCode: button?.couponCode ?? button?.code,
                productId: button?.productId,
                catalogId: button?.catalogId,
                flowId: button?.flowId ?? button?.flowCtaId,
                flowToken: button?.flowToken,
                merchantUrl: button?.merchantUrl,
                businessPhoneNumber: button?.businessPhoneNumber ?? button?.businessPhone,
                catalogProductId: button?.catalogProductId,
                transactionId: button?.transactionId,
                sections: button?.sections,
                link: button?.link,
                params: button?.params
            };
        }));
        const header = await buildInteractiveHeader(message, options);
        m.interactiveMessage = WAProto.Message.InteractiveMessage.create({
            ...(header ? { header } : {}),
            body: { text: bodyText },
            ...(message.footer ? { footer: { text: String(message.footer) } } : {}),
            nativeFlowMessage: {
                buttons,
                messageVersion: 1
            }
        });
    }
    else if (hasNonNullishProperty(message, 'iosButtons') || hasNonNullishProperty(message, 'interactiveRows') || hasNonNullishProperty(message, 'interactiveButtons')) {
        const bodyText = message.text ?? message.caption ?? '';
        if (typeof bodyText !== 'string' || !bodyText.trim()) {
            throw new Boom('interactive row messages require non-empty text or caption', { statusCode: 400 });
        }
        const header = await buildInteractiveHeader(message, options);
        const rawBtns = message.iosButtons ?? message.interactiveRows ?? message.interactiveButtons;
        const normalizedBtns = normalizeNativeFlowButtons(rawBtns);
        const isIosStyle = Boolean(hasNonNullishProperty(message, 'iosButtons') || message.iosStyle === true || message.bottomSheet);
        const iosParamsJson = isIosStyle
            ? (typeof message.messageParamsJson === 'string'
                ? message.messageParamsJson
                : JSON.stringify({
                    bottom_sheet: {
                        in_thread_buttons_limit: Number(message.inThreadButtonsLimit) || 2,
                        divider_indices: Array.isArray(message.dividerIndices) ? message.dividerIndices : [1, 2, 3],
                        list_title: String(message.listTitle || message.title || 'Select an option'),
                        button_title: String(message.buttonTitle || 'Options')
                    }
                }))
            : undefined;
        const interactiveMsg = WAProto.Message.InteractiveMessage.create({
            ...(header ? { header } : {}),
            body: { text: bodyText },
            ...(message.footer ? { footer: { text: String(message.footer) } } : {}),
            nativeFlowMessage: {
                buttons: normalizedBtns,
                messageVersion: 1,
                ...(iosParamsJson ? { messageParamsJson: iosParamsJson } : {})
            }
        });
        if (isIosStyle) {
            m.viewOnceMessage = {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage: interactiveMsg
                }
            };
        } else {
            m.interactiveMessage = interactiveMsg;
        }
    }
    else if (hasNonNullishProperty(message, 'list')) {
        m.listMessage = message.list?.body !== undefined && message.list?.description === undefined
            ? WAProto.Message.ListMessage.create(buildListMessage(message.list))
            : WAProto.Message.ListMessage.create(normalizeListMessage(message.list));
    }
    else if (hasNonNullishProperty(message, 'richLink')) {
        const { text, url, title, description, image, large = true, previewType, thumbnailWidth, ...rest } = message.richLink;
        if (!url || typeof url !== 'string') {
            throw new Boom('richLink needs a url', { statusCode: 400 });
        }
        let body = text ?? url;
        if (!body.includes(url)) {
            body = `${body}\n\n${url}`;
        }
        const extContent = {
            ...rest,
            text: body,
            matchedText: url,
            title,
            description,
            previewType: previewType ?? 0
        };
        if (image) {
            const thumbnails = await prepareLinkThumbnail(image, options, { thumbnailWidth, upload: large });
            extContent.jpegThumbnail = thumbnails.jpegThumbnail;
            const hq = thumbnails.highQualityThumbnail;
            if (hq) {
                extContent.thumbnailDirectPath = hq.directPath;
                extContent.mediaKey = hq.mediaKey;
                extContent.mediaKeyTimestamp = hq.mediaKeyTimestamp;
                extContent.thumbnailSha256 = hq.fileSha256;
                extContent.thumbnailEncSha256 = hq.fileEncSha256;
                extContent.thumbnailWidth = hq.width;
                extContent.thumbnailHeight = hq.height;
            }
        }
        m.extendedTextMessage = trimEmptyValues(extContent);
    }
    else if (hasNonNullishProperty(message, 'text')) {
        const extContent = { text: message.text };
        let urlInfo = message.linkPreview;
        if (typeof urlInfo === 'undefined') {
            urlInfo = await generateLinkPreviewIfRequired(message.text, options.getUrlInfo, options.logger);
        }
        if (urlInfo?.image && !urlInfo.highQualityThumbnail) {
            urlInfo = {
                ...urlInfo,
                ...(await prepareLinkThumbnail(urlInfo.image, options, {
                    thumbnailWidth: urlInfo.thumbnailWidth,
                    upload: urlInfo.large !== false
                }))
            };
        }
        if (urlInfo) {
            extContent.matchedText = urlInfo['matched-text'];
            extContent.jpegThumbnail = urlInfo.jpegThumbnail;
            extContent.description = urlInfo.description;
            extContent.title = urlInfo.title;
            extContent.previewType = urlInfo.previewType ?? 0;
            extContent.linkPreviewMetadata = urlInfo.linkPreviewMetadata;
            const img = urlInfo.highQualityThumbnail;
            if (img) {
                extContent.thumbnailDirectPath = img.directPath;
                extContent.mediaKey = img.mediaKey;
                extContent.mediaKeyTimestamp = img.mediaKeyTimestamp;
                extContent.thumbnailWidth = img.width;
                extContent.thumbnailHeight = img.height;
                extContent.thumbnailSha256 = img.fileSha256;
                extContent.thumbnailEncSha256 = img.fileEncSha256;
            }
        }
        const faviconData = message.favicon;
        if (faviconData && typeof options.upload === 'function') {
            const { imageMessage } = await prepareWAMessageMedia({
                image: faviconData
            }, options);
            extContent.faviconMMSMetadata = {
                thumbnailDirectPath: imageMessage.directPath,
                mediaKey: imageMessage.mediaKey,
                mediaKeyTimestamp: imageMessage.mediaKeyTimestamp,
                thumbnailWidth: 32,
                thumbnailHeight: 32,
                thumbnailSha256: imageMessage.fileSha256,
                thumbnailEncSha256: imageMessage.fileEncSha256
            };
        }
        if (options.backgroundColor != null) {
            extContent.backgroundArgb = await assertColor(options.backgroundColor);
        }
        if (options.textColor != null) {
            extContent.textArgb = await assertColor(options.textColor);
        }
        if (options.font != null) {
            extContent.font = assertStatusFont(options.font);
        }
        if (hasNonNullishProperty(message, 'socialPreview')) {
            if (!extContent.matchedText) {
                options.logger?.warn?.('socialPreview rides on a link preview and this message has no matched link, '
                    + 'so nothing is attached to anything. Adding the link fixes this warning but not the rendering: '
                    + 'no client reads these fields back out of a message you send, so socialPreview is for decoding '
                    + 'what Meta sends, not for drawing your own card');
            }
            Object.assign(extContent, buildSocialPreview(message.socialPreview));
        }
        m.extendedTextMessage = extContent;
    }
    else if (hasNonNullishProperty(message, 'contacts')) {
        const normalizedContacts = Array.isArray(message.contacts?.contacts)
            ? message.contacts.contacts.map(normalizeContactItem)
            : [];
        const contactLen = normalizedContacts.length;
        if (!contactLen) {
            throw new Boom('require atleast 1 contact', { statusCode: 400 });
        }
        if (contactLen === 1) {
            m.contactMessage = WAProto.Message.ContactMessage.create(normalizedContacts[0]);
        }
        else {
            m.contactsArrayMessage = WAProto.Message.ContactsArrayMessage.create({
                ...message.contacts,
                contacts: normalizedContacts
            });
        }
    }
    else if (hasNonNullishProperty(message, 'location')) {
        m.locationMessage = WAProto.Message.LocationMessage.create(message.location);
    }
    else if (hasNonNullishProperty(message, 'react')) {
        if (!message.react.senderTimestampMs) {
            message.react.senderTimestampMs = Date.now();
        }
        m.reactionMessage = WAProto.Message.ReactionMessage.create(message.react);
    }
    else if (hasNonNullishProperty(message, 'delete')) {
        m.protocolMessage = {
            key: message.delete,
            type: WAProto.Message.ProtocolMessage.Type.REVOKE
        };
    }
    else if (hasNonNullishProperty(message, 'forward')) {
        m = generateForwardMessageContent(message.forward, message.force);
    }
    else if (hasNonNullishProperty(message, 'disappearingMessagesInChat')) {
        const exp = typeof message.disappearingMessagesInChat === 'boolean'
            ? message.disappearingMessagesInChat
                ? WA_DEFAULT_EPHEMERAL
                : 0
            : message.disappearingMessagesInChat;
        m = prepareDisappearingMessageSettingContent(exp);
    }
    else if (hasNonNullishProperty(message, 'groupInvite')) {
        m.groupInviteMessage = {};
        m.groupInviteMessage.inviteCode = message.groupInvite.inviteCode;
        m.groupInviteMessage.inviteExpiration = message.groupInvite.inviteExpiration;
        m.groupInviteMessage.caption = message.groupInvite.text;
        m.groupInviteMessage.groupJid = message.groupInvite.jid;
        m.groupInviteMessage.groupName = message.groupInvite.subject;

        if (options.getProfilePicUrl) {
            const pfpUrl = await options.getProfilePicUrl(message.groupInvite.jid, 'preview');
            if (pfpUrl) {
                const resp = await fetch(pfpUrl, { method: 'GET', dispatcher: options?.options?.dispatcher });
                if (resp.ok) {
                    const buf = Buffer.from(await resp.arrayBuffer());
                    m.groupInviteMessage.jpegThumbnail = buf;
                }
            }
        }
    }
    else if (hasNonNullishProperty(message, 'stickerPack') || hasNonNullishProperty(message, 'stickers')) {
        const packInput = message.stickerPack && typeof message.stickerPack === 'object' ? message.stickerPack : message;
        m.stickerPackMessage = await prepareStickerPackMessage(makeStickerPack(packInput).stickerPack, options);
    }
    else if (hasNonNullishProperty(message, 'buttonLocation')) {
        m.interactiveMessage = buildButtonLocationInteractive(message.buttonLocation);
    }
    else if (hasNonNullishProperty(message, 'pin')) {
        m.pinInChatMessage = {};
        m.messageContextInfo = {};
        m.pinInChatMessage.key = message.pin;
        m.pinInChatMessage.type = message.type;
        m.pinInChatMessage.senderTimestampMs = Date.now();
        m.messageContextInfo.messageAddOnDurationInSecs = message.type === 1 ? message.time || 86400 : 0;
    }
    else if (hasNonNullishProperty(message, 'keep')) {
        m.keepInChatMessage = {};
        m.keepInChatMessage.key = message.keep;
        m.keepInChatMessage.keepType = message.type;
        m.keepInChatMessage.timestampMs = Date.now();
    }
    else if (hasNonNullishProperty(message, 'flowReply')) {
        m.interactiveResponseMessage = {
            body: {
                format: message.flowReply.format || proto.Message.InteractiveResponseMessage.Body.Format.DEFAULT,
                text: message.flowReply.text
            },
            nativeFlowResponseMessage: {
                name: message.flowReply.name,
                paramsJson: message.flowReply.paramsJson || '{}',
                version: message.flowReply.version || 1
            }
        };
    }
    else if (hasNonNullishProperty(message, 'buttonReply')) {
        switch (message.type) {
            case 'template':
                m.templateButtonReplyMessage = {
                    selectedDisplayText: message.buttonReply.displayText,
                    selectedId: message.buttonReply.id,
                    selectedIndex: message.buttonReply.index
                };
                break;
            case 'plain':
                m.buttonsResponseMessage = {
                    selectedButtonId: message.buttonReply.id,
                    selectedDisplayText: message.buttonReply.displayText,
                    type: proto.Message.ButtonsResponseMessage.Type.DISPLAY_TEXT
                };
                break;
        }
    }
    else if (hasNonNullishProperty(message, 'listReply')) {
        m.listResponseMessage = {
            description: message.listReply.description,
            listType: proto.Message.ListResponseMessage.ListType.SINGLE_SELECT,
            singleSelectReply: {
                selectedRowId: message.listReply.id
            },
            title: message.listReply.title
        };
    }
    else if (hasOptionalProperty(message, 'ptv') && message.ptv) {
        const { videoMessage } = await prepareWAMessageMedia({ video: message.video }, options);
        m.ptvMessage = videoMessage;
    }
    else if (hasNonNullishProperty(message, 'product')) {
        m.productMessage = await prepareProductMessage(message, options);
    }
    else if (hasNonNullishProperty(message, 'event')) {
        m.eventMessage = {};
        const startTime = eventSeconds(message.event.startDate, 'startDate');
        if (message.event.call && options.getCallLink) {
            const token = await options.getCallLink(message.event.call, { startTime });
            m.eventMessage.joinLink = (message.event.call === 'audio' ? CALL_AUDIO_PREFIX : CALL_VIDEO_PREFIX) + token;
        }
        m.messageContextInfo = {

            messageSecret: message.event.messageSecret || randomBytes(32)
        };
        m.eventMessage.name = message.event.name;
        m.eventMessage.description = message.event.description;
        m.eventMessage.startTime = startTime;
        m.eventMessage.endTime = message.event.endDate ? eventSeconds(message.event.endDate, 'endDate') : undefined;
        m.eventMessage.isCanceled = message.event.isCancelled ?? false;
        m.eventMessage.extraGuestsAllowed = message.event.extraGuestsAllowed;
        m.eventMessage.isScheduleCall = message.event.isScheduleCall ?? false;
        m.eventMessage.location = message.event.location;
    }
    else if (hasNonNullishProperty(message, 'poll')) {
        (_a = message.poll).selectableCount || (_a.selectableCount = 0);
        (_b = message.poll).toAnnouncementGroup || (_b.toAnnouncementGroup = false);
        if (!Array.isArray(message.poll.values)) {
            throw new Boom('Invalid poll values', { statusCode: 400 });
        }
        if (message.poll.selectableCount < 0 || message.poll.selectableCount > message.poll.values.length) {
            throw new Boom(`poll.selectableCount in poll should be >= 0 and <= ${message.poll.values.length}`, {
                statusCode: 400
            });
        }
        let hasPollOptionImage = false;
        const pollOptions = [];
        for (const value of message.poll.values) {
            if (typeof value === 'string') {
                pollOptions.push({ optionName: value });
                continue;
            }
            if (!value?.name) {
                throw new Boom('Each photo poll option needs a name', { statusCode: 400 });
            }
            if (value.optionHash) {
                hasPollOptionImage = true;
                pollOptions.push({ optionName: value.name, optionHash: value.optionHash });
                continue;
            }
            if (!value.image) {
                pollOptions.push({ optionName: value.name });
                continue;
            }
            const prepared = await prepareWAMessageMedia({ image: value.image }, options);
            hasPollOptionImage = true;
            pollOptions.push({
                optionName: value.name,
                optionHash: getPollOptionHash(value.name, prepared.imageMessage?.fileSha256)
            });
        }
        const usesExtendedPollSettings = Boolean(message.poll.endDate) ||
            message.poll.hideVoter === true ||
            message.poll.canAddOption === true;
        const pollCreationMessage = {
            name: message.poll.name,
            selectableOptionsCount: message.poll.selectableCount,
            options: pollOptions,
            endTime: message.poll.endDate ? message.poll.endDate.getTime() : undefined,

            hideParticipantName: message.poll.hideVoter || undefined,
            allowAddOption: message.poll.canAddOption || undefined
        };
        if (hasPollOptionImage) {
            pollCreationMessage.pollContentType = proto.Message.PollContentType.IMAGE;
        }
        const isQuiz = message.poll.correctAnswer !== undefined ||
            message.poll.pollType === 1 ||
            String(message.poll.pollType || '').toUpperCase() === 'QUIZ';
        if (message.poll.toAnnouncementGroup && !isQuiz) {

            m.pollCreationMessageV2 = pollCreationMessage;
        }
        else {

            if (isQuiz) {
                const rawCorrect = message.poll.correctAnswer;
                if (rawCorrect === undefined || rawCorrect === null || rawCorrect === '') {
                    throw new Boom('No "correctAnswer" provided for quiz', { statusCode: 400 });
                }
                if (message.poll.selectableCount && message.poll.selectableCount !== 1) {
                    throw new Boom('A quiz has exactly one correct answer: selectableCount must be 1', { statusCode: 400 });
                }
                const optionNames = pollOptions.map(o => o.optionName);
                const resolvedCorrect = typeof rawCorrect === 'number'
                    ? optionNames[rawCorrect]
                    : String(rawCorrect);
                if (resolvedCorrect === undefined || !optionNames.includes(resolvedCorrect)) {
                    throw new Boom('poll.correctAnswer must be one of the poll options (its text or its position)', {
                        statusCode: 400
                    });
                }
                m.pollCreationMessageV5 = {

                    ...pollCreationMessage,
                    correctAnswer: {
                        optionName: resolvedCorrect
                    },
                    pollType: 1,
                    selectableOptionsCount: 1
                };
            }
            else if (hasPollOptionImage) {

                m.pollCreationMessageV3 = pollCreationMessage;
            }
            else if (usesExtendedPollSettings) {

                m.pollCreationMessageV6 = pollCreationMessage;
            }
            else if (message.poll.selectableCount === 1) {

                m.pollCreationMessageV3 = pollCreationMessage;
            }
            else {

                m.pollCreationMessage = pollCreationMessage;
            }
        }
        m.messageContextInfo = {

            messageSecret: message.poll.messageSecret || randomBytes(32)
        };
    }

    else if (hasNonNullishProperty(message, 'pollResult')) {
        const pollResultSnapshotMessage = {
            name: message.pollResult.name,
            pollVotes: message.pollResult.votes.map(vote => ({
                optionName: vote.name,
                optionVoteCount: parseInt(vote.voteCount)
            }))
        };
        if (message.pollResult.pollType === 1) {
            pollResultSnapshotMessage.pollType = proto.Message.PollType.QUIZ;
            m.pollResultSnapshotMessageV3 = pollResultSnapshotMessage;
        }
        else {
            pollResultSnapshotMessage.pollType = proto.Message.PollType.POLL;
            m.pollResultSnapshotMessage = pollResultSnapshotMessage;
        }
    }

    else if (hasNonNullishProperty(message, 'pollUpdate')) {
        if (!message.pollUpdate.key) {
            throw new Boom('Message key is required', { statusCode: 400 });
        }
        if (!message.pollUpdate.vote) {
            throw new Boom('Encrypted vote payload is required', { statusCode: 400 });
        }
        m.pollUpdateMessage = {
            metadata: message.pollUpdate.metadata,
            pollCreationMessageKey: message.pollUpdate.key,
            senderTimestampMs: Date.now(),
            vote: message.pollUpdate.vote
        };
    }

    else if (hasNonNullishProperty(message, 'pollVote')) {
        const { pollCreationMessageKey, pollEncKey, selectedOptions, pollCreatorJid, voterJid } = message.pollVote;
        if (!pollCreationMessageKey?.id) {
            throw new Boom('pollVote.pollCreationMessageKey must have an id', { statusCode: 400 });
        }
        if (!pollEncKey?.length) {
            throw new Boom('pollVote.pollEncKey is required', { statusCode: 400 });
        }
        if (!Array.isArray(selectedOptions)) {
            throw new Boom('pollVote.selectedOptions must be an array', { statusCode: 400 });
        }
        for (const [field, value] of [['pollCreatorJid', pollCreatorJid], ['voterJid', voterJid]]) {
            if (!value || jidNormalizedUser(value) !== value) {
                throw new Boom(`pollVote.${field} must be a JID without device, got ${value}`, { statusCode: 400 });
            }
            const server = jidDecode(value)?.server;
            if (server !== 'lid' && server !== 's.whatsapp.net') {
                throw new Boom(`pollVote.${field} must be a LID or phone-number JID, got ${value}`, { statusCode: 400 });
            }
        }
        if (jidDecode(pollCreatorJid)?.server !== jidDecode(voterJid)?.server) {
            throw new Boom(`pollVote.pollCreatorJid and pollVote.voterJid must use the same addressing mode, got ${pollCreatorJid} and ${voterJid}`, { statusCode: 400 });
        }
        m.pollUpdateMessage = {
            pollCreationMessageKey,
            vote: encryptPollVote({
                selectedOptions: selectedOptions.map(option => sha256(Buffer.from(String(option))))
            }, {
                pollCreatorJid,
                pollMsgId: pollCreationMessageKey.id,
                pollEncKey,
                voterJid
            }),
            metadata: {},
            senderTimestampMs: Date.now()
        };
    }

    else if (hasNonNullishProperty(message, 'paymentInviteServiceType')) {
        m.paymentInviteMessage = {
            expiryTimestamp: Date.now(),
            serviceType: message.paymentInviteServiceType
        };
    }

    else if (hasNonNullishProperty(message, 'orderText')) {
        if (!Buffer.isBuffer(message.thumbnail)) {
            throw new Boom('Must provide thumbnail buffer in order message', { statusCode: 400 });
        }
        m.orderMessage = {
            itemCount: 1,
            messageVersion: 1,
            orderTitle: LIBRARY_NAME,
            status: proto.Message.OrderMessage.OrderStatus.INQUIRY,
            surface: proto.Message.OrderMessage.OrderSurface.CATALOG,
            token: generateMessageIDV2(),
            totalAmount1000: 1000,
            totalCurrencyCode: 'IDR',
            ...message,
            message: message.orderText
        };
        delete m.orderMessage.orderText;
    }

    else if (hasNonNullishProperty(message, 'album')) {
        if (!Array.isArray(message.album)) {
            throw new Boom('Invalid album type. Expected an array.', { statusCode: 400 });
        }
        let videoCount = 0;
        for (let i = 0; i < message.album.length; i++) {
            if (message.album[i].video)
                videoCount++;
        }
        ;
        let imageCount = 0;
        for (let i = 0; i < message.album.length; i++) {
            if (message.album[i].image)
                imageCount++;
        }
        ;
        if ((videoCount + imageCount) < 2) {
            throw new Boom('Minimum provide 2 media to upload album message', { statusCode: 400 });
        }
        m.albumMessage = {
            expectedImageCount: imageCount,
            expectedVideoCount: videoCount,
            ...(message.caption ? { caption: String(message.caption) } : {})
        };
    }
    else if (hasNonNullishProperty(message, 'sharePhoneNumber')) {
        m.protocolMessage = {
            type: proto.Message.ProtocolMessage.Type.SHARE_PHONE_NUMBER
        };
    }
    else if (hasNonNullishProperty(message, 'requestPhoneNumber')) {
        m.requestPhoneNumberMessage = {};
    }
    else if (hasNonNullishProperty(message, 'limitSharing')) {
        m.protocolMessage = {
            type: proto.Message.ProtocolMessage.Type.LIMIT_SHARING,
            limitSharing: {
                sharingLimited: message.limitSharing === true,
                trigger: 1,
                limitSharingSettingTimestamp: Date.now(),
                initiatedByMe: true
            }
        };
    }
    else if (hasNonNullishProperty(message, 'chatTheme')) {
        const theme = message.chatTheme || {};
        const themeSetting = {};
        if (theme.settingTimestampMs != null) {
            themeSetting.settingTimestampMs = theme.settingTimestampMs;
        }
        if (theme.clearTheme) {
            themeSetting.clearTheme = true;
        }
        if (theme.colorSchemeId || theme.chatThemeId) {
            const colorSchemeId = theme.colorSchemeId ||
                (String(theme.chatThemeId).includes('@') ? theme.chatThemeId : `${theme.chatThemeId}@Tonal`);
            themeSetting.colorSchemeId = String(colorSchemeId);
        }
        if (theme.defaultWallpaper) {
            themeSetting.defaultWallpaper = proto.Message.ChatDefaultWallpaper.fromObject(typeof theme.defaultWallpaper === 'object' ? theme.defaultWallpaper : {});
        }
        if (theme.solidColor) {
            const solidColor = typeof theme.solidColor === 'object' ? theme.solidColor : {};
            const solid = {
                backgroundLightArgb: toArgbColor(solidColor.colorLight || solidColor.color, 0xffffffff),
                backgroundDarkArgb: toArgbColor(solidColor.colorDark || solidColor.color, 0xff000000),
                isDoodleEnabled: solidColor.isDoodleEnabled ?? false
            };
            if (solidColor.doodleColorLight != null) {
                solid.doodleLightArgb = toArgbColor(solidColor.doodleColorLight);
            }
            if (solidColor.doodleColorDark != null) {
                solid.doodleDarkArgb = toArgbColor(solidColor.doodleColorDark);
            }
            themeSetting.solidColor = proto.Message.ChatSolidColorWallpaper.fromObject(solid);
        }
        if (theme.stockImage) {
            const stockImage = typeof theme.stockImage === 'object' ? theme.stockImage : {};
            themeSetting.stockImage = proto.Message.ChatStockImageWallpaper.fromObject({
                stockImageId: stockImage.stockImageId || stockImage.id,
                dimLevel: stockImage.dimLevel ?? (stockImage.opacity != null ? stockImage.opacity / 100 : 0)
            });
        }
        if (theme.animatedWallpaper) {
            const wallpaper = typeof theme.animatedWallpaper === 'object' ? theme.animatedWallpaper : {};
            themeSetting.animatedWallpaper = proto.Message.ChatAnimatedWallpaper.fromObject({
                animatedWallpaperId: wallpaper.id || wallpaper.animatedWallpaperId,
                dimLevel: wallpaper.dimLevel ?? (wallpaper.opacity != null ? wallpaper.opacity / 100 : 0)
            });
        }
        if (Object.keys(themeSetting).length) {
            m.protocolMessage = {
                type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
                chatThemeSetting: proto.Message.ChatThemeSetting.fromObject(themeSetting)
            };
        }
    }
    else if (hasNonNullishProperty(message, 'audioSticker')) {
        m = await prepareAudioStickerMessage(message.audioSticker, options);
    }
    else if (hasNonNullishProperty(message, 'music')) {
        m.musicMessage = buildMusicMessage(message.music);
    }
    else if (hasNonNullishProperty(message, 'splitPayment')) {
        m.splitPaymentMessage = buildSplitPayment(message.splitPayment);
    }
    else if (hasNonNullishProperty(message, 'splitPaymentUpdate')) {
        m.splitPaymentUpdateMessage = buildSplitPaymentUpdate(message.splitPaymentUpdate);
    }
    else if (hasNonNullishProperty(message, 'paymentReminder')) {
        m.paymentReminderMessage = buildPaymentReminder(message.paymentReminder);
    }
    else if (hasNonNullishProperty(message, 'song')) {
        const { audio, artwork, title, author, url, largeThumbnail = true, thumbnailWidth = 640, mediaType = 1, ...rest } = message.song;
        if (!audio) {
            throw new Boom('song needs audio', { statusCode: 400 });
        }
        const mimetype = rest.mimetype ?? 'audio/mpeg';
        if (rest.ptt === true && !/opus/i.test(mimetype)) {
            options.logger?.warn?.({ mimetype }, 'ptt asks for a voice note but this is not opus, and nothing here transcodes it');
        }
        m = await prepareWAMessageMedia({ audio, ...rest, mimetype }, options);
        const thumbnail = artwork ? await songThumbnail(artwork, thumbnailWidth, options.logger) : undefined;
        m.audioMessage.contextInfo = {
            ...m.audioMessage.contextInfo,
            externalAdReply: trimEmptyValues({
                title: title || LIBRARY_NAME,
                body: author,
                thumbnail,
                mediaType,
                renderLargerThumbnail: !!largeThumbnail,
                showAdAttribution: false,
                sourceUrl: url,
                mediaUrl: url
            })
        };
    }
    else if (hasNonNullishProperty(message, 'interactiveMessage')) {
        const im = message.interactiveMessage;
        const header = im.header;
        if (header && (header.image || header.video || header.document)) {
            const upload = header.image
                ? { image: header.image }
                : header.video
                    ? { video: header.video }
                    : { document: header.document, mimetype: header.mimetype || 'application/pdf', fileName: header.fileName };
            const uploaded = await prepareWAMessageMedia(upload, options);
            const headerCopy = { ...header };
            delete headerCopy.image;
            delete headerCopy.video;
            delete headerCopy.document;
            m.interactiveMessage = WAProto.Message.InteractiveMessage.create({
                ...im,
                header: {
                    ...headerCopy,
                    hasMediaAttachment: true,
                    imageMessage: uploaded.imageMessage ?? undefined,
                    videoMessage: uploaded.videoMessage ?? undefined,
                    documentMessage: uploaded.documentMessage ?? undefined
                }
            });
        }
        else {
            m.interactiveMessage = WAProto.Message.InteractiveMessage.create(im);
        }
    }
    else if (hasNonNullishProperty(message, 'nativeMenu')) {
        const nm = message.nativeMenu;
        const paramsJson = JSON.stringify({
            title: nm.pickerTitle ?? nm.buttonText ?? '☰ Menu',
            sections: nm.sections ?? []
        });
        m.buttonsMessage = WAProto.Message.ButtonsMessage.create({
            buttons: [
                {
                    buttonId: nm.buttonId ?? 'pilihan_menu',
                    buttonText: { displayText: nm.buttonText ?? '☰ Menu' },
                    type: 1,
                    nativeFlowInfo: { name: 'single_select', paramsJson }
                }
            ],
            locationMessage: {
                name: nm.title ?? nm.botName ?? 'Menu',
                address: nm.address ?? '',
                ...(nm.thumbnail ? { jpegThumbnail: nm.thumbnail } : {})
            },
            contentText: nm.contentText ?? nm.text ?? '',
            ...(nm.footerText ?? nm.footer ? { footerText: nm.footerText ?? nm.footer } : {}),
            ...(nm.contextInfo ? { contextInfo: nm.contextInfo } : {}),
            headerType: 6
        });
        m.messageContextInfo = { deviceListMetadata: {}, deviceListMetadataVersion: 2 };
    }
    else if (hasNonNullishProperty(message, 'buttonsMessage')) {
        const bm = message.buttonsMessage;
        if (bm.image || bm.video || bm.document) {
            const upload = bm.image
                ? { image: bm.image }
                : bm.video
                    ? { video: bm.video }
                    : { document: bm.document, mimetype: bm.mimetype || 'application/pdf', fileName: bm.fileName };
            const uploaded = await prepareWAMessageMedia(upload, options);
            const bmCopy = { ...bm };
            delete bmCopy.image;
            delete bmCopy.video;
            delete bmCopy.document;
            m.buttonsMessage = WAProto.Message.ButtonsMessage.create({
                ...bmCopy,
                headerType: bm.image
                    ? proto.Message.ButtonsMessage.HeaderType.IMAGE
                    : bm.video
                        ? proto.Message.ButtonsMessage.HeaderType.VIDEO
                        : proto.Message.ButtonsMessage.HeaderType.DOCUMENT,
                imageMessage: uploaded.imageMessage ?? undefined,
                videoMessage: uploaded.videoMessage ?? undefined,
                documentMessage: uploaded.documentMessage ?? undefined
            });
        }
        else {
            m.buttonsMessage = WAProto.Message.ButtonsMessage.create(bm);
        }
    }
    else if (hasNonNullishProperty(message, 'carouselMessage')) {
        m.interactiveMessage = WAProto.Message.InteractiveMessage.create({
            carouselMessage: message.carouselMessage
        });
    }
    else {
        m = await prepareWAMessageMedia(message, options);
    }

    if (hasNonNullishProperty(message, 'buttons') && !m.interactiveMessage) {
        const buttonsMessage = {
            buttons: message.buttons.map(button => {

                const buttonText = button.text || button.buttonText;
                if (hasOptionalProperty(button, 'sections')) {
                    return {
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: buttonText,
                                sections: button.sections
                            })
                        },
                        type: ButtonType.NATIVE_FLOW
                    };
                }
                else if (hasOptionalProperty(button, 'name')) {
                    return {
                        nativeFlowInfo: {
                            name: button.name,
                            paramsJson: button.paramsJson
                        },
                        type: ButtonType.NATIVE_FLOW
                    };
                }
                return {
                    buttonId: button.id || button.buttonId,
                    buttonText: typeof buttonText === 'string' ? { displayText: buttonText } : buttonText,
                    type: button.type || ButtonType.RESPONSE
                };
            })
        };
        if (hasOptionalProperty(message, 'text')) {
            buttonsMessage.contentText = message.text;
            buttonsMessage.headerType = ButtonHeaderType.EMPTY;
        }
        else {
            if (hasOptionalProperty(message, 'caption')) {
                buttonsMessage.contentText = message.caption;
            }
            const type = Object.keys(m)[0].replace('Message', '').toUpperCase();
            buttonsMessage.headerType = ButtonHeaderType[type];
            Object.assign(buttonsMessage, m);
        }
        if (hasOptionalProperty(message, 'footer')) {
            buttonsMessage.footerText = message.footer;
        }
        m = { buttonsMessage };
    }
    else if (hasNonNullishProperty(message, 'sections')) {
        const listMessage = {
            sections: message.sections,
            buttonText: message.buttonText,
            title: message.title,
            footerText: message.footer,
            description: message.text,
            listType: ListType.SINGLE_SELECT
        };
        m = { listMessage };
    }

    else if (hasNonNullishProperty(message, 'templateButtons')) {
        const hydratedTemplate = {
            hydratedButtons: message.templateButtons.map((button, i) => {
                const buttonText = button.text || button.buttonText;
                if (hasOptionalProperty(button, 'id')) {
                    return {
                        index: i,
                        quickReplyButton: {
                            displayText: buttonText || '👉🏻 Click',
                            id: button.id
                        }
                    };
                }
                else if (hasOptionalProperty(button, 'url')) {
                    return {
                        index: i,
                        urlButton: {
                            displayText: buttonText || '🌐 Visit',
                            url: button.url
                        }
                    };
                }
                else if (hasOptionalProperty(button, 'call')) {
                    return {
                        index: i,
                        callButton: {
                            displayText: buttonText || '📞 Call',
                            phoneNumber: button.call
                        }
                    };
                }
                button.index = button.index || i;
                return button;
            })
        };
        if (hasOptionalProperty(message, 'text')) {
            hydratedTemplate.hydratedContentText = message.text;
        }
        else {
            if (hasOptionalProperty(message, 'caption')) {
                hydratedTemplate.hydratedTitleText = message.title;
                hydratedTemplate.hydratedContentText = message.caption;
            }
            ;
            Object.assign(hydratedTemplate, m);
        }
        if (hasOptionalProperty(message, 'footer')) {
            hydratedTemplate.hydratedFooterText = message.footer;
        }
        hydratedTemplate.templateId = message.id || 'template-' + Date.now();
        m = {
            templateMessage: {
                hydratedFourRowTemplate: hydratedTemplate,
                hydratedTemplate: hydratedTemplate
            }
        };
    }
    else if (hasNonNullishProperty(message, 'nativeFlow')) {
        const interactiveMessage = {
            nativeFlowMessage: prepareNativeFlowButtons(message, options)
        };
        if (hasNonNullishProperty(message, 'bloksWidget')) {
            interactiveMessage.bloksWidget = message.bloksWidget;
        }
        if (hasOptionalProperty(message, 'bizJid')) {
            interactiveMessage.collectionMessage = {
                bizJid: message.bizJid,
                id: message.id,
                messageVersion: 1
            };
        }
        else if (hasOptionalProperty(message, 'shopSurface')) {
            interactiveMessage.shopStorefrontMessage = {
                surface: message.shopSurface,
                id: message.id,
                messageVersion: 1
            };
        }
        if (hasOptionalProperty(message, 'text')) {
            interactiveMessage.body = { text: message.text };
        }
        else if (hasOptionalProperty(message, 'caption')) {
            interactiveMessage.body = { text: message.caption };
        }
        const isValidHeader = hasValidInteractiveHeader(m);
        if (isValidHeader || hasOptionalProperty(message, 'title') || hasOptionalProperty(message, 'subtitle') || (hasOptionalProperty(message, 'thumbnail') && !!message.thumbnail)) {
            interactiveMessage.header = {
                ...headerText(message),
                ...(isValidHeader ? { hasMediaAttachment: true } : {}),
                ...(hasOptionalProperty(message, 'thumbnail') && !!message.thumbnail ? { jpegThumbnail: message.thumbnail } : {}),
                ...(isValidHeader ? m : {})
            };
        }
        if (hasOptionalProperty(message, 'audioFooter')) {
            const { audioMessage } = await prepareWAMessageMedia({
                audio: message.audioFooter
            }, options);
            interactiveMessage.footer = {
                audioMessage,
                hasMediaAttachment: true
            };
        }
        else if (hasOptionalProperty(message, 'footer')) {
            interactiveMessage.footer = { text: message.footer };
        }
        m = { interactiveMessage };
    }
    else if (hasNonNullishProperty(message, 'cards')) {
        const interactiveMessage = {
            carouselMessage: {
                cards: await Promise.all(message.cards.map(async (card) => {
                    let carouselHeader = {};
                    if (hasNonNullishProperty(card, 'product')) {
                        carouselHeader.productMessage = await prepareProductMessage(card, options);
                    }
                    else {
                        carouselHeader = await prepareWAMessageMedia(card, options).catch(() => ({}));
                    }
                    const isValidHeader = hasValidCarouselHeader(carouselHeader);
                    if (!isValidHeader) {
                        throw new Boom('Invalid media type for carousel card', { statusCode: 400 });
                    }
                    const carouselCard = {
                        nativeFlowMessage: prepareNativeFlowButtons(card.nativeFlow ? card : [], options)
                    };
                    if (hasOptionalProperty(card, 'text')) {
                        carouselCard.body = { text: card.text };
                    }
                    else {
                        if (hasOptionalProperty(card, 'caption')) {
                            carouselCard.header = {
                                ...headerText(card),
                                hasMediaAttachment: isValidHeader
                            };
                            carouselCard.body = { text: card.caption };
                        }
                        if (hasOptionalProperty(card, 'thumbnail') && !!card.thumbnail) {
                            carouselCard.jpegThumbnail = card.thumbnail;
                        }
                        Object.assign(carouselCard.header, carouselHeader);
                    }
                    if (hasOptionalProperty(card, 'audioFooter')) {
                        const { audioMessage } = await prepareWAMessageMedia({
                            audio: card.audioFooter
                        }, options);
                        carouselCard.footer = {
                            audioMessage,
                            hasMediaAttachment: true
                        };
                    }
                    else if (hasOptionalProperty(card, 'footer')) {
                        carouselCard.footer = { text: card.footer };
                    }
                    return carouselCard;
                })),
                carouselCardType: CarouselCardType.UNKNOWN,
                messageVersion: 1
            }
        };
        if (hasOptionalProperty(message, 'text')) {
            interactiveMessage.body = { text: message.text };
        }
        if (hasOptionalProperty(message, 'footer')) {
            interactiveMessage.footer = { text: message.footer };
        }
        m = { interactiveMessage };
    }

    else if (hasNonNullishProperty(message, 'requestPaymentFrom')) {
        const requestPaymentMessage = {
            amount: {
                currencyCode: 'IDR',
                offset: 1000,
                value: 1000
            },
            amount1000: 1000,
            currencyCodeIso4217: 'IDR',
            expiryTimestamp: Date.now(),
            noteMessage: m,
            requestFrom: message.requestPaymentFrom,
            ...message
        };
        delete requestPaymentMessage.requestPaymentFrom;
        if (hasNonNullishProperty(m, 'extendedTextMessage') || hasNonNullishProperty(m, 'stickerMessage')) {
            Object.assign(requestPaymentMessage.noteMessage, m);
        }
        else {
            throw new Boom('Invalid message type for request payment note message', { statusCode: 400 });
        }
        m = { requestPaymentMessage };
    }

    else if (hasNonNullishProperty(message, 'invoiceNote')) {
        const attachment = m.imageMessage || m.documentMessage;
        const type = Object.keys(m)[0].replace('Message', '').toUpperCase();
        const invoiceMessage = {
            attachmentType: proto.Message.InvoiceMessage.AttachmentType[type === 'DOCUMENT' ? 'PDF' : 'IMAGE'],
            note: message.invoiceNote
        };
        if (attachment) {
            const { directPath, fileEncSha256, fileSha256, jpegThumbnail = undefined, mediaKey, mediaKeyTimestamp, mimetype } = attachment;
            Object.assign(invoiceMessage, {
                attachmentDirectPath: directPath,
                attachmentFileEncSha256: fileEncSha256,
                attachmentFileSha256: fileSha256,
                attachmentJpegThumbnail: jpegThumbnail,
                attachmentMediaKey: mediaKey,
                attachmentMediaKeyTimestamp: mediaKeyTimestamp,
                attachmentMimetype: mimetype,
                token: generateMessageIDV2()
            });
        }
        else {
            throw new Boom('Invalid media type for invoice message', { statusCode: 400 });
        }
        m = { invoiceMessage };
    }

    if (hasNonNullishProperty(message, 'statusLinkPreview')) {
        const style = Number(message.statusLinkPreview.style ?? message.statusLinkPreview);
        if (!Number.isInteger(style) || style < 0) {
            throw new Boom('statusLinkPreview style must be a non-negative integer', { statusCode: 400 });
        }
        m.statusLinkPreviewMetadata = { style };
    }
    if (hasOptionalProperty(message, 'externalAdReply') && !!message.externalAdReply) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        const externalAdReply = await normalizeExternalAdReply(message.externalAdReply, options.logger);
        if (key && typeof key === 'object') {
            if ('contextInfo' in key && !!key.contextInfo) {
                key.contextInfo.externalAdReply = { ...key.contextInfo.externalAdReply, ...externalAdReply };
            }
            else {
                key.contextInfo = { externalAdReply };
            }
        }
    }
    if ((hasOptionalProperty(message, 'mentions') && message.mentions?.length) ||
        (hasOptionalProperty(message, 'mentionAll') && message.mentionAll) ||
        (hasOptionalProperty(message, 'groupMentions') && message.groupMentions?.length)) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if (key && typeof key === 'object') {
            key.contextInfo = ('contextInfo' in key && key.contextInfo) ? key.contextInfo : {};
            if (message.mentions?.length) {
                key.contextInfo.mentionedJid = message.mentions;
            }
            if (message.mentionAll) {
                key.contextInfo.nonJidMentions = 1;
            }
            if (message.groupMentions?.length) {
                const normalized = message.groupMentions
                    .filter((gm) => gm?.groupJid)
                    .map((gm) => ({
                        groupJid: `${String(gm.groupJid).split('@')[0]}@g.us`,
                        groupSubject: gm.groupSubject
                    }));
                key.contextInfo.groupMentions = normalized;
                const field = 'text' in key ? 'text' : 'caption' in key ? 'caption' : null;
                if (field) {
                    let body = key[field] || '';
                    for (const gm of normalized) {
                        const token = `@${gm.groupJid}`;
                        if (!body.includes(token)) {
                            body = body.length ? `${body} ${token}` : token;
                        }
                    }
                    key[field] = body;
                }
            }
        }
    }
    if (hasOptionalProperty(message, 'forwardedNewsletter') && !!message.forwardedNewsletter) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if (key && typeof key === 'object') {
            const info = message.forwardedNewsletter;
            const forwardedNewsletterMessageInfo = { newsletterJid: info.newsletterJid };
            if (info.serverMessageId !== undefined) {
                forwardedNewsletterMessageInfo.serverMessageId = Number(info.serverMessageId) || 0;
            }
            if (info.newsletterName !== undefined) {
                forwardedNewsletterMessageInfo.newsletterName = info.newsletterName;
            }
            if (info.contentType !== undefined) {
                forwardedNewsletterMessageInfo.contentType = info.contentType;
            }
            if (info.accessibilityText !== undefined) {
                forwardedNewsletterMessageInfo.accessibilityText = info.accessibilityText;
            }
            key.contextInfo = ('contextInfo' in key && key.contextInfo) ? key.contextInfo : {};
            key.contextInfo.forwardedNewsletterMessageInfo = forwardedNewsletterMessageInfo;
            key.contextInfo.isForwarded = true;
        }
    }
    if (hasOptionalProperty(message, 'contextInfo') && !!message.contextInfo) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        const ctxCopy = trimEmptyValues({ ...message.contextInfo });
        if (ctxCopy.externalAdReply && typeof ctxCopy.externalAdReply === 'object') {
            ctxCopy.externalAdReply = await normalizeExternalAdReply(ctxCopy.externalAdReply, options.logger);
        }
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo = { ...key.contextInfo, ...ctxCopy };
        }
        else if (key) {
            key.contextInfo = ctxCopy;
        }
    }

    if (hasOptionalProperty(message, 'groupStatus') && !!message.groupStatus) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if (key && typeof key === 'object') {
            key.contextInfo = key.contextInfo || {};
            key.contextInfo.isGroupStatus = message.groupStatus;
            if (key.contextInfo.statusSourceType === undefined) {
                if (messageType === 'imageMessage')
                    key.contextInfo.statusSourceType = 0;
                else if (messageType === 'videoMessage')
                    key.contextInfo.statusSourceType = 1;
                else if (messageType === 'audioMessage')
                    key.contextInfo.statusSourceType = 3;
                else if (messageType === 'extendedTextMessage' || messageType === 'conversation')
                    key.contextInfo.statusSourceType = 4;
            }
        }
        const innerContextInfo = m.messageContextInfo || {};
        if (!innerContextInfo.messageSecret) {
            innerContextInfo.messageSecret = randomBytes(32);
        }
        m = { groupStatusMessageV2: { message: { ...m, messageContextInfo: innerContextInfo } } };
        delete message.groupStatus;
    }

    if (hasOptionalProperty(message, 'spoiler') && !!message.spoiler) {
        const messageType = Object.keys(m)[0];
        const key = m[messageType];
        if ('contextInfo' in key && !!key.contextInfo) {
            key.contextInfo.isSpoiler = message.spoiler;
        }
        else if (key) {
            key.contextInfo = {
                isSpoiler: message.spoiler
            };
        }
        m = { spoilerMessage: { message: m } };
        delete message.spoiler;
    }

    else if (hasOptionalProperty(message, 'interactiveAsTemplate') && !!message.interactiveAsTemplate) {
        if (!m.interactiveMessage) {
            throw new Boom('Invalid message type for template', { statusCode: 400 });
        }
        m = {
            templateMessage: {
                interactiveMessageTemplate: m.interactiveMessage,
                templateId: message.id || 'template-' + Date.now()
            }
        };
        delete message.interactiveAsTemplate;
    }

    if (hasOptionalProperty(message, 'ephemeral') && !!message.ephemeral) {
        m = { ephemeralMessage: { message: m } };
        delete message.ephemeral;
    }

    const markInnerViewOnce = (inner) => {
        const key = getContentType(inner);
        const target = key && inner[key];
        if (target && typeof target === 'object' && 'viewOnce' in proto.Message[key.charAt(0).toUpperCase() + key.slice(1)].prototype) {
            target.viewOnce = true;
        }
    };
    if (hasOptionalProperty(message, 'isLottie') && !!message.isLottie) {
        m = { lottieStickerMessage: { message: m } };
    }
    else if (hasOptionalProperty(message, 'viewOnce') && !!message.viewOnce) {
        markInnerViewOnce(m);
        m = { viewOnceMessage: { message: m } };
    }

    else if (hasOptionalProperty(message, 'viewOnceV2') && !!message.viewOnceV2) {
        markInnerViewOnce(m);
        m = { viewOnceMessageV2: { message: m } };
        delete message.viewOnceV2;
    }

    else if (hasOptionalProperty(message, 'viewOnceV2Extension') && !!message.viewOnceV2Extension) {
        markInnerViewOnce(m);
        m = { viewOnceMessageV2Extension: { message: m } };
        delete message.viewOnceV2Extension;
    }
    if (hasOptionalProperty(message, 'edit')) {
        m = {
            protocolMessage: {
                key: message.edit,
                editedMessage: m,
                timestampMs: Date.now(),
                type: WAProto.Message.ProtocolMessage.Type.MESSAGE_EDIT
            }
        };
    }
    if (hasOptionalProperty(message, 'messageAssociation') && !!message.messageAssociation) {
        m.messageContextInfo = m.messageContextInfo || {};
        m.messageContextInfo.messageAssociation = message.messageAssociation;
    }
    if (shouldIncludeReportingToken(m)) {
        m.messageContextInfo = m.messageContextInfo || {};
        if (!m.messageContextInfo.messageSecret) {
            m.messageContextInfo.messageSecret = randomBytes(32);
        }
    }
    return WAProto.Message.create(m);
};
export const generateWAMessageFromContent = (jid, message, options) => {

    if (!options.timestamp) {
        options.timestamp = new Date();
    }
    const innerMessage = message?.audioStickerMessage ? message : normalizeMessageContent(message);
    const messageContextInfo = message.messageContextInfo;
    const key = getContentType(innerMessage);
    const timestamp = unixTimestampSeconds(options.timestamp);
    const isNewsletter = isJidNewsletter(jid);
    const { quoted, userJid } = options;
    const quotedContentType = quoted ? getContentType(normalizeMessageContent(quoted.message)) : undefined;
    if (quoted && (!quotedContentType || !key || !innerMessage[key])) {
        options.logger?.warn?.({
            jid,
            quotedId: quoted.key?.id,
            quotedContentType,
            contentType: key
        }, 'nothing quotable here, sending without the quote');
    }
    else if (quoted) {
        const participant = quoted.key.fromMe
            ? userJid
            : quoted.participant || quoted.key.participant || quoted.key.remoteJid;
        const normalizedQuoted = normalizeMessageContent(quoted.message);
        const msgType = quotedContentType;
        const quotedMsg = proto.Message.create({ [msgType]: normalizedQuoted[msgType] });
        const quotedContent = quotedMsg[msgType];
        if (typeof quotedContent === 'object' && quotedContent && 'contextInfo' in quotedContent) {
            delete quotedContent.contextInfo;
        }
        if (innerMessage[key] && typeof innerMessage[key] === 'object') {
            const contextInfo = ('contextInfo' in innerMessage[key] && innerMessage[key]?.contextInfo) || {};
            contextInfo.participant = jidNormalizedUser(participant);
            contextInfo.stanzaId = quoted.key.id;
            contextInfo.quotedMessage = quotedMsg;

            if (!isNewsletter && jid !== quoted.key.remoteJid) {
                contextInfo.remoteJid = quoted.key.remoteJid;
            }
            innerMessage[key].contextInfo = contextInfo;
        }
    }
    if (

    !!options?.ephemeralExpiration &&

        key !== 'protocolMessage' &&

        key !== 'ephemeralMessage' &&

        !isNewsletter) {

        innerMessage[key].contextInfo = {
            ...(innerMessage[key].contextInfo || {}),
            expiration: options.ephemeralExpiration || WA_DEFAULT_EPHEMERAL

        };
    }

    if (messageContextInfo?.messageSecret && (isPnUser(jid) || isLidUser(jid))) {
        messageContextInfo.deviceListMetadata = {
            recipientKeyHash: randomBytes(10),
            recipientTimestamp: unixTimestampSeconds()
        };
        messageContextInfo.deviceListMetadataVersion = 2;
    }
    message = WAProto.Message.create(message);
    const messageJSON = {
        key: {
            remoteJid: jid,
            fromMe: true,
            id: options?.messageId || generateMessageIDV2()
        },
        message: message,
        messageTimestamp: timestamp,
        messageStubParameters: [],
        participant: isJidGroup(jid) || isJidStatusBroadcast(jid) ? userJid : undefined,
        status: WAMessageStatus.PENDING
    };
    return WAProto.WebMessageInfo.fromObject(messageJSON);
};
export const generateWAMessage = async (jid, content, options) => {
    if (content && typeof content === 'object' && 'quoted' in content && !options.quoted) {
        options = { ...options, quoted: content.quoted };
    }
    options.logger = options?.logger?.child({ msgId: options.messageId });

    if (jid) {
        options.jid = jid;
    }
    return generateWAMessageFromContent(jid, await generateWAMessageContent(content, options), options);
};

export const getContentType = (content) => {
    if (content) {
        const keys = Object.keys(content);
        const key = keys.find(k => (k === 'conversation' || k.includes('Message')) && k !== 'senderKeyDistributionMessage');
        return key;
    }
};

export const FUTURE_PROOF_MESSAGE_KEYS = [
    'acp2SettingMessage',
    'associatedChildMessage',
    'audioStickerMessage',
    'botForwardedMessage',
    'botGroupParticipantMessage',
    'botInvokeMessage',
    'botPlatformRegistrationSuccessMessage',
    'botTaskMessage',
    'documentWithCaptionMessage',
    'editedMessage',
    'ephemeralMessage',
    'eventCoverImage',
    'groupMentionedMessage',
    'groupStatusMentionMessage',
    'groupStatusMessage',
    'groupStatusMessageV2',
    'limitSharingMessage',
    'lottieStickerMessage',
    'newsletterAdminProfileMessage',
    'newsletterAdminProfileMessageV2',
    'newsletterAdminProfileStatusMessage',
    'newsletterScheduledMessage',
    'pollCreationMessageV4',
    'pollCreationOptionImageMessage',
    'questionMessage',
    'questionReplyMessage',
    'spoilerMessage',
    'statusAddYours',
    'statusMentionMessage',
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension'
];

const getFutureProofMessage = (message) => {
    if (!message) {
        return undefined;
    }
    for (const key of FUTURE_PROOF_MESSAGE_KEYS) {
        const wrapper = message[key];
        if (wrapper) {
            return wrapper;
        }
    }
    return undefined;
};

export const normalizeMessageContent = (content) => {
    if (!content) {
        return undefined;
    }

    for (let i = 0; i < 5; i++) {
        const inner = getFutureProofMessage(content);
        if (!inner) {
            break;
        }
        content = inner.message;
    }
    return content;
};

export const getButtonReplyInfo = (message) => {
    const content = normalizeMessageContent(message?.message || message);
    if (!content) {
        return undefined;
    }
    const makeReply = (id, displayText, type) => {
        if (typeof id !== 'string' || !id) {
            return undefined;
        }
        return {
            id,
            displayText: typeof displayText === 'string' ? displayText : '',
            type
        };
    };
    const legacy = content.buttonsResponseMessage;
    if (legacy) {
        return makeReply(legacy.selectedButtonId, legacy.selectedDisplayText, 'legacy');
    }
    const template = content.templateButtonReplyMessage;
    if (template) {
        return makeReply(template.selectedId, template.selectedDisplayText, 'template');
    }
    const interactive = content.interactiveResponseMessage;
    const nativeFlow = interactive?.nativeFlowResponseMessage;
    if (!nativeFlow?.paramsJson) {
        return undefined;
    }
    try {
        const params = JSON.parse(nativeFlow.paramsJson);
        if (!params || typeof params !== 'object' || Array.isArray(params)) {
            return undefined;
        }
        return makeReply(params.id ?? params.selected_id ?? params.button_id ?? params.row_id, params.display_text ?? params.title ?? params.text ?? interactive.body?.text, 'interactive');
    }
    catch {
        return undefined;
    }
};

export const getListReplyInfo = (message) => {
    const content = normalizeMessageContent(message?.message || message);
    if (!content) {
        return undefined;
    }
    const list = content.listResponseMessage;
    const selectedRowId = list?.singleSelectReply?.selectedRowId;
    if (typeof selectedRowId !== 'string' || !selectedRowId) {
        return undefined;
    }
    return {
        rowId: selectedRowId,
        title: typeof list.title === 'string' ? list.title : '',
        description: typeof list.description === 'string' ? list.description : ''
    };
};

export const getCtaReplyInfo = (message) => {
    const content = normalizeMessageContent(message?.message || message);
    const interactive = content?.interactiveResponseMessage;
    const nativeFlow = interactive?.nativeFlowResponseMessage;
    if (!nativeFlow?.paramsJson) {
        return undefined;
    }
    try {
        const params = JSON.parse(nativeFlow.paramsJson);
        if (!params || typeof params !== 'object' || Array.isArray(params)) {
            return undefined;
        }
        const displayText = params.display_text ?? params.displayText;
        return {
            type: typeof nativeFlow.name === 'string' ? nativeFlow.name : 'unknown',
            ...(typeof params.id === 'string' ? { id: params.id } : {}),
            ...(typeof displayText === 'string' ? { displayText } : {}),
            ...(typeof params.url === 'string' ? { url: params.url } : {}),
            ...(typeof params.phone_number === 'string' ? { phoneNumber: params.phone_number } : {}),
            ...(typeof params.coupon_code === 'string' ? { couponCode: params.coupon_code } : {}),
            ...(typeof params.product_id === 'string' ? { productId: params.product_id } : {}),
            ...(typeof params.flow_id === 'string' ? { flowId: params.flow_id } : {})
        };
    }
    catch {
        return undefined;
    }
};

export const extractMessageContent = (content) => {
    const extractFromTemplateMessage = (msg) => {
        if (msg.imageMessage) {
            return { imageMessage: msg.imageMessage };
        }
        else if (msg.documentMessage) {
            return { documentMessage: msg.documentMessage };
        }
        else if (msg.videoMessage) {
            return { videoMessage: msg.videoMessage };
        }
        else if (msg.locationMessage) {
            return { locationMessage: msg.locationMessage };
        }
        else {
            return {
                conversation: 'contentText' in msg ? msg.contentText : 'hydratedContentText' in msg ? msg.hydratedContentText : ''
            };
        }
    };
    content = normalizeMessageContent(content);
    if (content?.buttonsMessage) {
        return extractFromTemplateMessage(content.buttonsMessage);
    }
    if (content?.templateMessage?.hydratedFourRowTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.hydratedFourRowTemplate);
    }
    if (content?.templateMessage?.hydratedTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.hydratedTemplate);
    }
    if (content?.templateMessage?.fourRowTemplate) {
        return extractFromTemplateMessage(content?.templateMessage?.fourRowTemplate);
    }
    return content;
};

export const getDevice = (id) => /^3A.{18}$/.test(id)
    ? 'ios'
    : /^3E.{20}$/.test(id)
        ? 'web'
        : /^(.{21}|.{32})$/.test(id)
            ? 'android'
            : /^(3F|.{18}$)/.test(id)
                ? 'desktop'
                : 'unknown';

export const updateMessageWithReceipt = (msg, receipt) => {
    msg.userReceipt = msg.userReceipt || [];
    const recp = msg.userReceipt.find(m => m.userJid === receipt.userJid);
    if (recp) {
        Object.assign(recp, receipt);
    }
    else {
        msg.userReceipt.push(receipt);
    }
};

export const updateMessageWithReaction = (msg, reaction) => {
    const authorID = getKeyAuthor(reaction.key);
    const reactions = (msg.reactions || []).filter(r => getKeyAuthor(r.key) !== authorID);
    reaction.text = reaction.text || '';
    reactions.push(reaction);
    msg.reactions = reactions;
};

export function encryptPollVote({ selectedOptions }, { pollCreatorJid, pollMsgId, pollEncKey, voterJid }) {
    const sign = Buffer.concat([
        Buffer.from(pollMsgId),
        Buffer.from(pollCreatorJid),
        Buffer.from(voterJid),
        Buffer.from('Poll Vote'),
        new Uint8Array([1])
    ]);
    const key0 = hmacSign(pollEncKey, new Uint8Array(32), 'sha256');
    const encKey = hmacSign(sign, key0, 'sha256');
    const aad = Buffer.from(`${pollMsgId}\u0000${voterJid}`);
    const encIv = randomBytes(12);
    const encPayload = aesEncryptGCM(proto.Message.PollVoteMessage.encode({ selectedOptions }).finish(), encKey, encIv, aad);
    return { encPayload, encIv };
}
export const updateMessageWithPollUpdate = (msg, update) => {
    const authorID = getKeyAuthor(update.pollUpdateMessageKey);
    const reactions = (msg.pollUpdates || []).filter(r => getKeyAuthor(r.pollUpdateMessageKey) !== authorID);
    if (update.vote?.selectedOptions?.length) {
        reactions.push(update);
    }
    msg.pollUpdates = reactions;
};

export const updateMessageWithEventResponse = (msg, update) => {
    const authorID = getKeyAuthor(update.eventResponseMessageKey);
    const responses = (msg.eventResponses || []).filter(r => getKeyAuthor(r.eventResponseMessageKey) !== authorID);
    responses.push(update);
    msg.eventResponses = responses;
};

export function getAggregateVotesInPollMessage({ message, pollUpdates }, meId) {
    const opts = message?.pollCreationMessage?.options ||
        message?.pollCreationMessageV2?.options ||
        message?.pollCreationMessageV3?.options ||
        message?.pollCreationMessageV4?.options ||
        message?.pollCreationMessageV5?.options ||
        message?.pollCreationMessageV6?.options ||
        [];
    const voteHashMap = opts.reduce((acc, opt) => {
        const hash = sha256(Buffer.from(opt.optionName || '')).toString();
        acc[hash] = {
            name: opt.optionName || '',
            voters: []
        };
        return acc;
    }, {});
    for (const update of pollUpdates || []) {
        const { vote } = update;
        if (!vote) {
            continue;
        }
        for (const option of vote.selectedOptions || []) {
            const hash = option.toString();
            let data = voteHashMap[hash];
            if (!data) {
                voteHashMap[hash] = {
                    name: 'Unknown',
                    voters: []
                };
                data = voteHashMap[hash];
            }
            voteHashMap[hash].voters.push(getKeyAuthor(update.pollUpdateMessageKey, meId));
        }
    }
    return Object.values(voteHashMap);
}

export function getAggregateResponsesInEventMessage({ eventResponses }, meId) {
    const responseTypes = ['GOING', 'NOT_GOING', 'MAYBE'];
    const responseMap = {};
    for (const type of responseTypes) {
        responseMap[type] = {
            response: type,
            responders: []
        };
    }
    for (const update of eventResponses || []) {
        const responseType = update.eventResponse || 'UNKNOWN';
        if (responseType !== 'UNKNOWN' && responseMap[responseType]) {
            responseMap[responseType].responders.push(getKeyAuthor(update.eventResponseMessageKey, meId));
        }
    }
    return Object.values(responseMap);
}

export const aggregateMessageKeysNotFromMe = (keys) => {
    const keyMap = {};
    for (const { remoteJid, id, participant, fromMe } of keys) {
        if (!fromMe) {
            const uqKey = `${remoteJid}:${participant || ''}`;
            if (!keyMap[uqKey]) {
                keyMap[uqKey] = {
                    jid: remoteJid,
                    participant: participant,
                    messageIds: []
                };
            }
            keyMap[uqKey].messageIds.push(id);
        }
    }
    return Object.values(keyMap);
};
const REUPLOAD_REQUIRED_STATUS = [410, 404];

export const downloadMediaMessage = async (message, type, options, ctx) => {
    const result = await downloadMsg().catch(async (error) => {
        if (ctx &&
            typeof error?.status === 'number' &&
            REUPLOAD_REQUIRED_STATUS.includes(error.status)) {
            ctx.logger.info({ key: message.key }, 'sending reupload media request...');

            message = await ctx.reuploadRequest(message);
            const result = await downloadMsg();
            return result;
        }
        throw error;
    });
    return result;
    async function downloadMsg() {
        const mContent = extractMessageContent(message.message);
        if (!mContent) {
            throw new Boom('No message present', { statusCode: 400, data: message });
        }
        const contentType = getContentType(mContent);
        let mediaType = contentType?.replace('Message', '');
        const media = mContent[contentType];
        if (!media || typeof media !== 'object' || (!media.url && !media.directPath && !media.thumbnailDirectPath)) {
            throw new Boom(`"${contentType}" message is not a media message`);
        }
        let download;
        if (media.thumbnailDirectPath && !media.url && !media.directPath) {
            download = {
                directPath: media.thumbnailDirectPath,
                mediaKey: media.mediaKey
            };
            mediaType = 'thumbnail-link';
        }
        else {
            download = media;
        }
        const stream = await downloadContentFromMessage(download, mediaType, options);
        if (type === 'buffer') {
            const bufferArray = [];
            for await (const chunk of stream) {
                bufferArray.push(chunk);
            }
            return Buffer.concat(bufferArray);
        }
        return stream;
    }
};

export const downloadViewOnceMessage = async (message, type = 'buffer', options, ctx) => {
    const raw = message?.message;
    const isViewOnce = Boolean(message?.key?.isViewOnce || raw?.viewOnceMessage || raw?.viewOnceMessageV2 || raw?.viewOnceMessageV2Extension);
    if (!isViewOnce) {
        throw new Boom('message is not a view-once message', { statusCode: 400 });
    }
    return downloadMediaMessage(message, type, options, ctx);
};

export const assertMediaContent = (content) => {
    content = extractMessageContent(content);
    const mediaContent = content?.documentMessage ||
        content?.imageMessage ||
        content?.videoMessage ||
        content?.audioMessage ||
        content?.stickerMessage;
    if (!mediaContent) {
        throw new Boom('given message is not a media message', { statusCode: 400, data: content });
    }
    return mediaContent;
};

const isAnimatedWebP = (buffer) => {

    if (buffer.length < 12 ||
        buffer[0] !== 0x52 ||
        buffer[1] !== 0x49 ||
        buffer[2] !== 0x46 ||
        buffer[3] !== 0x46 ||
        buffer[8] !== 0x57 ||
        buffer[9] !== 0x45 ||
        buffer[10] !== 0x42 ||
        buffer[11] !== 0x50) {
        return false;
    }
    ;

    let offset = 12;
    while (offset < buffer.length - 8) {
        const chunkFourCC = buffer.toString('ascii', offset, offset + 4);
        const chunkSize = buffer.readUInt32LE(offset + 4);
        if (chunkFourCC === 'VP8X') {

            const flagsOffset = offset + 8;
            if (flagsOffset < buffer.length) {
                const flags = buffer[flagsOffset];
                if (flags & 0x02) {
                    return true;
                }
                ;
            }
            ;
        }
        else if (chunkFourCC === 'ANIM' || chunkFourCC === 'ANMF') {

            return true;
        }
        ;

        offset += 8 + chunkSize + (chunkSize % 2);
    }
    ;
    return false;
};

const isWebPBuffer = (buffer) => {
    return (buffer.length >= 12 &&
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50);
};

const unwrapBizMessage = (message) => {
    let cur = message;
    for (let i = 0; i < 4 && cur && typeof cur === 'object'; i++) {
        if (cur.ephemeralMessage?.message) cur = cur.ephemeralMessage.message;
        else if (cur.viewOnceMessage?.message) cur = cur.viewOnceMessage.message;
        else if (cur.viewOnceMessageV2?.message) cur = cur.viewOnceMessageV2.message;
        else if (cur.viewOnceMessageV2Extension?.message) cur = cur.viewOnceMessageV2Extension.message;
        else if (cur.deviceSentMessage?.message) cur = cur.deviceSentMessage.message;
        else break;
    }
    return cur || {};
};

export const shouldIncludeBizBinaryNode = (message) => {
    const m = unwrapBizMessage(message);
    return !!(m.buttonsMessage ||
        m.listMessage ||
        m.templateMessage ||
        (m.interactiveMessage &&
            (m.interactiveMessage.nativeFlowMessage ||
                m.interactiveMessage.carouselMessage?.cards?.some(card => card?.nativeFlowMessage))));
};
