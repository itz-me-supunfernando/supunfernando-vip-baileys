export class CallInfo {
    static newOutgoing(callId: any, peerJid: any, ourJid: any, mediaType: any): CallInfo;
    static newIncoming(callId: any, peerJid: any, callCreator: any, callerPn: any, mediaType: any): CallInfo;
    constructor(init: any);
    callId: any;
    peerJid: any;
    callCreator: any;
    direction: any;
    mediaType: any;
    stateData: any;
    createdAt: any;
    groupJid: any;
    isOffline: any;
    callerPn: any;
    encryptionKey: any;
    relayData: any;
    electedRelayIdx: any;
    raisedHands: Set<any>;
    peerScreenShare: null;
    get isInitiator(): boolean;
    get isActive(): boolean;
    get isRinging(): boolean;
    get isEnded(): boolean;
    get canAccept(): boolean;
    get isAcceptBlocked(): boolean;
    get canReject(): boolean;
    applyTransition(transition: any): void;
}
export class InvalidTransition extends Error {
    constructor(currentState: any, attempted: any);
    currentState: any;
    attempted: any;
}
//# sourceMappingURL=call-state.d.ts.map