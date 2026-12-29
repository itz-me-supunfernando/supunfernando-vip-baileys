export declare const PlanningStepStatus: Readonly<{
    PENDING: 'pending';
    IN_PROGRESS: 'in_progress';
    COMPLETED: 'completed';
    FAILED: 'failed';
}>;
export interface PlanningStep {
    id?: string;
    title: string;
    status?: string;
}
export declare function buildSteps(items?: Array<string | PlanningStep>): PlanningStep[];
export declare function buildProgressIndicator(steps?: Array<string | PlanningStep>, label?: string): string;
export declare function buildCompositingPlaceholder(text?: string): { text: string };
export declare function buildPlainPlaceholder(text?: string): { text: string };
export declare function metaTyping(sock: any, jid: string, durationMs?: number): Promise<void>;
export declare function sendMetaComposited(sock: any, jid: string, chunks?: string[], options?: Record<string, any>): Promise<any>;
