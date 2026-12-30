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
import { createHash, randomBytes, randomUUID } from 'node:crypto';
const DEFAULT_UA = 'WhatsApp/2.25.19.83 Android/14 Device/Google-Pixel_8';
const GRAPHQL_UA = 'WhatsApp/2.25.25.73 Android';
const COMMON_COUNTRY_CODES = [
    '998', '996', '995', '994', '993', '992', '977', '976', '975', '974',
    '973', '972', '971', '970', '968', '967', '966', '965', '964', '963',
    '962', '961', '960', '886', '880', '856', '855', '853', '852', '850',
    '692', '691', '690', '689', '688', '687', '686', '685', '683', '682',
    '681', '680', '679', '678', '677', '676', '675', '674', '673', '672',
    '670', '599', '598', '597', '596', '595', '594', '593', '592', '591',
    '590', '509', '508', '507', '506', '505', '504', '503', '502', '501',
    '500', '423', '421', '420', '389', '387', '386', '385', '383', '382',
    '381', '380', '378', '377', '376', '375', '374', '373', '372', '371',
    '370', '359', '358', '357', '356', '355', '354', '353', '352', '351',
    '350', '299', '298', '297', '291', '290', '269', '268', '267', '266',
    '265', '264', '263', '262', '261', '260', '258', '257', '256', '255',
    '254', '253', '252', '251', '250', '249', '248', '247', '246', '245',
    '244', '243', '242', '241', '240', '239', '238', '237', '236', '235',
    '234', '233', '232', '231', '230', '229', '228', '227', '226', '225',
    '224', '223', '222', '221', '220', '218', '216', '213', '212', '211',
    '98', '95', '94', '93', '92', '91', '90', '86', '84', '82', '81', '66',
    '65', '64', '63', '62', '61', '60', '58', '57', '56', '55', '54', '53',
    '52', '51', '49', '48', '47', '46', '45', '44', '43', '41', '40', '39',
    '36', '34', '33', '32', '31', '30', '27', '20', '7', '1'
];
export const generateDeviceId = () => {
    const hex = randomBytes(8).toString('hex');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}`;
};
const formatBanDate = (timestamp) => {
    if (!timestamp) {
        return null;
    }
    const ts = typeof timestamp === 'string' ? Number.parseInt(timestamp, 10) : timestamp;
    if (!Number.isFinite(ts) || ts <= 0) {
        return String(timestamp);
    }
    const date = new Date(ts > 1e12 ? ts : ts * 1000);
    return date.toISOString();
};
export const getBanDetails = async (appealToken, options = {}) => {
    try {
        const res = await fetch('https://graph.whatsapp.com/graphql', {
            method: 'POST',
            headers: {
                'User-Agent': options.userAgent || GRAPHQL_UA,
                'Content-Type': 'application/json'
            },
            signal: options.signal ?? AbortSignal.timeout?.(options.timeoutMs ?? 15000),
            body: JSON.stringify({
                access_token: '10158970492107152|c81e066f8f478d57e16d794fb5919b12',
                doc_id: '24565031216472604',
                variables: JSON.stringify({ appeal_token: appealToken })
            })
        });
        if (!res.ok) {
            return {
                isBanned: true,
                error: `GraphQL HTTP ${res.status}`
            };
        }
        const json = await res.json();
        const data = json?.data?.xfb_ban_appeal_status;
        if (!data) {
            return {
                isBanned: true,
                error: 'No ban details found in response'
            };
        }
        return {
            isBanned: true,
            appealStatus: data.appeal_status || data.status || 'UNKNOWN',
            appealResult: data.appeal_result || null,
            banType: data.ban_type || data.reason_type || 'UNKNOWN',
            banReason: data.ban_reason || data.reason || null,
            violationType: data.violation_type || null,
            banDate: formatBanDate(data.ban_timestamp || data.created_at),
            canAppeal: data.can_appeal ?? data.is_appealable ?? true,
            appealToken,
            raw: data
        };
    }
    catch (err) {
        return {
            isBanned: true,
            error: err?.message || String(err)
        };
    }
};
const buildRegistrationParams = (cc, phoneNumber) => {
    const idBytes = randomBytes(16);
    const id = encodeURIComponent(idBytes.toString('latin1'));
    const fdid = randomUUID();
    const expidBytes = randomBytes(16);
    const expid = encodeURIComponent(expidBytes.toString('base64'));
    const authkeyBytes = randomBytes(32);
    const authkey = encodeURIComponent(authkeyBytes.toString('base64'));
    const eRegid = encodeURIComponent(Buffer.from(new Uint32Array([Math.floor(Math.random() * 1000000) + 1]).buffer).toString('base64'));
    const eKeytype = encodeURIComponent(Buffer.from([5]).toString('base64'));
    const eIdent = encodeURIComponent(randomBytes(32).toString('base64'));
    const eSkeyId = encodeURIComponent(Buffer.from([0, 0, 1]).toString('base64'));
    const eSkeyVal = encodeURIComponent(randomBytes(32).toString('base64'));
    const eSkeySig = encodeURIComponent(randomBytes(64).toString('base64'));
    const tokenString = `PdA2DJyKoUrwLw1HK6eiH96865249210${phoneNumber}`;
    const token = createHash('md5').update(tokenString).digest('hex');
    const simMcc = String(Math.floor(Math.random() * 600) + 200).padStart(3, '0');
    const simMnc = String(Math.floor(Math.random() * 90) + 1).padStart(3, '0');
    return `cc=${cc}&in=${phoneNumber}&lc=US&lg=en&sim_mcc=${simMcc}&sim_mnc=${simMnc}&method=sms&token=${token}&id=${id}&fdid=${fdid}&expid=${expid}&authkey=${authkey}&e_regid=${eRegid}&e_keytype=${eKeytype}&e_ident=${eIdent}&e_skey_id=${eSkeyId}&e_skey_val=${eSkeyVal}&e_skey_sig=${eSkeySig}`;
};
export const mobileRegisterExists = async (cc, phoneNumber, options = {}) => {
    const query = buildRegistrationParams(cc, phoneNumber);
    const url = `https://v.whatsapp.net/v2/exist?${query}`;
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'User-Agent': options.userAgent || DEFAULT_UA,
            Accept: 'application/json'
        },
        signal: options.signal ?? AbortSignal.timeout?.(options.timeoutMs ?? 15000)
    });
    const text = await res.text();
    try {
        return JSON.parse(text);
    }
    catch {
        throw new Error(`Invalid response from v.whatsapp.net: ${text.slice(0, 160)}`);
    }
};
export const parsePhoneNumberParts = async (phone) => {
    const raw = String(phone ?? '').trim();
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned || cleaned.length < 7) {
        return null;
    }
    try {
        const mod = await import('libphonenumber-js');
        const parsePhoneNumberFromString = mod.parsePhoneNumberFromString || mod.default;
        if (typeof parsePhoneNumberFromString === 'function') {
            const parsed = parsePhoneNumberFromString(`+${cleaned}`);
            if (parsed?.isValid?.()) {
                return {
                    cc: parsed.countryCallingCode,
                    in: parsed.nationalNumber,
                    full: cleaned
                };
            }
        }
    }
    catch {
        // libphonenumber-js is optional; fall back to built-in prefix table below
    }
    const matchedCode = COMMON_COUNTRY_CODES.find(code => cleaned.startsWith(code) && cleaned.length > code.length + 4);
    if (!matchedCode) {
        return null;
    }
    return {
        cc: matchedCode,
        in: cleaned.slice(matchedCode.length),
        full: cleaned
    };
};
/**
 * Check a phone number's WhatsApp registration / ban / official-app status
 * without requiring an active WhatsApp WebSocket session.
 *
 * @param {string | number} phoneNumber - Phone number with country code (e.g. '94712345678' or '+94 71 234 5678')
 * @param {{ timeoutMs?: number, signal?: AbortSignal, userAgent?: string }} [options]
 */
export const checkStatusWA = async (phoneNumber, options = {}) => {
    const parsed = await parsePhoneNumberParts(phoneNumber);
    const displayNum = parsed?.full || String(phoneNumber ?? '').replace(/\D/g, '');
    if (!parsed) {
        return {
            number: displayNum,
            status: 'invalid',
            isBanned: false,
            isNeedOfficialWa: false,
            error: 'Invalid phone number format (include country code)'
        };
    }
    try {
        const existsRes = await mobileRegisterExists(parsed.cc, parsed.in, options);
        if (existsRes?.reason === 'blocked') {
            if (existsRes.too_recent || existsRes.retry_after) {
                return {
                    number: parsed.full,
                    status: 'rate_limited',
                    isBanned: false,
                    isNeedOfficialWa: false,
                    reason: existsRes.reason,
                    retryAfter: existsRes.retry_after
                };
            }
            let banInfo = {
                isBanned: true,
                appealToken: existsRes.appeal_token || null,
                violationType: existsRes.violation_type || null
            };
            if (existsRes.appeal_token) {
                banInfo = await getBanDetails(existsRes.appeal_token, options);
            }
            return {
                number: parsed.full,
                status: 'banned',
                isBanned: true,
                isNeedOfficialWa: false,
                banInfo
            };
        }
        if (existsRes?.custom_block_screen === 'custom_wa'
            || existsRes?.reason === 'incorrect_app'
            || existsRes?.reason === 'need_official_wa') {
            return {
                number: parsed.full,
                status: 'blocked',
                isBanned: false,
                isNeedOfficialWa: true,
                reason: existsRes.reason
            };
        }
        if (existsRes?.status === 'ok' || existsRes?.status === 'sent' || !existsRes?.reason) {
            return {
                number: parsed.full,
                status: 'active',
                isBanned: false,
                isNeedOfficialWa: false
            };
        }
        return {
            number: parsed.full,
            status: existsRes.status || 'unknown',
            isBanned: false,
            isNeedOfficialWa: false,
            reason: existsRes.reason
        };
    }
    catch (error) {
        return {
            number: parsed.full,
            status: 'error',
            isBanned: false,
            isNeedOfficialWa: false,
            error: error?.message || String(error)
        };
    }
};
