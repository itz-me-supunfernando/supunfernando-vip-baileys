/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function makeSocket(config: any): {
    type: string;
    ws: WebSocketClient;
    ev: {
        process(handler: any): () => void;
        emit(event: any, evData: any): any;
        isBuffering(): boolean;
        buffer: () => void;
        flush: () => boolean;
        createBufferedFunction(work: any): (...args: any[]) => Promise<any>;
        on: (...args: any[]) => any;
        off: (...args: any[]) => any;
        removeAllListeners: (...args: any[]) => any;
        destroy(): void;
    };
    authState: {
        creds: any;
        keys: {
            get: (type: any, ids: any) => Promise<any>;
            set: (data: any) => Promise<void>;
            isInTransaction: () => boolean;
            transaction: (work: any, key: any) => Promise<any>;
        };
    };
    signalRepository: any;
    readonly user: any;
    generateMessageTag: () => string;
    query: (node: any, timeoutMs: any) => Promise<any>;
    waitForMessage: (msgId: any, timeoutMs?: any) => Promise<any>;
    waitForSocketOpen: () => Promise<void>;
    waitForConnection: (timeoutMs?: number) => Promise<void>;
    onConnected: (callback: (update: any) => void) => () => void;
    readonly connectionState: 'connecting' | 'open' | 'close';
    readonly isConnected: boolean;
    getConnectionHealth: () => {
        state: 'connecting' | 'open' | 'close';
        connectedAt: Date | undefined;
        uptimeMs: number;
        lastReceivedAt: Date | undefined;
        lastKeepAliveSent: Date | undefined;
        lastKeepAliveResponse: Date | undefined;
        keepAliveFailures: number;
        lastDisconnect: { at: Date; error: any } | undefined;
        reconnectable: boolean;
    };
    ping: (timeoutMs?: number) => Promise<boolean>;
    sendRawMessage: (data: any) => Promise<void>;
    sendNode: (frame: any) => Promise<void>;
    logout: (msg: any) => Promise<void>;
    end: (error: any) => Promise<void>;
    registerSocketEndHandler: (handler: any) => void;
    onUnexpectedError: (err: any, msg: any) => void;
    uploadPreKeys: (count?: number) => Promise<void>;
    uploadPreKeysToServerIfRequired: () => Promise<void>;
    digestKeyBundle: () => Promise<void>;
    rotateSignedPreKey: () => Promise<void>;
    requestPairingCode: (phoneNumber: any, customPairingCode?: any) => Promise<any>;
    cancelPairingCode: () => boolean;
    resolveJid: (value: string | number) => string;
    setJidAlias: (alias: string, value: string | number) => string;
    removeJidAlias: (alias: string) => boolean;
    getJidAliases: () => Record<string, string>;
    getLinkedDevices: () => Promise<any[]>;
    updateServerTimeOffset: ({ attrs }: {
        attrs: any;
    }) => void;
    sendUnifiedSession: () => Promise<void>;
    wamBuffer: BinaryInfo;
    /** Waits for the connection to WA to reach a state */
    waitForConnectionUpdate: (check: any, timeoutMs: any) => Promise<void>;
    sendWAMBuffer: (wamBuffer: any) => Promise<any>;
    executeUSyncQuery: (usyncQuery: any) => Promise<any>;
    onWhatsApp: (...phoneNumber: any[]) => Promise<any>;
    checkNumber: (phoneNumber: string | number) => Promise<{ jid: string; exists: boolean; [key: string]: any }>;
    onWhatsAppUsername: (...usernames: any[]) => Promise<any>;
    getUsernames: (...jids: any[]) => Promise<any>;
    fetchAccountReachoutTimelock: () => Promise<{
        isActive: boolean;
        timeEnforcementEnds: Date | undefined;
        enforcementType: any;
    }>;
    fetchNewChatMessageCap: () => Promise<{
        status: string;
        capped: boolean;
        warned: boolean;
        totalQuota?: number;
        usedQuota?: number;
        remaining?: number;
        cycleStart?: number;
        cycleEnd?: number;
        serverTime?: number;
        oteStatus?: string;
        mvStatus?: string;
        subscriptionStatus?: string;
        response: any;
    }>;
};
import { WebSocketClient } from './Client/index.js';
import { BinaryInfo } from '../WAM/BinaryInfo.js';
