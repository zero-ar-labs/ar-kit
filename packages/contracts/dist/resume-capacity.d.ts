import type { RunLeaseDenomination, RunLeasePool } from './vocab.js';
import type { ResumeCapacityPosture } from './schemas.js';
export interface ResumeCeiling {
    pool: RunLeasePool;
    denomination: RunLeaseDenomination;
    ceiling: number;
}
export declare function parseResumeCeilings(value: unknown, source: string): ResumeCeiling[];
export declare function parseResumeCeilingsVariable(value: string | undefined, name: string): ResumeCeiling[];
export declare function resumeCapacityPosture(ceilings: readonly ResumeCeiling[]): ResumeCapacityPosture;
