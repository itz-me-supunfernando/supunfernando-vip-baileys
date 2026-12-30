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
/* baileys-1.1.1 Core — Zero-Dependency Signal Protocol Engine */
import { randomInt } from 'node:crypto';
import {
    aesCbcDecrypt,
    aesCbcEncrypt,
    computeX25519Shared,
    deriveX25519PublicKey,
    generateX25519KeyPair,
    hmacSha256,
    sha512,
    xeddsaSign,
    xeddsaVerify
} from './crypto-primitives.js';
import { Reader, Writer } from './proto-codec.js';

export class SignalError extends Error {}

export class UntrustedIdentityKeyError extends SignalError {
    constructor(addr, identityKey) {
        super(`Untrusted identity key for ${addr}`);
        this.name = 'UntrustedIdentityKeyError';
        this.addr = addr;
        this.identityKey = identityKey;
    }
}

export class SessionError extends SignalError {
    constructor(message) {
        super(message);
        this.name = 'SessionError';
    }
}

export class MessageCounterError extends SessionError {
    constructor(message) {
        super(message);
        this.name = 'MessageCounterError';
    }
}

export class PreKeyError extends SessionError {
    constructor(message) {
        super(message);
        this.name = 'PreKeyError';
    }
}

const ensureBuffer = (v) => {
    if (Buffer.isBuffer(v)) return v;
    if (v instanceof Uint8Array) return Buffer.from(v.buffer, v.byteOffset, v.byteLength);
    throw new TypeError(`Expected Buffer/Uint8Array, got ${typeof v}`);
};

const prefixPublicKey = (rawPub) => {
    const b = ensureBuffer(rawPub);
    if (b.length === 33 && b[0] === 5) return b;
    if (b.length === 32) return Buffer.concat([Buffer.from([5]), b]);
    throw new Error(`Invalid public key length: ${b.length}`);
};

const stripPublicKey = (pub) => {
    const b = ensureBuffer(pub);
    if (b.length === 33 && b[0] === 5) return b.subarray(1);
    if (b.length === 32) return b;
    throw new Error(`Invalid public key length: ${b.length}`);
};

export const crypto = {
    encrypt(key, data, iv) {
        return aesCbcEncrypt(ensureBuffer(key), ensureBuffer(data), ensureBuffer(iv));
    },
    decrypt(key, data, iv) {
        return aesCbcDecrypt(ensureBuffer(key), ensureBuffer(data), ensureBuffer(iv));
    },
    calculateMAC(key, data) {
        return hmacSha256(ensureBuffer(key), ensureBuffer(data));
    },
    verifyMAC(data, key, mac, length) {
        const computed = hmacSha256(ensureBuffer(key), ensureBuffer(data));
        if (mac.length !== length || computed.length < length) {
            throw new Error('Bad MAC length');
        }
        if (!computed.subarray(0, length).equals(mac)) {
            throw new Error('Bad MAC');
        }
    },
    hash(data) {
        return sha512(ensureBuffer(data));
    },
    deriveSecrets(input, salt, info, chunks = 3) {
        const ikm = ensureBuffer(input);
        const s = ensureBuffer(salt);
        const inf = ensureBuffer(info);
        if (s.byteLength !== 32) throw new Error('Salt must be 32 bytes');
        const prk = hmacSha256(s, ikm);
        const out = [];
        let prev = Buffer.alloc(0);
        for (let i = 1; i <= chunks; i++) {
            const msg = Buffer.concat([prev, inf, Buffer.from([i])]);
            prev = hmacSha256(prk, msg);
            out.push(prev);
        }
        return out;
    }
};

export const curve = {
    generateKeyPair() {
        const kp = generateX25519KeyPair();
        return {
            privKey: kp.privKey,
            pubKey: prefixPublicKey(kp.pubKey)
        };
    },
    getPublicFromPrivateKey(privKey) {
        return prefixPublicKey(deriveX25519PublicKey(ensureBuffer(privKey)));
    },
    calculateAgreement(pubKey, privKey) {
        return computeX25519Shared(stripPublicKey(pubKey), ensureBuffer(privKey));
    },
    calculateSignature(privKey, message) {
        return xeddsaSign(ensureBuffer(privKey), ensureBuffer(message));
    },
    verifySignature(pubKey, message, signature, isInit = false) {
        if (!isInit && !pubKey) return false;
        return xeddsaVerify(stripPublicKey(pubKey), ensureBuffer(message), ensureBuffer(signature));
    }
};

export const keyhelper = {
    generateIdentityKeyPair() {
        return curve.generateKeyPair();
    },
    generateRegistrationId() {
        return randomInt(1, 16380);
    },
    generateSignedPreKey(identityKeyPair, signedKeyId) {
        if (!Number.isInteger(signedKeyId) || signedKeyId < 0) {
            throw new TypeError(`Invalid signedKeyId: ${signedKeyId}`);
        }
        const keyPair = curve.generateKeyPair();
        const signature = curve.calculateSignature(identityKeyPair.privKey, keyPair.pubKey);
        return { keyId: signedKeyId, keyPair, signature };
    },
    generatePreKey(keyId) {
        if (!Number.isInteger(keyId) || keyId < 0) {
            throw new TypeError(`Invalid keyId: ${keyId}`);
        }
        return { keyId, keyPair: curve.generateKeyPair() };
    }
};

export class ProtocolAddress {
    constructor(id, deviceId) {
        if (typeof id !== 'string') throw new TypeError('ProtocolAddress id must be a string');
        if (typeof deviceId !== 'number') throw new TypeError('ProtocolAddress deviceId must be a number');
        this.id = id;
        this.deviceId = deviceId;
    }

    static from(encoded) {
        const idx = encoded.lastIndexOf('.');
        if (idx === -1) throw new Error(`Invalid ProtocolAddress: ${encoded}`);
        return new ProtocolAddress(encoded.slice(0, idx), Number(encoded.slice(idx + 1)));
    }

    toString() {
        return `${this.id}.${this.deviceId}`;
    }

    equals(other) {
        return Boolean(other && other.id === this.id && other.deviceId === this.deviceId);
    }
}

// Wire-compatible WhisperMessage & PreKeyWhisperMessage codecs
export const WhisperMessage = {
    encode(msg) {
        const w = Writer.create();
        if (msg.ephemeralKey) w.uint32(10).bytes(msg.ephemeralKey);
        if (msg.counter !== undefined) w.uint32(16).uint32(msg.counter);
        if (msg.previousCounter !== undefined) w.uint32(24).uint32(msg.previousCounter);
        if (msg.ciphertext) w.uint32(34).bytes(msg.ciphertext);
        return w.finish();
    },
    decode(buf) {
        const r = Reader.create(buf);
        const out = {};
        while (r.pos < r.len) {
            const tag = r.uint32();
            switch (tag >>> 3) {
                case 1: out.ephemeralKey = Buffer.from(r.bytes()); break;
                case 2: out.counter = r.uint32(); break;
                case 3: out.previousCounter = r.uint32(); break;
                case 4: out.ciphertext = Buffer.from(r.bytes()); break;
                default: r.skipType(tag & 7); break;
            }
        }
        return out;
    }
};

export const PreKeyWhisperMessage = {
    encode(msg) {
        const w = Writer.create();
        if (msg.preKeyId !== undefined && msg.preKeyId !== null) w.uint32(8).uint32(msg.preKeyId);
        if (msg.baseKey) w.uint32(18).bytes(msg.baseKey);
        if (msg.identityKey) w.uint32(26).bytes(msg.identityKey);
        if (msg.message) w.uint32(34).bytes(msg.message);
        if (msg.registrationId !== undefined) w.uint32(40).uint32(msg.registrationId);
        if (msg.signedPreKeyId !== undefined) w.uint32(48).uint32(msg.signedPreKeyId);
        return w.finish();
    },
    decode(buf) {
        const r = Reader.create(buf);
        const out = {};
        while (r.pos < r.len) {
            const tag = r.uint32();
            switch (tag >>> 3) {
                case 1: out.preKeyId = r.uint32(); break;
                case 2: out.baseKey = Buffer.from(r.bytes()); break;
                case 3: out.identityKey = Buffer.from(r.bytes()); break;
                case 4: out.message = Buffer.from(r.bytes()); break;
                case 5: out.registrationId = r.uint32(); break;
                case 6: out.signedPreKeyId = r.uint32(); break;
                default: r.skipType(tag & 7); break;
            }
        }
        return out;
    }
};

const CURRENT_VERSION = 3;
const MAX_ARCHIVED_SESSIONS = 40;
const MAX_MESSAGE_KEYS = 2000;
const CHAIN_KEY_SEED = Buffer.from([1]);
const CHAIN_MSG_SEED = Buffer.from([2]);
const WHISPER_INFO = Buffer.from('WhisperText');
const RATCHET_INFO = Buffer.from('WhisperRatchet');
const MESSAGE_KEYS_INFO = Buffer.from('WhisperMessageKeys');

const bufToB64 = (b) => (b ? ensureBuffer(b).toString('base64') : undefined);
const b64ToBuf = (s) => (s ? Buffer.from(s, 'base64') : undefined);

export class SessionRecord {
    constructor() {
        this.sessions = {};
        this._version = 'v1';
    }

    static deserialize(data) {
        const obj = typeof data === 'string' ? JSON.parse(data) : data;
        const record = new SessionRecord();
        if (obj && obj._sessions) {
            for (const [k, s] of Object.entries(obj._sessions)) {
                record.sessions[k] = SessionRecord._hydrateSession(s);
            }
        } else if (obj && obj.sessions) {
            for (const [k, s] of Object.entries(obj.sessions)) {
                record.sessions[k] = SessionRecord._hydrateSession(s);
            }
        }
        return record;
    }

    static _hydrateSession(raw) {
        const s = {
            registrationId: raw.registrationId,
            currentRatchet: raw.currentRatchet ? {
                ephemeralKeyPair: {
                    pubKey: b64ToBuf(raw.currentRatchet.ephemeralKeyPair?.pubKey),
                    privKey: b64ToBuf(raw.currentRatchet.ephemeralKeyPair?.privKey)
                },
                lastRemoteEphemeralKey: b64ToBuf(raw.currentRatchet.lastRemoteEphemeralKey),
                previousCounter: raw.currentRatchet.previousCounter || 0,
                rootKey: b64ToBuf(raw.currentRatchet.rootKey)
            } : undefined,
            indexInfo: raw.indexInfo ? {
                baseKey: b64ToBuf(raw.indexInfo.baseKey),
                baseKeyType: raw.indexInfo.baseKeyType,
                closed: raw.indexInfo.closed,
                used: raw.indexInfo.used,
                created: raw.indexInfo.created,
                remoteIdentityKey: b64ToBuf(raw.indexInfo.remoteIdentityKey)
            } : undefined,
            pendingPreKey: raw.pendingPreKey ? {
                signedKeyId: raw.pendingPreKey.signedKeyId,
                baseKey: b64ToBuf(raw.pendingPreKey.baseKey),
                preKeyId: raw.pendingPreKey.preKeyId
            } : undefined,
            chains: {}
        };
        if (raw.chains) {
            for (const [ck, ch] of Object.entries(raw.chains)) {
                const msgKeys = {};
                if (ch.messageKeys) {
                    for (const [mk, mv] of Object.entries(ch.messageKeys)) {
                        msgKeys[mk] = b64ToBuf(mv);
                    }
                }
                s.chains[ck] = {
                    chainKey: {
                        counter: ch.chainKey.counter,
                        key: ch.chainKey.key ? b64ToBuf(ch.chainKey.key) : undefined
                    },
                    chainType: ch.chainType,
                    messageKeys: msgKeys
                };
            }
        }
        return s;
    }

    static _dehydrateSession(s) {
        const chains = {};
        for (const [ck, ch] of Object.entries(s.chains || {})) {
            const msgKeys = {};
            for (const [mk, mv] of Object.entries(ch.messageKeys || {})) {
                msgKeys[mk] = bufToB64(mv);
            }
            chains[ck] = {
                chainKey: {
                    counter: ch.chainKey.counter,
                    key: ch.chainKey.key ? bufToB64(ch.chainKey.key) : undefined
                },
                chainType: ch.chainType,
                messageKeys: msgKeys
            };
        }
        return {
            registrationId: s.registrationId,
            currentRatchet: s.currentRatchet ? {
                ephemeralKeyPair: {
                    pubKey: bufToB64(s.currentRatchet.ephemeralKeyPair?.pubKey),
                    privKey: bufToB64(s.currentRatchet.ephemeralKeyPair?.privKey)
                },
                lastRemoteEphemeralKey: bufToB64(s.currentRatchet.lastRemoteEphemeralKey),
                previousCounter: s.currentRatchet.previousCounter,
                rootKey: bufToB64(s.currentRatchet.rootKey)
            } : undefined,
            indexInfo: s.indexInfo ? {
                baseKey: bufToB64(s.indexInfo.baseKey),
                baseKeyType: s.indexInfo.baseKeyType,
                closed: s.indexInfo.closed,
                used: s.indexInfo.used,
                created: s.indexInfo.created,
                remoteIdentityKey: bufToB64(s.indexInfo.remoteIdentityKey)
            } : undefined,
            pendingPreKey: s.pendingPreKey ? {
                signedKeyId: s.pendingPreKey.signedKeyId,
                baseKey: bufToB64(s.pendingPreKey.baseKey),
                preKeyId: s.pendingPreKey.preKeyId
            } : undefined,
            chains
        };
    }

    serialize() {
        const _sessions = {};
        for (const [k, s] of Object.entries(this.sessions)) {
            _sessions[k] = SessionRecord._dehydrateSession(s);
        }
        return { _sessions, version: this._version };
    }

    haveOpenSession() {
        const s = this.getOpenSession();
        return Boolean(s && typeof s.registrationId === 'number');
    }

    getSession(key) {
        return this.sessions[ensureBuffer(key).toString('base64')];
    }

    getOpenSession() {
        for (const s of Object.values(this.sessions)) {
            if (s.indexInfo && s.indexInfo.closed === -1) return s;
        }
        return undefined;
    }

    setSession(session) {
        this.sessions[ensureBuffer(session.indexInfo.baseKey).toString('base64')] = session;
    }

    getSessions() {
        return Object.values(this.sessions).sort((a, b) => (b.indexInfo?.used || 0) - (a.indexInfo?.used || 0));
    }

    closeSession(session) {
        if (session.indexInfo.closed === -1) {
            session.indexInfo.closed = Date.now();
        }
    }

    openSession(session) {
        session.indexInfo.closed = -1;
    }

    removeOldSessions() {
        const keys = Object.keys(this.sessions);
        if (keys.length <= MAX_ARCHIVED_SESSIONS) return;
        const sorted = keys.sort((a, b) => (this.sessions[a].indexInfo?.used || 0) - (this.sessions[b].indexInfo?.used || 0));
        while (sorted.length > MAX_ARCHIVED_SESSIONS) {
            const oldest = sorted.shift();
            if (this.sessions[oldest]?.indexInfo?.closed !== -1) {
                delete this.sessions[oldest];
            }
        }
    }
}

const BASE_KEY_TYPE_OURS = 1;
const BASE_KEY_TYPE_THEIRS = 2;
const CHAIN_TYPE_SENDING = 1;
const CHAIN_TYPE_RECEIVING = 2;

export class SessionBuilder {
    constructor(storage, protocolAddress) {
        this.addr = protocolAddress;
        this.storage = storage;
    }

    async initOutgoing(device) {
        const fqAddr = this.addr.toString();
        const trusted = await this.storage.isTrustedIdentity(this.addr.id, device.identityKey);
        if (!trusted) {
            throw new UntrustedIdentityKeyError(this.addr.id, device.identityKey);
        }
        curve.verifySignature(device.identityKey, device.signedPreKey.publicKey, device.signedPreKey.signature, true);
        const baseKey = curve.generateKeyPair();
        const session = await this._initSession(true, baseKey, undefined, device.identityKey, device.preKey?.publicKey, device.signedPreKey.publicKey, device.registrationId);
        session.pendingPreKey = {
            signedKeyId: device.signedPreKey.keyId,
            baseKey: baseKey.pubKey,
            preKeyId: device.preKey?.keyId
        };
        let record = await this.storage.loadSession(fqAddr);
        if (!record) record = new SessionRecord();
        const open = record.getOpenSession();
        if (open) record.closeSession(open);
        record.setSession(session);
        record.removeOldSessions();
        await this.storage.storeSession(fqAddr, record);
    }

    async initIncoming(record, message) {
        const fqAddr = this.addr.toString();
        const trusted = await this.storage.isTrustedIdentity(fqAddr, message.identityKey);
        if (!trusted) {
            throw new UntrustedIdentityKeyError(fqAddr, message.identityKey);
        }
        if (record.getSession(message.baseKey)) return undefined;
        const preKeyPair = await this.storage.loadPreKey(message.preKeyId);
        if (message.preKeyId && !preKeyPair) {
            throw new PreKeyError('Invalid PreKey ID');
        }
        const signedPreKeyPair = await this.storage.loadSignedPreKey(message.signedPreKeyId);
        if (!signedPreKeyPair) {
            throw new PreKeyError('Missing SignedPreKey');
        }
        const open = record.getOpenSession();
        if (open) record.closeSession(open);
        const session = await this._initSession(false, preKeyPair, signedPreKeyPair, message.identityKey, message.baseKey, undefined, message.registrationId);
        record.setSession(session);
        return message.preKeyId;
    }

    async _initSession(isInitiator, ourEphemeralKey, ourSignedKey, theirIdentityPubKey, theirEphemeralPubKey, theirSignedPubKey, registrationId) {
        const ourIdentity = await this.storage.getOurIdentityKeyPair();
        if (isInitiator) {
            ourSignedKey = ourEphemeralKey;
        } else {
            theirSignedPubKey = theirEphemeralPubKey;
        }
        const hasSignedOnly = !ourEphemeralKey || !theirEphemeralPubKey;
        const sharedSecret = new Uint8Array(hasSignedOnly ? 32 * 4 : 32 * 5);
        sharedSecret.fill(0xff, 0, 32);
        const a1 = isInitiator
            ? curve.calculateAgreement(theirSignedPubKey, ourIdentity.privKey)
            : curve.calculateAgreement(theirIdentityPubKey, ourSignedKey.privKey);
        const a2 = isInitiator
            ? curve.calculateAgreement(theirIdentityPubKey, ourSignedKey.privKey)
            : curve.calculateAgreement(theirSignedPubKey, ourIdentity.privKey);
        const a3 = curve.calculateAgreement(theirSignedPubKey, ourSignedKey.privKey);
        sharedSecret.set(a1, 32);
        sharedSecret.set(a2, 64);
        sharedSecret.set(a3, 96);
        if (!hasSignedOnly) {
            const a4 = curve.calculateAgreement(theirEphemeralPubKey, ourEphemeralKey.privKey);
            sharedSecret.set(a4, 128);
        }

        const masterKey = crypto.deriveSecrets(Buffer.from(sharedSecret), Buffer.alloc(32), WHISPER_INFO, 2);
        const session = {
            registrationId,
            currentRatchet: {
                rootKey: masterKey[0],
                lastRemoteEphemeralKey: ensureBuffer(theirSignedPubKey),
                previousCounter: 0
            },
            indexInfo: {
                remoteIdentityKey: ensureBuffer(theirIdentityPubKey),
                closed: -1,
                used: Date.now(),
                created: Date.now()
            },
            chains: {}
        };
        if (isInitiator) {
            session.indexInfo.baseKey = ourEphemeralKey.pubKey;
            session.indexInfo.baseKeyType = BASE_KEY_TYPE_OURS;
            const sendingEphemeral = curve.generateKeyPair();
            session.currentRatchet.ephemeralKeyPair = sendingEphemeral;
            this._calculateSendingRatchet(session, theirSignedPubKey);
        } else {
            session.indexInfo.baseKey = ensureBuffer(theirEphemeralPubKey);
            session.indexInfo.baseKeyType = BASE_KEY_TYPE_THEIRS;
            session.currentRatchet.ephemeralKeyPair = ourSignedKey;
        }
        return session;
    }

    _calculateSendingRatchet(session, remoteKey) {
        const ratchet = session.currentRatchet;
        const shared = curve.calculateAgreement(remoteKey, ratchet.ephemeralKeyPair.privKey);
        const keys = crypto.deriveSecrets(shared, ratchet.rootKey, RATCHET_INFO, 2);
        session.chains[ratchet.ephemeralKeyPair.pubKey.toString('base64')] = {
            messageKeys: {},
            chainKey: { counter: -1, key: keys[1] },
            chainType: CHAIN_TYPE_SENDING
        };
        ratchet.rootKey = keys[0];
    }
}

export class SessionCipher {
    constructor(storage, protocolAddress) {
        this.addr = protocolAddress;
        this.storage = storage;
    }

    _encodeTupleByte(v1, v2) {
        return ((v1 << 4) | v2) & 0xff;
    }

    _decodeTupleByte(byte) {
        return [byte >> 4, byte & 0xf];
    }

    async getRecord() {
        const record = await this.storage.loadSession(this.addr.toString());
        return record || undefined;
    }

    async storeRecord(record) {
        record.removeOldSessions();
        await this.storage.storeSession(this.addr.toString(), record);
    }

    async hasOpenSession() {
        const record = await this.getRecord();
        return Boolean(record && record.haveOpenSession());
    }

    async closeOpenSession() {
        const record = await this.getRecord();
        if (record) {
            const open = record.getOpenSession();
            if (open) {
                record.closeSession(open);
                await this.storeRecord(record);
            }
        }
    }

    _fillMessageKeys(chain, counter) {
        if (chain.chainKey.counter >= counter) return;
        if (counter - chain.chainKey.counter > MAX_MESSAGE_KEYS) {
            throw new SessionError('Over 2000 messages into the future!');
        }
        if (!chain.chainKey.key) {
            throw new SessionError('Chain closed');
        }
        let key = chain.chainKey.key;
        while (chain.chainKey.counter < counter) {
            const msgKey = crypto.calculateMAC(key, CHAIN_MSG_SEED);
            chain.chainKey.counter += 1;
            chain.messageKeys[chain.chainKey.counter] = msgKey;
            key = crypto.calculateMAC(key, CHAIN_KEY_SEED);
        }
        chain.chainKey.key = key;
    }

    _calculateMAC(identityKey1, identityKey2, macKey, message) {
        const input = Buffer.concat([
            ensureBuffer(identityKey1),
            ensureBuffer(identityKey2),
            ensureBuffer(message)
        ]);
        return crypto.calculateMAC(macKey, input).subarray(0, 8);
    }

    async encrypt(data) {
        const buf = ensureBuffer(data);
        const ourIdentity = await this.storage.getOurIdentityKeyPair();
        const myRegId = await this.storage.getOurRegistrationId();
        const record = await this.getRecord();
        if (!record) throw new SessionError('No sessions');
        const session = record.getOpenSession();
        if (!session) throw new SessionError('No open session');
        const remoteIdKey = session.indexInfo.remoteIdentityKey;
        const trusted = await this.storage.isTrustedIdentity(this.addr.id, remoteIdKey);
        if (!trusted) throw new UntrustedIdentityKeyError(this.addr.id, remoteIdKey);

        const chain = session.chains[session.currentRatchet.ephemeralKeyPair.pubKey.toString('base64')];
        if (!chain || chain.chainType === CHAIN_TYPE_RECEIVING) {
            throw new SessionError('Tried to encrypt on a receiving chain');
        }
        this._fillMessageKeys(chain, chain.chainKey.counter + 1);
        const msgKey = chain.messageKeys[chain.chainKey.counter];
        delete chain.messageKeys[chain.chainKey.counter];
        const keys = crypto.deriveSecrets(msgKey, Buffer.alloc(32), MESSAGE_KEYS_INFO, 3);
        const iv = keys[2].subarray(0, 16);
        const ciphertext = crypto.encrypt(keys[0], buf, iv);

        const encodedMsg = WhisperMessage.encode({
            ephemeralKey: session.currentRatchet.ephemeralKeyPair.pubKey,
            counter: chain.chainKey.counter,
            previousCounter: session.currentRatchet.previousCounter,
            ciphertext
        });
        const versionByte = Buffer.from([this._encodeTupleByte(CURRENT_VERSION, CURRENT_VERSION)]);
        const msgWithVersion = Buffer.concat([versionByte, encodedMsg]);
        const mac = this._calculateMAC(ourIdentity.pubKey, remoteIdKey, keys[1], msgWithVersion);
        const finalWhisper = Buffer.concat([msgWithVersion, mac]);

        session.indexInfo.used = Date.now();
        await this.storeRecord(record);

        if (session.pendingPreKey) {
            const preKeyMsg = PreKeyWhisperMessage.encode({
                registrationId: myRegId,
                preKeyId: session.pendingPreKey.preKeyId,
                signedPreKeyId: session.pendingPreKey.signedKeyId,
                baseKey: session.pendingPreKey.baseKey,
                identityKey: ourIdentity.pubKey,
                message: finalWhisper
            });
            return {
                type: 3,
                body: Buffer.concat([versionByte, preKeyMsg]),
                registrationId: session.registrationId
            };
        }
        return {
            type: 1,
            body: finalWhisper,
            registrationId: session.registrationId
        };
    }

    async decryptWhisperMessage(data) {
        const buf = ensureBuffer(data);
        const record = await this.getRecord();
        if (!record) throw new SessionError('No session record');
        const sessions = record.getSessions();
        const errs = [];
        for (const session of sessions) {
            try {
                const clone = SessionRecord._hydrateSession(SessionRecord._dehydrateSession(session));
                const plaintext = await this._doDecryptWhisperMessage(buf, clone);
                record.sessions[ensureBuffer(clone.indexInfo.baseKey).toString('base64')] = clone;
                clone.indexInfo.used = Date.now();
                await this.storeRecord(record);
                return plaintext;
            } catch (e) {
                errs.push(e);
            }
        }
        throw errs[0] || new SessionError('No matching session');
    }

    async decryptPreKeyWhisperMessage(data) {
        const buf = ensureBuffer(data);
        const version = this._decodeTupleByte(buf[0])[0];
        if (version !== CURRENT_VERSION) throw new Error('Incompatible version');
        const preKeyMsg = PreKeyWhisperMessage.decode(buf.subarray(1));
        let record = await this.getRecord();
        if (!record) record = new SessionRecord();
        const builder = new SessionBuilder(this.storage, this.addr);
        const preKeyId = await builder.initIncoming(record, preKeyMsg);
        const session = record.getSession(preKeyMsg.baseKey);
        const plaintext = await this._doDecryptWhisperMessage(preKeyMsg.message, session);
        await this.storeRecord(record);
        if (preKeyId !== undefined) {
            await this.storage.removePreKey(preKeyId);
        }
        return plaintext;
    }

    async _doDecryptWhisperMessage(messageBytes, session) {
        const version = this._decodeTupleByte(messageBytes[0])[0];
        if (version !== CURRENT_VERSION) throw new Error('Incompatible version');
        const msgBuf = messageBytes.subarray(1, messageBytes.length - 8);
        const mac = messageBytes.subarray(messageBytes.length - 8);
        const msg = WhisperMessage.decode(msgBuf);
        const remoteIdKey = session.indexInfo.remoteIdentityKey;
        const ourIdentity = await this.storage.getOurIdentityKeyPair();
        const trusted = await this.storage.isTrustedIdentity(this.addr.id, remoteIdKey);
        if (!trusted) throw new UntrustedIdentityKeyError(this.addr.id, remoteIdKey);

        this._maybeStepRatchet(session, msg.ephemeralKey, msg.previousCounter);
        const chain = session.chains[msg.ephemeralKey.toString('base64')];
        if (!chain || chain.chainType === CHAIN_TYPE_SENDING) {
            throw new SessionError('Tried to decrypt on a sending chain');
        }
        this._fillMessageKeys(chain, msg.counter);
        const msgKey = chain.messageKeys[msg.counter];
        if (!msgKey) {
            throw new MessageCounterError(`Key used already or never filled for counter ${msg.counter}`);
        }
        delete chain.messageKeys[msg.counter];
        const keys = crypto.deriveSecrets(msgKey, Buffer.alloc(32), MESSAGE_KEYS_INFO, 3);
        const expectedMac = this._calculateMAC(remoteIdKey, ourIdentity.pubKey, keys[1], messageBytes.subarray(0, messageBytes.length - 8));
        if (!expectedMac.equals(mac)) {
            throw new Error('Bad MAC');
        }
        const iv = keys[2].subarray(0, 16);
        const plaintext = crypto.decrypt(keys[0], msg.ciphertext, iv);
        delete session.pendingPreKey;
        return plaintext;
    }

    _maybeStepRatchet(session, remoteKey, previousCounter) {
        const keyStr = remoteKey.toString('base64');
        if (session.chains[keyStr]) return;
        const ratchet = session.currentRatchet;
        const prevChain = session.chains[ratchet.lastRemoteEphemeralKey?.toString('base64')];
        if (prevChain) {
            this._fillMessageKeys(prevChain, previousCounter);
            delete prevChain.chainKey.key;
        }
        const sharedRecv = curve.calculateAgreement(remoteKey, ratchet.ephemeralKeyPair.privKey);
        const recvKeys = crypto.deriveSecrets(sharedRecv, ratchet.rootKey, RATCHET_INFO, 2);
        session.chains[keyStr] = {
            messageKeys: {},
            chainKey: { counter: -1, key: recvKeys[1] },
            chainType: CHAIN_TYPE_RECEIVING
        };
        ratchet.rootKey = recvKeys[0];

        const prevSendChain = session.chains[ratchet.ephemeralKeyPair.pubKey.toString('base64')];
        if (prevSendChain) {
            ratchet.previousCounter = prevSendChain.chainKey.counter;
            delete session.chains[ratchet.ephemeralKeyPair.pubKey.toString('base64')];
        }
        ratchet.ephemeralKeyPair = curve.generateKeyPair();
        const sharedSend = curve.calculateAgreement(remoteKey, ratchet.ephemeralKeyPair.privKey);
        const sendKeys = crypto.deriveSecrets(sharedSend, ratchet.rootKey, RATCHET_INFO, 2);
        session.chains[ratchet.ephemeralKeyPair.pubKey.toString('base64')] = {
            messageKeys: {},
            chainKey: { counter: -1, key: sendKeys[1] },
            chainType: CHAIN_TYPE_SENDING
        };
        ratchet.rootKey = sendKeys[0];
        ratchet.lastRemoteEphemeralKey = remoteKey;
    }
}

export const { encrypt, decrypt, calculateMAC, verifyMAC, hash, deriveSecrets } = crypto;
export const { generateKeyPair, getPublicFromPrivateKey, calculateAgreement, calculateSignature, verifySignature } = curve;

export default {
    SignalError,
    UntrustedIdentityKeyError,
    SessionError,
    MessageCounterError,
    PreKeyError,
    ProtocolAddress,
    SessionRecord,
    SessionBuilder,
    SessionCipher,
    WhisperMessage,
    PreKeyWhisperMessage,
    crypto,
    curve,
    keyhelper
};
