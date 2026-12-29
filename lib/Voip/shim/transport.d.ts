export function getNodeChildren(node: any): any;
export function getNodeTextContent(node: any): string | undefined;
export function findNodeChild(node: any, tag: any): any;
export function getFirstNodeChild(node: any): any;
export function getNodeChildrenByTag(node: any, tag: any): any[];
export function hasNodeChild(node: any, tag: any): boolean;
export function buildAckNode(input: any): {
    tag: "ack";
    attrs: {
        class: any;
        to: any;
    };
    content: any;
};
export function buildReceiptNode(input: any): {
    tag: "receipt";
    attrs: any;
    content: any;
};
//# sourceMappingURL=transport.d.ts.map