export function readTlv(buf: any, offset?: number): {
    tag: any;
    content: any;
    next: any;
};
export namespace der {
    function sequence(...parts: any[]): Buffer<ArrayBuffer>;
    function set(...parts: any[]): Buffer<ArrayBuffer>;
    function contextConstructed(tagNumber: any, ...parts: any[]): Buffer<ArrayBuffer>;
    function integer(value: any): Buffer<ArrayBuffer>;
    function bitString(content: any, unusedBits?: number): Buffer<ArrayBuffer>;
    function octetString(content: any): Buffer<ArrayBuffer>;
    function nullValue(): Buffer<ArrayBuffer>;
    function objectIdentifier(dotted: any): Buffer<ArrayBuffer>;
    function utf8String(str: any): Buffer<ArrayBuffer>;
    function printableString(str: any): Buffer<ArrayBuffer>;
    function utcTime(date: any): Buffer<ArrayBuffer>;
}
//# sourceMappingURL=der.d.ts.map