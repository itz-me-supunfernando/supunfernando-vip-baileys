export function auHasIDR(au: any): boolean;
export function packageH264NALU(nalu: any): any[];
export function splitAnnexB(data: any): any[];
export function buildAccessUnitPayload(au: any): Uint8Array<ArrayBuffer> | null;
export const DROP_NAL_TYPES: Set<number>;
export class H264Depacketizer {
    fuBuf: Uint8Array<ArrayBuffer>;
    fuActive: boolean;
    overflow: boolean;
    depacketize(payload: any): any[];
}
export class H264AccessUnitAssembler {
    depacketizer: H264Depacketizer;
    accessUnit: Uint8Array<ArrayBuffer>;
    expectedSeq: number;
    hasSequence: boolean;
    keyframeNeeded: boolean;
    reset(): void;
    push(sequence: any, marker: any, payload: any): (boolean | null)[] | (boolean | Uint8Array<ArrayBuffer>)[];
}
//# sourceMappingURL=h264.d.ts.map