/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export interface CheckStatusOptions {
    timeoutMs?: number;
    signal?: AbortSignal;
    userAgent?: string;
}

export interface BanDetailsResult {
    isBanned: boolean;
    appealStatus?: string;
    appealResult?: any;
    banType?: string;
    banReason?: string | null;
    violationType?: string | null;
    banDate?: string | null;
    canAppeal?: boolean;
    appealToken?: string | null;
    error?: string;
    raw?: any;
}

export interface CheckStatusWAResult {
    number: string;
    status: 'active' | 'banned' | 'blocked' | 'rate_limited' | 'invalid' | 'error' | string;
    isBanned: boolean;
    isNeedOfficialWa: boolean;
    reason?: string;
    retryAfter?: number;
    banInfo?: BanDetailsResult;
    error?: string;
}

export function generateDeviceId(): string;
export function getBanDetails(appealToken: string, options?: CheckStatusOptions): Promise<BanDetailsResult>;
export function mobileRegisterExists(cc: string, phoneNumber: string, options?: CheckStatusOptions): Promise<any>;
export function parsePhoneNumberParts(phone: string | number): Promise<{ cc: string; in: string; full: string } | null>;
export function checkStatusWA(phoneNumber: string | number, options?: CheckStatusOptions): Promise<CheckStatusWAResult>;
