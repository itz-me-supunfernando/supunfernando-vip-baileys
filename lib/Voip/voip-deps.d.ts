export function createVoipDeps(sock: any): Promise<{
    deps: {
        authClient: {
            getCurrentCredentials(): {
                meLid: any;
                meJid: any;
                signedIdentity: any;
            };
        };
        lowLevelCoordinator: {
            sendNode(node: any): Promise<void>;
        };
        signalDeviceSync: {
            syncDeviceList(jids: any): Promise<{
                deviceJids: any[];
            }[]>;
            queryLidsByPhoneJids(jids: any): Promise<{
                lidJid: any;
            }[]>;
        };
        sessionResolver: {
            ensureSessionsBatch(devices: any): Promise<any>;
        };
        signalProtocol: {
            encryptMessage(address: any, plaintext: any): Promise<{
                type: any;
                ciphertext: Uint8Array<any>;
            }>;
            decryptMessage(address: any, { type, ciphertext }: {
                type: any;
                ciphertext: any;
            }): Promise<Uint8Array<any>>;
        };
        messageDispatch: {
            syncSignalSession(jid: any): Promise<void>;
        };
    };
    stores: {
        privacyToken: {
            getByJid(jid: any): Promise<{
                tcToken: any;
            } | undefined>;
        };
    };
}>;
//# sourceMappingURL=voip-deps.d.ts.map