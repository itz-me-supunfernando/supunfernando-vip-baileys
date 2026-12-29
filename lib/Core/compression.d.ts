export declare const inflateSync: (data: Uint8Array) => Uint8Array;
export declare const deflateSync: (data: Uint8Array, opts?: { level?: number }) => Uint8Array;
export declare const gzipSync: (data: Uint8Array, opts?: { level?: number }) => Uint8Array;
export declare const gunzipSync: (data: Uint8Array) => Uint8Array;
export declare const inflateRaw: (data: Uint8Array) => Uint8Array;
export declare const deflateRaw: (data: Uint8Array, opts?: { level?: number }) => Uint8Array;
export declare function zipSync(files: Record<string, Uint8Array | [Uint8Array, { level?: number }]>): Uint8Array;
export declare function zip(files: Record<string, Uint8Array | [Uint8Array, { level?: number }]>, cb?: (err: Error | null, data?: Uint8Array) => void): Uint8Array | void;
