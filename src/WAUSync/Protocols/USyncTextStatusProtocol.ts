// @ts-nocheck
/* baileys-1.1.1 WAUSync — Text Status Protocol */
import { assertNodeErrorFree, getBinaryNodeChild } from '../../WABinary/index.js';

export class USyncTextStatusProtocol {
    constructor() {
        this.name = 'text_status';
    }

    getQueryElement() {
        return { tag: 'text_status', attrs: {} };
    }

    getUserElement() {
        return null;
    }

    parser(node) {
        if (node?.tag !== 'text_status') return null;
        assertNodeErrorFree(node);
        const lastUpdateSec = node.attrs?.last_update_time ? Number(node.attrs.last_update_time) : 0;
        const ephSec = node.attrs?.ephemeral_duration_sec ? Number(node.attrs.ephemeral_duration_sec) : 0;
        return {
            text: node.attrs?.text ?? null,
            emoji: getBinaryNodeChild(node, 'emoji')?.attrs?.content ?? null,
            setAt: new Date(lastUpdateSec * 1000),
            expiresAt: ephSec > 0 ? new Date((lastUpdateSec + ephSec) * 1000) : null
        };
    }
}
