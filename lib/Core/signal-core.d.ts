export declare class SignalError extends Error {}
export declare class UntrustedIdentityKeyError extends SignalError {
    addr: string;
    identityKey: Buffer;
    constructor(addr: string, identityKey: Buffer);
}
export declare class SessionError extends SignalError {}
export declare class MessageCounterError extends SessionError {}
export declare class PreKeyError extends SessionError {}

export declare class ProtocolAddress {
    id: string;
    deviceId: number;
    constructor(id: string, deviceId: number);
    static from(encoded: string): ProtocolAddress;
    toString(): string;
    equals(other: ProtocolAddress): boolean;
}

export declare class SessionRecord {
    static deserialize(data: string | Record<string, any>): SessionRecord;
    serialize(): Record<string, any>;
    haveOpenSession(): boolean;
    getSession(key: Uint8Array): any;
    getOpenSession(): any;
    setSession(session: any): void;
    closeSession(session: any): void;
    removeOldSessions(): void;
}

export declare class SessionBuilder {
    constructor(storage: any, protocolAddress: ProtocolAddress);
    initOutgoing(device: any): Promise<void>;
    initIncoming(record: SessionRecord, message: any): Promise<number | undefined>;
}

export declare class SessionCipher {
    constructor(storage: any, protocolAddress: ProtocolAddress);
    hasOpenSession(): Promise<boolean>;
    closeOpenSession(): Promise<void>;
    encrypt(data: Uint8Array): Promise<{ type: number; body: Buffer; registrationId: number }>;
    decryptWhisperMessage(data: Uint8Array): Promise<Buffer>;
    decryptPreKeyWhisperMessage(data: Uint8Array): Promise<Buffer>;
}

export declare const PreKeyWhisperMessage: {
    encode(msg: any): Uint8Array;
    decode(buf: Uint8Array): any;
};
export declare const WhisperMessage: {
    encode(msg: any): Uint8Array;
    decode(buf: Uint8Array): any;
};

export declare const crypto: {
    encrypt(key: Uint8Array, data: Uint8Array, iv: Uint8Array): Buffer;
    decrypt(key: Uint8Array, data: Uint8Array, iv: Uint8Array): Buffer;
    calculateMAC(key: Uint8Array, data: Uint8Array): Buffer;
    verifyMAC(data: Uint8Array, key: Uint8Array, mac: Uint8Array, length: number): void;
    hash(data: Uint8Array): Buffer;
    deriveSecrets(input: Uint8Array, salt: Uint8Array, info: Uint8Array, chunks?: number): Buffer[];
};

export declare const curve: {
    generateKeyPair(): { privKey: Buffer; pubKey: Buffer };
    getPublicFromPrivateKey(privKey: Uint8Array): Buffer;
    calculateAgreement(pubKey: Uint8Array, privKey: Uint8Array): Buffer;
    calculateSignature(privKey: Uint8Array, message: Uint8Array): Buffer;
    verifySignature(pubKey: Uint8Array, message: Uint8Array, signature: Uint8Array, isInit?: boolean): boolean;
};

export declare const keyhelper: {
    generateIdentityKeyPair(): { privKey: Buffer; pubKey: Buffer };
    generateRegistrationId(): number;
    generateSignedPreKey(identityKeyPair: { privKey: Buffer; pubKey: Buffer }, signedKeyId: number): { keyId: number; keyPair: { privKey: Buffer; pubKey: Buffer }; signature: Buffer };
    generatePreKey(keyId: number): { keyId: number; keyPair: { privKey: Buffer; pubKey: Buffer } };
};
