export declare class LongBits {
    lo: number;
    hi: number;
    constructor(lo: number, hi: number);
    static fromNumber(value: number): LongBits;
    static from(value: any): LongBits;
    toNumber(unsigned?: boolean): number;
    toLong(unsigned?: boolean): any;
}
export declare class Reader {
    buf: Uint8Array;
    pos: number;
    len: number;
    constructor(buffer: Uint8Array);
    static create(buffer: Uint8Array): Reader;
    uint32(): number;
    int32(): number;
    sint32(): number;
    bool(): boolean;
    fixed32(): number;
    sfixed32(): number;
    float(): number;
    double(): number;
    int64(): any;
    uint64(): any;
    sint64(): any;
    fixed64(): any;
    sfixed64(): any;
    bytes(): Uint8Array;
    string(): string;
    skip(length?: number): this;
    skipType(wireType: number): this;
}
export declare class BufferReader extends Reader {}
export declare class Writer {
    len: number;
    static create(): Writer;
    uint32(value: number): this;
    int32(value: number): this;
    sint32(value: number): this;
    uint64(value: any): this;
    int64(value: any): this;
    sint64(value: any): this;
    bool(value: boolean): this;
    fixed32(value: number): this;
    sfixed32(value: number): this;
    fixed64(value: any): this;
    sfixed64(value: any): this;
    float(value: number): this;
    double(value: number): this;
    bytes(value: Uint8Array | string): this;
    string(value: string): this;
    fork(): this;
    reset(): this;
    ldelim(): this;
    finish(): Uint8Array;
}
export declare class BufferWriter extends Writer {
    finish(): Buffer;
}
export declare const roots: Record<string, any>;
export declare const util: Record<string, any>;
export declare function configure(): void;
export default { Reader, BufferReader, Writer, BufferWriter, LongBits, roots, util, configure };
