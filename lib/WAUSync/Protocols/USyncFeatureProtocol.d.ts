import { BinaryNode } from '../../WABinary/index.js';
export declare const USYNC_FEATURES: string[];
export declare class USyncFeatureProtocol {
    name: string;
    features: string[];
    constructor(features?: string[]);
    getQueryElement(): BinaryNode;
    getUserElement(): null;
    parser(node: BinaryNode): Record<string, boolean> | null;
}
