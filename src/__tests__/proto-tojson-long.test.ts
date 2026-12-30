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
import { proto } from '../../WAProto/index.js';

describe('Proto toObject & Long Conversion', () => {
  it('serializes StickerMessage fileLength cleanly', () => {
    const msg = proto.Message.StickerMessage.fromObject({
      fileLength: 78288,
      width: 64,
      height: 64,
      isLottie: true
    });
    const obj = proto.Message.StickerMessage.toObject(msg, { longs: String });
    assert.equal(obj.fileLength, '78288');
    assert.equal(obj.isLottie, true);
  });
});
