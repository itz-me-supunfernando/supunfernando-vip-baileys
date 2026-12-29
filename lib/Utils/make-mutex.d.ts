/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
export function makeMutex(): {
    mutex(code: any): any;
};
export function makeKeyedMutex(): {
    mutex(key: any, task: any): Promise<any>;
};
