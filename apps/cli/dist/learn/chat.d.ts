import type { DatasetChatRole, LearningDataset, LearningEnvelope, LearningReviewState } from '@zero-ar/contracts';
import type { RunBundleEntries } from './chat-bundle.js';
export interface ChatWeights {
    corrected: number;
    'agent-accepted': number;
}
export declare const DEFAULT_CHAT_WEIGHTS: Readonly<ChatWeights>;
export declare const MAX_CHAT_WEIGHT = 100;
export interface ChatToolCall {
    id: string;
    type: 'function';
    function: {
        name: string;
        arguments: string;
    };
}
export interface ChatMessage {
    role: DatasetChatRole;
    content: string;
    tool_calls?: ChatToolCall[];
    tool_call_id?: string;
}
export interface ChatRow {
    messages: ChatMessage[];
    target: string;
    weight: number;
}
export interface ChatSidecarRow {
    row: number;
    example_id: string;
    dataset_ref: string;
    run_id: string;
    turn: number;
    review_state: LearningReviewState;
    review_refs: string[];
    rights_ref: string;
    target_hash: string;
    weight: number;
    instructions_included: boolean;
}
export interface ChatConversionInput {
    dataset: unknown;
    bundles: ReadonlyMap<string, RunBundleEntries>;
    weights?: Partial<ChatWeights>;
    instructions?: readonly string[];
    replacements?: readonly unknown[];
}
export interface ChatConversion {
    dataset_ref: string;
    rows: ChatRow[];
    sidecar: ChatSidecarRow[];
    corrected: number;
    accepted: number;
    withheld_validation: number;
    instructions_included: number;
    weights: ChatWeights;
}
export declare function chatWeights(given?: Partial<ChatWeights>): ChatWeights;
export declare function readChatDataset(value: unknown): LearningEnvelope<LearningDataset>;
export declare function convertDatasetToChat(input: ChatConversionInput): ChatConversion;
export declare function jsonLines(values: readonly unknown[]): string;
