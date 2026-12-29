export function encodeReactionPayload(reaction: any): Uint8Array<ArrayBuffer>;
export function decodeAppDataPayload(data: any): {
    shape: string;
    items: ({
        reaction: {
            transactionId: bigint;
            reaction: string;
        };
        arEffect: {
            transactionId: bigint;
            arEffectId: string;
        };
    } | {
        reaction: {
            transactionId: bigint;
            reaction: string;
        };
        arEffect?: undefined;
    } | {
        arEffect: {
            transactionId: bigint;
            arEffectId: string;
        };
        reaction?: undefined;
    })[];
    truncated: boolean;
} | null;
//# sourceMappingURL=protocol.d.ts.map