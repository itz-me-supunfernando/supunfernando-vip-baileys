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

describe('BigInt & Long Validation', () => {
  it('handles 64-bit timestamps on WebMessageInfo', () => {
    const ts = 1796703563;
    const msg = proto.WebMessageInfo.fromObject({
      key: { remoteJid: '123@s.whatsapp.net', fromMe: true, id: 'ABC' },
      messageTimestamp: ts
    });
    assert.equal(Number(msg.messageTimestamp), ts);
  });
});
