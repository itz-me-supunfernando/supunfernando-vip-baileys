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
/* baileys-1.1.1 Core — High-Speed Performance, Coalescing & Deduplication */

export const PERFORMANCE_MODE_DEFAULTS = Object.freeze({
    balanced: {
        syncFullHistory: true,
        generateHighQualityLinkPreview: true,
        fireInitQueries: true,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 5 * 60 * 1000,
        groupMetadataCacheMax: 500,
        contactCacheTTL: 10 * 60 * 1000,
        contactCacheMax: 2000,
        msgRetryCounterCacheTTL: 5 * 60 * 1000,
        msgRetryCounterCacheMax: 1000,
        dedupTTL: 30 * 1000,
        dedupCacheTTL: 5 * 60 * 1000,
        dedupCacheMax: 2000,
        dedupMax: 5000,
        lazySweep: false,
        autoEmitPresences: true,
        maxCommitRetries: 3,
        maxEventListeners: 64
    },
    high: {
        syncFullHistory: true,
        generateHighQualityLinkPreview: true,
        fireInitQueries: true,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 10 * 60 * 1000,
        groupMetadataCacheMax: 2000,
        contactCacheTTL: 15 * 60 * 1000,
        contactCacheMax: 5000,
        msgRetryCounterCacheTTL: 10 * 60 * 1000,
        msgRetryCounterCacheMax: 5000,
        dedupTTL: 60 * 1000,
        dedupCacheTTL: 10 * 60 * 1000,
        dedupCacheMax: 5000,
        dedupMax: 10000,
        lazySweep: false,
        autoEmitPresences: true,
        maxCommitRetries: 5,
        maxEventListeners: 128
    },
    fast: {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 10 * 60 * 1000,
        groupMetadataCacheMax: 1000,
        contactCacheTTL: 15 * 60 * 1000,
        contactCacheMax: 3000,
        msgRetryCounterCacheTTL: 5 * 60 * 1000,
        msgRetryCounterCacheMax: 1000,
        dedupTTL: 30 * 1000,
        dedupCacheTTL: 5 * 60 * 1000,
        dedupCacheMax: 3000,
        dedupMax: 6000,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 3,
        maxEventListeners: 64
    },
    'low-memory': {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: true,
        emitOwnEvents: true,
        groupMetadataCacheTTL: 2 * 60 * 1000,
        groupMetadataCacheMax: 100,
        contactCacheTTL: 2 * 60 * 1000,
        contactCacheMax: 300,
        msgRetryCounterCacheTTL: 2 * 60 * 1000,
        msgRetryCounterCacheMax: 256,
        dedupTTL: 15 * 1000,
        dedupCacheTTL: 2 * 60 * 1000,
        dedupCacheMax: 500,
        dedupMax: 1000,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 3,
        maxEventListeners: 32
    },
    nano: {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: false,
        emitOwnEvents: false,
        groupMetadataCacheTTL: 60 * 1000,
        groupMetadataCacheMax: 50,
        contactCacheTTL: 60 * 1000,
        contactCacheMax: 100,
        msgRetryCounterCacheTTL: 60 * 1000,
        msgRetryCounterCacheMax: 128,
        dedupTTL: 10 * 1000,
        dedupCacheTTL: 60 * 1000,
        dedupCacheMax: 256,
        dedupMax: 512,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 2,
        maxEventListeners: 24
    },
    'ultra-low-latency': {
        syncFullHistory: false,
        generateHighQualityLinkPreview: false,
        fireInitQueries: false,
        markOnlineOnConnect: false,
        emitOwnEvents: false,
        groupMetadataCacheTTL: 60 * 1000,
        groupMetadataCacheMax: 250,
        contactCacheTTL: 60 * 1000,
        contactCacheMax: 500,
        msgRetryCounterCacheTTL: 60 * 1000,
        msgRetryCounterCacheMax: 256,
        dedupTTL: 15 * 1000,
        dedupCacheTTL: 60 * 1000,
        dedupCacheMax: 512,
        dedupMax: 1000,
        lazySweep: true,
        autoEmitPresences: false,
        maxCommitRetries: 2,
        maxEventListeners: 32
    }
});

export function getPerformanceModeDefaults(mode = 'balanced') {
    return PERFORMANCE_MODE_DEFAULTS[mode] || PERFORMANCE_MODE_DEFAULTS.balanced;
}

export function applyPerformanceMode(config = {}) {
    const mode = config.performanceMode || 'balanced';
    const defaults = getPerformanceModeDefaults(mode);
    return { ...defaults, ...config, performanceMode: mode };
}

export class MessageDeduplicator {
    constructor(ttlMs = 30_000, maxEntries = 5000) {
        this.ttlMs = ttlMs;
        this.maxEntries = maxEntries;
        this._seen = new Map();
    }

    has(id) {
        if (!id) return false;
        const exp = this._seen.get(id);
        if (exp === undefined) return false;
        if (Date.now() >= exp) {
            this._seen.delete(id);
            return false;
        }
        return true;
    }

    add(id) {
        if (!id) return false;
        const now = Date.now();
        if (this.has(id)) return false;
        if (this._seen.size >= this.maxEntries) {
            const oldest = this._seen.keys().next().value;
            this._seen.delete(oldest);
        }
        this._seen.set(id, now + this.ttlMs);
        return true;
    }

    checkAndAdd(id) {
        if (this.has(id)) return true;
        this.add(id);
        return false;
    }

    clear() {
        this._seen.clear();
    }
}

export class RequestCoalescer {
    constructor() {
        this._inflight = new Map();
    }

    run(key, fn) {
        const existing = this._inflight.get(key);
        if (existing) return existing;
        const promise = Promise.resolve()
            .then(fn)
            .finally(() => {
                this._inflight.delete(key);
            });
        this._inflight.set(key, promise);
        return promise;
    }
}

export function isLogEnabled(logger, level) {
    if (!logger) return false;
    if (typeof logger.isLevelEnabled === 'function') return logger.isLevelEnabled(level);
    return true;
}

export function lazyLog(logger, level, argFactory, msg) {
    if (!isLogEnabled(logger, level)) return;
    const fn = logger[level];
    if (typeof fn === 'function') {
        const arg = typeof argFactory === 'function' ? argFactory() : argFactory;
        if (msg !== undefined) fn.call(logger, arg, msg);
        else fn.call(logger, arg);
    }
}

export function runBackground(fn, onError) {
    queueMicrotask(() => {
        Promise.resolve().then(fn).catch((err) => {
            if (typeof onError === 'function') onError(err);
        });
    });
}

export async function safeAsync(fn, fallback = undefined) {
    try {
        return await fn();
    } catch {
        return fallback;
    }
}

export function createConcurrencyLimit(concurrency = 4) {
    const limit = Math.max(1, concurrency);
    let active = 0;
    const queue = [];
    const next = () => {
        while (active < limit && queue.length > 0) {
            const { fn, resolve, reject } = queue.shift();
            active++;
            Promise.resolve()
                .then(fn)
                .then(resolve, reject)
                .finally(() => {
                    active--;
                    next();
                });
        }
    };
    return (fn) => new Promise((resolve, reject) => {
        queue.push({ fn, resolve, reject });
        next();
    });
}

export function memoizeAsync(fn, ttlMs = 60_000, max = 500) {
    const cache = new Map();
    return async (...args) => {
        const key = args.length === 1 && typeof args[0] === 'string' ? args[0] : JSON.stringify(args);
        const hit = cache.get(key);
        if (hit && Date.now() < hit.exp) return hit.val;
        const val = await fn(...args);
        if (cache.size >= max) cache.delete(cache.keys().next().value);
        cache.set(key, { val, exp: Date.now() + ttlMs });
        return val;
    };
}
