export function isLidJid(jid: any): boolean;
export function isUserJid(jid: any): boolean;
export function isGroupJid(jid: any): boolean;
export function parseSignalAddressFromJid(jid: any): {
    user: any;
    server: any;
    device: number;
};
export function toUserJid(jid: any, options?: {}): any;
export function normalizeDeviceJid(jid: any): string;
export const WA_DEFAULTS: Readonly<{
    HOST_DOMAIN: "s.whatsapp.net";
    GROUP_SERVER: "g.us";
    BROADCAST_SERVER: "broadcast";
    LID_SERVER: "lid";
    HOSTED_SERVER: "hosted";
    HOSTED_LID_SERVER: "hosted.lid";
    HOSTED_DEVICE_ID: 99;
    MSGR_SERVER: "msgr";
    INTEROP_SERVER: "interop";
    NEWSLETTER_SERVER: "newsletter";
    BOT_SERVER: "bot";
    STATUS_BROADCAST_JID: "status@broadcast";
}>;
export const WA_MESSAGE_TAGS: Readonly<{
    MESSAGE: "message";
    ENC: "enc";
    RECEIPT: "receipt";
    ACK: "ack";
    ERROR: "error";
}>;
//# sourceMappingURL=protocol.d.ts.map