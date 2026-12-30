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
/* baileys-1.1.1 Core — O(1) LRU + TTL Cache Engine */

export class FastCache {
    constructor(options = {}) {
        const max = options.max ?? options.maxKeys ?? 5000;
        this.max = max > 0 ? max : Infinity;
        const stdTTL = options.stdTTL !== undefined ? options.stdTTL * 1000 : 0;
        this.defaultTTL = options.ttl ?? stdTTL ?? 0;
        this.dispose = typeof options.dispose === 'function' ? options.dispose : null;
        this._store = new Map();
    }

    get size() {
        return this._store.size;
    }

    _isExpired(entry, now) {
        return entry.exp > 0 && now >= entry.exp;
    }

    set(key, value, ttl) {
        const resolvedTTL = ttl !== undefined ? (ttl > 0 && ttl < 10000 ? ttl * 1000 : ttl) : this.defaultTTL;
        const exp = resolvedTTL > 0 ? Date.now() + resolvedTTL : 0;

        if (this._store.has(key)) {
            this._store.delete(key);
        } else if (this._store.size >= this.max) {
            const oldestKey = this._store.keys().next().value;
            const oldest = this._store.get(oldestKey);
            this._store.delete(oldestKey);
            if (this.dispose && oldest) {
                this.dispose(oldest.val, oldestKey, 'evict');
            }
        }

        this._store.set(key, { val: value, exp });
        return true;
    }

    get(key) {
        const entry = this._store.get(key);
        if (!entry) return undefined;
        if (this._isExpired(entry, Date.now())) {
            this._store.delete(key);
            if (this.dispose) this.dispose(entry.val, key, 'expire');
            return undefined;
        }
        // Refresh recency in O(1)
        this._store.delete(key);
        this._store.set(key, entry);
        return entry.val;
    }

    peek(key) {
        const entry = this._store.get(key);
        if (!entry) return undefined;
        if (this._isExpired(entry, Date.now())) {
            this._store.delete(key);
            return undefined;
        }
        return entry.val;
    }

    has(key) {
        const entry = this._store.get(key);
        if (!entry) return false;
        if (this._isExpired(entry, Date.now())) {
            this._store.delete(key);
            return false;
        }
        return true;
    }

    delete(key) {
        const entry = this._store.get(key);
        if (!entry) return false;
        this._store.delete(key);
        if (this.dispose) this.dispose(entry.val, key, 'delete');
        return true;
    }

    del(keys) {
        if (Array.isArray(keys)) {
            let count = 0;
            for (const k of keys) {
                if (this.delete(k)) count++;
            }
            return count;
        }
        return this.delete(keys) ? 1 : 0;
    }

    mget(keys) {
        const result = {};
        const now = Date.now();
        for (const k of keys) {
            const entry = this._store.get(k);
            if (!entry) continue;
            if (this._isExpired(entry, now)) {
                this._store.delete(k);
                continue;
            }
            result[k] = entry.val;
        }
        return result;
    }

    mset(items) {
        for (const item of items) {
            this.set(item.key, item.val, item.ttl);
        }
        return true;
    }

    keys() {
        const now = Date.now();
        const out = [];
        for (const [k, entry] of this._store.entries()) {
            if (this._isExpired(entry, now)) {
                this._store.delete(k);
            } else {
                out.push(k);
            }
        }
        return out;
    }

    clear() {
        this._store.clear();
    }

    flushAll() {
        this._store.clear();
    }

    close() {
        this._store.clear();
    }
}

export const LRUCache = FastCache;
export const Cache = FastCache;
export const NodeCache = FastCache;
export default FastCache;
