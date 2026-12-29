export function buildWhatsappRtcpCname(entropy: any): Uint8Array<ArrayBuffer>;
export function buildSenderReport(localSsrc: any, stats: any, nowMs: any): Uint8Array<ArrayBuffer>;
export function buildSourceDescription(localSsrc: any, cname: any): Uint8Array<ArrayBuffer>;
export function buildSenderReportWithSdes(localSsrc: any, stats: any, nowMs: any, cname: any): Uint8Array<ArrayBuffer>;
export function generateWhatsappRtcpCname(): Uint8Array<ArrayBuffer>;
export namespace RTCP_PT {
    let SR: number;
    let SDES: number;
}
//# sourceMappingURL=rtcp.d.ts.map