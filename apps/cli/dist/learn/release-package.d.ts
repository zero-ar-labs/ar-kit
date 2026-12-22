import type { LearningReleaseHardware, LearningReleaseManifest, LearningReleaseObject, LearningReleaseProblem } from '@zero-ar/contracts';
export interface ReleaseInput {
    role: LearningReleaseObject['role'];
    name: string;
    path: string;
}
export interface ReleaseHost {
    os: string;
    arch: string;
    memory_bytes: number;
    accelerator: string | null;
}
export type ReleasePlan = Omit<LearningReleaseManifest, 'format' | 'objects'>;
export interface ReleaseCheck {
    ref: string;
    manifest: LearningReleaseManifest | null;
    problems: LearningReleaseProblem[];
}
export declare const RELEASE_INSTALL_STATEMENT = "install checked the package offline, imported its native publication and wrote a provider entry for a local OpenAI-compatible host. It loaded no weights and ran no offline cold install; serving the weights and starting the host with networking off stay steps for the operator.";
export declare function objectPath(directory: string, sha256: string): string;
export declare function packRelease(directory: string, plan: ReleasePlan, inputs: readonly ReleaseInput[]): {
    ref: string;
    manifest: LearningReleaseManifest;
};
export declare function readRelease(directory: string): {
    ref: string;
    manifest: LearningReleaseManifest;
} | {
    problem: string;
};
export declare function observedHost(): ReleaseHost;
export declare function hardwareProblem(hardware: LearningReleaseHardware, host: ReleaseHost): string | null;
export declare function releaseArchive(directory: string, manifest: LearningReleaseManifest): {
    archive: string;
    bundle_ref: string;
} | {
    problem: string;
};
export declare function checkReleasePackage(directory: string, host: ReleaseHost, expected_ref?: string): ReleaseCheck;
export declare function hostFrom(file: string): ReleaseHost;
export declare function hostConfig(ref: string, manifest: LearningReleaseManifest): {
    format: "zero-ar-release-host/1";
    release_ref: string;
    tenant: string;
    task: string;
    alias: string;
    agent_ref: string;
    model_ref: string;
    provider: {
        provider: "openai-compatible";
        profile: "generic-openai-compatible";
        endpoint: string;
        model: string;
        context_window_tokens: number | null;
    };
    hardware: {
        os: string;
        arch: string;
        minimum_memory_bytes: number;
        accelerator: string | null;
    };
    weights: {
        role: "adapter" | "publication" | "config" | "agent" | "weights" | "base" | "tokenizer" | "licenses";
        name: string;
        sha256: string;
    }[];
};
