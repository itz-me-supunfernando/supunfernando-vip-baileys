export function makeVoipClient(socket: any, options?: {}): VoipClient;
export * from "./types.js";
export default Voip;
import { VoipClient } from './voipClient.js';
export class Voip {
    constructor(conn: any, opts?: {});
    get calls(): any[];
    get maxConcurrentCalls(): any;
    call(jid: any, media: any, resolution: any, options?: {}): Promise<VoipCall>;
    accept(callId: any, media: any, resolution: any, options?: {}): Promise<VoipCall>;
    reject(callId: any, reason: any): Promise<any>;
    get incoming(): any;
    onIncoming(listener: any): () => any;
    callMany(targets: any, media: any, resolution: any, options?: {}): Promise<({
        jid: any;
        call: VoipCall;
        error?: undefined;
    } | {
        jid: any;
        error: any;
        call?: undefined;
    })[]>;
    listen(): Promise<this>;
    get coordinator(): any;
    on(event: any, listener: any): this;
    off(event: any, listener: any): this;
    acceptCall(callId: any): Promise<any>;
    rejectCall(callId: any, reason: any): Promise<any>;
    hangup(callId: any): Promise<any>;
    setMuted(callId: any, muted?: boolean): any;
    setHandRaised(callId: any, raised?: boolean): Promise<any>;
    setVideoEnabled(callId: any, enabled?: boolean): Promise<any>;
    setScreenShare(callId: any, sharing?: boolean): Promise<any>;
    sendReaction(callId: any, emoji: any): any;
    loadAudio(callId: any, source: any): Promise<any>;
    loadVideo(callId: any, source: any): Promise<any>;
    startRecording(callId: any, options?: any): any;
    stopRecording(callId: any): Promise<any>;
    stopAndSendRecording(callId: any, options?: any): Promise<any>;
    listRecordings(dir?: string, limit?: number): any[];
    createController(options?: any): any;
    getActiveCalls(): VoipCall[];
    end(force?: boolean): Promise<void>;
    #private;
}
export class VoipCall extends EventEmitter<[never]> {
    constructor(items: any, onRelease: any, opts?: {});
    _itemTimer: null;
    _attach(activeCall: any): Promise<void>;
    get callId(): any;
    get target(): any;
    mute(value?: boolean): any;
    raiseHand(value?: boolean): any;
    shareScreen(value?: boolean): any;
    react(emoji: any): any;
    upgradeToVideo(): Promise<void>;
    get isVideoDowngraded(): boolean;
    _onPeerVideo(change: any): Promise<void>;
    _advance(): Promise<void>;
    _cleanupItem(item: any): void;
    _finish(reason: any): void;
    hangup(): Promise<void>;
    silent(value: any): Promise<boolean>;
    get isSilenced(): boolean;
    record(options?: any): any;
    stopRecording(): Promise<any>;
    stopAndSendRecording(options?: any): Promise<any>;
    get isRecording(): boolean;
    end(): Promise<void>;
    #private;
}
import { ActiveCall } from './voipClient.js';
import { WaVoipCoordinator } from './WaVoipCoordinator.js';
export const RESOLUTION_PRESETS: {
    '240p': {
        width: number;
        height: number;
        frameRate: number;
    };
    '360p': {
        width: number;
        height: number;
        frameRate: number;
    };
    '480p': {
        width: number;
        height: number;
        frameRate: number;
    };
    '720p': {
        width: number;
        height: number;
        frameRate: number;
    };
    '1080p': {
        width: number;
        height: number;
        frameRate: number;
    };
};
import { EventEmitter } from 'node:events';
export { VoipClient, ActiveCall, WaVoipCoordinator };
export const CallRecorder: any;
export const VoipController: any;
export function createVoipController(voip: Voip, options?: any): any;
export function float32ToPcm16(samples: any): Buffer;
export function startRecording(call: any, options?: any): any;
export function stopRecording(callId: any): Promise<any>;
export function stopAndSendRecording(callId: any, options?: any): Promise<any>;
export function isRecording(callId: any): boolean;
export function getRecording(callId: any): any;
export function getActiveRecordingIds(): string[];
export function listRecordings(dir?: string, limit?: number): any[];
//# sourceMappingURL=index.d.ts.map