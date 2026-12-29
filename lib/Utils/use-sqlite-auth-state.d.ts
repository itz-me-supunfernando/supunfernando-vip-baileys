/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export interface SqliteAuthStateOptions {
    dbPath?: string;
    database?: any;
    fileName?: string;
    migrateFromFolder?: string;
    logger?: any;
}
export function useSqliteAuthState(pathOrOpts: string | SqliteAuthStateOptions, extraOptions?: Omit<SqliteAuthStateOptions, 'dbPath' | 'database'>): Promise<{
    state: {
        creds: any;
        keys: {
            get: (type: any, ids: any) => Promise<Record<string, any>>;
            set: (data: any) => Promise<void>;
            clear: () => Promise<void>;
        };
    };
    saveCreds: () => Promise<void>;
    clearAuth: () => Promise<void>;
    db: any;
    close: () => Promise<void>;
}>;
