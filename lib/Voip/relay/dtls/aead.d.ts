export function encryptRecord({ writeKey, salt, epoch, sequenceNumber, type, plaintext }: {
    writeKey: any;
    salt: any;
    epoch: any;
    sequenceNumber: any;
    type: any;
    plaintext: any;
}): Buffer<ArrayBuffer>;
export function decryptRecord({ readKey, salt, epoch, sequenceNumber, type, fragment }: {
    readKey: any;
    salt: any;
    epoch: any;
    sequenceNumber: any;
    type: any;
    fragment: any;
}): Buffer<ArrayBuffer>;
export namespace aes128GcmParams {
    export let keyLen: number;
    export { GCM_SALT_LEN as fixedIvLen };
}
declare const GCM_SALT_LEN: 4;
export {};
//# sourceMappingURL=aead.d.ts.map