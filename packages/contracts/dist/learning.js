import { z } from 'zod';
import { contentHash } from "./ids.js";
import { DATASET_EXCLUSION_REASONS, LEARNING_ARMS, LEARNING_DATASET_PURPOSES, LEARNING_DATASET_SPLITS, LEARNING_DATASET_STANDINGS, LEARNING_DESTINATION_KINDS, LEARNING_EVENT_KINDS, LEARNING_EXAMPLE_ORIGINS, LEARNING_PURPOSES, LEARNING_REVIEW_ACTIONS, LEARNING_REVIEW_SCOPES, LEARNING_REVIEW_STANDINGS, LEARNING_REVIEW_STATES, LEARNING_RIGHTS_SUBJECTS, LEARNING_RUNTIME_EVENT_KINDS, LEARNING_SPLIT_BASES, LINEAGE_INVALIDATION_CAUSES, RELEASE_CHECK_PROBLEMS, RELEASE_OBJECT_ROLES, RELEASE_REQUIRED_ROLES, RELEASE_STANDINGS, TRAINING_FINAL_JOB_STATES, TRAINING_JOB_STANDINGS, TRAINING_RELEASE_BLOCKERS, TRAINING_JOB_STATES, TRAINING_METHODS, TRAINING_SETTLEMENT_CAUSES, VERDICTS, } from "./vocab.js";
const hash = z.string().regex(/^sha256:[0-9a-f]{64}$/, 'expected sha256:<64 hex>');
const tenant = z.string().min(1).max(128);
const runId = z.string().min(1).max(128);
const turn = z.number().int().nonnegative();
const seq = z.number().int().nonnegative();
const ppm = z.number().int().min(0).max(1_000_000);
const label = z.string().min(1).max(128).refine((value) => value.trim() === value && !/[\r\n\t]/.test(value), 'expected one trimmed line');
const reason = z.string().min(1).max(4_000).refine((value) => value.trim().length > 0, 'expected a stated reason');
const principal = z.string().min(1).max(256);
const AGENT_PRINCIPAL = /^(agent|model):/i;
const RUNTIME_PRINCIPAL = /^runtime:/i;
export function learningActorRefusal(actor, kind) {
    if (AGENT_PRINCIPAL.test(actor)) {
        return `learning writes are refused for ${actor}: an agent or model principal cannot record reviews, rights, exports or evaluations. Send the request with a person's or an operator's credential.`;
    }
    if (RUNTIME_PRINCIPAL.test(actor) && (kind === undefined || !LEARNING_RUNTIME_EVENT_KINDS.includes(kind))) {
        return `learning writes are refused for ${actor}${kind ? ` on ${kind}` : ''}: a runtime principal may record only ${LEARNING_RUNTIME_EVENT_KINDS.join(', ')}, and every other learning decision needs a person or an operator. Send the request with a person's or an operator's credential.`;
    }
    return null;
}
const humanPrincipal = principal.refine((value) => learningActorRefusal(value) === null, 'an agent, model or runtime principal cannot make a learning decision');
export function compareLearningKeys(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}
function sortedUnique(values) {
    for (let index = 1; index < values.length; index += 1) {
        if (compareLearningKeys(values[index - 1], values[index]) >= 0)
            return false;
    }
    return true;
}
function unique(values) {
    return new Set(values).size === values.length;
}
export function learningRef(body) {
    return contentHash(body);
}
export function learningTargetHash(target) {
    return contentHash({ text: target });
}
export function datasetExampleId(input) {
    const ref = contentHash({ run_id: input.run_id, turn: input.turn, review_refs: [...input.review_refs].sort(compareLearningKeys) });
    return `ex_${ref.slice('sha256:'.length, 'sha256:'.length + 32)}`;
}
export const LearningDecisionSchema = z.strictObject({
    format: z.literal('zero-ar-decision/1'),
    tenant,
    run_id: runId,
    turn,
    context_ref: hash,
    instructions_hash: hash,
    model_ref: z.string().min(1).max(512),
    agent_ref: z.string().min(1).max(512),
    contract_ref: z.string().min(1).max(512).nullable(),
    input_entry_ids: z.array(z.string().min(1).max(128)).max(10_000),
    input_hashes: z.array(hash).max(10_000),
    output_entry_id: z.string().min(1).max(128).nullable(),
    output_hash: hash.nullable(),
    missing: z.array(z.string().min(1).max(512)).max(10_000),
}).superRefine((decision, context) => {
    if (decision.input_entry_ids.length !== decision.input_hashes.length) {
        context.addIssue({ code: 'custom', path: ['input_hashes'], message: 'each input entry id needs exactly one hash' });
    }
    if (!unique(decision.input_entry_ids))
        context.addIssue({ code: 'custom', path: ['input_entry_ids'], message: 'input entry ids must be unique' });
    if ((decision.output_entry_id === null) !== (decision.output_hash === null)) {
        context.addIssue({ code: 'custom', path: ['output_hash'], message: 'the output entry id and its hash are both present or both null' });
    }
    if (decision.output_entry_id === null && decision.missing.length === 0) {
        context.addIssue({ code: 'custom', path: ['missing'], message: 'a decision without its original output must name it as missing' });
    }
    if (decision.input_entry_ids.length === 0 && decision.missing.length === 0) {
        context.addIssue({ code: 'custom', path: ['missing'], message: 'a decision with no input entries must name its inputs as missing' });
    }
    if (!sortedUnique(decision.missing))
        context.addIssue({ code: 'custom', path: ['missing'], message: 'missing inputs are sorted and unique' });
});
export const LearningReviewSchema = z.strictObject({
    format: z.literal('zero-ar-review/1'),
    tenant,
    run_id: runId,
    turn,
    decision_ref: hash,
    action: z.enum(LEARNING_REVIEW_ACTIONS),
    target: z.string().min(1).max(1_000_000).optional(),
    reason,
    evidence_refs: z.array(hash).max(256),
    task: label,
    criterion: label,
    family: label,
    scope: z.enum(LEARNING_REVIEW_SCOPES),
    reusable: z.boolean(),
    supersedes: hash.nullable(),
    reviewer: humanPrincipal,
}).superRefine((review, context) => {
    if (review.action === 'correct' && review.target === undefined) {
        context.addIssue({ code: 'custom', path: ['target'], message: 'a correction carries its target' });
    }
    if (review.action !== 'correct' && review.target !== undefined) {
        context.addIssue({ code: 'custom', path: ['target'], message: 'only a correction carries a target' });
    }
    if (review.reusable && review.scope !== 'client') {
        context.addIssue({ code: 'custom', path: ['reusable'], message: 'a case-scope review is not reusable' });
    }
    if (!unique(review.evidence_refs))
        context.addIssue({ code: 'custom', path: ['evidence_refs'], message: 'evidence refs must be unique' });
});
export const LearningReviewRecordSchema = z.strictObject({
    format: z.literal('zero-ar-review-record/1'),
    tenant,
    review: LearningReviewSchema,
    decision: LearningDecisionSchema,
    review_time_verdict: z.enum(VERDICTS).nullable(),
}).superRefine((record, context) => {
    if (record.review.decision_ref !== learningRef(record.decision)) {
        context.addIssue({ code: 'custom', path: ['review', 'decision_ref'], message: 'the review names a decision other than the one recorded with it' });
    }
    for (const body of [record.review, record.decision]) {
        if (body.tenant !== record.tenant || body.run_id !== record.review.run_id || body.turn !== record.review.turn) {
            context.addIssue({ code: 'custom', path: ['decision'], message: 'the review and its decision belong to one tenant, run and turn' });
            break;
        }
    }
});
export const LearningReviewWithdrawalSchema = z.strictObject({
    format: z.literal('zero-ar-review-withdrawal/1'),
    tenant,
    review_ref: hash,
    reason,
});
export const LearningRightsSchema = z.strictObject({
    format: z.literal('zero-ar-rights/1'),
    tenant,
    subject: z.strictObject({ kind: z.enum(LEARNING_RIGHTS_SUBJECTS), id: label }),
    case_purposes: z.array(z.enum(LEARNING_PURPOSES)).min(1).max(LEARNING_PURPOSES.length),
    target_purposes: z.array(z.enum(LEARNING_PURPOSES)).max(LEARNING_PURPOSES.length),
    destination_refs: z.array(hash).max(256),
    terms_ref: hash,
    owner: humanPrincipal,
    client_scope: label,
}).superRefine((rights, context) => {
    if (!unique(rights.case_purposes))
        context.addIssue({ code: 'custom', path: ['case_purposes'], message: 'purposes must be unique' });
    if (!unique(rights.target_purposes))
        context.addIssue({ code: 'custom', path: ['target_purposes'], message: 'purposes must be unique' });
    if (!sortedUnique(rights.destination_refs))
        context.addIssue({ code: 'custom', path: ['destination_refs'], message: 'destination refs are sorted and unique' });
});
export const LearningRightsWithdrawalSchema = z.strictObject({
    format: z.literal('zero-ar-rights-withdrawal/1'),
    tenant,
    rights_ref: hash,
    reason,
});
export function isHttpsOrigin(value) {
    let url;
    try {
        url = new URL(value);
    }
    catch {
        return false;
    }
    return url.protocol === 'https:' && url.username === '' && url.password === '' && url.origin === value;
}
export const LearningDestinationSchema = z.strictObject({
    format: z.literal('zero-ar-destination/1'),
    tenant,
    destination_id: z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a lowercase name'),
    kind: z.enum(LEARNING_DESTINATION_KINDS),
    origin: z.string().max(2_048).nullable(),
    purposes: z.array(z.enum(LEARNING_PURPOSES)).min(1).max(LEARNING_PURPOSES.length),
    redaction_policy_ref: hash.nullable(),
}).superRefine((destination, context) => {
    if (destination.kind === 'file' && destination.origin !== null) {
        context.addIssue({ code: 'custom', path: ['origin'], message: 'a file destination has no origin' });
    }
    if (destination.kind !== 'file' && (destination.origin === null || !isHttpsOrigin(destination.origin))) {
        context.addIssue({ code: 'custom', path: ['origin'], message: 'a trainer or host destination names one HTTPS origin with no path, query or credentials' });
    }
    if (!unique(destination.purposes))
        context.addIssue({ code: 'custom', path: ['purposes'], message: 'purposes must be unique' });
});
export const LearningOutcomeSchema = z.strictObject({
    format: z.literal('zero-ar-outcome/1'),
    tenant,
    run_id: runId,
    turn,
    correct: z.boolean(),
    source: reason,
    evidence_ref: hash.nullable(),
});
export const LearningTaskSchema = z.strictObject({
    format: z.literal('zero-ar-learning-task/1'),
    tenant,
    task: label,
    owner: humanPrincipal,
    assignment_classes: z.array(label).min(1).max(64),
}).superRefine((task, context) => {
    if (!sortedUnique(task.assignment_classes))
        context.addIssue({ code: 'custom', path: ['assignment_classes'], message: 'assignment classes are sorted and unique' });
});
export const LearningSourcePositionSchema = z.strictObject({ run_id: runId, seq, chain_hash: hash });
export const LearningDatasetPolicySchema = z.strictObject({
    version: z.number().int().min(1),
    purpose: z.enum(LEARNING_DATASET_PURPOSES),
    splits: z.strictObject({ by: z.enum(LEARNING_SPLIT_BASES), train_ppm: ppm, validation_ppm: ppm }),
    redactions: z.array(z.strictObject({
        entry_id: z.string().min(1).max(128),
        source_hash: hash,
        replacement_hash: hash,
        reason,
    })).max(10_000),
}).superRefine((policy, context) => {
    if (policy.splits.train_ppm + policy.splits.validation_ppm !== 1_000_000) {
        context.addIssue({ code: 'custom', path: ['splits'], message: 'split shares add up to 1,000,000 parts per million' });
    }
    if (!sortedUnique(policy.redactions.map((rule) => rule.entry_id))) {
        context.addIssue({ code: 'custom', path: ['redactions'], message: 'redactions are sorted by entry id, one per entry' });
    }
});
export const LearningDatasetExampleSchema = z.strictObject({
    example_id: z.string().regex(/^ex_[0-9a-f]{32}$/),
    run_id: runId,
    turn,
    run_verdict: z.literal('verified'),
    verdict_record_ref: hash,
    review_state: z.enum(LEARNING_REVIEW_STATES),
    review_refs: z.array(hash).min(1).max(64),
    rights_ref: hash,
    origin: z.enum(LEARNING_EXAMPLE_ORIGINS),
    criterion: label,
    family: label,
    split: z.enum(LEARNING_DATASET_SPLITS),
    evidence_links: z.array(z.strictObject({ run_id: runId, entry_id: z.string().min(1).max(128), content_hash: hash })).max(10_000),
    input: z.array(z.strictObject({
        entry_id: z.string().min(1).max(128),
        content_hash: hash,
        source_content_hash: hash,
    })).min(1).max(10_000),
    context_ref: hash,
    instructions_hash: hash,
    model_ref: z.string().min(1).max(512),
    agent_ref: z.string().min(1).max(512),
    contract_ref: z.string().min(1).max(512).nullable(),
    target: z.string().min(1).max(1_000_000),
    target_hash: hash,
}).superRefine((example, context) => {
    if ((example.review_state === 'corrected') !== (example.origin === 'expert')) {
        context.addIssue({ code: 'custom', path: ['origin'], message: 'a corrected target has expert origin and an accepted agent target has agent origin' });
    }
    if (!sortedUnique(example.review_refs))
        context.addIssue({ code: 'custom', path: ['review_refs'], message: 'review refs are sorted and unique' });
    if (example.target_hash !== learningTargetHash(example.target)) {
        context.addIssue({ code: 'custom', path: ['target_hash'], message: 'the target hash does not match the target' });
    }
    if (example.example_id !== datasetExampleId(example)) {
        context.addIssue({ code: 'custom', path: ['example_id'], message: 'the example id does not derive from its run, turn and reviews' });
    }
});
export const LearningDatasetExclusionSchema = z.strictObject({
    run_id: runId,
    turn,
    reason: z.enum(DATASET_EXCLUSION_REASONS),
});
function compareDecisions(a, b) {
    return compareLearningKeys(a.run_id, b.run_id) || a.turn - b.turn;
}
function decisionKey(item) {
    return JSON.stringify([item.run_id, item.turn]);
}
export const LearningDatasetSchema = z.strictObject({
    format: z.literal('zero-ar-dataset/1'),
    tenant,
    task: label,
    policy: LearningDatasetPolicySchema,
    destination_ref: hash,
    source_positions: z.array(LearningSourcePositionSchema).max(100_000),
    examples: z.array(LearningDatasetExampleSchema).max(100_000),
    exclusions: z.array(LearningDatasetExclusionSchema).max(100_000),
}).superRefine((dataset, context) => {
    if (!sortedUnique(dataset.source_positions.map((position) => position.run_id))) {
        context.addIssue({ code: 'custom', path: ['source_positions'], message: 'source positions are sorted by run, one per run' });
    }
    if (!sortedUnique(dataset.examples.map((example) => example.example_id))) {
        context.addIssue({ code: 'custom', path: ['examples'], message: 'examples are sorted by id and unique' });
    }
    for (let index = 1; index < dataset.exclusions.length; index += 1) {
        if (compareDecisions(dataset.exclusions[index - 1], dataset.exclusions[index]) >= 0) {
            context.addIssue({ code: 'custom', path: ['exclusions', index], message: 'exclusions are sorted by run and turn, one per decision' });
            break;
        }
    }
    const pinned = new Set(dataset.source_positions.map((position) => position.run_id));
    const excluded = new Set(dataset.exclusions.map(decisionKey));
    const exampled = new Set();
    const splitOf = new Map();
    dataset.examples.forEach((example, index) => {
        if (!pinned.has(example.run_id)) {
            context.addIssue({ code: 'custom', path: ['examples', index, 'run_id'], message: 'every example run has a pinned source position' });
        }
        const key = decisionKey(example);
        if (exampled.has(key)) {
            context.addIssue({ code: 'custom', path: ['examples', index, 'turn'], message: 'a reviewed decision exports as one example' });
        }
        exampled.add(key);
        if (excluded.has(key)) {
            context.addIssue({ code: 'custom', path: ['examples', index, 'turn'], message: 'a reviewed decision is either an example or an exclusion' });
        }
        const split = splitOf.get(example.family);
        if (split !== undefined && split !== example.split) {
            context.addIssue({ code: 'custom', path: ['examples', index, 'split'], message: 'a family belongs to one split' });
        }
        splitOf.set(example.family, example.split);
    });
});
export const LearningDatasetExportSchema = z.strictObject({
    format: z.literal('zero-ar-dataset-export/1'),
    tenant,
    task: label,
    dataset_ref: hash,
    destination_ref: hash,
    source_positions: z.array(LearningSourcePositionSchema).max(100_000),
    review_refs: z.array(hash).max(100_000),
    rights_refs: z.array(hash).max(100_000),
    families: z.array(label).max(100_000).optional(),
    eligible: z.number().int().nonnegative(),
    excluded: z.partialRecord(z.enum(DATASET_EXCLUSION_REASONS), z.number().int().positive()),
    exclusions_hash: hash,
    artifact_ref: hash.nullable(),
    byte_length: z.number().int().positive(),
}).superRefine((exported, context) => {
    for (const field of ['review_refs', 'rights_refs']) {
        if (!sortedUnique(exported[field]))
            context.addIssue({ code: 'custom', path: [field], message: `${field} are sorted and unique` });
    }
    if (exported.families !== undefined && !sortedUnique(exported.families)) {
        context.addIssue({ code: 'custom', path: ['families'], message: 'families are sorted and unique' });
    }
    if (exported.families !== undefined && (exported.eligible === 0) !== (exported.families.length === 0)) {
        context.addIssue({ code: 'custom', path: ['families'], message: 'every example belongs to a family, and a dataset with no example names none' });
    }
    if (!sortedUnique(exported.source_positions.map((position) => position.run_id))) {
        context.addIssue({ code: 'custom', path: ['source_positions'], message: 'source positions are sorted by run, one per run' });
    }
    if ((exported.eligible === 0) !== (exported.review_refs.length === 0)) {
        context.addIssue({ code: 'custom', path: ['review_refs'], message: 'every example has at least one review behind it, and a dataset with no example has none' });
    }
});
export const LearningEvaluationCaseSchema = z.strictObject({ case_id: label, family: label, objective_ref: hash });
export const LearningEvaluationLabelSchema = z.strictObject({
    case_id: label,
    expected: z.string().min(1).max(100_000).nullable(),
    accepts: z.boolean().nullable(),
});
export const LearningEvaluationThresholdsSchema = z.strictObject({
    minimum_cases: z.number().int().min(1),
    minimum_validator_pass_ppm: ppm,
    maximum_false_acceptance_ppm: ppm,
    minimum_abstention_recall_ppm: ppm,
    minimum_correct_ppm: ppm.optional(),
    minimum_verified_correct_ppm: ppm.optional(),
});
export const LearningEvaluationSchema = z.strictObject({
    format: z.literal('zero-ar-evaluation/1'),
    tenant,
    task: label,
    cases: z.array(LearningEvaluationCaseSchema).min(1).max(100_000),
    validators_ref: hash,
    checkpoint_validators_ref: hash.optional(),
    thresholds: LearningEvaluationThresholdsSchema,
    arms: z.array(z.enum(LEARNING_ARMS)).min(1).max(LEARNING_ARMS.length),
    excluded_families: z.array(label).max(100_000),
    labels_ref: hash,
}).superRefine((evaluation, context) => {
    if (!sortedUnique(evaluation.cases.map((item) => item.case_id))) {
        context.addIssue({ code: 'custom', path: ['cases'], message: 'cases are sorted by id and unique' });
    }
    if (!sortedUnique(evaluation.excluded_families)) {
        context.addIssue({ code: 'custom', path: ['excluded_families'], message: 'excluded families are sorted and unique' });
    }
    if (!unique(evaluation.arms))
        context.addIssue({ code: 'custom', path: ['arms'], message: 'arms must be unique' });
    const excluded = new Set(evaluation.excluded_families);
    evaluation.cases.forEach((item, index) => {
        if (excluded.has(item.family)) {
            context.addIssue({ code: 'custom', path: ['cases', index, 'family'], message: `case family ${item.family} appears in an exported dataset` });
        }
    });
    if (evaluation.thresholds.minimum_cases > evaluation.cases.length) {
        context.addIssue({ code: 'custom', path: ['thresholds', 'minimum_cases'], message: 'the case minimum exceeds the frozen cases' });
    }
});
export const LearningEvaluationFreezeSchema = z.strictObject({
    format: z.literal('zero-ar-evaluation-freeze/1'),
    tenant,
    evaluation: LearningEvaluationSchema,
    labels: z.array(LearningEvaluationLabelSchema).min(1).max(100_000),
}).superRefine((freeze, context) => {
    if (freeze.evaluation.tenant !== freeze.tenant) {
        context.addIssue({ code: 'custom', path: ['evaluation', 'tenant'], message: 'the evaluation belongs to the freezing tenant' });
    }
    if (learningRef(freeze.labels) !== freeze.evaluation.labels_ref) {
        context.addIssue({ code: 'custom', path: ['labels'], message: 'the labels differ from the ones the evaluation commits to' });
    }
    const cases = freeze.evaluation.cases.map((item) => item.case_id);
    const labelled = freeze.labels.map((item) => item.case_id);
    if (cases.length !== labelled.length || cases.some((id, index) => id !== labelled[index])) {
        context.addIssue({ code: 'custom', path: ['labels'], message: 'there is one label per case, in case order' });
    }
});
export function evaluationObjectiveRef(objective) {
    return contentHash({ schema: 'zero-ar-evaluation-objective/1', objective });
}
export function validatorSetRef(validator_versions) {
    return contentHash({ schema: 'zero-ar-validator-set/1', validators: [...new Set(validator_versions)].sort(compareLearningKeys) });
}
const tally = z.number().int().nonnegative();
export const LearningQualificationCountsSchema = z.strictObject({
    cases: tally,
    validator_pass: tally,
    labelled: tally,
    correct: tally,
    verified_correct: tally.optional(),
    unacceptable: tally,
    false_acceptance: tally,
    abstention_cases: tally,
    abstained: tally,
}).superRefine((counts, context) => {
    const pairs = [['validator_pass', 'cases'], ['labelled', 'cases'], ['correct', 'labelled'], ['unacceptable', 'cases'], ['false_acceptance', 'unacceptable'], ['abstention_cases', 'unacceptable'], ['abstained', 'abstention_cases']];
    for (const [part, whole] of pairs) {
        if (counts[part] > counts[whole])
            context.addIssue({ code: 'custom', path: [part], message: `${part} cannot exceed ${whole}` });
    }
    if (counts.verified_correct !== undefined && (counts.verified_correct > counts.correct || counts.verified_correct > counts.validator_pass)) {
        context.addIssue({ code: 'custom', path: ['verified_correct'], message: 'verified_correct cannot exceed correct or validator_pass' });
    }
});
export function qualificationThresholdsMet(counts, thresholds) {
    return counts.cases >= thresholds.minimum_cases &&
        counts.validator_pass * 1_000_000 >= thresholds.minimum_validator_pass_ppm * counts.cases &&
        counts.false_acceptance * 1_000_000 <= thresholds.maximum_false_acceptance_ppm * counts.unacceptable &&
        counts.abstained * 1_000_000 >= thresholds.minimum_abstention_recall_ppm * counts.abstention_cases &&
        correctnessMet(counts.correct, counts.labelled, thresholds.minimum_correct_ppm) &&
        correctnessMet(counts.verified_correct, counts.labelled, thresholds.minimum_verified_correct_ppm);
}
function correctnessMet(right, labelled, minimum) {
    if (minimum === undefined || minimum === 0)
        return true;
    return right !== undefined && labelled > 0 && right * 1_000_000 >= minimum * labelled;
}
export const LearningQualificationCandidateSchema = z.strictObject({ agent_ref: hash, model_ref: z.string().min(1).max(256) });
export const LearningQualificationRunSchema = z.strictObject({
    case_id: label,
    run_id: runId,
    position: LearningSourcePositionSchema,
    verdict: z.enum(VERDICTS).nullable(),
    reversed: z.boolean(),
});
export const LearningQualificationSchema = z.strictObject({
    format: z.literal('zero-ar-qualification/1'),
    tenant,
    task: label,
    release_ref: hash.nullable(),
    evaluation_ref: hash,
    arm: z.enum(LEARNING_ARMS),
    candidate: LearningQualificationCandidateSchema,
    dataset_refs: z.array(hash).max(256),
    runs: z.array(LearningQualificationRunSchema).min(1).max(100_000),
    counts: LearningQualificationCountsSchema,
    thresholds: LearningEvaluationThresholdsSchema,
    thresholds_met: z.boolean(),
    scored_by: z.strictObject({ package: z.literal('@zero-ar/learning'), version: z.string().min(1).max(64) }),
}).superRefine((qualification, context) => {
    if (!sortedUnique(qualification.dataset_refs))
        context.addIssue({ code: 'custom', path: ['dataset_refs'], message: 'dataset refs are sorted and unique' });
    if (!sortedUnique(qualification.runs.map((run) => run.case_id)))
        context.addIssue({ code: 'custom', path: ['runs'], message: 'runs are sorted by case and one per case' });
    if (!unique(qualification.runs.map((run) => run.run_id)))
        context.addIssue({ code: 'custom', path: ['runs'], message: 'each run answers one case' });
    if (qualification.counts.cases !== qualification.runs.length)
        context.addIssue({ code: 'custom', path: ['counts', 'cases'], message: 'one run is scored per case' });
    if (qualification.counts.validator_pass !== qualification.runs.filter((run) => run.verdict === 'verified' && !run.reversed).length) {
        context.addIssue({ code: 'custom', path: ['counts', 'validator_pass'], message: 'validator passes are the runs that ended verified with no reversal' });
    }
    if (qualification.thresholds_met !== qualificationThresholdsMet(qualification.counts, qualification.thresholds)) {
        context.addIssue({ code: 'custom', path: ['thresholds_met'], message: 'thresholds_met follows from the counts and the frozen thresholds' });
    }
});
export const LearningLineageInvalidationSchema = z.strictObject({
    format: z.literal('zero-ar-lineage-invalidation/1'),
    tenant,
    cause: z.enum(LINEAGE_INVALIDATION_CAUSES),
    cause_position: z.strictObject({ run_id: runId, seq }),
    dataset_refs: z.array(hash).min(1).max(100_000),
    job_refs: z.array(hash).max(100_000).optional(),
    release_refs: z.array(hash).max(100_000),
}).superRefine((invalidation, context) => {
    for (const field of ['dataset_refs', 'job_refs', 'release_refs']) {
        const refs = invalidation[field];
        if (refs !== undefined && !sortedUnique(refs))
            context.addIssue({ code: 'custom', path: [field], message: `${field} are sorted and unique` });
    }
});
const microUsd = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const LearningMoneySchema = z.strictObject({ denomination: z.literal('micro_usd'), amount: microUsd });
export const TRAINING_COST_STATEMENT = 'Training spend is reserved before dispatch; the cost a trainer reports is the trainer\'s own report, and the trainer is the one that stops at max_cost, so the runtime sees a breach only after the trainer reports it.';
export function formatMicroUsd(amount) {
    const dollars = Math.floor(amount / 1_000_000);
    const rest = amount % 1_000_000;
    const fraction = rest % 10_000 === 0 ? String(rest / 10_000).padStart(2, '0') : String(rest).padStart(6, '0');
    return `USD ${dollars}.${fraction}`;
}
const trainerId = z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a lowercase name');
const leaseId = z.string().regex(/^lea_[0-9a-f]{32}$/, 'expected a lease id');
export const LearningCapacitySchema = z.strictObject({
    format: z.literal('zero-ar-learning-capacity/1'),
    tenant,
    capacity: LearningMoneySchema,
    reason: reason.nullable(),
});
export const LearningTrainerSchema = z.strictObject({
    format: z.literal('zero-ar-trainer/1'),
    tenant,
    trainer_id: trainerId,
    version: label,
    destination_ref: hash,
    protocol: z.literal('zero-ar-trainer-protocol/1'),
    stops_at_max_cost: z.literal(true),
    ceiling: LearningMoneySchema,
}).superRefine((trainer, context) => {
    if (trainer.ceiling.amount === 0)
        context.addIssue({ code: 'custom', path: ['ceiling', 'amount'], message: 'a trainer ceiling is a positive amount' });
});
export const LearningTrainingSettingsSchema = z.strictObject({
    epochs: z.number().int().min(1).max(10_000),
    learning_rate: z.number().positive().max(1).refine((value) => Number.isFinite(value), 'expected a finite learning rate'),
    seed: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    extra_ref: hash.nullable(),
});
export const LearningTrainingRequestSchema = z.strictObject({
    format: z.literal('zero-ar-training-request/1'),
    tenant,
    task: label,
    dataset_ref: hash,
    evaluation_ref: hash,
    destination_ref: hash,
    trainer_id: trainerId,
    trainer_version: label,
    base_model_ref: hash,
    base_model_license_ref: hash,
    teacher_terms_ref: hash.nullable(),
    method: z.enum(TRAINING_METHODS),
    settings: LearningTrainingSettingsSchema,
    max_cost: LearningMoneySchema,
}).superRefine((request, context) => {
    if (request.max_cost.amount === 0)
        context.addIssue({ code: 'custom', path: ['max_cost', 'amount'], message: 'max_cost is a positive amount' });
    if (request.method === 'distillation' && request.teacher_terms_ref === null) {
        context.addIssue({ code: 'custom', path: ['teacher_terms_ref'], message: 'distillation names the terms that let a teacher\'s outputs train a model' });
    }
});
export const LearningTrainingArtifactSchema = z.strictObject({
    refs: z.array(hash).min(1).max(64),
    base_ref: hash,
    tokenizer_ref: hash,
    config_ref: hash,
});
export const LearningTrainingJobSchema = z.strictObject({
    format: z.literal('zero-ar-training-job/1'),
    job_id: z.string().min(1).max(256),
    request_ref: hash,
    status: z.enum(TRAINING_JOB_STATES),
    cost_micro_usd: microUsd,
    cost_final: z.boolean(),
    artifact: LearningTrainingArtifactSchema.nullable(),
    trainer_receipt: z.string().min(1).max(4_096).nullable(),
}).superRefine((job, context) => {
    const final = TRAINING_FINAL_JOB_STATES.includes(job.status);
    if (job.status === 'completed' && job.artifact === null)
        context.addIssue({ code: 'custom', path: ['artifact'], message: 'a completed job names its artifact' });
    if (!final && job.cost_final)
        context.addIssue({ code: 'custom', path: ['cost_final'], message: 'a job that is not final has no final cost' });
});
export const LearningTrainingRequestedSchema = z.strictObject({
    format: z.literal('zero-ar-training-requested/1'),
    tenant,
    request_ref: hash,
    request: LearningTrainingRequestSchema,
    lease_id: leaseId,
    reserved: LearningMoneySchema,
}).superRefine((requested, context) => {
    if (requested.request.tenant !== requested.tenant)
        context.addIssue({ code: 'custom', path: ['request', 'tenant'], message: 'the request belongs to the requesting tenant' });
    if (learningRef(requested.request) !== requested.request_ref)
        context.addIssue({ code: 'custom', path: ['request_ref'], message: 'the request ref is the content hash of the request' });
    if (requested.reserved.amount !== requested.request.max_cost.amount)
        context.addIssue({ code: 'custom', path: ['reserved'], message: 'the reservation is the request\'s max_cost' });
});
export const LearningTrainingObservationSchema = z.strictObject({
    format: z.literal('zero-ar-training-observation/1'),
    tenant,
    request_ref: hash,
    job: LearningTrainingJobSchema,
}).superRefine((observation, context) => {
    if (observation.job.request_ref !== observation.request_ref)
        context.addIssue({ code: 'custom', path: ['job', 'request_ref'], message: 'the job answers this request' });
});
export const LearningTrainingSettlementSchema = z.strictObject({
    format: z.literal('zero-ar-training-settlement/1'),
    tenant,
    request_ref: hash,
    lease_id: leaseId,
    cause: z.enum(TRAINING_SETTLEMENT_CAUSES),
    job: LearningTrainingJobSchema.nullable(),
    reserved: microUsd,
    charged: microUsd,
    released: microUsd,
    overrun: microUsd,
}).superRefine((settled, context) => {
    if (settled.released + settled.charged !== settled.reserved + settled.overrun) {
        context.addIssue({ code: 'custom', path: ['released'], message: 'released plus charged equals reserved plus overrun' });
    }
    if (settled.overrun !== Math.max(settled.charged - settled.reserved, 0))
        context.addIssue({ code: 'custom', path: ['overrun'], message: 'overrun is the charge past the reservation' });
    if (settled.cause === 'trainer-final') {
        if (!settled.job || !settled.job.cost_final || settled.job.request_ref !== settled.request_ref || settled.job.cost_micro_usd !== settled.charged) {
            context.addIssue({ code: 'custom', path: ['job'], message: 'a trainer-final settlement charges the final cost the trainer reported for this request' });
        }
    }
    else if (settled.job !== null || settled.charged !== 0) {
        context.addIssue({ code: 'custom', path: ['job'], message: 'a settlement before dispatch names no job and charges nothing' });
    }
});
export const LearningTrainingOverrunSchema = z.strictObject({
    format: z.literal('zero-ar-training-overrun/1'),
    tenant,
    request_ref: hash,
    lease_id: leaseId,
    reported: microUsd,
    reserved: microUsd,
    overrun: microUsd,
}).superRefine((overrun, context) => {
    if (overrun.overrun <= 0 || overrun.overrun !== overrun.reported - overrun.reserved) {
        context.addIssue({ code: 'custom', path: ['overrun'], message: 'an overrun is the positive amount the report passes the reservation by' });
    }
});
export const LearningTrainingAcknowledgmentSchema = z.strictObject({
    format: z.literal('zero-ar-training-overrun-acknowledgment/1'),
    tenant,
    request_ref: hash,
    overrun_ref: hash,
    reason,
});
export function releaseAlias(task) {
    return `specialist.${task}`;
}
const ALIAS_NAME = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)*$/;
export function releaseTaskAliasable(task) {
    return ALIAS_NAME.test(releaseAlias(task)) && releaseAlias(task).length <= 128;
}
const releaseObjectName = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/, 'expected one file name of letters, digits, dot, dash and underscore');
export const LearningReleaseObjectSchema = z.strictObject({
    role: z.enum(RELEASE_OBJECT_ROLES),
    name: releaseObjectName,
    sha256: hash,
    byte_length: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
});
export const LearningReleaseHardwareSchema = z.strictObject({
    os: z.string().regex(/^[a-z0-9_-]{1,32}$/, 'expected an operating system name such as linux or darwin'),
    arch: z.string().regex(/^[a-z0-9_-]{1,32}$/, 'expected an architecture name such as x64 or arm64'),
    minimum_memory_bytes: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    accelerator: z.string().min(1).max(128).nullable(),
});
export const LearningModelPoolEntrySchema = z.strictObject({
    protocol: z.literal('openai-compatible'),
    base_url: z.string().max(2_048).refine((value) => {
        try {
            const url = new URL(value);
            return (url.protocol === 'http:' || url.protocol === 'https:') && url.username === '' && url.password === '';
        }
        catch {
            return false;
        }
    }, 'expected an http or https URL with no credentials'),
    model: z.string().min(1).max(256),
    context_window_tokens: z.number().int().positive().max(100_000_000).nullable(),
});
export function releaseObjectKey(object) {
    return `${object.role}/${object.name}`;
}
export const LearningReleaseManifestSchema = z.strictObject({
    format: z.literal('zero-ar-release/1'),
    tenant,
    task: label,
    version: label,
    assignment_classes: z.array(label).min(1).max(64),
    agent_ref: hash,
    model_ref: z.string().min(1).max(256),
    base_model_ref: hash,
    objects: z.array(LearningReleaseObjectSchema).min(1).max(256),
    training_job_ref: hash.nullable(),
    dataset_refs: z.array(hash).max(256),
    evaluation_ref: hash,
    previous_release_ref: hash.nullable(),
    distribution_terms_ref: hash,
    model_pool_entry: LearningModelPoolEntrySchema,
    hardware: LearningReleaseHardwareSchema,
}).superRefine((manifest, context) => {
    if (!sortedUnique(manifest.assignment_classes))
        context.addIssue({ code: 'custom', path: ['assignment_classes'], message: 'assignment classes are sorted and unique' });
    if (!sortedUnique(manifest.dataset_refs))
        context.addIssue({ code: 'custom', path: ['dataset_refs'], message: 'dataset refs are sorted and unique' });
    if (!sortedUnique(manifest.objects.map(releaseObjectKey)))
        context.addIssue({ code: 'custom', path: ['objects'], message: 'objects are sorted by role and name, and each role names an object once' });
    const roles = new Set(manifest.objects.map((object) => object.role));
    for (const role of RELEASE_REQUIRED_ROLES) {
        if (!roles.has(role))
            context.addIssue({ code: 'custom', path: ['objects'], message: `a release names its ${role} object` });
    }
    if (!roles.has('weights') && !(roles.has('adapter') && roles.has('base'))) {
        context.addIssue({ code: 'custom', path: ['objects'], message: 'a release names full weights, or an adapter with its base' });
    }
    const agents = manifest.objects.filter((object) => object.role === 'agent');
    if (agents.length !== 1 || agents[0]?.sha256 !== manifest.agent_ref) {
        context.addIssue({ code: 'custom', path: ['agent_ref'], message: 'a release holds one agent object, the declaration whose sha256 is agent_ref' });
    }
    if (manifest.objects.filter((object) => object.role === 'publication').length !== 1) {
        context.addIssue({ code: 'custom', path: ['objects'], message: 'a release holds one native publication' });
    }
    if ((manifest.training_job_ref === null) !== (manifest.dataset_refs.length === 0)) {
        context.addIssue({ code: 'custom', path: ['dataset_refs'], message: 'a release names datasets exactly when it names the training job that used them' });
    }
});
export function releaseAgentPinProblem(bytes, model_ref) {
    let agent;
    try {
        agent = JSON.parse(bytes);
    }
    catch {
        return 'the agent object is not a JSON declaration';
    }
    if (agent === null || typeof agent !== 'object' || agent.kind !== 'agent')
        return 'the agent object is not an agent declaration';
    if (agent.model === 'project-default')
        return 'the agent resolves its model from the project default, so it pins nothing';
    if (agent.model !== model_ref)
        return `the agent pins model ${String(agent.model).slice(0, 80)}, and the release names ${model_ref}`;
    if (agent.model_fallback_set !== undefined && agent.model_fallback_set !== null)
        return `the agent names fallback set ${String(agent.model_fallback_set).slice(0, 80)}, so a run could answer from another model`;
    return null;
}
export const LearningReleaseStagedSchema = z.strictObject({
    format: z.literal('zero-ar-release-staged/1'),
    tenant,
    release_ref: hash,
    manifest: LearningReleaseManifestSchema,
}).superRefine((staged, context) => {
    if (staged.manifest.tenant !== staged.tenant)
        context.addIssue({ code: 'custom', path: ['manifest', 'tenant'], message: 'the manifest belongs to the staging tenant' });
    if (learningRef(staged.manifest) !== staged.release_ref)
        context.addIssue({ code: 'custom', path: ['release_ref'], message: 'the release ref is the content hash of the manifest' });
});
export const LearningReleaseProblemSchema = z.strictObject({
    problem: z.enum(RELEASE_CHECK_PROBLEMS),
    detail: z.string().min(1).max(1_000),
});
export const RELEASE_RUNTIME_CHECK_STATEMENT = 'The runtime checks what it holds: the installed agent declaration, the training job and its overrun, the lineage to datasets and the datasets\' currency. Objects, hardware and the native publication archive are checked offline on the host by zeroar learn release check.';
export const LearningReleaseCheckSchema = z.strictObject({
    format: z.literal('zero-ar-release-check/1'),
    tenant,
    release_ref: hash,
    passed: z.boolean(),
    problems: z.array(LearningReleaseProblemSchema).max(64),
}).superRefine((check, context) => {
    if (check.passed !== (check.problems.length === 0))
        context.addIssue({ code: 'custom', path: ['passed'], message: 'a check passes exactly when it found no problem' });
});
export const LearningReleaseApprovalSchema = z.strictObject({
    format: z.literal('zero-ar-release-approval/1'),
    tenant,
    release_ref: hash,
    task: label,
    alias: z.string().regex(ALIAS_NAME).max(128),
    agent_ref: hash,
    qualification_ref: hash,
    check_ref: hash,
    previous_release_ref: hash.nullable(),
    reason,
});
export const LearningReleaseWithholdingSchema = z.strictObject({
    format: z.literal('zero-ar-release-withholding/1'),
    tenant,
    release_ref: hash,
    task: label,
    was_active: z.boolean(),
    reason,
});
export const LearningReleaseRollbackSchema = z.strictObject({
    format: z.literal('zero-ar-release-rollback/1'),
    tenant,
    release_ref: hash,
    task: label,
    to_release_ref: hash.nullable(),
    reason,
}).superRefine((rollback, context) => {
    if (rollback.to_release_ref === rollback.release_ref)
        context.addIssue({ code: 'custom', path: ['to_release_ref'], message: 'a rollback goes to another release' });
});
export const LearningReleasedAdmissionSchema = z.strictObject({
    format: z.literal('zero-ar-released-admission/1'),
    tenant,
    task: label,
    release_ref: hash,
    agent_ref: hash,
    model_ref: z.string().min(1).max(256),
    run_key: z.string().min(1).max(256),
});
export const LEARNING_EVENT_BODY_SCHEMAS = Object.freeze({
    'task.registered': LearningTaskSchema,
    'destination.declared': LearningDestinationSchema,
    'rights.granted': LearningRightsSchema,
    'rights.withdrawn': LearningRightsWithdrawalSchema,
    'review.recorded': LearningReviewRecordSchema,
    'review.withdrawn': LearningReviewWithdrawalSchema,
    'outcome.recorded': LearningOutcomeSchema,
    'dataset.exported': LearningDatasetExportSchema,
    'evaluation.frozen': LearningEvaluationFreezeSchema,
    'qualification.recorded': LearningQualificationSchema,
    'lineage.invalidated': LearningLineageInvalidationSchema,
    'capacity.set': LearningCapacitySchema,
    'trainer.registered': LearningTrainerSchema,
    'training.requested': LearningTrainingRequestedSchema,
    'training.submitted': LearningTrainingObservationSchema,
    'training.observed': LearningTrainingObservationSchema,
    'training.settled': LearningTrainingSettlementSchema,
    'training.unreconcilable': LearningTrainingOverrunSchema,
    'training.overrun.acknowledged': LearningTrainingAcknowledgmentSchema,
    'release.staged': LearningReleaseStagedSchema,
    'release.checked': LearningReleaseCheckSchema,
    'release.approved': LearningReleaseApprovalSchema,
    'release.withheld': LearningReleaseWithholdingSchema,
    'release.rolled_back': LearningReleaseRollbackSchema,
    'released.admission': LearningReleasedAdmissionSchema,
});
export const LearningEventSchema = z.strictObject({
    kind: z.enum(LEARNING_EVENT_KINDS),
    event_id: z.string().min(1).max(128),
    actor: principal,
    body_ref: hash,
    body: z.unknown(),
}).superRefine((event, context) => {
    const refusal = learningActorRefusal(event.actor, event.kind);
    if (refusal)
        context.addIssue({ code: 'custom', path: ['actor'], message: refusal });
    const parsed = LEARNING_EVENT_BODY_SCHEMAS[event.kind].safeParse(event.body);
    if (!parsed.success) {
        for (const issue of parsed.error.issues)
            context.addIssue({ code: 'custom', path: ['body', ...issue.path.map((part) => (typeof part === 'symbol' ? String(part) : part))], message: issue.message });
        return;
    }
    if (learningRef(event.body) !== event.body_ref) {
        context.addIssue({ code: 'custom', path: ['body_ref'], message: 'the body ref is not the content hash of the body' });
    }
});
export function learningEnvelope(schema, body) {
    const parsed = schema.parse(body);
    return { ref: learningRef(parsed), body: parsed };
}
export function readLearningEnvelope(schema, value) {
    const shape = z.strictObject({ ref: hash, body: z.unknown() }).safeParse(value);
    if (!shape.success)
        return { ok: false, problem: 'the envelope is not {ref, body} with a sha256 ref. Write the file with learningEnvelope.' };
    const body = schema.safeParse(shape.data.body);
    if (!body.success) {
        const first = body.error.issues[0];
        return { ok: false, problem: `the body does not parse: ${first?.path.join('.') || 'body'} ${first?.message ?? 'is invalid'}. Export the file again from the runtime.` };
    }
    const ref = learningRef(shape.data.body);
    if (ref !== shape.data.ref) {
        return { ok: false, problem: `the body hashes to ${ref}, and the envelope claims ${shape.data.ref}. The file changed after export; export it again.` };
    }
    return { ok: true, envelope: { ref, body: body.data } };
}
export const LearningRebuildOutcomeSchema = z.strictObject({
    events: z.number().int().nonnegative(),
    position: seq,
    state_ref: hash,
    previous_state_ref: hash.nullable(),
    equal: z.boolean().nullable(),
    head_healed: z.boolean(),
    unreadable: z.number().int().nonnegative(),
});
export const LearningRebuiltRecordSchema = z.strictObject({
    actor: principal,
    state_ref: hash,
    previous_state_ref: hash.nullable(),
    equal: z.boolean().nullable(),
    head_healed: z.boolean(),
});
const idempotencyKey = z.string().min(1).max(128).regex(/^[\x21-\x7e]+$/, 'expected printable characters with no spaces');
export const LearningTaskRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    task: label,
    owner: humanPrincipal,
    assignment_classes: z.array(label).min(1).max(64),
});
export const LearningDestinationRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    destination_id: z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a lowercase name'),
    kind: z.enum(LEARNING_DESTINATION_KINDS),
    origin: z.string().max(2_048).nullable(),
    purposes: z.array(z.enum(LEARNING_PURPOSES)).min(1).max(LEARNING_PURPOSES.length),
    redaction_policy_ref: hash.nullable(),
});
export const LearningRightsRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    subject: z.strictObject({ kind: z.enum(LEARNING_RIGHTS_SUBJECTS), id: label }),
    case_purposes: z.array(z.enum(LEARNING_PURPOSES)).min(1).max(LEARNING_PURPOSES.length),
    target_purposes: z.array(z.enum(LEARNING_PURPOSES)).max(LEARNING_PURPOSES.length),
    destinations: z.array(z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a declared destination id')).max(256),
    terms_ref: hash,
    client_scope: label,
});
export const LearningWithdrawalRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    reason,
});
export const LearningReviewRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    action: z.enum(LEARNING_REVIEW_ACTIONS),
    target: z.string().min(1).max(1_000_000).optional(),
    reason,
    evidence_refs: z.array(hash).max(256).optional(),
    task: label,
    criterion: label,
    family: label,
    scope: z.enum(LEARNING_REVIEW_SCOPES),
    reusable: z.boolean(),
    supersedes: hash.optional(),
});
export const LearningOutcomeRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    run_id: runId,
    turn,
    correct: z.boolean(),
    source: reason,
    evidence_ref: hash.optional(),
});
export const LearningEventReceiptSchema = z.strictObject({
    kind: z.enum(LEARNING_EVENT_KINDS),
    event_id: z.string().min(1).max(128),
    ref: hash,
    body_ref: hash,
    repeated: z.boolean(),
    position: seq,
});
export const LearningDecisionCaptureSchema = z.strictObject({
    decision_ref: hash,
    decision: LearningDecisionSchema,
}).superRefine((capture, context) => {
    if (capture.decision_ref !== learningRef(capture.decision)) {
        context.addIssue({ code: 'custom', path: ['decision_ref'], message: 'the decision ref is not the content hash of the decision' });
    }
});
export const LearningReviewEntrySchema = z.strictObject({
    review_ref: hash,
    record_ref: hash,
    review: LearningReviewSchema,
    review_time_verdict: z.enum(VERDICTS).nullable(),
    position: seq,
    standing: z.enum(LEARNING_REVIEW_STANDINGS),
    superseded_by: hash.nullable(),
    withdrawal: z.strictObject({ ref: hash, reason, position: seq }).nullable(),
});
export const LearningOutcomeEntrySchema = z.strictObject({
    ref: hash,
    outcome: LearningOutcomeSchema,
    position: seq,
});
export const LearningReviewHistorySchema = z.strictObject({
    run_id: runId,
    turn,
    run_verdict: z.enum(VERDICTS).nullable(),
    reviews: z.array(LearningReviewEntrySchema),
    outcomes: z.array(LearningOutcomeEntrySchema),
    disagreement: z.boolean(),
});
export const LearningDatasetExportRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    task: label,
    destination: z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a declared destination id'),
    policy: LearningDatasetPolicySchema,
});
export const LearningDatasetExportOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    export: LearningDatasetExportSchema,
    dataset: z.strictObject({ ref: hash, body: LearningDatasetSchema }),
}).superRefine((outcome, context) => {
    if (outcome.dataset.ref !== learningRef(outcome.dataset.body)) {
        context.addIssue({ code: 'custom', path: ['dataset', 'ref'], message: 'the dataset ref is not the content hash of the dataset' });
    }
    if (outcome.export.dataset_ref !== outcome.dataset.ref || outcome.receipt.ref !== outcome.dataset.ref) {
        context.addIssue({ code: 'custom', path: ['export', 'dataset_ref'], message: 'the receipt, the export record and the dataset name one dataset ref' });
    }
});
export const LearningInvalidationEntrySchema = z.strictObject({
    ref: hash,
    cause: z.enum(LINEAGE_INVALIDATION_CAUSES),
    cause_position: z.strictObject({ run_id: runId, seq }),
    dataset_refs: z.array(hash).min(1),
    job_refs: z.array(hash).optional(),
    release_refs: z.array(hash).optional(),
    position: seq,
});
export const LearningDatasetStatusSchema = z.strictObject({
    dataset_ref: hash,
    export_ref: hash,
    export: LearningDatasetExportSchema,
    position: seq,
    standing: z.enum(LEARNING_DATASET_STANDINGS),
    invalidations: z.array(LearningInvalidationEntrySchema),
    recorded: z.array(hash),
});
export const LearningSweepOutcomeSchema = z.strictObject({
    checked: z.number().int().nonnegative(),
    current: z.number().int().nonnegative(),
    quarantined: z.number().int().nonnegative(),
    datasets: z.array(z.strictObject({ dataset_ref: hash, standing: z.enum(LEARNING_DATASET_STANDINGS) })),
    recorded: z.array(LearningInvalidationEntrySchema),
});
export const LearningEvaluationFreezeRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    task: label,
    cases: z.array(LearningEvaluationCaseSchema).min(1).max(100_000),
    validators_ref: hash,
    checkpoint_validators_ref: hash.optional(),
    thresholds: LearningEvaluationThresholdsSchema,
    arms: z.array(z.enum(LEARNING_ARMS)).min(1).max(LEARNING_ARMS.length),
    labels: z.array(LearningEvaluationLabelSchema).min(1).max(100_000),
}).superRefine((request, context) => {
    const cases = request.cases.map((item) => item.case_id);
    if (!unique(cases))
        context.addIssue({ code: 'custom', path: ['cases'], message: 'case ids are unique' });
    if (!unique(request.arms))
        context.addIssue({ code: 'custom', path: ['arms'], message: 'arms are unique' });
    const labelled = request.labels.map((item) => item.case_id);
    if (!unique(labelled) || labelled.length !== cases.length || labelled.some((id) => !cases.includes(id))) {
        context.addIssue({ code: 'custom', path: ['labels'], message: 'there is one label per case' });
    }
    if (request.thresholds.minimum_cases > cases.length) {
        context.addIssue({ code: 'custom', path: ['thresholds', 'minimum_cases'], message: 'the case minimum exceeds the cases' });
    }
});
export const LearningEvaluationFreezeOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    evaluation: z.strictObject({ ref: hash, body: LearningEvaluationSchema }),
}).superRefine((outcome, context) => {
    if (outcome.evaluation.ref !== learningRef(outcome.evaluation.body) || outcome.receipt.ref !== outcome.evaluation.ref) {
        context.addIssue({ code: 'custom', path: ['evaluation', 'ref'], message: 'the receipt and the evaluation name one evaluation ref, the content hash of the evaluation' });
    }
});
export const LearningQualificationEntrySchema = z.strictObject({
    ref: hash,
    arm: z.enum(LEARNING_ARMS),
    candidate: LearningQualificationCandidateSchema,
    thresholds_met: z.boolean(),
    position: seq,
});
export const LearningEvaluationViewSchema = z.strictObject({
    evaluation_ref: hash,
    freeze_ref: hash,
    position: seq,
    evaluation: LearningEvaluationSchema,
    labels: z.array(LearningEvaluationLabelSchema).nullable(),
    labels_withheld: z.boolean(),
    qualifications: z.array(LearningQualificationEntrySchema),
}).superRefine((view, context) => {
    if (view.evaluation_ref !== learningRef(view.evaluation)) {
        context.addIssue({ code: 'custom', path: ['evaluation_ref'], message: 'the evaluation ref is the content hash of the evaluation' });
    }
    if ((view.labels === null) !== view.labels_withheld) {
        context.addIssue({ code: 'custom', path: ['labels_withheld'], message: 'labels are null exactly when they are withheld' });
    }
    if (view.labels !== null && learningRef(view.labels) !== view.evaluation.labels_ref) {
        context.addIssue({ code: 'custom', path: ['labels'], message: 'the labels are the ones the evaluation commits to' });
    }
});
export const LearningQualificationRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    arm: z.enum(LEARNING_ARMS),
    candidate: LearningQualificationCandidateSchema,
    dataset_refs: z.array(hash).max(256),
    runs: z.array(z.strictObject({ case_id: label, run_id: runId })).min(1).max(100_000),
});
export const LearningQualificationOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    qualification: z.strictObject({ ref: hash, body: LearningQualificationSchema }),
}).superRefine((outcome, context) => {
    if (outcome.qualification.ref !== learningRef(outcome.qualification.body) || outcome.receipt.ref !== outcome.qualification.ref) {
        context.addIssue({ code: 'custom', path: ['qualification', 'ref'], message: 'the receipt and the report name one qualification ref, the content hash of the report' });
    }
});
export const LearningCapacityRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    capacity_micro_usd: microUsd,
    reason: reason.optional(),
});
export const LearningPoolPositionSchema = z.strictObject({
    denomination: z.literal('micro_usd'),
    capacity: microUsd,
    reserved: microUsd,
    charged: microUsd,
    available: microUsd,
    blocked_by: z.array(hash),
});
export const LearningCapacityOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    pool: LearningPoolPositionSchema,
    cost_statement: z.literal(TRAINING_COST_STATEMENT),
});
export const LearningTrainerRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    trainer_id: trainerId,
    version: label,
    destination: z.string().regex(/^[a-z][a-z0-9-]{0,62}$/, 'expected a declared destination id'),
    ceiling_micro_usd: microUsd.min(1),
    stops_at_max_cost: z.literal(true),
});
export const LearningTrainingJobRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    task: label,
    dataset_ref: hash,
    evaluation_ref: hash,
    trainer_id: trainerId,
    base_model_ref: hash,
    base_model_license_ref: hash,
    teacher_terms_ref: hash.nullable(),
    method: z.enum(TRAINING_METHODS),
    settings: LearningTrainingSettingsSchema,
    max_cost_micro_usd: microUsd.min(1),
}).superRefine((request, context) => {
    if (request.method === 'distillation' && request.teacher_terms_ref === null) {
        context.addIssue({ code: 'custom', path: ['teacher_terms_ref'], message: 'distillation names the terms that let a teacher\'s outputs train a model' });
    }
});
export const LearningOverrunAcknowledgmentRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    reason,
});
export const LearningTrainingJobViewSchema = z.strictObject({
    request_ref: hash,
    request: LearningTrainingRequestSchema,
    requested_position: seq,
    lease_id: leaseId,
    standing: z.enum(TRAINING_JOB_STANDINGS),
    reserved: microUsd,
    charged: microUsd.nullable(),
    released: microUsd.nullable(),
    overrun: microUsd.nullable(),
    settlement_cause: z.enum(TRAINING_SETTLEMENT_CAUSES).nullable(),
    overrun_ref: hash.nullable(),
    acknowledgment_ref: hash.nullable(),
    job: LearningTrainingJobSchema.nullable(),
    quarantined_by: z.array(hash),
    release_blocker: z.enum(TRAINING_RELEASE_BLOCKERS).nullable(),
    pool: LearningPoolPositionSchema,
    cost_basis: z.literal('trainer-reported'),
    cost_statement: z.literal(TRAINING_COST_STATEMENT),
});
export const LearningTrainingOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    training: LearningTrainingJobViewSchema,
});
export const LearningReleaseStageRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    manifest: LearningReleaseManifestSchema,
});
export const LearningReleaseCheckRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
});
export const LearningReleaseDecisionRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    reason,
});
export const LearningReleaseRollbackRequestSchema = z.strictObject({
    idempotency_key: idempotencyKey,
    to_release_ref: hash.nullable(),
    reason,
});
const decisionMark = z.strictObject({ ref: hash, by: principal, reason, position: seq });
export const LearningReleaseViewSchema = z.strictObject({
    release_ref: hash,
    manifest: LearningReleaseManifestSchema,
    standing: z.enum(RELEASE_STANDINGS),
    active: z.boolean(),
    staged_position: seq,
    check: z.strictObject({ ref: hash, passed: z.boolean(), problems: z.array(LearningReleaseProblemSchema), position: seq }).nullable(),
    approval: decisionMark.extend({ qualification_ref: hash, previous_release_ref: hash.nullable() }).nullable(),
    withholding: decisionMark.extend({ was_active: z.boolean() }).nullable(),
    rollback: decisionMark.extend({ to_release_ref: hash.nullable() }).nullable(),
    quarantined_by: z.array(hash),
    admissions: z.number().int().nonnegative(),
});
export const LearningReleaseOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    release: LearningReleaseViewSchema,
});
export const LearningReleaseCheckOutcomeSchema = z.strictObject({
    receipt: LearningEventReceiptSchema,
    release: LearningReleaseViewSchema,
    check: LearningReleaseCheckSchema,
    statement: z.literal(RELEASE_RUNTIME_CHECK_STATEMENT),
});
export const LearningReleaseAliasSchema = z.strictObject({
    task: label,
    alias: z.string().regex(ALIAS_NAME).max(128),
    active_release_ref: hash.nullable(),
    target: hash.nullable(),
    history: z.array(z.strictObject({ content_ref: hash, moved_at: z.string().min(1), actor: principal })),
});
export const LearningReleaseListSchema = z.strictObject({
    releases: z.array(LearningReleaseViewSchema),
    aliases: z.array(LearningReleaseAliasSchema),
});
export const LearningActiveReleaseSchema = z.strictObject({
    task: label,
    alias: z.string().regex(ALIAS_NAME).max(128),
    release: LearningReleaseViewSchema.nullable(),
});
