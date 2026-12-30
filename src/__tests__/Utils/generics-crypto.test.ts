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
import {
  BufferJSON,
  Curve,
  generateMessageIDV2,
  getPremiumSticker,
  buildLottieStickerEnvelope
} from '../../../lib/Utils/index.js';

describe('Utils: Generics, Crypto & Premium Stickers', () => {
  it('serializes and revives Buffers with BufferJSON', () => {
    const original = { key: Buffer.from('hello-baileys') };
    const json = JSON.stringify(original, BufferJSON.replacer);
    const revived = JSON.parse(json, BufferJSON.reviver);
    assert.equal(Buffer.isBuffer(revived.key), true);
    assert.equal(revived.key.toString('utf8'), 'hello-baileys');
  });

  it('generates valid message IDs', () => {
    const id = generateMessageIDV2('94771234567@s.whatsapp.net');
    assert.equal(typeof id, 'string');
    assert.ok(id.length >= 16);
  });

  it('generates Curve25519 key pairs and signs/verifies payloads', () => {
    const kp = Curve.generateKeyPair();
    const msg = Buffer.from('verify-me');
    const sig = Curve.sign(kp.private, msg);
    assert.equal(Curve.verify(kp.public, msg, sig), true);
  });

  it('builds a valid Lottie premium sticker envelope', () => {
    const { sticker, number, isRandom } = getPremiumSticker(1);
    assert.equal(number, 1);
    assert.equal(isRandom, false);
    const env = buildLottieStickerEnvelope(sticker);
    assert.equal(env.lottieStickerMessage.message.stickerMessage.isLottie, true);
  });
});
