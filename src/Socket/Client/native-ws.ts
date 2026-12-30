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
/* baileys-1.1.1 Core — Zero-Dependency RFC 6455 WebSocket Client */
import { EventEmitter } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import * as http from 'node:http';
import * as https from 'node:https';
import * as tls from 'node:tls';
import { createDeflateRaw, createInflateRaw } from 'node:zlib';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

export class NativeWebSocket extends EventEmitter {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;

    constructor(address, protocols, options = {}) {
        super();
        if (protocols && !Array.isArray(protocols) && typeof protocols === 'object') {
            options = protocols;
            protocols = undefined;
        }
        this.url = address instanceof URL ? address.href : String(address);
        this.readyState = NativeWebSocket.CONNECTING;
        this._socket = null;
        this._buffer = Buffer.alloc(0);
        this._fragments = [];
        this._fragOpcode = 0;
        this._fragCompressed = false;
        this._deflate = false;
        this._connect(options, protocols);
    }

    _connect(options, protocols) {
        const parsed = new URL(this.url);
        const isWss = parsed.protocol === 'wss:';
        const port = Number(parsed.port) || (isWss ? 443 : 80);
        const key = randomBytes(16).toString('base64');
        const headers = {
            ...(options.headers || {}),
            Connection: 'Upgrade',
            Upgrade: 'websocket',
            'Sec-WebSocket-Key': key,
            'Sec-WebSocket-Version': '13',
            'Sec-WebSocket-Extensions': 'permessage-deflate; client_max_window_bits'
        };
        if (protocols) {
            headers['Sec-WebSocket-Protocol'] = Array.isArray(protocols) ? protocols.join(', ') : protocols;
        }

        const reqOpts = {
            hostname: parsed.hostname,
            port,
            path: `${parsed.pathname || '/'}${parsed.search || ''}`,
            method: 'GET',
            headers,
            agent: options.agent,
            timeout: options.handshakeTimeout || 15_000
        };

        const transport = isWss ? https : http;
        const req = transport.request(reqOpts);
        this._req = req;

        req.on('upgrade', (res, socket, head) => {
            const expected = createHash('sha1').update(key + WS_GUID).digest('base64');
            if (res.headers['sec-websocket-accept'] !== expected) {
                socket.destroy();
                this._fail(new Error('Invalid Sec-WebSocket-Accept header'));
                return;
            }
            const ext = String(res.headers['sec-websocket-extensions'] || '');
            this._deflate = ext.includes('permessage-deflate');
            this._socket = socket;
            this.readyState = NativeWebSocket.OPEN;

            socket.setNoDelay(true);
            socket.on('data', (chunk) => this._onData(chunk));
            socket.on('close', () => {
                if (this.readyState !== NativeWebSocket.CLOSED) {
                    this.readyState = NativeWebSocket.CLOSED;
                    this.emit('close', 1006, Buffer.alloc(0));
                }
            });
            socket.on('error', (err) => this.emit('error', err));

            this.emit('open');
            if (head && head.length > 0) this._onData(head);
        });

        req.on('response', (res) => {
            this._fail(new Error(`Unexpected server response: ${res.statusCode}`));
        });
        req.on('timeout', () => {
            req.destroy(new Error('WebSocket handshake timeout'));
        });
        req.on('error', (err) => this._fail(err));
        req.end();
    }

    _fail(err) {
        if (this.readyState === NativeWebSocket.CLOSED) return;
        this.readyState = NativeWebSocket.CLOSED;
        this.emit('error', err);
        this.emit('close', 1006, Buffer.alloc(0));
    }

    _onData(chunk) {
        this._buffer = this._buffer.length ? Buffer.concat([this._buffer, chunk]) : chunk;
        while (this._buffer.length >= 2) {
            const b0 = this._buffer[0];
            const b1 = this._buffer[1];
            const fin = (b0 & 0x80) !== 0;
            const rsv1 = (b0 & 0x40) !== 0;
            const opcode = b0 & 0x0f;
            const masked = (b1 & 0x80) !== 0;
            let payloadLen = b1 & 0x7f;
            let offset = 2;

            if (payloadLen === 126) {
                if (this._buffer.length < 4) return;
                payloadLen = this._buffer.readUInt16BE(2);
                offset = 4;
            } else if (payloadLen === 127) {
                if (this._buffer.length < 10) return;
                payloadLen = Number(this._buffer.readBigUInt64BE(2));
                offset = 10;
            }

            const maskOffset = offset;
            if (masked) offset += 4;
            if (this._buffer.length < offset + payloadLen) return;

            let payload = this._buffer.subarray(offset, offset + payloadLen);
            this._buffer = this._buffer.subarray(offset + payloadLen);

            if (masked) {
                const mask = this._buffer.subarray(maskOffset, maskOffset + 4);
                payload = Buffer.from(payload);
                for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
            }

            this._handleFrame(fin, rsv1, opcode, payload);
        }
    }

    _handleFrame(fin, rsv1, opcode, payload) {
        if (opcode === 0x08) {
            const code = payload.length >= 2 ? payload.readUInt16BE(0) : 1005;
            const reason = payload.length > 2 ? payload.subarray(2) : Buffer.alloc(0);
            if (this.readyState === NativeWebSocket.OPEN) {
                this._sendFrame(0x08, payload.subarray(0, 2));
            }
            this.readyState = NativeWebSocket.CLOSED;
            this._socket?.end();
            this.emit('close', code, reason);
            return;
        }
        if (opcode === 0x09) {
            this._sendFrame(0x0a, payload);
            this.emit('ping', payload);
            return;
        }
        if (opcode === 0x0a) {
            this.emit('pong', payload);
            return;
        }

        if (opcode !== 0x00) {
            this._fragOpcode = opcode;
            this._fragCompressed = rsv1 && this._deflate;
            this._fragments = [payload];
        } else {
            this._fragments.push(payload);
        }

        if (!fin) return;

        const full = this._fragments.length === 1 ? this._fragments[0] : Buffer.concat(this._fragments);
        const op = this._fragOpcode;
        const compressed = this._fragCompressed;
        this._fragments = [];
        this._fragOpcode = 0;
        this._fragCompressed = false;

        if (compressed) {
            const inf = createInflateRaw();
            const chunks = [];
            inf.on('data', (c) => chunks.push(c));
            inf.on('end', () => {
                const raw = Buffer.concat(chunks);
                this.emit('message', op === 1 ? raw.toString('utf8') : raw, op === 2);
            });
            inf.on('error', (err) => this.emit('error', err));
            inf.end(Buffer.concat([full, Buffer.from([0x00, 0x00, 0xff, 0xff])]));
        } else {
            this.emit('message', op === 1 ? full.toString('utf8') : full, op === 2);
        }
    }

    _sendFrame(opcode, data) {
        if (!this._socket || this.readyState !== NativeWebSocket.OPEN) return;
        const payload = Buffer.isBuffer(data) ? data : Buffer.from(data);
        const len = payload.length;
        const headerLen = len < 126 ? 2 : len < 65536 ? 4 : 10;
        const frame = Buffer.allocUnsafe(headerLen + 4 + len);
        frame[0] = 0x80 | opcode;
        if (len < 126) {
            frame[1] = 0x80 | len;
        } else if (len < 65536) {
            frame[1] = 0x80 | 126;
            frame.writeUInt16BE(len, 2);
        } else {
            frame[1] = 0x80 | 127;
            frame.writeBigUInt64BE(BigInt(len), 2);
        }
        const mask = randomBytes(4);
        mask.copy(frame, headerLen);
        const dataOffset = headerLen + 4;
        for (let i = 0; i < len; i++) {
            frame[dataOffset + i] = payload[i] ^ mask[i & 3];
        }
        this._socket.write(frame);
    }

    send(data, opts, cb) {
        if (typeof opts === 'function') {
            cb = opts;
            opts = {};
        }
        if (this.readyState !== NativeWebSocket.OPEN) {
            const err = new Error('WebSocket is not open');
            if (cb) cb(err);
            return;
        }
        const isBinary = typeof data !== 'string';
        const buf = isBinary ? (Buffer.isBuffer(data) ? data : Buffer.from(data)) : Buffer.from(data, 'utf8');
        this._sendFrame(isBinary ? 0x02 : 0x01, buf);
        if (cb) cb();
    }

    ping(data = Buffer.alloc(0)) {
        if (this.readyState === NativeWebSocket.OPEN) {
            this._sendFrame(0x09, Buffer.isBuffer(data) ? data : Buffer.from(data));
        }
    }

    close(code = 1000, reason = '') {
        if (this.readyState === NativeWebSocket.CLOSED || this.readyState === NativeWebSocket.CLOSING) return;
        this.readyState = NativeWebSocket.CLOSING;
        const reasonBuf = Buffer.from(String(reason || ''), 'utf8');
        const payload = Buffer.allocUnsafe(2 + reasonBuf.length);
        payload.writeUInt16BE(code, 0);
        reasonBuf.copy(payload, 2);
        this._sendFrame(0x08, payload);
        this._socket?.end();
    }

    terminate() {
        this.readyState = NativeWebSocket.CLOSED;
        this._req?.destroy();
        this._socket?.destroy();
    }
}

export default NativeWebSocket;
