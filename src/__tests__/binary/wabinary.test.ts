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
  encodeBinaryNode,
  decodeBinaryNode,
  jidEncode,
  jidDecode,
  isJidGroup,
  isJidNewsletter,
  getBinaryNodeChild
} from '../../../lib/WABinary/index.js';

describe('WABinary & JID Utilities', () => {
  it('encodes and decodes JIDs accurately', () => {
    const jid = jidEncode('94771234567', 's.whatsapp.net');
    assert.equal(jid, '94771234567@s.whatsapp.net');
    const decoded = jidDecode(jid);
    assert.equal(decoded?.user, '94771234567');
    assert.equal(decoded?.server, 's.whatsapp.net');
    assert.equal(isJidGroup('120363000000000000@g.us'), true);
    assert.equal(isJidNewsletter('120363000000000000@newsletter'), true);
  });

  it('roundtrips BinaryNode encode and decode', async () => {
    const node = {
      tag: 'iq',
      attrs: { id: 'test-1', type: 'get', xmlns: 'w:p' },
      content: [{ tag: 'ping', attrs: {} }]
    };
    const encoded = encodeBinaryNode(node);
    const decoded = await decodeBinaryNode(encoded);
    assert.equal(decoded.tag, 'iq');
    assert.equal(decoded.attrs.id, 'test-1');
    const child = getBinaryNodeChild(decoded, 'ping');
    assert.equal(child?.tag, 'ping');
  });
});
