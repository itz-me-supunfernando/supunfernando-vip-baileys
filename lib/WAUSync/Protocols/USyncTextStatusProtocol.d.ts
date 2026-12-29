import { BinaryNode } from '../../WABinary/index.js';
export declare class USyncTextStatusProtocol {
    name: string;
    getQueryElement(): BinaryNode;
    getUserElement(): null;
    parser(node: BinaryNode): {
        text: string | null;
        emoji: string | null;
        setAt: Date;
        expiresAt: Date | null;
    } | null;
}
