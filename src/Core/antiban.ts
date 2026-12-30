/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
/* supunfernando-vip-baileys Core — Adaptive Antiban Rate Limiter & Jitter Guard */

export interface AntibanConfig {
    enabled?: boolean;
    minDelayMs?: number;
    maxDelayMs?: number;
    maxPerMinute?: number;
}

export class AntibanGuard {
    public enabled: boolean;
    public minDelayMs: number;
    public maxDelayMs: number;
    public maxPerMinute: number;
    private _timestamps: number[];
    private _tail: Promise<void>;

    constructor(config: AntibanConfig = {}) {
        this.enabled = config.enabled !== false;
        this.minDelayMs = Math.max(0, config.minDelayMs ?? 120);
        this.maxDelayMs = Math.max(this.minDelayMs, config.maxDelayMs ?? 420);
        this.maxPerMinute = Math.max(1, config.maxPerMinute ?? 60);
        this._timestamps = [];
        this._tail = Promise.resolve();
    }

    schedule<T>(task: () => Promise<T>): Promise<T> {
        if (!this.enabled) return task();
        const run = this._tail.then(async () => {
            const now = Date.now();
            while (this._timestamps.length > 0 && now - this._timestamps[0] > 60_000) {
                this._timestamps.shift();
            }
            if (this._timestamps.length >= this.maxPerMinute) {
                const waitMs = 60_000 - (now - this._timestamps[0]) + 50;
                if (waitMs > 0) await new Promise<void>((r) => setTimeout(r, waitMs));
            }
            const jitter = this.minDelayMs + Math.random() * (this.maxDelayMs - this.minDelayMs);
            if (jitter > 0) await new Promise<void>((r) => setTimeout(r, jitter));
            this._timestamps.push(Date.now());
            return task();
        });
        this._tail = run.then(
            () => undefined,
            () => undefined
        );
        return run;
    }
}

export function wrapSocket<T extends Record<string, any>>(sock: T, config: AntibanConfig = {}): T {
    if (!sock || config.enabled === false) return sock;
    if (typeof sock.sendMessage !== 'function') return sock;
    const guard = new AntibanGuard(config);
    const baseSend = sock.sendMessage.bind(sock);
    (sock as any).sendMessage = (...args: any[]) => guard.schedule(() => baseSend(...args));
    return sock;
}

export default { AntibanGuard, wrapSocket };
