export class WaManualRelay extends EventEmitter<[never]> {
    constructor(options?: {});
    logger: any;
    connections: Map<any, any>;
    relayMap: Map<any, any>;
    audioSsrc: number;
    videoSsrc: number;
    subscriptionSsrc: number;
    streamSsrcs: null;
    rxStun: {
        bindReq: number;
        bindAnswered: number;
        allocOk: number;
        allocErr: number;
        pong: number;
        other: number;
    };
    configuring: boolean;
    globalBuffer: any[];
    globalBufferedBytes: number;
    stats: {
        sent: number;
        received: number;
        connected: number;
    };
    setSsrc(ssrc: any): void;
    setStreamSsrcs(streamSsrcs: any): void;
    getRxStunStats(): {
        bindReq: number;
        bindAnswered: number;
        allocOk: number;
        allocErr: number;
        pong: number;
        other: number;
    };
    setVideoSsrc(ssrc: any): void;
    setSubscriptionSsrc(ssrc: any): void;
    makeConnectionId(ip: any, port: any, authTokenId: any): string;
    configureRelays(relays: any): Promise<void>;
    getOrCreateConnection(relayInfo: any): any;
    ensureConnection: (relayInfo: any) => Promise<any>;
    performIceBinding(socket: any, relayInfo: any, conn: any): Promise<any>;
    startIceConsentRefresh(socket: any, relayInfo: any, conn: any): void;
    connect: (conn: any) => Promise<any>;
    resendSubscriptions(): void;
    handleRelayStun(conn: any, relayInfo: any, payload: any): void;
    sendStunAllocateOnOpen(conn: any, relayInfo: any): void;
    sendToChannel(conn: any, data: any): void;
    closePeerObjects(conn: any): void;
    startKeepalive(conn: any): void;
    flushBufferedPackets(conn: any): void;
    bufferPacket(conn: any, packet: any): boolean;
    sendToRelay(ip: any, port: any, data: any): void;
    broadcast(data: any): boolean;
    hasConnection(): boolean;
    getSendBacklog(): any;
    getVideoFlushCount(): number;
    getConnectedCount(): number;
    cleanup(): void;
}
import { EventEmitter } from 'node:events';
//# sourceMappingURL=WaManualRelay.d.ts.map