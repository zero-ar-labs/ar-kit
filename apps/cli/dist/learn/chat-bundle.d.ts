import type { Entry } from '@zero-ar/contracts';
export interface RunBundleEntries {
    run_id: string;
    entries: ReadonlyMap<string, Entry>;
    positions: ReadonlyMap<number, string>;
}
export declare function readRunBundleEntries(text: string): RunBundleEntries;
