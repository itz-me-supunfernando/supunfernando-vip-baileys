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
let cachedModule = null;
export async function resolveBaileysModule() {
    if (cachedModule)
        return cachedModule;
    try {
        cachedModule = await import('../../index.js');
    }
    catch {
        const [binary, utils, proto] = await Promise.all([
            import('../../WABinary/index.js'),
            import('../../Utils/index.js'),
            import('../../../WAProto/index.js').catch(() => import('../../WAProto/index.js'))
        ]);
        cachedModule = {
            ...binary,
            ...utils,
            proto: proto.proto || proto.default?.proto || proto
        };
    }
    return cachedModule;
}
//# sourceMappingURL=baileys-resolve.js.map