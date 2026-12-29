export declare function parseCooldownMs(value: number | string): number;
export declare function extractFastText(message: any): string;
export declare class CommandBuilder {
    constructor(name?: string);
    pattern(name: string): this;
    alias(...aliases: Array<string | string[]>): this;
    desc(text: string): this;
    category(cat: string): this;
    cooldown(msOrStr: number | string): this;
    fromMe(flag?: boolean): this;
    ownerOnly(flag?: boolean): this;
    groupOnly(flag?: boolean): this;
    privateOnly(flag?: boolean): this;
    adminOnly(flag?: boolean): this;
    botAdminOnly(flag?: boolean): this;
    run(fn: (ctx: any) => Promise<any> | any): Record<string, any>;
    build(): Record<string, any>;
}
export declare const command: (name?: string) => CommandBuilder;
export declare const defineCommand: (def: Record<string, any>) => Record<string, any>;
export declare class CommandEngine {
    prefixes: string[];
    owners: Set<string>;
    commands: Map<string, any>;
    aliases: Map<string, string>;
    constructor(options?: { prefix?: string; prefixes?: string[]; owners?: string[]; cooldownCacheMax?: number });
    use(mw: (ctx: any, def: any) => Promise<boolean | void> | boolean | void): this;
    register(cmdOrBuilder: CommandBuilder | Record<string, any>): this;
    resolve(name: string): any;
    matchPrefix(text: string): { prefix: string; body: string } | null;
    handleMessage(sock: any, msg: any): Promise<boolean>;
    loadDirectory(dir: string, options?: { watch?: boolean }): Promise<this>;
    destroy(): void;
}
export declare const createCommandEngine: (options?: any) => CommandEngine;
export default CommandEngine;
