// @ts-nocheck
/* supunfernando-vip-baileys — Maintained by Mr. Supun Fernando (https://supunofc.site). */
import { EventEmitter } from 'events';
export class AbstractSocketClient extends EventEmitter {
    constructor(url, config) {
        super();
        this.url = url;
        this.config = config;
        this.setMaxListeners(0);
    }
}
