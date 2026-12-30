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
/* baileys-1.1.1 Utils — Meta AI Streaming Compositing & Typing Indicators */

export const PlanningStepStatus = Object.freeze({
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    FAILED: 'failed'
});

export function buildSteps(items = []) {
    return items.map((item, idx) => ({
        id: item.id || `step_${idx + 1}`,
        title: typeof item === 'string' ? item : item.title || `Step ${idx + 1}`,
        status: typeof item === 'object' && item.status ? item.status : PlanningStepStatus.COMPLETED
    }));
}

export function buildProgressIndicator(steps = [], label = 'Processing') {
    const list = buildSteps(steps);
    const done = list.filter((s) => s.status === PlanningStepStatus.COMPLETED).length;
    return `${label} (${done}/${list.length})\n` + list.map((s) => `[${s.status === PlanningStepStatus.COMPLETED ? 'x' : ' '}] ${s.title}`).join('\n');
}

export function buildCompositingPlaceholder(text = 'Thinking...') {
    return { text };
}

export function buildPlainPlaceholder(text = '...') {
    return { text };
}

export async function metaTyping(sock, jid, durationMs = 1200) {
    if (typeof sock?.sendPresenceUpdate === 'function') {
        await sock.sendPresenceUpdate('composing', jid);
        await new Promise((r) => setTimeout(r, durationMs));
        await sock.sendPresenceUpdate('paused', jid);
    }
}

export async function sendMetaComposited(sock, jid, chunks = [], options = {}) {
    const placeholder = await sock.sendMessage(jid, buildCompositingPlaceholder(options.placeholder || 'Thinking...'), options.sendOptions);
    let acc = '';
    for (const chunk of chunks) {
        acc += chunk;
        await sock.sendMessage(jid, { text: acc, edit: placeholder.key });
        if (options.delayMs) await new Promise((r) => setTimeout(r, options.delayMs));
    }
    return placeholder;
}
