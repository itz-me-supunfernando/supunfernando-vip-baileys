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
import { resolveBaileysModule } from './baileys-resolve.js';
let cachedProto;
export async function getProto() {
    if (cachedProto)
        return cachedProto;
    const mod = await resolveBaileysModule();
    cachedProto = mod.proto;
    return cachedProto;
}
//# sourceMappingURL=proto.js.map