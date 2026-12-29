export function parseRelayFromAck(ackNode: any): {
    relays: any[];
    participantJids: any[];
    uuid: string;
    selfPid?: undefined;
    peerPid?: undefined;
    hbhKey?: undefined;
} | {
    relays: {
        ip: string;
        port: number;
        token: any;
        authToken: any;
        rawAuthToken: any;
        rawToken: any;
        key: string;
        relayId: number;
        protocol: number;
        c2rRtt: number | undefined;
        relayName: any;
        addressBytes: Uint8Array<any>;
        authTokenId: any;
        isFna: boolean;
    }[];
    participantJids: any[];
    uuid: string;
    selfPid: number | undefined;
    peerPid: number | undefined;
    hbhKey: any;
};
//# sourceMappingURL=relay-ack.d.ts.map