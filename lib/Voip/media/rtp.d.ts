export function videoRtpDurationSamples(durationMs: any): number;
export class RtpHeader {
    static decode(buf: any): RtpHeader;
    constructor(payloadType: any, sequenceNumber: any, timestamp: any, ssrc: any);
    version: number;
    padding: boolean;
    extension: boolean;
    marker: boolean;
    payloadType: any;
    sequenceNumber: any;
    timestamp: any;
    ssrc: any;
    csrc: any[];
    extensionProfile: number;
    extensionData: Readonly<Uint8Array<ArrayBuffer>>;
    get csrcCount(): number;
    size(): number;
    encode(buf: any): number;
}
export class RtpPacket {
    static decode(buf: any): RtpPacket;
    constructor(header: any, payload: any);
    header: any;
    payload: any;
    size(): any;
    encode(): Uint8Array<any>;
}
export namespace VideoMediaFrameInfo {
    let IDR: number;
    let Delta: number;
}
export class VideoRtpStream {
    constructor(ssrc: any, tsStride: any);
    ssrc: any;
    sequenceNumber: number;
    timestamp: number;
    tsStride: any;
    transportSequence: number;
    frameNumber: number;
    firstPacket: boolean;
    setTimestampStride(tsStride: any): boolean;
    nextPacket(lastInAccessUnit: any, mediaFrameInfo: any): RtpHeader;
}
export class RtpSession {
    static whatsappOpus(ssrc: any): RtpSession;
    constructor(ssrc: any, payloadType: any, sampleRate: any, samplesPerPacket: any);
    ssrc: any;
    payloadType: any;
    sequenceNumber: number;
    sampleRate: any;
    timestamp: number;
    samplesPerPacket: any;
    createPacket(payload: any, marker?: boolean): RtpPacket;
    createPacketWithDuration(payload: any, durationSamples: any, marker?: boolean): RtpPacket;
}
//# sourceMappingURL=rtp.d.ts.map