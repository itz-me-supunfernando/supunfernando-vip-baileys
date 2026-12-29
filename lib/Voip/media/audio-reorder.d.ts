export class AudioReorderBuffer {
    constructor({ window, maxConcealRun, resyncDistance }?: {
        window?: number | undefined;
        maxConcealRun?: number | undefined;
        resyncDistance?: number | undefined;
    });
    stats: {
        duplicates: number;
        late: number;
        concealed: number;
        resyncs: number;
        delivered: number;
    };
    reset(): void;
    push(seq: any, payload: any): any[];
    flush(): any[];
    #private;
}
//# sourceMappingURL=audio-reorder.d.ts.map