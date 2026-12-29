export declare function generateTableContent(headers?: string[], rows?: Array<any[]>, title?: string): Record<string, any>;
export declare function generateListContent(items?: string[], title?: string): Record<string, any>;
export declare function generateCodeBlockContent(code?: string, language?: string): Record<string, any>;
export declare function generateLatexContent(expression?: string, text?: string): Record<string, any>;
export declare function captureUnifiedResponse(blocks?: Array<string | Record<string, any>>): Array<Record<string, any>>;
export declare function generateUnifiedResponseContent(blocks?: Array<string | Record<string, any>>, options?: Record<string, any>): Record<string, any>;
export declare function generateRichMessageContent(submessages?: Array<string | Record<string, any>>, options?: Record<string, any>): Record<string, any>;
