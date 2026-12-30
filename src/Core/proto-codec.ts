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
/* baileys-1.1.1 Core — Zero-Dependency Protobuf Minimal Runtime */
import { Long } from './long.js';

export class LongBits {
    constructor(lo, hi) {
        this.lo = lo >>> 0;
        this.hi = hi >>> 0;
    }

    static fromNumber(value) {
        if (value === 0) return LongBits.zero;
        const sign = value < 0;
        if (sign) value = -value;
        let lo = value >>> 0;
        let hi = ((value - lo) / 4294967296) >>> 0;
        if (sign) {
            hi = ~hi >>> 0;
            lo = ~lo >>> 0;
            if (++lo > 4294967295) {
                lo = 0;
                if (++hi > 4294967295) hi = 0;
            }
        }
        return new LongBits(lo, hi);
    }

    static from(value) {
        if (typeof value === 'number') return LongBits.fromNumber(value);
        if (typeof value === 'string' || value instanceof String) {
            return LongBits.from(Long.fromString(String(value)));
        }
        return value && (value.low || value.high)
            ? new LongBits(value.low >>> 0, value.high >>> 0)
            : LongBits.zero;
    }

    toNumber(unsigned) {
        if (!unsigned && this.hi >>> 31) {
            const lo = (~this.lo + 1) >>> 0;
            let hi = ~this.hi >>> 0;
            if (!lo) hi = (hi + 1) >>> 0;
            return -(lo + hi * 4294967296);
        }
        return this.lo + this.hi * 4294967296;
    }

    toLong(unsigned) {
        return new Long(this.lo | 0, this.hi | 0, Boolean(unsigned));
    }

    zzEncode() {
        const mask = this.hi >> 31;
        this.hi = (((this.hi << 1) | (this.lo >>> 31)) ^ mask) >>> 0;
        this.lo = ((this.lo << 1) ^ mask) >>> 0;
        return this;
    }

    zzDecode() {
        const mask = -(this.lo & 1);
        this.lo = (((this.lo >>> 1) | (this.hi << 31)) ^ mask) >>> 0;
        this.hi = ((this.hi >>> 1) ^ mask) >>> 0;
        return this;
    }

    length() {
        const p0 = this.lo;
        const p1 = ((this.lo >>> 28) | (this.hi << 4)) >>> 0;
        const p2 = this.hi >>> 24;
        if (p2 === 0) {
            if (p1 === 0) {
                return p0 < 16384 ? (p0 < 128 ? 1 : 2) : p0 < 2097152 ? 3 : 4;
            }
            return p1 < 16384 ? (p1 < 128 ? 5 : 6) : p1 < 2097152 ? 7 : 8;
        }
        return p2 < 128 ? 9 : 10;
    }
}

LongBits.zero = new LongBits(0, 0);
LongBits.zero.toNumber = () => 0;
LongBits.zero.zzEncode = LongBits.zero.zzDecode = function () { return this; };
LongBits.zero.length = () => 1;

const outOfRange = (reader, n) => new RangeError(`index out of range: ${reader.pos} + ${n || 1} > ${reader.len}`);

const readLongVarint = (reader) => {
    const bits = new LongBits(0, 0);
    let i = 0;
    if (reader.len - reader.pos > 4) {
        for (; i < 4; ++i) {
            bits.lo = (bits.lo | ((reader.buf[reader.pos] & 127) << (i * 7))) >>> 0;
            if (reader.buf[reader.pos++] < 128) return bits;
        }
        bits.lo = (bits.lo | ((reader.buf[reader.pos] & 127) << 28)) >>> 0;
        bits.hi = (bits.hi | ((reader.buf[reader.pos] & 127) >> 4)) >>> 0;
        if (reader.buf[reader.pos++] < 128) return bits;
        i = 0;
    } else {
        for (; i < 3; ++i) {
            if (reader.pos >= reader.len) throw outOfRange(reader);
            bits.lo = (bits.lo | ((reader.buf[reader.pos] & 127) << (i * 7))) >>> 0;
            if (reader.buf[reader.pos++] < 128) return bits;
        }
        bits.lo = (bits.lo | ((reader.buf[reader.pos++] & 127) << (i * 7))) >>> 0;
        return bits;
    }
    if (reader.len - reader.pos > 4) {
        for (; i < 5; ++i) {
            bits.hi = (bits.hi | ((reader.buf[reader.pos] & 127) << (i * 7 + 3))) >>> 0;
            if (reader.buf[reader.pos++] < 128) return bits;
        }
    } else {
        for (; i < 5; ++i) {
            if (reader.pos >= reader.len) throw outOfRange(reader);
            bits.hi = (bits.hi | ((reader.buf[reader.pos] & 127) << (i * 7 + 3))) >>> 0;
            if (reader.buf[reader.pos++] < 128) return bits;
        }
    }
    throw new Error('invalid varint encoding');
};

const readFixed32 = (buf, pos) => (buf[pos] | (buf[pos + 1] << 8) | (buf[pos + 2] << 16) | (buf[pos + 3] << 24)) >>> 0;
const writeFixed32 = (val, buf, pos) => {
    buf[pos] = val & 255;
    buf[pos + 1] = (val >>> 8) & 255;
    buf[pos + 2] = (val >>> 16) & 255;
    buf[pos + 3] = val >>> 24;
};

const writeVarint32 = (val, buf, pos) => {
    while (val > 127) {
        buf[pos++] = (val & 127) | 128;
        val >>>= 7;
    }
    buf[pos] = val;
};

const writeVarint64 = (val, buf, pos) => {
    while (val.hi) {
        buf[pos++] = (val.lo & 127) | 128;
        val.lo = ((val.lo >>> 7) | (val.hi << 25)) >>> 0;
        val.hi >>>= 7;
    }
    while (val.lo > 127) {
        buf[pos++] = (val.lo & 127) | 128;
        val.lo >>>= 7;
    }
    buf[pos++] = val.lo;
};

const writeBytes = (val, buf, pos) => {
    buf.set(val, pos);
};

class OpNode {
    constructor(fn, len, val) {
        this.fn = fn;
        this.len = len;
        this.val = val;
        this.next = undefined;
    }
}

class StateNode {
    constructor(writer) {
        this.head = writer.head;
        this.tail = writer.tail;
        this.len = writer.len;
        this.next = writer.states;
    }
}

export class Reader {
    constructor(buffer) {
        this.buf = buffer;
        this.pos = 0;
        this.len = buffer.length;
    }

    static create(buffer) {
        return Buffer.isBuffer(buffer) ? new BufferReader(buffer) : new Reader(buffer);
    }

    _slice(start, end) {
        return this.buf.subarray(start, end);
    }

    uint32() {
        let value = 4294967295;
        value = (this.buf[this.pos] & 127) >>> 0;
        if (this.buf[this.pos++] < 128) return value;
        value = (value | ((this.buf[this.pos] & 127) << 7)) >>> 0;
        if (this.buf[this.pos++] < 128) return value;
        value = (value | ((this.buf[this.pos] & 127) << 14)) >>> 0;
        if (this.buf[this.pos++] < 128) return value;
        value = (value | ((this.buf[this.pos] & 127) << 21)) >>> 0;
        if (this.buf[this.pos++] < 128) return value;
        value = (value | ((this.buf[this.pos] & 15) << 28)) >>> 0;
        if (this.buf[this.pos++] < 128) return value;
        if ((this.pos += 5) > this.len) {
            this.pos = this.len;
            throw outOfRange(this, 10);
        }
        return value;
    }

    int32() {
        return this.uint32() | 0;
    }

    sint32() {
        const value = this.uint32();
        return (value >>> 1) ^ -(value & 1) | 0;
    }

    bool() {
        return this.uint32() !== 0;
    }

    fixed32() {
        if (this.pos + 4 > this.len) throw outOfRange(this, 4);
        const v = readFixed32(this.buf, this.pos);
        this.pos += 4;
        return v;
    }

    sfixed32() {
        return this.fixed32() | 0;
    }

    float() {
        if (this.pos + 4 > this.len) throw outOfRange(this, 4);
        const dv = new DataView(this.buf.buffer, this.buf.byteOffset + this.pos, 4);
        this.pos += 4;
        return dv.getFloat32(0, true);
    }

    double() {
        if (this.pos + 8 > this.len) throw outOfRange(this, 8);
        const dv = new DataView(this.buf.buffer, this.buf.byteOffset + this.pos, 8);
        this.pos += 8;
        return dv.getFloat64(0, true);
    }

    int64() {
        return readLongVarint(this).toLong(false);
    }

    uint64() {
        return readLongVarint(this).toLong(true);
    }

    sint64() {
        return readLongVarint(this).zzDecode().toLong(false);
    }

    fixed64() {
        const lo = this.fixed32();
        const hi = this.fixed32();
        return new LongBits(lo, hi).toLong(true);
    }

    sfixed64() {
        const lo = this.fixed32();
        const hi = this.fixed32();
        return new LongBits(lo, hi).toLong(false);
    }

    bytes() {
        const length = this.uint32();
        const start = this.pos;
        const end = this.pos + length;
        if (end > this.len) throw outOfRange(this, length);
        this.pos = end;
        return this._slice(start, end);
    }

    string() {
        const bytes = this.bytes();
        return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('utf8');
    }

    skip(length) {
        if (typeof length === 'number') {
            if (this.pos + length > this.len) throw outOfRange(this, length);
            this.pos += length;
        } else {
            do {
                if (this.pos >= this.len) throw outOfRange(this);
            } while (this.buf[this.pos++] & 128);
        }
        return this;
    }

    skipType(wireType) {
        switch (wireType) {
            case 0: this.skip(); break;
            case 1: this.skip(8); break;
            case 2: this.skip(this.uint32()); break;
            case 3:
                while ((wireType = this.uint32() & 7) !== 4) this.skipType(wireType);
                break;
            case 5: this.skip(4); break;
            default: throw new Error(`invalid wire type ${wireType} at offset ${this.pos}`);
        }
        return this;
    }
}

export class BufferReader extends Reader {
    _slice(start, end) {
        return this.buf.subarray(start, end);
    }
    string() {
        const length = this.uint32();
        const start = this.pos;
        const end = this.pos + length;
        if (end > this.len) throw outOfRange(this, length);
        this.pos = end;
        return this.buf.toString('utf8', start, end);
    }
}

export class Writer {
    constructor() {
        this.len = 0;
        this.head = new OpNode(() => {}, 0, 0);
        this.tail = this.head;
        this.states = null;
    }

    static create() {
        return new BufferWriter();
    }

    static alloc(size) {
        return new Uint8Array(size);
    }

    _push(fn, len, val) {
        this.tail = this.tail.next = new OpNode(fn, len, val);
        this.len += len;
        return this;
    }

    uint32(value) {
        value = value >>> 0;
        const len = value < 128 ? 1 : value < 16384 ? 2 : value < 2097152 ? 3 : value < 268435456 ? 4 : 5;
        return this._push(writeVarint32, len, value);
    }

    int32(value) {
        return value < 0 ? this._push(writeVarint64, 10, LongBits.fromNumber(value)) : this.uint32(value);
    }

    sint32(value) {
        return this.uint32(((value << 1) ^ (value >> 31)) >>> 0);
    }

    uint64(value) {
        const bits = LongBits.from(value);
        return this._push(writeVarint64, bits.length(), bits);
    }

    int64(value) {
        return this.uint64(value);
    }

    sint64(value) {
        const bits = LongBits.from(value).zzEncode();
        return this._push(writeVarint64, bits.length(), bits);
    }

    bool(value) {
        return this._push((v, b, p) => { b[p] = v ? 1 : 0; }, 1, value ? 1 : 0);
    }

    fixed32(value) {
        return this._push(writeFixed32, 4, value >>> 0);
    }

    sfixed32(value) {
        return this.fixed32(value);
    }

    fixed64(value) {
        const bits = LongBits.from(value);
        return this._push(writeFixed32, 4, bits.lo)._push(writeFixed32, 4, bits.hi);
    }

    sfixed64(value) {
        return this.fixed64(value);
    }

    float(value) {
        const b = new Uint8Array(4);
        new DataView(b.buffer).setFloat32(0, value, true);
        return this._push(writeBytes, 4, b);
    }

    double(value) {
        const b = new Uint8Array(8);
        new DataView(b.buffer).setFloat64(0, value, true);
        return this._push(writeBytes, 8, b);
    }

    bytes(value) {
        const arr = typeof value === 'string' ? Buffer.from(value, 'base64') : value;
        const len = arr?.length || 0;
        this.uint32(len);
        return len ? this._push(writeBytes, len, arr) : this;
    }

    string(value) {
        const buf = Buffer.from(String(value), 'utf8');
        this.uint32(buf.length);
        return buf.length ? this._push(writeBytes, buf.length, buf) : this;
    }

    fork() {
        this.states = new StateNode(this);
        this.head = this.tail = new OpNode(() => {}, 0, 0);
        this.len = 0;
        return this;
    }

    reset() {
        if (this.states) {
            this.head = this.states.head;
            this.tail = this.states.tail;
            this.len = this.states.len;
            this.states = this.states.next;
        } else {
            this.head = this.tail = new OpNode(() => {}, 0, 0);
            this.len = 0;
        }
        return this;
    }

    ldelim() {
        const head = this.head;
        const tail = this.tail;
        const len = this.len;
        this.reset();
        if (len) {
            this.uint32(len);
            this.tail.next = head.next;
            this.tail = tail;
            this.len += len;
        } else {
            this.uint32(0);
        }
        return this;
    }

    finish() {
        const buf = Writer.alloc(this.len);
        let head = this.head.next;
        let pos = 0;
        while (head) {
            head.fn(head.val, buf, pos);
            pos += head.len;
            head = head.next;
        }
        return buf;
    }
}

export class BufferWriter extends Writer {
    finish() {
        const buf = Buffer.allocUnsafe(this.len);
        let head = this.head.next;
        let pos = 0;
        while (head) {
            head.fn(head.val, buf, pos);
            pos += head.len;
            head = head.next;
        }
        return buf;
    }
}

export const roots = {};

export const util = {
    Long,
    LongBits,
    emptyArray: Object.freeze([]),
    emptyObject: Object.freeze({}),
    recursionLimit: 100,
    newBuffer: (size) => Buffer.allocUnsafe(size),
    isString: (v) => typeof v === 'string' || v instanceof String,
    isInteger: (v) => typeof v === 'number' && (Number.isInteger ? Number.isInteger(v) : isFinite(v) && Math.floor(v) === v),
    isObject: (v) => Boolean(v && typeof v === 'object'),
    base64: {
        encode: (buf, start = 0, end = buf.length) => Buffer.from(buf.subarray(start, end)).toString('base64'),
        decode: (str, buf, offset = 0) => {
            const decoded = Buffer.from(str, 'base64');
            decoded.copy(buf, offset);
            return decoded.length;
        },
        length: (str) => Buffer.byteLength(str, 'base64')
    },
    oneOfGetter: (fieldNames) => {
        const fieldMap = {};
        for (let i = 0; i < fieldNames.length; ++i) fieldMap[fieldNames[i]] = 1;
        return function () {
            for (const key of Object.keys(this)) {
                if (fieldMap[key] === 1 && this[key] !== undefined && this[key] !== null) return key;
            }
            return undefined;
        };
    },
    oneOfSetter: (fieldNames) => function (value) {
        for (let i = 0; i < fieldNames.length; ++i) {
            if (fieldNames[i] !== value) delete this[fieldNames[i]];
        }
    },
    toJSONOptions: {
        longs: String,
        enums: String,
        bytes: String,
        json: true
    }
};

export function configure() {}

export default { Reader, BufferReader, Writer, BufferWriter, LongBits, roots, util, configure };
