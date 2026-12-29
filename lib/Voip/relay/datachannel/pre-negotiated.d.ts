export class PreNegotiatedDataChannel extends EventEmitter<[never]> {
    constructor({ sendDtlsPayload, logger }: {
        sendDtlsPayload: any;
        logger: any;
    });
    start(): void;
    close(): void;
    getSendBacklog(): {
        queued: number;
        queuedAudio: number;
        queuedVideo: number;
        inFlight: number;
        retransmits: number;
        videoFlushes: number;
    };
    get readyState(): "open" | "connecting";
    handleDtlsPayload(plaintext: any): void;
    send(payload: any, isAudio?: boolean): void;
    #private;
}
import { EventEmitter } from 'node:events';
//# sourceMappingURL=pre-negotiated.d.ts.map