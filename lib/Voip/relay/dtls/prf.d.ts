export function prf(secret: any, label: any, seed: any, length: any): Buffer<ArrayBuffer>;
export function deriveMasterSecret(preMasterSecret: any, clientRandom: any, serverRandom: any): Buffer<ArrayBuffer>;
export function deriveKeyBlock(masterSecret: any, clientRandom: any, serverRandom: any, { keyLen, fixedIvLen }: {
    keyLen: any;
    fixedIvLen: any;
}): {
    clientWriteKey: Buffer<ArrayBuffer>;
    serverWriteKey: Buffer<ArrayBuffer>;
    clientWriteIv: Buffer<ArrayBuffer>;
    serverWriteIv: Buffer<ArrayBuffer>;
};
export function deriveVerifyData(masterSecret: any, label: any, handshakeHash: any): Buffer<ArrayBuffer>;
//# sourceMappingURL=prf.d.ts.map