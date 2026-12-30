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
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _PreNegotiatedDataChannel_association;
import { EventEmitter } from 'node:events';
import { SctpAssociation } from '../sctp/association.js';
export class PreNegotiatedDataChannel extends EventEmitter {
    constructor({ sendDtlsPayload, logger }) {
        super();
        _PreNegotiatedDataChannel_association.set(this, void 0);
        __classPrivateFieldSet(this, _PreNegotiatedDataChannel_association, new SctpAssociation({ sendDtlsPayload, logger }), "f");
        __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").on('connected', () => this.emit('open'));
        __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").on('message', (payload) => this.emit('message', payload));
        __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").on('error', (err) => this.emit('error', err));
    }
    start() { __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").start(); }
    close() { __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").close(); }
    getSendBacklog() { return __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").getSendBacklog(); }
    get readyState() { return __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").isConnected ? 'open' : 'connecting'; }
    handleDtlsPayload(plaintext) { __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").handleDtlsPayload(plaintext); }
    send(payload, isAudio = true) {
        __classPrivateFieldGet(this, _PreNegotiatedDataChannel_association, "f").send(Buffer.isBuffer(payload) ? payload : Buffer.from(payload), isAudio);
    }
}
_PreNegotiatedDataChannel_association = new WeakMap();
//# sourceMappingURL=pre-negotiated.js.map