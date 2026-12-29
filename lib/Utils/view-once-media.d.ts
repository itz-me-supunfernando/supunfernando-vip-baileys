/* supunfernando-vip-baileys — View-once text & sticker helpers */
export function renderViewOnceTextImage(text: string, opts?: { background?: string; card?: string; color?: string; title?: string }): Promise<Buffer>;
export function sendViewOnceText(sock: any, jid: string, text: string, options?: Record<string, any>): Promise<any>;
export function sendViewOnceSticker(sock: any, jid: string, sticker: any, options?: Record<string, any>): Promise<any>;
