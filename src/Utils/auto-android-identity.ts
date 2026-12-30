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
import { Browsers } from './browser-utils.js';
/**
 * WhatsApp withholds view-once media from web-class companions, but fresh
 * pairing (code and QR) is rejected under an Android identity. The working
 * order is: pair as a browser, then reconnect the registered session as an
 * Android phone. This resolver picks that identity per connection attempt;
 * the caller recreates the socket after pairing, as with any reconnect.
 */
export const resolveAutoAndroidBrowser = ({ autoAndroidIdentity, explicitBrowser, registered }) => {
    if (explicitBrowser) {
        return explicitBrowser;
    }
    if (!autoAndroidIdentity) {
        return undefined;
    }
    return registered ? Browsers.androidPhone('Chrome') : Browsers.macOS('Chrome');
};
//# sourceMappingURL=auto-android-identity.js.map