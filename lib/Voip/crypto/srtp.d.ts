export class SrtpContext {
    constructor(keying: any, authTagLen: any);
    sessionKey: Uint8Array<any>;
    sessionSalt: Uint8Array<any>;
    authKey: Uint8Array<any>;
    roc: number;
    lastSeq: number;
    initialized: boolean;
    highestIndex: bigint;
    replayMask: bigint;
    authTagLen: any;
    ivBuffer: Uint8Array<ArrayBuffer>;
    ssrcBuffer: Uint8Array<ArrayBuffer>;
    indexBuffer: Uint8Array<ArrayBuffer>;
    rocBuffer: Uint8Array<ArrayBuffer>;
    setAuthKeying(keying: any): void;
    protect(packet: any): Uint8Array<any>;
    unprotect(data: any): RtpPacket;
    updateRoc(seq: any): void;
    estimateRoc(seq: any): number;
    isReplayed(index: any): boolean;
    advanceReplay(index: any, estimatedRoc: any, seq: any): void;
    packetIndex(seq: any): bigint;
    generateIv(ssrc: any, index: any): Uint8Array<ArrayBuffer>;
    computeAuthTag(data: any, roc: any, tagLen?: any): Uint8Array<any>;
}
export class SrtpSession {
    constructor(sendKey: any, recvKey: any, sendAuthLen: any, recvAuthLen: any);
    sendCtx: SrtpContext;
    recvCtx: SrtpContext;
    protect(packet: any): Uint8Array<any>;
    unprotect(data: any): RtpPacket;
    setSendAuthKeying(keying: any): void;
}
export class SrtpError extends Error {
    constructor(type: any, message: any);
    type: any;
}
import { RtpPacket } from '../media/rtp.js';
//# sourceMappingURL=srtp.d.ts.map