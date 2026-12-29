/* baileys-1.1.1 Core — Adaptive Antiban Rate Limiter & Jitter Guard */

export class AntibanGuard {
    constructor(config = {}) {
        this.enabled = config.enabled !== false;
        this.minDelayMs = Math.max(0, config.minDelayMs ?? 120);
        this.maxDelayMs = Math.max(this.minDelayMs, config.maxDelayMs ?? 420);
        this.maxPerMinute = Math.max(1, config.maxPerMinute ?? 60);
        this._timestamps = [];
        this._tail = Promise.resolve();
    }

    schedule(task) {
        if (!this.enabled) return task();
        const run = this._tail.then(async () => {
            const now = Date.now();
            while (this._timestamps.length > 0 && now - this._timestamps[0] > 60_000) {
                this._timestamps.shift();
            }
            if (this._timestamps.length >= this.maxPerMinute) {
                const waitMs = 60_000 - (now - this._timestamps[0]) + 50;
                if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
            }
            const jitter = this.minDelayMs + Math.random() * (this.maxDelayMs - this.minDelayMs);
            if (jitter > 0) await new Promise((r) => setTimeout(r, jitter));
            this._timestamps.push(Date.now());
            return task();
        });
        this._tail = run.then(() => undefined, () => undefined);
        return run;
    }
}

export function wrapSocket(sock, config = {}) {
    if (!sock || config.enabled === false) return sock;
    if (typeof sock.sendMessage !== 'function') return sock;
    const guard = new AntibanGuard(config);
    const baseSend = sock.sendMessage.bind(sock);
    sock.sendMessage = (...args) => guard.schedule(() => baseSend(...args));
    return sock;
}

export default { AntibanGuard, wrapSocket };
