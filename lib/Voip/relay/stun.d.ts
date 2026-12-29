export function buildSenderSubscriptions(ssrc: any): Uint8Array<ArrayBuffer>;
export function buildSSRCSubscriptionList(selfSsrcs: any, peerSsrcs: any, selfPid: any, peerPid: any): Uint8Array<ArrayBuffer>;
export function createWasmStreamDescriptors(streamSsrcs: any): Uint8Array<ArrayBuffer>;
export function buildAllocateForRelay(relayToken: any, streamDescriptors: any, hmacKey: any, relayIp: any, relayPort: any): Uint8Array<ArrayBuffer>;
export function buildBindingRequest(username: any, hmacKey: any, senderSubscriptions: any, includeIceControllingOrOptions?: boolean): Uint8Array<ArrayBuffer>;
export function buildBindingSuccessResponse(transactionId: any, mappedIp: any, mappedPort: any, hmacKey: any): Uint8Array<ArrayBuffer>;
export function buildBindingRequestWithSubs(username: any, hmacKey: any, senderSubscriptions: any, includeIceControlling: any, includeFingerprint: any): Uint8Array<ArrayBuffer>;
export function buildMinimalBindingWithSubs(senderSubscriptions: any, includeFingerprint?: boolean): Uint8Array<ArrayBuffer>;
export function buildMinimalAllocateWithSubs(senderSubscriptions: any, includeFingerprint?: boolean): Uint8Array<ArrayBuffer>;
export function buildAllocateRequest(username: any, hmacKey: any, lifetime?: number): Uint8Array<ArrayBuffer>;
export function buildRelayBindingSuccess(transactionId: any, hmacKey: any): Uint8Array<ArrayBuffer>;
export function buildWhatsAppPing(): Uint8Array<ArrayBuffer>;
export function isStunPacket(data: any): boolean;
export function isRtpPacket(data: any): boolean;
export function parseStunResponse(data: any): {
    rawType: number;
    method: string;
    stunClass: string;
    isSuccess: boolean;
    isError: boolean;
    transactionId: string;
    length: any;
    attributes: never[];
    errorCode?: undefined;
    errorReason?: undefined;
    stableRoutingConnId?: undefined;
} | {
    rawType: number;
    method: string;
    stunClass: string;
    isSuccess: boolean;
    isError: boolean;
    errorCode: any;
    errorReason: string | undefined;
    stableRoutingConnId: bigint | undefined;
    transactionId: string;
    length: any;
    attributes: {
        type: number;
        typeName: any;
        length: number;
        data: any;
    }[];
} | null;
export function formatStunResponse(info: any): string;
export function classifyPacket(data: any): string;
//# sourceMappingURL=stun.d.ts.map