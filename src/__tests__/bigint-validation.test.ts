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
