export declare class Boom<Data = any> extends Error {
    isBoom: true;
    isServer: boolean;
    data: Data | null;
    output: {
        statusCode: number;
        payload: {
            statusCode: number;
            error: string;
            message: string;
        };
        headers: Record<string, string>;
    };
    constructor(message?: string | Error | null, options?: {
        statusCode?: number;
        data?: Data;
        headers?: Record<string, string>;
        cause?: unknown;
        output?: { statusCode?: number };
    });
    reformat(): this;
}
export declare const isBoom: (err: unknown) => err is Boom;
export declare const boomify: <Data = any>(err: unknown, options?: { statusCode?: number; data?: Data }) => Boom<Data>;
export declare const badRequest: (msg?: string, data?: any) => Boom;
export declare const unauthorized: (msg?: string, data?: any) => Boom;
export declare const forbidden: (msg?: string, data?: any) => Boom;
export declare const notFound: (msg?: string, data?: any) => Boom;
export declare const clientTimeout: (msg?: string, data?: any) => Boom;
export declare const conflict: (msg?: string, data?: any) => Boom;
export declare const tooManyRequests: (msg?: string, data?: any) => Boom;
export declare const internal: (msg?: string, data?: any) => Boom;
export declare const badImplementation: (msg?: string, data?: any) => Boom;
export declare const badGateway: (msg?: string, data?: any) => Boom;
export declare const serverUnavailable: (msg?: string, data?: any) => Boom;
export declare const gatewayTimeout: (msg?: string, data?: any) => Boom;
