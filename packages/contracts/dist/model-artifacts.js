import { z } from 'zod';
import { COMPLETION_PROPOSAL_VERSIONS, EVIDENCE_GRADES, MEMORY_CLASSIFICATIONS, MODEL_ARTIFACT_CONTENT_KINDS, DOWNLOAD_ONLY_MEDIA_TYPES, OUTPUT_EXAMINATIONS, OUTPUT_ROLES, RUN_TERMINALS, VERDICTS, } from "./vocab.js";
const hash = z.string().regex(/^sha256:[0-9a-f]{64}$/, 'expected sha256:<64 hex>');
const mediaType = z.string().regex(/^[^\s/]+\/[^\s]+$/, 'expected a media type').max(128);
const artifactHandle = z.string().regex(/^artifact:\/\/[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]+$/, 'expected an artifact handle').max(512);
export const MODEL_ARTIFACT_BYTES_CEILING = 5 * 1_048_576;
export const COMPLETION_OUTPUTS_LIMIT = 64;
export const ModelArtifactNameSchema = z.string().min(1).max(255)
    .regex(/^[^/\\\u0000-\u001f\u007f]+$/, 'expected a display name with no path separator or control character')
    .refine((value) => !/^\.+$/.test(value), 'expected a display name, and a name made only of dots reads as a path');
export const ModelArtifactContentSchema = z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('utf8'), text: z.string() }),
    z.strictObject({ kind: z.literal('json'), value: z.unknown() }),
]);
export const ModelArtifactCreateInputSchema = z.strictObject({
    name: ModelArtifactNameSchema,
    media_type: mediaType,
    role: z.enum(OUTPUT_ROLES),
    classification: z.enum(MEMORY_CLASSIFICATIONS),
    content: ModelArtifactContentSchema,
    idempotency_key: z.string().min(1).max(128).regex(/^[\x21-\x7e]+$/, 'expected printable characters with no spaces'),
    input_artifacts: z.array(artifactHandle).max(32).nullable().optional(),
});
export const ModelArtifactDescriptorSchema = z.strictObject({
    schema: z.literal('zero-ar-model-artifact/1'),
    artifact_ref: artifactHandle,
    manifest_ref: hash,
    content_hash: hash,
    bytes: z.number().int().positive(),
    media_type: mediaType,
    classification: z.enum(MEMORY_CLASSIFICATIONS),
    role: z.enum(OUTPUT_ROLES),
});
export const ModelArtifactProvenanceSchema = z.strictObject({
    name: ModelArtifactNameSchema,
    role: z.enum(OUTPUT_ROLES),
    content_kind: z.enum(MODEL_ARTIFACT_CONTENT_KINDS),
    request_fingerprint: hash,
    turn: z.number().int().min(0),
    model_call_id: z.string().min(1).max(512).nullable(),
    model_ref: z.string().min(1).max(512),
    branch_id: z.string().min(1).max(128),
    input_artifacts: z.array(artifactHandle).max(32),
});
export const CompletionOutputReferenceSchema = z.strictObject({
    artifact_ref: artifactHandle,
    role: z.enum(OUTPUT_ROLES),
    derived_from: artifactHandle.nullable().optional(),
});
export const CompletionProposalSchema = z.strictObject({
    version: z.literal(COMPLETION_PROPOSAL_VERSIONS[0]),
    summary: z.string().min(1),
    outputs: z.array(CompletionOutputReferenceSchema).max(COMPLETION_OUTPUTS_LIMIT),
});
export const CompletionOutputSchema = z.strictObject({
    artifact_ref: artifactHandle,
    manifest_ref: hash,
    content_hash: hash,
    bytes: z.number().int().positive(),
    media_type: mediaType,
    classification: z.enum(MEMORY_CLASSIFICATIONS),
    evidence_grade: z.enum(EVIDENCE_GRADES),
    role: z.enum(OUTPUT_ROLES),
    derived_from: artifactHandle.optional(),
    examination: z.enum(OUTPUT_EXAMINATIONS).optional(),
});
export const CompletionProposedOutputsSchema = z.strictObject({
    version: z.literal(COMPLETION_PROPOSAL_VERSIONS[0]),
    outputs: z.array(CompletionOutputSchema).max(COMPLETION_OUTPUTS_LIMIT),
});
export const RunOutputsSchema = z.strictObject({
    run_id: z.string().regex(/^run_[0-9a-f]{32}$/, 'expected a run id'),
    terminal: z.enum(RUN_TERMINALS).nullable(),
    verdict: z.enum(VERDICTS).nullable(),
    summary: z.string().nullable(),
    outputs: z.array(CompletionOutputSchema).max(COMPLETION_OUTPUTS_LIMIT),
});
export function servedMediaType(media_type) {
    const base = media_type.split(';', 1)[0].trim().toLowerCase();
    return /^[a-z0-9!#$&^_.+-]{1,127}\/[a-z0-9!#$&^_.+-]{1,127}$/.test(base) ? base : 'application/octet-stream';
}
export function isDownloadOnlyMediaType(media_type) {
    return DOWNLOAD_ONLY_MEDIA_TYPES.includes(servedMediaType(media_type));
}
export function completionProposalFromInput(input) {
    if (typeof input['summary'] !== 'string' || !Array.isArray(input['outputs']))
        return null;
    const parsed = CompletionProposalSchema.safeParse({ version: COMPLETION_PROPOSAL_VERSIONS[0], summary: input['summary'], outputs: input['outputs'] });
    return parsed.success ? parsed.data : null;
}
