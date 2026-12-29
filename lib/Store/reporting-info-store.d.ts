export interface ReportingInfoEntry {
    stanzaId: string;
    reportingTag: Uint8Array | Buffer;
    timestamp: number;
}
export declare function createReportingInfoStore(maxPerJid?: number): {
    add(jid: string, entry: ReportingInfoEntry): void;
    getForJid(jid: string, max?: number): ReportingInfoEntry[];
    getByStanzaId(jid: string, stanzaId: string): ReportingInfoEntry | undefined;
    clear(jid?: string): void;
};
export default createReportingInfoStore;
