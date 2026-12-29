export default class KeyedDB<T extends { id?: any }, K = any> {
    array: T[];
    readonly length: number;
    constructor(keyExtractor: (item: T) => K, comparator?: (a: K, b: K) => number);
    get(id: any): T | undefined;
    insert(...items: T[]): void;
    upsert(...items: T[]): void;
    update(id: any, updateFn: (item: T) => void): boolean;
    delete(item: T): boolean;
    deleteById(id: any): boolean;
    filter(predicate: (item: T) => boolean): KeyedDB<T, K>;
    paginated(cursor: T | undefined, limit: number, direction?: 'before' | 'after'): T[];
    clear(): void;
    toJSON(): T[];
}
