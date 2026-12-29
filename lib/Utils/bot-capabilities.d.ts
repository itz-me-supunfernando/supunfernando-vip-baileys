export declare const BotCapabilityType: Readonly<{
    UNKNOWN: number;
    RICH_RESPONSE: number;
    PLANNING: number;
    SEARCH: number;
    CODE_EXECUTION: number;
    IMAGE_GENERATION: number;
}>;
export declare const RichSubMessageType: Readonly<{
    TEXT: number;
    CODE: number;
    TABLE: number;
    LATEX: number;
    IMAGE: number;
    LIST: number;
}>;
export declare function normalizeBotCapabilities(input: any): Array<Record<string, any>>;
export declare function buildBotCapabilityMetadata(capabilities: any, extras?: Record<string, any>): Record<string, any>;
export declare function buildBotRichResponse(submessages?: Array<Record<string, any>>, options?: Record<string, any>): Record<string, any>;
export declare const capability: Record<string, any>;
