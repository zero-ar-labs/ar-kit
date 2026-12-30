import type { ApiMediaType, ApiQueryParameterType, ProductArea, ProductMutationIdempotencySource, RouteScope } from './vocab.js';
export { PRODUCT_AREAS, ROUTE_SCOPES } from './vocab.js';
export type { ProductArea, RouteScope } from './vocab.js';
export type ApiRouteAuthorization = {
    public: true;
    reason: string;
} | {
    scopes: readonly RouteScope[];
} | {
    control_verb: {
        default: RouteScope;
        cancel: RouteScope;
        answer_any_of: readonly RouteScope[];
    };
};
export interface ApiRouteQueryParameter {
    name: string;
    type: ApiQueryParameterType;
    required?: boolean;
    minimum?: number;
    maximum?: number;
    default?: string | number | boolean;
    enum?: readonly string[];
    format?: 'date-time';
    minLength?: number;
    maxLength?: number;
    pattern?: string;
}
export interface ApiRouteHeaderParameter {
    name: string;
    argument: string;
    required?: boolean;
    description: string;
    type?: 'integer';
    minimum?: number;
    maximum?: number;
    maxLength?: number;
}
export interface ApiRouteDiagnostic {
    status: 400 | 404 | 409;
    code: string;
    when: string;
}
export interface ApiRoute {
    method: 'GET' | 'POST';
    path: string;
    kind: 'json' | 'bundle' | 'sse';
    request?: string;
    response?: string;
    query?: readonly ApiRouteQueryParameter[];
    query_request?: string;
    headers?: readonly ApiRouteHeaderParameter[];
    diagnostics?: readonly ApiRouteDiagnostic[];
    request_media_type?: ApiMediaType;
    response_media_type?: ApiMediaType;
    area: ProductArea;
    authorization: ApiRouteAuthorization;
    product_mutation?: {
        idempotency_source: ProductMutationIdempotencySource;
        changed_content_code: string;
    };
}
export declare const MAX_UPLOAD_CHUNK_BYTES: number;
export declare const API_ROUTES: {
    readonly health: {
        readonly method: "GET";
        readonly path: "/v1/health";
        readonly kind: "json";
        readonly response: "HealthResponseSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly public: true;
            readonly reason: "Health reports component state and no tenant run data.";
        };
    };
    readonly databaseDoctor: {
        readonly method: "GET";
        readonly path: "/v1/database/doctor";
        readonly kind: "json";
        readonly response: "DatabaseDoctorResponseSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:audit"];
        };
    };
    readonly listRuns: {
        readonly method: "GET";
        readonly path: "/v1/runs";
        readonly kind: "json";
        readonly query_request: "WorkQueryRequestSchema";
        readonly query: readonly [{
            readonly name: "cursor";
            readonly type: "string";
            readonly pattern: "^sha256:[0-9a-f]{64}$";
        }, {
            readonly name: "limit";
            readonly type: "integer";
            readonly minimum: 1;
            readonly maximum: 100;
            readonly default: 50;
        }, {
            readonly name: "lifecycle_state";
            readonly type: "string";
            readonly enum: readonly ["created", "running", "suspended", "cancelled", "finished"];
        }, {
            readonly name: "completion_class";
            readonly type: "string";
            readonly enum: readonly ["working", "verified", "unverified", "rejected", "indeterminate", "exhausted", "cancelled"];
        }, {
            readonly name: "review_state";
            readonly type: "string";
            readonly enum: readonly ["pending", "none"];
        }, {
            readonly name: "publication_ref";
            readonly type: "string";
            readonly pattern: "^sha256:[0-9a-f]{64}$";
        }, {
            readonly name: "created_from";
            readonly type: "string";
            readonly format: "date-time";
        }, {
            readonly name: "created_before";
            readonly type: "string";
            readonly format: "date-time";
        }, {
            readonly name: "correlation_id";
            readonly type: "string";
            readonly minLength: 1;
            readonly maxLength: 256;
        }];
        readonly response: "WorkQueryPageSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly createRun: {
        readonly method: "POST";
        readonly path: "/v1/runs";
        readonly kind: "json";
        readonly request: "IntakeRequestSchema";
        readonly response: "CreatedRunSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:create"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "intake.idempotency.reused";
        };
    };
    readonly createDeferredRun: {
        readonly method: "POST";
        readonly path: "/v1/runs/deferred";
        readonly kind: "json";
        readonly request: "IntakeRequestSchema";
        readonly response: "CreatedRunSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:create"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "intake.idempotency.reused";
        };
    };
    readonly snapshot: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id";
        readonly kind: "json";
        readonly response: "RunSnapshotSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly requestCapabilityAdmission: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/capability-admissions";
        readonly kind: "json";
        readonly request: "CapabilityAdmissionRequestSchema";
        readonly response: "CapabilityAdmissionAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["capability:request"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "capability.admission.idempotency-conflict";
        };
    };
    readonly listCapabilityAdmissions: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/capability-admissions";
        readonly kind: "json";
        readonly query_request: "CapabilityAdmissionListRequestSchema";
        readonly query: readonly [{
            readonly name: "cursor";
            readonly type: "string";
            readonly pattern: "^cap_[0-9a-f]{32}$";
        }, {
            readonly name: "limit";
            readonly type: "integer";
            readonly minimum: 1;
            readonly maximum: 100;
            readonly default: 20;
        }];
        readonly response: "CapabilityAdmissionListSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["capability:read"];
        };
    };
    readonly inspectCapabilityAdmission: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/capability-admissions/:request_id";
        readonly kind: "json";
        readonly response: "CapabilityAdmissionViewSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["capability:read"];
        };
    };
    readonly decideCapabilityAdmission: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/capability-admissions/:request_id/decisions";
        readonly kind: "json";
        readonly request: "CapabilityAdmissionDecisionRequestSchema";
        readonly response: "CapabilityAdmissionAcceptedSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["capability:decide"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "capability.admission.idempotency-conflict";
        };
    };
    readonly cancelCapabilityAdmission: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/capability-admissions/:request_id/cancellations";
        readonly kind: "json";
        readonly request: "CapabilityAdmissionCancellationRequestSchema";
        readonly response: "CapabilityAdmissionAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["capability:cancel"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "capability.admission.idempotency-conflict";
        };
    };
    readonly verificationPlan: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/verification-plan";
        readonly kind: "json";
        readonly response: "VerificationPlanSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly result: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/result";
        readonly kind: "json";
        readonly response: "RunResultSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly outputs: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/outputs";
        readonly kind: "json";
        readonly response: "RunOutputsSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly output: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/outputs/:content_hash";
        readonly kind: "bundle";
        readonly response_media_type: "application/octet-stream";
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "run.output.unknown";
            readonly when: "The run names no output with this content hash.";
        }, {
            readonly status: 409;
            readonly code: "run.output.erased";
            readonly when: "The output was erased or its retention ended, so its bytes are gone.";
        }];
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly reverseVerification: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/verification-reversals";
        readonly kind: "json";
        readonly request: "VerificationReversalRequestSchema";
        readonly response: "VerificationReversalAcceptedSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["run:reverse"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "reversal.idempotency.reused";
        };
    };
    readonly records: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/records";
        readonly kind: "json";
        readonly query: readonly [{
            readonly name: "after";
            readonly type: "integer";
            readonly minimum: 0;
            readonly default: 0;
        }];
        readonly response: "RecordsPageSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly control: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/controls";
        readonly kind: "json";
        readonly request: "ControlRequestSchema";
        readonly response: "ControlAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly control_verb: {
                readonly default: "run:control";
                readonly cancel: "run:cancel";
                readonly answer_any_of: readonly ["review:answer", "run:control"];
            };
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-control-id";
            readonly changed_content_code: "control.reused";
        };
    };
    readonly recordExternalObservation: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/observations";
        readonly kind: "json";
        readonly request: "ExternalObservationRequestSchema";
        readonly response: "ExternalObservationAcceptedSchema";
        readonly headers: readonly [{
            readonly name: "X-Zero-AR-Participant-Token";
            readonly argument: "participant_token";
            readonly required: false;
            readonly maxLength: 16384;
            readonly description: "An optional participant credential: a JWT from the tenant's admitted identity provider, or an approver assertion the application signs with its registered key. The application bearer key remains in Authorization.";
        }];
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["observation:write"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "observation.idempotency.reused";
        };
    };
    readonly decideEffect: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/effects/:effect_id/decisions";
        readonly kind: "json";
        readonly request: "EffectApprovalRequestSchema";
        readonly response: "EffectApprovalAcceptedSchema";
        readonly headers: readonly [{
            readonly name: "X-Zero-AR-Participant-Token";
            readonly argument: "participant_token";
            readonly required: true;
            readonly maxLength: 16384;
            readonly description: "A JWT from the tenant's admitted identity provider, or an approver assertion the application signs with its registered key. The verified subject becomes the exact-effect approver.";
        }];
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["effect:approve"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "effect.approval.idempotency.reused";
        };
    };
    readonly reissueEffectGrant: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/effect-grants/reissuances";
        readonly kind: "json";
        readonly request: "EffectGrantReissueRequestSchema";
        readonly response: "EffectGrantReissueOutcomeSchema";
        readonly headers: readonly [{
            readonly name: "X-Zero-AR-Participant-Token";
            readonly argument: "participant_token";
            readonly required: true;
            readonly maxLength: 16384;
            readonly description: "A JWT from the tenant's admitted participant identity provider. The verified subject becomes the named operator who re-issues the grant.";
        }];
        readonly diagnostics: readonly [{
            readonly status: 400;
            readonly code: "effect.grant.reissue.unavailable";
            readonly when: "a runtime whose effect plane cannot re-issue grants, such as Local Lite";
        }];
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["effect:grant"];
        };
    };
    readonly fork: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/forks";
        readonly kind: "json";
        readonly request: "ForkRequestSchema";
        readonly response: "RunRefSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:fork"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "fork.idempotency.reused";
        };
    };
    readonly reexecute: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/reexecutions";
        readonly kind: "json";
        readonly request: "ReexecuteRequestSchema";
        readonly response: "RunRefSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:reexecute"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "reexecution.idempotency.reused";
        };
    };
    readonly start: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/start";
        readonly kind: "json";
        readonly request: "RunLifecycleCommandRequestSchema";
        readonly response: "StartAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:start"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "run.lifecycle.idempotency.reused";
        };
    };
    readonly resume: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/resume";
        readonly kind: "json";
        readonly request: "RunLifecycleCommandRequestSchema";
        readonly response: "StartAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:resume"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "run.lifecycle.idempotency.reused";
        };
    };
    readonly amendBudgets: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/budget-amendments";
        readonly kind: "json";
        readonly request: "BudgetAmendmentRequestSchema";
        readonly response: "BudgetAmendmentAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:budget"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "budget.amendment.idempotency.reused";
        };
    };
    readonly resumeDeferred: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/resume-deferred";
        readonly kind: "json";
        readonly request: "RunResumeDeferredRequestSchema";
        readonly response: "StartAcceptedSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:resume"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "run.lifecycle.idempotency.reused";
        };
    };
    readonly createRuntimeArtifactSession: {
        readonly method: "POST";
        readonly path: "/v1/artifact-sessions";
        readonly kind: "json";
        readonly request: "RuntimeArtifactSessionRequestSchema";
        readonly response: "RuntimeArtifactSessionStatusSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["artifact:write"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "artifact.idempotency-conflict";
        };
    };
    readonly runtimeArtifactUploadStatus: {
        readonly method: "GET";
        readonly path: "/v1/artifact-sessions/:session_id";
        readonly kind: "json";
        readonly response: "RuntimeArtifactSessionStatusSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["artifact:write"];
        };
    };
    readonly stageRuntimeArtifactChunk: {
        readonly method: "POST";
        readonly path: "/v1/artifact-sessions/:session_id/chunks";
        readonly kind: "bundle";
        readonly request_media_type: "application/octet-stream";
        readonly response: "RuntimeArtifactSessionStatusSchema";
        readonly headers: readonly ApiRouteHeaderParameter[];
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["artifact:write"];
        };
    };
    readonly commitRuntimeArtifact: {
        readonly method: "POST";
        readonly path: "/v1/artifact-sessions/:session_id/commits";
        readonly kind: "json";
        readonly response: "RuntimeArtifactCommittedSessionSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["artifact:write"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "artifact-session-key";
            readonly changed_content_code: "artifact.idempotency-conflict";
        };
    };
    readonly rebuildProjection: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/projection-rebuilds";
        readonly kind: "json";
        readonly response: "RebuildOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:rebuild"];
        };
    };
    readonly eraseSubject: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/erasures";
        readonly kind: "json";
        readonly request: "ErasureRequestSchema";
        readonly response: "ErasureOutcomeSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["operator:erase"];
        };
    };
    readonly exportRun: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/export";
        readonly kind: "bundle";
        readonly response_media_type: "application/x-ndjson";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read", "operator:audit"];
        };
    };
    readonly importRun: {
        readonly method: "POST";
        readonly path: "/v1/imports";
        readonly kind: "bundle";
        readonly request_media_type: "application/x-ndjson";
        readonly response: "ImportOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore"];
        };
    };
    readonly checkRunContinuation: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/continuation-checks";
        readonly kind: "json";
        readonly request: "RunContinuationDeclarationSchema";
        readonly response: "RunContinuationCompatibilityReportSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore"];
        };
    };
    readonly continueImportedRun: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/continuations";
        readonly kind: "json";
        readonly request: "RunContinuationAdmissionRequestSchema";
        readonly response: "RunContinuationAcceptedSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore", "run:resume"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "run.continuation.idempotency-reused";
        };
    };
    readonly handoffRun: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/handoff";
        readonly kind: "json";
        readonly request: "RunHandoffRequestSchema";
        readonly response: "RunHandoffReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "run.handoff.idempotency-reused";
        };
    };
    readonly continuationDestination: {
        readonly method: "GET";
        readonly path: "/v1/continuation-destination";
        readonly kind: "json";
        readonly response: "RunContinuationDestinationIdentitySchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore"];
        };
    };
    readonly streamRecords: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/records/stream";
        readonly kind: "sse";
        readonly query: readonly [{
            readonly name: "after";
            readonly type: "integer";
            readonly minimum: 0;
            readonly default: 0;
        }, {
            readonly name: "after_record";
            readonly type: "integer";
            readonly minimum: 0;
            readonly maximum: number;
        }];
        readonly headers: readonly [{
            readonly name: "Last-Event-ID";
            readonly argument: "last_event_id";
            readonly required: false;
            readonly maxLength: 20;
            readonly description: "The outbox sequence of the last event a reconnecting event-stream client processed. The stream resumes after it. The after query parameter wins when both are sent.";
        }];
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "run.unknown";
            readonly when: "the run does not exist for this principal; the stream never opens";
        }, {
            readonly status: 400;
            readonly code: "stream.cursor.invalid";
            readonly when: "the after_record parameter, after parameter or Last-Event-ID is not a non-negative safe integer sequence";
        }];
        readonly response: "ObservationEventSchema";
        readonly response_media_type: "text/event-stream";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly streamProgress: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/progress/stream";
        readonly kind: "sse";
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "run.unknown";
            readonly when: "the run does not exist for this principal; the stream never opens";
        }];
        readonly response: "ProgressEventSchema";
        readonly response_media_type: "text/event-stream";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly createPublicationSession: {
        readonly method: "POST";
        readonly path: "/v1/publication-sessions";
        readonly kind: "json";
        readonly request: "PublicationSessionRequestSchema";
        readonly response: "PublicationSessionSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly stagePublicationBlob: {
        readonly method: "POST";
        readonly path: "/v1/publication-sessions/:session_id/blobs";
        readonly kind: "json";
        readonly request: "PublicationBlobFrameSchema";
        readonly response: "PublicationBlobAckSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly publicationBlobUploadStatus: {
        readonly method: "GET";
        readonly path: "/v1/publication-sessions/:session_id/blobs/:content_ref";
        readonly kind: "json";
        readonly response: "PublicationBlobUploadStatusSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly stagePublicationBlobChunk: {
        readonly method: "POST";
        readonly path: "/v1/publication-sessions/:session_id/blobs/:content_ref/chunks";
        readonly kind: "bundle";
        readonly request_media_type: "application/octet-stream";
        readonly response: "PublicationBlobUploadStatusSchema";
        readonly headers: readonly ApiRouteHeaderParameter[];
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly finishPublicationBlobUpload: {
        readonly method: "POST";
        readonly path: "/v1/publication-sessions/:session_id/blobs/:content_ref/commits";
        readonly kind: "json";
        readonly response: "PublicationBlobUploadFinishSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly commitPublication: {
        readonly method: "POST";
        readonly path: "/v1/publication-sessions/:session_id/commits";
        readonly kind: "json";
        readonly request: "PublicationCommitRequestSchema";
        readonly response: "PublicationReceiptSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly getPublication: {
        readonly method: "GET";
        readonly path: "/v1/publications/:publication_ref";
        readonly kind: "json";
        readonly response: "PublicationViewSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:read"];
        };
    };
    readonly getDeclaration: {
        readonly method: "GET";
        readonly path: "/v1/declarations/:content_ref";
        readonly kind: "json";
        readonly response: "DeclarationViewSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:read"];
        };
    };
    readonly setRegistryAlias: {
        readonly method: "POST";
        readonly path: "/v1/registry/aliases";
        readonly kind: "json";
        readonly request: "AliasMutationRequestSchema";
        readonly response: "AliasMutationResultSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["registry:alias"];
        };
    };
    readonly deprecateRef: {
        readonly method: "POST";
        readonly path: "/v1/registry/deprecations";
        readonly kind: "json";
        readonly request: "DeprecationRequestSchema";
        readonly response: "RegistryActOutcomeSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["registry:deprecate"];
        };
    };
    readonly quarantineRef: {
        readonly method: "POST";
        readonly path: "/v1/registry/quarantines";
        readonly kind: "json";
        readonly request: "QuarantineRequestSchema";
        readonly response: "RegistryActOutcomeSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["registry:quarantine"];
        };
    };
    readonly setIntakeDrain: {
        readonly method: "POST";
        readonly path: "/v1/intake-drains";
        readonly kind: "json";
        readonly request: "DrainRequestSchema";
        readonly response: "DrainOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:drain"];
        };
    };
    readonly recordIdentityMigrationEvent: {
        readonly method: "POST";
        readonly path: "/v1/product-identity/migration-events";
        readonly kind: "json";
        readonly request: "IdentityMigrationEventRequestSchema";
        readonly response: "IdentityMigrationEventOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:governance"];
        };
    };
    readonly reconcileEffects: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/reconciliations";
        readonly kind: "json";
        readonly response: "ReconciliationOutcomeSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["operator:reconcile"];
        };
    };
    readonly operatorAudit: {
        readonly method: "GET";
        readonly path: "/v1/operator-audit";
        readonly kind: "json";
        readonly response: "OperatorAuditPageSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["operator:audit"];
        };
    };
    readonly reviewInbox: {
        readonly method: "GET";
        readonly path: "/v1/reviews/pending";
        readonly kind: "json";
        readonly query_request: "ReviewInboxQuerySchema";
        readonly query: readonly [{
            readonly name: "kind";
            readonly type: "string";
            readonly enum: readonly ["gap", "human-validator", "approval"];
        }, {
            readonly name: "state";
            readonly type: "string";
            readonly enum: readonly ["pending"];
            readonly default: "pending";
        }, {
            readonly name: "limit";
            readonly type: "integer";
            readonly minimum: 1;
            readonly maximum: 1000;
            readonly default: 100;
        }];
        readonly response: "ReviewInboxSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["review:read"];
        };
    };
    readonly admitModelAdapter: {
        readonly method: "POST";
        readonly path: "/v1/model-adapters";
        readonly kind: "json";
        readonly request: "AdmitModelAdapterRequestSchema";
        readonly response: "AdmittedModelAdapterSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["platform:adapter-admit"];
        };
    };
    readonly createExternalCredentialBinding: {
        readonly method: "POST";
        readonly path: "/v1/credential-bindings";
        readonly kind: "json";
        readonly request: "CreateExternalCredentialBindingRequestSchema";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:write"];
        };
    };
    readonly protectedCredentialIngest: {
        readonly method: "POST";
        readonly path: "/v1/credential-bindings/protected-ingest";
        readonly kind: "json";
        readonly request: "ProtectedCredentialIngestRequestSchema";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:write"];
        };
    };
    readonly inspectCredentialBinding: {
        readonly method: "GET";
        readonly path: "/v1/credential-bindings/:binding_ref";
        readonly kind: "json";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:read"];
        };
    };
    readonly rotateExternalCredential: {
        readonly method: "POST";
        readonly path: "/v1/credential-bindings/:binding_ref/rotations";
        readonly kind: "json";
        readonly request: "RotateExternalCredentialRequestSchema";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:rotate"];
        };
    };
    readonly rotateProtectedCredential: {
        readonly method: "POST";
        readonly path: "/v1/credential-bindings/:binding_ref/protected-rotations";
        readonly kind: "json";
        readonly request: "RotateProtectedCredentialRequestSchema";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:rotate"];
        };
    };
    readonly revokeCredentialBinding: {
        readonly method: "POST";
        readonly path: "/v1/credential-bindings/:binding_ref/revocations";
        readonly kind: "json";
        readonly request: "RevokeCredentialRequestSchema";
        readonly response: "CredentialBindingSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["credential:revoke"];
        };
    };
    readonly createProviderInstance: {
        readonly method: "POST";
        readonly path: "/v1/provider-instances";
        readonly kind: "json";
        readonly request: "CreateProviderInstanceRequestSchema";
        readonly response: "ProviderInstanceSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly listProviderInstances: {
        readonly method: "GET";
        readonly path: "/v1/provider-instances";
        readonly kind: "json";
        readonly response: "ProviderInstanceListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:read"];
        };
    };
    readonly discoverProviderModels: {
        readonly method: "POST";
        readonly path: "/v1/provider-instances/:instance_ref/model-discoveries";
        readonly kind: "json";
        readonly request: "DiscoverProviderModelsRequestSchema";
        readonly response: "ProviderModelDiscoverySchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly syncProviderCatalogue: {
        readonly method: "POST";
        readonly path: "/v1/provider-instances/:instance_ref/catalogue-syncs";
        readonly kind: "json";
        readonly request: "SyncProviderCatalogueRequestSchema";
        readonly response: "ProviderCatalogueSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly providerCatalogue: {
        readonly method: "GET";
        readonly path: "/v1/provider-instances/:instance_ref/catalogue";
        readonly kind: "json";
        readonly response: "ProviderCatalogueSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:read"];
        };
    };
    readonly enableProviderModel: {
        readonly method: "POST";
        readonly path: "/v1/provider-instances/:instance_ref/model-enablement";
        readonly kind: "json";
        readonly request: "EnableProviderModelRequestSchema";
        readonly response: "ProviderModelEntrySchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly modelPool: {
        readonly method: "GET";
        readonly path: "/v1/model-pool";
        readonly kind: "json";
        readonly response: "TenantModelPoolSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:read"];
        };
    };
    readonly setModelAlias: {
        readonly method: "POST";
        readonly path: "/v1/model-pool/aliases";
        readonly kind: "json";
        readonly request: "SetModelAliasRequestSchema";
        readonly response: "TenantModelPoolSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly declareFallbackSet: {
        readonly method: "POST";
        readonly path: "/v1/model-pool/fallback-sets";
        readonly kind: "json";
        readonly request: "DeclareFallbackSetRequestSchema";
        readonly response: "TenantModelPoolSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly setDefaultModelAlias: {
        readonly method: "POST";
        readonly path: "/v1/model-pool/default-alias";
        readonly kind: "json";
        readonly request: "SetDefaultModelAliasRequestSchema";
        readonly response: "TenantModelPoolSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["provider:write"];
        };
    };
    readonly registerToolSource: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources";
        readonly kind: "json";
        readonly request: "RegisterToolSourceRequestSchema";
        readonly response: "ToolSourceSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:write"];
        };
    };
    readonly listToolSources: {
        readonly method: "GET";
        readonly path: "/v1/tool-sources";
        readonly kind: "json";
        readonly response: "ToolSourceListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:read"];
        };
    };
    readonly inspectToolSource: {
        readonly method: "GET";
        readonly path: "/v1/tool-sources/:source_ref";
        readonly kind: "json";
        readonly response: "ToolSourceSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:read"];
        };
    };
    readonly testToolSource: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources/:source_ref/tests";
        readonly kind: "json";
        readonly response: "ToolSourceTestResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:test"];
        };
    };
    readonly syncToolSourceCatalogue: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources/:source_ref/catalogue-syncs";
        readonly kind: "json";
        readonly request: "SyncToolSourceCatalogueRequestSchema";
        readonly response: "ToolSourceCatalogueSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:write"];
        };
    };
    readonly toolSourceCatalogue: {
        readonly method: "GET";
        readonly path: "/v1/tool-sources/:source_ref/catalogue";
        readonly kind: "json";
        readonly response: "ToolSourceCatalogueSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:read"];
        };
    };
    readonly enableToolSourceTools: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources/:source_ref/tool-enablement";
        readonly kind: "json";
        readonly request: "EnableToolSourceToolsRequestSchema";
        readonly response: "ToolSourceEnablementSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:write"];
        };
    };
    readonly disableToolSource: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources/:source_ref/disablement";
        readonly kind: "json";
        readonly request: "ToolSourceStateRequestSchema";
        readonly response: "ToolSourceEnablementSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:write"];
        };
    };
    readonly removeToolSource: {
        readonly method: "POST";
        readonly path: "/v1/tool-sources/:source_ref/removal";
        readonly kind: "json";
        readonly request: "ToolSourceStateRequestSchema";
        readonly response: "ToolSourceEnablementSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:write"];
        };
    };
    readonly registerSource: {
        readonly method: "POST";
        readonly path: "/v1/sources";
        readonly kind: "json";
        readonly request: "RegisterSourceRequestSchema";
        readonly response: "SourceInstanceSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:write"];
        };
    };
    readonly listSources: {
        readonly method: "GET";
        readonly path: "/v1/sources";
        readonly kind: "json";
        readonly response: "SourceListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:read"];
        };
    };
    readonly inspectSource: {
        readonly method: "GET";
        readonly path: "/v1/sources/:source_ref";
        readonly kind: "json";
        readonly response: "SourceInstanceSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:read"];
        };
    };
    readonly snapshotSource: {
        readonly method: "POST";
        readonly path: "/v1/sources/:source_ref/snapshots";
        readonly kind: "json";
        readonly response: "SourceSnapshotSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:write"];
        };
    };
    readonly listSourceSnapshotMembers: {
        readonly method: "GET";
        readonly path: "/v1/sources/:source_ref/snapshot-members";
        readonly kind: "json";
        readonly query_request: "SourceSnapshotPageRequestSchema";
        readonly query: readonly [{
            readonly name: "cursor";
            readonly type: "string";
            readonly minLength: 1;
            readonly maxLength: 512;
        }, {
            readonly name: "limit";
            readonly type: "integer";
            readonly minimum: 1;
            readonly maximum: 100;
            readonly default: 50;
        }];
        readonly response: "SourceSnapshotPageSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:read"];
        };
    };
    readonly preflightSource: {
        readonly method: "POST";
        readonly path: "/v1/sources/:source_ref/preflight";
        readonly kind: "json";
        readonly response: "SourcePreflightSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["source:read"];
        };
    };
    readonly registerEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments";
        readonly kind: "json";
        readonly request: "RegisterEnvironmentRequestSchema";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly environmentCapabilities: {
        readonly method: "GET";
        readonly path: "/v1/environment-capabilities";
        readonly kind: "json";
        readonly response: "EnvironmentDeploymentCapabilityListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly publishEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/publications";
        readonly kind: "json";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly enableEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/enablement";
        readonly kind: "json";
        readonly request: "EnvironmentProfileStateRequestSchema";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly drainEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/drain";
        readonly kind: "json";
        readonly request: "EnvironmentProfileStateRequestSchema";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly disableEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/disablement";
        readonly kind: "json";
        readonly request: "EnvironmentProfileStateRequestSchema";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly rotateEnvironmentCredentials: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/credential-rotations";
        readonly kind: "json";
        readonly request: "EnvironmentCredentialRotationRequestSchema";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:write"];
        };
    };
    readonly listEnvironments: {
        readonly method: "GET";
        readonly path: "/v1/environments";
        readonly kind: "json";
        readonly response: "EnvironmentProfileListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly inspectEnvironment: {
        readonly method: "GET";
        readonly path: "/v1/environments/:profile_ref";
        readonly kind: "json";
        readonly response: "EnvironmentProfileRegistrationSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly doctorEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/doctor";
        readonly kind: "json";
        readonly request: "EnvironmentDoctorRequestSchema";
        readonly response: "EnvironmentDoctorResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly conformEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environments/:profile_ref/conformance";
        readonly kind: "json";
        readonly request: "EnvironmentConformanceRequestSchema";
        readonly response: "EnvironmentConformanceResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:conformance"];
        };
    };
    readonly listEnvironmentJobs: {
        readonly method: "GET";
        readonly path: "/v1/environment-jobs";
        readonly kind: "json";
        readonly response: "EnvironmentJobListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly observeEnvironmentJob: {
        readonly method: "GET";
        readonly path: "/v1/environment-jobs/:job_id";
        readonly kind: "json";
        readonly response: "ObserveEnvironmentJobResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly cancelEnvironmentJob: {
        readonly method: "POST";
        readonly path: "/v1/environment-job-cancellations";
        readonly kind: "json";
        readonly request: "EnvironmentJobActionRequestSchema";
        readonly response: "CancelEnvironmentJobResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:cancel"];
        };
    };
    readonly reconcileEnvironmentJob: {
        readonly method: "POST";
        readonly path: "/v1/environment-job-reconciliations";
        readonly kind: "json";
        readonly request: "EnvironmentJobRefRequestSchema";
        readonly response: "ReconcileEnvironmentJobResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:reconcile"];
        };
    };
    readonly teardownEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environment-teardowns";
        readonly kind: "json";
        readonly request: "EnvironmentJobActionRequestSchema";
        readonly response: "TeardownEnvironmentResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:teardown"];
        };
    };
    readonly abandonEnvironment: {
        readonly method: "POST";
        readonly path: "/v1/environment-abandonments";
        readonly kind: "json";
        readonly request: "EnvironmentAbandonJobRequestSchema";
        readonly response: "AbandonEnvironmentResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:abandon"];
        };
    };
    readonly sweepEnvironments: {
        readonly method: "POST";
        readonly path: "/v1/environment-sweeps";
        readonly kind: "json";
        readonly request: "EnvironmentSweepRequestSchema";
        readonly response: "EnvironmentSweepResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:reconcile", "environment:teardown"];
        };
    };
    readonly environmentMetrics: {
        readonly method: "GET";
        readonly path: "/v1/environment-metrics";
        readonly kind: "json";
        readonly response: "EnvironmentMetricsSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["environment:read"];
        };
    };
    readonly writeMemoryAssertion: {
        readonly method: "POST";
        readonly path: "/v1/memory/assertions";
        readonly kind: "json";
        readonly request: "MemoryAssertionInputSchema";
        readonly response: "MemoryWriteOutcomeSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["memory:write"];
        };
    };
    readonly supersedeMemoryAssertion: {
        readonly method: "POST";
        readonly path: "/v1/memory/assertions/:assertion_id/supersessions";
        readonly kind: "json";
        readonly request: "MemorySupersedeRequestSchema";
        readonly response: "MemorySupersedeOutcomeSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["memory:write"];
        };
    };
    readonly readMemoryHistory: {
        readonly method: "POST";
        readonly path: "/v1/memory/history-reads";
        readonly kind: "json";
        readonly request: "MemoryHistoryRequestSchema";
        readonly response: "MemoryHistoryResponseSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["memory:read"];
        };
    };
    readonly eraseMemorySubject: {
        readonly method: "POST";
        readonly path: "/v1/memory/subject-erasures";
        readonly kind: "json";
        readonly request: "MemorySubjectErasureRequestSchema";
        readonly response: "MemorySubjectErasureOutcomeSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["memory:erase"];
        };
    };
    readonly exportMemorySubject: {
        readonly method: "POST";
        readonly path: "/v1/memory/exports";
        readonly kind: "json";
        readonly request: "MemorySubjectTransferRequestSchema";
        readonly response: "MemorySubjectTransferBundleSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:audit"];
        };
    };
    readonly importMemorySubject: {
        readonly method: "POST";
        readonly path: "/v1/memory/imports";
        readonly kind: "json";
        readonly request: "MemorySubjectImportRequestSchema";
        readonly response: "MemorySubjectImportOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:restore"];
        };
    };
    readonly readRunMemory: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/memory-reads";
        readonly kind: "json";
        readonly request: "MemoryReadRequestSchema";
        readonly response: "RunMemoryReadOutcomeSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["memory:read"];
        };
    };
    readonly contextReplay: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/contexts/:turn";
        readonly kind: "json";
        readonly response: "ContextReplaySchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly wakeSchedulerReport: {
        readonly method: "GET";
        readonly path: "/v1/scheduler/wakes";
        readonly kind: "json";
        readonly response: "WakeSchedulerReportSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:audit"];
        };
    };
    readonly controllers: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/controllers";
        readonly kind: "json";
        readonly response: "ControllersViewSchema";
        readonly area: "results-and-audit";
        readonly authorization: {
            readonly scopes: readonly ["run:read"];
        };
    };
    readonly calibrateAttention: {
        readonly method: "POST";
        readonly path: "/v1/attention/calibrations";
        readonly kind: "json";
        readonly request: "AttentionCalibrationRequestSchema";
        readonly response: "AttentionCalibrationReportSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:attention"];
        };
    };
    readonly publishAttentionCapacitySnapshot: {
        readonly method: "POST";
        readonly path: "/v1/attention/capacity-snapshots";
        readonly kind: "json";
        readonly request: "AttentionCapacitySnapshotPublishRequestSchema";
        readonly response: "AttentionCapacitySnapshotSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:attention"];
        };
    };
    readonly currentAttentionCapacitySnapshot: {
        readonly method: "GET";
        readonly path: "/v1/attention/capacity-snapshots/current";
        readonly kind: "json";
        readonly response: "AttentionCapacitySnapshotSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:attention"];
        };
    };
    readonly attentionDashboard: {
        readonly method: "GET";
        readonly path: "/v1/attention/dashboard";
        readonly kind: "json";
        readonly response: "AttentionDashboardSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["review:read"];
        };
    };
    readonly sweepArtifacts: {
        readonly method: "POST";
        readonly path: "/v1/artifact-sweeps";
        readonly kind: "json";
        readonly request: "ArtifactSweepRequestSchema";
        readonly response: "ArtifactSweepResultSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:reconcile"];
        };
    };
    readonly exportPublication: {
        readonly method: "GET";
        readonly path: "/v1/publications/:publication_ref/export";
        readonly kind: "bundle";
        readonly response_media_type: "application/x-ndjson";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:read"];
        };
    };
    readonly importPublication: {
        readonly method: "POST";
        readonly path: "/v1/publication-imports";
        readonly kind: "bundle";
        readonly request_media_type: "application/x-ndjson";
        readonly response: "PublicationImportOutcomeSchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:create"];
        };
    };
    readonly rebuildRegistry: {
        readonly method: "POST";
        readonly path: "/v1/registry/rebuilds";
        readonly kind: "json";
        readonly response: "RegistryRebuildOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:rebuild"];
        };
    };
    readonly rebuildLearning: {
        readonly method: "POST";
        readonly path: "/v1/learning/rebuilds";
        readonly kind: "json";
        readonly response: "LearningRebuildOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["operator:rebuild"];
        };
    };
    readonly registerLearningTask: {
        readonly method: "POST";
        readonly path: "/v1/learning/tasks";
        readonly kind: "json";
        readonly request: "LearningTaskRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
    };
    readonly declareDestination: {
        readonly method: "POST";
        readonly path: "/v1/learning/destinations";
        readonly kind: "json";
        readonly request: "LearningDestinationRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:export"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 409;
            readonly code: "learning.destination.conflict";
            readonly when: "the destination id is already declared with a different body";
        }];
    };
    readonly grantLearningRights: {
        readonly method: "POST";
        readonly path: "/v1/learning/rights";
        readonly kind: "json";
        readonly request: "LearningRightsRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.destination.unknown";
            readonly when: "a named destination id is not declared for this tenant";
        }];
    };
    readonly withdrawLearningRights: {
        readonly method: "POST";
        readonly path: "/v1/learning/rights/:rights_ref/withdrawals";
        readonly kind: "json";
        readonly request: "LearningWithdrawalRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.rights.unknown";
            readonly when: "no rights grant with this ref is recorded for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.rights.withdrawn";
            readonly when: "the grant was already withdrawn under another key";
        }];
    };
    readonly recordReview: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/turns/:turn/reviews";
        readonly kind: "json";
        readonly request: "LearningReviewRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.decision.unknown";
            readonly when: "the run has no completed model call for the turn";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 400;
            readonly code: "learning.rights.missing";
            readonly when: "no current rights grant for the run or its family permits review";
        }, {
            readonly status: 409;
            readonly code: "learning.review.duplicate";
            readonly when: "the same review, by the same reviewer with the same body, is already recorded under another key, whatever its standing";
        }, {
            readonly status: 409;
            readonly code: "learning.review.revision-unnamed";
            readonly when: "the reviewer already has a current review of the turn under this task and criterion, and the request does not name it in supersedes";
        }, {
            readonly status: 409;
            readonly code: "learning.review.supersede-invalid";
            readonly when: "supersedes names a review that is unknown, on another turn, by another reviewer, or no longer current";
        }, {
            readonly status: 409;
            readonly code: "learning.review.family-conflict";
            readonly when: "a current review of the turn names another family";
        }];
    };
    readonly reviewHistory: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/turns/:turn/reviews";
        readonly kind: "json";
        readonly response: "LearningReviewHistorySchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
    };
    readonly capturedDecision: {
        readonly method: "GET";
        readonly path: "/v1/runs/:run_id/turns/:turn/decision";
        readonly kind: "json";
        readonly response: "LearningDecisionCaptureSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.decision.unknown";
            readonly when: "the run has no completed model call for the turn";
        }];
    };
    readonly withdrawReview: {
        readonly method: "POST";
        readonly path: "/v1/learning/reviews/:review_ref/withdrawals";
        readonly kind: "json";
        readonly request: "LearningWithdrawalRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.review.unknown";
            readonly when: "no review with this ref is recorded for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.review.withdraw-foreign";
            readonly when: "the caller is not the reviewer who recorded the review";
        }, {
            readonly status: 409;
            readonly code: "learning.review.withdrawn";
            readonly when: "the review was already withdrawn under another key";
        }];
    };
    readonly recordOutcome: {
        readonly method: "POST";
        readonly path: "/v1/learning/outcomes";
        readonly kind: "json";
        readonly request: "LearningOutcomeRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:review"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
    };
    readonly exportDataset: {
        readonly method: "POST";
        readonly path: "/v1/learning/datasets";
        readonly kind: "json";
        readonly request: "LearningDatasetExportRequestSchema";
        readonly response: "LearningDatasetExportOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:export"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.destination.unknown";
            readonly when: "the destination id is not declared for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.destination.purpose";
            readonly when: "the declared destination does not list the policy purpose";
        }, {
            readonly status: 409;
            readonly code: "learning.dataset.moved";
            readonly when: "the learning stream changed while the dataset was selected, three times in a row";
        }];
    };
    readonly getDataset: {
        readonly method: "GET";
        readonly path: "/v1/learning/datasets/:dataset_ref";
        readonly kind: "json";
        readonly response: "LearningDatasetStatusSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:export"];
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.dataset.unknown";
            readonly when: "no dataset with this ref was exported for this tenant";
        }];
    };
    readonly sweepLearningLineage: {
        readonly method: "POST";
        readonly path: "/v1/learning/sweeps";
        readonly kind: "json";
        readonly response: "LearningSweepOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:export"];
        };
    };
    readonly freezeEvaluation: {
        readonly method: "POST";
        readonly path: "/v1/learning/evaluations";
        readonly kind: "json";
        readonly request: "LearningEvaluationFreezeRequestSchema";
        readonly response: "LearningEvaluationFreezeOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:evaluate"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 409;
            readonly code: "learning.evaluation.family-exported";
            readonly when: "a case family sits in a dataset the tenant has exported, for any task";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.families-unknown";
            readonly when: "an exported dataset predates recorded families, so it must be exported again";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.moved";
            readonly when: "a dataset was exported while the evaluation was frozen, three times in a row";
        }];
    };
    readonly getEvaluation: {
        readonly method: "GET";
        readonly path: "/v1/learning/evaluations/:evaluation_ref";
        readonly kind: "json";
        readonly response: "LearningEvaluationViewSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:export"];
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.evaluation.unknown";
            readonly when: "no evaluation with this ref was frozen for this tenant";
        }];
    };
    readonly recordQualification: {
        readonly method: "POST";
        readonly path: "/v1/learning/evaluations/:evaluation_ref/qualifications";
        readonly kind: "json";
        readonly request: "LearningQualificationRequestSchema";
        readonly response: "LearningQualificationOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.evaluation.unknown";
            readonly when: "no evaluation with this ref was frozen for this tenant";
        }, {
            readonly status: 404;
            readonly code: "learning.dataset.unknown";
            readonly when: "a named dataset was not exported for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.after-export";
            readonly when: "a named dataset was exported before the evaluation froze";
        }, {
            readonly status: 409;
            readonly code: "learning.dataset.quarantined";
            readonly when: "a named dataset is quarantined, or the currency check found it stale and recorded why";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.family-exported";
            readonly when: "a case family sits in a dataset the tenant has exported";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.families-unknown";
            readonly when: "an exported dataset predates recorded families, so it must be exported again";
        }, {
            readonly status: 409;
            readonly code: "learning.qualification.arm";
            readonly when: "the arm is not one the evaluation compares";
        }, {
            readonly status: 409;
            readonly code: "learning.qualification.cases";
            readonly when: "the runs do not name one distinct run for every frozen case";
        }, {
            readonly status: 409;
            readonly code: "learning.qualification.run-before-freeze";
            readonly when: "a run was admitted at or before the time the evaluation froze";
        }, {
            readonly status: 409;
            readonly code: "learning.qualification.run-ineligible";
            readonly when: "a run is unknown or unfinished, or ran another objective, agent, model or validator set, or took a person's input";
        }];
    };
    readonly setLearningCapacity: {
        readonly method: "POST";
        readonly path: "/v1/learning/capacity";
        readonly kind: "json";
        readonly request: "LearningCapacityRequestSchema";
        readonly response: "LearningCapacityOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 409;
            readonly code: "learning.capacity.below-held";
            readonly when: "the ceiling is below what the pool holds in reservations and has charged";
        }];
    };
    readonly registerTrainer: {
        readonly method: "POST";
        readonly path: "/v1/learning/trainers";
        readonly kind: "json";
        readonly request: "LearningTrainerRequestSchema";
        readonly response: "LearningEventReceiptSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.destination.unknown";
            readonly when: "the destination id is not declared for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.destination";
            readonly when: "the destination is not a trainer destination, or does not list the training purpose";
        }];
    };
    readonly requestTraining: {
        readonly method: "POST";
        readonly path: "/v1/learning/training-jobs";
        readonly kind: "json";
        readonly request: "LearningTrainingJobRequestSchema";
        readonly response: "LearningTrainingOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.trainer.unknown";
            readonly when: "no trainer with this id is registered for this tenant";
        }, {
            readonly status: 404;
            readonly code: "learning.dataset.unknown";
            readonly when: "the dataset was not exported for this tenant";
        }, {
            readonly status: 404;
            readonly code: "learning.evaluation.unknown";
            readonly when: "no evaluation with this ref was frozen for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.after-export";
            readonly when: "the dataset was exported before the evaluation froze";
        }, {
            readonly status: 409;
            readonly code: "learning.evaluation.family-exported";
            readonly when: "a case family of the evaluation sits in a dataset the tenant has exported";
        }, {
            readonly status: 409;
            readonly code: "learning.dataset.quarantined";
            readonly when: "the dataset is quarantined, or the currency check found it stale and recorded why";
        }, {
            readonly status: 409;
            readonly code: "learning.training.dataset";
            readonly when: "the dataset holds no example, serves another task, or was exported for another destination than the trainer sits behind";
        }, {
            readonly status: 409;
            readonly code: "learning.training.evaluation";
            readonly when: "the evaluation was frozen for another task";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.ceiling";
            readonly when: "max_cost is above the trainer's registered ceiling";
        }, {
            readonly status: 409;
            readonly code: "learning.capacity.missing";
            readonly when: "no training capacity is set for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.capacity.short";
            readonly when: "the learning pool has less left than max_cost";
        }, {
            readonly status: 409;
            readonly code: "learning.capacity.overrun-unacknowledged";
            readonly when: "a recorded overrun has no acknowledgment, so the pool admits nothing new";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.unreachable";
            readonly when: "the request is reserved and recorded, and the trainer could not be reached; reconcile retries";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.redirect";
            readonly when: "the trainer answered with a redirect, which is refused; the reservation stays held";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.reply-invalid";
            readonly when: "the trainer answered outside the job format or for another request; the reservation stays held";
        }];
    };
    readonly trainingJob: {
        readonly method: "GET";
        readonly path: "/v1/learning/training-jobs/:request_ref";
        readonly kind: "json";
        readonly response: "LearningTrainingJobViewSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.training.unknown";
            readonly when: "no training request with this ref is recorded for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.unreachable";
            readonly when: "the trainer could not be reached; nothing changed";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.redirect";
            readonly when: "the trainer answered with a redirect, which is refused";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.reply-invalid";
            readonly when: "the trainer answered outside the job format or for another request";
        }];
    };
    readonly reconcileTraining: {
        readonly method: "POST";
        readonly path: "/v1/learning/training-jobs/:request_ref/reconciliations";
        readonly kind: "json";
        readonly response: "LearningTrainingJobViewSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.training.unknown";
            readonly when: "no training request with this ref is recorded for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.dataset.quarantined";
            readonly when: "the trainer holds no job and the dataset went stale; the lease settles with nothing charged";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.unreachable";
            readonly when: "the trainer could not be reached; nothing changed";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.redirect";
            readonly when: "the trainer answered with a redirect, which is refused";
        }, {
            readonly status: 409;
            readonly code: "learning.trainer.reply-invalid";
            readonly when: "the trainer answered outside the job format or for another request";
        }];
    };
    readonly acknowledgeOverrun: {
        readonly method: "POST";
        readonly path: "/v1/learning/training-jobs/:request_ref/acknowledgments";
        readonly kind: "json";
        readonly request: "LearningOverrunAcknowledgmentRequestSchema";
        readonly response: "LearningTrainingOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:train"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.training.unknown";
            readonly when: "no training request with this ref is recorded for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.training.no-overrun";
            readonly when: "the request has no recorded overrun to acknowledge";
        }];
    };
    readonly stageRelease: {
        readonly method: "POST";
        readonly path: "/v1/learning/releases";
        readonly kind: "json";
        readonly request: "LearningReleaseStageRequestSchema";
        readonly response: "LearningReleaseOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.task.unknown";
            readonly when: "the manifest names a task that is not registered for this tenant";
        }, {
            readonly status: 404;
            readonly code: "learning.release.unknown";
            readonly when: "previous_release_ref names no release staged for this tenant";
        }, {
            readonly status: 409;
            readonly code: "learning.release.task-name";
            readonly when: "the task name does not make a registry alias, which takes lowercase dot-separated names";
        }, {
            readonly status: 409;
            readonly code: "learning.release.predecessor-task";
            readonly when: "previous_release_ref names a release of another task";
        }, {
            readonly status: 409;
            readonly code: "learning.release.tenant";
            readonly when: "the manifest names another tenant";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }];
    };
    readonly listReleases: {
        readonly method: "GET";
        readonly path: "/v1/learning/releases";
        readonly kind: "json";
        readonly response: "LearningReleaseListSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
    };
    readonly checkRelease: {
        readonly method: "POST";
        readonly path: "/v1/learning/releases/:release_ref/checks";
        readonly kind: "json";
        readonly request: "LearningReleaseCheckRequestSchema";
        readonly response: "LearningReleaseCheckOutcomeSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.release.unknown";
            readonly when: "no release with this ref is staged for this tenant";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 409;
            readonly code: "learning.release.withdrawn";
            readonly when: "the release was withheld or rolled back";
        }];
    };
    readonly approveRelease: {
        readonly method: "POST";
        readonly path: "/v1/learning/releases/:release_ref/approvals";
        readonly kind: "json";
        readonly request: "LearningReleaseDecisionRequestSchema";
        readonly response: "LearningReleaseOutcomeSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:promote"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.release.unknown";
            readonly when: "no release with this ref is staged for this tenant";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 409;
            readonly code: "learning.release.not-owner";
            readonly when: "the caller is not the owner registered for the release's task";
        }, {
            readonly status: 409;
            readonly code: "learning.release.withdrawn";
            readonly when: "the release was withheld or rolled back";
        }, {
            readonly status: 409;
            readonly code: "learning.release.unchecked";
            readonly when: "the runtime's last check of the release did not pass, or none was recorded";
        }, {
            readonly status: 409;
            readonly code: "learning.release.unqualified";
            readonly when: "no qualification binds the release's agent, model, evaluation, arm and datasets";
        }, {
            readonly status: 409;
            readonly code: "learning.release.below-threshold";
            readonly when: "the latest qualification bound to the release did not meet the frozen thresholds";
        }, {
            readonly status: 409;
            readonly code: "learning.release.distribution-rights";
            readonly when: "a rights grant behind a dataset does not permit distribution, or was withdrawn";
        }, {
            readonly status: 409;
            readonly code: "learning.release.predecessor";
            readonly when: "the release does not follow the release active for its task now";
        }, {
            readonly status: 409;
            readonly code: "learning.dataset.quarantined";
            readonly when: "a dataset behind the release is quarantined, or the currency check found it stale and recorded why";
        }, {
            readonly status: 409;
            readonly code: "learning.training.quarantined";
            readonly when: "the training job behind the release is quarantined";
        }, {
            readonly status: 409;
            readonly code: "learning.training.overrun-unacknowledged";
            readonly when: "the training job carries an overrun no operator has acknowledged";
        }, {
            readonly status: 409;
            readonly code: "learning.training.not-completed";
            readonly when: "the training job did not complete and settle on its final cost";
        }, {
            readonly status: 409;
            readonly code: "learning.release.registry-unwired";
            readonly when: "this cell has no publication registry, so the task alias cannot move";
        }];
    };
    readonly withholdRelease: {
        readonly method: "POST";
        readonly path: "/v1/learning/releases/:release_ref/withholdings";
        readonly kind: "json";
        readonly request: "LearningReleaseDecisionRequestSchema";
        readonly response: "LearningReleaseOutcomeSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:promote"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.release.unknown";
            readonly when: "no release with this ref is staged for this tenant";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 409;
            readonly code: "learning.release.not-owner";
            readonly when: "the caller is not the owner registered for the release's task";
        }, {
            readonly status: 409;
            readonly code: "learning.release.withdrawn";
            readonly when: "the release was already rolled back";
        }, {
            readonly status: 409;
            readonly code: "learning.release.moved";
            readonly when: "the active release of the task changed while the withholding was recorded; send it again";
        }];
    };
    readonly rollbackRelease: {
        readonly method: "POST";
        readonly path: "/v1/learning/releases/:release_ref/rollbacks";
        readonly kind: "json";
        readonly request: "LearningReleaseRollbackRequestSchema";
        readonly response: "LearningReleaseOutcomeSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:promote"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "learning.release.unknown";
            readonly when: "no release with this ref is staged for this tenant";
        }, {
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 409;
            readonly code: "learning.release.not-owner";
            readonly when: "the caller is not the owner registered for the release's task";
        }, {
            readonly status: 409;
            readonly code: "learning.release.not-active";
            readonly when: "the release is not the active release of its task";
        }, {
            readonly status: 409;
            readonly code: "learning.release.rollback-target";
            readonly when: "to_release_ref is not the release that becomes active once this one leaves service";
        }];
    };
    readonly activeRelease: {
        readonly method: "GET";
        readonly path: "/v1/learning/tasks/:task/release";
        readonly kind: "json";
        readonly response: "LearningActiveReleaseSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["learning:release"];
        };
    };
    readonly startReleasedRun: {
        readonly method: "POST";
        readonly path: "/v1/learning/tasks/:task/runs";
        readonly kind: "json";
        readonly request: "LearningReleasedRunRequestSchema";
        readonly response: "LearningReleasedRunOutcomeSchema";
        readonly area: "run";
        readonly authorization: {
            readonly scopes: readonly ["run:create"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "learning.event.conflict";
        };
        readonly diagnostics: readonly [{
            readonly status: 400;
            readonly code: "learning.actor.refused";
            readonly when: "the key belongs to an agent, model or runtime principal";
        }, {
            readonly status: 409;
            readonly code: "learning.release.none";
            readonly when: "the task has no active release";
        }, {
            readonly status: 409;
            readonly code: "learning.release.moved";
            readonly when: "the active release of the task changed while the admission was recorded; send it again";
        }, {
            readonly status: 409;
            readonly code: "learning.release.model-mismatch";
            readonly when: "the run was admitted with another model than the release pins";
        }];
    };
    readonly replayVerifiedRun: {
        readonly method: "POST";
        readonly path: "/v1/runs/:run_id/replays";
        readonly kind: "json";
        readonly request: "DecisionReplayRequestSchema";
        readonly response: "RunResultSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["learning:release", "run:create"];
        };
        readonly product_mutation: {
            readonly idempotency_source: "request-idempotency-key";
            readonly changed_content_code: "decision.replay.key-bound";
        };
        readonly diagnostics: readonly [{
            readonly status: 404;
            readonly code: "run.unknown";
            readonly when: "the source run is not in this store";
        }, {
            readonly status: 400;
            readonly code: "decision.replay.operator";
            readonly when: "the key belongs to an agent or model principal";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.operator-foreign";
            readonly when: "the caller is not the accountable principal of the source run";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.source-unverified";
            readonly when: "the source run did not finish complete on the verdict verified, or is itself a replay";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.source-reversed";
            readonly when: "a person reversed the source run, whole or in part";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.binding-mismatch";
            readonly when: "the artifact, evidence, procedure or task contract ref differs from the source run";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.out-of-scope";
            readonly when: "the source is not one verified inline item with no tools, effects, input artifacts, sources, memory, sub-runs or human input, or its validators are not pinned deterministic disconnected content checks with no repair";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.key-bound";
            readonly when: "the key already names a replay of another source run, or another request";
        }, {
            readonly status: 409;
            readonly code: "decision.replay.not-reproduced";
            readonly when: "admission today does not reproduce the source agent, procedure and contract, or the stored output no longer satisfies its item schema";
        }];
    };
    readonly registryAliasHistory: {
        readonly method: "GET";
        readonly path: "/v1/registry/aliases/:alias/history";
        readonly kind: "json";
        readonly response: "AliasHistorySchema";
        readonly area: "build-and-publish";
        readonly authorization: {
            readonly scopes: readonly ["publication:read"];
        };
    };
    readonly toolSourceDrift: {
        readonly method: "GET";
        readonly path: "/v1/tool-sources/:source_ref/drift";
        readonly kind: "json";
        readonly response: "ToolSourceDriftReportSchema";
        readonly area: "administration";
        readonly authorization: {
            readonly scopes: readonly ["tool-source:read"];
        };
    };
    readonly listEffectTargets: {
        readonly method: "GET";
        readonly path: "/v1/effect-targets";
        readonly kind: "json";
        readonly diagnostics: readonly [{
            readonly status: 400;
            readonly code: "effect.authority.unwired";
            readonly when: "a runtime that attaches no effect authority port, which is every hosted tenant in this build";
        }];
        readonly response: "EffectTargetListSchema";
        readonly area: "review-and-authority";
        readonly authorization: {
            readonly scopes: readonly ["effect:read"];
        };
    };
};
export type RouteName = keyof typeof API_ROUTES;
export declare function routeParams(path: string): string[];
export declare function routePath(name: RouteName, params?: Record<string, string>): string;
