// @ts-nocheck
/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
/* baileys-1.1.1 Utils — Meta AI Msmsg Bot Message Decryptor */
import { hkdfSync } from 'node:crypto';
import { proto } from '../../WAProto/index.js';
import { aesDecryptGCM } from './crypto.js';

export function decodeDecryptedMsmsgMessage(plaintext) {
    if (!plaintext || plaintext.length === 0) return null;
    try {
        return proto.Message.decode(plaintext);
    } catch {
        return { conversation: Buffer.from(plaintext).toString('utf8') };
    }
}

export async function decryptMsmsgBotMessage({ encPayload, encIv, messageSecret, messageId, botJid, senderJid }) {
    if (!encPayload || !encIv || !messageSecret) {
        throw new Error('Missing encrypted msmsg payload, iv, or messageSecret');
    }
    const aad = Buffer.from(`${messageId || ''}\0${senderJid || ''}\0${botJid || ''}`, 'utf8');
    const info = Buffer.from('Bot Message Secret', 'utf8');
    const key = Buffer.from(hkdfSync('sha256', Buffer.from(messageSecret), Buffer.alloc(32), info, 32));
    const decrypted = aesDecryptGCM(Buffer.from(encPayload), key, Buffer.from(encIv), aad);
    return decodeDecryptedMsmsgMessage(decrypted);
}
