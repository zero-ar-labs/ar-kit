import type { ZeroARClient } from '@zero-ar/client';
import type { ChatWeights } from './chat.js';
export type ChatExportClient = Pick<ZeroARClient, 'getDataset' | 'exportRun'>;
export interface ChatExportRequest {
    dataset: unknown;
    bundles?: readonly string[];
    weights?: Partial<ChatWeights>;
    instructions?: readonly string[];
    replacements?: readonly unknown[];
    out: string;
}
export interface ChatExportOutcome {
    dataset_ref: string;
    out: string;
    sidecar: string;
    rows: number;
    corrected: number;
    accepted: number;
    withheld_validation: number;
    instructions_included: number;
    weights: ChatWeights;
    supplied_runs: string[];
    fetched_runs: string[];
}
export declare function sidecarPath(out: string): string;
export declare function exportChatDataset(client: ChatExportClient, request: ChatExportRequest): Promise<ChatExportOutcome>;
