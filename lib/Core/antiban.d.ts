export interface AntibanConfig {
    enabled?: boolean;
    minDelayMs?: number;
    maxDelayMs?: number;
    maxPerMinute?: number;
}
export declare class AntibanGuard {
    constructor(config?: AntibanConfig);
    schedule<T>(task: () => Promise<T>): Promise<T>;
}
export declare function wrapSocket<T extends Record<string, any>>(sock: T, config?: AntibanConfig): T;
export default { AntibanGuard, wrapSocket };
