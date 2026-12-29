export class WaVoipCoordinator {
    constructor(ctx: any, options?: {});
    manager: WaCallManager;
    deps: any;
    logger: any;
    unregisterHandlers: any[];
    startCall(options: any): Promise<string>;
    acceptCall(callId: any): Promise<void>;
    rejectCall(callId: any, reason: any): Promise<void>;
    endCall(callId: any, reason: any): Promise<void>;
    loadAudio(callId: any, audioPath: any): Promise<void>;
    loadVideo(callId: any, videoPath: any): Promise<void>;
    enableVideoMidCall(callId: any): Promise<void>;
    disableVideoMidCall(callId: any, options: any): Promise<void>;
    startVideoMidCall(callId: any): Promise<void>;
    stopVideoMidCall(callId: any, options: any): Promise<void>;
    swapVideoSource(callId: any, videoPath: any): Promise<void>;
    setMute(callId: any, muted: any): void;
    setHandRaised(callId: any, raised: any): Promise<void>;
    setScreenShare(callId: any, sharing: any): Promise<void>;
    sendReaction(callId: any, reaction: any): any;
    setExternalAudioMode(callId: any, enabled: any): void;
    feedLiveAudio(callId: any, data: any): any;
    getLiveBufferMs(callId: any): any;
    getFeedWatermarksMs(): {
        pauseMs: number;
        resumeMs: number;
    };
    getCall(callId: any): any;
    getCalls(): any[];
    on(event: any, listener: any): this;
    off(event: any, listener: any): this;
    once(event: any, listener: any): this;
    dispose(): void;
    registerIncomingHandlers(ctx: any): void;
    wireClientEvents(ctx: any): void;
}
import { WaCallManager } from './call/WaCallManager.js';
//# sourceMappingURL=WaVoipCoordinator.d.ts.map