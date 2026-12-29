export class ActiveCall extends EventEmitter<[never]> {
    constructor(coordinator: any, callId: any, durationMs: any);
    callId: any;
    _onState(call: any): void;
    _onEnded(call: any): void;
    _onError(err: any): void;
    setMute: (muted: any) => any;
    raiseHand: (raised?: boolean) => any;
    shareScreen: (sharing?: boolean) => any;
    react: (emoji: any) => any;
    upgradeToVideo: () => any;
    end: () => Promise<void>;
    waitForEnd: () => Promise<any>;
    get connected(): boolean;
    get ended(): boolean;
    _forceEnd: (reason: any) => void;
    #private;
}
export class VoipClient {
    constructor(config: any);
    connectWithSocket: (socket: any) => Promise<void | null>;
    attach: (socket: any) => Promise<void | null>;
    acceptCall: (callId: any, opts: any) => Promise<ActiveCall>;
    resetCallState: () => void;
    get coordinator(): null;
    get activeCalls(): any[];
    connect: () => Promise<void> | null;
    call: (phoneNumber: any, opts?: {}) => Promise<ActiveCall>;
    answer: (callId: any, opts?: {}) => Promise<ActiveCall>;
    disconnect: () => void;
    #private;
}
import { EventEmitter } from 'node:events';
//# sourceMappingURL=voipClient.d.ts.map