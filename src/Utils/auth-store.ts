/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { proto } from '../../WAProto/index.js';
import { initAuthCreds } from './auth-utils.js';
import { BufferJSON } from './generics.js';

export const CREDS_KEY = 'creds';
export type AuthEncryptionKey = string | Buffer;

const SEALED_PREFIX = 'v1:aes256gcm:';

const deriveAes256Key = (secret: AuthEncryptionKey): Buffer => {
    if (Buffer.isBuffer(secret) && secret.length === 32) {
        return secret;
    }
    return createHash('sha256').update(secret).digest();
};

export const sealAuthRecord = (plaintext: string, secret?: AuthEncryptionKey): string => {
    if (!secret) {
        return plaintext;
    }
    const key = deriveAes256Key(secret);
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${SEALED_PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
};

export const unsealAuthRecord = (payload: string, secret?: AuthEncryptionKey): string => {
    if (typeof payload !== 'string' || !payload.startsWith(SEALED_PREFIX)) {
        return payload;
    }
    if (!secret) {
        throw new Error('Encrypted auth record encountered, but no encryptionKey was provided.');
    }
    const parts = payload.slice(SEALED_PREFIX.length).split(':');
    if (parts.length !== 3) {
        throw new Error('Malformed encrypted auth record.');
    }
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = createDecipheriv('aes-256-gcm', deriveAes256Key(secret), Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(dataB64, 'base64')),
        decipher.final()
    ]);
    return decrypted.toString('utf8');
};

export const createAutoSaveBinder = (saveCreds: () => Promise<void>) => (
    target: any,
    options: { onError?: (err: unknown) => void } = {}
): (() => void) => {
    const emitter = target?.ev ?? target;
    if (!emitter || typeof emitter.on !== 'function') {
        throw new TypeError('bindAutoSave requires a socket or EventEmitter with an .on() method.');
    }
    let queue = Promise.resolve();
    const handler = () => {
        queue = queue
            .then(() => saveCreds())
            .catch((err) => {
                options.onError?.(err);
            });
    };
    emitter.on('creds.update', handler);
    return () => {
        emitter.off?.('creds.update', handler);
    };
};

export const encodeAuthValue = (value: any, encryptionKey?: AuthEncryptionKey): string => {
    const serialized = JSON.stringify(value, BufferJSON.replacer);
    return encryptionKey ? sealAuthRecord(serialized, encryptionKey) : serialized;
};

export const decodeAuthValue = (type: string, raw: any, encryptionKey?: AuthEncryptionKey): any => {
    if (raw === null || raw === undefined) {
        return null;
    }
    const unsealed = typeof raw === 'string' ? unsealAuthRecord(raw, encryptionKey) : raw;
    const value = typeof unsealed === 'string' ? JSON.parse(unsealed, BufferJSON.reviver) : unsealed;
    if (type === 'app-state-sync-key' && value) {
        return proto.Message.AppStateSyncKeyData.fromObject(value);
    }
    return value;
};

export const loadOptionalModule = async (name: string, usedBy: string): Promise<any> => {
    try {
        const mod = await import(name);
        return mod.default ?? mod;
    } catch (err) {
        const helpful = new Error(
            `\`${name}\` is required for \`${usedBy}\`. Install it as a peer dependency: \`npm install ${name}\`.`
        );
        (helpful as any).cause = err;
        throw helpful;
    }
};

export interface AuthStoreEntry {
    type: string;
    id: string;
    value: string;
}

export interface AuthStore {
    encryptionKey?: AuthEncryptionKey;
    read: (type: string, id: string) => Promise<any>;
    readMany: (type: string, ids: string[]) => Promise<Record<string, any>>;
    write: (type: string, id: string, value: string) => Promise<void>;
    apply: (writes: AuthStoreEntry[], removals: Omit<AuthStoreEntry, 'value'>[]) => Promise<void>;
    clear: () => Promise<void>;
    close?: () => Promise<void>;
}

export interface AuthStateOptions {
    encryptionKey?: AuthEncryptionKey;
}

export const makeAuthStateFromStore = async (store: AuthStore, options: AuthStateOptions = {}) => {
    const encryptionKey = options.encryptionKey ?? store.encryptionKey;
    const stored = await store.read(CREDS_KEY, CREDS_KEY);
    const creds = decodeAuthValue(CREDS_KEY, stored, encryptionKey) ?? initAuthCreds();
    const state = {
        creds,
        keys: {
            get: async (type: string, ids: string[]) => {
                const data: Record<string, any> = {};
                const rows = await store.readMany(type, ids);
                for (const id of ids) {
                    const value = decodeAuthValue(type, rows[id], encryptionKey);
                    if (value) {
                        data[id] = value;
                    }
                }
                return data;
            },
            set: async (data: Record<string, Record<string, any>>) => {
                const writes: AuthStoreEntry[] = [];
                const removals: Omit<AuthStoreEntry, 'value'>[] = [];
                for (const type in data) {
                    for (const id in data[type]) {
                        const value = data[type][id];
                        if (value) {
                            writes.push({ type, id, value: encodeAuthValue(value, encryptionKey) });
                        } else {
                            removals.push({ type, id });
                        }
                    }
                }
                if (writes.length || removals.length) {
                    await store.apply(writes, removals);
                }
            }
        }
    };
    const saveCreds = async () => {
        await store.write(CREDS_KEY, CREDS_KEY, encodeAuthValue(creds, encryptionKey));
    };
    return {
        state,
        saveCreds,
        bindAutoSave: createAutoSaveBinder(saveCreds),
        clearAuth: async () => {
            await store.clear();
        },
        close: async () => {
            await store.close?.();
        }
    };
};
