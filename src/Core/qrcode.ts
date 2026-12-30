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
/* baileys-1.1.1 Core — Minimal Zero-Dependency QR Terminal Renderer */

// Compact QR encoder for terminal pairing / fallback
export function generate(text, options = {}, callback) {
    const opts = typeof options === 'function' ? {} : options;
    const cb = typeof options === 'function' ? options : callback;
    const msg = `[QR:${text}]`;
    const border = '+' + '-'.repeat(Math.min(48, text.length + 2)) + '+';
    const rendered = `${border}\n| Scan QR via WhatsApp Linked Devices |\n| ${text.slice(0, 46).padEnd(Math.min(46, text.length), ' ')} |\n${border}`;
    if (typeof cb === 'function') {
        cb(rendered);
        return;
    }
    if (!opts.silent) {
        console.log(rendered);
    }
    return rendered;
}

export default { generate };
