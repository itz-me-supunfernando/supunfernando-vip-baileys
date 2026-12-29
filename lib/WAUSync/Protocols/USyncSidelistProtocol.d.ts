import { BinaryNode } from '../../WABinary/index.js';
export declare class USyncSidelistProtocol {
    name: string;
    useLidAddressing: boolean;
    constructor(useLidAddressing?: boolean);
    getQueryElement(): BinaryNode;
    getUserElement(user: { sidelistDelete?: boolean }): BinaryNode | null;
    parser(node: BinaryNode): { type: string | null } | null;
}
