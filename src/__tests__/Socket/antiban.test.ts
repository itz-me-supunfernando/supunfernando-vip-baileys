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
