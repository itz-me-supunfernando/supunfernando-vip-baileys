export const WA_APP_DATA_PAYLOAD_TYPE: 119;
export class WaAppDataStream {
    constructor(options: any);
    ssrc: any;
    logger: any;
    sendPacket: any;
    retransmissionIntervalMs: any;
    clearIntervalMs: any;
    sequenceNumber: number;
    timestamp: number;
    outgoing: null;
    retransmitTimer: null;
    seenTransactions: Set<any>;
    nextTransactionId: bigint;
    learnedPayloadType: any;
    configuredPayloadType: any;
    sframeRequired: boolean;
    sframeProtect: null;
    txReactionCount: number;
    txReactionErrorCount: number;
    rxReactionCount: number;
    get payloadType(): any;
    get peerPayloadType(): any;
    observeInboundPayloadType(payloadType: any): void;
    setSframe(required: any, protect: any): void;
    sendReaction(reaction: any): any;
    receive(payload: any, ssrc: any): any[];
    close(): void;
    rememberTransaction(key: any): void;
    armRetransmission(): void;
    onRetransmissionTick(): void;
    clearOutgoing(): void;
    transmit(): any;
}
//# sourceMappingURL=WaAppDataStream.d.ts.map