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

export const GROUP_ADDRESSING_MODES = Object.freeze(['pn', 'lid'])

export const isUsableGroupMetadata = metadata => {
    if (!metadata || typeof metadata !== 'object') {
        return false
    }
    if (!Array.isArray(metadata.participants)) {
        return false
    }
    return GROUP_ADDRESSING_MODES.includes(metadata.addressingMode)
}

export const describeUnusableGroupMetadata = metadata => {
    if (!metadata || typeof metadata !== 'object') {
        return 'nothing cached'
    }
    if (!Array.isArray(metadata.participants)) {
        return 'no participants'
    }
    if (metadata.addressingMode === undefined || metadata.addressingMode === null) {
        return 'no addressingMode'
    }
    return `addressingMode ${JSON.stringify(metadata.addressingMode)} is not pn or lid`
}
