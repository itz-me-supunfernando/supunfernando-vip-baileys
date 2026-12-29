export declare function buildReasoningSteps(steps?: Array<string | Record<string, any>>): Array<Record<string, any>>;
export declare function buildSearchSteps(queries?: Array<string | Record<string, any>>): Array<Record<string, any>>;
export declare function mixedSteps(items?: Array<string | Record<string, any>>): Array<Record<string, any>>;
export declare function replayPlanningOnly(sock: any, jid: string, steps?: any[], options?: Record<string, any>): Promise<any>;
export declare function replayPlanning(sock: any, jid: string, steps?: any[], finalContent?: string | Record<string, any>, options?: Record<string, any>): Promise<any>;
