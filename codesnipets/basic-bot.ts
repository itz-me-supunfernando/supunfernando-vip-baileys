import makeWASocket, { DisconnectReason, createSessionStorage } from 'supunfernando-vip-baileys';

async function startBot() {
  const session = await createSessionStorage({
    driver: 'sqlite',
    path: './auth.db',
    encryptionKey: process.env.SESSION_SECRET || 'change-me-in-production'
  });

  const sock = makeWASocket({
    auth: session.state,
    performanceMode: 'ultra-low-latency',
    antiban: { minDelayMs: 120, maxDelayMs: 420, maxPerMinute: 60 }
  });

  session.bindAutoSave(sock);

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as any)?.output?.statusCode;
      if (statusCode !== DisconnectReason.loggedOut) {
        startBot();
      }
    } else if (connection === 'open') {
      console.log('Bot connected!');
    }
  });
}

startBot();
