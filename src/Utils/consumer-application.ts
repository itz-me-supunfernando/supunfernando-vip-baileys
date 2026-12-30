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
/* baileys-1.1.1 Utils — Consumer Application Payload Decoder */
import { proto } from '../../WAProto/index.js';

export function decodeConsumerApplication(payload) {
    if (!payload) return null;
    if (typeof payload === 'object' && !(payload instanceof Uint8Array)) {
        return payload;
    }
    try {
        const bytes = payload instanceof Uint8Array ? payload : Buffer.from(payload);
        if (proto.ConsumerApplication?.decode) {
            return proto.ConsumerApplication.decode(bytes);
        }
        return proto.Message.decode(bytes);
    } catch {
        return null;
    }
}

export function consumerApplicationToMessage(app) {
    const decoded = decodeConsumerApplication(app);
    if (!decoded) return null;
    if (decoded.payload?.content) {
        return decoded.payload.content;
    }
    if (decoded.text || decoded.caption) {
        return { conversation: decoded.text || decoded.caption };
    }
    return decoded;
}
