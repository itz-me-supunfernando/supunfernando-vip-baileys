export interface ICoreLogger {
    level: string;
    isLevelEnabled(level: string): boolean;
    trace(...args: any[]): void;
    debug(...args: any[]): void;
    info(...args: any[]): void;
    warn(...args: any[]): void;
    error(...args: any[]): void;
    fatal(...args: any[]): void;
    silent(...args: any[]): void;
    child(bindings?: Record<string, any>): ICoreLogger;
}
export declare function createLogger(options?: { level?: string }, bindings?: Record<string, any>): ICoreLogger;
export default createLogger;
