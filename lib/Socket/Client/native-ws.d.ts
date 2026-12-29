import { EventEmitter } from 'node:events';

export declare class NativeWebSocket extends EventEmitter {
    static CONNECTING: number;
    static OPEN: number;
    static CLOSING: number;
    static CLOSED: number;
    url: string;
    readyState: number;
    constructor(address: string | URL, protocols?: string | string[] | Record<string, any>, options?: Record<string, any>);
    send(data: string | Uint8Array, opts?: any, cb?: (err?: Error) => void): void;
    ping(data?: string | Uint8Array): void;
    close(code?: number, reason?: string): void;
    terminate(): void;
}
export default NativeWebSocket;
