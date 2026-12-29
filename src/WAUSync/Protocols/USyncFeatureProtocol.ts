// @ts-nocheck
/* baileys-1.1.1 WAUSync — Feature Protocol */
import { getBinaryNodeChild } from '../../WABinary/index.js';

export const USYNC_FEATURES = [
    'document',
    'encrypt',
    'encrypt_blist',
    'encrypt_contact',
    'encrypt_group_gen2',
    'encrypt_image',
    'encrypt_location',
    'encrypt_url',
    'encrypt_v2',
    'voip',
    'voip_legacy',
    'multi_agent',
    'bot_eligible'
];

const toCamel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

export class USyncFeatureProtocol {
    constructor(features) {
        this.name = 'feature';
        this.features = features?.length ? features : USYNC_FEATURES;
    }

    getQueryElement() {
        return {
            tag: 'feature',
            attrs: {},
            content: this.features.map((tag) => ({ tag, attrs: {} }))
        };
    }

    getUserElement() {
        return null;
    }

    parser(node) {
        if (node?.tag !== 'feature') return null;
        const result = {};
        for (const feat of this.features) {
            const child = getBinaryNodeChild(node, feat);
            if (child) {
                const value = child.attrs?.value;
                result[toCamel(feat)] = value === undefined ? true : value === 'true' || value === '1';
            }
        }
        return result;
    }
}
