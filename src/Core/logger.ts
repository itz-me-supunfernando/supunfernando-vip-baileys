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
/* baileys-1.1.1 Core — Fast Zero-Dependency Structured Logger */

const LEVEL_RANK = {
    trace: 10,
    debug: 20,
    info: 30,
    warn: 40,
    error: 50,
    fatal: 60,
    silent: 100
};

const emitLog = (levelName, bindings, args) => {
    const ts = new Date().toISOString();
    let meta = bindings && Object.keys(bindings).length ? bindings : undefined;
    let msg = '';
    if (args.length === 1) {
        if (typeof args[0] === 'string') msg = args[0];
        else meta = { ...(meta || {}), ...args[0] };
    } else if (args.length >= 2) {
        if (typeof args[0] === 'object' && args[0] !== null) {
            meta = { ...(meta || {}), ...args[0] };
            msg = String(args[1] ?? '');
        } else {
            msg = args.map(String).join(' ');
        }
    }
    const line = JSON.stringify({ level: levelName, time: ts, ...(meta || {}), msg });
    if (levelName === 'error' || levelName === 'fatal') {
        console.error(line);
    } else if (levelName === 'warn') {
        console.warn(line);
    } else {
        console.log(line);
    }
};

export function createLogger(options = {}, bindings = {}) {
    let currentLevel = options.level || 'info';

    const makeMethod = (levelName) => {
        const rank = LEVEL_RANK[levelName];
        return (...args) => {
            if (rank < (LEVEL_RANK[currentLevel] ?? 30)) return;
            emitLog(levelName, bindings, args);
        };
    };

    const logger = {
        get level() {
            return currentLevel;
        },
        set level(val) {
            currentLevel = val || 'info';
        },
        isLevelEnabled(lvl) {
            return (LEVEL_RANK[lvl] ?? 30) >= (LEVEL_RANK[currentLevel] ?? 30);
        },
        trace: makeMethod('trace'),
        debug: makeMethod('debug'),
        info: makeMethod('info'),
        warn: makeMethod('warn'),
        error: makeMethod('error'),
        fatal: makeMethod('fatal'),
        silent: () => {},
        child(extraBindings = {}) {
            return createLogger({ level: currentLevel }, { ...bindings, ...extraBindings });
        }
    };
    return logger;
}

export default createLogger;
