<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&height=220&color=0:ff6b6b,40:f06595,100:845ef7&text=supunfernando-vip-baileys&fontAlignY=40&fontSize=36&fontColor=ffffff&desc=All-in-One%20Modern%20WhatsApp%20Web%20API%20for%20Production%20Bots&descAlignY=60&descSize=16" alt="Header Banner" />

<br/>

<a href="https://supunofc.site">
  <kbd>
    <img src="https://i.ibb.co/DgsW9Whf/file-000000005ad481fa850ebacefc504e9c.png" alt="WhatsApp Baileys 2026" width="720" />
  </kbd>
</a>

<br/><br/>

# 🧑‍💻 supunfernando-vip-baileys 🇱🇰

<p>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" />
  <img src="https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white" />
  <img src="https://img.shields.io/badge/MessageBuilder-v4.7-7F5AF0?style=for-the-badge" />
  <img src="https://img.shields.io/badge/VoIP-Audio%20%26%20Video-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AIRich-HTML%20%26%20A2UI-9cf?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Private%20Relay-sPR-FF4500?style=for-the-badge" />
  <img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge" />
</p>

<p>
  <img src="https://img.shields.io/badge/version-0.0.7-25D366?style=flat-square" />
  <img src="https://img.shields.io/badge/module-ESM-303846?style=flat-square" />
  <img src="https://img.shields.io/badge/maintained%20by-Mr.%20Supun%20Fernando-black?style=flat-square" />
</p>

**Next-generation, all-in-one WhatsApp Multi-Device automation engine — no browser required for core messaging.**  
High-performance ESM-first Baileys protocol toolkit featuring **Pairing Code & QR Auth**, **Terminal HUD Connect Banner**, **MessageBuilder v4.7 (`MB`)**, **AIRich & HTML Mini Apps**, **CFC-CCH v2.0.0**, **Private Relay (`sPR`)**, **Group Chat Themes**, **Channel Status Stories**, **VoIP Audio/Video/Screen-Share Calls**, **Voice Recognition**, **Multi-DB Auth**, and **Account Health Signals**.

<br/>

</div>

---

## 📑 Table of Contents

- [🆕 What's New in v0.0.14 (Usage Examples)](#-whats-new-in-v0014-usage-examples)
- [✨ Overview](#-overview)
- [📦 Installation & Imports](#-installation--imports)
- [🔑 Authentication & Connection](#-authentication--connection)
  - [1. Basic Connection & Auto-Reconnect](#1-basic-connection--auto-reconnect)
  - [2. Pairing Code Authentication](#2-pairing-code-authentication)
  - [3. Terminal Connect Banner](#3-terminal-connect-banner)
- [⚙️ Configuration Options](#️-configuration-options)
- [🗄️ Multi-Database Auth States & Store](#️-multi-database-auth-states--store)
- [📡 Event Handling & LID / PN Addressing](#-event-handling--lid--pn-addressing)
- [✉️ Sending & Receiving Messages](#️-sending--receiving-messages)
  - [Text, Mentions & Replies](#text-mentions--replies)
  - [Media Messages & Optional Media Libraries](#media-messages--optional-media-libraries)
  - [Downloading Received Media & View-Once](#downloading-received-media--view-once)
  - [Reactions, Editing, Deleting & Pinning](#reactions-editing-deleting--pinning)
  - [Interactive CTA Rows, Lists, Audio Stickers & Chat Shortcuts](#interactive-cta-rows-lists-audio-stickers--chat-shortcuts)
  - [Polls & Photo Polls](#polls--photo-polls)
  - [Albums & Paired Image+Video](#albums--paired-imagevideo)
  - [Location, Contacts, Sticker Packs & Songs](#location-contacts-sticker-packs--songs)
  - [Rich Link Cards, External Ad Reply & Split Payments](#rich-link-cards-external-ad-reply--split-payments)
- [🎨 MessageBuilder v4.7 (`MB`)](#-messagebuilder-v47-mb)
  - [Buttons, Native Flow & Carousels](#buttons-native-flow--carousels)
  - [AIRich, A2UI Cards & HTML Mini Apps](#airich-a2ui-cards--html-mini-apps)
- [📦 CFC-CCH v2.0.0 (`cfc`)](#-cfc-cch-v200-cfc)
- [🕶️ Private Relay (`sPR` / `sendPrivateRelay`)](#️-private-relay-spr--sendprivaterelay)
- [🖼️ WhatsApp Web Screenshot (`conn.wweb`)](#️-whatsapp-web-screenshot-connwweb)
- [📢 Status, Status Stickers & Group Status](#-status-status-stickers--group-status)
- [👥 Group Management, Group Theme & Communities](#-group-management-group-theme--communities)
- [📰 Newsletters (Channels) & Channel Status](#-newsletters-channels--channel-status)
- [📞 VoIP Audio, Video & Screen-Share Calls](#-voip-audio-video--screen-share-calls)
- [🎤 Voice Recognition (`voiceRecognition`)](#-voice-recognition-voicerecognition)
- [🆔 Username, Profile, Privacy & Business](#-username-profile-privacy--business)
- [⏰ Scheduled Messages & Modern WA Message API](#-scheduled-messages--modern-wa-message-api)
- [🛡️ Account Health Signals & Version Updates](#️-account-health-signals--version-updates)
- [🌐 Community & Support](#-community--support)
- [📄 License](#-license)

---

## ✨ Overview

**`supunfernando-vip-baileys`** is an unofficial, ESM-first WhatsApp Multi-Device library for Node.js maintained by **Mr. Supun Fernando**. It communicates directly with WhatsApp Web servers over WebSocket and Noise encryption without requiring a headless browser for messaging, while packing modern protocol extensions and integrated builders out of the box.

| Area | Included Capabilities |
|---|---|
| **Connection & Auth** | Multi-Device WebSocket, QR & 8-char custom pairing codes, built-in `autoReconnect`, `waitForConnection`, `getConnectionHealth`, `ping`, HUD Connect Banner |
| **Session Storage** | Multi-file, Single-file, SQLite (`node:sqlite` zero-dep or `better-sqlite3`), PostgreSQL, MySQL, MongoDB, Redis, NekoDB, Cache-Manager, In-Memory Store |
| **Messaging** | Text, media, `interactiveRows` CTA buttons, native `list`, `audioSticker`, `chatTheme`, `sendAlbum`, `sendFakeContact`, `sendPollVote`, `sendHtml` / `sendRichHtml`, split payments |
| **MessageBuilder v4.7** | Integrated `MB` (`Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit`), A2UI widgets, HTML mini-apps |
| **CFC-CCH v2.0.0** | API-free local group history bundle builder (`cfc(sock).builder()`) with text, images, raw protos, and reactions |
| **Private Relay (`sPR`)** | Selective group delivery (`include` / `exclude` targets, device-mode filtering, `resetGroupSenderKey`) |
| **WhatsApp Web (`wweb`)** | Puppeteer-powered chat/home screenshot helper via `sock.wweb` |
| **Status & Stickers** | Styled statuses, `sendStatus` (close friends audience), status stickers, Group Status, Custom Audience |
| **Groups & Communities** | Full group admin + `groupParticipantsAdd`/`Remove`/`Promote`/`Demote`/`Approve`/`Reject`, `sock.groupTheme()`, chat/app themes & wallpapers, communities |
| **Channels (Newsletters)** | Full `newsletter*` + `channel*` APIs, directory search, reactions, polls, pinning, insights, and Channel Status Stories |
| **VoIP Calling** | Built-in WebAssembly + WebRTC VoIP engine (`makeVoipClient`, `SupunVoipJs`) with audio/video playlists & screen sharing |
| **Voice Recognition** | Built-in `voiceRecognition` middleware with wake-phrase & quoted-message activation (`voice.command`) |
| **Addressing & Health** | JID aliases (`jidAliases`, `resolveJid`, `normalizeGroupJid`, `normalizeNewsletterJid`), `checkNumber`, `filterOptInRecipients`, device link events (`devices.link`/`devices.unlink`), reachout/cap telemetry |

> ⚡ **Node.js ≥ 20 is required.** This package is **ESM-first** (`"type": "module"`). Use `import` syntax rather than `require()`.

> ⚠️ **Disclaimer:** This is an unofficial WhatsApp Web API library and is not affiliated with, authorized by, or endorsed by WhatsApp or Meta. Use responsibly and follow WhatsApp's Terms of Service.

---

## 📦 Installation & Imports

```bash
# Using pnpm (Recommended)
pnpm add supunfernando-vip-baileys

# Using npm
npm install supunfernando-vip-baileys

# Using yarn
yarn add supunfernando-vip-baileys
```

### Importing the Socket & Integrated Utilities

```javascript
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    MB,
    Button,
    ButtonV2,
    Carousel,
    AIRich,
    Toolkit,
    cfc,
    sPR,
    makeVoipClient
} from 'supunfernando-vip-baileys'
```

> 💡 **MessageBuilder v4.7 is built in.** You do not need to install any separate builder package.

---

## 🔑 Authentication & Connection

### 1. Basic Connection & Auto-Reconnect

```javascript
import makeWASocket, {
    makeWASocketWithLatestVersion,
    useMultiFileAuthState,
    DisconnectReason
} from 'supunfernando-vip-baileys'
import pino from 'pino'

const { state, saveCreds } = await useMultiFileAuthState('./session')

// Option A: Auto-reconnecting socket with backoff & health helpers
const sock = await makeWASocketWithLatestVersion({
    auth: state,
    logger: pino({ level: 'silent' }),
    autoReconnect: true,
    reconnectInitialDelayMs: 1000,
    reconnectMaxDelayMs: 30000,
    maxReconnectAttempts: Infinity,
    jidAliases: {
        owner: '94712345678'
    }
})

sock.ev.on('creds.update', saveCreds)
sock.onConnected(() => console.log('✅ Connected:', sock.getConnectionHealth()))
await sock.waitForConnection()
await sock.ping()
```

### 2. Pairing Code Authentication

Pair via phone number without scanning a QR code (supports optional 8-character custom codes):

```javascript
import makeWASocket, { useMultiFileAuthState, delay } from 'supunfernando-vip-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')

const sock = makeWASocket({
    auth: state,
    syncFullHistory: false
})

if (!sock.authState.creds.registered) {
    await delay(3000)
    // Standard random code, or pass an exact 8-char custom code like 'SUPUN001'
    const code = await sock.requestPairingCode('94712345678', 'SUPUN001')
    console.log('🔑 Pairing Code:', code)
}

// Cancel a pending pairing code if needed
// sock.cancelPairingCode()

sock.ev.on('creds.update', saveCreds)
```

> ℹ️ `requestPairingCode` waits for WhatsApp server confirmation (`link_code_pairing_ref`), enforces Crockford Base32-valid 8-character codes (no `0`, `I`, `O`, or `U`), and throws clear errors on rate limits (`429`), invalid format (`400`), or pending conflicts (`409`).

```javascript
// Auto-resolve live WhatsApp Web version at startup (enabled by default;
// falls back to bundled version if offline, or pass an explicit version):
import makeWASocket, { getLiveWaWebVersion } from 'supunfernando-vip-baileys'

const liveVersion = await getLiveWaWebVersion()
const sock = makeWASocket({
    auth: state,
    fetchLiveWaWebVersion: true, // enabled by default for all-version WA Web support
    // version: [2, 3000, 1027934701] // or pin any specific WA Web version
})
```

### 3. Terminal Connect Banner

When `connection === 'open'` triggers, `supunfernando-vip-baileys` automatically displays a full-color HUD banner (and auto-switches to a compact rail layout on narrow mobile terminals `< 72` columns):

```javascript
import { formatConnectBanner } from 'supunfernando-vip-baileys'

// Disable banner per socket:
const sock = makeWASocket({
    auth: state,
    disableConnectBanner: true // or printConnectBanner: false
})
```

Or disable globally via environment variable: `SUPUN_NO_BANNER=1`.

---

## ⚙️ Configuration Options

Options accepted by `makeWASocket(config)`:

| Option | Default | Description |
|---|---|---|
| `auth` | — | **Required.** Auth state (`creds` and `keys`) from any auth adapter |
| `key` | — | **Required.** Private VIP access key to authorize socket startup (`Unauthorized` error if missing/invalid) |
| `logger` | Pino instance | Any Pino-compatible logger |
| `version` | Bundled WA Web rev | Protocol version tuple `[major, minor, patch]` |
| `browser` | `['Mac OS', 'Chrome', '14.4.1']` | Client browser label shown in Linked Devices (`Browsers.*`) |
| `markOnlineOnConnect` | `true` | Set `false` to keep phone notifications active |
| `syncFullHistory` | `true` | Sync full message history (`false` reduces startup load) |
| `shouldSyncHistoryMessage` | `({ syncType }) => syncType !== FULL` | Filter incoming history sync batches |
| `shouldIgnoreJid` | `() => false` | Ignore events from matching JIDs |
| `getMessage` | `async () => undefined` | Provide stored messages for retry/decryption requests |
| `cachedGroupMetadata` | `async () => undefined` | Provide cached group metadata to avoid repeated IQ fetches |
| `emitOwnEvents` | `true` | Emit events for actions sent by this client |
| `fireInitQueries` | `true` | Run initial queries (server props, blocklist, privacy) |
| `generateHighQualityLinkPreview` | `true` | Generate higher-resolution link preview thumbnails |
| `linkPreviewImageThumbnailWidth` | `192` | Thumbnail width for auto link previews |
| `connectTimeoutMs` | `20000` | WebSocket handshake timeout |
| `keepAliveIntervalMs` | `15000` | WebSocket keepalive ping interval |
| `defaultQueryTimeoutMs` | `60000` | Default IQ query timeout |
| `pairingCodeTimeoutMs` | `180000` | Pairing code validity window |
| `maxMsgRetryCount` | `3` | Max decryption retry attempts per incoming message |
| `retryRequestDelayMs` | `250` | Delay before requesting sender re-encryption |
| `maxRetryQueueSize` | `64` | Bounded queue limit for retry requests |
| `ackRetryDelayMs` | `750` | Delay before retrying retryable NACKs |
| `maxAckRetryCount` | `3` | Max resend attempts after NACK |
| `enableAutoSessionRecreation` | `true` | Rebuild Signal sessions after repeated decryption errors |
| `enableRecentMessageCache` | `true` | Cache outbound messages for retry handling |
| `inlineSenderKeyDistribution` | `true` | Bundle SKDM inside group messages (`false` sends separately) |
| `voiceRecognition` | `undefined` | Voice note transcription & wake-phrase command options |
| `autoReconnect` | `false` | Automatically reconnect with exponential backoff via `makeReconnectableSocket` |
| `reconnectInitialDelayMs` | `1000` | Initial auto-reconnect backoff delay (ms) |
| `reconnectMaxDelayMs` | `30000` | Maximum auto-reconnect backoff delay (ms) |
| `maxReconnectAttempts` | `Infinity` | Max consecutive auto-reconnect attempts |
| `autoUpdateWaWebVersion` | `false` | Automatically fetch cached live WA Web revision (`getLiveWaWebVersion`) before connecting |
| `fetchLiveWaWebVersion` | `false` | Alias for fetching 15-min cached live WA Web version on socket startup |
| `performanceMode` | `'balanced'` | Resource/traffic preset: `'balanced'`, `'high'`, `'low-memory'`, `'nano'`, or `'ultra-low-latency'` |
| `disableStickyRouting` | `false` | Disable `ED` query param and `sticky_routing=` edge cookie when using custom proxies |
| `maxKeepAliveFailures` | `3` | Consecutive ping failures tolerated before closing on `connectionLost` |
| `showPairingPushNotification` | `true` | Show push notification on primary phone during pairing-code handshake |
| `jidAliases` | `{}` | Map of alias names to phone numbers or JIDs (`sock.resolveJid`) |
| `disableConnectBanner` | `false` | Set `true` to suppress the startup terminal banner |
| `AnchorGuard` | `false` | Optional anti-bug guard integration (`@rexxhayanasi/LYNCX-anchorguard`) |
| `options` | `{}` | Axios request options (proxy, headers, timeout) |

---

## 🗄️ Multi-Database Auth States & Store

All included auth adapters return `{ state, saveCreds }` (database adapters also provide `clearAuth()` and `close()`):

### Multi-File (Default) & Single-File
```javascript
import { useMultiFileAuthState, useSingleFileAuthState } from 'supunfernando-vip-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
// Or single JSON file:
// const { state, saveCreds } = await useSingleFileAuthState('./session.json')
```

### SQLite (`node:sqlite` built-in or `better-sqlite3`)
```javascript
import { useSqliteAuthState } from 'supunfernando-vip-baileys'

// Zero external dependencies on Node 22.5+ (falls back to built-in node:sqlite automatically):
const { state, saveCreds, clearAuth, close } = await useSqliteAuthState('./session.db')

// Or pass explicit options / migrate legacy multi-file folder:
// const auth = await useSqliteAuthState({ dbPath: './session.db', migrateFromFolder: './legacy_session' })
```

### Cache-Manager Auth Store
```javascript
import { makeCacheManagerAuthState } from 'supunfernando-vip-baileys'

// Uses lazy-imported cache-manager store (npm i cache-manager)
const { state, saveCreds, clearState } = await makeCacheManagerAuthState({ store: 'memory', max: 500 }, 'supun-bot')
```

### PostgreSQL, MySQL, MongoDB, Redis & NekoDB
```javascript
import {
    usePostgresAuthState,
    useMySQLAuthState,
    useMongoAuthState,
    useRedisAuthState,
    useNekoDBAuth
} from 'supunfernando-vip-baileys'

// PostgreSQL (npm i pg)
const pgAuth = await usePostgresAuthState({
    connectionString: 'postgres://user:pass@localhost:5432/bot',
    session: 'main-bot'
})

// MySQL / MariaDB (npm i mysql2)
const mysqlAuth = await useMySQLAuthState({
    uri: 'mysql://user:pass@localhost:3306/bot',
    session: 'main-bot'
})

// MongoDB (npm i mongodb)
const mongoAuth = await useMongoAuthState({
    uri: 'mongodb://localhost:27017',
    dbName: 'bot',
    session: 'main-bot'
})

// Redis / ioredis (npm i ioredis)
const redisAuth = await useRedisAuthState({
    uri: 'redis://localhost:6379',
    session: 'main-bot'
})

// NekoDB
const nekoAuth = await useNekoDBAuth(db, 'baileys_supunfernando_auth')
```

### Cacheable Signal Key Store & In-Memory Store
```javascript
import makeWASocket, {
    makeCacheableSignalKeyStore,
    useMultiFileAuthState,
    makeInMemoryStore
} from 'supunfernando-vip-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
const store = makeInMemoryStore({})
store.readFromFile('./store.json')
setInterval(() => store.writeToFile('./store.json'), 10_000)

const sock = makeWASocket({
    auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    getMessage: async (key) => (await store.loadMessage(key.remoteJid, key.id))?.message
})

store.bind(sock.ev)
sock.ev.on('creds.update', saveCreds)
```

---

## 📡 Event Handling & LID / PN Addressing

Modern WhatsApp sessions frequently address users with `@lid` in addition to `@s.whatsapp.net`. Always inspect `participantAlt` / `remoteJidAlt` or resolve IDs safely:

```javascript
import {
    jidDecode,
    jidEncode,
    jidNormalizedUser,
    areJidsSameUser,
    getContentType,
    normalizeMessageContent
} from 'supunfernando-vip-baileys'

sock.ev.on('messages.upsert', async ({ messages, type }) => {
    for (const msg of messages) {
        if (!msg.message) continue
        const jid = msg.key.remoteJid
        const sender = msg.key.participantAlt || msg.key.participant || msg.key.remoteJidAlt || jid
        const content = normalizeMessageContent(msg.message)
        const msgType = getContentType(content)
        const text = content?.conversation || content?.extendedTextMessage?.text || ''

        if (text === '!ping') {
            await sock.sendMessage(jid, { text: 'Pong! 🏓' }, { quoted: msg })
        }
    }
})

// Resolve PN <-> LID, normalize JIDs & manage aliases
const resolved = await sock.findUserId('94712345678@s.whatsapp.net')
sock.setJidAlias('support', '+94 71 234 5678')
await sock.sendMessage('support', { text: 'Hello via alias!' })

const check = await sock.checkNumber('+94712345678')
const devices = await sock.getLinkedDevices()

// Listen for linked-device notifications & incoming view-once media
sock.ev.on('devices.link', (events) => console.log('Device linked:', events))
sock.ev.on('devices.unlink', (events) => console.log('Device unlinked:', events))
sock.onViewOnceMessage((info) => console.log('View-once received:', info))

// Opt-in recipient targeting
import { filterOptInRecipients } from 'supunfernando-vip-baileys'
const recipients = filterOptInRecipients(contacts, ['vip'])
```

---

## ✉️ Sending & Receiving Messages

### Text, Mentions & Replies

```javascript
// Simple text
await sock.sendMessage(jid, { text: 'Hello from supunfernando-vip-baileys!' })

// Mentions
await sock.sendMessage(groupJid, {
    text: 'Hello @94712345678!',
    mentions: ['94712345678@s.whatsapp.net']
})

// Quoted reply
await sock.sendMessage(jid, { text: 'Replying to your message!' }, { quoted: msg })

// Forwarded from Channel badge
await sock.sendMessage(jid, {
    text: 'Channel update',
    contextInfo: {
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120363000000000000@newsletter',
            newsletterName: 'Mr. Supun Fernando Updates',
            serverMessageId: 100
        }
    }
})
```

### Media Messages & Optional Media Libraries

Core installation avoids bundling heavy native binaries (`sharp` / `ffmpeg`). Install optional media packages in your bot project when thumbnail generation, image resizing, or video frame previews are needed:

```bash
npm i sharp           # Primary fast image processor (fallbacks: @napi-rs/image, jimp)
npm i fluent-ffmpeg   # Video frames & audio waveform extraction
```

Check availability at runtime:

```javascript
import { hasOptionalMedia } from 'supunfernando-vip-baileys'

await hasOptionalMedia('sharp')         // boolean
await hasOptionalMedia('fluent-ffmpeg') // boolean
```

Sending media:

```javascript
import fs from 'fs'

// Image
await sock.sendMessage(jid, {
    image: fs.readFileSync('./photo.jpg'), // or { url: 'https://example.com/photo.jpg' }
    caption: '🖼️ Image caption'
})

// Video / GIF
await sock.sendMessage(jid, {
    video: { url: './video.mp4' },
    caption: '🎥 Video caption',
    gifPlayback: false
})

// Audio / Voice Note (PTT)
await sock.sendMessage(jid, {
    audio: { url: './voice.ogg' },
    mimetype: 'audio/ogg; codecs=opus',
    ptt: true
})

// Document
await sock.sendMessage(jid, {
    document: { url: './archive.zip' },
    mimetype: 'application/zip',
    fileName: 'archive.zip',
    caption: '📦 Attached file'
})
```

### Downloading Received Media & View-Once

```javascript
import { downloadMediaMessage, downloadViewOnceMessage } from 'supunfernando-vip-baileys'
import fs from 'fs'

const buffer = await downloadMediaMessage(
    msg,
    'buffer',
    {},
    { logger: sock.logger, reuploadRequest: sock.updateMediaMessage }
)
fs.writeFileSync('./downloaded_media', buffer)

// View-once download shortcut
const viewOnceBuf = await sock.downloadViewOnce(msg, 'buffer')
```

### Reactions, Editing, Deleting & Pinning

```javascript
import { proto } from 'supunfernando-vip-baileys'

// React / unreact (supports shorthand methods too)
await sock.sendReaction(jid, msg.key, '🔥')
await sock.removeReaction(jid, msg.key)

// Edit sent message (or sock.editMessage(jid, sent.key, { text: 'Updated message' }))
await sock.sendMessage(jid, { text: 'Updated message', edit: sent.key })

// Delete for everyone
await sock.sendMessage(jid, { delete: sent.key })

// Pin message (24h, 7d, 30d, or unpin)
await sock.sendMessage(jid, {
    pin: msg.key,
    type: proto.PinInChat.Type.PIN_FOR_24H
})
```

### Interactive CTA Rows, NativeFlow Buttons (All WhatsApp Versions), Lists & Chat Shortcuts

```javascript
import {
    getButtonReplyInfo,
    getListReplyInfo,
    getCtaReplyInfo,
    getInteractiveResponse,
    checkNativeFlowButtons,
    accountAuthenticationRequest,
    NATIVE_FLOW_NAMES
} from 'supunfernando-vip-baileys'

// 1. Modern Interactive NativeFlow (Works across Android, iOS & WhatsApp Web)
await sock.sendMessage(jid, {
    interactive: {
        header: { title: 'Mr. Supun Fernando Store', subtitle: 'VIP Automation', image: { url: './banner.jpg' } },
        body: 'Choose an action below:',
        footer: 'supunfernando-vip-baileys',
        nativeFlow: {
            buttons: [
                { type: 'quick_reply', text: 'Menu', id: 'menu' },
                { type: 'cta_url', text: 'Website', url: 'https://supunofc.site' },
                { type: 'cta_copy', text: 'Copy Code', code: 'SUPUNVIP' },
                { type: 'cta_call', text: 'Call Us', phoneNumber: '+94712345678' },
                { type: 'send_location', text: 'Share Location' },
                {
                    type: 'single_select',
                    title: 'Select Plan',
                    sections: [
                        {
                            title: 'VIP Plans',
                            rows: [
                                { id: 'plan_basic', title: 'Basic', description: 'Starter plan' },
                                { id: 'plan_pro', title: 'Pro', description: 'Full access' }
                            ]
                        }
                    ]
                }
            ]
        }
    }
})

// 2. Classic nativeFlow shorthand (with Limited Time Offer / Bottom Sheet / All button types)
await sock.sendMessage(jid, {
    title: 'Special Offer',
    text: 'Claim your discount or open a flow:',
    footer: 'supunfernando-vip-baileys',
    offerText: '50% OFF Today',
    offerCode: 'VIP50',
    nativeFlow: [
        { id: 'claim_btn', text: 'Claim Now' },
        { url: 'https://supunofc.site', text: 'Visit Store' },
        { copy: 'VIP50', text: 'Copy Coupon' },
        { call: '+94712345678', text: 'Support' },
        { type: 'cta_catalog', text: 'View Catalog' },
        { type: 'galaxy_message', text: 'Open Form', flowId: '123456', flowToken: 'token_1' },
        { type: 'open_webview', title: 'Open Webview', url: 'https://supunofc.site' },
        { type: 'cta_app', text: 'Open App', appPackageName: 'com.whatsapp' },
        { type: 'call_permission_request', text: 'Allow Call' },
        { type: 'address_message', text: 'Select Address' }
    ]
})

// 3. Interactive Carousel
await sock.sendMessage(jid, {
    interactive: {
        body: 'Browse our featured products:',
        footer: 'Swipe left/right',
        carousel: {
            cards: [
                {
                    header: { title: 'Product 1', image: { url: './p1.jpg' } },
                    body: 'VIP Bot Script',
                    buttons: [{ type: 'cta_url', text: 'Buy Now', url: 'https://supunofc.site' }]
                },
                {
                    header: { title: 'Product 2', image: { url: './p2.jpg' } },
                    body: 'Baileys Pro Engine',
                    buttons: [{ type: 'quick_reply', text: 'Details', id: 'p2_details' }]
                }
            ]
        }
    }
})

// 4. Reply Buttons, Template Buttons, sendButtons, sendCarousel, sendArticleCard & Single-Select List
await sock.sendButtons(jid, {
    title: 'Quick Menu',
    text: 'Choose an action:',
    footer: 'supunfernando-vip-baileys',
    buttons: [
        { id: 'btn_1', text: 'Option 1' },
        { id: 'btn_2', text: 'Option 2' }
    ]
})

await sock.sendCarousel(jid, {
    cards: [
        {
            title: 'Card 1',
            body: 'First item',
            image: { url: './p1.jpg' },
            buttons: [{ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: 'Select', id: 'c1' }) }]
        }
    ]
})

await sock.sendArticleCard(jid, {
    botName: 'supunfernando-vip-baileys',
    body: 'Article / Link preview card (works in LID & DM chats)',
    sourceUrl: 'https://supunofc.site'
})

await sock.sendMessage(jid, {
    replyButtons: {
        header: { title: 'Quick Confirm' },
        body: 'Do you want to continue?',
        footer: 'Reply below',
        buttons: [
            { id: 'yes', text: 'Yes' },
            { id: 'no', text: 'No' }
        ]
    }
})

await sock.sendMessage(jid, {
    template: {
        body: 'Template with URL & Call:',
        footer: 'supunfernando-vip-baileys',
        buttons: [
            { type: 'url', text: 'Website', url: 'https://supunofc.site' },
            { type: 'call', text: 'Call', phoneNumber: '+94712345678' },
            { type: 'quick_reply', text: 'OK', id: 'ok' }
        ]
    }
})

// 5. Interactive CTA rows & auto-fallback for >3 buttons
await sock.sendInteractiveRows(jid, {
    title: 'Mr. Supun Fernando Menu',
    text: 'Select an option below:',
    footer: 'supunfernando-vip-baileys',
    interactiveRows: [
        { type: 'quick_reply', displayText: 'Ping', id: 'ping' },
        { type: 'url', displayText: 'Website', url: 'https://supunofc.site' },
        { type: 'copy', displayText: 'Copy Promo', couponCode: 'SUPUNVIP' },
        { type: 'call', displayText: 'Support Call', phoneNumber: '+94712345678' }
    ]
})

// 6. Single-select list menu
await sock.sendList(jid, {
    title: 'Bot Commands',
    buttonText: 'Open Menu',
    description: 'Choose a category',
    sections: [{ title: 'Core', rows: [{ id: 'help', title: 'Help', description: 'Show commands' }] }]
})

// 7. Validate NativeFlow compatibility & In-Thread Auth helper
const check = checkNativeFlowButtons([{ name: 'quick_reply' }, { name: 'cta_url' }])
const authParams = accountAuthenticationRequest({ businessId: '123456789', ttlMinutes: 15 })

// 8. Parse incoming button / list / CTA / nativeFlow replies uniformly
const interactiveReply = getInteractiveResponse(incomingMsg)
// => { type: 'native_flow' | 'buttons' | 'template' | 'list', id, text, name, params, quotedId }
const btn = getButtonReplyInfo(incomingMsg)
const lst = getListReplyInfo(incomingMsg)
const cta = getCtaReplyInfo(incomingMsg)

// 9. Fake Contact (fkon), Audio Sticker & Bot HTML cards
await sock.sendFakeContact(jid, 'Verified reply!', { displayName: 'Supun VIP', number: '0' })
await sock.sendMessage(jid, { audioSticker: { sticker: webpBuf, audio: oggBuf, isAnimated: true } })
await sock.sendRichHtml(jid, { title: 'Live Preview', html: '<h1>Supun VIP</h1>' })

// 10. Chat management & App/Chat Theme helpers
await sock.pinChat(jid, true)
await sock.archiveChat(jid, true)
await sock.muteChat(jid, Date.now() + 3600_000)
await sock.blockContact(jid)
await sock.setAppTheme('dark')
await sock.setChatTheme(jid, '34')
await sock.setChatWallpaper(jid, 12, { doodle: true })
await sock.setChatWallpaperFromImage(jid, fs.readFileSync('./wallpaper.jpg'))
await sock.sendStatus({ text: 'VIP Close Friends Status' }, ['94712345678@s.whatsapp.net'], { audience: 'close_friends' })
```

### Polls & Photo Polls

```javascript
// Standard Poll (supports selectableCount, hideVoter, canAddOption, endDate)
const pollMsg = await sock.sendMessage(jid, {
    poll: {
        name: 'Choose your favorite stack:',
        values: ['Node.js', 'TypeScript', 'Rust'],
        selectableCount: 1,
        hideVoter: true,
        endDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
})

// Photo Poll
await sock.sendMessage(jid, {
    poll: {
        name: 'Which design looks better?',
        values: [
            { name: 'Design A', image: { url: 'https://example.com/a.jpg' } },
            { name: 'Design B', image: { url: 'https://example.com/b.jpg' } }
        ],
        selectableCount: 1
    }
})

// Append an option to an active poll or cast a poll vote
await sock.sendMessage(jid, {
    pollAddOption: {
        pollCreationMessageKey: pollMsg.key,
        option: 'Go'
    }
})

await sock.sendPollVote(jid, {
    pollCreationMessageKey: pollMsg.key,
    pollEncKey: pollMsg.message.messageContextInfo.messageSecret,
    selectedOptions: ['Node.js'],
    pollCreatorJid: pollCreatorJid,
    voterJid: myJid
})
```

### Albums & Paired Image+Video

```javascript
// Multi-media Album (minimum 2 items) — works via sendMessage or sock.sendAlbum
await sock.sendAlbum(jid, [
    { image: { url: 'https://example.com/1.jpg' }, caption: 'Photo 1' },
    { image: { url: 'https://example.com/2.jpg' }, caption: 'Photo 2' },
    { video: { url: 'https://example.com/3.mp4' }, caption: 'Clip 3' }
])

// Paired Image + Video (imgvid)
await sock.sendMessage(jid, {
    imgvid: true,
    image: { url: './photo.jpg' },
    video: { url: './clip.mp4' },
    caption: 'Paired image + video'
})
```

### Location, Contacts, Sticker Packs & Songs

```javascript
// Location
await sock.sendMessage(jid, {
    location: {
        degreesLatitude: 6.9271,
        degreesLongitude: 79.8612,
        name: 'Colombo, Sri Lanka'
    }
})

// vCard Contact
const vcard = 'BEGIN:VCARD\nVERSION:3.0\nFN:Mr. Supun Fernando\nTEL;type=CELL;waid=94712345678:+94 71 234 5678\nEND:VCARD'
await sock.sendMessage(jid, {
    contacts: {
        displayName: 'Mr. Supun Fernando',
        contacts: [{ vcard }]
    }
})

// Sticker Pack
await sock.sendMessage(jid, {
    stickerPack: {
        name: 'VIP Stickers',
        publisher: 'Mr. Supun Fernando',
        description: 'supunfernando-vip-baileys',
        cover: { url: './cover.png' },
        stickers: [
            { data: { url: './s1.webp' }, emojis: ['🔥'] },
            { data: { url: './s2.webp' }, emojis: ['💜'] }
        ]
    }
})

// Song Card with Artwork
await sock.sendMessage(jid, {
    song: {
        audio: { url: './track.mp3' },
        artwork: { url: './cover.jpg' },
        title: 'Track Title',
        author: 'Artist Name',
        url: 'https://supunofc.site'
    }
})
```

### Rich Link Cards, External Ad Reply & Split Payments

```javascript
import { SplitPaymentStatus, ReminderFrequency, readSplitPayment, readPaymentReminder } from 'supunfernando-vip-baileys'

// External Ad Reply shorthand
await sock.sendMessage(jid, {
    text: 'supunfernando-vip-baileys',
    externalAdReply: {
        title: 'supunfernando-vip-baileys',
        body: 'VIP WhatsApp Multi-Device Engine',
        thumbnail: fs.readFileSync('./cover.jpg'),
        url: 'https://supunofc.site',
        largeThumbnail: true
    }
})

// Split Payment & Reminder Cards
await sock.sendMessage(jid, {
    splitPayment: {
        splitId: 'dinner-01',
        total: 15000,
        currency: 'LKR',
        description: 'Team Dinner',
        requesterJid: '94712345678@s.whatsapp.net',
        participants: [
            { jid: '94711111111@s.whatsapp.net', amount: 7500 },
            { jid: '94722222222@s.whatsapp.net', amount: 7500, status: SplitPaymentStatus.PAID }
        ]
    }
})

await sock.sendMessage(jid, {
    paymentReminder: {
        reminderId: 'rent-01',
        description: 'Monthly Server',
        amount: 5000,
        currency: 'LKR',
        frequency: ReminderFrequency.MONTHLY
    }
})
```

---

## 🎨 MessageBuilder v4.7 (`MB`)

All 5 builders (`Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit`) plus all section/item helpers, enums, and validators are exported directly under `MB`:

### Buttons, Native Flow & Carousels

```javascript
import { MB } from 'supunfernando-vip-baileys'

// 1. Native Flow Interactive Buttons
await new MB.Button(sock)
    .setImage('https://example.com/banner.jpg')
    .setTitle('Mr. Supun Fernando Menu')
    .setBody('Choose an action below:')
    .setFooter('supunfernando-vip-baileys v0.0.1')
    .addReply('Ping', 'ping')
    .addUrl('Website', 'https://supunofc.site')
    .addCopy('Copy Code', 'SUPUN2026')
    .send(jid)

// 2. Single-Select Menu (Android)
await new MB.Button(sock)
    .setTitle('Service Menu')
    .setBody('Select a category:')
    .setFooter('supunfernando-vip-baileys')
    .addSelection('Open Menu')
    .makeSection('Main')
    .makeRow('', 'Profile', 'Open your profile', 'profile')
    .makeRow('', 'Settings', 'Configure preferences', 'settings')
    .send(jid)

// Validate button compatibility across WhatsApp Web / iOS / Android
MB.checkNativeFlowButtons([{ name: 'quick_reply' }, { name: 'cta_url' }])

// 3. ButtonV2 (Classic Simple Buttons)
await new MB.ButtonV2(sock)
    .setTitle('Quick Actions')
    .setBody('Pick an option:')
    .setFooter('supunfernando-vip-baileys')
    .addButton('Menu', 'menu')
    .addButton('Status', 'status')
    .send(jid)

// 4. Multi-Card Carousel
const card1 = await new MB.Button(sock)
    .setImage('https://example.com/card1.jpg')
    .setBody('Card 1')
    .addReply('Select', 'card_1')
    .toCard()

const card2 = await new MB.Button(sock)
    .setImage('https://example.com/card2.jpg')
    .setBody('Card 2')
    .addUrl('Open', 'https://supunofc.site')
    .toCard()

await new MB.Carousel(sock)
    .setBody('Swipe cards to browse:')
    .setFooter('supunfernando-vip-baileys')
    .addCard([card1, card2])
    .send(jid)
```

### AIRich, A2UI Cards & HTML Mini Apps

```javascript
import { MB, checkHtmlApp } from 'supunfernando-vip-baileys'

// AIRich message with text, syntax-highlighted code, table, and suggestions
const rich = new MB.AIRich(sock)
    .setTitle('Supun AI Assistant')
    .setFooter('Powered by AIRich')
    .addText('Hello! Here is your rich diagnostic report:')
    .addCode('javascript', `console.log('Hello from supunfernando-vip-baileys')`)
    .addTable([
        ['Module', 'Status'],
        ['Button / Carousel', 'Ready'],
        ['VoIP WASM', 'Ready'],
        ['Private Relay', 'Ready']
    ])
    .addSuggest(['Main Menu', 'Check Health', 'Support'])

await rich.send(jid)

// Dynamic edits & sections
rich.addSection(MB.dividerSection())
rich.addSection(MB.taskSection({ taskId: 'job-1', title: 'Processing', status: MB.TaskStatus.RUNNING }))

// A2UI & HTML Mini App validation
const report = checkHtmlApp('<h1>Hello</h1>')
if (report.ok) {
    rich.addSection(MB.htmlSection('<h1>VIP Mini App</h1>', { trustedSources: ['supunofc.site'] }))
}
```

---

## 📦 CFC-CCH v2.0.0 (`cfc`)

Integrated local, API-free group history bundle builder — no external CFC API or API key required:

```javascript
import { cfc } from 'supunfernando-vip-baileys'

const history = cfc(sock).builder()

const message = history.addText('Hello from CFC bundle', {
    participant: '94712345678@s.whatsapp.net',
    timestamp: Math.floor(Date.now() / 1000),
    fromMe: false,
    pushName: 'Member'
})

history.addReaction(message, '👍', {
    participant: '94712345678@s.whatsapp.net',
    timestamp: Math.floor(Date.now() / 1000)
})

const result = await history.send(
    '120363000000000000@g.us',
    '94712345678@s.whatsapp.net'
)
console.log('CFC Sent:', result.id)
```

| Method | Description |
|---|---|
| `cfc(sock).builder()` | Create a new CFC bundle builder instance |
| `.addText(text, opts)` | Add a text message (`participant`, `timestamp`, `fromMe`, `pushName`, `quoted`) |
| `.addImage(source, opts)` | Add an image from URL, path, or `Buffer` |
| `.addRaw(opts)` | Add a raw `proto.IMessage` |
| `.addReaction(target, emoji, opts)` | Attach a reaction to a message in the bundle |
| `.build()` / `.materialize(groupJid)` | Inspect generated messages before sending |
| `.send(groupJid, targetJid)` | Upload bundle & dispatch over the connected socket |

---

## 🕶️ Private Relay (`sPR` / `sendPrivateRelay`)

Send group messages readable **only** by specific participants (`mode: 'include'`) or hidden from specific participants (`mode: 'exclude'`), with automatic `decrypt-fail="hide"` so excluded members do not see errors:

```javascript
// Only the sender can read this message inside the group
await sock.sendPrivateRelay(groupJid, {
    text: '🔒 Secret message just for you!'
}, {
    mode: 'include',
    target: [senderJid],
    quoted: msg
})

// Everyone in the group can read EXCEPT specified JIDs
await sock.sendPrivateRelay(groupJid, {
    image: { url: 'https://example.com/secret.jpg' },
    caption: 'Visible to everyone except excluded user'
}, {
    mode: 'exclude',
    target: ['94712345678@s.whatsapp.net'],
    deviceMode: 'all' // 'all' | 'primary' | 'secondary'
})

// Reset group sender key if needed
await sock.resetGroupSenderKey(groupJid)
```

---

## 🖼️ WhatsApp Web Screenshot (`conn.wweb`)

Capture live chat or home screenshots via `web.whatsapp.com` using Puppeteer injected from your bot project (`npm i puppeteer`):

```javascript
import puppeteer from 'puppeteer'

sock.wweb.usePuppeteer(puppeteer)

// Screenshot current chat
const pngBuffer = await sock.wweb.screenshotChat(chatJid, {
    name: 'Supun Chat',
    onQr: (qrPng) => sock.sendMessage(chatJid, { image: qrPng, caption: 'Scan QR to link WWeb' })
})

await sock.sendMessage(chatJid, { image: pngBuffer, caption: '📸 Chat Screenshot' })

// Built-in bot handler helper
// await sock.wweb.run(m, { mode: 'chat', usedPrefix: '.', command: 'sswa' })
```

---

## 📢 Status, Status Stickers, Status Mention & Group Status

```javascript
import {
    StatusFont,
    StatusLinkType,
    locationSticker,
    channelSticker,
    linkSticker,
    musicSticker,
    readStickers,
    makeStatusAudienceMetadata
} from 'supunfernando-vip-baileys'

// 1. Styled Text Status (via sendStatus or sendMessage)
await sock.sendStatus({
    text: '🚀 supunfernando-vip-baileys!',
    backgroundColor: '#1e293b',
    textColor: '#ffffff',
    font: StatusFont.BEBAS_NEUE
}, statusJidList)

// Image / Video / Voice Note Status
await sock.sendStatus({ image: { url: './story.jpg' }, caption: 'New Update!' }, statusJidList)
await sock.sendStatus({ video: { url: './clip.mp4' }, caption: 'Watch this!' }, statusJidList)
await sock.sendStatus({ audio: { url: './voice.ogg' }, ptt: true, backgroundColor: '#128C7E' }, statusJidList)

// 2. Status Mention (Mention users or groups in your Status)
await sock.sendMessage(['94712345678@s.whatsapp.net', '120363000000000000@g.us'], {
    image: { url: './story.jpg' },
    caption: 'Check this out!'
})

// 3. Interactive Status Stickers (Location, Link, Channel, Music)
await sock.sendMessage('status@broadcast', {
    image: { url: './story.jpg' },
    caption: 'Weekend Story',
    statusStickers: [
        locationSticker({
            latitude: 6.9271,
            longitude: 79.8612,
            name: 'Colombo, Sri Lanka',
            area: { x: 0.1, y: 0.72, width: 0.5, height: 0.1 }
        }),
        linkSticker({
            url: 'https://supunofc.site',
            title: 'Visit Website',
            linkType: StatusLinkType.RASTERIZED_LINK_FULL_URL,
            area: { x: 0.1, y: 0.06, width: 0.8, height: 0.09 }
        })
    ]
}, { statusJidList })

// 4. Group Status Story (via sendGroupStatus / sendChannelStatus / groupStatus: true)
await sock.sendGroupStatus(groupJid, {
    text: '📢 Group Status Announcement!',
    backgroundColor: '#0f172a'
})
await sock.sendMessage(groupJid, {
    image: { url: './banner.jpg' },
    caption: 'Group Story Image',
    groupStatus: true
})

// 5. Custom Status Audience List / Close Friends
await sock.sendStatus(
    { text: 'Close Friends Only' },
    statusJidList,
    { audience: 'close_friends' }
)
await sock.sendMessage('status@broadcast', {
    text: 'VIP Circle Only',
    statusAudience: makeStatusAudienceMetadata({ listName: 'VIP Circle', listEmoji: '💜' })
}, { statusJidList })

// 6. Auto Status Seen, Auto Status React, View-Once Cache & Sticker Reactions
const autoSock = makeWASocket({
    auth: state,
    autoAndroidIdentity: true, // Pair as browser, reconnect as Android Phone (['Chrome', 'Android', '15'])
    viewOnceCache: true,       // Capture view-once media on arrival (use autoSock.getViewOnce(quotedId))
    statusAutoSeen: true,      // Auto-mark incoming statuses as seen (supports <status> stanzas + LID->PN)
    statusAutoReact: '❤️',     // Auto-react to incoming statuses
    stickerAutoReact: false,   // Optional auto-react with stickers
    stickerReactions: [fs.readFileSync('./sticker.webp')]
})

// Manual Status Seen / React / View-Once Cache / Sticker Reaction
await autoSock.readStatus([statusMsg.key])
await autoSock.reactToStatus(statusMsg.key, '🔥')
const capturedViewOnce = autoSock.getViewOnce(quotedMsgId)
await autoSock.reactWithSticker(incomingMsg.key, fs.readFileSync('./sticker.webp'), { count: 3 })

// 7. Built-in Queue-Based autoStatus (LID/PN Dual-Route + ACK Verification)
const statusSock = makeWASocket({
    auth: state,
    autoStatus: {
        view: true,
        react: true,
        emojis: ['💚', '🔥', '❤️'],
        delayRangeMs: [300, 900],
        concurrency: 3
    }
})
// Or enable dynamically & use verified status helpers:
const handler = statusSock.enableAutoStatus({ view: true, react: true, emojis: ['❤️'] })
await statusSock.markStatusSeen(statusMsg.key)
await statusSock.reactStatus(statusMsg.key, '💚')
await statusSock.sendMessage('status@broadcast', { statusReact: { key: statusMsg.key, emoji: '🔥' } })

// 8. Sticker Audio (Sticker with Embedded Audio)
await statusSock.sendStickerAudio(jid, {
    image: fs.readFileSync('./image.png'), // or video: './clip.mp4' or sticker: './sticker.webp'
    audio: fs.readFileSync('./voice.mp3'),
    packname: 'SupunFernando-VIP-Baileys',
    author: 'Mr. Supun Fernando',
    emojis: ['🔊']
})
// Or via sendMessage shortcut:
await statusSock.sendMessage(jid, {
    stickerAudio: {
        video: './clip.mp4',
        packname: 'SupunFernando-VIP-Baileys'
    }
})
```

---

## 👥 Group Management, Group Theme & Communities

### Group Chat Theme (`sock.groupTheme`)

Customize group chat themes directly via `sock.groupTheme(groupJid, options)`:

```javascript
// Color preset ('pink', 'merah', 'biru', 'hijau', 'ungu', 'hitam', etc.)
await sock.groupTheme(groupJid, { type: 'color', color: 'biru', noDoodle: true })

// Custom HEX light/dark + bubble scheme
await sock.groupTheme(groupJid, {
    type: 'color',
    color: '#1e90ff',
    dark: '#121212',
    bubble: 'Royal-Blue@Minimal'
})

// Custom wallpaper image from HTTP(S) URL
await sock.groupTheme(groupJid, {
    type: 'image',
    image: 'https://example.com/wallpaper.jpg',
    dimLevel: 0.15,
    bubble: 'biru'
})

// Reset to WhatsApp default
await sock.groupTheme(groupJid, { type: 'reset' })
```

### Groups & Communities

```javascript
// Groups
const group = await sock.groupCreate('VIP Group', ['94712345678@s.whatsapp.net'])
const meta = await sock.groupMetadata(group.id)
await sock.groupParticipantsAdd(group.id, ['94712345678@s.whatsapp.net'])
await sock.groupParticipantsPromote(group.id, ['94712345678@s.whatsapp.net'])
await sock.groupUpdateSubject(group.id, 'Supun VIP Group')
await sock.groupUpdateDescription(group.id, 'Welcome!')
await sock.groupSettingUpdate(group.id, 'announcement') // 'announcement' | 'not_announcement' | 'locked' | 'unlocked'
await sock.groupSetMemberAddMode(group.id, 'admin_add')
await sock.groupSetJoinApproval(group.id, 'on')
await sock.groupSetEphemeral(group.id, 86400)
await sock.updateMemberLabel(group.id, 'VIP Member', { showAdminBadge: true })
const inviteLink = await sock.groupGetInviteLink(group.id)

// Communities
const community = await sock.communityCreate('Supun Community', 'Official community')
await sock.communityLinkGroup(community.id, group.id)
const linked = await sock.communityFetchLinkedGroups(community.id)
```

### Group Admin Labels (Chat, Message & Member Tag)

Automatically detect group admins, annotate incoming messages (`msg.adminLabel`), apply WhatsApp Chat/Message labels (`addMessageLabel` / `addChatLabel`), and sync the bot's Group Member Tag (`updateMemberLabel`) when the bot is a group admin:

```javascript
// 1. Enable via makeWASocket config
const sock = makeWASocket({
    // ...auth
    groupAdminLabel: {
        enabled: true,
        labelId: 'admin',
        labelName: 'Admin',
        labelColor: 0,
        autoCreateLabel: true,
        labelMessages: true,   // auto-apply addMessageLabel() on admin messages
        labelChats: false,     // auto-apply addChatLabel() on groups with admin activity
        autoMemberLabel: true, // auto-apply updateMemberLabel() when bot is group admin
        memberLabelText: 'Admin',
        annotateMessages: true // attach msg.adminLabel on messages.upsert
    }
})
// Or shorthand: groupAdminLabel: true

// 2. Listen for admin messages & annotations
sock.ev.on('messages.upsert', ({ messages }) => {
    for (const msg of messages) {
        if (msg.adminLabel?.isAdmin) {
            console.log(`Admin (${msg.adminLabel.role}) message in ${msg.key.remoteJid}`)
        }
    }
})

sock.ev.on('group.admin-message', ({ msg, groupJid, senderJid, role, label }) => {
    console.log(`[${label}] ${senderJid} (${role}) in ${groupJid}: ${msg.key.id}`)
})

// 3. Manual helpers & runtime toggle
const adminInfo = await sock.isGroupAdmin(group.id, '94712345678@s.whatsapp.net')
await sock.ensureAdminLabel({ labelId: 'admin', labelName: 'Admin' })
await sock.labelAdminMessage(group.id, msg.key.id, { participant: msg.key.participant })
await sock.labelAdminChat(group.id)
await sock.syncGroupAdminMemberLabel(group.id, { memberLabelText: 'Admin' })

sock.enableGroupAdminLabel({ labelMessages: true, autoMemberLabel: true })
sock.disableGroupAdminLabel()
```

### WhatsApp Business Short Link (`wa.me/message` & Pre-filled Message)

Generate and manage WhatsApp Business short links, QR code URLs, and optional pre-filled customer messages:

```javascript
// 1. Get your WhatsApp Business short link (falls back to wa.me/<number> if not a business account)
const shortLink = await sock.getBusinessShortLink()
console.log(shortLink.url)   // e.g. https://wa.me/message/HVUYBQDX56HEA1
console.log(shortLink.qrUrl) // QR code image URL for the short link

// 2. Create / update short link with a pre-filled message
const updated = await sock.createBusinessShortLink({
    message: "Hello! I'm interested in one of your products...",
    enabled: true
})

// 3. Toggle or edit only the pre-filled message
await sock.updateBusinessShortLinkMessage("Hi! Please send me your catalog.", true)
await sock.updateBusinessShortLinkMessage("", false) // disable pre-filled message

// 4. Build a wa.me short link synchronously (with or without pre-filled text)
const quick = sock.buildShortLink("94712345678", "Hello! I want more info")
// => { url: "https://wa.me/94712345678?text=Hello%21%20I%20want%20more%20info", qrUrl: "..." }

// 5. Revoke / reset your business short link
await sock.revokeBusinessShortLink()
```

### WhatsApp & Business Lists (Custom Lists, Presets & Favorites)

Create and manage WhatsApp Chat Lists (Unread, Favorites, Groups, and Custom Lists), add/remove people or groups, reorder lists, and manage Favorites:

```javascript
// 1. Create a custom list and add chats/groups to it
const vipList = await sock.createList('VIP Customers', {
    color: 2,
    chatIds: ['94712345678@s.whatsapp.net', '120363000000000000@g.us']
})

// 2. Get all synced lists (custom + preset lists)
const allLists = sock.getLists()
const oneList = sock.getList(vipList.id)

// 3. Add or remove chats/groups from a list
await sock.addChatToList(vipList.id, '94771234567@s.whatsapp.net')
await sock.removeChatFromList(vipList.id, '94771234567@s.whatsapp.net')

// 4. Enable / disable preset lists ('unread' | 'groups' | 'favorites' | 'community' | 'channels' | 'archived' | 'locked')
await sock.togglePresetList('unread', true)
await sock.togglePresetList('groups', true)
await sock.togglePresetList('favorites', true)

// 5. Update, reorder, or delete a list
await sock.updateList(vipList.id, { name: 'Priority VIP', isActive: true })
await sock.reorderLists([1, 2, Number(vipList.id)])
await sock.deleteList(vipList.id)

// 6. Manage Favorites list
await sock.setFavorites(['94712345678@s.whatsapp.net', '120363000000000000@g.us'])
const favs = sock.getFavorites()
```

### Keyv Per-Type Auth State (`useKeyvAuthState`)

Route auth keys (`creds`, `pre-key`, `session`, `sender-key`, `app-state-sync-key`) across Redis, MongoDB, PostgreSQL, MySQL, SQLite, or any `Keyv` store:

```javascript
import makeWASocket, { useKeyvAuthState } from 'supunfernando-vip-baileys'

const { state, saveCreds } = await useKeyvAuthState({
    creds: 'mongodb://localhost:27017/baileys',
    default: 'redis://localhost:6379'
})

const sock = makeWASocket({ auth: state })
sock.ev.on('creds.update', saveCreds)
```

### View-Once Text, Voice & Media Messages

```javascript
await sock.sendMessage(jid, { text: 'Secret one-time message', viewOnce: true })
await sock.sendMessage(jid, { image: { url: './photo.jpg' }, viewOnce: true })
await sock.sendViewOnceVoice(jid, fs.readFileSync('./voice.ogg'))
// or: await sock.sendMessage(jid, { viewOnceVoice: './voice.ogg' })
```

### On-Device Scam Alert (`scamAlert`)

```javascript
const sock = makeWASocket({
    auth: state,
    scamAlert: { enabled: true, threshold: 40, onlyUnknown: true }
})

sock.ev.on('scam.alert', (alert) => {
    console.log(`⚠️ Scam Alert (${alert.riskLevel}, score ${alert.score}):`, alert.reasons)
})
```

### Scheduled WhatsApp Calls + Google & Outlook Calendar Links

```javascript
const scheduled = await sock.createScheduledCall(jid, {
    name: 'Team Sync',
    description: 'Weekly video call',
    startDate: new Date(Date.now() + 3600_000),
    callType: 'video',
    extraGuestsAllowed: true
})
console.log('Call Link:', scheduled.callLink)
console.log('Google Calendar:', scheduled.googleCalendarUrl)
console.log('Outlook Calendar:', scheduled.outlookCalendarUrl)
```

### WhatsApp Business AI Agent (Auto-Reply, AI Responding & Human Handoff)

Run a WhatsApp Business AI Agent with pluggable LLM/bot handlers, automatic `AI_RESPONDING` / `AI_HANDOFF` list syncing, and keyword-based human handoff:

```javascript
// 1. Enable via makeWASocket config
const sock = makeWASocket({
    // ...auth
    businessAiAgent: {
        enabled: true,
        name: 'Supun Store AI',
        instructions: 'Answer product and pricing questions politely.',
        handoffKeywords: ['human', 'agent', 'support'],
        handoffMessage: 'Connecting you with a human support agent now.',
        handler: async ({ text, chatJid, agent }) => {
            // Call your LLM (OpenAI / Gemini / Ollama) or custom logic here
            return `Hi! (${agent.name}) You asked: ${text}`
        }
    }
})

// 2. Listen for AI reply & handoff events
sock.ev.on('biz-ai.reply', ({ chatJid, prompt, reply }) => {
    console.log(`AI replied to ${chatJid}: ${reply}`)
})

sock.ev.on('biz-ai.handoff', ({ chatJid, reason }) => {
    console.log(`Chat ${chatJid} handed off to human (${reason})`)
})

// 3. Manage AI Responding / Handoff states & settings at runtime
await sock.handoffChatToHuman('94712345678@s.whatsapp.net', { reason: 'vip-request' })
await sock.resumeChatAi('94712345678@s.whatsapp.net')
const aiChats = sock.getAiAgentChats() // { responding: [...], handoff: [...] }

sock.updateBusinessAiSettings({ name: 'Sales AI', cooldownMs: 2000 })
sock.disableBusinessAiAgent()
```

---

## 📰 Newsletters (Channels) & Channel Status

Complete WhatsApp Channel APIs including directory discovery, polls, pinning, admin management, and native Channel Status Stories:

```javascript
// Create, follow & inspect channels (newsletter* and channel* aliases both work)
const ch = await sock.channelCreate('Supun VIP Updates', 'Official channel')
await sock.channelFollow('120363000000000000@newsletter')
await sock.sendChannelMessage('120363000000000000@newsletter', 'Hello subscribers!')
const meta = await sock.channelMetadata('invite', '0029Vb76Ri8JkK7GrUmDbp1x')
const subscribed = await sock.newsletterSubscribed()

// Search channel directory
const found = await sock.newsletterDirectorySearch('tech', { limit: 20 })

// React, vote in polls, pin messages
await sock.newsletterReactMessage(channelJid, serverId, '🔥')
await sock.newsletterSendPollVote(channelJid, pollServerId, ['Option 1'])
await sock.newsletterPinMessages(channelJid, serverId)

// Post & react to Channel Status Stories
const posted = await sock.sendNewsletterStatus(channelJid, {
    image: { url: './poster.jpg' },
    caption: 'New release is out!'
})
if (posted.newsletterStatusServerId) {
    await sock.sendNewsletterStatusReaction(channelJid, posted.newsletterStatusServerId, '❤️')
}
const statuses = await sock.getNewsletterStatuses(channelJid, { count: 10 })

// Newsletter Chat Theme, Bubble Theme & Color, and Background Image
await sock.newsletterTheme(channelJid, {
    type: 'color',
    color: 'blue',         // preset color or hex ('#1e90ff')
    dark: '#0c2036',       // optional dark mode color
    bubble: 'Royal-Blue@Minimal', // bubble/chat theme ID or preset
    noDoodle: false
})

// Set custom background image (Buffer, file path, URL, or { url })
await sock.newsletterTheme(channelJid, {
    type: 'image',
    image: './wallpaper.jpg', // or fs.readFileSync('./wallpaper.jpg') or 'https://...'
    bubble: 'Pink@Minimal',   // optional bubble theme with background image
    dimLevel: 0.2             // 0..1
})

// Reset newsletter theme to default
await sock.newsletterTheme(channelJid, { type: 'reset' })
```

---

## 📞 VoIP Audio, Video & Screen-Share Calls

### Call Engine (`makeCallEngine`)

```javascript
import { makeCallEngine } from 'supunfernando-vip-baileys'

const calls = makeCallEngine(sock, {
    ffmpegPath: 'ffmpeg',   // optional, default 'ffmpeg'
    ffprobePath: 'ffprobe', // optional, default 'ffprobe'
    maxConcurrentCalls: 4   // optional
})

// call(phoneOrJid, mediaPath, resolution?, options?)
const handle = await calls.call('94712345678', './song.mp3', undefined, {
    autoEndCall: true,   // hang up when the media finishes
    loop: false,         // restart the media instead of ending
    autoDowngrade: true, // drop to audio-only if video fails / is refused
    video: false         // force a video offer
})
```

Built-in WhatsApp WebAssembly & WebRTC calling engine (`lib/assets/wasm/`) running over your existing socket session (requires `ffmpeg` on `PATH` or `ffmpegPath` for outgoing audio/video):

```javascript
import { makeVoipClient, CALL_AUDIO_PREFIX, CALL_VIDEO_PREFIX } from 'supunfernando-vip-baileys'

// Create call links
const videoToken = await sock.createCallLink('video')
console.log(CALL_VIDEO_PREFIX + videoToken)

// Place voice, audio-playlist, video, screen-share, or group calls
const voip = await makeVoipClient(sock)

const call = await voip.call('94712345678', {
    playlist: ['./intro.mp3', './song.mp3'],
    video: true,
    videoPlaylist: ['./clip.mp4'],
    idleGraceMs: 30000,
    durationMs: 0
})

// Screen sharing & live call controls
// call.startScreenShare() / call.stopScreenShare()
// call.enqueue('./next.mp3') / call.skip() / call.mute(true) / call.end()

call.on('ringing', () => console.log('📞 Ringing...'))
call.on('connected', () => console.log('✅ Call connected!'))
call.on('ended', (reason) => console.log('📴 Call ended:', reason))
await call.waitForEnd()

// Group calls
// await voip.callGroup(groupJid, { playlist: ['./audio.mp3'], durationMs: 0 })
// await voip.joinGroupCall({ callId, callCreatorJid, groupJid, playlist: ['./audio.mp3'] })

// Call Recording (MP3 for audio, MP4 for video) & Auto-Responder Controller
const rec = call.record({ dir: './recordings' })
// ...later or on call end:
await call.stopAndSendRecording({ sock, targetJid: jid, footer: 'supunfernando-vip-baileys' })

const controller = voip.createController({
    mode: 'both',           // 'both' | 'audio' | 'video' | 'reject' | 'ignore'
    answerDelaySec: 2,
    maxCallDurationSec: 180,
    autoRecord: true,
    recordSendTo: 'owner',  // 'owner' | 'chat'
    recordingsDir: './recordings',
    audioSource: './welcome.mp3'
})
controller.block('94770000000')
controller.start()
```

### Auto-Answer, Voicemail Mode & Auto Call Recording (`VipCallController`)

```javascript
import { createCallAutoAnswer, CallMemoryGuard } from 'supunfernando-vip-baileys/voip'

const callCtrl = await createCallAutoAnswer(sock, {
    enabled: true,
    minDelayMs: 1000,
    maxDelayMs: 2500,
    groupPolicy: 'reject',               // 'reject' | 'ignore' | 'answer'
    callerCooldownMs: 10 * 60 * 1000,    // 10 min per-caller cooldown
    maxConcurrentCalls: 1,
    globalMaxConcurrentCalls: 2,
    maxDurationMs: 60000,
    hangupOnEnd: true,
    memoryGuard: new CallMemoryGuard({ softLimitMb: 380, hardLimitMb: 450 }),
    allowList: ['94771234567'],          // optional allowlist
    blockList: ['94770000000'],          // optional blocklist
    busyMessage: '📞 Busy right now, please text instead!',
    afterCallMessage: '✅ Call ended. Thank you!',

    // Auto-record every answered call & send voice note to owner
    autoRecordCalls: true,
    recordToJid: '94771234567@s.whatsapp.net',

    // Voicemail Mode: play greeting, record caller, forward voice note to owner
    voicemail: {
        enabled: true,
        greetingAudio: './greeting.mp3',
        ownerJid: '94771234567@s.whatsapp.net',
        maxRecordMs: 30000,
        ptt: true
    }
})

console.log(callCtrl.stats()) // { activeBotCalls, globalActiveCalls, answeredTotal, rejectedTotal, failedTotal }
```

### Fake Video Call (`startFakeVideoCall`)

```javascript
import { startFakeVideoCall } from 'supunfernando-vip-baileys/voip'

const { call } = await startFakeVideoCall(sock, '94771234567@s.whatsapp.net', './video.mp4', {
    resolution: '720p',
    loop: true,
    autoEndCall: true,
    autoRecord: true,
    recordToJid: '94771234567@s.whatsapp.net'
})
```

### Call Link Helpers (`createWhatsAppCallLink`, `previewWhatsAppCallLink`, `joinWhatsAppCallLink`)

```javascript
import {
    createWhatsAppCallLink,
    previewWhatsAppCallLink,
    joinWhatsAppCallLink
} from 'supunfernando-vip-baileys/voip'

const link = await createWhatsAppCallLink(sock, { type: 'video' })
console.log('Call Link:', link.url)

const preview = await previewWhatsAppCallLink(sock, link.url)
await joinWhatsAppCallLink(sock, link.url, { videoEnabled: true })
```

### Dynamic Players, Incoming Video Recording, Group Calls & Mid-Call Controls

```javascript
import {
    createAudioPlayer,
    createVideoPlayer,
    createAudioResource,
    createVideoResource,
    createVideoReceiverStream,
    createVideoFileWriter,
    placeGroupCall,
    onGroupCallNotice,
    startVideo,
    stopVideo,
    swapCallVideo,
    raiseCallHand,
    reactToCall,
    setCallScreenShare
} from 'supunfernando-vip-baileys/voip'

// Group call + notice listener
onGroupCallNotice(sock, (notice) => console.log('Group call started:', notice))
const { voip, call } = await placeGroupCall(sock, '120363000000000000@g.us', './intro.mp3')

// Dynamic audio/video players
const audioPlayer = createAudioPlayer()
audioPlayer.attach(voip, call.callId)
await audioPlayer.play(createAudioResource('./music.mp3'))

const videoPlayer = createVideoPlayer()
videoPlayer.attach(voip, call.callId)
await videoPlayer.play(createVideoResource('./clip.mp4', { width: 640, height: 360, fps: 15 }))

// Record incoming video stream to MP4
const videoStream = createVideoReceiverStream(voip, call.callId)
videoStream.pipe(createVideoFileWriter('./recorded_call.mp4', { fps: 15 }))

// Mid-call controls
await startVideo(voip, call.callId)
await swapCallVideo(voip, call.callId, './next_clip.mp4')
await raiseCallHand(voip, call.callId, true)
await reactToCall(voip, call.callId, '👍')
await setCallScreenShare(voip, call.callId, true)
await stopVideo(voip, call.callId)
```

---

## 🎤 Voice Recognition (`voiceRecognition`)

Automatically transcribe incoming voice notes (`ptt`) and emit structured `voice.transcription` and `voice.command` events using any speech-to-text provider:

```javascript
const sock = makeWASocket({
    auth: state,
    voiceRecognition: {
        enabled: true,
        pttOnly: true,
        wakePhrases: ['hey supun', 'bot'],
        allowQuotedActivation: true,
        transcribe: async ({ buffer, mimetype }) => {
            // Plug in Whisper, Deepgram, Gemini, or any STT service
            return await myWhisperTranscribe(buffer, mimetype)
        }
    }
})

sock.ev.on('voice.command', async ({ chatJid, commandText, message }) => {
    await sock.sendMessage(chatJid, { text: `🎤 Command heard: ${commandText}` }, { quoted: message })
})
```

---

## 🆔 Username, Profile, Privacy & Business

```javascript
import { validateUsername, isUsernamePin, displayUsername } from 'supunfernando-vip-baileys'

// MEX Username API
await sock.checkUsernameAvailability('supunfernando')
await sock.setUsername('supunfernando')
await sock.setUsernamePin('1234')
const currentUsername = await sock.getUsername()
const users = await sock.onWhatsAppUsername('@supunfernando')

// Profile & Server Link Preview
await sock.updateProfileName('Mr. Supun Fernando')
await sock.updateProfileStatus('supunfernando-vip-baileys v0.0.1')
const preview = await sock.fetchServerLinkPreview('https://supunofc.site')

// Privacy & Spam Reporting
await sock.updateLastSeenPrivacy('contacts')
await sock.updateOnlinePrivacy('match_last_seen')
await sock.updateReadReceiptsPrivacy('all')
await sock.updateBlockStatus('94712345678@s.whatsapp.net', 'block')
await sock.reportSpam(jid, { flow: 'one_on_one' })

// Business Catalog, Products, Quick Replies & Labels
const biz = await sock.getBusinessProfile('94712345678@s.whatsapp.net')
const catalog = await sock.getCatalog({ jid: '94712345678@s.whatsapp.net', limit: 10 })
await sock.addOrEditQuickReply({ shortcut: 'hi', message: 'Welcome to Supun VIP!' })
await sock.addChatLabel(jid, '1')
```

---

## ⏰ Scheduled Messages & Modern WA Message API

```javascript
import {
    encodeScheduledMessage,
    decodeScheduledMessage,
    buildScheduledMsgMetaNode,
    buildUnscheduleProtocolMessage,
    isScheduledTimeValid,
    makeQuestionMessage,
    makeCommentMessage,
    makeEventInviteMessage
} from 'supunfernando-vip-baileys'

// Encrypted Conditional-Reveal Scheduled Message (Experimental)
const at = Math.floor(Date.now() / 1000) + 3600
if (isScheduledTimeValid(at)) {
    const scheduled = encodeScheduledMessage({ conversation: 'Scheduled message!' })
    const meta = buildScheduledMsgMetaNode({
        scheduledTimestampS: at,
        revealKeyId: scheduled.revealKeyId,
        revealKey: scheduled.revealKey
    })
    await sock.relayMessage(jid, scheduled.message, {
        messageId: sock.generateMessageTag(),
        additionalNodes: [meta]
    })
}

// Modern protocol helpers
await sock.sendMessage(jid, {
    eventInvite: {
        eventId: 'supun-event-001',
        eventTitle: 'Developer Meetup',
        startTime: new Date(Date.now() + 86400000)
    }
})
```

---

## 🛡️ Account Health, Anti-Ban Protection & Safety Tools

Query WhatsApp's native server-side anti-spam telemetry, run pre-flight number ban checks, prevent duplicate bursts, and target delivery safely:

```javascript
import makeWASocket, {
    checkStatusWA,
    fetchLatestBaileysVersion,
    getLiveWaWebVersion,
    MessageDeduplicator,
    RequestCoalescer,
    createFakeQuoted,
    shouldSendCsToken,
    generateCsToken
} from 'supunfernando-vip-baileys'

// 1. Pre-flight Ban & Official-App Checker (works before connecting)
const status = await checkStatusWA('+94712345678')
// Also available on an active socket: await sock.checkStatusWA('94712345678')
if (status.isBanned) {
    console.log('🚫 Banned:', status.banInfo)
}

// 2. Live WA Web version (15-min TTL cache + single in-flight dedup)
const version = await getLiveWaWebVersion()
const { isLatest } = await fetchLatestBaileysVersion()

// 3. Account reachout timelock & new-chat thread quota (w:mex)
const lock = await sock.fetchAccountReachoutTimelock()
const cap = await sock.fetchNewChatMessageCap()

if (lock.isActive || cap.capped) {
    console.log('⚠️ Account outreach temporarily limited:', { lock, cap })
}

sock.ev.on('connection.update', ({ reachoutTimeLock }) => {
    if (reachoutTimeLock?.isActive) {
        console.log('⚠️ Reachout timelock active until:', reachoutTimeLock.timeEnforcementEnds)
    }
})

// 4. Stealth / Device-Targeted 1:1 Delivery
await sock.sendMessage(jid, { text: 'Primary device only' }, { isSecret: true })
await sock.sendMessage(jid, { text: 'Skip recipient companion devices' }, { protected: true })
await sock.sendMessage(jid, { text: 'Sync only to my own devices' }, { me: true })
```

### Built-In Stability & Traffic Protection
- **Unfinished Pairing Cleanup**: Automatically clears incomplete `creds.me` (`name === '~'` without `account`) on startup to avoid `401 loggedOut` reconnect loops.
- **Sticky Edge Routing**: Automatically attaches `ED` query params and the `sticky_routing=` header cookie when `creds.routingInfo` is present (can be disabled via `disableStickyRouting: true`).
- **Stall-Tolerant Keepalive & Conflict Accuracy**: Tolerates event-loop stalls (`>1s` drift) and transient ping drops (`maxKeepAliveFailures: 3`), skips redundant pings during active traffic, and separates `<conflict type="replaced"/>` (`440`) from device-removed (`401`).
- **Inbound Deduplication & Group IQ Coalescing**: `MessageDeduplicator` drops redelivered stanzas before Signal decryption (clearing failures for legitimate retries), and `RequestCoalescer` merges simultaneous `groupMetadata()` queries into one IQ request.
- **Performance Presets (`performanceMode`)**: Use `'low-memory'` or `'nano'` to disable noisy startup `fireInitQueries`, full history sync, and presence bursts on multi-session deployments.
- **Extended Spam Reporting & Fake Quote Helper**: `sock.reportSpam(jid, { messages, messageKeys, block, deleteChat })` plus exported `createFakeQuoted()`, `SPAM_REPORT_FLOWS`, and `REPORT_REASON_CODES`.

---

## 📊 Timed Polls, Image Polls, Quiz & Pagination (`◀ Anterior / Siguiente ▶`)

### ⏱️ Timed Poll (`sendTimedPoll` & `openPolls`)
Send a poll that automatically summarizes and posts the results after `closeAfter` (`'30s'`, `'5m'`, `'1h'`, `'1d'`, milliseconds, or a `Date`):

```js
const timed = await sock.sendTimedPoll(
    jid,
    '¿Pizza o tacos?',
    ['Pizza', 'Tacos'],
    {
        closeAfter: '2m',
        selectableCount: 1,
        showVoters: true,
        onClose: (result) => {
            console.log('Winners:', result.winners, 'Total:', result.total);
        }
    }
);

// List currently open timed polls
console.log(sock.openPolls());

// Cancel early if needed
// timed.cancel();
```

### 🖼️ Image Poll (`sendImagePoll`)
Sends the option images as a numbered album (`1️⃣`, `2️⃣`, ...) followed by a matching poll:

```js
const { album, poll } = await sock.sendImagePoll(jid, {
    name: 'Choose your favorite',
    selectableCount: 1,
    options: [
        { text: 'Option A', image: { url: 'https://example.com/a.jpg' } },
        { text: 'Option B', image: { url: 'https://example.com/b.jpg' } }
    ]
});
```

### 🧠 Quiz (`sendQuiz` & `getQuizResult`)
Send a quiz poll with one correct answer (by 0-based index or exact option text) and score responses with `getQuizResult`:

```js
const sent = await sock.sendQuiz(jid, '¿Capital de Perú?', ['Lima', 'Quito', 'Bogotá'], 0);

// Or via sendMessage:
await sock.sendMessage(jid, {
    poll: { name: '¿Capital de Perú?', values: ['Lima', 'Quito', 'Bogotá'], correctAnswer: 'Lima' }
});

// Check who answered right / wrong
const result = sock.getQuizResult(sent.key);
console.log(result?.right, result?.wrong);
```

### 📄 Paginated Messages (`paginate` — `◀ Anterior / Siguiente ▶`)
Display long lists across pages with interactive **◀ Anterior** and **Siguiente ▶** buttons. Tapping a button sends the next/previous page and automatically removes buttons from the previous page:

```js
await sock.paginate(msg, items, {
    title: '📋 Results',
    perPage: 5,
    prevText: '◀ Anterior',
    nextText: 'Siguiente ▶',
    who: 'sender', // 'sender' | 'anyone' | 'admins' | (sender, msg) => boolean
    format: (item, index) => `${index + 1}. ${item}`
});
```

---

## 📢 Newsletter Statuses, Moderation & Utilities

### 📰 Newsletter Statuses & Attribution
```js
const statuses = await sock.getNewsletterStatuses(newsletterJid);
const updates = await sock.getNewsletterStatusUpdates(newsletterJid);

// Or via sock.newsletter namespace:
await sock.newsletter.fetchStatuses(newsletterJid);
await sock.newsletter.fetchStatusUpdates(newsletterJid);

// Build status attribution metadata
const attribution = makeNewsletterStatusAttribution({
    newsletterJid,
    newsletterName: 'My Channel',
    serverMessageId: 123
});
```

### 🛡️ Newsletter Admin Capabilities, Enforcements & Question Responses
```js
const capabilities = await sock.newsletterAdminCapabilities(newsletterJid);
const enforcements = await sock.newsletterEnforcements(newsletterJid, 'en_US');
await sock.newsletterQuestionResponseState(newsletterJid, serverId, responseServerId, 'VISIBLE');
```

### 🔗 Server Link Preview, User Notice Stage & `onWhatsApp`
```js
const preview = await sock.fetchServerLinkPreview('https://supunofc.site');
await sock.updateUserNoticeStage(noticeId, stage);
const [check] = await sock.onWhatsApp('94770000000');
```

---

## 🆕 What's New in v0.0.14 (Usage Examples)

### 1. VoIP Call Recorder, Controller & Normalized Controls
```javascript
import { Voip } from 'supunfernando-vip-baileys'

const voip = new Voip(sock)
await voip.listen()

// Start a call & record audio/video (MP3 / MP4)
const call = await voip.call('94712345678', './song.mp3')
call.record({ dir: './recordings' })

// Normalized mid-call controls
voip.setMuted(call.callId, true)
await voip.setHandRaised(call.callId, true)
await voip.setVideoEnabled(call.callId, true)
await voip.setScreenShare(call.callId, false)
voip.sendReaction(call.callId, '❤️')
await voip.loadAudio(call.callId, './next.mp3')

// Stop recording & send to WhatsApp
await call.stopAndSendRecording({ sock, targetJid: '94712345678@s.whatsapp.net' })
console.log(voip.listRecordings('./recordings'))

// Auto-Responder & Call Controller
const controller = voip.createController({
    mode: 'both',           // 'both' | 'audio' | 'video' | 'reject' | 'ignore'
    answerDelaySec: 2,
    maxCallDurationSec: 180,
    autoRecord: true,
    recordSendTo: 'owner',
    audioSource: './welcome.mp3'
})
controller.block('94770000000')
controller.start()
```

### 2. Built-in `autoStatus` & Verified Status Helpers
```javascript
const sock = makeWASocket({
    auth: state,
    autoStatus: {
        view: true,
        react: true,
        emojis: ['💚', '🔥', '❤️'],
        delayRangeMs: [300, 900],
        concurrency: 3
    }
})

// Or control manually:
const handler = sock.enableAutoStatus({ view: true, react: true, emojis: ['❤️'] })
await sock.markStatusSeen(statusMsg.key)
await sock.reactStatus(statusMsg.key, '🔥')
await sock.sendMessage('status@broadcast', { statusReact: { key: statusMsg.key, emoji: '💚' } })
```

### 3. Sticker Audio (Sticker with Embedded Audio)
```javascript
await sock.sendStickerAudio(jid, {
    image: fs.readFileSync('./image.png'), // or video: './clip.mp4' or sticker: './sticker.webp'
    audio: fs.readFileSync('./voice.mp3'),
    packname: 'SupunFernando-VIP-Baileys',
    author: 'Mr. Supun Fernando',
    emojis: ['🔊']
})
```

### 4. Newsletter Theme, Bubble Theme & Color, Background Image
```javascript
// Color & Bubble Theme
await sock.newsletterTheme('120363000000000000@newsletter', {
    type: 'color',
    color: 'blue',
    dark: '#0c2036',
    bubble: 'Royal-Blue@Minimal'
})

// Custom Background Image (+ optional bubble theme)
await sock.newsletterTheme('120363000000000000@newsletter', {
    type: 'image',
    image: './wallpaper.jpg', // Buffer, file path, URL, or { url }
    bubble: 'Pink@Minimal',
    dimLevel: 0.2
})

// Reset
await sock.newsletterTheme('120363000000000000@newsletter', { type: 'reset' })
```

### 5. View-Once Voice, Text & Sticker Messages
```javascript
// View-once voice
await sock.sendViewOnceVoice(jid, fs.readFileSync('./voice.ogg'))
await sock.sendMessage(jid, { viewOnceVoice: './voice.ogg' })

// View-once text
await sock.sendViewOnceText(jid, 'Secret one-time text', { title: 'VIEW ONCE' })
await sock.sendMessage(jid, { viewOnceText: 'Secret one-time text' })

// View-once sticker
await sock.sendViewOnceSticker(jid, fs.readFileSync('./sticker.webp'))
await sock.sendMessage(jid, { viewOnceSticker: './sticker.webp' })
```

### 6. On-Device Scam Alert (`scamAlert`)
```javascript
const sock = makeWASocket({
    auth: state,
    scamAlert: { enabled: true, threshold: 40, onlyUnknown: true }
})

sock.ev.on('scam.alert', (alert) => {
    console.log(`⚠️ Scam (${alert.riskLevel}, ${alert.score}/100):`, alert.reasons)
})

// Manual local check
const check = sock.analyzeScam('Verify your WhatsApp OTP now at http://wa-verify.xyz')
```

### 7. Scheduled Call Links + Google & Outlook Calendar Invites
```javascript
const scheduled = await sock.createScheduledCall(jid, {
    name: 'Team Sync',
    description: 'Weekly video call',
    startDate: new Date(Date.now() + 3600_000),
    callType: 'video',
    extraGuestsAllowed: true
})
console.log('Call Link:', scheduled.callLink)
console.log('Google Calendar:', scheduled.googleCalendarUrl)
console.log('Outlook Calendar:', scheduled.outlookCalendarUrl)
// Send .ics invite file:
await sock.sendMessage(jid, {
    document: Buffer.from(scheduled.icsContent, 'utf8'),
    mimetype: 'text/calendar',
    fileName: 'meeting.ics'
})
```

### 8. Keyv Per-Type Auth State & All-Version WA Web Support
```javascript
import makeWASocket, { useKeyvAuthState } from 'supunfernando-vip-baileys'

const { state, saveCreds } = await useKeyvAuthState({
    creds: 'mongodb://localhost:27017/baileys',
    default: 'redis://localhost:6379'
})

const sock = makeWASocket({
    auth: state,
    fetchLiveWaWebVersion: true // enabled by default; auto-resolves latest live WA Web version
})
```

### 9. App Theme Change (`sock.setAppTheme`)
```javascript
// Switch WhatsApp Web / Linked App theme: 'system' (0), 'light' (1), 'dark' (2)
await sock.setAppTheme('dark')
await sock.setAppTheme('light')
await sock.setAppTheme('system')
```

### 10. Channel (Newsletter) Pin & Unpin
```javascript
// Pin / Unpin the Channel itself
await sock.pinChannel('120363000000000000@newsletter')
await sock.unpinChannel('120363000000000000@newsletter')

// Pin / Unpin specific messages inside a Channel (by serverId)
await sock.newsletterPin('120363000000000000@newsletter', ['105', '106'])
await sock.newsletterUnpin('120363000000000000@newsletter', ['105', '106'])
```

### 11. Live Location Share (`sock.sendLiveLocation` / `sock.updateLiveLocation`)
```javascript
await sock.sendLiveLocation(jid, {
    degreesLatitude: 6.9271,
    degreesLongitude: 79.8612,
    caption: '📍 Live from Colombo',
    durationSeconds: 900 // 15 minutes
})

// Or via sendMessage shortcut:
await sock.sendMessage(jid, {
    liveLocation: { degreesLatitude: 6.9271, degreesLongitude: 79.8612, durationSeconds: 900 }
})
```

### 12. Silence Unknown Callers (`sock.setSilenceUnknownCallers`)
```javascript
// Turn ON "Silence unknown callers" (WhatsApp privacy: calladd = 'known')
await sock.setSilenceUnknownCallers(true)

// Turn OFF "Silence unknown callers" (WhatsApp privacy: calladd = 'all')
await sock.setSilenceUnknownCallers(false)
```

### 13. Split-Grid VIP Dock (`sock.sendVipDock` / `{ vipDock }`)
```javascript
await sock.sendVipDock(jid, {
    image: './banner.jpg',
    title: 'VIP Control Center',
    pills: ['🟢 Online', '⚡ v0.0.15'],
    text: 'Select an action below:',
    footer: 'supunfernando-vip-baileys',
    buttons: [
        { id: 'quick_run', displayText: '⚡ Quick Run' },
        { type: 'copy', displayText: '📋 Copy ID', copy: 'VIP-2026' },
        { type: 'url', displayText: '🌐 Open Dashboard →', url: 'https://supunofc.site' }
    ]
})
```

### 14. Auto Call Answer (`autoCallAnswer` / `sock.enableAutoCallAnswer`)
```javascript
// Enable at socket startup:
const sock = makeWASocket({
    auth: state,
    autoCallAnswer: {
        mode: 'both',           // 'both' | 'audio' | 'video' | 'reject' | 'ignore'
        answerDelaySec: 2,
        maxCallDurationSec: 180,
        audioSource: './welcome.mp3',
        autoRecord: false
    }
})

// Or toggle dynamically:
await sock.enableAutoCallAnswer({ mode: 'audio', audioSource: './greeting.mp3' })
sock.disableAutoCallAnswer()
```

---

## 🆕 Status Hide/Unhide, View-Once, Newsletter & Report Examples

### 1. Contact, Group & Newsletter Status Hide / Unhide
```javascript
// Contact status mute / unmute (hide / unhide)
await sock.muteStatus('94770000000@s.whatsapp.net')        // hide contact status
await sock.unmuteStatus('94770000000@s.whatsapp.net')      // unhide contact status

// Group status hide / unhide
await sock.groupHideStatus('120363000000000000@g.us')      // hide group status
await sock.groupUnhideStatus('120363000000000000@g.us')    // unhide group status

// Newsletter (channel) status hide / unhide
await sock.newsletterHideStatus('120363000000000000@newsletter')
await sock.newsletterUnhideStatus('120363000000000000@newsletter')
```

### 2. View-Once Text, Voice & Sticker
```javascript
// View-once text (renders as view-once card image; pass { wrap: false } for plain text)
await sock.sendViewOnceText(jid, 'Hello! This disappears after viewing.', {
    title: 'SECRET NOTE',
    background: '#0f172a',
    card: '#1e293b',
    color: '#f8fafc'
})
await sock.sendMessage(jid, { viewOnceText: 'Quick view-once text' })

// View-once voice
await sock.sendViewOnceVoice(jid, fs.readFileSync('./voice.ogg'))
await sock.sendMessage(jid, { viewOnceVoice: './voice.ogg' })

// View-once sticker (Buffer, file path, URL, or quoted sticker message)
await sock.sendViewOnceSticker(jid, fs.readFileSync('./sticker.webp'))
await sock.sendMessage(jid, { viewOnceSticker: './sticker.webp' })
```

### 3. Newsletter Status & Star/Unstar Messages
```javascript
const chJid = '120363000000000000@newsletter'

// Send, react, revoke & fetch channel status
const statusMsg = await sock.newsletterSendStatus(chJid, { text: 'Channel status update!' })
await sock.newsletterReactStatus(chJid, '123', '🔥')
await sock.newsletterRevokeStatus(chJid, statusMsg.key.id)
const statuses = await sock.newsletterFetchStatus(chJid, { count: 20 })
const statusUpdates = await sock.newsletterFetchStatusUpdates(chJid, { count: 20 })

// Star / unstar channel messages
await sock.newsletterStarMessage(chJid, ['101', '102'])
await sock.newsletterUnstarMessage(chJid, ['101', '102'])
```

### 4. WhatsApp Report Features
```javascript
const contactJid = '94770000000@s.whatsapp.net'
const groupJid = '120363000000000000@g.us'
const adminJid = '94771111111@s.whatsapp.net'
const memberJid = '94772222222@s.whatsapp.net'
const channelJid = '120363000000000000@newsletter'

// Contact & contact message report
await sock.reportContact(contactJid, { block: true, deleteChat: true })
await sock.reportContactMessage(contactJid, [msg.key])

// Group, group admin, group member & group message report
await sock.reportGroup(groupJid)
await sock.reportGroupAdmin(groupJid, adminJid)
await sock.reportGroupMember(groupJid, memberJid)
await sock.reportGroupMessage(groupJid, [groupMsg.key])

// Channel & channel message report
await sock.reportChannel(channelJid)
await sock.reportChannelMessage(channelJid, ['105'])
```

---

## 🌐 Community & Support

<div align="center">

<table>
<tr>
<td align="center">
<a href="https://supunofc.site">
🌐<br/><b>Website</b><br/>supunofc.site
</a>
</td>
<td align="center">
<a href="https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x">
💬<br/><b>WhatsApp Channel</b><br/>Join Channel
</a>
</td>
<td align="center">
<a href="https://www.youtube.com/@darkshadow_zap">
▶️<br/><b>YouTube</b><br/>@darkshadow_zap
</a>
</td>
</tr>
</table>

**Developer:** Mr. Supun Fernando  
Made with ❤️ in Sri Lanka 🇱🇰

</div>

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.  
Copyright © 2026 **Mr. Supun Fernando**. All rights reserved.
