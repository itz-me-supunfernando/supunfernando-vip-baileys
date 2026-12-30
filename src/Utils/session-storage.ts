/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import { createAutoSaveBinder, makeAuthStateFromStore, type AuthEncryptionKey, type AuthStore, type AuthStoreEntry } from './auth-store.js';
import { useKeyvAuthState } from './use-keyv-auth-state.js';
import { useMongoAuthState } from './use-mongo-auth-state.js';
import { useMultiFileAuthState } from './use-multi-file-auth-state.js';
import { useMySQLAuthState } from './use-mysql-auth-state.js';
import { usePostgresAuthState } from './use-postgres-auth-state.js';
import { useRedisAuthState } from './use-redis-auth-state.js';
import { useSingleFileAuthState } from './use-single-file-auth-state.js';
import { useSqliteAuthState } from './use-sqlite-auth-state.js';

export const SESSION_STORAGE_DRIVERS = Object.freeze([
    'memory',
    'file',
    'multifile',
    'singlefile',
    'sqlite',
    'redis',
    'postgres',
    'mysql',
    'mongo',
    'keyv'
] as const);

export type SessionStorageDriver = (typeof SESSION_STORAGE_DRIVERS)[number];

export interface SessionStorageOptions {
    driver?: SessionStorageDriver | string;
    type?: SessionStorageDriver | string;
    uri?: string;
    url?: string;
    path?: string;
    folder?: string;
    dbPath?: string;
    filePath?: string;
    session?: string;
    prefix?: string;
    table?: string;
    collection?: string;
    client?: any;
    pool?: any;
    database?: any;
    keyv?: any;
    store?: any;
    config?: Record<string, any>;
    encryptionKey?: AuthEncryptionKey;
    bindTo?: any;
}

export interface SessionStorageResult {
    driver: string;
    state: {
        creds: any;
        keys: {
            get: (type: any, ids: any) => Promise<Record<string, any>>;
            set: (data: any) => Promise<void>;
        };
    };
    saveCreds: () => Promise<void>;
    bindAutoSave: (target: any, options?: { onError?: (err: unknown) => void }) => () => void;
    unbindAutoSave?: () => void;
    clearAuth?: () => Promise<void>;
    close?: () => Promise<void>;
    [key: string]: any;
}

const DRIVER_ALIASES: Record<string, SessionStorageDriver> = {
    mem: 'memory',
    ram: 'memory',
    fs: 'file',
    folder: 'file',
    'multi-file': 'multifile',
    'single-file': 'singlefile',
    json: 'singlefile',
    sqlite3: 'sqlite',
    pg: 'postgres',
    postgresql: 'postgres',
    mongodb: 'mongo'
};

const createMemoryStore = (encryptionKey?: AuthEncryptionKey): AuthStore => {
    const buckets = new Map<string, Map<string, string>>();
    const bucketFor = (type: string): Map<string, string> => {
        let map = buckets.get(type);
        if (!map) {
            map = new Map<string, string>();
            buckets.set(type, map);
        }
        return map;
    };
    return {
        encryptionKey,
        read: async (type: string, id: string) => bucketFor(type).get(id) ?? null,
        readMany: async (type: string, ids: string[]) => {
            const map = bucketFor(type);
            const out: Record<string, string> = {};
            for (const id of ids) {
                if (map.has(id)) {
                    out[id] = map.get(id)!;
                }
            }
            return out;
        },
        write: async (type: string, id: string, value: string) => {
            bucketFor(type).set(id, value);
        },
        apply: async (writes: AuthStoreEntry[], removals: Omit<AuthStoreEntry, 'value'>[]) => {
            for (const entry of writes) {
                bucketFor(entry.type).set(entry.id, entry.value);
            }
            for (const entry of removals) {
                bucketFor(entry.type).delete(entry.id);
            }
        },
        clear: async () => {
            buckets.clear();
        }
    };
};

const inferDriver = (opts: SessionStorageOptions): string => {
    const explicit = (opts.driver ?? opts.type ?? '').toString().trim().toLowerCase();
    if (explicit) {
        return DRIVER_ALIASES[explicit] ?? explicit;
    }
    const target = (opts.uri ?? opts.url ?? opts.dbPath ?? opts.path ?? opts.folder ?? '').toString();
    const lower = target.toLowerCase();
    if (lower.startsWith('redis://') || lower.startsWith('rediss://')) return 'redis';
    if (lower.startsWith('postgres://') || lower.startsWith('postgresql://')) return 'postgres';
    if (lower.startsWith('mysql://') || lower.startsWith('mysql2://')) return 'mysql';
    if (lower.startsWith('mongodb://') || lower.startsWith('mongodb+srv://')) return 'mongo';
    if (lower.endsWith('.db') || lower.endsWith('.sqlite') || lower.endsWith('.sqlite3')) return 'sqlite';
    if (lower.endsWith('.json')) return 'singlefile';
    if (opts.folder || opts.path) return 'file';
    if (opts.keyv) return 'keyv';
    return 'memory';
};

export async function createSessionStorage(options: SessionStorageOptions = {}): Promise<SessionStorageResult> {
    const driver = inferDriver(options);
    const encryptionKey = options.encryptionKey;
    const location = options.path ?? options.folder ?? options.dbPath ?? options.filePath;
    let session: any;

    switch (driver) {
        case 'memory':
            session = await makeAuthStateFromStore(createMemoryStore(encryptionKey), { encryptionKey });
            break;
        case 'file':
        case 'multifile':
            if (!location) {
                throw new TypeError(`createSessionStorage(${driver}) requires a \`folder\` or \`path\` option.`);
            }
            session = await useMultiFileAuthState(location);
            break;
        case 'singlefile':
            if (!location) {
                throw new TypeError('createSessionStorage(singlefile) requires a `path` or `filePath` option.');
            }
            session = await useSingleFileAuthState(location);
            break;
        case 'sqlite':
            session = await useSqliteAuthState(options.database ? options : (location ?? options));
            break;
        case 'redis':
            session = await useRedisAuthState({ ...options, uri: options.uri ?? options.url, encryptionKey });
            break;
        case 'postgres':
            session = await usePostgresAuthState({ ...options, uri: options.uri ?? options.url, encryptionKey });
            break;
        case 'mysql':
            session = await useMySQLAuthState({ ...options, uri: options.uri ?? options.url, encryptionKey });
            break;
        case 'mongo':
            session = await useMongoAuthState({ ...options, uri: options.uri ?? options.url, encryptionKey });
            break;
        case 'keyv':
            session = await (useKeyvAuthState as any)(
                options.session ?? 'default',
                options.keyv ?? options.store ?? options.uri ?? options.url ?? options,
                options
            );
            break;
        default:
            throw new TypeError(
                `Unsupported session storage driver: "${driver}". Supported: ${SESSION_STORAGE_DRIVERS.join(', ')}`
            );
    }

    if (typeof session.bindAutoSave !== 'function') {
        session.bindAutoSave = createAutoSaveBinder(session.saveCreds);
    }

    if (options.bindTo) {
        session.unbindAutoSave = session.bindAutoSave(options.bindTo);
    }

    return {
        ...session,
        driver
    };
}
