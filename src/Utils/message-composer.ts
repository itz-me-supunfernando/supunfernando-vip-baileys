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
/* baileys-1.1.1 Utils — Rich Message Composer (Tables, Code, LaTeX, Unified Responses) */
import { buildBotRichResponse, RichSubMessageType } from './bot-capabilities.js';

export function generateTableContent(headers = [], rows = [], title = '') {
    const tableRows = [
        ...(headers.length ? [{ items: headers.map(String), isHeading: true }] : []),
        ...rows.map((r) => ({ items: (Array.isArray(r) ? r : [r]).map(String), isHeading: false }))
    ];
    return {
        messageType: RichSubMessageType.TABLE,
        tableMetadata: { title, rows: tableRows }
    };
}

export function generateListContent(items = [], title = '') {
    const text = [title, ...items.map((it, idx) => `${idx + 1}. ${it}`)].filter(Boolean).join('\n');
    return {
        messageType: RichSubMessageType.LIST,
        messageText: text
    };
}

export function generateCodeBlockContent(code = '', language = 'javascript') {
    return {
        messageType: RichSubMessageType.CODE,
        messageText: code,
        codeMetadata: {
            codeLanguage: language,
            codeBlocks: [{ highlightType: 0, codeContent: code }]
        }
    };
}

export function generateLatexContent(expression = '', text = '') {
    return {
        messageType: RichSubMessageType.LATEX,
        messageText: text || expression,
        latexMetadata: {
            text: text || expression,
            expressions: [{ latexExpression: expression }]
        }
    };
}

export function captureUnifiedResponse(blocks = []) {
    return blocks.map((b) => {
        if (typeof b === 'string') return { messageType: RichSubMessageType.TEXT, messageText: b };
        if (b.type === 'code') return generateCodeBlockContent(b.code, b.language);
        if (b.type === 'table') return generateTableContent(b.headers, b.rows, b.title);
        if (b.type === 'latex') return generateLatexContent(b.expression, b.text);
        if (b.type === 'list') return generateListContent(b.items, b.title);
        return b;
    });
}

export function generateUnifiedResponseContent(blocks = [], options = {}) {
    return buildBotRichResponse(captureUnifiedResponse(blocks), options);
}

export function generateRichMessageContent(submessages = [], options = {}) {
    return generateUnifiedResponseContent(submessages, options);
}
