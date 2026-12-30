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

const parseParams = (btn) => {
    if (!btn || typeof btn !== 'object')
        return {};
    if (btn.params && typeof btn.params === 'object')
        return btn.params;
    if (typeof btn.buttonParamsJson === 'string') {
        try {
            return JSON.parse(btn.buttonParamsJson);
        }
        catch {
            return {};
        }
    }
    return btn;
};

const formatButtonLine = (btn, idx) => {
    const p = parseParams(btn);
    const name = btn?.name || btn?.type || '';
    const label = p.display_text ??
        p.displayText ??
        btn?.displayText ??
        btn?.text ??
        btn?.title ??
        btn?.buttonText ??
        p.title ??
        p.flow_cta ??
        name ??
        `Option ${idx + 1}`;

    if (name === 'single_select' || Array.isArray(p.sections) || Array.isArray(btn?.sections)) {
        const sections = p.sections || btn.sections || [];
        const lines = [p.title ? `*${p.title}*` : `*${label}*`];
        for (const sec of sections) {
            if (sec?.title)
                lines.push(`_${sec.title}_`);
            for (const row of sec?.rows || []) {
                const rTitle = row.title || row.header || row.id || 'Item';
                lines.push(row.description ? `  • ${rTitle} — ${row.description}` : `  • ${rTitle}`);
            }
        }
        return lines.join('\n');
    }

    if (name === 'cta_url' || name === 'url' || name === 'cta_open_webview' || name === 'message_with_link' || p.url || btn?.url) {
        const u = p.url || btn?.url || '';
        return u ? `• ${label}: ${u}` : `• ${label}`;
    }

    if (name === 'cta_copy' || name === 'copy' || p.copy_code || p.copyCode || btn?.copyCode || btn?.copy || btn?.couponCode) {
        const code = p.copy_code || p.copyCode || btn?.copyCode || btn?.copy || btn?.couponCode || '';
        return code ? `• ${label}: \`${code}\`` : `• ${label}`;
    }

    if (name === 'cta_call' || name === 'call' || p.phone_number || p.phoneNumber || btn?.phoneNumber) {
        const phone = p.phone_number || p.phoneNumber || btn?.phoneNumber || '';
        return phone ? `• ${label}: ${phone}` : `• ${label}`;
    }

    if (name === 'galaxy_message' || name === 'flow' || p.flow_id || p.flowId) {
        const fid = p.flow_id || p.flowId;
        return fid ? `• ${label} (Flow: ${fid})` : `• ${label}`;
    }

    const details = [];
    if (p.reference_id)
        details.push(`Ref: ${p.reference_id}`);
    if (p.order?.status)
        details.push(`Status: ${p.order.status}`);
    if (p.country)
        details.push(`Country: ${p.country}`);
    if (p.product_id)
        details.push(`Product: ${p.product_id}`);
    if (p.thumbnail_product_retailer_id)
        details.push(`Item: ${p.thumbnail_product_retailer_id}`);
    if (p.business_phone_number)
        details.push(`Biz: ${p.business_phone_number}`);
    if (p.android_app_package_name)
        details.push(`App: ${p.android_app_package_name}`);
    return details.length ? `• ${label} (${details.join(', ')})` : `• ${label}`;
};

const formatFormBlock = (form) => {
    if (!form || typeof form !== 'object')
        return '';
    const lines = [];
    if (form.button)
        lines.push(`*${form.button}*`);
    for (const step of form.steps || []) {
        if (step.label)
            lines.push(`• *${step.label}*`);
        if (Array.isArray(step.options)) {
            for (const opt of step.options) {
                lines.push(`   - ${opt.title || opt.id}`);
            }
        }
        if (Array.isArray(step.fields)) {
            for (const f of step.fields) {
                lines.push(`   - ${f.label || f.id}${f.required ? ' *' : ''}`);
            }
        }
    }
    return lines.join('\n');
};

export const formatInteractiveAsContent = (ix = {}) => {
    const parts = [];
    const title = ix.title ?? ix.header?.title;
    const subtitle = ix.subtitle ?? ix.header?.subtitle;
    const body = typeof ix.body === 'string'
        ? ix.body
        : ix.body?.text ?? ix.text ?? ix.caption ?? '';
    const footer = typeof ix.footer === 'string' ? ix.footer : ix.footer?.text ?? '';

    if (title)
        parts.push(`*${String(title).trim()}*`);
    if (subtitle)
        parts.push(`_${String(subtitle).trim()}_`);
    if (body)
        parts.push(String(body).trim());

    if (ix.form) {
        const f = formatFormBlock(ix.form);
        if (f)
            parts.push(f);
    }

    const rawButtons = ix.buttons ??
        ix.nativeFlow?.buttons ??
        ix.nativeFlowMessage?.buttons ??
        ix.interactiveRows ??
        ix.rows ??
        [];

    if (Array.isArray(rawButtons) && rawButtons.length) {
        const btnLines = rawButtons.map((b, i) => formatButtonLine(b, i)).filter(Boolean);
        if (btnLines.length)
            parts.push(btnLines.join('\n'));
    }

    if (Array.isArray(ix.sections) && ix.sections.length) {
        const secText = formatButtonLine({ name: 'single_select', title: ix.buttonText || 'Menu', sections: ix.sections }, 0);
        if (secText)
            parts.push(secText);
    }

    if (footer)
        parts.push(`_${String(footer).trim()}_`);

    const finalText = parts.filter(Boolean).join('\n\n') || 'Interactive Message';
    if (ix.image) {
        return { image: ix.image, caption: finalText };
    }
    return { text: finalText };
};
