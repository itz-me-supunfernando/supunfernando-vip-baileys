export declare function decodeDecryptedMsmsgMessage(plaintext: Uint8Array): any;
export declare function decryptMsmsgBotMessage(params: {
    encPayload: Uint8Array;
    encIv: Uint8Array;
    messageSecret: Uint8Array;
    messageId?: string;
    botJid?: string;
    senderJid?: string;
}): Promise<any>;
