/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initAuthCreds, generateRegistrationId, signedKeyPair, Curve } from '../../../lib/Utils/index.js';

describe('Signal & Auth Credentials', () => {
  it('initializes valid Signal auth credentials', () => {
    const creds = initAuthCreds();
    assert.ok(creds.noiseKey?.public);
    assert.ok(creds.signedIdentityKey?.public);
    assert.ok(creds.signedPreKey?.keyPair?.public);
    assert.equal(typeof creds.registrationId, 'number');
    assert.equal(creds.registered, false);
  });

  it('generates registration IDs and signed pre-keys', () => {
    const regId = generateRegistrationId();
    assert.ok(regId > 0 && regId <= 16380);
    const identity = Curve.generateKeyPair();
    const spk = signedKeyPair(identity, 1);
    assert.equal(spk.keyId, 1);
    assert.ok(spk.signature.length > 0);
  });
});
