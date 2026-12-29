export function parseScreenShareNode(node: any): {
    state: number | null;
    requestState: number | null;
    version: number | null;
    screenWidth: number | null;
    screenHeight: number | null;
    deviceOrientation: number | null;
} | null;
export function buildScreenShareStanza(peerDeviceJid: any, callId: any, callCreator: any, screenShareState: any): {
    tag: string;
    attrs: {
        to: any;
        id: string;
    };
    content: {
        tag: string;
        attrs: {
            'call-id': any;
            'call-creator': any;
            screenshare_state: string;
            version: string;
        };
    }[];
};
export const WA_SCREEN_SHARE_STATE: Readonly<{
    NotSupported: 0;
    Started: 1;
    Stopped: 2;
    Failed: 3;
}>;
export const WA_SCREEN_SHARE_VERSION: Readonly<{
    Invalid: -1;
    Legacy: 0;
    V1: 1;
    V2: 2;
    V3: 3;
    V4: 4;
}>;
export const WA_SCREEN_SHARE_SEND_VERSION: 2;
//# sourceMappingURL=screen-share.d.ts.map