export function generateEcdheKeypair(): {
    publicKeyPoint: NonSharedBuffer;
    computeSharedSecret: (peerPublicKeyPoint: any) => NonSharedBuffer;
};
export function buildEcdheSignedParams(clientRandom: any, serverRandom: any, publicKeyPoint: any): Buffer<ArrayBuffer>;
export function signEcdheParams(privateKey: any, signedParams: any): NonSharedBuffer;
export function verifyEcdheParams(peerPublicKey: any, signedParams: any, signature: any): boolean;
export const NAMED_CURVE_SECP256R1: 23;
//# sourceMappingURL=ecdhe.d.ts.map