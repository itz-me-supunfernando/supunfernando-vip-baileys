/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  supunfernando-vip-baileys — High-Speed WhatsApp Web Multi-Device API    ║
 * ║  Maintained by Mr. Supun Fernando                                        ║
 * ║  Website  : https://supunofc.site                                        ║
 * ║  YouTube  : https://youtube.com/@darkshadow_zap                          ║
 * ║  WhatsApp : https://whatsapp.com/channel/0029Vb76Ri8JkK7GrUmDbp1x        ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
import makeWASocket, { makeReconnectableSocket, makeWASocketWithLatestVersion } from './Socket/index.js';
import { AIRich, Button, ButtonV2, Carousel, MessageBuilder, Toolkit } from './MessageBuilder/index.js';
import * as messageBuilderExtras from './MessageBuilder/extras.js';
import * as metaAiSections from './MessageBuilder/metaai.js';
import * as botSignature from './MessageBuilder/bot-signature.js';
import * as nativeFlow from './Utils/native-flow.js';
import { nativeFlowButtonsViolateConstraints } from './Utils/messages.js';
export * from '../WAProto/index.js';
export * from './Utils/index.js';
export * from './Utils/vip-helpers.js';
export * from './Utils/sticker-audio.js';
export * from './Utils/use-keyv-auth-state.js';
export { analyzeMessageForScam, attachScamAlert } from './Utils/scam-alert.js';
export * from './Utils/calendar-call.js';
export * from './Utils/vip-dock.js';
export { createAutoStatusHandler, markStatusSeen, resolveStatusParticipant, reactToStatus as reactToStatusWithVerification } from './Utils/status.js';
export * from './Utils/cfc.js';
export * from './Types/index.js';
export * from './Store/index.js';
export * from './Defaults/index.js';
export * from './WABinary/index.js';
export * from './WAM/index.js';
export * from './WAUSync/index.js';
export * from './MessageBuilder/index.js';
export * from './MessageBuilder/extras.js';
export * from './MessageBuilder/metaai.js';
export * from './MessageBuilder/bot-signature.js';
export * from './Voip/index.js';
export { Voip, VoipCall, WaVoipCoordinator, RESOLUTION_PRESETS } from './Voip/index.js';
export { makeCallEngine } from './Socket/call.js';
export { attachChatTheme } from './Socket/chat-theme.js';
export { makeGroupTheme } from './Socket/group-theme.js';
export { makeNewsletterTheme } from './Socket/newsletter-theme.js';
export {
    PERFORMANCE_MODE_DEFAULTS,
    applyPerformanceMode,
    getPerformanceModeDefaults,
    MessageDeduplicator,
    RequestCoalescer,
    isLogEnabled,
    lazyLog,
    runBackground,
    safeAsync,
    createConcurrencyLimit,
    memoizeAsync
} from './Core/fast-perf.js';
export { AntibanGuard, wrapSocket } from './Core/antiban.js';
export { CHAT_THEMES, buildNativeMenuContent, buildButtonsMessageContent, buildListMessageContent, buildCarouselCardContent, buildCarouselMessageContent, buildArticleCardContent, buildInteractiveNodes } from './Socket/messages-send.js';
export { sPR, makePrivateRelay } from './Socket/spr.js';
export { makeWWeb } from './Socket/wweb.js';

const builderMembers: [string, unknown][] = ([
    ...Object.entries(messageBuilderExtras),
    ...Object.entries(metaAiSections),
    ...Object.entries(botSignature),
    ...Object.entries(nativeFlow),
    ['nativeFlowButtonsViolateConstraints', nativeFlowButtonsViolateConstraints] as [string, unknown]
]).filter(([name]) => name !== 'default');

for (const builder of [Button, ButtonV2, Carousel, AIRich, Toolkit]) {
    for (const [name, member] of builderMembers) {
        if (!(name in builder)) {
            Object.defineProperty(builder, name, { value: member, enumerable: true, configurable: true });
        }
    }
}

for (const [name, member] of builderMembers) {
    if (!(name in MessageBuilder)) {
        MessageBuilder[name] = member;
    }
}

Object.freeze(MessageBuilder);

export { makeWASocket, makeWASocketWithLatestVersion, makeReconnectableSocket };
export default makeWASocket;