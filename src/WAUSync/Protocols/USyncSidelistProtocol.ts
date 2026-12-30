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
/* baileys-1.1.1 WAUSync — Sidelist Protocol */
import { assertNodeErrorFree } from '../../WABinary/index.js';

export class USyncSidelistProtocol {
    constructor(useLidAddressing = true) {
        this.name = 'sidelist';
        this.useLidAddressing = useLidAddressing;
    }

    getQueryElement() {
        const attrs = {};
        if (this.useLidAddressing) attrs.addressing_mode = 'lid';
        return { tag: 'sidelist', attrs };
    }

    getUserElement(user) {
        return user?.sidelistDelete ? { tag: 'sidelist', attrs: { type: 'delete' } } : null;
    }

    parser(node) {
        if (node?.tag !== 'sidelist' && node?.tag !== 'side_list') return null;
        assertNodeErrorFree(node);
        return { type: node.attrs?.type ?? null };
    }
}
