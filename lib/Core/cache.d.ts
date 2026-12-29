export declare class FastCache<K = any, V = any> {
    readonly max: number;
    readonly defaultTTL: number;
    readonly size: number;
    constructor(options?: {
        max?: number;
        maxKeys?: number;
        ttl?: number;
        stdTTL?: number;
        dispose?: (value: V, key: K, reason: string) => void;
        [key: string]: any;
    });
    set(key: K, value: V, ttl?: number): boolean;
    get(key: K): V | undefined;
    peek(key: K): V | undefined;
    has(key: K): boolean;
    delete(key: K): boolean;
    del(keys: K | K[]): number;
    mget(keys: K[]): Record<string, V>;
    mset(items: Array<{ key: K; val: V; ttl?: number }>): boolean;
    keys(): K[];
    clear(): void;
    flushAll(): void;
    close(): void;
}
export { FastCache as LRUCache, FastCache as Cache, FastCache as NodeCache };
export default FastCache;
