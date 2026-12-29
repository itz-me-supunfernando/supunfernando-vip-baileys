export declare const PERFORMANCE_MODE_DEFAULTS: Record<string, Record<string, any>>;
export declare function getPerformanceModeDefaults(mode?: string): Record<string, any>;
export declare function applyPerformanceMode<T extends Record<string, any>>(config?: T): T & { performanceMode: string };
export declare class MessageDeduplicator {
    constructor(ttlMs?: number, maxEntries?: number);
    has(id: string): boolean;
    add(id: string): boolean;
    checkAndAdd(id: string): boolean;
    clear(): void;
}
export declare class RequestCoalescer {
    run<T>(key: string, fn: () => Promise<T>): Promise<T>;
}
export declare function isLogEnabled(logger: any, level: string): boolean;
export declare function lazyLog(logger: any, level: string, argFactory: any, msg?: string): void;
export declare function runBackground(fn: () => Promise<any> | any, onError?: (err: unknown) => void): void;
export declare function safeAsync<T>(fn: () => Promise<T>, fallback?: T): Promise<T | undefined>;
export declare function createConcurrencyLimit(concurrency?: number): <T>(fn: () => Promise<T>) => Promise<T>;
export declare function memoizeAsync<T extends (...args: any[]) => Promise<any>>(fn: T, ttlMs?: number, max?: number): T;
