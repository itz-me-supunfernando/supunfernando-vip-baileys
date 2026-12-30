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
import { EventEmitter } from 'node:events';
import { makePollQuizExtras } from '../../../lib/Utils/index.js';

describe('Poll & Quiz Extras', () => {
  it('attaches all poll, quiz, timed poll, collectVotes, and sendPollGame helpers', async () => {
    const sent: any[] = [];
    const mockSock = {
      ev: new EventEmitter(),
      user: { id: '94770000000@s.whatsapp.net' },
      sendMessage: async (jid: string, content: any) => {
        const msg = { key: { id: `MSG_${sent.length + 1}`, remoteJid: jid, fromMe: true }, message: content };
        sent.push(msg);
        return msg;
      }
    };

    const extras = makePollQuizExtras(mockSock);
    for (const fn of [
      'sendPoll',
      'getPollVotes',
      'sendQuiz',
      'getQuizResult',
      'sendTimedPoll',
      'openPolls',
      'sendImagePoll',
      'paginate',
      'disableButtons',
      'collectVotes',
      'sendPollGame'
    ]) {
      assert.equal(typeof (extras as any)[fn], 'function');
    }

    const res = await extras.sendPollGame(
      '123@s.whatsapp.net',
      [{ question: '2+2?', options: ['3', '4'], answer: 1, seconds: 0.01 }],
      { seconds: 0.01 }
    );
    assert.deepEqual(res.ranking, []);
    assert.equal(sent.length, 2);
  });
});
