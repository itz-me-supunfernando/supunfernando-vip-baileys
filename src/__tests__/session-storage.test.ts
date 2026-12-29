import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createSessionStorage, sealAuthRecord, unsealAuthRecord } from '../../lib/Utils/index.js';

describe('Session Storage & AES-256-GCM Encryption', () => {
  it('seals and unseals auth records with AES-256-GCM', () => {
    const secret = 'unit-test-secret';
    const payload = JSON.stringify({ key: 'value' });
    const sealed = sealAuthRecord(payload, secret);
    assert.equal(sealed.startsWith('v1:aes256gcm:'), true);
    assert.equal(unsealAuthRecord(sealed, secret), payload);
    assert.throws(() => unsealAuthRecord(sealed, 'wrong-secret'));
  });

  it('creates encrypted memory session storage with bindAutoSave', async () => {
    const session = await createSessionStorage({
      driver: 'memory',
      encryptionKey: 'unit-test-secret'
    });
    assert.equal(session.driver, 'memory');
    await session.state.keys.set({ session: { abc: { ok: true } } });
    const result = await session.state.keys.get('session', ['abc']);
    assert.deepEqual(result.abc, { ok: true });

    const ev = new EventEmitter();
    const unbind = session.bindAutoSave(ev);
    ev.emit('creds.update', {});
    unbind();
  });
});
