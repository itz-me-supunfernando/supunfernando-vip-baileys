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
/* baileys-1.1.1 Core — Native Crypto & Curve25519/XEdDSA Engine */
import {
    createCipheriv,
    createDecipheriv,
    createHash,
    createHmac,
    createPrivateKey,
    createPublicKey,
    diffieHellman,
    generateKeyPairSync,
    randomBytes
} from 'node:crypto';

const PRIME = (1n << 255n) - 19n;
const ORDER = (1n << 252n) + 27742317777372353535851937790883648493n;
const ED_D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
const SQRT_NEG_ONE = 19681161376707505956807079304988542015446066515923890162744021073123829784752n;
const BASE_Y = 46316835694926478169428394003475163141307993866256225615783033603165251855960n;
const BASE_X = 15112221349535400772501151409588531511454012693041857206046113283949847762202n;

const mod = (a, m = PRIME) => {
    const r = a % m;
    return r >= 0n ? r : r + m;
};

const modPow = (base, exp, m = PRIME) => {
    let res = 1n;
    let b = mod(base, m);
    let e = exp;
    while (e > 0n) {
        if (e & 1n) res = (res * b) % m;
        b = (b * b) % m;
        e >>= 1n;
    }
    return res;
};

const modInv = (a) => modPow(a, PRIME - 2n);

const leBytesToBigInt = (buf) => {
    let acc = 0n;
    for (let i = buf.length - 1; i >= 0; i--) {
        acc = (acc << 8n) | BigInt(buf[i]);
    }
    return acc;
};

const bigIntToLeBytes = (val, len) => {
    const out = Buffer.alloc(len);
    let v = val;
    for (let i = 0; i < len; i++) {
        out[i] = Number(v & 0xffn);
        v >>= 8n;
    }
    return out;
};

const ZERO_PT = [0n, 1n, 1n, 0n];
const BASE_PT = [BASE_X, BASE_Y, 1n, mod(BASE_X * BASE_Y)];

const edAdd = (p, q) => {
    const [X1, Y1, Z1, T1] = p;
    const [X2, Y2, Z2, T2] = q;
    const A = mod((Y1 - X1) * (Y2 - X2));
    const B = mod((Y1 + X1) * (Y2 + X2));
    const C = mod(2n * ED_D * T1 * T2);
    const Dd = mod(2n * Z1 * Z2);
    const E = B - A;
    const F = Dd - C;
    const G = Dd + C;
    const H = B + A;
    return [mod(E * F), mod(G * H), mod(F * G), mod(E * H)];
};

const edScalarMult = (pt, scalar) => {
    let r = ZERO_PT;
    let q = pt;
    let s = scalar;
    while (s > 0n) {
        if (s & 1n) r = edAdd(r, q);
        q = edAdd(q, q);
        s >>= 1n;
    }
    return r;
};

const encodeEdPoint = (pt) => {
    const zi = modInv(pt[2]);
    const x = mod(pt[0] * zi);
    const y = mod(pt[1] * zi);
    const out = bigIntToLeBytes(y, 32);
    if (x & 1n) out[31] |= 0x80;
    return out;
};

const decodeEdPoint = (bytes) => {
    const b = Buffer.from(bytes);
    const signBit = (b[31] & 0x80) >> 7;
    b[31] &= 0x7f;
    const y = leBytesToBigInt(b);
    if (y >= PRIME) return null;
    const y2 = mod(y * y);
    const u = mod(y2 - 1n);
    const v = mod(ED_D * y2 + 1n);
    const v3 = mod(v * v * v);
    const v7 = mod(v3 * v3 * v);
    let x = mod(u * v3 * modPow(mod(u * v7), (PRIME - 5n) / 8n));
    const check = mod(v * x * x);
    if (check !== u) {
        if (check === mod(-u)) x = mod(x * SQRT_NEG_ONE);
        else return null;
    }
    if ((x & 1n) !== BigInt(signBit)) {
        if (x === 0n) return null;
        x = PRIME - x;
    }
    return [x, y, 1n, mod(x * y)];
};

const clampScalarBytes = (raw) => {
    const s = Buffer.from(raw);
    s[0] &= 248;
    s[31] &= 127;
    s[31] |= 64;
    return s;
};

// PKCS8/SPKI DER prefixes for X25519
const X25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b656e04220420', 'hex');
const X25519_SPKI_PREFIX = Buffer.from('302a300506032b656e032100', 'hex');

export function generateX25519KeyPair() {
    const { publicKey, privateKey } = generateKeyPairSync('x25519');
    const privDer = privateKey.export({ format: 'der', type: 'pkcs8' });
    const pubDer = publicKey.export({ format: 'der', type: 'spki' });
    return {
        privKey: Buffer.from(privDer.subarray(-32)),
        pubKey: Buffer.from(pubDer.subarray(-32))
    };
}

export function deriveX25519PublicKey(privKey) {
    const keyObj = createPrivateKey({
        key: Buffer.concat([X25519_PKCS8_PREFIX, Buffer.from(privKey)]),
        format: 'der',
        type: 'pkcs8'
    });
    const pubDer = createPublicKey(keyObj).export({ format: 'der', type: 'spki' });
    return Buffer.from(pubDer.subarray(-32));
}

export function computeX25519Shared(pubKey, privKey) {
    const rawPub = pubKey.length === 33 && pubKey[0] === 5 ? pubKey.subarray(1) : pubKey;
    const privObj = createPrivateKey({
        key: Buffer.concat([X25519_PKCS8_PREFIX, Buffer.from(privKey)]),
        format: 'der',
        type: 'pkcs8'
    });
    const pubObj = createPublicKey({
        key: Buffer.concat([X25519_SPKI_PREFIX, Buffer.from(rawPub)]),
        format: 'der',
        type: 'spki'
    });
    return Buffer.from(diffieHellman({ privateKey: privObj, publicKey: pubObj }));
}

export function xeddsaSign(privKey, message) {
    const clamped = clampScalarBytes(privKey);
    let a = leBytesToBigInt(clamped);
    const A = edScalarMult(BASE_PT, a);
    const ABytes = encodeEdPoint(A);
    const signBit = (ABytes[31] & 0x80) !== 0;
    if (signBit) a = mod(-a, ORDER);
    const prefix = Buffer.alloc(32, 0xff);
    prefix[0] = 0xfe;
    const rHash = createHash('sha512')
        .update(prefix)
        .update(bigIntToLeBytes(a, 32))
        .update(message)
        .update(randomBytes(64))
        .digest();
    const r = mod(leBytesToBigInt(rHash), ORDER);
    const RBytes = encodeEdPoint(edScalarMult(BASE_PT, r));
    const AClean = Buffer.from(ABytes);
    AClean[31] &= 0x7f;
    const hHash = createHash('sha512').update(RBytes).update(AClean).update(message).digest();
    const h = mod(leBytesToBigInt(hHash), ORDER);
    const s = mod(r + h * a, ORDER);
    const sig = Buffer.concat([RBytes, bigIntToLeBytes(s, 32)]);
    if (signBit) sig[63] |= 0x80;
    return sig;
}

export function xeddsaVerify(pubKey, message, signature) {
    const rawPub = pubKey.length === 33 && pubKey[0] === 5 ? pubKey.subarray(1) : pubKey;
    if (rawPub.length !== 32 || signature.length !== 64) return false;
    const u = leBytesToBigInt(rawPub) & ((1n << 255n) - 1n);
    if (u >= PRIME) return false;
    const uPlus1 = mod(u + 1n);
    if (uPlus1 === 0n) return false;
    const edY = mod((u - 1n) * modInv(uPlus1));
    const edPubBytes = bigIntToLeBytes(edY, 32);
    const A = decodeEdPoint(edPubBytes);
    if (!A) return false;

    const RBytes = signature.subarray(0, 32);
    const sBytes = Buffer.from(signature.subarray(32, 64));
    sBytes[31] &= 0x7f;
    const s = leBytesToBigInt(sBytes);
    if (s >= ORDER) return false;

    const R = decodeEdPoint(RBytes);
    if (!R) return false;

    const hHash = createHash('sha512').update(RBytes).update(edPubBytes).update(message).digest();
    const h = mod(leBytesToBigInt(hHash), ORDER);
    const sB = edScalarMult(BASE_PT, s);
    const hA = edScalarMult(A, h);
    const negHA = [mod(-hA[0]), hA[1], hA[2], mod(-hA[3])];
    const checkR = edAdd(sB, negHA);
    return encodeEdPoint(checkR).equals(RBytes);
}

export const aesCbcEncrypt = (key, data, iv) => {
    const cipher = createCipheriv('aes-256-cbc', key, iv);
    return Buffer.concat([cipher.update(data), cipher.final()]);
};

export const aesCbcDecrypt = (key, data, iv) => {
    const decipher = createDecipheriv('aes-256-cbc', key, iv);
    return Buffer.concat([decipher.update(data), decipher.final()]);
};

export const hmacSha256 = (key, data) => createHmac('sha256', key).update(data).digest();
export const sha512 = (data) => createHash('sha512').update(data).digest();
export const sha256 = (data) => createHash('sha256').update(data).digest();
