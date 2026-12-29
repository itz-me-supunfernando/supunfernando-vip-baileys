/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export declare const SPAM_REPORT_FLOWS: Readonly<{
    ACCOUNT_INFO_REPORT: 'account_info_report';
    ACCOUNT_INFO_BLOCK: 'account_info_block';
    GROUP_INFO_REPORT: 'group_info_report';
    CONTACT_INFO_REPORT: 'contact_info_report';
    ONE_TO_ONE_SPAM_BANNER_REPORT: '1_1_spam_banner_report';
    MESSAGE_MENU: 'message_menu';
    OVERFLOW_MENU_REPORT: 'overflow_menu_report';
}>;

export declare const REPORT_REASON_CODES: Readonly<{
    spam: 1;
    harassment: 2;
    impersonation: 3;
    scam: 4;
    other: 5;
}>;

export function resolveReportJid(jid: string, lidMapping?: { getLIDForPN?: (jid: string) => Promise<string | null> }): Promise<string>;
export function resolveReportContext(
    jid: string,
    lidMapping?: { getLIDForPN?: (jid: string) => Promise<string | null> }
): Promise<{ reportJid: string; spamFlow: string; isGroup: boolean }>;
export function normalizeReportingTag(tag: Uint8Array | Buffer | string | null | undefined): Buffer | null;
export function extractMessageText(msg: any): string;
export function buildSpamReportMessageNodes(messages: any[], logger?: any): any[];
export function buildSpamReportIq(jid: string, messages: any[], spamFlow?: string, logger?: any): any;
export function buildSimpleReportNode(jid: string, messageKeys: any[]): any;
export function parseSpamReportResponse(result: any): { success: boolean; reportId?: string; error?: string };
export function createFakeQuoted(
    content: string | Record<string, any>,
    options?: { remoteJid?: string; fromMe?: boolean; id?: string; participant?: string }
): {
    key: { remoteJid: string; fromMe: boolean; id: string; participant?: string };
    message: Record<string, any>;
};
