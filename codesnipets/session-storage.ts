import { createSessionStorage } from 'supunfernando-vip-baileys';

export async function initRedisSession() {
  const session = await createSessionStorage({
    driver: 'redis',
    uri: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    session: 'vip-bot-1',
    encryptionKey: process.env.SESSION_SECRET
  });

  return session;
}
