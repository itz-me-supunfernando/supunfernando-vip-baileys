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
/* baileys-1.1.1 Utils — Bot Capabilities & Rich Response Builder */
import { proto } from '../../WAProto/index.js';

export const BotCapabilityType = Object.freeze({
    UNKNOWN: 0,
    RICH_RESPONSE: 1,
    PLANNING: 2,
    SEARCH: 3,
    CODE_EXECUTION: 4,
    IMAGE_GENERATION: 5
});

export const RichSubMessageType = Object.freeze({
    TEXT: 1,
    CODE: 2,
    TABLE: 3,
    LATEX: 4,
    IMAGE: 5,
    LIST: 6
});

export function normalizeBotCapabilities(input) {
    if (!input) return [];
    const list = Array.isArray(input) ? input : [input];
    return list.map((item) => (typeof item === 'string'
        ? { type: BotCapabilityType[item.toUpperCase()] ?? 0, name: item }
        : { type: item.type ?? 0, ...item }));
}

export function buildBotCapabilityMetadata(capabilities, extras = {}) {
    return {
        capabilities: normalizeBotCapabilities(capabilities),
        version: extras.version ?? 1,
        ...extras
    };
}

export function buildBotRichResponse(submessages = [], options = {}) {
    const richType = proto.AirFriedMessage?.MessageType?.TEXT ?? 1;
    return {
        botMessage: {
            richResponseMessage: {
                messageType: options.messageType ?? richType,
                submessages: submessages.map((sub) => ({
                    messageType: sub.messageType ?? RichSubMessageType.TEXT,
                    ...(sub.messageText !== undefined ? { messageText: sub.messageText } : {}),
                    ...(sub.codeMetadata ? { codeMetadata: sub.codeMetadata } : {}),
                    ...(sub.tableMetadata ? { tableMetadata: sub.tableMetadata } : {}),
                    ...(sub.latexMetadata ? { latexMetadata: sub.latexMetadata } : {}),
                    ...(sub.imageMetadata ? { imageMetadata: sub.imageMetadata } : {})
                })),
                contextInfo: options.contextInfo
            }
        }
    };
}

export const capability = {
    BotCapabilityType,
    RichSubMessageType,
    normalize: normalizeBotCapabilities,
    buildMetadata: buildBotCapabilityMetadata,
    buildRichResponse: buildBotRichResponse
};
