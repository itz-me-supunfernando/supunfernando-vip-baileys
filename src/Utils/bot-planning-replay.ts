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
/* baileys-1.1.1 Utils — Bot Planning Replay & Step Builders */

const wait = (ms) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export function buildReasoningSteps(steps = []) {
    return steps.map((title, idx) => ({
        id: `reason_${idx + 1}`,
        type: 'reasoning',
        title: typeof title === 'string' ? title : title.title || `Step ${idx + 1}`,
        status: typeof title === 'object' && title.status ? title.status : 'completed'
    }));
}

export function buildSearchSteps(queries = []) {
    return queries.map((q, idx) => ({
        id: `search_${idx + 1}`,
        type: 'search',
        title: typeof q === 'string' ? `Searching: ${q}` : q.title || `Search ${idx + 1}`,
        query: typeof q === 'string' ? q : q.query,
        status: typeof q === 'object' && q.status ? q.status : 'completed'
    }));
}

export function mixedSteps(items = []) {
    return items.map((item, idx) => ({
        id: item.id || `step_${idx + 1}`,
        type: item.type || 'reasoning',
        title: item.title || String(item),
        status: item.status || 'completed'
    }));
}

export async function replayPlanningOnly(sock, jid, steps = [], options = {}) {
    const delayMs = options.stepDelayMs ?? 350;
    const formatted = mixedSteps(steps);
    const lines = formatted.map((s, i) => `${i + 1}. ${s.title}`);
    const sent = await sock.sendMessage(jid, { text: options.header ? `${options.header}\n${lines[0] || ''}` : (lines[0] || 'Thinking...') }, options.sendOptions);
    for (let i = 1; i < lines.length; i++) {
        await wait(delayMs);
        await sock.sendMessage(jid, {
            text: `${options.header ? `${options.header}\n` : ''}${lines.slice(0, i + 1).join('\n')}`,
            edit: sent.key
        });
    }
    return sent;
}

export async function replayPlanning(sock, jid, steps = [], finalContent, options = {}) {
    const sent = await replayPlanningOnly(sock, jid, steps, options);
    await wait(options.finalDelayMs ?? 300);
    if (typeof finalContent === 'string') {
        return sock.sendMessage(jid, { text: finalContent, edit: sent.key });
    }
    return sock.sendMessage(jid, finalContent, options.sendOptions);
}
