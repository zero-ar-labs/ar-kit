import { z } from 'zod';
export declare const MODEL_ARTIFACT_BYTES_CEILING: number;
export declare const COMPLETION_OUTPUTS_LIMIT = 64;
export declare const ModelArtifactNameSchema: z.ZodString;
export declare const ModelArtifactContentSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"utf8">;
    text: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"json">;
    value: z.ZodUnknown;
}, z.core.$strict>], "kind">;
export type ModelArtifactContent = z.infer<typeof ModelArtifactContentSchema>;
export declare const ModelArtifactCreateInputSchema: z.ZodObject<{
    name: z.ZodString;
    media_type: z.ZodString;
    role: z.ZodEnum<{
        "primary-result": "primary-result";
        "supporting-result": "supporting-result";
        evidence: "evidence";
        "machine-readable-result": "machine-readable-result";
        preview: "preview";
    }>;
    classification: z.ZodEnum<{
        public: "public";
        internal: "internal";
        confidential: "confidential";
        restricted: "restricted";
    }>;
    content: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"utf8">;
        text: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"json">;
        value: z.ZodUnknown;
    }, z.core.$strict>], "kind">;
    idempotency_key: z.ZodString;
    input_artifacts: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodString>>>;
}, z.core.$strict>;
export type ModelArtifactCreateInput = z.infer<typeof ModelArtifactCreateInputSchema>;
export declare const ModelArtifactDescriptorSchema: z.ZodObject<{
    schema: z.ZodLiteral<"zero-ar-model-artifact/1">;
    artifact_ref: z.ZodString;
    manifest_ref: z.ZodString;
    content_hash: z.ZodString;
    bytes: z.ZodNumber;
    media_type: z.ZodString;
    classification: z.ZodEnum<{
        public: "public";
        internal: "internal";
        confidential: "confidential";
        restricted: "restricted";
    }>;
    role: z.ZodEnum<{
        "primary-result": "primary-result";
        "supporting-result": "supporting-result";
        evidence: "evidence";
        "machine-readable-result": "machine-readable-result";
        preview: "preview";
    }>;
}, z.core.$strict>;
export type ModelArtifactDescriptor = z.infer<typeof ModelArtifactDescriptorSchema>;
export declare const ModelArtifactProvenanceSchema: z.ZodObject<{
    name: z.ZodString;
    role: z.ZodEnum<{
        "primary-result": "primary-result";
        "supporting-result": "supporting-result";
        evidence: "evidence";
        "machine-readable-result": "machine-readable-result";
        preview: "preview";
    }>;
    content_kind: z.ZodEnum<{
        utf8: "utf8";
        json: "json";
    }>;
    request_fingerprint: z.ZodString;
    turn: z.ZodNumber;
    model_call_id: z.ZodNullable<z.ZodString>;
    model_ref: z.ZodString;
    branch_id: z.ZodString;
    input_artifacts: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type ModelArtifactProvenance = z.infer<typeof ModelArtifactProvenanceSchema>;
export declare const CompletionOutputReferenceSchema: z.ZodObject<{
    artifact_ref: z.ZodString;
    role: z.ZodEnum<{
        "primary-result": "primary-result";
        "supporting-result": "supporting-result";
        evidence: "evidence";
        "machine-readable-result": "machine-readable-result";
        preview: "preview";
    }>;
    derived_from: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strict>;
export type CompletionOutputReference = z.infer<typeof CompletionOutputReferenceSchema>;
export declare const CompletionProposalSchema: z.ZodObject<{
    version: z.ZodLiteral<2>;
    summary: z.ZodString;
    outputs: z.ZodArray<z.ZodObject<{
        artifact_ref: z.ZodString;
        role: z.ZodEnum<{
            "primary-result": "primary-result";
            "supporting-result": "supporting-result";
            evidence: "evidence";
            "machine-readable-result": "machine-readable-result";
            preview: "preview";
        }>;
        derived_from: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type CompletionProposal = z.infer<typeof CompletionProposalSchema>;
export declare const CompletionOutputSchema: z.ZodObject<{
    artifact_ref: z.ZodString;
    manifest_ref: z.ZodString;
    content_hash: z.ZodString;
    bytes: z.ZodNumber;
    media_type: z.ZodString;
    classification: z.ZodEnum<{
        public: "public";
        internal: "internal";
        confidential: "confidential";
        restricted: "restricted";
    }>;
    evidence_grade: z.ZodEnum<{
        original: "original";
        derived: "derived";
        "model-generated": "model-generated";
    }>;
    role: z.ZodEnum<{
        "primary-result": "primary-result";
        "supporting-result": "supporting-result";
        evidence: "evidence";
        "machine-readable-result": "machine-readable-result";
        preview: "preview";
    }>;
    derived_from: z.ZodOptional<z.ZodString>;
    examination: z.ZodOptional<z.ZodEnum<{
        none: "none";
        partial: "partial";
        whole: "whole";
        manifest: "manifest";
    }>>;
}, z.core.$strict>;
export type CompletionOutput = z.infer<typeof CompletionOutputSchema>;
export declare const CompletionProposedOutputsSchema: z.ZodObject<{
    version: z.ZodLiteral<2>;
    outputs: z.ZodArray<z.ZodObject<{
        artifact_ref: z.ZodString;
        manifest_ref: z.ZodString;
        content_hash: z.ZodString;
        bytes: z.ZodNumber;
        media_type: z.ZodString;
        classification: z.ZodEnum<{
            public: "public";
            internal: "internal";
            confidential: "confidential";
            restricted: "restricted";
        }>;
        evidence_grade: z.ZodEnum<{
            original: "original";
            derived: "derived";
            "model-generated": "model-generated";
        }>;
        role: z.ZodEnum<{
            "primary-result": "primary-result";
            "supporting-result": "supporting-result";
            evidence: "evidence";
            "machine-readable-result": "machine-readable-result";
            preview: "preview";
        }>;
        derived_from: z.ZodOptional<z.ZodString>;
        examination: z.ZodOptional<z.ZodEnum<{
            none: "none";
            partial: "partial";
            whole: "whole";
            manifest: "manifest";
        }>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type CompletionProposedOutputs = z.infer<typeof CompletionProposedOutputsSchema>;
export declare const RunOutputsSchema: z.ZodObject<{
    run_id: z.ZodString;
    terminal: z.ZodNullable<z.ZodEnum<{
        cancelled: "cancelled";
        complete: "complete";
        unverified_artifact: "unverified_artifact";
    }>>;
    verdict: z.ZodNullable<z.ZodEnum<{
        verified: "verified";
        rejected: "rejected";
        indeterminate: "indeterminate";
        exhausted: "exhausted";
    }>>;
    summary: z.ZodNullable<z.ZodString>;
    outputs: z.ZodArray<z.ZodObject<{
        artifact_ref: z.ZodString;
        manifest_ref: z.ZodString;
        content_hash: z.ZodString;
        bytes: z.ZodNumber;
        media_type: z.ZodString;
        classification: z.ZodEnum<{
            public: "public";
            internal: "internal";
            confidential: "confidential";
            restricted: "restricted";
        }>;
        evidence_grade: z.ZodEnum<{
            original: "original";
            derived: "derived";
            "model-generated": "model-generated";
        }>;
        role: z.ZodEnum<{
            "primary-result": "primary-result";
            "supporting-result": "supporting-result";
            evidence: "evidence";
            "machine-readable-result": "machine-readable-result";
            preview: "preview";
        }>;
        derived_from: z.ZodOptional<z.ZodString>;
        examination: z.ZodOptional<z.ZodEnum<{
            none: "none";
            partial: "partial";
            whole: "whole";
            manifest: "manifest";
        }>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type RunOutputs = z.infer<typeof RunOutputsSchema>;
export declare function servedMediaType(media_type: string): string;
export declare function isDownloadOnlyMediaType(media_type: string): boolean;
export declare function completionProposalFromInput(input: Record<string, unknown>): CompletionProposal | null;
