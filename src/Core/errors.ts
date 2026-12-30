// @ts-nocheck
/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
/* baileys-1.1.1 Core — Zero-Dependency Error Engine */

const HTTP_STATUS_TEXT = {
    400: 'Bad Request',
    401: 'Unauthorized',
    402: 'Payment Required',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    408: 'Request Time-out',
    409: 'Conflict',
    410: 'Gone',
    412: 'Precondition Failed',
    413: 'Payload Too Large',
    415: 'Unsupported Media Type',
    419: 'Authentication Timeout',
    422: 'Unprocessable Entity',
    428: 'Precondition Required',
    429: 'Too Many Requests',
    440: 'Connection Closed',
    500: 'Internal Server Error',
    501: 'Not Implemented',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Time-out'
};

export class Boom extends Error {
    constructor(message, options = {}) {
        const statusCode = Number(options.statusCode || options.output?.statusCode || 500);
        const reason = HTTP_STATUS_TEXT[statusCode] || 'Unknown Error';
        const resolvedMessage = message instanceof Error
            ? message.message
            : (message != null ? String(message) : reason);

        super(resolvedMessage, options.cause ? { cause: options.cause } : undefined);
        this.name = 'Boom';
        this.isBoom = true;
        this.isServer = statusCode >= 500;
        this.data = options.data ?? null;
        this.output = {
            statusCode,
            payload: {
                statusCode,
                error: reason,
                message: resolvedMessage
            },
            headers: { ...(options.headers || {}) }
        };

        if (message instanceof Error && message.stack) {
            this.stack = message.stack;
        }
    }

    reformat() {
        const code = this.output.statusCode;
        this.output.payload.statusCode = code;
        this.output.payload.error = HTTP_STATUS_TEXT[code] || 'Unknown Error';
        this.output.payload.message = this.message;
        return this;
    }
}

export const isBoom = (err) => Boolean(err && (err.isBoom === true || err instanceof Boom));

export const boomify = (err, options = {}) => {
    if (isBoom(err)) {
        if (options.statusCode) {
            err.output.statusCode = options.statusCode;
            err.reformat();
        }
        if (options.data !== undefined) {
            err.data = options.data;
        }
        return err;
    }
    return new Boom(err, options);
};

export const badRequest = (msg, data) => new Boom(msg, { statusCode: 400, data });
export const unauthorized = (msg, data) => new Boom(msg, { statusCode: 401, data });
export const forbidden = (msg, data) => new Boom(msg, { statusCode: 403, data });
export const notFound = (msg, data) => new Boom(msg, { statusCode: 404, data });
export const clientTimeout = (msg, data) => new Boom(msg, { statusCode: 408, data });
export const conflict = (msg, data) => new Boom(msg, { statusCode: 409, data });
export const tooManyRequests = (msg, data) => new Boom(msg, { statusCode: 429, data });
export const internal = (msg, data) => new Boom(msg, { statusCode: 500, data });
export const badImplementation = (msg, data) => new Boom(msg, { statusCode: 500, data });
export const badGateway = (msg, data) => new Boom(msg, { statusCode: 502, data });
export const serverUnavailable = (msg, data) => new Boom(msg, { statusCode: 503, data });
export const gatewayTimeout = (msg, data) => new Boom(msg, { statusCode: 504, data });

export default {
    Boom,
    isBoom,
    boomify,
    badRequest,
    unauthorized,
    forbidden,
    notFound,
    clientTimeout,
    conflict,
    tooManyRequests,
    internal,
    badImplementation,
    badGateway,
    serverUnavailable,
    gatewayTimeout
};
