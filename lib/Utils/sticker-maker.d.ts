export interface StickerMakerOptions {
    pack?: string;
    author?: string;
    id?: string;
    type?: 'default' | 'crop' | 'full';
    quality?: number;
    categories?: string[];
    emojis?: string[];
}
export declare function makeSticker(input: Buffer | Uint8Array | string, options?: StickerMakerOptions): Promise<{
    sticker: Buffer;
    exif: Buffer;
    pack: string;
    author: string;
}>;
export declare function createSticker(input: Buffer | Uint8Array | string, options?: StickerMakerOptions): Promise<Buffer>;
