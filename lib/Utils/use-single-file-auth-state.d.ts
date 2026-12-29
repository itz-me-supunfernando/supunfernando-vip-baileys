/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function useSingleFileAuthState(fileName: any): Promise<{
    state: {
        creds: any;
        keys: {
            get: (type: any, ids: any) => {};
            set: (data: any) => void;
        };
    };
    saveCreds: () => void;
}>;
