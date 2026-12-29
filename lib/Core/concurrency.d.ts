export declare class Mutex {
    isLocked(): boolean;
    acquire(): Promise<() => void>;
    runExclusive<T>(task: () => Promise<T> | T): Promise<T>;
}
export declare class PQueue {
    concurrency: number;
    readonly size: number;
    readonly pending: number;
    constructor(options?: { concurrency?: number });
    add<T>(fn: () => Promise<T> | T): Promise<T>;
    addAll<T>(fns: Array<() => Promise<T> | T>): Promise<T[]>;
    clear(): void;
    onIdle(): Promise<void>;
}
export { PQueue as ConcurrencyQueue };
