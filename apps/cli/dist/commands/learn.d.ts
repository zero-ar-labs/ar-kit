import type { CliCommandModule } from './command.js';
export declare const learnCommand: CliCommandModule;
export declare function microUsdFrom(text: string): number;
export declare function usageProblem(args: readonly string[]): string | null;
export declare function key(args: readonly string[], operation: string, request: unknown, environment?: Record<string, string | undefined>): string;
