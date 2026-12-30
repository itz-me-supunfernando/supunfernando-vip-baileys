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
/* baileys-1.1.1 Core — Fast BigInt-Backed 64-bit Long */

const TWO_PWR_32 = 4294967296;
const MASK_32 = 0xffffffffn;
const BIT_64 = 1n << 64n;
const SIGN_BIT = 1n << 63n;

export class Long {
    constructor(low = 0, high = 0, unsigned = false) {
        this.low = low | 0;
        this.high = high | 0;
        this.unsigned = Boolean(unsigned);
    }

    static isLong(obj) {
        return Boolean(obj && obj.__isLong__);
    }

    static fromBigInt(val, unsigned = false) {
        const u = BigInt.asUintN(64, val);
        return new Long(Number(u & MASK_32) | 0, Number((u >> 32n) & MASK_32) | 0, unsigned);
    }

    static fromNumber(value, unsigned = false) {
        if (Number.isNaN(value)) return unsigned ? Long.UZERO : Long.ZERO;
        if (!unsigned) {
            if (value <= -9223372036854775808) return Long.MIN_VALUE;
            if (value + 1 >= 9223372036854775808) return Long.MAX_VALUE;
        } else {
            if (value < 0) return Long.UZERO;
            if (value >= 18446744073709551616) return Long.MAX_UNSIGNED_VALUE;
        }
        if (value < 0) return Long.fromNumber(-value, unsigned).negate();
        return new Long((value % TWO_PWR_32) | 0, (value / TWO_PWR_32) | 0, unsigned);
    }

    static fromString(str, unsigned = false, radix = 10) {
        if (typeof unsigned === 'number') {
            radix = unsigned;
            unsigned = false;
        }
        if (!str || str.length === 0) throw new Error('empty string');
        if (radix === 10) {
            return Long.fromBigInt(BigInt(str), unsigned);
        }
        if (radix === 16) {
            return Long.fromBigInt(BigInt('0x' + str.replace(/^0x/i, '')), unsigned);
        }
        return Long.fromNumber(parseInt(str, radix), unsigned);
    }

    static fromValue(val, unsigned) {
        if (typeof val === 'number') return Long.fromNumber(val, unsigned);
        if (typeof val === 'string') return Long.fromString(val, unsigned);
        if (typeof val === 'bigint') return Long.fromBigInt(val, unsigned);
        if (val && typeof val === 'object') {
            return new Long(val.low, val.high, typeof unsigned === 'boolean' ? unsigned : val.unsigned);
        }
        return Long.ZERO;
    }

    static fromBits(lowBits, highBits, unsigned) {
        return new Long(lowBits, highBits, unsigned);
    }

    toBigInt() {
        const u = (BigInt(this.high >>> 0) << 32n) | BigInt(this.low >>> 0);
        if (!this.unsigned && (u & SIGN_BIT)) {
            return u - BIT_64;
        }
        return u;
    }

    toNumber() {
        if (this.unsigned) {
            return (this.high >>> 0) * TWO_PWR_32 + (this.low >>> 0);
        }
        return this.high * TWO_PWR_32 + (this.low >>> 0);
    }

    toInt() {
        return this.unsigned ? this.low >>> 0 : this.low;
    }

    toString(radix = 10) {
        return this.toBigInt().toString(radix);
    }

    negate() {
        return Long.fromBigInt(-this.toBigInt(), this.unsigned);
    }

    equals(other) {
        const o = Long.isLong(other) ? other : Long.fromValue(other, this.unsigned);
        return this.low === o.low && this.high === o.high;
    }

    isZero() {
        return this.low === 0 && this.high === 0;
    }

    toUnsigned() {
        return this.unsigned ? this : new Long(this.low, this.high, true);
    }

    toSigned() {
        return !this.unsigned ? this : new Long(this.low, this.high, false);
    }
}

Long.prototype.__isLong__ = true;
Long.ZERO = new Long(0, 0, false);
Long.UZERO = new Long(0, 0, true);
Long.ONE = new Long(1, 0, false);
Long.UONE = new Long(1, 0, true);
Long.NEG_ONE = new Long(-1, -1, false);
Long.MAX_VALUE = new Long(0xffffffff | 0, 0x7fffffff | 0, false);
Long.MAX_UNSIGNED_VALUE = new Long(0xffffffff | 0, 0xffffffff | 0, true);
Long.MIN_VALUE = new Long(0, 0x80000000 | 0, false);

export default Long;
