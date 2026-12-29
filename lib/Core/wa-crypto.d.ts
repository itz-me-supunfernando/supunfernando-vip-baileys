export declare function md5(buffer: Uint8Array): Buffer;
export declare function hkdf(buffer: Uint8Array, expandedLength: number, info?: { salt?: Uint8Array; info?: string }): Buffer;
export declare function expandAppStateKeys(keyData: Uint8Array): {
    indexKey: Buffer;
    valueEncryptionKey: Buffer;
    valueMacKey: Buffer;
    snapshotMacKey: Buffer;
    patchMacKey: Buffer;
};
export declare class LTHashAntiTampering {
    salt: string;
    constructor(salt?: string);
    subtractThenAdd(base: Uint8Array, subtract: Uint8Array[], add: Uint8Array[]): Buffer;
}
