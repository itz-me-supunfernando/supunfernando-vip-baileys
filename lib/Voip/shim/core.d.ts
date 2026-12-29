export function createNoopLogger(level?: string): {
    level: string;
    trace: () => void;
    debug: () => void;
    media: () => void;
    info: () => void;
    warn: () => void;
    error: () => void;
    child: (_bindings: any, options: any) => /*elided*/ any;
};
export function createConsoleLogger(level?: string, bindings?: {}): {
    level: string;
    trace: (msg: any, meta: any) => void;
    debug: (msg: any, meta: any) => void;
    media: (msg: any, meta: any) => void;
    info: (msg: any, meta: any) => void;
    warn: (msg: any, meta: any) => void;
    error: (msg: any, meta: any) => void;
    child: (childBindings: {} | undefined, options: any) => {
        level: string;
        trace: (msg: any, meta: any) => void;
        debug: (msg: any, meta: any) => void;
        media: (msg: any, meta: any) => void;
        info: (msg: any, meta: any) => void;
        warn: (msg: any, meta: any) => void;
        error: (msg: any, meta: any) => void;
        child: /*elided*/ any;
    };
};
export function writeRandomPadMax16(message: any): Uint8Array<any>;
export function unpadPkcs7(bytes: any): any;
//# sourceMappingURL=core.d.ts.map