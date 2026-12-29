export function encodeWAMessage(message: any): Promise<Uint8Array<any>>;
export function generateCallId(): string;
export function generateCallStanzaId(): string;
export function extractNodeInfo(node: any): {
    tag: any;
    peerJid: any;
    callId: any;
    peerPlatform: any;
    peerAppVersion: any;
    epochId: any;
    timestamp: any;
    innerNode: any;
} | null;
export function extractRelayEndpoints(node: any): {
    ip: any;
    port: number;
    token: any;
    key: any;
    relayId: number;
    c2rRtt: number | undefined;
}[];
export function decryptCallKey(deps: any, node: any, peerJid: any, logger: any): Promise<any>;
export function buildCallParticipantNodes(deps: any, devices: any, callKey: any): Promise<{
    nodes: any;
    shouldIncludeDeviceIdentity: boolean;
}>;
export function buildOfferStanza(deps: any, stores: any, callId: any, callKey: any, peerJid: any, isVideo: any, logger: any): Promise<{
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
        };
        content: ({
            tag: string;
            attrs: {
                enc: string;
                rate: string;
                dec?: undefined;
                screen_width?: undefined;
                screen_height?: undefined;
                device_orientation?: undefined;
                medium?: undefined;
                ver?: undefined;
                keygen?: undefined;
            };
            content: undefined;
        } | {
            tag: string;
            attrs: {
                enc: string;
                dec: string;
                screen_width: string;
                screen_height: string;
                device_orientation: string;
                rate?: undefined;
                medium?: undefined;
                ver?: undefined;
                keygen?: undefined;
            };
            content: undefined;
        } | {
            tag: string;
            attrs: {
                medium: string;
                enc?: undefined;
                rate?: undefined;
                dec?: undefined;
                screen_width?: undefined;
                screen_height?: undefined;
                device_orientation?: undefined;
                ver?: undefined;
                keygen?: undefined;
            };
            content: undefined;
        } | {
            tag: string;
            attrs: {
                ver: string;
                enc?: undefined;
                rate?: undefined;
                dec?: undefined;
                screen_width?: undefined;
                screen_height?: undefined;
                device_orientation?: undefined;
                medium?: undefined;
                keygen?: undefined;
            };
            content: Uint8Array<ArrayBuffer>;
        } | {
            tag: string;
            attrs: {
                enc?: undefined;
                rate?: undefined;
                dec?: undefined;
                screen_width?: undefined;
                screen_height?: undefined;
                device_orientation?: undefined;
                medium?: undefined;
                ver?: undefined;
                keygen?: undefined;
            };
            content: any;
        } | {
            tag: string;
            attrs: {
                keygen: string;
                enc?: undefined;
                rate?: undefined;
                dec?: undefined;
                screen_width?: undefined;
                screen_height?: undefined;
                device_orientation?: undefined;
                medium?: undefined;
                ver?: undefined;
            };
            content: undefined;
        })[];
    }[];
}>;
export function buildAcceptStanza(deps: any, callId: any, callKey: any, peerJid: any, callCreator: any, isVideo: any): Promise<{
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
        };
        content: ({
            tag: string;
            attrs: {
                enc: string;
                rate: string;
                medium?: undefined;
                v?: undefined;
                type?: undefined;
                count?: undefined;
                keygen?: undefined;
            };
            content?: undefined;
        } | {
            tag: string;
            attrs: {
                medium: string;
                enc?: undefined;
                rate?: undefined;
                v?: undefined;
                type?: undefined;
                count?: undefined;
                keygen?: undefined;
            };
            content?: undefined;
        } | {
            tag: string;
            attrs: {
                v: string;
                type: any;
                count: string;
                enc?: undefined;
                rate?: undefined;
                medium?: undefined;
                keygen?: undefined;
            };
            content: any;
        } | {
            tag: string;
            attrs: {
                keygen: string;
                enc?: undefined;
                rate?: undefined;
                medium?: undefined;
                v?: undefined;
                type?: undefined;
                count?: undefined;
            };
            content?: undefined;
        })[];
    }[];
}>;
export function buildTerminateStanza(peerJid: any, callId: any, callCreator: any, audioDurationMs: any, reason: any): {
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
        };
        content: undefined;
    }[];
};
export function buildRelaylatencyForwardStanza(peerJid: any, callId: any, callCreator: any, teNodes: any, destinationJids: any): {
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
        };
        content: any[];
    }[];
};
export function buildRejectStanza(peerJid: any, callId: any, callCreator: any): {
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
        };
    }[];
};
export function buildPreacceptStanza(peerJid: any, callId: any, callCreator: any): {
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
        };
        content: ({
            tag: string;
            attrs: {
                enc: string;
                rate: string;
                keygen?: undefined;
                ver?: undefined;
            };
            content?: undefined;
        } | {
            tag: string;
            attrs: {
                keygen: string;
                enc?: undefined;
                rate?: undefined;
                ver?: undefined;
            };
            content?: undefined;
        } | {
            tag: string;
            attrs: {
                ver: string;
                enc?: undefined;
                rate?: undefined;
                keygen?: undefined;
            };
            content: Uint8Array<ArrayBuffer>;
        })[];
    }[];
};
export function buildRelayLatencyStanza(peerJid: any, callId: any, callCreator: any, relays: any, destinationJids: any, meId: any): {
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
        };
        content: {
            tag: string;
            attrs: {
                latency: string;
                relay_name: any;
            };
            content: any;
        }[];
    }[];
};
export function buildTransportStanza(peerJid: any, callId: any, callCreator: any, meId: any, messageType?: string, p2pCandRound?: string): {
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
            'transport-message-type': string;
            'p2p-cand-round': string;
        };
        content: {
            tag: string;
            attrs: {
                medium: string;
                protocol: string;
            };
            content: undefined;
        }[];
    }[];
};
export function buildMuteV2Stanza(peerDeviceJid: any, callId: any, callCreator: any, muteState: any, meId: any): {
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
            'mute-state': string;
        };
    }[];
};
export function parseMuteV2(inner: any): {
    muted: boolean | null;
    isRequest: boolean;
};
export function buildRaiseHandStanza(peerDeviceJid: any, callId: any, callCreator: any, raised: any, broadcast?: boolean): {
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
            action: string;
        };
        content: {
            tag: string;
            attrs: {
                "raise-hand-state": string;
            };
        }[];
    }[];
};
export function parseRaiseHandState(node: any): boolean | null;
export function buildAcceptReceiptStanza(peerDeviceJid: any, acceptMsgId: any, callId: any, callCreator: any, ourJid: any): {
    tag: "receipt";
    attrs: any;
    content: any;
};
export function buildVideoStateStanza(peerJid: any, callId: any, callCreator: any, state: any, { dec, deviceOrientation }?: {}): {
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
            state: string;
        };
    }[];
};
export function needsDecryption(tag: any): boolean;
export namespace VideoState {
    let Disabled: number;
    let Enabled: number;
    let UpgradeRequest: number;
    let UpgradeAccept: number;
    let UpgradeReject: number;
    let Stopped: number;
    let UpgradeCancel: number;
    let UpgradeRequestV2: number;
}
export const VideoDecRequest: "H264";
export const VideoDecAccept: "H264,AV1";
export const ENCRYPTED_TAGS: string[];
//# sourceMappingURL=signaling.d.ts.map