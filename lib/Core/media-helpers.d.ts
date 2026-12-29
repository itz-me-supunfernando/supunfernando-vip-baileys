export declare function parseAudioDuration(buffer: Uint8Array): number | undefined;
export declare function generateWaveformSamples(buffer: Uint8Array, points?: number): Uint8Array;
export declare function parseImageDimensions(buffer: Uint8Array): { width: number; height: number; mime: string } | undefined;
export declare function fetchLinkMetadata(url: string, timeoutMs?: number): Promise<{
    url: string;
    title: string;
    description: string;
    image?: string;
} | null>;
