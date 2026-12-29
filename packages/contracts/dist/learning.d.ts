import { z } from 'zod';
import type { LearningEventKind } from './vocab.js';
export declare function learningActorRefusal(actor: string, kind?: LearningEventKind): string | null;
export declare function compareLearningKeys(a: string, b: string): number;
export declare function learningRef(body: unknown): string;
export declare function learningTargetHash(target: string): string;
export declare function datasetExampleId(input: {
    run_id: string;
    turn: number;
    review_refs: readonly string[];
}): string;
export declare const LearningDecisionSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-decision/1">;
    tenant: z.ZodString;
    run_id: z.ZodString;
    turn: z.ZodNumber;
    context_ref: z.ZodString;
    instructions_hash: z.ZodString;
    model_ref: z.ZodString;
    agent_ref: z.ZodString;
    contract_ref: z.ZodNullable<z.ZodString>;
    input_entry_ids: z.ZodArray<z.ZodString>;
    input_hashes: z.ZodArray<z.ZodString>;
    output_entry_id: z.ZodNullable<z.ZodString>;
    output_hash: z.ZodNullable<z.ZodString>;
    missing: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningDecision = z.infer<typeof LearningDecisionSchema>;
export declare const LearningReviewSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-review/1">;
    tenant: z.ZodString;
    run_id: z.ZodString;
    turn: z.ZodNumber;
    decision_ref: z.ZodString;
    action: z.ZodEnum<{
        accept: "accept";
        correct: "correct";
        "request-evidence": "request-evidence";
        unresolved: "unresolved";
    }>;
    target: z.ZodOptional<z.ZodString>;
    reason: z.ZodString;
    evidence_refs: z.ZodArray<z.ZodString>;
    task: z.ZodString;
    criterion: z.ZodString;
    family: z.ZodString;
    scope: z.ZodEnum<{
        case: "case";
        client: "client";
    }>;
    reusable: z.ZodBoolean;
    supersedes: z.ZodNullable<z.ZodString>;
    reviewer: z.ZodString;
}, z.core.$strict>;
export type LearningReview = z.infer<typeof LearningReviewSchema>;
export declare const LearningReviewRecordSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-review-record/1">;
    tenant: z.ZodString;
    review: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-review/1">;
        tenant: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        decision_ref: z.ZodString;
        action: z.ZodEnum<{
            accept: "accept";
            correct: "correct";
            "request-evidence": "request-evidence";
            unresolved: "unresolved";
        }>;
        target: z.ZodOptional<z.ZodString>;
        reason: z.ZodString;
        evidence_refs: z.ZodArray<z.ZodString>;
        task: z.ZodString;
        criterion: z.ZodString;
        family: z.ZodString;
        scope: z.ZodEnum<{
            case: "case";
            client: "client";
        }>;
        reusable: z.ZodBoolean;
        supersedes: z.ZodNullable<z.ZodString>;
        reviewer: z.ZodString;
    }, z.core.$strict>;
    decision: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-decision/1">;
        tenant: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        context_ref: z.ZodString;
        instructions_hash: z.ZodString;
        model_ref: z.ZodString;
        agent_ref: z.ZodString;
        contract_ref: z.ZodNullable<z.ZodString>;
        input_entry_ids: z.ZodArray<z.ZodString>;
        input_hashes: z.ZodArray<z.ZodString>;
        output_entry_id: z.ZodNullable<z.ZodString>;
        output_hash: z.ZodNullable<z.ZodString>;
        missing: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    review_time_verdict: z.ZodNullable<z.ZodEnum<{
        verified: "verified";
        rejected: "rejected";
        indeterminate: "indeterminate";
        exhausted: "exhausted";
    }>>;
}, z.core.$strict>;
export type LearningReviewRecord = z.infer<typeof LearningReviewRecordSchema>;
export declare const LearningReviewWithdrawalSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-review-withdrawal/1">;
    tenant: z.ZodString;
    review_ref: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReviewWithdrawal = z.infer<typeof LearningReviewWithdrawalSchema>;
export declare const LearningRightsSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-rights/1">;
    tenant: z.ZodString;
    subject: z.ZodObject<{
        kind: z.ZodEnum<{
            run: "run";
            family: "family";
        }>;
        id: z.ZodString;
    }, z.core.$strict>;
    case_purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    target_purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    destination_refs: z.ZodArray<z.ZodString>;
    terms_ref: z.ZodString;
    owner: z.ZodString;
    client_scope: z.ZodString;
}, z.core.$strict>;
export type LearningRights = z.infer<typeof LearningRightsSchema>;
export declare const LearningRightsWithdrawalSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-rights-withdrawal/1">;
    tenant: z.ZodString;
    rights_ref: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningRightsWithdrawal = z.infer<typeof LearningRightsWithdrawalSchema>;
export declare function isHttpsOrigin(value: string): boolean;
export declare const LearningDestinationSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-destination/1">;
    tenant: z.ZodString;
    destination_id: z.ZodString;
    kind: z.ZodEnum<{
        file: "file";
        trainer: "trainer";
        host: "host";
    }>;
    origin: z.ZodNullable<z.ZodString>;
    purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    redaction_policy_ref: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningDestination = z.infer<typeof LearningDestinationSchema>;
export declare const LearningOutcomeSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-outcome/1">;
    tenant: z.ZodString;
    run_id: z.ZodString;
    turn: z.ZodNumber;
    correct: z.ZodBoolean;
    source: z.ZodString;
    evidence_ref: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningOutcome = z.infer<typeof LearningOutcomeSchema>;
export declare const LearningTaskSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-learning-task/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    owner: z.ZodString;
    assignment_classes: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningTask = z.infer<typeof LearningTaskSchema>;
export declare const LearningSourcePositionSchema: z.ZodObject<{
    run_id: z.ZodString;
    seq: z.ZodNumber;
    chain_hash: z.ZodString;
}, z.core.$strict>;
export type LearningSourcePosition = z.infer<typeof LearningSourcePositionSchema>;
export declare const LearningDatasetPolicySchema: z.ZodObject<{
    version: z.ZodNumber;
    purpose: z.ZodEnum<{
        evaluation: "evaluation";
        training: "training";
    }>;
    splits: z.ZodObject<{
        by: z.ZodEnum<{
            family: "family";
        }>;
        train_ppm: z.ZodNumber;
        validation_ppm: z.ZodNumber;
    }, z.core.$strict>;
    redactions: z.ZodArray<z.ZodObject<{
        entry_id: z.ZodString;
        source_hash: z.ZodString;
        replacement_hash: z.ZodString;
        reason: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningDatasetPolicy = z.infer<typeof LearningDatasetPolicySchema>;
export declare const LearningDatasetExampleSchema: z.ZodObject<{
    example_id: z.ZodString;
    run_id: z.ZodString;
    turn: z.ZodNumber;
    run_verdict: z.ZodLiteral<"verified">;
    verdict_record_ref: z.ZodString;
    review_state: z.ZodEnum<{
        "agent-accepted": "agent-accepted";
        corrected: "corrected";
    }>;
    review_refs: z.ZodArray<z.ZodString>;
    rights_ref: z.ZodString;
    origin: z.ZodEnum<{
        agent: "agent";
        expert: "expert";
    }>;
    criterion: z.ZodString;
    family: z.ZodString;
    split: z.ZodEnum<{
        train: "train";
        validation: "validation";
    }>;
    evidence_links: z.ZodArray<z.ZodObject<{
        run_id: z.ZodString;
        entry_id: z.ZodString;
        content_hash: z.ZodString;
    }, z.core.$strict>>;
    input: z.ZodArray<z.ZodObject<{
        entry_id: z.ZodString;
        content_hash: z.ZodString;
        source_content_hash: z.ZodString;
    }, z.core.$strict>>;
    context_ref: z.ZodString;
    instructions_hash: z.ZodString;
    model_ref: z.ZodString;
    agent_ref: z.ZodString;
    contract_ref: z.ZodNullable<z.ZodString>;
    target: z.ZodString;
    target_hash: z.ZodString;
}, z.core.$strict>;
export type LearningDatasetExample = z.infer<typeof LearningDatasetExampleSchema>;
export declare const LearningDatasetExclusionSchema: z.ZodObject<{
    run_id: z.ZodString;
    turn: z.ZodNumber;
    reason: z.ZodEnum<{
        "run-not-verified": "run-not-verified";
        "verification-reversed": "verification-reversed";
        "source-erased": "source-erased";
        "missing-rights": "missing-rights";
        "destination-not-granted": "destination-not-granted";
        "missing-context": "missing-context";
        "redaction-source-changed": "redaction-source-changed";
        "withdrawn-or-superseded": "withdrawn-or-superseded";
        "reviewer-disagreement": "reviewer-disagreement";
        "independently-incorrect": "independently-incorrect";
        "no-reusable-target": "no-reusable-target";
        "frozen-evaluation-family": "frozen-evaluation-family";
        "outside-selection-split": "outside-selection-split";
    }>;
}, z.core.$strict>;
export type LearningDatasetExclusion = z.infer<typeof LearningDatasetExclusionSchema>;
export declare const LearningDatasetSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-dataset/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    policy: z.ZodObject<{
        version: z.ZodNumber;
        purpose: z.ZodEnum<{
            evaluation: "evaluation";
            training: "training";
        }>;
        splits: z.ZodObject<{
            by: z.ZodEnum<{
                family: "family";
            }>;
            train_ppm: z.ZodNumber;
            validation_ppm: z.ZodNumber;
        }, z.core.$strict>;
        redactions: z.ZodArray<z.ZodObject<{
            entry_id: z.ZodString;
            source_hash: z.ZodString;
            replacement_hash: z.ZodString;
            reason: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    destination_ref: z.ZodString;
    source_positions: z.ZodArray<z.ZodObject<{
        run_id: z.ZodString;
        seq: z.ZodNumber;
        chain_hash: z.ZodString;
    }, z.core.$strict>>;
    examples: z.ZodArray<z.ZodObject<{
        example_id: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        run_verdict: z.ZodLiteral<"verified">;
        verdict_record_ref: z.ZodString;
        review_state: z.ZodEnum<{
            "agent-accepted": "agent-accepted";
            corrected: "corrected";
        }>;
        review_refs: z.ZodArray<z.ZodString>;
        rights_ref: z.ZodString;
        origin: z.ZodEnum<{
            agent: "agent";
            expert: "expert";
        }>;
        criterion: z.ZodString;
        family: z.ZodString;
        split: z.ZodEnum<{
            train: "train";
            validation: "validation";
        }>;
        evidence_links: z.ZodArray<z.ZodObject<{
            run_id: z.ZodString;
            entry_id: z.ZodString;
            content_hash: z.ZodString;
        }, z.core.$strict>>;
        input: z.ZodArray<z.ZodObject<{
            entry_id: z.ZodString;
            content_hash: z.ZodString;
            source_content_hash: z.ZodString;
        }, z.core.$strict>>;
        context_ref: z.ZodString;
        instructions_hash: z.ZodString;
        model_ref: z.ZodString;
        agent_ref: z.ZodString;
        contract_ref: z.ZodNullable<z.ZodString>;
        target: z.ZodString;
        target_hash: z.ZodString;
    }, z.core.$strict>>;
    exclusions: z.ZodArray<z.ZodObject<{
        run_id: z.ZodString;
        turn: z.ZodNumber;
        reason: z.ZodEnum<{
            "run-not-verified": "run-not-verified";
            "verification-reversed": "verification-reversed";
            "source-erased": "source-erased";
            "missing-rights": "missing-rights";
            "destination-not-granted": "destination-not-granted";
            "missing-context": "missing-context";
            "redaction-source-changed": "redaction-source-changed";
            "withdrawn-or-superseded": "withdrawn-or-superseded";
            "reviewer-disagreement": "reviewer-disagreement";
            "independently-incorrect": "independently-incorrect";
            "no-reusable-target": "no-reusable-target";
            "frozen-evaluation-family": "frozen-evaluation-family";
            "outside-selection-split": "outside-selection-split";
        }>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningDataset = z.infer<typeof LearningDatasetSchema>;
export declare const LearningDatasetExportSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-dataset-export/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    dataset_ref: z.ZodString;
    destination_ref: z.ZodString;
    source_positions: z.ZodArray<z.ZodObject<{
        run_id: z.ZodString;
        seq: z.ZodNumber;
        chain_hash: z.ZodString;
    }, z.core.$strict>>;
    review_refs: z.ZodArray<z.ZodString>;
    rights_refs: z.ZodArray<z.ZodString>;
    families: z.ZodOptional<z.ZodArray<z.ZodString>>;
    eligible: z.ZodNumber;
    excluded: z.ZodRecord<z.ZodEnum<{
        "run-not-verified": "run-not-verified";
        "verification-reversed": "verification-reversed";
        "source-erased": "source-erased";
        "missing-rights": "missing-rights";
        "destination-not-granted": "destination-not-granted";
        "missing-context": "missing-context";
        "redaction-source-changed": "redaction-source-changed";
        "withdrawn-or-superseded": "withdrawn-or-superseded";
        "reviewer-disagreement": "reviewer-disagreement";
        "independently-incorrect": "independently-incorrect";
        "no-reusable-target": "no-reusable-target";
        "frozen-evaluation-family": "frozen-evaluation-family";
        "outside-selection-split": "outside-selection-split";
    }> & z.core.$partial, z.ZodNumber>;
    exclusions_hash: z.ZodString;
    artifact_ref: z.ZodNullable<z.ZodString>;
    byte_length: z.ZodNumber;
}, z.core.$strict>;
export type LearningDatasetExport = z.infer<typeof LearningDatasetExportSchema>;
export declare const LearningEvaluationCaseSchema: z.ZodObject<{
    case_id: z.ZodString;
    family: z.ZodString;
    objective_ref: z.ZodString;
}, z.core.$strict>;
export type LearningEvaluationCase = z.infer<typeof LearningEvaluationCaseSchema>;
export declare const LearningEvaluationLabelSchema: z.ZodObject<{
    case_id: z.ZodString;
    expected: z.ZodNullable<z.ZodString>;
    accepts: z.ZodNullable<z.ZodBoolean>;
}, z.core.$strict>;
export type LearningEvaluationLabel = z.infer<typeof LearningEvaluationLabelSchema>;
export declare const LearningEvaluationThresholdsSchema: z.ZodObject<{
    minimum_cases: z.ZodNumber;
    minimum_validator_pass_ppm: z.ZodNumber;
    maximum_false_acceptance_ppm: z.ZodNumber;
    minimum_abstention_recall_ppm: z.ZodNumber;
    minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
    minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>;
export type LearningEvaluationThresholds = z.infer<typeof LearningEvaluationThresholdsSchema>;
export declare const LearningEvaluationSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-evaluation/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    cases: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        family: z.ZodString;
        objective_ref: z.ZodString;
    }, z.core.$strict>>;
    validators_ref: z.ZodString;
    checkpoint_validators_ref: z.ZodOptional<z.ZodString>;
    thresholds: z.ZodObject<{
        minimum_cases: z.ZodNumber;
        minimum_validator_pass_ppm: z.ZodNumber;
        maximum_false_acceptance_ppm: z.ZodNumber;
        minimum_abstention_recall_ppm: z.ZodNumber;
        minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
        minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    arms: z.ZodArray<z.ZodEnum<{
        procedure: "procedure";
        teacher: "teacher";
        untuned: "untuned";
        "teacher-tuned": "teacher-tuned";
        "reviewed-tuned": "reviewed-tuned";
    }>>;
    excluded_families: z.ZodArray<z.ZodString>;
    labels_ref: z.ZodString;
}, z.core.$strict>;
export type LearningEvaluation = z.infer<typeof LearningEvaluationSchema>;
export declare const LearningEvaluationFreezeSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-evaluation-freeze/1">;
    tenant: z.ZodString;
    evaluation: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-evaluation/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        cases: z.ZodArray<z.ZodObject<{
            case_id: z.ZodString;
            family: z.ZodString;
            objective_ref: z.ZodString;
        }, z.core.$strict>>;
        validators_ref: z.ZodString;
        checkpoint_validators_ref: z.ZodOptional<z.ZodString>;
        thresholds: z.ZodObject<{
            minimum_cases: z.ZodNumber;
            minimum_validator_pass_ppm: z.ZodNumber;
            maximum_false_acceptance_ppm: z.ZodNumber;
            minimum_abstention_recall_ppm: z.ZodNumber;
            minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
            minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>;
        arms: z.ZodArray<z.ZodEnum<{
            procedure: "procedure";
            teacher: "teacher";
            untuned: "untuned";
            "teacher-tuned": "teacher-tuned";
            "reviewed-tuned": "reviewed-tuned";
        }>>;
        excluded_families: z.ZodArray<z.ZodString>;
        labels_ref: z.ZodString;
    }, z.core.$strict>;
    labels: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        expected: z.ZodNullable<z.ZodString>;
        accepts: z.ZodNullable<z.ZodBoolean>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningEvaluationFreeze = z.infer<typeof LearningEvaluationFreezeSchema>;
export declare function evaluationObjectiveRef(objective: string): string;
export declare function validatorSetRef(validator_versions: readonly string[]): string;
export declare const LearningQualificationCountsSchema: z.ZodObject<{
    cases: z.ZodNumber;
    validator_pass: z.ZodNumber;
    labelled: z.ZodNumber;
    correct: z.ZodNumber;
    verified_correct: z.ZodOptional<z.ZodNumber>;
    unacceptable: z.ZodNumber;
    false_acceptance: z.ZodNumber;
    abstention_cases: z.ZodNumber;
    abstained: z.ZodNumber;
}, z.core.$strict>;
export type LearningQualificationCounts = z.infer<typeof LearningQualificationCountsSchema>;
export declare function qualificationThresholdsMet(counts: LearningQualificationCounts, thresholds: LearningEvaluationThresholds): boolean;
export declare const LearningQualificationCandidateSchema: z.ZodObject<{
    agent_ref: z.ZodString;
    model_ref: z.ZodString;
}, z.core.$strict>;
export type LearningQualificationCandidate = z.infer<typeof LearningQualificationCandidateSchema>;
export declare const LearningQualificationRunSchema: z.ZodObject<{
    case_id: z.ZodString;
    run_id: z.ZodString;
    position: z.ZodObject<{
        run_id: z.ZodString;
        seq: z.ZodNumber;
        chain_hash: z.ZodString;
    }, z.core.$strict>;
    verdict: z.ZodNullable<z.ZodEnum<{
        verified: "verified";
        rejected: "rejected";
        indeterminate: "indeterminate";
        exhausted: "exhausted";
    }>>;
    reversed: z.ZodBoolean;
}, z.core.$strict>;
export type LearningQualificationRun = z.infer<typeof LearningQualificationRunSchema>;
export declare const LearningQualificationSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-qualification/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    release_ref: z.ZodNullable<z.ZodString>;
    evaluation_ref: z.ZodString;
    arm: z.ZodEnum<{
        procedure: "procedure";
        teacher: "teacher";
        untuned: "untuned";
        "teacher-tuned": "teacher-tuned";
        "reviewed-tuned": "reviewed-tuned";
    }>;
    candidate: z.ZodObject<{
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
    }, z.core.$strict>;
    dataset_refs: z.ZodArray<z.ZodString>;
    runs: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        run_id: z.ZodString;
        position: z.ZodObject<{
            run_id: z.ZodString;
            seq: z.ZodNumber;
            chain_hash: z.ZodString;
        }, z.core.$strict>;
        verdict: z.ZodNullable<z.ZodEnum<{
            verified: "verified";
            rejected: "rejected";
            indeterminate: "indeterminate";
            exhausted: "exhausted";
        }>>;
        reversed: z.ZodBoolean;
    }, z.core.$strict>>;
    counts: z.ZodObject<{
        cases: z.ZodNumber;
        validator_pass: z.ZodNumber;
        labelled: z.ZodNumber;
        correct: z.ZodNumber;
        verified_correct: z.ZodOptional<z.ZodNumber>;
        unacceptable: z.ZodNumber;
        false_acceptance: z.ZodNumber;
        abstention_cases: z.ZodNumber;
        abstained: z.ZodNumber;
    }, z.core.$strict>;
    thresholds: z.ZodObject<{
        minimum_cases: z.ZodNumber;
        minimum_validator_pass_ppm: z.ZodNumber;
        maximum_false_acceptance_ppm: z.ZodNumber;
        minimum_abstention_recall_ppm: z.ZodNumber;
        minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
        minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    thresholds_met: z.ZodBoolean;
    scored_by: z.ZodObject<{
        package: z.ZodLiteral<"@zero-ar/learning">;
        version: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningQualification = z.infer<typeof LearningQualificationSchema>;
export declare const LearningLineageInvalidationSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-lineage-invalidation/1">;
    tenant: z.ZodString;
    cause: z.ZodEnum<{
        "verification-reversed": "verification-reversed";
        "source-erased": "source-erased";
        "rights-withdrawn": "rights-withdrawn";
        "review-withdrawn": "review-withdrawn";
        "review-superseded": "review-superseded";
    }>;
    cause_position: z.ZodObject<{
        run_id: z.ZodString;
        seq: z.ZodNumber;
    }, z.core.$strict>;
    dataset_refs: z.ZodArray<z.ZodString>;
    job_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
    release_refs: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningLineageInvalidation = z.infer<typeof LearningLineageInvalidationSchema>;
export declare const LearningMoneySchema: z.ZodObject<{
    denomination: z.ZodLiteral<"micro_usd">;
    amount: z.ZodNumber;
}, z.core.$strict>;
export type LearningMoney = z.infer<typeof LearningMoneySchema>;
export declare const TRAINING_COST_STATEMENT = "Training spend is reserved before dispatch; the cost a trainer reports is the trainer's own report, and the trainer is the one that stops at max_cost, so the runtime sees a breach only after the trainer reports it.";
export declare function formatMicroUsd(amount: number): string;
export declare const LearningCapacitySchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-learning-capacity/1">;
    tenant: z.ZodString;
    capacity: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        amount: z.ZodNumber;
    }, z.core.$strict>;
    reason: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningCapacity = z.infer<typeof LearningCapacitySchema>;
export declare const LearningTrainerSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-trainer/1">;
    tenant: z.ZodString;
    trainer_id: z.ZodString;
    version: z.ZodString;
    destination_ref: z.ZodString;
    protocol: z.ZodLiteral<"zero-ar-trainer-protocol/1">;
    stops_at_max_cost: z.ZodLiteral<true>;
    ceiling: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        amount: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningTrainer = z.infer<typeof LearningTrainerSchema>;
export declare const LearningTrainingSettingsSchema: z.ZodObject<{
    epochs: z.ZodNumber;
    learning_rate: z.ZodNumber;
    seed: z.ZodNumber;
    extra_ref: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningTrainingSettings = z.infer<typeof LearningTrainingSettingsSchema>;
export declare const LearningTrainingRequestSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-request/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    dataset_ref: z.ZodString;
    evaluation_ref: z.ZodString;
    destination_ref: z.ZodString;
    trainer_id: z.ZodString;
    trainer_version: z.ZodString;
    base_model_ref: z.ZodString;
    base_model_license_ref: z.ZodString;
    teacher_terms_ref: z.ZodNullable<z.ZodString>;
    method: z.ZodEnum<{
        supervised: "supervised";
        distillation: "distillation";
    }>;
    settings: z.ZodObject<{
        epochs: z.ZodNumber;
        learning_rate: z.ZodNumber;
        seed: z.ZodNumber;
        extra_ref: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>;
    max_cost: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        amount: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningTrainingRequest = z.infer<typeof LearningTrainingRequestSchema>;
export declare const LearningTrainingArtifactSchema: z.ZodObject<{
    refs: z.ZodArray<z.ZodString>;
    base_ref: z.ZodString;
    tokenizer_ref: z.ZodString;
    config_ref: z.ZodString;
}, z.core.$strict>;
export type LearningTrainingArtifact = z.infer<typeof LearningTrainingArtifactSchema>;
export declare const LearningTrainingJobSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-job/1">;
    job_id: z.ZodString;
    request_ref: z.ZodString;
    status: z.ZodEnum<{
        queued: "queued";
        running: "running";
        completed: "completed";
        failed: "failed";
    }>;
    cost_micro_usd: z.ZodNumber;
    cost_final: z.ZodBoolean;
    artifact: z.ZodNullable<z.ZodObject<{
        refs: z.ZodArray<z.ZodString>;
        base_ref: z.ZodString;
        tokenizer_ref: z.ZodString;
        config_ref: z.ZodString;
    }, z.core.$strict>>;
    trainer_receipt: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningTrainingJob = z.infer<typeof LearningTrainingJobSchema>;
export declare const LearningTrainingRequestedSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-requested/1">;
    tenant: z.ZodString;
    request_ref: z.ZodString;
    request: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-training-request/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        dataset_ref: z.ZodString;
        evaluation_ref: z.ZodString;
        destination_ref: z.ZodString;
        trainer_id: z.ZodString;
        trainer_version: z.ZodString;
        base_model_ref: z.ZodString;
        base_model_license_ref: z.ZodString;
        teacher_terms_ref: z.ZodNullable<z.ZodString>;
        method: z.ZodEnum<{
            supervised: "supervised";
            distillation: "distillation";
        }>;
        settings: z.ZodObject<{
            epochs: z.ZodNumber;
            learning_rate: z.ZodNumber;
            seed: z.ZodNumber;
            extra_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
        max_cost: z.ZodObject<{
            denomination: z.ZodLiteral<"micro_usd">;
            amount: z.ZodNumber;
        }, z.core.$strict>;
    }, z.core.$strict>;
    lease_id: z.ZodString;
    reserved: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        amount: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningTrainingRequested = z.infer<typeof LearningTrainingRequestedSchema>;
export declare const LearningTrainingObservationSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-observation/1">;
    tenant: z.ZodString;
    request_ref: z.ZodString;
    job: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-training-job/1">;
        job_id: z.ZodString;
        request_ref: z.ZodString;
        status: z.ZodEnum<{
            queued: "queued";
            running: "running";
            completed: "completed";
            failed: "failed";
        }>;
        cost_micro_usd: z.ZodNumber;
        cost_final: z.ZodBoolean;
        artifact: z.ZodNullable<z.ZodObject<{
            refs: z.ZodArray<z.ZodString>;
            base_ref: z.ZodString;
            tokenizer_ref: z.ZodString;
            config_ref: z.ZodString;
        }, z.core.$strict>>;
        trainer_receipt: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningTrainingObservation = z.infer<typeof LearningTrainingObservationSchema>;
export declare const LearningTrainingSettlementSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-settlement/1">;
    tenant: z.ZodString;
    request_ref: z.ZodString;
    lease_id: z.ZodString;
    cause: z.ZodEnum<{
        "trainer-final": "trainer-final";
        "quarantined-before-dispatch": "quarantined-before-dispatch";
    }>;
    job: z.ZodNullable<z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-training-job/1">;
        job_id: z.ZodString;
        request_ref: z.ZodString;
        status: z.ZodEnum<{
            queued: "queued";
            running: "running";
            completed: "completed";
            failed: "failed";
        }>;
        cost_micro_usd: z.ZodNumber;
        cost_final: z.ZodBoolean;
        artifact: z.ZodNullable<z.ZodObject<{
            refs: z.ZodArray<z.ZodString>;
            base_ref: z.ZodString;
            tokenizer_ref: z.ZodString;
            config_ref: z.ZodString;
        }, z.core.$strict>>;
        trainer_receipt: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>>;
    reserved: z.ZodNumber;
    charged: z.ZodNumber;
    released: z.ZodNumber;
    overrun: z.ZodNumber;
}, z.core.$strict>;
export type LearningTrainingSettlement = z.infer<typeof LearningTrainingSettlementSchema>;
export declare const LearningTrainingOverrunSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-overrun/1">;
    tenant: z.ZodString;
    request_ref: z.ZodString;
    lease_id: z.ZodString;
    reported: z.ZodNumber;
    reserved: z.ZodNumber;
    overrun: z.ZodNumber;
}, z.core.$strict>;
export type LearningTrainingOverrun = z.infer<typeof LearningTrainingOverrunSchema>;
export declare const LearningTrainingAcknowledgmentSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-training-overrun-acknowledgment/1">;
    tenant: z.ZodString;
    request_ref: z.ZodString;
    overrun_ref: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningTrainingAcknowledgment = z.infer<typeof LearningTrainingAcknowledgmentSchema>;
export declare function releaseAlias(task: string): string;
export declare function releaseTaskAliasable(task: string): boolean;
export declare const LearningReleaseObjectSchema: z.ZodObject<{
    role: z.ZodEnum<{
        agent: "agent";
        weights: "weights";
        adapter: "adapter";
        base: "base";
        tokenizer: "tokenizer";
        config: "config";
        licenses: "licenses";
        publication: "publication";
    }>;
    name: z.ZodString;
    sha256: z.ZodString;
    byte_length: z.ZodNumber;
}, z.core.$strict>;
export type LearningReleaseObject = z.infer<typeof LearningReleaseObjectSchema>;
export declare const LearningReleaseHardwareSchema: z.ZodObject<{
    os: z.ZodString;
    arch: z.ZodString;
    minimum_memory_bytes: z.ZodNumber;
    accelerator: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningReleaseHardware = z.infer<typeof LearningReleaseHardwareSchema>;
export declare const LearningModelPoolEntrySchema: z.ZodObject<{
    protocol: z.ZodLiteral<"openai-compatible">;
    base_url: z.ZodString;
    model: z.ZodString;
    context_window_tokens: z.ZodNullable<z.ZodNumber>;
}, z.core.$strict>;
export type LearningModelPoolEntry = z.infer<typeof LearningModelPoolEntrySchema>;
export declare function releaseObjectKey(object: Pick<LearningReleaseObject, 'role' | 'name'>): string;
export declare const LearningReleaseManifestSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    version: z.ZodString;
    assignment_classes: z.ZodArray<z.ZodString>;
    agent_ref: z.ZodString;
    model_ref: z.ZodString;
    base_model_ref: z.ZodString;
    objects: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<{
            agent: "agent";
            weights: "weights";
            adapter: "adapter";
            base: "base";
            tokenizer: "tokenizer";
            config: "config";
            licenses: "licenses";
            publication: "publication";
        }>;
        name: z.ZodString;
        sha256: z.ZodString;
        byte_length: z.ZodNumber;
    }, z.core.$strict>>;
    training_job_ref: z.ZodNullable<z.ZodString>;
    dataset_refs: z.ZodArray<z.ZodString>;
    evaluation_ref: z.ZodString;
    previous_release_ref: z.ZodNullable<z.ZodString>;
    distribution_terms_ref: z.ZodString;
    model_pool_entry: z.ZodObject<{
        protocol: z.ZodLiteral<"openai-compatible">;
        base_url: z.ZodString;
        model: z.ZodString;
        context_window_tokens: z.ZodNullable<z.ZodNumber>;
    }, z.core.$strict>;
    hardware: z.ZodObject<{
        os: z.ZodString;
        arch: z.ZodString;
        minimum_memory_bytes: z.ZodNumber;
        accelerator: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningReleaseManifest = z.infer<typeof LearningReleaseManifestSchema>;
export declare function releaseAgentPinProblem(bytes: string, model_ref: string): string | null;
export declare const LearningReleaseStagedSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release-staged/1">;
    tenant: z.ZodString;
    release_ref: z.ZodString;
    manifest: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-release/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        version: z.ZodString;
        assignment_classes: z.ZodArray<z.ZodString>;
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
        base_model_ref: z.ZodString;
        objects: z.ZodArray<z.ZodObject<{
            role: z.ZodEnum<{
                agent: "agent";
                weights: "weights";
                adapter: "adapter";
                base: "base";
                tokenizer: "tokenizer";
                config: "config";
                licenses: "licenses";
                publication: "publication";
            }>;
            name: z.ZodString;
            sha256: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>>;
        training_job_ref: z.ZodNullable<z.ZodString>;
        dataset_refs: z.ZodArray<z.ZodString>;
        evaluation_ref: z.ZodString;
        previous_release_ref: z.ZodNullable<z.ZodString>;
        distribution_terms_ref: z.ZodString;
        model_pool_entry: z.ZodObject<{
            protocol: z.ZodLiteral<"openai-compatible">;
            base_url: z.ZodString;
            model: z.ZodString;
            context_window_tokens: z.ZodNullable<z.ZodNumber>;
        }, z.core.$strict>;
        hardware: z.ZodObject<{
            os: z.ZodString;
            arch: z.ZodString;
            minimum_memory_bytes: z.ZodNumber;
            accelerator: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningReleaseStaged = z.infer<typeof LearningReleaseStagedSchema>;
export declare const LearningReleaseProblemSchema: z.ZodObject<{
    problem: z.ZodEnum<{
        "overrun-unacknowledged": "overrun-unacknowledged";
        "manifest-changed": "manifest-changed";
        "object-missing": "object-missing";
        "object-changed": "object-changed";
        "hardware-mismatch": "hardware-mismatch";
        "agent-unpinned": "agent-unpinned";
        "publication-mismatch": "publication-mismatch";
        "agent-not-installed": "agent-not-installed";
        "evaluation-unknown": "evaluation-unknown";
        "training-unknown": "training-unknown";
        "training-quarantined": "training-quarantined";
        "training-not-completed": "training-not-completed";
        "weights-not-from-job": "weights-not-from-job";
        "lineage-mismatch": "lineage-mismatch";
        "dataset-quarantined": "dataset-quarantined";
    }>;
    detail: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseProblem = z.infer<typeof LearningReleaseProblemSchema>;
export declare const RELEASE_RUNTIME_CHECK_STATEMENT = "The runtime checks what it holds: the installed agent declaration, the training job and its overrun, the lineage to datasets and the datasets' currency. Objects, hardware and the native publication archive are checked offline on the host by zeroar learn release check.";
export declare const LearningReleaseCheckSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release-check/1">;
    tenant: z.ZodString;
    release_ref: z.ZodString;
    passed: z.ZodBoolean;
    problems: z.ZodArray<z.ZodObject<{
        problem: z.ZodEnum<{
            "overrun-unacknowledged": "overrun-unacknowledged";
            "manifest-changed": "manifest-changed";
            "object-missing": "object-missing";
            "object-changed": "object-changed";
            "hardware-mismatch": "hardware-mismatch";
            "agent-unpinned": "agent-unpinned";
            "publication-mismatch": "publication-mismatch";
            "agent-not-installed": "agent-not-installed";
            "evaluation-unknown": "evaluation-unknown";
            "training-unknown": "training-unknown";
            "training-quarantined": "training-quarantined";
            "training-not-completed": "training-not-completed";
            "weights-not-from-job": "weights-not-from-job";
            "lineage-mismatch": "lineage-mismatch";
            "dataset-quarantined": "dataset-quarantined";
        }>;
        detail: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningReleaseCheck = z.infer<typeof LearningReleaseCheckSchema>;
export declare const LearningReleaseApprovalSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release-approval/1">;
    tenant: z.ZodString;
    release_ref: z.ZodString;
    task: z.ZodString;
    alias: z.ZodString;
    agent_ref: z.ZodString;
    qualification_ref: z.ZodString;
    check_ref: z.ZodString;
    previous_release_ref: z.ZodNullable<z.ZodString>;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseApproval = z.infer<typeof LearningReleaseApprovalSchema>;
export declare const LearningReleaseWithholdingSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release-withholding/1">;
    tenant: z.ZodString;
    release_ref: z.ZodString;
    task: z.ZodString;
    was_active: z.ZodBoolean;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseWithholding = z.infer<typeof LearningReleaseWithholdingSchema>;
export declare const LearningReleaseRollbackSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-release-rollback/1">;
    tenant: z.ZodString;
    release_ref: z.ZodString;
    task: z.ZodString;
    to_release_ref: z.ZodNullable<z.ZodString>;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseRollback = z.infer<typeof LearningReleaseRollbackSchema>;
export declare const LearningReleasedAdmissionSchema: z.ZodObject<{
    format: z.ZodLiteral<"zero-ar-released-admission/1">;
    tenant: z.ZodString;
    task: z.ZodString;
    release_ref: z.ZodString;
    agent_ref: z.ZodString;
    model_ref: z.ZodString;
    run_key: z.ZodString;
}, z.core.$strict>;
export type LearningReleasedAdmission = z.infer<typeof LearningReleasedAdmissionSchema>;
export declare const LEARNING_EVENT_BODY_SCHEMAS: Readonly<Record<LearningEventKind, z.ZodType>>;
export declare const LearningEventSchema: z.ZodObject<{
    kind: z.ZodEnum<{
        "task.registered": "task.registered";
        "destination.declared": "destination.declared";
        "rights.granted": "rights.granted";
        "rights.withdrawn": "rights.withdrawn";
        "review.recorded": "review.recorded";
        "review.withdrawn": "review.withdrawn";
        "outcome.recorded": "outcome.recorded";
        "dataset.exported": "dataset.exported";
        "evaluation.frozen": "evaluation.frozen";
        "qualification.recorded": "qualification.recorded";
        "lineage.invalidated": "lineage.invalidated";
        "capacity.set": "capacity.set";
        "trainer.registered": "trainer.registered";
        "training.requested": "training.requested";
        "training.submitted": "training.submitted";
        "training.observed": "training.observed";
        "training.settled": "training.settled";
        "training.unreconcilable": "training.unreconcilable";
        "training.overrun.acknowledged": "training.overrun.acknowledged";
        "release.staged": "release.staged";
        "release.checked": "release.checked";
        "release.approved": "release.approved";
        "release.withheld": "release.withheld";
        "release.rolled_back": "release.rolled_back";
        "released.admission": "released.admission";
    }>;
    event_id: z.ZodString;
    actor: z.ZodString;
    body_ref: z.ZodString;
    body: z.ZodUnknown;
}, z.core.$strict>;
export type LearningEvent = z.infer<typeof LearningEventSchema>;
export interface LearningEnvelope<T> {
    ref: string;
    body: T;
}
export declare function learningEnvelope<T>(schema: z.ZodType<T>, body: unknown): LearningEnvelope<T>;
export type LearningEnvelopeCheck<T> = {
    ok: true;
    envelope: LearningEnvelope<T>;
} | {
    ok: false;
    problem: string;
};
export declare function readLearningEnvelope<T>(schema: z.ZodType<T>, value: unknown): LearningEnvelopeCheck<T>;
export declare const LearningRebuildOutcomeSchema: z.ZodObject<{
    events: z.ZodNumber;
    position: z.ZodNumber;
    state_ref: z.ZodString;
    previous_state_ref: z.ZodNullable<z.ZodString>;
    equal: z.ZodNullable<z.ZodBoolean>;
    head_healed: z.ZodBoolean;
    unreadable: z.ZodNumber;
}, z.core.$strict>;
export type LearningRebuildOutcome = z.infer<typeof LearningRebuildOutcomeSchema>;
export declare const LearningRebuiltRecordSchema: z.ZodObject<{
    actor: z.ZodString;
    state_ref: z.ZodString;
    previous_state_ref: z.ZodNullable<z.ZodString>;
    equal: z.ZodNullable<z.ZodBoolean>;
    head_healed: z.ZodBoolean;
}, z.core.$strict>;
export type LearningRebuiltRecord = z.infer<typeof LearningRebuiltRecordSchema>;
export declare const LearningTaskRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    task: z.ZodString;
    owner: z.ZodString;
    assignment_classes: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningTaskRequest = z.infer<typeof LearningTaskRequestSchema>;
export declare const LearningDestinationRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    destination_id: z.ZodString;
    kind: z.ZodEnum<{
        file: "file";
        trainer: "trainer";
        host: "host";
    }>;
    origin: z.ZodNullable<z.ZodString>;
    purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    redaction_policy_ref: z.ZodNullable<z.ZodString>;
}, z.core.$strict>;
export type LearningDestinationRequest = z.infer<typeof LearningDestinationRequestSchema>;
export declare const LearningRightsRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    subject: z.ZodObject<{
        kind: z.ZodEnum<{
            run: "run";
            family: "family";
        }>;
        id: z.ZodString;
    }, z.core.$strict>;
    case_purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    target_purposes: z.ZodArray<z.ZodEnum<{
        review: "review";
        evaluation: "evaluation";
        training: "training";
        distribution: "distribution";
    }>>;
    destinations: z.ZodArray<z.ZodString>;
    terms_ref: z.ZodString;
    client_scope: z.ZodString;
}, z.core.$strict>;
export type LearningRightsRequest = z.infer<typeof LearningRightsRequestSchema>;
export declare const LearningWithdrawalRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningWithdrawalRequest = z.infer<typeof LearningWithdrawalRequestSchema>;
export declare const LearningReviewRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    action: z.ZodEnum<{
        accept: "accept";
        correct: "correct";
        "request-evidence": "request-evidence";
        unresolved: "unresolved";
    }>;
    target: z.ZodOptional<z.ZodString>;
    reason: z.ZodString;
    evidence_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
    task: z.ZodString;
    criterion: z.ZodString;
    family: z.ZodString;
    scope: z.ZodEnum<{
        case: "case";
        client: "client";
    }>;
    reusable: z.ZodBoolean;
    supersedes: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type LearningReviewRequest = z.infer<typeof LearningReviewRequestSchema>;
export declare const LearningOutcomeRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    run_id: z.ZodString;
    turn: z.ZodNumber;
    correct: z.ZodBoolean;
    source: z.ZodString;
    evidence_ref: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type LearningOutcomeRequest = z.infer<typeof LearningOutcomeRequestSchema>;
export declare const LearningEventReceiptSchema: z.ZodObject<{
    kind: z.ZodEnum<{
        "task.registered": "task.registered";
        "destination.declared": "destination.declared";
        "rights.granted": "rights.granted";
        "rights.withdrawn": "rights.withdrawn";
        "review.recorded": "review.recorded";
        "review.withdrawn": "review.withdrawn";
        "outcome.recorded": "outcome.recorded";
        "dataset.exported": "dataset.exported";
        "evaluation.frozen": "evaluation.frozen";
        "qualification.recorded": "qualification.recorded";
        "lineage.invalidated": "lineage.invalidated";
        "capacity.set": "capacity.set";
        "trainer.registered": "trainer.registered";
        "training.requested": "training.requested";
        "training.submitted": "training.submitted";
        "training.observed": "training.observed";
        "training.settled": "training.settled";
        "training.unreconcilable": "training.unreconcilable";
        "training.overrun.acknowledged": "training.overrun.acknowledged";
        "release.staged": "release.staged";
        "release.checked": "release.checked";
        "release.approved": "release.approved";
        "release.withheld": "release.withheld";
        "release.rolled_back": "release.rolled_back";
        "released.admission": "released.admission";
    }>;
    event_id: z.ZodString;
    ref: z.ZodString;
    body_ref: z.ZodString;
    repeated: z.ZodBoolean;
    position: z.ZodNumber;
}, z.core.$strict>;
export type LearningEventReceipt = z.infer<typeof LearningEventReceiptSchema>;
export declare const LearningDecisionCaptureSchema: z.ZodObject<{
    decision_ref: z.ZodString;
    decision: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-decision/1">;
        tenant: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        context_ref: z.ZodString;
        instructions_hash: z.ZodString;
        model_ref: z.ZodString;
        agent_ref: z.ZodString;
        contract_ref: z.ZodNullable<z.ZodString>;
        input_entry_ids: z.ZodArray<z.ZodString>;
        input_hashes: z.ZodArray<z.ZodString>;
        output_entry_id: z.ZodNullable<z.ZodString>;
        output_hash: z.ZodNullable<z.ZodString>;
        missing: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningDecisionCapture = z.infer<typeof LearningDecisionCaptureSchema>;
export declare const LearningReviewEntrySchema: z.ZodObject<{
    review_ref: z.ZodString;
    record_ref: z.ZodString;
    review: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-review/1">;
        tenant: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        decision_ref: z.ZodString;
        action: z.ZodEnum<{
            accept: "accept";
            correct: "correct";
            "request-evidence": "request-evidence";
            unresolved: "unresolved";
        }>;
        target: z.ZodOptional<z.ZodString>;
        reason: z.ZodString;
        evidence_refs: z.ZodArray<z.ZodString>;
        task: z.ZodString;
        criterion: z.ZodString;
        family: z.ZodString;
        scope: z.ZodEnum<{
            case: "case";
            client: "client";
        }>;
        reusable: z.ZodBoolean;
        supersedes: z.ZodNullable<z.ZodString>;
        reviewer: z.ZodString;
    }, z.core.$strict>;
    review_time_verdict: z.ZodNullable<z.ZodEnum<{
        verified: "verified";
        rejected: "rejected";
        indeterminate: "indeterminate";
        exhausted: "exhausted";
    }>>;
    position: z.ZodNumber;
    standing: z.ZodEnum<{
        superseded: "superseded";
        current: "current";
        withdrawn: "withdrawn";
    }>;
    superseded_by: z.ZodNullable<z.ZodString>;
    withdrawal: z.ZodNullable<z.ZodObject<{
        ref: z.ZodString;
        reason: z.ZodString;
        position: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningReviewEntry = z.infer<typeof LearningReviewEntrySchema>;
export declare const LearningOutcomeEntrySchema: z.ZodObject<{
    ref: z.ZodString;
    outcome: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-outcome/1">;
        tenant: z.ZodString;
        run_id: z.ZodString;
        turn: z.ZodNumber;
        correct: z.ZodBoolean;
        source: z.ZodString;
        evidence_ref: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>;
    position: z.ZodNumber;
}, z.core.$strict>;
export type LearningOutcomeEntry = z.infer<typeof LearningOutcomeEntrySchema>;
export declare const LearningReviewHistorySchema: z.ZodObject<{
    run_id: z.ZodString;
    turn: z.ZodNumber;
    run_verdict: z.ZodNullable<z.ZodEnum<{
        verified: "verified";
        rejected: "rejected";
        indeterminate: "indeterminate";
        exhausted: "exhausted";
    }>>;
    reviews: z.ZodArray<z.ZodObject<{
        review_ref: z.ZodString;
        record_ref: z.ZodString;
        review: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-review/1">;
            tenant: z.ZodString;
            run_id: z.ZodString;
            turn: z.ZodNumber;
            decision_ref: z.ZodString;
            action: z.ZodEnum<{
                accept: "accept";
                correct: "correct";
                "request-evidence": "request-evidence";
                unresolved: "unresolved";
            }>;
            target: z.ZodOptional<z.ZodString>;
            reason: z.ZodString;
            evidence_refs: z.ZodArray<z.ZodString>;
            task: z.ZodString;
            criterion: z.ZodString;
            family: z.ZodString;
            scope: z.ZodEnum<{
                case: "case";
                client: "client";
            }>;
            reusable: z.ZodBoolean;
            supersedes: z.ZodNullable<z.ZodString>;
            reviewer: z.ZodString;
        }, z.core.$strict>;
        review_time_verdict: z.ZodNullable<z.ZodEnum<{
            verified: "verified";
            rejected: "rejected";
            indeterminate: "indeterminate";
            exhausted: "exhausted";
        }>>;
        position: z.ZodNumber;
        standing: z.ZodEnum<{
            superseded: "superseded";
            current: "current";
            withdrawn: "withdrawn";
        }>;
        superseded_by: z.ZodNullable<z.ZodString>;
        withdrawal: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
    outcomes: z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        outcome: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-outcome/1">;
            tenant: z.ZodString;
            run_id: z.ZodString;
            turn: z.ZodNumber;
            correct: z.ZodBoolean;
            source: z.ZodString;
            evidence_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
        position: z.ZodNumber;
    }, z.core.$strict>>;
    disagreement: z.ZodBoolean;
}, z.core.$strict>;
export type LearningReviewHistory = z.infer<typeof LearningReviewHistorySchema>;
export declare const LearningDatasetExportRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    task: z.ZodString;
    destination: z.ZodString;
    policy: z.ZodObject<{
        version: z.ZodNumber;
        purpose: z.ZodEnum<{
            evaluation: "evaluation";
            training: "training";
        }>;
        splits: z.ZodObject<{
            by: z.ZodEnum<{
                family: "family";
            }>;
            train_ppm: z.ZodNumber;
            validation_ppm: z.ZodNumber;
        }, z.core.$strict>;
        redactions: z.ZodArray<z.ZodObject<{
            entry_id: z.ZodString;
            source_hash: z.ZodString;
            replacement_hash: z.ZodString;
            reason: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningDatasetExportRequest = z.infer<typeof LearningDatasetExportRequestSchema>;
export declare const LearningDatasetExportOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    export: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-dataset-export/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        dataset_ref: z.ZodString;
        destination_ref: z.ZodString;
        source_positions: z.ZodArray<z.ZodObject<{
            run_id: z.ZodString;
            seq: z.ZodNumber;
            chain_hash: z.ZodString;
        }, z.core.$strict>>;
        review_refs: z.ZodArray<z.ZodString>;
        rights_refs: z.ZodArray<z.ZodString>;
        families: z.ZodOptional<z.ZodArray<z.ZodString>>;
        eligible: z.ZodNumber;
        excluded: z.ZodRecord<z.ZodEnum<{
            "run-not-verified": "run-not-verified";
            "verification-reversed": "verification-reversed";
            "source-erased": "source-erased";
            "missing-rights": "missing-rights";
            "destination-not-granted": "destination-not-granted";
            "missing-context": "missing-context";
            "redaction-source-changed": "redaction-source-changed";
            "withdrawn-or-superseded": "withdrawn-or-superseded";
            "reviewer-disagreement": "reviewer-disagreement";
            "independently-incorrect": "independently-incorrect";
            "no-reusable-target": "no-reusable-target";
            "frozen-evaluation-family": "frozen-evaluation-family";
            "outside-selection-split": "outside-selection-split";
        }> & z.core.$partial, z.ZodNumber>;
        exclusions_hash: z.ZodString;
        artifact_ref: z.ZodNullable<z.ZodString>;
        byte_length: z.ZodNumber;
    }, z.core.$strict>;
    dataset: z.ZodObject<{
        ref: z.ZodString;
        body: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-dataset/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            policy: z.ZodObject<{
                version: z.ZodNumber;
                purpose: z.ZodEnum<{
                    evaluation: "evaluation";
                    training: "training";
                }>;
                splits: z.ZodObject<{
                    by: z.ZodEnum<{
                        family: "family";
                    }>;
                    train_ppm: z.ZodNumber;
                    validation_ppm: z.ZodNumber;
                }, z.core.$strict>;
                redactions: z.ZodArray<z.ZodObject<{
                    entry_id: z.ZodString;
                    source_hash: z.ZodString;
                    replacement_hash: z.ZodString;
                    reason: z.ZodString;
                }, z.core.$strict>>;
            }, z.core.$strict>;
            destination_ref: z.ZodString;
            source_positions: z.ZodArray<z.ZodObject<{
                run_id: z.ZodString;
                seq: z.ZodNumber;
                chain_hash: z.ZodString;
            }, z.core.$strict>>;
            examples: z.ZodArray<z.ZodObject<{
                example_id: z.ZodString;
                run_id: z.ZodString;
                turn: z.ZodNumber;
                run_verdict: z.ZodLiteral<"verified">;
                verdict_record_ref: z.ZodString;
                review_state: z.ZodEnum<{
                    "agent-accepted": "agent-accepted";
                    corrected: "corrected";
                }>;
                review_refs: z.ZodArray<z.ZodString>;
                rights_ref: z.ZodString;
                origin: z.ZodEnum<{
                    agent: "agent";
                    expert: "expert";
                }>;
                criterion: z.ZodString;
                family: z.ZodString;
                split: z.ZodEnum<{
                    train: "train";
                    validation: "validation";
                }>;
                evidence_links: z.ZodArray<z.ZodObject<{
                    run_id: z.ZodString;
                    entry_id: z.ZodString;
                    content_hash: z.ZodString;
                }, z.core.$strict>>;
                input: z.ZodArray<z.ZodObject<{
                    entry_id: z.ZodString;
                    content_hash: z.ZodString;
                    source_content_hash: z.ZodString;
                }, z.core.$strict>>;
                context_ref: z.ZodString;
                instructions_hash: z.ZodString;
                model_ref: z.ZodString;
                agent_ref: z.ZodString;
                contract_ref: z.ZodNullable<z.ZodString>;
                target: z.ZodString;
                target_hash: z.ZodString;
            }, z.core.$strict>>;
            exclusions: z.ZodArray<z.ZodObject<{
                run_id: z.ZodString;
                turn: z.ZodNumber;
                reason: z.ZodEnum<{
                    "run-not-verified": "run-not-verified";
                    "verification-reversed": "verification-reversed";
                    "source-erased": "source-erased";
                    "missing-rights": "missing-rights";
                    "destination-not-granted": "destination-not-granted";
                    "missing-context": "missing-context";
                    "redaction-source-changed": "redaction-source-changed";
                    "withdrawn-or-superseded": "withdrawn-or-superseded";
                    "reviewer-disagreement": "reviewer-disagreement";
                    "independently-incorrect": "independently-incorrect";
                    "no-reusable-target": "no-reusable-target";
                    "frozen-evaluation-family": "frozen-evaluation-family";
                    "outside-selection-split": "outside-selection-split";
                }>;
            }, z.core.$strict>>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningDatasetExportOutcome = z.infer<typeof LearningDatasetExportOutcomeSchema>;
export declare const LearningInvalidationEntrySchema: z.ZodObject<{
    ref: z.ZodString;
    cause: z.ZodEnum<{
        "verification-reversed": "verification-reversed";
        "source-erased": "source-erased";
        "rights-withdrawn": "rights-withdrawn";
        "review-withdrawn": "review-withdrawn";
        "review-superseded": "review-superseded";
    }>;
    cause_position: z.ZodObject<{
        run_id: z.ZodString;
        seq: z.ZodNumber;
    }, z.core.$strict>;
    dataset_refs: z.ZodArray<z.ZodString>;
    job_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
    release_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
    position: z.ZodNumber;
}, z.core.$strict>;
export type LearningInvalidationEntry = z.infer<typeof LearningInvalidationEntrySchema>;
export declare const LearningDatasetStatusSchema: z.ZodObject<{
    dataset_ref: z.ZodString;
    export_ref: z.ZodString;
    export: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-dataset-export/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        dataset_ref: z.ZodString;
        destination_ref: z.ZodString;
        source_positions: z.ZodArray<z.ZodObject<{
            run_id: z.ZodString;
            seq: z.ZodNumber;
            chain_hash: z.ZodString;
        }, z.core.$strict>>;
        review_refs: z.ZodArray<z.ZodString>;
        rights_refs: z.ZodArray<z.ZodString>;
        families: z.ZodOptional<z.ZodArray<z.ZodString>>;
        eligible: z.ZodNumber;
        excluded: z.ZodRecord<z.ZodEnum<{
            "run-not-verified": "run-not-verified";
            "verification-reversed": "verification-reversed";
            "source-erased": "source-erased";
            "missing-rights": "missing-rights";
            "destination-not-granted": "destination-not-granted";
            "missing-context": "missing-context";
            "redaction-source-changed": "redaction-source-changed";
            "withdrawn-or-superseded": "withdrawn-or-superseded";
            "reviewer-disagreement": "reviewer-disagreement";
            "independently-incorrect": "independently-incorrect";
            "no-reusable-target": "no-reusable-target";
            "frozen-evaluation-family": "frozen-evaluation-family";
            "outside-selection-split": "outside-selection-split";
        }> & z.core.$partial, z.ZodNumber>;
        exclusions_hash: z.ZodString;
        artifact_ref: z.ZodNullable<z.ZodString>;
        byte_length: z.ZodNumber;
    }, z.core.$strict>;
    position: z.ZodNumber;
    standing: z.ZodEnum<{
        current: "current";
        quarantined: "quarantined";
    }>;
    invalidations: z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        cause: z.ZodEnum<{
            "verification-reversed": "verification-reversed";
            "source-erased": "source-erased";
            "rights-withdrawn": "rights-withdrawn";
            "review-withdrawn": "review-withdrawn";
            "review-superseded": "review-superseded";
        }>;
        cause_position: z.ZodObject<{
            run_id: z.ZodString;
            seq: z.ZodNumber;
        }, z.core.$strict>;
        dataset_refs: z.ZodArray<z.ZodString>;
        job_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
        release_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
        position: z.ZodNumber;
    }, z.core.$strict>>;
    recorded: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningDatasetStatus = z.infer<typeof LearningDatasetStatusSchema>;
export declare const LearningSweepOutcomeSchema: z.ZodObject<{
    checked: z.ZodNumber;
    current: z.ZodNumber;
    quarantined: z.ZodNumber;
    datasets: z.ZodArray<z.ZodObject<{
        dataset_ref: z.ZodString;
        standing: z.ZodEnum<{
            current: "current";
            quarantined: "quarantined";
        }>;
    }, z.core.$strict>>;
    recorded: z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        cause: z.ZodEnum<{
            "verification-reversed": "verification-reversed";
            "source-erased": "source-erased";
            "rights-withdrawn": "rights-withdrawn";
            "review-withdrawn": "review-withdrawn";
            "review-superseded": "review-superseded";
        }>;
        cause_position: z.ZodObject<{
            run_id: z.ZodString;
            seq: z.ZodNumber;
        }, z.core.$strict>;
        dataset_refs: z.ZodArray<z.ZodString>;
        job_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
        release_refs: z.ZodOptional<z.ZodArray<z.ZodString>>;
        position: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningSweepOutcome = z.infer<typeof LearningSweepOutcomeSchema>;
export declare const LearningEvaluationFreezeRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    task: z.ZodString;
    cases: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        family: z.ZodString;
        objective_ref: z.ZodString;
    }, z.core.$strict>>;
    validators_ref: z.ZodString;
    checkpoint_validators_ref: z.ZodOptional<z.ZodString>;
    thresholds: z.ZodObject<{
        minimum_cases: z.ZodNumber;
        minimum_validator_pass_ppm: z.ZodNumber;
        maximum_false_acceptance_ppm: z.ZodNumber;
        minimum_abstention_recall_ppm: z.ZodNumber;
        minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
        minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
    arms: z.ZodArray<z.ZodEnum<{
        procedure: "procedure";
        teacher: "teacher";
        untuned: "untuned";
        "teacher-tuned": "teacher-tuned";
        "reviewed-tuned": "reviewed-tuned";
    }>>;
    labels: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        expected: z.ZodNullable<z.ZodString>;
        accepts: z.ZodNullable<z.ZodBoolean>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningEvaluationFreezeRequest = z.infer<typeof LearningEvaluationFreezeRequestSchema>;
export declare const LearningEvaluationFreezeOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    evaluation: z.ZodObject<{
        ref: z.ZodString;
        body: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-evaluation/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            cases: z.ZodArray<z.ZodObject<{
                case_id: z.ZodString;
                family: z.ZodString;
                objective_ref: z.ZodString;
            }, z.core.$strict>>;
            validators_ref: z.ZodString;
            checkpoint_validators_ref: z.ZodOptional<z.ZodString>;
            thresholds: z.ZodObject<{
                minimum_cases: z.ZodNumber;
                minimum_validator_pass_ppm: z.ZodNumber;
                maximum_false_acceptance_ppm: z.ZodNumber;
                minimum_abstention_recall_ppm: z.ZodNumber;
                minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
                minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strict>;
            arms: z.ZodArray<z.ZodEnum<{
                procedure: "procedure";
                teacher: "teacher";
                untuned: "untuned";
                "teacher-tuned": "teacher-tuned";
                "reviewed-tuned": "reviewed-tuned";
            }>>;
            excluded_families: z.ZodArray<z.ZodString>;
            labels_ref: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningEvaluationFreezeOutcome = z.infer<typeof LearningEvaluationFreezeOutcomeSchema>;
export declare const LearningQualificationEntrySchema: z.ZodObject<{
    ref: z.ZodString;
    arm: z.ZodEnum<{
        procedure: "procedure";
        teacher: "teacher";
        untuned: "untuned";
        "teacher-tuned": "teacher-tuned";
        "reviewed-tuned": "reviewed-tuned";
    }>;
    candidate: z.ZodObject<{
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
    }, z.core.$strict>;
    thresholds_met: z.ZodBoolean;
    position: z.ZodNumber;
}, z.core.$strict>;
export type LearningQualificationEntry = z.infer<typeof LearningQualificationEntrySchema>;
export declare const LearningEvaluationViewSchema: z.ZodObject<{
    evaluation_ref: z.ZodString;
    freeze_ref: z.ZodString;
    position: z.ZodNumber;
    evaluation: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-evaluation/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        cases: z.ZodArray<z.ZodObject<{
            case_id: z.ZodString;
            family: z.ZodString;
            objective_ref: z.ZodString;
        }, z.core.$strict>>;
        validators_ref: z.ZodString;
        checkpoint_validators_ref: z.ZodOptional<z.ZodString>;
        thresholds: z.ZodObject<{
            minimum_cases: z.ZodNumber;
            minimum_validator_pass_ppm: z.ZodNumber;
            maximum_false_acceptance_ppm: z.ZodNumber;
            minimum_abstention_recall_ppm: z.ZodNumber;
            minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
            minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>;
        arms: z.ZodArray<z.ZodEnum<{
            procedure: "procedure";
            teacher: "teacher";
            untuned: "untuned";
            "teacher-tuned": "teacher-tuned";
            "reviewed-tuned": "reviewed-tuned";
        }>>;
        excluded_families: z.ZodArray<z.ZodString>;
        labels_ref: z.ZodString;
    }, z.core.$strict>;
    labels: z.ZodNullable<z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        expected: z.ZodNullable<z.ZodString>;
        accepts: z.ZodNullable<z.ZodBoolean>;
    }, z.core.$strict>>>;
    labels_withheld: z.ZodBoolean;
    qualifications: z.ZodArray<z.ZodObject<{
        ref: z.ZodString;
        arm: z.ZodEnum<{
            procedure: "procedure";
            teacher: "teacher";
            untuned: "untuned";
            "teacher-tuned": "teacher-tuned";
            "reviewed-tuned": "reviewed-tuned";
        }>;
        candidate: z.ZodObject<{
            agent_ref: z.ZodString;
            model_ref: z.ZodString;
        }, z.core.$strict>;
        thresholds_met: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningEvaluationView = z.infer<typeof LearningEvaluationViewSchema>;
export declare const LearningQualificationRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    arm: z.ZodEnum<{
        procedure: "procedure";
        teacher: "teacher";
        untuned: "untuned";
        "teacher-tuned": "teacher-tuned";
        "reviewed-tuned": "reviewed-tuned";
    }>;
    candidate: z.ZodObject<{
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
    }, z.core.$strict>;
    dataset_refs: z.ZodArray<z.ZodString>;
    runs: z.ZodArray<z.ZodObject<{
        case_id: z.ZodString;
        run_id: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningQualificationRequest = z.infer<typeof LearningQualificationRequestSchema>;
export declare const LearningQualificationOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    qualification: z.ZodObject<{
        ref: z.ZodString;
        body: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-qualification/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            release_ref: z.ZodNullable<z.ZodString>;
            evaluation_ref: z.ZodString;
            arm: z.ZodEnum<{
                procedure: "procedure";
                teacher: "teacher";
                untuned: "untuned";
                "teacher-tuned": "teacher-tuned";
                "reviewed-tuned": "reviewed-tuned";
            }>;
            candidate: z.ZodObject<{
                agent_ref: z.ZodString;
                model_ref: z.ZodString;
            }, z.core.$strict>;
            dataset_refs: z.ZodArray<z.ZodString>;
            runs: z.ZodArray<z.ZodObject<{
                case_id: z.ZodString;
                run_id: z.ZodString;
                position: z.ZodObject<{
                    run_id: z.ZodString;
                    seq: z.ZodNumber;
                    chain_hash: z.ZodString;
                }, z.core.$strict>;
                verdict: z.ZodNullable<z.ZodEnum<{
                    verified: "verified";
                    rejected: "rejected";
                    indeterminate: "indeterminate";
                    exhausted: "exhausted";
                }>>;
                reversed: z.ZodBoolean;
            }, z.core.$strict>>;
            counts: z.ZodObject<{
                cases: z.ZodNumber;
                validator_pass: z.ZodNumber;
                labelled: z.ZodNumber;
                correct: z.ZodNumber;
                verified_correct: z.ZodOptional<z.ZodNumber>;
                unacceptable: z.ZodNumber;
                false_acceptance: z.ZodNumber;
                abstention_cases: z.ZodNumber;
                abstained: z.ZodNumber;
            }, z.core.$strict>;
            thresholds: z.ZodObject<{
                minimum_cases: z.ZodNumber;
                minimum_validator_pass_ppm: z.ZodNumber;
                maximum_false_acceptance_ppm: z.ZodNumber;
                minimum_abstention_recall_ppm: z.ZodNumber;
                minimum_correct_ppm: z.ZodOptional<z.ZodNumber>;
                minimum_verified_correct_ppm: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strict>;
            thresholds_met: z.ZodBoolean;
            scored_by: z.ZodObject<{
                package: z.ZodLiteral<"@zero-ar/learning">;
                version: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningQualificationOutcome = z.infer<typeof LearningQualificationOutcomeSchema>;
export declare const LearningCapacityRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    capacity_micro_usd: z.ZodNumber;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type LearningCapacityRequest = z.infer<typeof LearningCapacityRequestSchema>;
export declare const LearningPoolPositionSchema: z.ZodObject<{
    denomination: z.ZodLiteral<"micro_usd">;
    capacity: z.ZodNumber;
    reserved: z.ZodNumber;
    charged: z.ZodNumber;
    available: z.ZodNumber;
    blocked_by: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type LearningPoolPosition = z.infer<typeof LearningPoolPositionSchema>;
export declare const LearningCapacityOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    pool: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        capacity: z.ZodNumber;
        reserved: z.ZodNumber;
        charged: z.ZodNumber;
        available: z.ZodNumber;
        blocked_by: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    cost_statement: z.ZodLiteral<"Training spend is reserved before dispatch; the cost a trainer reports is the trainer's own report, and the trainer is the one that stops at max_cost, so the runtime sees a breach only after the trainer reports it.">;
}, z.core.$strict>;
export type LearningCapacityOutcome = z.infer<typeof LearningCapacityOutcomeSchema>;
export declare const LearningTrainerRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    trainer_id: z.ZodString;
    version: z.ZodString;
    destination: z.ZodString;
    ceiling_micro_usd: z.ZodNumber;
    stops_at_max_cost: z.ZodLiteral<true>;
}, z.core.$strict>;
export type LearningTrainerRequest = z.infer<typeof LearningTrainerRequestSchema>;
export declare const LearningTrainingJobRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    task: z.ZodString;
    dataset_ref: z.ZodString;
    evaluation_ref: z.ZodString;
    trainer_id: z.ZodString;
    base_model_ref: z.ZodString;
    base_model_license_ref: z.ZodString;
    teacher_terms_ref: z.ZodNullable<z.ZodString>;
    method: z.ZodEnum<{
        supervised: "supervised";
        distillation: "distillation";
    }>;
    settings: z.ZodObject<{
        epochs: z.ZodNumber;
        learning_rate: z.ZodNumber;
        seed: z.ZodNumber;
        extra_ref: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>;
    max_cost_micro_usd: z.ZodNumber;
}, z.core.$strict>;
export type LearningTrainingJobRequest = z.infer<typeof LearningTrainingJobRequestSchema>;
export declare const LearningOverrunAcknowledgmentRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningOverrunAcknowledgmentRequest = z.infer<typeof LearningOverrunAcknowledgmentRequestSchema>;
export declare const LearningTrainingJobViewSchema: z.ZodObject<{
    request_ref: z.ZodString;
    request: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-training-request/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        dataset_ref: z.ZodString;
        evaluation_ref: z.ZodString;
        destination_ref: z.ZodString;
        trainer_id: z.ZodString;
        trainer_version: z.ZodString;
        base_model_ref: z.ZodString;
        base_model_license_ref: z.ZodString;
        teacher_terms_ref: z.ZodNullable<z.ZodString>;
        method: z.ZodEnum<{
            supervised: "supervised";
            distillation: "distillation";
        }>;
        settings: z.ZodObject<{
            epochs: z.ZodNumber;
            learning_rate: z.ZodNumber;
            seed: z.ZodNumber;
            extra_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
        max_cost: z.ZodObject<{
            denomination: z.ZodLiteral<"micro_usd">;
            amount: z.ZodNumber;
        }, z.core.$strict>;
    }, z.core.$strict>;
    requested_position: z.ZodNumber;
    lease_id: z.ZodString;
    standing: z.ZodEnum<{
        reserved: "reserved";
        dispatched: "dispatched";
        settled: "settled";
        overrun: "overrun";
        acknowledged: "acknowledged";
    }>;
    reserved: z.ZodNumber;
    charged: z.ZodNullable<z.ZodNumber>;
    released: z.ZodNullable<z.ZodNumber>;
    overrun: z.ZodNullable<z.ZodNumber>;
    settlement_cause: z.ZodNullable<z.ZodEnum<{
        "trainer-final": "trainer-final";
        "quarantined-before-dispatch": "quarantined-before-dispatch";
    }>>;
    overrun_ref: z.ZodNullable<z.ZodString>;
    acknowledgment_ref: z.ZodNullable<z.ZodString>;
    job: z.ZodNullable<z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-training-job/1">;
        job_id: z.ZodString;
        request_ref: z.ZodString;
        status: z.ZodEnum<{
            queued: "queued";
            running: "running";
            completed: "completed";
            failed: "failed";
        }>;
        cost_micro_usd: z.ZodNumber;
        cost_final: z.ZodBoolean;
        artifact: z.ZodNullable<z.ZodObject<{
            refs: z.ZodArray<z.ZodString>;
            base_ref: z.ZodString;
            tokenizer_ref: z.ZodString;
            config_ref: z.ZodString;
        }, z.core.$strict>>;
        trainer_receipt: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>>;
    quarantined_by: z.ZodArray<z.ZodString>;
    release_blocker: z.ZodNullable<z.ZodEnum<{
        quarantined: "quarantined";
        "overrun-unacknowledged": "overrun-unacknowledged";
        "not-completed": "not-completed";
    }>>;
    pool: z.ZodObject<{
        denomination: z.ZodLiteral<"micro_usd">;
        capacity: z.ZodNumber;
        reserved: z.ZodNumber;
        charged: z.ZodNumber;
        available: z.ZodNumber;
        blocked_by: z.ZodArray<z.ZodString>;
    }, z.core.$strict>;
    cost_basis: z.ZodLiteral<"trainer-reported">;
    cost_statement: z.ZodLiteral<"Training spend is reserved before dispatch; the cost a trainer reports is the trainer's own report, and the trainer is the one that stops at max_cost, so the runtime sees a breach only after the trainer reports it.">;
}, z.core.$strict>;
export type LearningTrainingJobView = z.infer<typeof LearningTrainingJobViewSchema>;
export declare const LearningTrainingOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    training: z.ZodObject<{
        request_ref: z.ZodString;
        request: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-training-request/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            dataset_ref: z.ZodString;
            evaluation_ref: z.ZodString;
            destination_ref: z.ZodString;
            trainer_id: z.ZodString;
            trainer_version: z.ZodString;
            base_model_ref: z.ZodString;
            base_model_license_ref: z.ZodString;
            teacher_terms_ref: z.ZodNullable<z.ZodString>;
            method: z.ZodEnum<{
                supervised: "supervised";
                distillation: "distillation";
            }>;
            settings: z.ZodObject<{
                epochs: z.ZodNumber;
                learning_rate: z.ZodNumber;
                seed: z.ZodNumber;
                extra_ref: z.ZodNullable<z.ZodString>;
            }, z.core.$strict>;
            max_cost: z.ZodObject<{
                denomination: z.ZodLiteral<"micro_usd">;
                amount: z.ZodNumber;
            }, z.core.$strict>;
        }, z.core.$strict>;
        requested_position: z.ZodNumber;
        lease_id: z.ZodString;
        standing: z.ZodEnum<{
            reserved: "reserved";
            dispatched: "dispatched";
            settled: "settled";
            overrun: "overrun";
            acknowledged: "acknowledged";
        }>;
        reserved: z.ZodNumber;
        charged: z.ZodNullable<z.ZodNumber>;
        released: z.ZodNullable<z.ZodNumber>;
        overrun: z.ZodNullable<z.ZodNumber>;
        settlement_cause: z.ZodNullable<z.ZodEnum<{
            "trainer-final": "trainer-final";
            "quarantined-before-dispatch": "quarantined-before-dispatch";
        }>>;
        overrun_ref: z.ZodNullable<z.ZodString>;
        acknowledgment_ref: z.ZodNullable<z.ZodString>;
        job: z.ZodNullable<z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-training-job/1">;
            job_id: z.ZodString;
            request_ref: z.ZodString;
            status: z.ZodEnum<{
                queued: "queued";
                running: "running";
                completed: "completed";
                failed: "failed";
            }>;
            cost_micro_usd: z.ZodNumber;
            cost_final: z.ZodBoolean;
            artifact: z.ZodNullable<z.ZodObject<{
                refs: z.ZodArray<z.ZodString>;
                base_ref: z.ZodString;
                tokenizer_ref: z.ZodString;
                config_ref: z.ZodString;
            }, z.core.$strict>>;
            trainer_receipt: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        quarantined_by: z.ZodArray<z.ZodString>;
        release_blocker: z.ZodNullable<z.ZodEnum<{
            quarantined: "quarantined";
            "overrun-unacknowledged": "overrun-unacknowledged";
            "not-completed": "not-completed";
        }>>;
        pool: z.ZodObject<{
            denomination: z.ZodLiteral<"micro_usd">;
            capacity: z.ZodNumber;
            reserved: z.ZodNumber;
            charged: z.ZodNumber;
            available: z.ZodNumber;
            blocked_by: z.ZodArray<z.ZodString>;
        }, z.core.$strict>;
        cost_basis: z.ZodLiteral<"trainer-reported">;
        cost_statement: z.ZodLiteral<"Training spend is reserved before dispatch; the cost a trainer reports is the trainer's own report, and the trainer is the one that stops at max_cost, so the runtime sees a breach only after the trainer reports it.">;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningTrainingOutcome = z.infer<typeof LearningTrainingOutcomeSchema>;
export declare const LearningReleaseStageRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    manifest: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-release/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        version: z.ZodString;
        assignment_classes: z.ZodArray<z.ZodString>;
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
        base_model_ref: z.ZodString;
        objects: z.ZodArray<z.ZodObject<{
            role: z.ZodEnum<{
                agent: "agent";
                weights: "weights";
                adapter: "adapter";
                base: "base";
                tokenizer: "tokenizer";
                config: "config";
                licenses: "licenses";
                publication: "publication";
            }>;
            name: z.ZodString;
            sha256: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>>;
        training_job_ref: z.ZodNullable<z.ZodString>;
        dataset_refs: z.ZodArray<z.ZodString>;
        evaluation_ref: z.ZodString;
        previous_release_ref: z.ZodNullable<z.ZodString>;
        distribution_terms_ref: z.ZodString;
        model_pool_entry: z.ZodObject<{
            protocol: z.ZodLiteral<"openai-compatible">;
            base_url: z.ZodString;
            model: z.ZodString;
            context_window_tokens: z.ZodNullable<z.ZodNumber>;
        }, z.core.$strict>;
        hardware: z.ZodObject<{
            os: z.ZodString;
            arch: z.ZodString;
            minimum_memory_bytes: z.ZodNumber;
            accelerator: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningReleaseStageRequest = z.infer<typeof LearningReleaseStageRequestSchema>;
export declare const LearningReleaseCheckRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseCheckRequest = z.infer<typeof LearningReleaseCheckRequestSchema>;
export declare const LearningReleaseDecisionRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseDecisionRequest = z.infer<typeof LearningReleaseDecisionRequestSchema>;
export declare const LearningReleaseRollbackRequestSchema: z.ZodObject<{
    idempotency_key: z.ZodString;
    to_release_ref: z.ZodNullable<z.ZodString>;
    reason: z.ZodString;
}, z.core.$strict>;
export type LearningReleaseRollbackRequest = z.infer<typeof LearningReleaseRollbackRequestSchema>;
export declare const LearningReleaseViewSchema: z.ZodObject<{
    release_ref: z.ZodString;
    manifest: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-release/1">;
        tenant: z.ZodString;
        task: z.ZodString;
        version: z.ZodString;
        assignment_classes: z.ZodArray<z.ZodString>;
        agent_ref: z.ZodString;
        model_ref: z.ZodString;
        base_model_ref: z.ZodString;
        objects: z.ZodArray<z.ZodObject<{
            role: z.ZodEnum<{
                agent: "agent";
                weights: "weights";
                adapter: "adapter";
                base: "base";
                tokenizer: "tokenizer";
                config: "config";
                licenses: "licenses";
                publication: "publication";
            }>;
            name: z.ZodString;
            sha256: z.ZodString;
            byte_length: z.ZodNumber;
        }, z.core.$strict>>;
        training_job_ref: z.ZodNullable<z.ZodString>;
        dataset_refs: z.ZodArray<z.ZodString>;
        evaluation_ref: z.ZodString;
        previous_release_ref: z.ZodNullable<z.ZodString>;
        distribution_terms_ref: z.ZodString;
        model_pool_entry: z.ZodObject<{
            protocol: z.ZodLiteral<"openai-compatible">;
            base_url: z.ZodString;
            model: z.ZodString;
            context_window_tokens: z.ZodNullable<z.ZodNumber>;
        }, z.core.$strict>;
        hardware: z.ZodObject<{
            os: z.ZodString;
            arch: z.ZodString;
            minimum_memory_bytes: z.ZodNumber;
            accelerator: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>;
    }, z.core.$strict>;
    standing: z.ZodEnum<{
        approved: "approved";
        staged: "staged";
        checked: "checked";
        withheld: "withheld";
        "rolled-back": "rolled-back";
    }>;
    active: z.ZodBoolean;
    staged_position: z.ZodNumber;
    check: z.ZodNullable<z.ZodObject<{
        ref: z.ZodString;
        passed: z.ZodBoolean;
        problems: z.ZodArray<z.ZodObject<{
            problem: z.ZodEnum<{
                "overrun-unacknowledged": "overrun-unacknowledged";
                "manifest-changed": "manifest-changed";
                "object-missing": "object-missing";
                "object-changed": "object-changed";
                "hardware-mismatch": "hardware-mismatch";
                "agent-unpinned": "agent-unpinned";
                "publication-mismatch": "publication-mismatch";
                "agent-not-installed": "agent-not-installed";
                "evaluation-unknown": "evaluation-unknown";
                "training-unknown": "training-unknown";
                "training-quarantined": "training-quarantined";
                "training-not-completed": "training-not-completed";
                "weights-not-from-job": "weights-not-from-job";
                "lineage-mismatch": "lineage-mismatch";
                "dataset-quarantined": "dataset-quarantined";
            }>;
            detail: z.ZodString;
        }, z.core.$strict>>;
        position: z.ZodNumber;
    }, z.core.$strict>>;
    approval: z.ZodNullable<z.ZodObject<{
        ref: z.ZodString;
        by: z.ZodString;
        reason: z.ZodString;
        position: z.ZodNumber;
        qualification_ref: z.ZodString;
        previous_release_ref: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>>;
    withholding: z.ZodNullable<z.ZodObject<{
        ref: z.ZodString;
        by: z.ZodString;
        reason: z.ZodString;
        position: z.ZodNumber;
        was_active: z.ZodBoolean;
    }, z.core.$strict>>;
    rollback: z.ZodNullable<z.ZodObject<{
        ref: z.ZodString;
        by: z.ZodString;
        reason: z.ZodString;
        position: z.ZodNumber;
        to_release_ref: z.ZodNullable<z.ZodString>;
    }, z.core.$strict>>;
    quarantined_by: z.ZodArray<z.ZodString>;
    admissions: z.ZodNumber;
}, z.core.$strict>;
export type LearningReleaseView = z.infer<typeof LearningReleaseViewSchema>;
export declare const LearningReleaseOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    release: z.ZodObject<{
        release_ref: z.ZodString;
        manifest: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-release/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            version: z.ZodString;
            assignment_classes: z.ZodArray<z.ZodString>;
            agent_ref: z.ZodString;
            model_ref: z.ZodString;
            base_model_ref: z.ZodString;
            objects: z.ZodArray<z.ZodObject<{
                role: z.ZodEnum<{
                    agent: "agent";
                    weights: "weights";
                    adapter: "adapter";
                    base: "base";
                    tokenizer: "tokenizer";
                    config: "config";
                    licenses: "licenses";
                    publication: "publication";
                }>;
                name: z.ZodString;
                sha256: z.ZodString;
                byte_length: z.ZodNumber;
            }, z.core.$strict>>;
            training_job_ref: z.ZodNullable<z.ZodString>;
            dataset_refs: z.ZodArray<z.ZodString>;
            evaluation_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
            distribution_terms_ref: z.ZodString;
            model_pool_entry: z.ZodObject<{
                protocol: z.ZodLiteral<"openai-compatible">;
                base_url: z.ZodString;
                model: z.ZodString;
                context_window_tokens: z.ZodNullable<z.ZodNumber>;
            }, z.core.$strict>;
            hardware: z.ZodObject<{
                os: z.ZodString;
                arch: z.ZodString;
                minimum_memory_bytes: z.ZodNumber;
                accelerator: z.ZodNullable<z.ZodString>;
            }, z.core.$strict>;
        }, z.core.$strict>;
        standing: z.ZodEnum<{
            approved: "approved";
            staged: "staged";
            checked: "checked";
            withheld: "withheld";
            "rolled-back": "rolled-back";
        }>;
        active: z.ZodBoolean;
        staged_position: z.ZodNumber;
        check: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            passed: z.ZodBoolean;
            problems: z.ZodArray<z.ZodObject<{
                problem: z.ZodEnum<{
                    "overrun-unacknowledged": "overrun-unacknowledged";
                    "manifest-changed": "manifest-changed";
                    "object-missing": "object-missing";
                    "object-changed": "object-changed";
                    "hardware-mismatch": "hardware-mismatch";
                    "agent-unpinned": "agent-unpinned";
                    "publication-mismatch": "publication-mismatch";
                    "agent-not-installed": "agent-not-installed";
                    "evaluation-unknown": "evaluation-unknown";
                    "training-unknown": "training-unknown";
                    "training-quarantined": "training-quarantined";
                    "training-not-completed": "training-not-completed";
                    "weights-not-from-job": "weights-not-from-job";
                    "lineage-mismatch": "lineage-mismatch";
                    "dataset-quarantined": "dataset-quarantined";
                }>;
                detail: z.ZodString;
            }, z.core.$strict>>;
            position: z.ZodNumber;
        }, z.core.$strict>>;
        approval: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            qualification_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        withholding: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            was_active: z.ZodBoolean;
        }, z.core.$strict>>;
        rollback: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            to_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        quarantined_by: z.ZodArray<z.ZodString>;
        admissions: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export type LearningReleaseOutcome = z.infer<typeof LearningReleaseOutcomeSchema>;
export declare const LearningReleaseCheckOutcomeSchema: z.ZodObject<{
    receipt: z.ZodObject<{
        kind: z.ZodEnum<{
            "task.registered": "task.registered";
            "destination.declared": "destination.declared";
            "rights.granted": "rights.granted";
            "rights.withdrawn": "rights.withdrawn";
            "review.recorded": "review.recorded";
            "review.withdrawn": "review.withdrawn";
            "outcome.recorded": "outcome.recorded";
            "dataset.exported": "dataset.exported";
            "evaluation.frozen": "evaluation.frozen";
            "qualification.recorded": "qualification.recorded";
            "lineage.invalidated": "lineage.invalidated";
            "capacity.set": "capacity.set";
            "trainer.registered": "trainer.registered";
            "training.requested": "training.requested";
            "training.submitted": "training.submitted";
            "training.observed": "training.observed";
            "training.settled": "training.settled";
            "training.unreconcilable": "training.unreconcilable";
            "training.overrun.acknowledged": "training.overrun.acknowledged";
            "release.staged": "release.staged";
            "release.checked": "release.checked";
            "release.approved": "release.approved";
            "release.withheld": "release.withheld";
            "release.rolled_back": "release.rolled_back";
            "released.admission": "released.admission";
        }>;
        event_id: z.ZodString;
        ref: z.ZodString;
        body_ref: z.ZodString;
        repeated: z.ZodBoolean;
        position: z.ZodNumber;
    }, z.core.$strict>;
    release: z.ZodObject<{
        release_ref: z.ZodString;
        manifest: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-release/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            version: z.ZodString;
            assignment_classes: z.ZodArray<z.ZodString>;
            agent_ref: z.ZodString;
            model_ref: z.ZodString;
            base_model_ref: z.ZodString;
            objects: z.ZodArray<z.ZodObject<{
                role: z.ZodEnum<{
                    agent: "agent";
                    weights: "weights";
                    adapter: "adapter";
                    base: "base";
                    tokenizer: "tokenizer";
                    config: "config";
                    licenses: "licenses";
                    publication: "publication";
                }>;
                name: z.ZodString;
                sha256: z.ZodString;
                byte_length: z.ZodNumber;
            }, z.core.$strict>>;
            training_job_ref: z.ZodNullable<z.ZodString>;
            dataset_refs: z.ZodArray<z.ZodString>;
            evaluation_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
            distribution_terms_ref: z.ZodString;
            model_pool_entry: z.ZodObject<{
                protocol: z.ZodLiteral<"openai-compatible">;
                base_url: z.ZodString;
                model: z.ZodString;
                context_window_tokens: z.ZodNullable<z.ZodNumber>;
            }, z.core.$strict>;
            hardware: z.ZodObject<{
                os: z.ZodString;
                arch: z.ZodString;
                minimum_memory_bytes: z.ZodNumber;
                accelerator: z.ZodNullable<z.ZodString>;
            }, z.core.$strict>;
        }, z.core.$strict>;
        standing: z.ZodEnum<{
            approved: "approved";
            staged: "staged";
            checked: "checked";
            withheld: "withheld";
            "rolled-back": "rolled-back";
        }>;
        active: z.ZodBoolean;
        staged_position: z.ZodNumber;
        check: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            passed: z.ZodBoolean;
            problems: z.ZodArray<z.ZodObject<{
                problem: z.ZodEnum<{
                    "overrun-unacknowledged": "overrun-unacknowledged";
                    "manifest-changed": "manifest-changed";
                    "object-missing": "object-missing";
                    "object-changed": "object-changed";
                    "hardware-mismatch": "hardware-mismatch";
                    "agent-unpinned": "agent-unpinned";
                    "publication-mismatch": "publication-mismatch";
                    "agent-not-installed": "agent-not-installed";
                    "evaluation-unknown": "evaluation-unknown";
                    "training-unknown": "training-unknown";
                    "training-quarantined": "training-quarantined";
                    "training-not-completed": "training-not-completed";
                    "weights-not-from-job": "weights-not-from-job";
                    "lineage-mismatch": "lineage-mismatch";
                    "dataset-quarantined": "dataset-quarantined";
                }>;
                detail: z.ZodString;
            }, z.core.$strict>>;
            position: z.ZodNumber;
        }, z.core.$strict>>;
        approval: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            qualification_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        withholding: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            was_active: z.ZodBoolean;
        }, z.core.$strict>>;
        rollback: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            to_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        quarantined_by: z.ZodArray<z.ZodString>;
        admissions: z.ZodNumber;
    }, z.core.$strict>;
    check: z.ZodObject<{
        format: z.ZodLiteral<"zero-ar-release-check/1">;
        tenant: z.ZodString;
        release_ref: z.ZodString;
        passed: z.ZodBoolean;
        problems: z.ZodArray<z.ZodObject<{
            problem: z.ZodEnum<{
                "overrun-unacknowledged": "overrun-unacknowledged";
                "manifest-changed": "manifest-changed";
                "object-missing": "object-missing";
                "object-changed": "object-changed";
                "hardware-mismatch": "hardware-mismatch";
                "agent-unpinned": "agent-unpinned";
                "publication-mismatch": "publication-mismatch";
                "agent-not-installed": "agent-not-installed";
                "evaluation-unknown": "evaluation-unknown";
                "training-unknown": "training-unknown";
                "training-quarantined": "training-quarantined";
                "training-not-completed": "training-not-completed";
                "weights-not-from-job": "weights-not-from-job";
                "lineage-mismatch": "lineage-mismatch";
                "dataset-quarantined": "dataset-quarantined";
            }>;
            detail: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    statement: z.ZodLiteral<"The runtime checks what it holds: the installed agent declaration, the training job and its overrun, the lineage to datasets and the datasets' currency. Objects, hardware and the native publication archive are checked offline on the host by zeroar learn release check.">;
}, z.core.$strict>;
export type LearningReleaseCheckOutcome = z.infer<typeof LearningReleaseCheckOutcomeSchema>;
export declare const LearningReleaseAliasSchema: z.ZodObject<{
    task: z.ZodString;
    alias: z.ZodString;
    active_release_ref: z.ZodNullable<z.ZodString>;
    target: z.ZodNullable<z.ZodString>;
    history: z.ZodArray<z.ZodObject<{
        content_ref: z.ZodString;
        moved_at: z.ZodString;
        actor: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningReleaseAlias = z.infer<typeof LearningReleaseAliasSchema>;
export declare const LearningReleaseListSchema: z.ZodObject<{
    releases: z.ZodArray<z.ZodObject<{
        release_ref: z.ZodString;
        manifest: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-release/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            version: z.ZodString;
            assignment_classes: z.ZodArray<z.ZodString>;
            agent_ref: z.ZodString;
            model_ref: z.ZodString;
            base_model_ref: z.ZodString;
            objects: z.ZodArray<z.ZodObject<{
                role: z.ZodEnum<{
                    agent: "agent";
                    weights: "weights";
                    adapter: "adapter";
                    base: "base";
                    tokenizer: "tokenizer";
                    config: "config";
                    licenses: "licenses";
                    publication: "publication";
                }>;
                name: z.ZodString;
                sha256: z.ZodString;
                byte_length: z.ZodNumber;
            }, z.core.$strict>>;
            training_job_ref: z.ZodNullable<z.ZodString>;
            dataset_refs: z.ZodArray<z.ZodString>;
            evaluation_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
            distribution_terms_ref: z.ZodString;
            model_pool_entry: z.ZodObject<{
                protocol: z.ZodLiteral<"openai-compatible">;
                base_url: z.ZodString;
                model: z.ZodString;
                context_window_tokens: z.ZodNullable<z.ZodNumber>;
            }, z.core.$strict>;
            hardware: z.ZodObject<{
                os: z.ZodString;
                arch: z.ZodString;
                minimum_memory_bytes: z.ZodNumber;
                accelerator: z.ZodNullable<z.ZodString>;
            }, z.core.$strict>;
        }, z.core.$strict>;
        standing: z.ZodEnum<{
            approved: "approved";
            staged: "staged";
            checked: "checked";
            withheld: "withheld";
            "rolled-back": "rolled-back";
        }>;
        active: z.ZodBoolean;
        staged_position: z.ZodNumber;
        check: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            passed: z.ZodBoolean;
            problems: z.ZodArray<z.ZodObject<{
                problem: z.ZodEnum<{
                    "overrun-unacknowledged": "overrun-unacknowledged";
                    "manifest-changed": "manifest-changed";
                    "object-missing": "object-missing";
                    "object-changed": "object-changed";
                    "hardware-mismatch": "hardware-mismatch";
                    "agent-unpinned": "agent-unpinned";
                    "publication-mismatch": "publication-mismatch";
                    "agent-not-installed": "agent-not-installed";
                    "evaluation-unknown": "evaluation-unknown";
                    "training-unknown": "training-unknown";
                    "training-quarantined": "training-quarantined";
                    "training-not-completed": "training-not-completed";
                    "weights-not-from-job": "weights-not-from-job";
                    "lineage-mismatch": "lineage-mismatch";
                    "dataset-quarantined": "dataset-quarantined";
                }>;
                detail: z.ZodString;
            }, z.core.$strict>>;
            position: z.ZodNumber;
        }, z.core.$strict>>;
        approval: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            qualification_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        withholding: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            was_active: z.ZodBoolean;
        }, z.core.$strict>>;
        rollback: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            to_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        quarantined_by: z.ZodArray<z.ZodString>;
        admissions: z.ZodNumber;
    }, z.core.$strict>>;
    aliases: z.ZodArray<z.ZodObject<{
        task: z.ZodString;
        alias: z.ZodString;
        active_release_ref: z.ZodNullable<z.ZodString>;
        target: z.ZodNullable<z.ZodString>;
        history: z.ZodArray<z.ZodObject<{
            content_ref: z.ZodString;
            moved_at: z.ZodString;
            actor: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningReleaseList = z.infer<typeof LearningReleaseListSchema>;
export declare const LearningActiveReleaseSchema: z.ZodObject<{
    task: z.ZodString;
    alias: z.ZodString;
    release: z.ZodNullable<z.ZodObject<{
        release_ref: z.ZodString;
        manifest: z.ZodObject<{
            format: z.ZodLiteral<"zero-ar-release/1">;
            tenant: z.ZodString;
            task: z.ZodString;
            version: z.ZodString;
            assignment_classes: z.ZodArray<z.ZodString>;
            agent_ref: z.ZodString;
            model_ref: z.ZodString;
            base_model_ref: z.ZodString;
            objects: z.ZodArray<z.ZodObject<{
                role: z.ZodEnum<{
                    agent: "agent";
                    weights: "weights";
                    adapter: "adapter";
                    base: "base";
                    tokenizer: "tokenizer";
                    config: "config";
                    licenses: "licenses";
                    publication: "publication";
                }>;
                name: z.ZodString;
                sha256: z.ZodString;
                byte_length: z.ZodNumber;
            }, z.core.$strict>>;
            training_job_ref: z.ZodNullable<z.ZodString>;
            dataset_refs: z.ZodArray<z.ZodString>;
            evaluation_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
            distribution_terms_ref: z.ZodString;
            model_pool_entry: z.ZodObject<{
                protocol: z.ZodLiteral<"openai-compatible">;
                base_url: z.ZodString;
                model: z.ZodString;
                context_window_tokens: z.ZodNullable<z.ZodNumber>;
            }, z.core.$strict>;
            hardware: z.ZodObject<{
                os: z.ZodString;
                arch: z.ZodString;
                minimum_memory_bytes: z.ZodNumber;
                accelerator: z.ZodNullable<z.ZodString>;
            }, z.core.$strict>;
        }, z.core.$strict>;
        standing: z.ZodEnum<{
            approved: "approved";
            staged: "staged";
            checked: "checked";
            withheld: "withheld";
            "rolled-back": "rolled-back";
        }>;
        active: z.ZodBoolean;
        staged_position: z.ZodNumber;
        check: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            passed: z.ZodBoolean;
            problems: z.ZodArray<z.ZodObject<{
                problem: z.ZodEnum<{
                    "overrun-unacknowledged": "overrun-unacknowledged";
                    "manifest-changed": "manifest-changed";
                    "object-missing": "object-missing";
                    "object-changed": "object-changed";
                    "hardware-mismatch": "hardware-mismatch";
                    "agent-unpinned": "agent-unpinned";
                    "publication-mismatch": "publication-mismatch";
                    "agent-not-installed": "agent-not-installed";
                    "evaluation-unknown": "evaluation-unknown";
                    "training-unknown": "training-unknown";
                    "training-quarantined": "training-quarantined";
                    "training-not-completed": "training-not-completed";
                    "weights-not-from-job": "weights-not-from-job";
                    "lineage-mismatch": "lineage-mismatch";
                    "dataset-quarantined": "dataset-quarantined";
                }>;
                detail: z.ZodString;
            }, z.core.$strict>>;
            position: z.ZodNumber;
        }, z.core.$strict>>;
        approval: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            qualification_ref: z.ZodString;
            previous_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        withholding: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            was_active: z.ZodBoolean;
        }, z.core.$strict>>;
        rollback: z.ZodNullable<z.ZodObject<{
            ref: z.ZodString;
            by: z.ZodString;
            reason: z.ZodString;
            position: z.ZodNumber;
            to_release_ref: z.ZodNullable<z.ZodString>;
        }, z.core.$strict>>;
        quarantined_by: z.ZodArray<z.ZodString>;
        admissions: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type LearningActiveRelease = z.infer<typeof LearningActiveReleaseSchema>;
