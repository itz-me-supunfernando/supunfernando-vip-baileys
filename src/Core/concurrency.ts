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
/* baileys-1.1.1 Core — Zero-Dependency Mutex & Concurrency Queue */

export class Mutex {
    constructor() {
        this._chain = Promise.resolve();
        this._locked = false;
    }

    isLocked() {
        return this._locked;
    }

    acquire() {
        let releaseFn;
        const next = new Promise((resolve) => {
            releaseFn = resolve;
        });
        const prev = this._chain;
        this._chain = prev.then(() => next);
        return prev.then(() => {
            this._locked = true;
            let released = false;
            return () => {
                if (released) return;
                released = true;
                this._locked = false;
                releaseFn();
            };
        });
    }

    async runExclusive(task) {
        const release = await this.acquire();
        try {
            return await task();
        } finally {
            release();
        }
    }
}

export class PQueue {
    constructor(options = {}) {
        this.concurrency = Math.max(1, options.concurrency ?? Infinity);
        this._pending = 0;
        this._queue = [];
        this._idleWaiters = [];
    }

    get size() {
        return this._queue.length;
    }

    get pending() {
        return this._pending;
    }

    add(fn) {
        return new Promise((resolve, reject) => {
            this._queue.push({ fn, resolve, reject });
            this._drain();
        });
    }

    addAll(fns) {
        return Promise.all(fns.map((fn) => this.add(fn)));
    }

    clear() {
        this._queue.length = 0;
    }

    onIdle() {
        if (this._pending === 0 && this._queue.length === 0) {
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            this._idleWaiters.push(resolve);
        });
    }

    _drain() {
        while (this._pending < this.concurrency && this._queue.length > 0) {
            const job = this._queue.shift();
            this._pending++;
            Promise.resolve()
                .then(() => job.fn())
                .then(
                    (res) => {
                        this._pending--;
                        job.resolve(res);
                        this._afterJob();
                    },
                    (err) => {
                        this._pending--;
                        job.reject(err);
                        this._afterJob();
                    }
                );
        }
        if (this._pending === 0 && this._queue.length === 0 && this._idleWaiters.length > 0) {
            const waiters = this._idleWaiters.splice(0);
            for (const w of waiters) w();
        }
    }

    _afterJob() {
        this._drain();
    }
}

export { PQueue as ConcurrencyQueue };
export default { Mutex, PQueue };
