// @ts-nocheck
/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import { mkdir, readdir, readFile } from 'fs/promises';
import { dirname, join } from 'path';
import { proto } from '../../WAProto/index.js';
import { createAutoSaveBinder, sealAuthRecord, unsealAuthRecord } from './auth-store.js';
import { initAuthCreds } from './auth-utils.js';
import { BufferJSON } from './generics.js';

async function openSqliteDatabase(dbPath) {
    try {
        const mod = await import('better-sqlite3');
        const Database = mod.default ?? mod;
        return { db: new Database(dbPath), driver: 'better-sqlite3' };
    }
    catch {
        try {
            const { DatabaseSync } = await import('node:sqlite');
            return { db: new DatabaseSync(dbPath), driver: 'node:sqlite' };
        }
        catch (err) {
            const helpful = new Error("useSqliteAuthState requires Node 22.5+ built-in 'node:sqlite' or 'better-sqlite3'.");
            helpful.cause = err;
            throw helpful;
        }
    }
}

const CREDS_ROW_KEY = '__creds__';
const CREATE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS creds (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS signal_keys (
  type TEXT NOT NULL,
  id TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (type, id)
);
CREATE INDEX IF NOT EXISTS signal_keys_type_idx ON signal_keys(type);
`;

const KNOWN_KEY_CATEGORIES = [
    'pre-key',
    'session',
    'sender-key',
    'sender-key-memory',
    'app-state-sync-key',
    'app-state-sync-version',
    'lid-mapping',
    'device-list',
    'tctoken'
];

export async function useSqliteAuthState(pathOrOpts, extraOptions = {}) {
    const opts = typeof pathOrOpts === 'string'
        ? { ...extraOptions, pathOrFolder: pathOrOpts }
        : (pathOrOpts || {});
    const {
        fileName = 'auth.db',
        migrateFromFolder,
        logger,
        encryptionKey
    } = opts;

    let db;
    let driver = 'custom';
    let owned = false;

    if (opts.database) {
        db = opts.database;
        driver = typeof db.transaction === 'function' ? 'better-sqlite3' : 'node:sqlite';
    }
    else {
        const rawPath = opts.dbPath || opts.pathOrFolder;
        if (!rawPath) {
            throw new TypeError('useSqliteAuthState requires a file path, folder path, or { dbPath / database } options object');
        }
        const resolvedPath = rawPath === ':memory:' || /\.(db|sqlite|sqlite3)$/i.test(rawPath)
            ? rawPath
            : join(rawPath, fileName);
        if (resolvedPath !== ':memory:') {
            await mkdir(dirname(resolvedPath), { recursive: true }).catch(() => { });
        }
        const opened = await openSqliteDatabase(resolvedPath);
        db = opened.db;
        driver = opened.driver;
        owned = true;
    }

    if (typeof db.pragma === 'function') {
        db.pragma('journal_mode = WAL');
        db.pragma('synchronous = NORMAL');
        db.pragma('busy_timeout = 5000');
    }
    else {
        db.exec('PRAGMA journal_mode = WAL');
        db.exec('PRAGMA synchronous = NORMAL');
        db.exec('PRAGMA busy_timeout = 5000');
    }
    db.exec(CREATE_SCHEMA_SQL);

    const runTx = (fn) => {
        if (driver === 'better-sqlite3' && typeof db.transaction === 'function') {
            return db.transaction(fn)();
        }
        db.exec('BEGIN');
        try {
            const result = fn();
            db.exec('COMMIT');
            return result;
        }
        catch (err) {
            try {
                db.exec('ROLLBACK');
            }
            catch { }
            throw err;
        }
    };

    const stmts = {
        credsSelect: db.prepare('SELECT value FROM creds WHERE key = ?'),
        credsUpsert: db.prepare('INSERT INTO creds (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
        keySelect: db.prepare('SELECT value FROM signal_keys WHERE type = ? AND id = ?'),
        keyUpsert: db.prepare('INSERT INTO signal_keys (type, id, value) VALUES (?, ?, ?) ON CONFLICT(type, id) DO UPDATE SET value = excluded.value'),
        keyDelete: db.prepare('DELETE FROM signal_keys WHERE type = ? AND id = ?'),
        keyListIds: db.prepare('SELECT id FROM signal_keys WHERE type = ?'),
        keyList: db.prepare('SELECT id, value FROM signal_keys WHERE type = ?'),
        clearKeys: db.prepare('DELETE FROM signal_keys'),
        clearCreds: db.prepare('DELETE FROM creds')
    };

    const runMigration = async (folder) => {
        let files;
        try {
            files = await readdir(folder);
        }
        catch {
            return 0;
        }
        let migratedCreds = null;
        const migratedKeys = [];
        for (const file of files) {
            if (!file.endsWith('.json')) {
                continue;
            }
            let value;
            try {
                value = JSON.parse(await readFile(join(folder, file), 'utf8'), BufferJSON.reviver);
            }
            catch {
                continue;
            }
            if (value === null || value === undefined) {
                continue;
            }
            const base = file.slice(0, -'.json'.length);
            if (base === 'creds') {
                migratedCreds = JSON.stringify(value, BufferJSON.replacer);
                continue;
            }
            const matchedCat = KNOWN_KEY_CATEGORIES.find(cat => base.startsWith(`${cat}-`));
            const dashIdx = matchedCat ? matchedCat.length : base.indexOf('-');
            if (dashIdx > 0 && dashIdx < base.length - 1) {
                const category = base.slice(0, dashIdx);
                const id = base.slice(dashIdx + 1);
                migratedKeys.push([category, id, JSON.stringify(value, BufferJSON.replacer)]);
            }
        }
        runTx(() => {
            if (migratedCreds) {
                stmts.credsUpsert.run(CREDS_ROW_KEY, migratedCreds);
            }
            for (const [category, id, json] of migratedKeys) {
                stmts.keyUpsert.run(category, id, json);
            }
        });
        return (migratedCreds ? 1 : 0) + migratedKeys.length;
    };

    if (migrateFromFolder && !stmts.credsSelect.get(CREDS_ROW_KEY)) {
        const count = await runMigration(migrateFromFolder);
        if (count > 0) {
            logger?.info?.({ count, from: migrateFromFolder }, 'sqlite-auth: migrated legacy auth state');
        }
    }

    const loadCreds = () => {
        const row = stmts.credsSelect.get(CREDS_ROW_KEY);
        if (!row) {
            return initAuthCreds();
        }
        const raw = unsealAuthRecord(row.value, encryptionKey);
        return JSON.parse(raw, BufferJSON.reviver);
    };
    const persistCreds = (value) => {
        const serialized = JSON.stringify(value, BufferJSON.replacer);
        stmts.credsUpsert.run(CREDS_ROW_KEY, sealAuthRecord(serialized, encryptionKey));
    };

    const creds = loadCreds();
    const clearKeys = async () => {
        stmts.clearKeys.run();
    };
    const clearAuth = async () => {
        runTx(() => {
            stmts.clearKeys.run();
            stmts.clearCreds.run();
        });
    };

    const saveCreds = async () => {
        persistCreds(creds);
    };
    return {
        state: {
            creds,
            keys: {
                get: async (type, ids) => {
                    const data = {};
                    for (const id of ids) {
                        const row = stmts.keySelect.get(type, id);
                        if (row) {
                            const raw = unsealAuthRecord(row.value, encryptionKey);
                            let value = JSON.parse(raw, BufferJSON.reviver);
                            if (type === 'app-state-sync-key' && value) {
                                value = proto.Message.AppStateSyncKeyData.fromObject(value);
                            }
                            data[id] = value;
                        }
                    }
                    return data;
                },
                set: async (data) => {
                    runTx(() => {
                        for (const category in data) {
                            for (const id in data[category]) {
                                const value = data[category][id];
                                if (value !== null && value !== undefined) {
                                    const stringified = sealAuthRecord(JSON.stringify(value, BufferJSON.replacer), encryptionKey);
                                    stmts.keyUpsert.run(category, id, stringified);
                                }
                                else {
                                    stmts.keyDelete.run(category, id);
                                }
                            }
                        }
                    });
                },
                clear: clearKeys
            }
        },
        saveCreds,
        bindAutoSave: createAutoSaveBinder(saveCreds),
        clearAuth,
        db,
        close: async () => {
            if (owned && typeof db.close === 'function') {
                db.close();
            }
        }
    };
}
