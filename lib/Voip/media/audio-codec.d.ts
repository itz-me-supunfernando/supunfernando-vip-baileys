export class AudioCodec {
    static create(opts?: {}): Promise<AudioCodec>;
    encoder: null;
    decoder: null;
    frameSize: number;
    decodeErrors: number;
    decodeSuccess: number;
    plcFrames: number;
    opts: {};
    init(opts: any): Promise<void>;
    encode(float32Audio: any): any;
    decode(codecFrame: any): any;
    silence(): Float32Array<ArrayBuffer>;
    getStats(): {
        success: number;
        errors: number;
        plc: number;
    };
    getFrameSize(): number;
    getFrameDurationMs(): number;
    getSampleRate(): number;
    reset(): Promise<void>;
    destroy(): void;
}
export function loadLibopus(): Promise<{
    version: any;
}>;
export function createEncoder(options?: {}): Promise<WasmOpusEncoder>;
export function createDecoder(options?: {}): Promise<WasmOpusDecoder>;
declare class WasmOpusEncoder {
    constructor(module: any, options: any);
    application: any;
    channels: any;
    frameSize: any;
    sampleRate: any;
    encode(pcm: any, options?: {}): any;
    encodeFloat(pcm: any, options?: {}): any;
    encodeFrames(frames: any, options?: {}): any;
    encodeFloatFrames(frames: any, options?: {}): any;
    encoderCtl(request: any, value: any): void;
    setBitrate(bitrate: any): void;
    getBitrate(): any;
    getLookahead(): any;
    getInDtx(): boolean;
    setComplexity(complexity: any): void;
    setDtx(enabled: any): void;
    setFec(enabled: any): void;
    setMaxBandwidth(bandwidth: any): void;
    setPacketLossPercent(percentage: any): void;
    setSignal(signal: any): void;
    setVbr(enabled: any): void;
    setVbrConstraint(enabled: any): void;
    free(): void;
    [Symbol.dispose](): void;
    #private;
}
declare class WasmOpusDecoder {
    constructor(module: any, options: any);
    channels: any;
    maxFrameSize: any;
    sampleRate: any;
    decode(packet: any, options?: {}): any;
    decodeFloat(packet: any, options?: {}): any;
    decodeFrames(packets: any, options?: {}): any;
    decodeFloatFrames(packets: any, options?: {}): any;
    decodePacketLoss(frameSize?: number): any;
    decodePacketLossFloat(frameSize?: number): any;
    decoderCtl(request: any, value: any): void;
    free(): void;
    [Symbol.dispose](): void;
    #private;
}
export {};
//# sourceMappingURL=audio-codec.d.ts.map