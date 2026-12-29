export function encodeEpochSeq(epoch: any, sequenceNumber: any): Buffer<ArrayBuffer>;
export function decodeEpochSeq(buf: any): {
    epoch: any;
    sequenceNumber: bigint;
};
export function encodeRecord({ type, epoch, sequenceNumber, fragment }: {
    type: any;
    epoch: any;
    sequenceNumber: any;
    fragment: any;
}): Buffer<ArrayBuffer>;
export function decodeRecords(datagram: any): {
    type: any;
    epoch: any;
    sequenceNumber: bigint;
    fragment: any;
}[];
export const ContentType: Readonly<{
    CHANGE_CIPHER_SPEC: 20;
    ALERT: 21;
    HANDSHAKE: 22;
    APPLICATION_DATA: 23;
}>;
export const DTLS_1_2_VERSION: Buffer<ArrayBuffer>;
//# sourceMappingURL=record.d.ts.map