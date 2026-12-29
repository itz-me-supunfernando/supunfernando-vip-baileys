// @ts-nocheck
/* baileys-1.1.1 Core — Native Node SQLite / Optional Better-SQLite3 Adapter */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export async function openSqliteDatabase(filename) {
    try {
        const mod = await import('node:sqlite');
        if (mod?.DatabaseSync) {
            return new mod.DatabaseSync(filename);
        }
    } catch {
        // Fallback to better-sqlite3 if installed
    }
    try {
        const BetterSqlite = require('better-sqlite3');
        return new BetterSqlite(filename);
    } catch (err) {
        throw new Error(`No SQLite driver available (node:sqlite or better-sqlite3): ${err?.message || err}`);
    }
}

export default { openSqliteDatabase };
