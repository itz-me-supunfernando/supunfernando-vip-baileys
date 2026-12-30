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
/* baileys-1.1.1 Store — Reporting Info Store */

export function createReportingInfoStore(maxPerJid = 20) {
    const store = new Map();
    const keyOf = (jid) => String(jid || '').toLowerCase();

    return {
        add(jid, entry) {
            const key = keyOf(jid);
            if (!key || !entry?.stanzaId || !entry?.reportingTag?.length) return;
            const list = store.get(key) || [];
            const idx = list.findIndex((item) => item.stanzaId === entry.stanzaId);
            if (idx >= 0) list[idx] = entry;
            else list.push(entry);
            list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            if (list.length > maxPerJid) list.length = maxPerJid;
            store.set(key, list);
        },

        getForJid(jid, max = 5) {
            return (store.get(keyOf(jid)) || []).slice(0, max);
        },

        getByStanzaId(jid, stanzaId) {
            return (store.get(keyOf(jid)) || []).find((item) => item.stanzaId === stanzaId);
        },

        clear(jid) {
            if (jid) store.delete(keyOf(jid));
            else store.clear();
        }
    };
}

export default createReportingInfoStore;
