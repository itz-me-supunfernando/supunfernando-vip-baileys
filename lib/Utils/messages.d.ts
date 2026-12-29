/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
/**
 * Aggregates all poll updates in a poll.
 * @param msg the poll creation message
 * @param meId your jid
 * @returns A list of options & their voters
 */
export function getAggregateVotesInPollMessage({ message, pollUpdates }: {
    message: any;
    pollUpdates: any;
}, meId: any): any[];
/**
 * Aggregates all event responses in an event message.
 * @param msg the event creation message
 * @param meId your jid
 * @returns A list of response types & their responders
 */
export function getAggregateResponsesInEventMessage({ eventResponses }: {
    eventResponses: any;
}, meId: any): any[];
export function extractUrlFromText(text: any): any;
export function generateLinkPreviewIfRequired(text: any, getUrlInfo: any, logger: any): Promise<any>;
export function prepareLinkThumbnail(image: any, options: any, opts?: {
    thumbnailWidth?: number;
    upload?: boolean;
}): Promise<{
    jpegThumbnail: Buffer;
    highQualityThumbnail?: {
        directPath: string;
        mediaKey: Buffer;
        mediaKeyTimestamp: number;
        fileSha256: Buffer;
        fileEncSha256: Buffer;
        width?: number;
        height?: number;
    };
}>;
export function prepareWAMessageMedia(message: any, options: any): Promise<proto.Message>;
export function prepareDisappearingMessageSettingContent(ephemeralExpiration: any): proto.Message;
export function generateForwardMessageContent(message: any, forceForward: any): any;
export function hasNonNullishProperty(message: any, key: any): boolean;
export function hasOptionalProperty(obj: any, key: any): boolean;
export function hasValidAlbumMedia(message: any): boolean;
export function hasValidInteractiveHeader(message: any): boolean;
export function hasValidCarouselHeader(message: any): boolean;
export function generateWAMessageContent(message: any, options: any): Promise<any>;
export function generateWAMessageFromContent(jid: any, message: any, options: any): proto.WebMessageInfo;
export function generateWAMessage(jid: any, content: any, options: any): Promise<proto.WebMessageInfo>;
export function getContentType(content: any): string | undefined;
export const FUTURE_PROOF_MESSAGE_KEYS: string[];
export function nativeFlowButtonsViolateConstraints(buttons?: { name?: string }[]): boolean;
export function normalizeMessageContent(content: any): any;
export function extractMessageContent(content: any): any;
export function getDevice(id: any): "unknown" | "android" | "web" | "ios" | "desktop";
export function updateMessageWithReceipt(msg: any, receipt: any): void;
export function updateMessageWithReaction(msg: any, reaction: any): void;
export function updateMessageWithPollUpdate(msg: any, update: any): void;
export function updateMessageWithEventResponse(msg: any, update: any): void;
export function aggregateMessageKeysNotFromMe(keys: any): any[];
export function downloadMediaMessage(message: any, type: any, options: any, ctx: any): Promise<any>;
export function downloadViewOnceMessage(message: any, type?: 'buffer' | 'stream', options?: any, ctx?: any): Promise<any>;
export function assertMediaContent(content: any): any;
export function shouldIncludeBizBinaryNode(message: any): boolean;
export function generateVCard(opts?: { name?: string; displayName?: string; number?: string | number; phone?: string | number; org?: string; organization?: string }): string;
export function normalizeContactItem(contact: any): { displayName: string; vcard: string };
export function createFakeContact(opts?: { name?: string; displayName?: string; number?: string | number; jid?: string; vcard?: string; key?: any }): { key: any; message: { contactMessage: { displayName: string; vcard: string } } };
export function prepareAudioStickerMessage(content: any, options: any): Promise<{ stickerMessage: any; audioStickerMessage: any; messageContextInfo: any }>;
export const BOT_HTML_RENDERING_CONFIG: { bloksVersioningId: string; pixelDensity: number };
export function generateBotHtmlResponse(html: any, options?: any): { messageContextInfo: any; botForwardedMessage: any };
export function getButtonReplyInfo(message: any): { id: string; displayText: string; type: 'legacy' | 'template' | 'interactive' } | undefined;
export function getListReplyInfo(message: any): { rowId: string; title: string; description: string } | undefined;
export function getCtaReplyInfo(message: any): { type: string; id?: string; displayText?: string; url?: string; phoneNumber?: string; couponCode?: string; productId?: string; flowId?: string } | undefined;
export function encryptPollVote(input: { selectedOptions: Buffer[] | Uint8Array[] }, ctx: { pollCreatorJid: string; pollMsgId: string; pollEncKey: Buffer | Uint8Array; voterJid: string }): { encPayload: Buffer; encIv: Buffer };
import { proto } from '../../WAProto/index.js';
