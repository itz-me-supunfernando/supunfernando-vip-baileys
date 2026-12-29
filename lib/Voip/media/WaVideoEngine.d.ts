export class WaVideoEngine {
    constructor(config?: {});
    logger: any;
    videoSender: null;
    proc: null;
    width: any;
    height: any;
    frameRate: any;
    frameDurationMs: number;
    running: boolean;
    pending: Uint8Array<ArrayBuffer>;
    accessUnitsSent: number;
    videoPath: null;
    waitingForKeyFrame: boolean;
    sourceKind: null;
    setVideoSender(sender: any): void;
    isRunning(): boolean;
    hasSource(): boolean;
    loadVideoFile(videoPath: any): Promise<void>;
    loadBlankSource(): Promise<void>;
    start(): void;
    _deliberateStop: boolean | undefined;
    _restartWindowStartedAt: number | undefined;
    _restartCount: any;
    onData(chunk: any): void;
    emitAccessUnit(au: any): void;
    stop({ keepSource }?: {
        keepSource?: boolean | undefined;
    }): void;
}
//# sourceMappingURL=WaVideoEngine.d.ts.map