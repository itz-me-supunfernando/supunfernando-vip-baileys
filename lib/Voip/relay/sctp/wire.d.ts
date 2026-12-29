export function buildPacket({ sourcePort, destinationPort, verificationTag, chunks }: {
    sourcePort: any;
    destinationPort: any;
    verificationTag: any;
    chunks: any;
}): Buffer<ArrayBuffer>;
export function parsePacketHeader(datagram: any): {
    sourcePort: any;
    destinationPort: any;
    verificationTag: number;
    chunksStart: number;
};
export function splitChunks(datagram: any, chunksStart: any): {
    type: any;
    flags: any;
    value: any;
}[];
export function encodeChunk(type: any, flags: any, value: any): Buffer<ArrayBuffer>;
export function buildInit({ initiateTag, advertisedReceiverWindow, outboundStreams, inboundStreams, initialTsn }: {
    initiateTag: any;
    advertisedReceiverWindow: any;
    outboundStreams: any;
    inboundStreams: any;
    initialTsn: any;
}): Buffer<ArrayBuffer>;
export function parseInitOrInitAck(chunkValue: any): {
    initiateTag: number;
    advertisedReceiverWindow: number;
    outboundStreams: any;
    inboundStreams: any;
    initialTsn: number;
    stateCookie: any;
};
export function buildInitAck({ initiateTag, advertisedReceiverWindow, outboundStreams, inboundStreams, initialTsn, stateCookie }: {
    initiateTag: any;
    advertisedReceiverWindow: any;
    outboundStreams: any;
    inboundStreams: any;
    initialTsn: any;
    stateCookie: any;
}): Buffer<ArrayBuffer>;
export function buildCookieEcho(stateCookie: any): Buffer<ArrayBuffer>;
export function buildCookieAck(): Buffer<ArrayBuffer>;
export function buildData({ tsn, streamId, streamSeq, ppid, payload, unordered, beginning, ending }: {
    tsn: any;
    streamId: any;
    streamSeq: any;
    ppid: any;
    payload: any;
    unordered?: boolean | undefined;
    beginning?: boolean | undefined;
    ending?: boolean | undefined;
}): Buffer<ArrayBuffer>;
export function parseData(chunkFlags: any, chunkValue: any): {
    unordered: boolean;
    beginning: boolean;
    ending: boolean;
    tsn: number;
    streamId: any;
    streamSeq: any;
    ppid: number;
    payload: any;
};
export function buildSack({ cumulativeTsnAck, advertisedReceiverWindow, gapAckBlocks }: {
    cumulativeTsnAck: any;
    advertisedReceiverWindow: any;
    gapAckBlocks?: never[] | undefined;
}): Buffer<ArrayBuffer>;
export function parseSack(chunkValue: any): {
    cumulativeTsnAck: number;
    advertisedReceiverWindow: number;
    gapAckBlocks: {
        start: any;
        end: any;
    }[];
};
export function buildHeartbeat(heartbeatInfo: any): Buffer<ArrayBuffer>;
export function buildHeartbeatAck(heartbeatParamValue: any): Buffer<ArrayBuffer>;
export function parseHeartbeatInfo(chunkValue: any): any;
export function buildAbort(reasonText?: string): Buffer<ArrayBuffer>;
export const ChunkType: Readonly<{
    DATA: 0;
    INIT: 1;
    INIT_ACK: 2;
    SACK: 3;
    HEARTBEAT: 4;
    HEARTBEAT_ACK: 5;
    ABORT: 6;
    SHUTDOWN: 7;
    SHUTDOWN_ACK: 8;
    ERROR: 9;
    COOKIE_ECHO: 10;
    COOKIE_ACK: 11;
    SHUTDOWN_COMPLETE: 14;
}>;
//# sourceMappingURL=wire.d.ts.map