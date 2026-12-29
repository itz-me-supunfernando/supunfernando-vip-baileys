export class SctpAssociation extends EventEmitter<[never]> {
    constructor({ sendDtlsPayload, logger }: {
        sendDtlsPayload: any;
        logger: any;
    });
    start(): void;
    close(): void;
    get isConnected(): boolean;
    getSendBacklog(): {
        queued: number;
        queuedAudio: number;
        queuedVideo: number;
        inFlight: number;
        retransmits: number;
        videoFlushes: number;
    };
    send(payload: any, isAudio?: boolean): void;
    handleDtlsPayload(plaintext: any): void;
    #private;
}
import { EventEmitter } from 'node:events';
//# sourceMappingURL=association.d.ts.map