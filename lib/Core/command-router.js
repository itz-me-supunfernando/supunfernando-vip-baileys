/* baileys-1.1.1 Core — O(1) Command Router & Plugin Engine */
import { promises as fs, watch as fsWatch } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FastCache } from './cache.js';

const UNIT_MS = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

export function parseCooldownMs(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, value);
    if (typeof value === 'string') {
        const m = /^\s*(\d+(?:\.\d+)?)\s*(ms|s|m|h|d)?\s*$/i.exec(value);
        if (m) return Math.round(parseFloat(m[1]) * (UNIT_MS[(m[2] || 'ms').toLowerCase()] || 1));
    }
    return 0;
}

export function extractFastText(message) {
    if (!message) return '';
    let msg = message;
    for (let i = 0; i < 6 && msg && typeof msg === 'object'; i++) {
        if (msg.ephemeralMessage?.message) msg = msg.ephemeralMessage.message;
        else if (msg.viewOnceMessage?.message) msg = msg.viewOnceMessage.message;
        else if (msg.viewOnceMessageV2?.message) msg = msg.viewOnceMessageV2.message;
        else if (msg.documentWithCaptionMessage?.message) msg = msg.documentWithCaptionMessage.message;
        else if (msg.editedMessage?.message) msg = msg.editedMessage.message;
        else break;
    }
    return (
        msg.conversation ||
        msg.extendedTextMessage?.text ||
        msg.imageMessage?.caption ||
        msg.videoMessage?.caption ||
        msg.documentMessage?.caption ||
        msg.buttonsResponseMessage?.selectedButtonId ||
        msg.listResponseMessage?.singleSelectReply?.selectedRowId ||
        msg.templateButtonReplyMessage?.selectedId ||
        ''
    );
}

export class CommandBuilder {
    constructor(name = '') {
        this._def = {
            pattern: name,
            aliases: [],
            desc: '',
            category: 'general',
            cooldown: 0,
            fromMe: false,
            ownerOnly: false,
            groupOnly: false,
            privateOnly: false,
            adminOnly: false,
            botAdminOnly: false,
            handler: null
        };
    }

    pattern(name) { this._def.pattern = name; return this; }
    alias(...aliases) { this._def.aliases.push(...aliases.flat()); return this; }
    desc(text) { this._def.desc = text; return this; }
    category(cat) { this._def.category = cat; return this; }
    cooldown(msOrStr) { this._def.cooldown = parseCooldownMs(msOrStr); return this; }
    fromMe(flag = true) { this._def.fromMe = flag; return this; }
    ownerOnly(flag = true) { this._def.ownerOnly = flag; return this; }
    groupOnly(flag = true) { this._def.groupOnly = flag; return this; }
    privateOnly(flag = true) { this._def.privateOnly = flag; return this; }
    adminOnly(flag = true) { this._def.adminOnly = flag; return this; }
    botAdminOnly(flag = true) { this._def.botAdminOnly = flag; return this; }
    run(fn) { this._def.handler = fn; return this._def; }
    build() { return { ...this._def }; }
}

export const command = (name) => new CommandBuilder(name);
export const defineCommand = (def) => ({
    aliases: [],
    category: 'general',
    cooldown: 0,
    ...def,
    cooldown: parseCooldownMs(def.cooldown ?? 0)
});

export class CommandEngine {
    constructor(options = {}) {
        this.prefixes = Array.isArray(options.prefixes)
            ? options.prefixes
            : [options.prefix ?? '.'];
        this.owners = new Set(options.owners || []);
        this.commands = new Map();
        this.aliases = new Map();
        this.middlewares = [];
        this._cooldowns = new FastCache({ max: options.cooldownCacheMax ?? 10_000, ttl: 3_600_000 });
        this._watchers = [];
    }

    use(mw) {
        if (typeof mw === 'function') this.middlewares.push(mw);
        return this;
    }

    register(cmdOrBuilder) {
        const def = cmdOrBuilder instanceof CommandBuilder ? cmdOrBuilder.build() : defineCommand(cmdOrBuilder);
        const key = String(def.pattern || def.name || '').trim().toLowerCase();
        if (!key || typeof def.handler !== 'function') return this;
        this.commands.set(key, def);
        for (const al of def.aliases || []) {
            this.aliases.set(String(al).trim().toLowerCase(), key);
        }
        return this;
    }

    resolve(name) {
        const k = String(name || '').toLowerCase();
        return this.commands.get(k) || this.commands.get(this.aliases.get(k));
    }

    matchPrefix(text) {
        if (!text) return null;
        for (const p of this.prefixes) {
            if (p && text.startsWith(p)) return { prefix: p, body: text.slice(p.length).trim() };
        }
        return null;
    }

    async handleMessage(sock, msg) {
        const text = extractFastText(msg?.message);
        const matched = this.matchPrefix(text);
        if (!matched || !matched.body) return false;

        const spaceIdx = matched.body.search(/\s/);
        const cmdName = (spaceIdx === -1 ? matched.body : matched.body.slice(0, spaceIdx)).toLowerCase();
        const argsStr = spaceIdx === -1 ? '' : matched.body.slice(spaceIdx + 1).trim();
        const def = this.resolve(cmdName);
        if (!def) return false;

        const from = msg.key?.remoteJid || '';
        const isGroup = from.endsWith('@g.us');
        const sender = msg.key?.participant || from;
        const isFromMe = Boolean(msg.key?.fromMe);

        if (def.fromMe && !isFromMe) return false;
        if (def.groupOnly && !isGroup) return false;
        if (def.privateOnly && isGroup) return false;
        if (def.ownerOnly && !isFromMe && !this.owners.has(sender.split('@')[0])) return false;

        if (def.cooldown > 0) {
            const cdKey = `${cmdName}:${sender}`;
            const until = this._cooldowns.get(cdKey);
            if (until && Date.now() < until) return false;
            this._cooldowns.set(cdKey, Date.now() + def.cooldown, def.cooldown);
        }

        const ctx = {
            sock,
            msg,
            from,
            sender,
            isGroup,
            isFromMe,
            prefix: matched.prefix,
            command: cmdName,
            text: argsStr,
            args: argsStr ? argsStr.split(/\s+/) : [],
            reply: (content, opts) => sock.sendMessage(from, typeof content === 'string' ? { text: content } : content, { quoted: msg, ...(opts || {}) })
        };

        for (const mw of this.middlewares) {
            const ok = await mw(ctx, def);
            if (ok === false) return false;
        }

        await def.handler(ctx);
        return true;
    }

    async loadDirectory(dir, { watch = false } = {}) {
        const abs = resolve(dir);
        const files = await fs.readdir(abs);
        for (const file of files) {
            if (!file.endsWith('.js') && !file.endsWith('.mjs')) continue;
            const url = `${pathToFileURL(join(abs, file)).href}?t=${Date.now()}`;
            const mod = await import(url);
            const exp = mod.default || mod;
            if (Array.isArray(exp)) exp.forEach((c) => this.register(c));
            else if (exp && (exp.pattern || exp.name)) this.register(exp);
        }
        if (watch) {
            const watcher = fsWatch(abs, async (_evt, filename) => {
                if (filename && (filename.endsWith('.js') || filename.endsWith('.mjs'))) {
                    try {
                        const url = `${pathToFileURL(join(abs, filename)).href}?t=${Date.now()}`;
                        const mod = await import(url);
                        const exp = mod.default || mod;
                        if (exp && (exp.pattern || exp.name)) this.register(exp);
                    } catch {
                        // ignore transient syntax errors during save
                    }
                }
            });
            this._watchers.push(watcher);
        }
        return this;
    }

    destroy() {
        for (const w of this._watchers) w.close();
        this._watchers.length = 0;
        this._cooldowns.clear();
    }
}

export const createCommandEngine = (options) => new CommandEngine(options);
export default CommandEngine;
