export function encodeHandshakeMessage({ msgType, messageSeq, body, maxFragmentSize }: {
    msgType: any;
    messageSeq: any;
    body: any;
    maxFragmentSize?: number | undefined;
}): Buffer<ArrayBuffer>[];
export function decodeHandshakeFragment(buf: any): {
    msgType: any;
    length: number;
    messageSeq: any;
    fragmentOffset: number;
    fragmentLength: number;
    body: any;
    consumed: number;
};
export function logicalHandshakeBytes({ msgType, messageSeq, body }: {
    msgType: any;
    messageSeq: any;
    body: any;
}): Buffer<ArrayBuffer>;
export const HandshakeType: Readonly<{
    HELLO_REQUEST: 0;
    CLIENT_HELLO: 1;
    SERVER_HELLO: 2;
    HELLO_VERIFY_REQUEST: 3;
    CERTIFICATE: 11;
    SERVER_KEY_EXCHANGE: 12;
    CERTIFICATE_REQUEST: 13;
    SERVER_HELLO_DONE: 14;
    CERTIFICATE_VERIFY: 15;
    CLIENT_KEY_EXCHANGE: 16;
    FINISHED: 20;
}>;
export class HandshakeReassembler {
    addFragment({ msgType, length, messageSeq, fragmentOffset, fragmentLength, body }: {
        msgType: any;
        length: any;
        messageSeq: any;
        fragmentOffset: any;
        fragmentLength: any;
        body: any;
    }): {
        msgType: any;
        messageSeq: any;
        body: Buffer<any>;
    } | null;
    #private;
}
//# sourceMappingURL=handshake-framing.d.ts.map