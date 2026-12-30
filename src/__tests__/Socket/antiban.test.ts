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
import { AntibanGuard, wrapSocket } from '../../../lib/Core/antiban.js';

describe('Socket AntibanGuard', () => {
  it('executes scheduled tasks immediately when disabled', async () => {
    const guard = new AntibanGuard({ enabled: false });
    const res = await guard.schedule(async () => 'ok');
    assert.equal(res, 'ok');
  });

  it('wraps socket sendMessage with rate limiting', async () => {
    let called = 0;
    const sock = {
      sendMessage: async (jid: string, content: any) => {
        called += 1;
        return { jid, content };
      }
    };
    wrapSocket(sock, { minDelayMs: 1, maxDelayMs: 2, maxPerMinute: 100 });
    const out = await sock.sendMessage('123@s.whatsapp.net', { text: 'hi' });
    assert.equal(called, 1);
    assert.equal(out.jid, '123@s.whatsapp.net');
  });
});
