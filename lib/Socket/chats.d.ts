/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function buildProfilePictureQueryContent(type: any, tcTokenContent: any): {
    tag: string;
    attrs: {
        type: any;
        query: string;
    };
}[];
export function readSpamReportResult(sent: {
    tag: string;
    attrs: Record<string, string>;
}, result: any): {
    jid: string;
    flow: string;
    reported: true;
    node: any;
};
export function buildSpamListNode(jid: string, options?: {
    flow?: string;
    source?: string;
    subject?: string;
    isKnownChat?: boolean;
}): {
    tag: string;
    attrs: Record<string, string>;
};
export function makeChatsSocket(config: any): {
    checkAccountHealth: (jid: string) => Promise<{
        jid: string;
        exists: boolean;
        isBusiness: boolean;
        verifiedName: string | null;
        about: string | null;
        hasProfilePhoto: boolean;
        self: {
            capped: boolean;
            warned: boolean;
            unlimited: boolean;
            remaining: number | null;
        } | null;
        notes: string[];
    }>;
    findUserId: (pnLid: any) => Promise<{
        lid: undefined;
        phoneNumber: undefined;
    }>;
    serverProps: {
        /** AB prop 10518: gate tctoken on 1:1 messages. Default true (safe: avoids 463). */
        privacyTokenOn1to1: boolean;
        /** AB prop 9666: gate tctoken on profile picture IQs. WA Web default: true. */
        profilePicPrivacyToken: boolean;
        /** AB prop 14303: issue tctokens to LID instead of PN. WA Web default: false. */
        lidTrustedTokenIssueToLid: boolean;
    };
    /** Every AB prop the server pushed, keyed by both its number and its name. */
    fetchProps: () => Promise<Record<string, string>>;
    getServerProps: (options?: { refresh?: boolean }) => Promise<Record<string, string>>;
    createCallLink: (type: any, event: any, timeoutMs: any) => Promise<any>;
    getBotListV2: () => Promise<{
        jid: any;
        personaId: any;
    }[]>;
    messageMutex: {
        mutex(code: any): any;
    };
    receiptMutex: {
        mutex(code: any): any;
    };
    appStatePatchMutex: {
        mutex(code: any): any;
    };
    notificationMutex: {
        mutex(code: any): any;
    };
    fetchPrivacySettings: (force?: boolean) => Promise<any>;
    upsertMessage: (...args: any[]) => Promise<any>;
    appPatch: (patchCreate: any) => Promise<void>;
    sendPresenceUpdate: (type: any, toJid: any) => Promise<void>;
    presenceSubscribe: (toJid: any) => Promise<void>;
    profilePictureUrl: (jid: any, type?: string, timeoutMs?: number, shouldIncludeTcToken?: boolean) => Promise<any>;
    fetchBlocklist: () => Promise<any>;
    blockContact: (jid: string) => Promise<void>;
    unblockContact: (jid: string) => Promise<void>;
    pinChat: (jid: string, pin?: boolean) => Promise<void>;
    archiveChat: (jid: string, archive?: boolean, lastMessages?: any) => Promise<void>;
    unarchiveChat: (jid: string, lastMessages?: any) => Promise<void>;
    muteChat: (jid: string, muteEndTimestamp?: number) => Promise<void>;
    unmuteChat: (jid: string) => Promise<void>;
    markChatRead: (jid: string, read?: boolean, lastMessages?: any) => Promise<void>;
    markChatUnread: (jid: string, lastMessages?: any) => Promise<void>;
    clearChat: (jid: string, lastMessages?: any) => Promise<void>;
    deleteChat: (jid: string, lastMessages?: any) => Promise<void>;
    setAppTheme: (theme: 'system' | 'light' | 'dark' | number) => Promise<void>;
    setChatTheme: (jid: string, chatThemeId: string | number, colorSchemeId?: string | number) => Promise<void>;
    clearChatTheme: (jid: string) => Promise<void>;
    setChatWallpaper: (jid: string, wallpaperId?: number, options?: { doodle?: boolean }) => Promise<void>;
    clearChatWallpaper: (jid: string, options?: { doodle?: boolean }) => Promise<void>;
    fetchStatus: (...jids: any[]) => Promise<any>;
    fetchDisappearingDuration: (...jids: any[]) => Promise<any>;
    updateProfilePicture: (jid: any, content: any, dimensions: any) => Promise<void>;
    removeProfilePicture: (jid: any) => Promise<void>;
    updateProfileStatus: (status: any) => Promise<void>;
    getUsername: () => Promise<{
        username: string | null;
        state: string | null;
        pin: string | null;
    }>;
    setUsername: (username?: string, options?: {
        reserved?: boolean;
        sessionId?: string;
        source?: string;
    }) => Promise<boolean>;
    removeUsername: () => Promise<boolean>;
    setUsernamePin: (pin: string) => Promise<boolean>;
    removeUsernamePin: () => Promise<boolean>;
    checkUsernameAvailability: (username: string, options?: {
        sessionId?: string;
        source?: string;
    }) => Promise<{
        available: boolean;
        suggestions: string[];
        response: any;
    }>;
    updateTextStatus: (text?: string | null, options?: {
        emoji?: string;
        ephemeralDurationSec?: number;
    }) => Promise<any>;
    fetchTextStatus: (jids: string[] | string) => Promise<any>;
    fetchAbout: (jid: string) => Promise<{
        jid: string;
        status: string | null;
        response: any;
    }>;
    fetchServerLinkPreview: (url: string) => Promise<any>;
    fetchUserNotices: (since?: number) => Promise<{
        id?: string;
        stage?: string;
        t?: string;
        version?: string;
        type?: string;
    }[]>;
    updateUserNoticeStage: (noticeId: string | number, stage: string | number) => Promise<void>;
    fetchOptOutList: (options?: {
        category?: string;
        dhash?: string;
    }) => Promise<any[]>;
    updateOptOut: (input: {
        jid: string;
        category: string;
        action: string;
        dhash?: string;
        reason?: string;
        entryPoint?: string;
        signupId?: string;
        duration?: number;
    }) => Promise<void>;
    fetchPushSettings: () => Promise<any>;
    updateProfileName: (name: any) => Promise<void>;
    updateBlockStatus: (jid: any, action: any) => Promise<void>;
    reportSpam: (jid: string, options?: {
        flow?: string;
        source?: string;
        subject?: string;
        isKnownChat?: boolean;
        messages?: any[];
        messageKeys?: any[];
        block?: boolean;
        deleteChat?: boolean;
    }) => Promise<{
        jid: string;
        flow: string;
        reported: boolean;
        node: any;
    }>;
    reportContact: (jid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportContactMessage: (jid: string, messagesOrKeys: any, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportGroup: (groupJid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportGroupAdmin: (groupJid: string, adminJid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportGroupMember: (groupJid: string, memberJid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportGroupMessage: (groupJid: string, messagesOrKeys: any, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportChannel: (newsletterJid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportNewsletter: (newsletterJid: string, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportChannelMessage: (newsletterJid: string, messagesOrServerIds: any, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    reportNewsletterMessage: (newsletterJid: string, messagesOrServerIds: any, options?: Record<string, any>) => Promise<{ jid: string; flow: string; reported: boolean; node: any }>;
    muteStatus: (jid: string, muted?: boolean) => Promise<void>;
    unmuteStatus: (jid: string) => Promise<void>;
    hideStatus: (jid: string, muted?: boolean) => Promise<void>;
    unhideStatus: (jid: string) => Promise<void>;
    checkStatusWA: typeof import("../Utils/check-status.js").checkStatusWA;
    updateDisableLinkPreviewsPrivacy: (isPreviewsDisabled: any) => Promise<void>;
    updateCallPrivacy: (value: any) => Promise<void>;
    updateMessagesPrivacy: (value: any) => Promise<void>;
    updateLastSeenPrivacy: (value: any) => Promise<void>;
    updateOnlinePrivacy: (value: any) => Promise<void>;
    updateProfilePicturePrivacy: (value: any) => Promise<void>;
    updateStatusPrivacy: (value: any) => Promise<void>;
    updateReadReceiptsPrivacy: (value: any) => Promise<void>;
    updateGroupsAddPrivacy: (value: any) => Promise<void>;
    updateDefaultDisappearingMode: (duration: any) => Promise<void>;
    getBusinessProfile: (jid: any) => Promise<{
        wid: any;
        address: any;
        description: any;
        website: any[];
        email: any;
        category: any;
        business_hours: {
            timezone: any;
            business_config: any;
        };
    } | undefined>;
    resyncAppState: (...args: any[]) => Promise<any>;
    chatModify: (mod: any, jid: any) => Promise<void>;
    cleanDirtyBits: (type: any, fromTimestamp: any) => Promise<void>;
    addOrEditContact: (jid: any, contact: any) => Promise<void>;
    removeContact: (jid: any) => Promise<void>;
    saveContact: (name: string, phoneNumber: string) => Promise<void>;
    placeholderResendCache: any;
    addLabel: (jid: any, labels: any) => Promise<void>;
    addChatLabel: (jid: any, labelId: any) => Promise<void>;
    removeChatLabel: (jid: any, labelId: any) => Promise<void>;
    addMessageLabel: (jid: any, messageId: any, labelId: any) => Promise<void>;
    removeMessageLabel: (jid: any, messageId: any, labelId: any) => Promise<void>;
    star: (jid: any, messages: any, star: any) => Promise<void>;
    addOrEditQuickReply: (quickReply: any) => Promise<void>;
    removeQuickReply: (timestamp: any) => Promise<void>;
    type: string;
    ws: import("./Client/websocket.js").WebSocketClient;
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
    user: any;
    generateMessageTag: () => string;
    query: (node: any, timeoutMs: any) => Promise<any>;
    waitForMessage: (msgId: any, timeoutMs?: any) => Promise<any>;
    waitForSocketOpen: () => Promise<void>;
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
    requestPairingCode: (phoneNumber: any, customPairingCode: any) => Promise<any>;
    updateServerTimeOffset: ({ attrs }: {
        attrs: any;
    }) => void;
    sendUnifiedSession: () => Promise<void>;
    wamBuffer: import("../index.js").BinaryInfo;
    waitForConnectionUpdate: (check: any, timeoutMs: any) => Promise<void>;
    sendWAMBuffer: (wamBuffer: any) => Promise<any>;
    executeUSyncQuery: (usyncQuery: any) => Promise<any>;
    onWhatsApp: (...phoneNumber: any[]) => Promise<any>;
    onWhatsAppUsername: (...usernames: any[]) => Promise<any>;
    getUsernames: (...jids: any[]) => Promise<any>;
    fetchAccountReachoutTimelock: () => Promise<{
        isActive: boolean;
        timeEnforcementEnds: Date | undefined;
        enforcementType: any;
    }>;
    fetchNewChatMessageCap: () => Promise<any>;
};
