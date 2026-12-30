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
import { platform, release } from 'os';
import { proto } from '../../WAProto/index.js';
const PLATFORM_MAP = {
    aix: 'AIX',
    darwin: 'Mac OS',
    win32: 'Windows',
    android: 'Android',
    freebsd: 'FreeBSD',
    openbsd: 'OpenBSD',
    sunos: 'Solaris',
    linux: undefined,
    haiku: undefined,
    cygwin: undefined,
    netbsd: undefined
};
export const Browsers = {
    ubuntu: browser => ['Ubuntu', browser, '22.04.4'],
    macOS: browser => ['Mac OS', browser, '14.4.1'],
    baileys: browser => ['Baileys', browser, '6.5.0'],
    windows: browser => ['Windows', browser, '10.0.22631'],
    android: browser => [browser, 'Android', ''],
    androidPhone: browser => [browser, 'Android', '15'],

    appropriate: browser => [PLATFORM_MAP[platform()] || 'Ubuntu', browser, release()]
};
const DEFAULT_BROWSER = 'Chrome';
const BROWSER_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,31}$/;
const BROWSER_VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9 ._()+:-]{0,63}$/;
const DEFAULT_BROWSER_VERSIONS = {
    Ubuntu: '22.04.4',
    'Mac OS': '14.4.1',
    Baileys: '6.5.0',
    Windows: '10.0.22631',
    Android: '14.0.0'
};
export const sanitizeBrowser = (browser) => {
    if (Array.isArray(browser) && browser.length >= 3) {
        const os = typeof browser[0] === 'string' && browser[0].trim() ? browser[0].trim() : undefined;
        const name = typeof browser[1] === 'string' ? browser[1].trim() : '';
        const ver = typeof browser[2] === 'string' ? browser[2].trim() : '';
        if (os && BROWSER_NAME_RE.test(name)) {
            const safeVer = BROWSER_VERSION_RE.test(ver) ? ver : (DEFAULT_BROWSER_VERSIONS[os] || DEFAULT_BROWSER_VERSIONS.Ubuntu);
            return [os, name, safeVer];
        }
    }
    return Browsers.ubuntu(DEFAULT_BROWSER);
};
export const getPlatformId = (browser) => {
    const platformType = proto.DeviceProps.PlatformType[browser.toUpperCase()];
    return platformType ? platformType.toString() : '1';
};
