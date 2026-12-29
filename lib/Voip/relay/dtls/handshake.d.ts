export class DtlsClient extends EventEmitter<[never]> {
    constructor({ sendDatagram, logger }: {
        sendDatagram: any;
        logger: any;
    });
    start(): void;
    close(): void;
    handleDatagram(datagram: any): void;
    get isConnected(): boolean;
    encryptApplicationData(plaintext: any): Buffer<ArrayBuffer>;
    decryptApplicationData(datagram: any): any[];
    #private;
}
export class DtlsServer extends EventEmitter<[never]> {
    constructor({ sendDatagram, logger }: {
        sendDatagram: any;
        logger: any;
    });
    startPassive(): void;
    close(): void;
    handleDatagram(datagram: any): void;
    get isConnected(): boolean;
    encryptApplicationData(plaintext: any): Buffer<ArrayBuffer>;
    decryptApplicationData(datagram: any): any[];
    #private;
}
import { EventEmitter } from 'node:events';
//# sourceMappingURL=handshake.d.ts.map