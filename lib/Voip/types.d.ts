export const CallState: any;
export const CallDirection: any;
export const CallMediaType: any;
export const EndCallReason: any;
export const PayloadType: any;
export namespace DEFAULT_VIDEO_CONFIG {
    let width: number;
    let height: number;
    let frameRate: number;
    let clockRate: number;
}
export namespace DEFAULT_AUDIO_CONFIG {
    let sampleRate: number;
    let captureChunkSize: number;
    let playbackOutputSize: number;
    let maxBufferSize: number;
    let intervalMs: number;
}
export const SRTP_SEND_AUTH_TAG_LEN: 4;
export const SRTP_RECV_AUTH_TAG_LEN: 4;
export const SRTP_AUTH_TAG_LEN: 4;
export namespace SRTP_LABEL {
    let ENCRYPTION: number;
    let AUTH: number;
    let SALT: number;
}
export namespace SRTCP_LABEL {
    let ENCRYPTION_1: number;
    export { ENCRYPTION_1 as ENCRYPTION };
    let AUTH_1: number;
    export { AUTH_1 as AUTH };
    let SALT_1: number;
    export { SALT_1 as SALT };
}
export const RTCP_AUTH_TAG_LEN: 10;
export const WA_RELAY_PORT: 3480;
export const WA_DTLS_FINGERPRINT: "sha-256 F9:CA:0C:98:A3:CC:71:D6:42:CE:5A:E2:53:D2:15:20:D3:1B:BA:D8:57:A4:F0:AF:BE:0B:FB:F3:6B:0C:A0:68";
//# sourceMappingURL=types.d.ts.map