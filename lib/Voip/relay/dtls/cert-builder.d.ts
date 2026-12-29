export function generateSelfSignedCert(commonName?: string): {
    certDer: Buffer<ArrayBuffer>;
    privateKey: import("crypto").KeyObject;
    publicKeyPoint: any;
};
//# sourceMappingURL=cert-builder.d.ts.map