export function buildClientHello({ clientRandom, sessionId, cookie }: {
    clientRandom: any;
    sessionId?: Buffer<ArrayBuffer> | undefined;
    cookie?: Buffer<ArrayBuffer> | undefined;
}): Buffer<ArrayBuffer>;
export function parseHelloVerifyRequest(body: any): {
    cookie: any;
};
export function parseServerHello(body: any): {
    serverRandom: any;
    cipherSuite: any;
    compressionMethod: any;
};
export function parseCertificate(body: any): {
    certificates: any[];
};
export function buildCertificate(certDer: any): Buffer<ArrayBuffer>;
export function parseClientHello(body: any): {
    clientRandom: any;
    sessionId: any;
    cookie: any;
    cipherSuites: any[];
    compressionMethods: any[];
};
export function buildHelloVerifyRequest({ cookie }: {
    cookie: any;
}): Buffer<ArrayBuffer>;
export function buildServerHello({ serverRandom, sessionId, cipherSuite, compressionMethod }: {
    serverRandom: any;
    sessionId?: Buffer<ArrayBuffer> | undefined;
    cipherSuite: any;
    compressionMethod?: number | undefined;
}): Buffer<ArrayBuffer>;
export function buildServerHelloDone(): Buffer<ArrayBuffer>;
export function parseServerKeyExchange(body: any): {
    curveType: any;
    namedCurve: any;
    publicKeyPoint: any;
    signatureScheme: any;
    signature: any;
};
export function buildServerKeyExchange({ publicKeyPoint, signature }: {
    publicKeyPoint: any;
    signature: any;
}): Buffer<ArrayBuffer>;
export function buildClientKeyExchange(publicKeyPoint: any): Buffer<ArrayBuffer>;
export function parseClientKeyExchange(body: any): {
    publicKeyPoint: any;
};
export function buildFinished(verifyData: any): any;
export function parseFinished(body: any): {
    verifyData: any;
};
export function buildCertificateVerify({ signatureScheme, signature }: {
    signatureScheme: any;
    signature: any;
}): Buffer<ArrayBuffer>;
export const CIPHER_SUITE_ECDHE_ECDSA_AES_128_GCM_SHA256: 49195;
export const COMPRESSION_METHOD_NULL: 0;
export const SIGNATURE_SCHEME_ECDSA_SECP256R1_SHA256: 1027;
export const EXTENSION_SUPPORTED_GROUPS: 10;
export const EXTENSION_SIGNATURE_ALGORITHMS: 13;
export const NAMED_CURVE_SECP256R1: 23;
//# sourceMappingURL=handshake-messages.d.ts.map