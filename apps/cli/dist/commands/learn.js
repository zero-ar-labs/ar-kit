import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DATASET_EXCLUSION_REASONS, LEARNING_DESTINATION_KINDS, LEARNING_PURPOSES, LEARNING_REVIEW_ACTIONS, LEARNING_REVIEW_SCOPES, LearningDatasetPolicySchema, LearningDatasetSchema, LearningEvaluationFreezeRequestSchema, LearningQualificationRequestSchema, LearningReleasedRunRequestSchema, LearningTrainingJobRequestSchema, RELEASE_OBJECT_ROLES, SUCCESSOR_PRODUCT_IDENTITY, canonicalJson, contentHash, evaluationObjectiveRef, formatMicroUsd, productEnvironmentValue, readLearningEnvelope, validatorSetRef, } from '@zero-ar/contracts';
import { MAX_CHAT_WEIGHT } from "../learn/chat.js";
import { exportChatDataset } from "../learn/chat-export.js";
import { RELEASE_INSTALL_STATEMENT, checkReleasePackage, hostConfig, hostFrom, observedHost, packRelease, readRelease, releaseArchive } from "../learn/release-package.js";
import { refuseCommand } from "./command.js";
const OPERATIONS = ['task', 'destination', 'rights', 'review', 'reviews', 'decision', 'withdraw', 'outcome', 'dataset', 'sweep', 'eval', 'qualify', 'capacity', 'trainer', 'train', 'release', 'releases', 'replay'];
const REF = /^sha256:[0-9a-f]{64}$/;
const REPLAY_FLAGS = ['--artifact', '--evidence', '--procedure', '--contract'];
const ACTIONS = LEARNING_REVIEW_ACTIONS.map((action) => `--${action}`);
const SWITCHES = new Set(['--json', '--reusable', '--wait', ...ACTIONS.filter((name) => name !== '--correct')]);
const USD_AMOUNT = /^(0|[1-9][0-9]{0,8})(\.[0-9]{1,6})?$/;
const WAIT_POLL_MS = 2_000;
const DEFAULT_WAIT_SECONDS = 3_600;
const WAIT_DONE = new Set(['settled', 'overrun', 'acknowledged']);
const RELEASE_OPERATIONS = ['pack', 'stage', 'check', 'install', 'approve', 'withhold', 'rollback', 'show', 'run'];
const isPurpose = (value) => LEARNING_PURPOSES.includes(value);
export const learnCommand = {
    command: 'learn',
    state: 'wired',
    local: (args, context) => {
        const problem = usageProblem(args);
        if (problem)
            return refuseCommand(usage(context, problem));
        return offlineRelease(args);
    },
    remote: async (client, args) => {
        const operation = args[0];
        const json = args.includes('--json');
        const words = positional(args);
        if (operation === 'reviews') {
            const history = await client.reviewHistory(words[1], flag(args, '--turn'));
            print(json, history, historyLines(history));
            return 0;
        }
        if (operation === 'decision') {
            const captured = await client.capturedDecision(words[1], flag(args, '--turn'));
            const { decision } = captured;
            print(json, captured, [
                `decision ${captured.decision_ref}`,
                `  run ${decision.run_id} turn ${decision.turn}, model ${decision.model_ref}`,
                `  inputs ${decision.input_entry_ids.length}, output ${decision.output_entry_id ?? 'missing'}`,
                ...(decision.missing.length > 0 ? [`  missing: ${decision.missing.join(', ')}`] : []),
            ]);
            return 0;
        }
        if (operation === 'sweep') {
            const swept = await client.sweepLearningLineage();
            print(json, swept, sweepLines(swept));
            return 0;
        }
        if (operation === 'eval' && words[1] === 'show') {
            const view = await client.getEvaluation(words[2]);
            print(json, view, evaluationLines(view));
            return 0;
        }
        if (operation === 'eval') {
            const request = freezeRequest(words[2]);
            const frozen = await client.freezeEvaluation({ ...request, idempotency_key: key(args, 'eval-freeze', request) });
            print(json, frozen, freezeLines(frozen));
            return 0;
        }
        if (operation === 'qualify') {
            const request = qualifyRequest(flag(args, '--runs'));
            const qualified = await client.recordQualification(words[1], { ...request, idempotency_key: key(args, 'qualify', { evaluation: words[1], ...request }) });
            print(json, qualified, qualificationLines(qualified));
            return 0;
        }
        if (operation === 'capacity') {
            const reason = flag(args, '--reason');
            const request = { capacity_micro_usd: microUsdFrom(flag(args, '--usd')), ...(reason ? { reason } : {}) };
            const set = await client.setLearningCapacity({ ...request, idempotency_key: flag(args, '--key') ?? `cli-capacity-${randomUUID()}` });
            print(json, set, [
                `${set.receipt.repeated ? 'already set' : 'set'} training capacity ${formatMicroUsd(set.pool.capacity)} at position ${set.receipt.position}`,
                `  available ${formatMicroUsd(set.pool.available)}, reserved ${formatMicroUsd(set.pool.reserved)}, charged ${formatMicroUsd(set.pool.charged)}${set.pool.blocked_by.length > 0 ? `, blocked by ${set.pool.blocked_by.length} unacknowledged overrun${set.pool.blocked_by.length === 1 ? '' : 's'}` : ''}`,
                `  note: ${set.cost_statement}`,
            ]);
            return 0;
        }
        if (operation === 'trainer') {
            const request = {
                trainer_id: words[2],
                version: flag(args, '--version'),
                destination: flag(args, '--destination'),
                ceiling_micro_usd: microUsdFrom(flag(args, '--ceiling-usd')),
                stops_at_max_cost: true,
            };
            const receipt = await client.registerTrainer({ ...request, idempotency_key: flag(args, '--key') ?? `cli-trainer-${randomUUID()}` });
            print(json, receipt, [
                `${receipt.repeated ? 'already registered' : 'registered'} trainer ${request.trainer_id} ${request.version} behind ${request.destination}, ceiling ${formatMicroUsd(request.ceiling_micro_usd)} per request: ${receipt.ref}`,
                '  registering it states that the trainer stops each job at the request\'s max_cost',
            ]);
            return 0;
        }
        if (operation === 'train') {
            if (words[1] === 'show' || words[1] === 'reconcile') {
                const view = words[1] === 'show' ? await client.trainingJob(words[2]) : await client.reconcileTraining(words[2]);
                print(json, view, trainingLines(view));
                return 0;
            }
            if (words[1] === 'acknowledge') {
                const request = { reason: flag(args, '--reason') };
                const acknowledged = await client.acknowledgeOverrun(words[2], { ...request, idempotency_key: key(args, 'train-acknowledge', { ref: words[2], ...request }) });
                print(json, acknowledged, [`${acknowledged.receipt.repeated ? 'already acknowledged' : 'acknowledged'} overrun ${acknowledged.training.overrun_ref ?? ''} at position ${acknowledged.receipt.position}`, ...trainingLines(acknowledged.training)]);
                return 0;
            }
            const request = trainRequest(words[1]);
            const requested = await client.requestTraining({ ...request, idempotency_key: key(args, 'train', request) });
            let view = requested.training;
            if (args.includes('--wait'))
                view = await waitForTraining(client, view, Number(flag(args, '--wait-seconds') ?? DEFAULT_WAIT_SECONDS));
            print(json, { ...requested, training: view }, [
                `${requested.receipt.repeated ? 'already requested' : 'requested'} ${requested.receipt.ref} at position ${requested.receipt.position}`,
                ...trainingLines(view),
            ]);
            return 0;
        }
        if (operation === 'releases') {
            const listed = await client.listReleases();
            print(json, listed, releaseListLines(listed));
            return 0;
        }
        if (operation === 'release')
            return release(client, args, words, json);
        if (operation === 'replay') {
            const binding = {
                artifact_ref: flag(args, '--artifact'),
                evidence_ref: flag(args, '--evidence'),
                procedure_ref: flag(args, '--procedure'),
                task_contract_ref: flag(args, '--contract'),
            };
            const replayed = await client.replayVerifiedRun(words[1], { ...binding, idempotency_key: key(args, 'replay', { source: words[1], ...binding }) });
            print(json, replayed, replayLines(words[1], replayed));
            return 0;
        }
        if (operation === 'dataset' && words[1] === 'chat') {
            const outcome = await exportChatDataset(client, chatRequest(args, words));
            print(json, outcome, chatLines(outcome));
            return 0;
        }
        if (operation === 'dataset' && words[1] === 'show') {
            const status = await client.getDataset(words[2]);
            print(json, status, statusLines(status));
            return 0;
        }
        if (operation === 'dataset') {
            const exported = await exportDataset(client, args, words);
            const out = flag(args, '--out');
            if (out)
                writeFileSync(out, `${canonicalJson(exported.dataset)}\n`);
            print(json, exported, [
                ...exportLines(exported),
                ...(out ? [`  wrote ${out}`] : []),
            ]);
            return 0;
        }
        const receipt = await write(client, operation, args, words);
        print(json, receipt, [
            `${receipt.repeated ? 'already recorded' : 'recorded'} ${receipt.kind} ${receipt.ref}`,
            `  key ${receipt.event_id}, position ${receipt.position}`,
            ...(receipt.repeated ? ['  this key already holds the same request, so nothing new was recorded; change the request to record a new one'] : []),
        ]);
        return 0;
    },
};
function offlineRelease(args) {
    const words = positional(args);
    if (args[0] !== 'release')
        return null;
    const json = args.includes('--json');
    if (words[1] === 'pack') {
        const packed = packRelease(flag(args, '--dir'), releasePlan(words[2]), releaseInputs(flag(args, '--objects')));
        print(json, packed, [`packed release ${packed.ref} in ${flag(args, '--dir')}: ${packed.manifest.objects.length} objects for task ${packed.manifest.task} version ${packed.manifest.version}`]);
        return 0;
    }
    if (words[1] === 'check' && !REF.test(words[2] ?? '')) {
        const checked = offlineCheck(args, words[2]);
        print(json, { ...checked, passed: checked.problems.length === 0 }, packageCheckLines(words[2], checked));
        return checked.problems.length === 0 ? 0 : 1;
    }
    return null;
}
function offlineCheck(args, directory) {
    const hardware = flag(args, '--hardware');
    return checkReleasePackage(directory, hardware ? hostFrom(hardware) : observedHost(), flag(args, '--ref'));
}
function releasePlan(file) {
    const { format: _format, objects: _objects, ...plan } = JSON.parse(readFileSync(file, 'utf8'));
    return plan;
}
function releaseInputs(file) {
    const base = dirname(file);
    return JSON.parse(readFileSync(file, 'utf8')).map((item) => ({ role: item.role, name: item.name, path: resolve(base, item.path) }));
}
async function release(client, args, words, json) {
    const sub = words[1];
    if (sub === 'stage') {
        const read = readRelease(words[2]);
        if ('problem' in read)
            throw new Error(`${read.problem}. Pack the release with zeroar learn release pack first.`);
        const ref = contentHash(read.manifest);
        if (read.ref !== ref)
            throw new Error(`manifest.json in ${words[2]} records ref ${read.ref.slice(0, 80)}, and its manifest hashes to ${ref}, so the package changed after packing. Pack it again.`);
        const staged = await client.stageRelease({ manifest: read.manifest, idempotency_key: key(args, 'release-stage', { ref }) });
        print(json, staged, [`${staged.receipt.repeated ? 'already staged' : 'staged'} release ${staged.receipt.ref} at position ${staged.receipt.position}`, ...releaseLines(staged.release)]);
        return 0;
    }
    if (sub === 'check') {
        const checked = await client.checkRelease(words[2], { idempotency_key: flag(args, '--key') ?? `cli-release-check-${randomUUID()}` });
        print(json, checked, runtimeCheckLines(checked));
        return checked.check.passed ? 0 : 1;
    }
    if (sub === 'install')
        return install(client, args, words[2], json);
    if (sub === 'approve' || sub === 'withhold') {
        const request = { reason: flag(args, '--reason') };
        const idempotency_key = key(args, `release-${sub}`, { ref: words[2], ...request });
        const decided = sub === 'approve' ? await client.approveRelease(words[2], { ...request, idempotency_key }) : await client.withholdRelease(words[2], { ...request, idempotency_key });
        print(json, decided, [`${decided.receipt.repeated ? 'already ' : ''}${sub === 'approve' ? 'approved' : 'withheld'} release ${words[2]} at position ${decided.receipt.position}`, ...releaseLines(decided.release)]);
        return 0;
    }
    if (sub === 'rollback') {
        const to = flag(args, '--to');
        const request = { to_release_ref: to === 'none' ? null : to, reason: flag(args, '--reason') };
        const rolled = await client.rollbackRelease(words[2], { ...request, idempotency_key: key(args, 'release-rollback', { ref: words[2], ...request }) });
        print(json, rolled, [`${rolled.receipt.repeated ? 'already rolled back' : 'rolled back'} release ${words[2]} at position ${rolled.receipt.position}; task ${rolled.release.manifest.task} now resolves to ${request.to_release_ref ?? 'no release'}`, ...releaseLines(rolled.release)]);
        return 0;
    }
    if (sub === 'show') {
        const active = await client.activeRelease(words[2]);
        print(json, active, active.release ? [`task ${active.task} resolves to release ${active.release.release_ref} through alias ${active.alias}`, ...releaseLines(active.release)] : [`task ${active.task} has no active release`]);
        return 0;
    }
    const intake = releasedIntake(words[3]);
    const admitted = await client.startReleasedRun(words[2], { intake, idempotency_key: key(args, 'release-run', { task: words[2], intake }) });
    print(json, admitted, [
        `${admitted.run.created ? 'admitted' : 'already admitted'} run ${admitted.run.run_id} on release ${admitted.release_ref}`,
        `  agent ${admitted.agent_ref}, model ${admitted.model_ref}`,
        '  the run keeps this release for its whole life, whatever is promoted later',
    ]);
    return 0;
}
async function install(client, args, directory, json) {
    const checked = offlineCheck(args, directory);
    if (checked.problems.length > 0 || !checked.manifest) {
        print(json, { ...checked, passed: false }, packageCheckLines(directory, checked));
        return 1;
    }
    const { manifest, ref } = checked;
    const archive = releaseArchive(directory, manifest);
    if ('problem' in archive)
        throw new Error(`${archive.problem}. Pack the release with its agent's native publication.`);
    const imported = await client.importPublication(archive.archive);
    if (imported.receipt.root_ref !== manifest.agent_ref || imported.receipt.bundle_ref !== archive.bundle_ref) {
        throw new Error(`the runtime imported root ${imported.receipt.root_ref} in bundle ${imported.receipt.bundle_ref}, and the release names agent ${manifest.agent_ref} in bundle ${archive.bundle_ref}. Nothing was written; check that the runtime answers for this tenant.`);
    }
    const out = flag(args, '--host-config');
    writeFileSync(out, `${canonicalJson(hostConfig(ref, manifest))}\n`, { mode: 0o600 });
    const runtime = await client.checkRelease(ref, { idempotency_key: flag(args, '--key') ?? `cli-release-check-${randomUUID()}` });
    const outcome = { release_ref: ref, publication_ref: imported.receipt.publication_ref, host_config: out, runtime, statement: RELEASE_INSTALL_STATEMENT };
    print(json, outcome, [
        `installed release ${ref}: imported publication ${imported.receipt.publication_ref} rooted at agent ${manifest.agent_ref}`,
        `  wrote ${out} for ${manifest.model_pool_entry.base_url} model ${manifest.model_pool_entry.model}`,
        ...runtimeCheckLines(runtime),
        `  note: ${RELEASE_INSTALL_STATEMENT}`,
    ]);
    return runtime.check.passed ? 0 : 1;
}
function releasedIntake(file) {
    const { agent_ref: _agent, idempotency_key: _key, ...intake } = JSON.parse(readFileSync(file, 'utf8'));
    return LearningReleasedRunRequestSchema.parse({ intake, idempotency_key: 'file' }).intake;
}
function problemLines(problems) {
    return problems.map((item) => `  ${item.problem}: ${item.detail}`);
}
function packageCheckLines(directory, checked) {
    return checked.problems.length === 0
        ? [`release ${checked.ref} in ${directory} checks offline: every object present and unchanged, hardware met, agent pinned to ${checked.manifest?.model_ref} with no fallback, publication rooted at the agent`]
        : [`release ${checked.ref || 'unknown'} in ${directory} failed the offline check with ${checked.problems.length} problem${checked.problems.length === 1 ? '' : 's'}`, ...problemLines(checked.problems)];
}
function runtimeCheckLines(checked) {
    return [
        `runtime check of ${checked.check.release_ref}: ${checked.check.passed ? 'passed' : `failed with ${checked.check.problems.length} problem${checked.check.problems.length === 1 ? '' : 's'}`}, recorded at position ${checked.receipt.position}`,
        ...problemLines(checked.check.problems),
        `  note: ${checked.statement}`,
    ];
}
function releaseLines(view) {
    return [
        `  ${view.manifest.task} ${view.manifest.version}: ${view.standing}${view.active ? ', active' : ''}${view.quarantined_by.length > 0 ? `, quarantined by ${view.quarantined_by.join(', ')}` : ''}`,
        `  agent ${view.manifest.agent_ref}, model ${view.manifest.model_ref}, follows ${view.manifest.previous_release_ref ?? 'no release'}`,
        ...(view.approval ? [`  approved by ${view.approval.by} on qualification ${view.approval.qualification_ref}: ${view.approval.reason}`] : []),
        ...(view.withholding ? [`  withheld by ${view.withholding.by}: ${view.withholding.reason}`] : []),
        ...(view.rollback ? [`  rolled back by ${view.rollback.by} to ${view.rollback.to_release_ref ?? 'no release'}: ${view.rollback.reason}`] : []),
    ];
}
function releaseListLines(listed) {
    return [
        `${listed.releases.length} release${listed.releases.length === 1 ? '' : 's'}`,
        ...listed.releases.flatMap((view) => [view.release_ref, ...releaseLines(view)]),
        ...listed.aliases.map((alias) => `alias ${alias.alias} -> ${alias.target ?? 'nothing'} (active release ${alias.active_release_ref ?? 'none'}), ${alias.history.length} move${alias.history.length === 1 ? '' : 's'} in its history`),
    ];
}
function releaseProblem(args, words) {
    const sub = words[1];
    if (!RELEASE_OPERATIONS.includes(sub ?? ''))
        return `learn release needs one of ${RELEASE_OPERATIONS.join(', ')}`;
    const refArg = (what) => (REF.test(words[2] ?? '') ? null : `learn release ${sub} needs the sha256: ref the staging answered${what}`);
    const reason = () => (flag(args, '--reason') ? null : `learn release ${sub} needs --reason`);
    const hardware = flag(args, '--hardware');
    const directory = () => {
        if (!words[2])
            return `learn release ${sub} needs the release directory`;
        if (flag(args, '--ref') !== undefined && !REF.test(flag(args, '--ref')))
            return `learn release ${sub} reads --ref as a sha256: release ref`;
        if (args.includes('--hardware') && (!hardware || !existsSync(hardware)))
            return `learn release ${sub} reads --hardware as a file naming os, arch, memory_bytes and accelerator`;
        return existsSync(words[2]) ? null : `learn release ${sub} cannot find ${words[2]}`;
    };
    switch (sub) {
        case 'pack': {
            if (!words[2] || !flag(args, '--objects') || !flag(args, '--dir'))
                return 'learn release pack needs <plan.json> --objects <objects.json> --dir <directory>';
            for (const file of [words[2], flag(args, '--objects')])
                if (!existsSync(file))
                    return `learn release pack cannot find ${file}`;
            let objects;
            try {
                JSON.parse(readFileSync(words[2], 'utf8'));
                objects = JSON.parse(readFileSync(flag(args, '--objects'), 'utf8'));
            }
            catch (error) {
                return `learn release pack cannot read a file as JSON (${error.message.slice(0, 120)})`;
            }
            const roles = RELEASE_OBJECT_ROLES;
            if (!Array.isArray(objects) || objects.some((item) => typeof item !== 'object' || item === null || !roles.includes(String(item.role)) || typeof item.name !== 'string' || typeof item.path !== 'string')) {
                return `learn release pack reads --objects as a JSON array of {role, name, path}, each role one of ${roles.join(', ')}`;
            }
            return null;
        }
        case 'check':
            return REF.test(words[2] ?? '') ? null : directory();
        case 'stage':
            return directory();
        case 'install':
            return directory() ?? (flag(args, '--host-config') ? null : 'learn release install needs --host-config <file>, where it writes the provider entry for the local host');
        case 'approve':
        case 'withhold':
            return refArg('') ?? reason();
        case 'rollback': {
            const to = flag(args, '--to');
            if (!to || (to !== 'none' && !REF.test(to)))
                return refArg('') ?? 'learn release rollback needs --to as the sha256: ref of the release that becomes active, or none';
            return refArg('') ?? reason();
        }
        case 'show':
            return words[2] ? null : 'learn release show needs a task';
        case 'run':
            if (!words[2] || !words[3])
                return 'learn release run needs <task> <intake.json>';
            return fileProblem(words[3], 'learn release run', 'a run intake', releasedIntakeShape);
    }
    return null;
}
function releasedIntakeShape(file) {
    const { agent_ref: _agent, idempotency_key: _key, ...intake } = JSON.parse(readFileSync(file, 'utf8'));
    return LearningReleasedRunRequestSchema.safeParse({ intake, idempotency_key: 'file' });
}
async function exportDataset(client, args, words) {
    const request = { task: flag(args, '--task'), destination: flag(args, '--destination'), policy: LearningDatasetPolicySchema.parse(JSON.parse(readFileSync(words[2], 'utf8'))) };
    const exported = await client.exportDataset({ ...request, idempotency_key: flag(args, '--key') ?? `cli-export-${randomUUID()}` });
    const check = readLearningEnvelope(LearningDatasetSchema, exported.dataset);
    if (!check.ok)
        throw new Error(`the runtime answered a dataset that does not check: ${check.problem}`);
    return exported;
}
function freezeFile(file) {
    const value = JSON.parse(readFileSync(file, 'utf8'));
    const { validators, checkpoint_validators, ...rest } = value;
    const cases = Array.isArray(rest['cases'])
        ? rest['cases'].map((item) => {
            const { objective, ...fields } = item ?? {};
            return typeof objective === 'string' && fields['objective_ref'] === undefined ? { ...fields, objective_ref: evaluationObjectiveRef(objective) } : item;
        })
        : rest['cases'];
    const validators_ref = Array.isArray(validators) && rest['validators_ref'] === undefined ? validatorSetRef(validators.map(String)) : rest['validators_ref'];
    const checkpoint = Array.isArray(checkpoint_validators) && rest['checkpoint_validators_ref'] === undefined ? { checkpoint_validators_ref: validatorSetRef(checkpoint_validators.map(String)) } : {};
    return { ...rest, ...checkpoint, cases, validators_ref, idempotency_key: 'file' };
}
function freezeRequest(file) {
    const { idempotency_key: _key, ...request } = LearningEvaluationFreezeRequestSchema.parse(freezeFile(file));
    return request;
}
export function microUsdFrom(text) {
    const [whole, fraction = ''] = text.split('.');
    return Number(whole) * 1_000_000 + Number(fraction.padEnd(6, '0'));
}
function trainFile(file) {
    const { max_cost_usd, ...rest } = JSON.parse(readFileSync(file, 'utf8'));
    const dollars = typeof max_cost_usd === 'number' ? String(max_cost_usd) : max_cost_usd;
    const max_cost_micro_usd = typeof dollars === 'string' && USD_AMOUNT.test(dollars) && rest['max_cost_micro_usd'] === undefined ? microUsdFrom(dollars) : rest['max_cost_micro_usd'];
    return { ...rest, max_cost_micro_usd, idempotency_key: 'file' };
}
function trainCostProblem(file) {
    let value;
    try {
        value = JSON.parse(readFileSync(file, 'utf8'));
    }
    catch {
        return null;
    }
    if (typeof value !== 'object' || value === null || value['max_cost_usd'] === undefined)
        return null;
    if (value['max_cost_micro_usd'] !== undefined)
        return `learn train reads ${file} with both max_cost_usd and max_cost_micro_usd, so the cap is unclear. Give one of them`;
    const dollars = typeof value['max_cost_usd'] === 'number' ? String(value['max_cost_usd']) : value['max_cost_usd'];
    return typeof dollars === 'string' && USD_AMOUNT.test(dollars) ? null : `learn train reads max_cost_usd in ${file} as a dollar amount such as 40.00, and ${JSON.stringify(value['max_cost_usd']).slice(0, 40)} is not one`;
}
function trainRequest(file) {
    const { idempotency_key: _key, ...request } = LearningTrainingJobRequestSchema.parse(trainFile(file));
    return request;
}
async function waitForTraining(client, view, seconds) {
    const deadline = Date.now() + seconds * 1_000;
    let current = view;
    while (!WAIT_DONE.has(current.standing) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, WAIT_POLL_MS));
        current = await client.trainingJob(current.request_ref);
    }
    return current;
}
function qualifyRequest(file) {
    const { idempotency_key: _key, ...request } = LearningQualificationRequestSchema.parse({ ...JSON.parse(readFileSync(file, 'utf8')), idempotency_key: 'file' });
    return request;
}
const WEIGHT_FLAGS = { corrected: '--weight-corrected', 'agent-accepted': '--weight-accepted' };
function chatRequest(args, words) {
    const weights = {};
    for (const [state, name] of Object.entries(WEIGHT_FLAGS)) {
        const value = flag(args, name);
        if (value !== undefined)
            weights[state] = Number(value);
    }
    const replacements = flag(args, '--replacements');
    return {
        dataset: JSON.parse(readFileSync(words[2], 'utf8')),
        bundles: list(args, '--bundles').flatMap(bundleFiles).map((file) => readFileSync(file, 'utf8')),
        weights,
        instructions: list(args, '--instructions').map((file) => readFileSync(file, 'utf8')),
        ...(replacements ? { replacements: JSON.parse(readFileSync(replacements, 'utf8')) } : {}),
        out: flag(args, '--out'),
    };
}
function bundleFiles(path) {
    if (!statSync(path).isDirectory())
        return [path];
    return readdirSync(path).filter((name) => name.endsWith(SUCCESSOR_PRODUCT_IDENTITY.run_bundle_suffix)).sort().map((name) => join(path, name));
}
async function write(client, operation, args, words) {
    if (operation === 'task') {
        const request = { task: words[2], owner: flag(args, '--owner'), assignment_classes: list(args, '--classes') };
        return client.registerLearningTask({ ...request, idempotency_key: key(args, 'task', request) });
    }
    if (operation === 'destination') {
        const request = {
            destination_id: words[2],
            kind: flag(args, '--kind'),
            origin: flag(args, '--origin') ?? null,
            purposes: list(args, '--purposes').filter(isPurpose),
            redaction_policy_ref: flag(args, '--redaction-policy') ?? null,
        };
        return client.declareDestination({ ...request, idempotency_key: key(args, 'destination', request) });
    }
    if (operation === 'rights' && words[1] === 'withdraw') {
        const request = { reason: flag(args, '--reason') };
        return client.withdrawLearningRights(words[2], { ...request, idempotency_key: key(args, 'rights-withdraw', { ref: words[2], ...request }) });
    }
    if (operation === 'rights') {
        const run = flag(args, '--run');
        const request = {
            subject: run ? { kind: 'run', id: run } : { kind: 'family', id: flag(args, '--family') },
            case_purposes: list(args, '--case').filter(isPurpose),
            target_purposes: list(args, '--target').filter(isPurpose),
            destinations: list(args, '--destination'),
            terms_ref: termsRef(flag(args, '--terms')),
            client_scope: flag(args, '--client'),
        };
        return client.grantLearningRights({ ...request, idempotency_key: key(args, 'rights', request) });
    }
    if (operation === 'withdraw') {
        const request = { reason: flag(args, '--reason') };
        return client.withdrawReview(words[1], { ...request, idempotency_key: key(args, 'withdraw', { ref: words[1], ...request }) });
    }
    if (operation === 'outcome') {
        const evidence = flag(args, '--evidence');
        const request = {
            run_id: words[1],
            turn: Number(flag(args, '--turn')),
            correct: flag(args, '--correct') === 'true',
            source: flag(args, '--source'),
            ...(evidence ? { evidence_ref: evidence } : {}),
        };
        return client.recordOutcome({ ...request, idempotency_key: key(args, 'outcome', request) });
    }
    const correction = flag(args, '--correct');
    const supersedes = flag(args, '--supersedes');
    const evidence = list(args, '--evidence');
    const action = LEARNING_REVIEW_ACTIONS.find((name) => args.includes(`--${name}`));
    const request = {
        action,
        ...(correction === undefined ? {} : { target: readFileSync(correction, 'utf8') }),
        reason: flag(args, '--reason'),
        ...(evidence.length > 0 ? { evidence_refs: evidence } : {}),
        task: flag(args, '--task'),
        criterion: flag(args, '--criterion'),
        family: flag(args, '--family'),
        scope: (flag(args, '--scope') ?? 'case'),
        reusable: args.includes('--reusable'),
        ...(supersedes ? { supersedes } : {}),
    };
    const turn = flag(args, '--turn');
    return client.recordReview(words[1], turn, { ...request, idempotency_key: key(args, 'review', { run: words[1], turn, ...request }) });
}
export function usageProblem(args) {
    const operation = args[0];
    if (!OPERATIONS.includes(operation))
        return `learn needs ${OPERATIONS.join(', ')}, and ${operation ? `"${operation}" is none of them` : 'none was given'}`;
    const words = positional(args);
    const missing = (...flags) => flags.find((name) => !flag(args, name));
    const purposes = (name, required) => {
        const values = list(args, name);
        if (required && values.length === 0)
            return `learn ${operation} needs ${name} as a comma list of ${LEARNING_PURPOSES.join(', ')}`;
        const unknown = values.find((value) => !isPurpose(value));
        return unknown ? `learn ${operation} reads ${name} as purposes from ${LEARNING_PURPOSES.join(', ')}, and "${unknown}" is none of them` : null;
    };
    const keyFlag = flag(args, '--key');
    if (args.includes('--key') && (!keyFlag || !/^[\x21-\x7e]{1,128}$/.test(keyFlag)))
        return `learn ${operation} reads --key as up to 128 printable characters with no spaces`;
    const turnProblem = () => (/^(0|[1-9][0-9]{0,8})$/.test(flag(args, '--turn') ?? '') ? null : `learn ${operation} needs --turn as a whole number`);
    switch (operation) {
        case 'task':
            if (words[1] !== 'add' || !words[2])
                return 'learn task needs add <task>';
            return missing('--owner', '--classes') ? `learn task add needs ${missing('--owner', '--classes')}` : null;
        case 'destination': {
            if (words[1] !== 'declare' || !words[2])
                return 'learn destination needs declare <id>';
            if (!LEARNING_DESTINATION_KINDS.includes(flag(args, '--kind') ?? ''))
                return `learn destination declare needs --kind as one of ${LEARNING_DESTINATION_KINDS.join(', ')}`;
            if (flag(args, '--kind') !== 'file' && !flag(args, '--origin'))
                return `learn destination declare needs --origin for a ${flag(args, '--kind')} destination`;
            if (flag(args, '--redaction-policy') && !REF.test(flag(args, '--redaction-policy')))
                return 'learn destination declare reads --redaction-policy as a sha256: ref';
            return purposes('--purposes', true);
        }
        case 'rights':
            if (words[1] === 'withdraw') {
                if (!REF.test(words[2] ?? ''))
                    return 'learn rights withdraw needs the sha256: ref the grant answered';
                return missing('--reason') ? 'learn rights withdraw needs --reason' : null;
            }
            if (words[1] !== 'grant')
                return 'learn rights needs grant or withdraw';
            if (Boolean(flag(args, '--run')) === Boolean(flag(args, '--family')))
                return 'learn rights grant needs exactly one of --run <run> and --family <family>';
            if (missing('--terms', '--client'))
                return `learn rights grant needs ${missing('--terms', '--client')}`;
            return purposes('--case', true) ?? purposes('--target', false);
        case 'review': {
            if (!words[1])
                return 'learn review needs a run';
            const chosen = ACTIONS.filter((name) => args.includes(name));
            if (chosen.length !== 1)
                return `learn review needs exactly one of ${ACTIONS.join(', ')}`;
            if (args.includes('--correct') && !flag(args, '--correct'))
                return 'learn review --correct needs the file that holds the corrected target';
            if (flag(args, '--scope') && !LEARNING_REVIEW_SCOPES.includes(flag(args, '--scope')))
                return `learn review reads --scope as one of ${LEARNING_REVIEW_SCOPES.join(', ')}`;
            if (args.includes('--reusable') && flag(args, '--scope') !== 'client')
                return 'learn review --reusable needs --scope client';
            if (flag(args, '--supersedes') && !REF.test(flag(args, '--supersedes')))
                return 'learn review reads --supersedes as a sha256: review ref';
            if (list(args, '--evidence').some((ref) => !REF.test(ref)))
                return 'learn review reads --evidence as a comma list of sha256: refs';
            return turnProblem() ?? (missing('--task', '--criterion', '--family', '--reason') ? `learn review needs ${missing('--task', '--criterion', '--family', '--reason')}` : null);
        }
        case 'reviews':
        case 'decision':
            return words[1] ? turnProblem() : `learn ${operation} needs a run`;
        case 'withdraw':
            if (!REF.test(words[1] ?? ''))
                return 'learn withdraw needs the sha256: ref the review answered';
            return missing('--reason') ? 'learn withdraw needs --reason' : null;
        case 'dataset':
            if (words[1] === 'chat')
                return chatProblem(args, words);
            if (words[1] === 'show')
                return REF.test(words[2] ?? '') ? null : 'learn dataset show needs the sha256: ref the export answered';
            if (words[1] !== 'export' || !words[2])
                return 'learn dataset needs export <policy.json>, show <ref> or chat <dataset.json>';
            if (missing('--task', '--destination'))
                return `learn dataset export needs ${missing('--task', '--destination')}`;
            return policyProblem(words[2]);
        case 'sweep':
            return null;
        case 'eval':
            if (words[1] === 'show')
                return REF.test(words[2] ?? '') ? null : 'learn eval show needs the sha256: ref the freeze answered';
            if (words[1] !== 'freeze' || !words[2])
                return 'learn eval needs freeze <eval.json> or show <ref>';
            return fileProblem(words[2], 'learn eval freeze', 'an evaluation', (file) => LearningEvaluationFreezeRequestSchema.safeParse(freezeFile(file)));
        case 'qualify':
            if (!REF.test(words[1] ?? ''))
                return 'learn qualify needs the sha256: ref of the frozen evaluation';
            if (!flag(args, '--runs'))
                return 'learn qualify needs --runs <runs.json> naming the arm, the candidate, its datasets and one run per case';
            return fileProblem(flag(args, '--runs'), 'learn qualify', 'a qualification request', (file) => LearningQualificationRequestSchema.safeParse({ ...JSON.parse(readFileSync(file, 'utf8')), idempotency_key: 'file' }));
        case 'capacity':
            if (words[1] !== 'set')
                return 'learn capacity needs set --usd <amount>';
            return USD_AMOUNT.test(flag(args, '--usd') ?? '') ? null : 'learn capacity set needs --usd as a dollar amount such as 200 or 12.50';
        case 'trainer':
            if (words[1] !== 'add' || !/^[a-z][a-z0-9-]{0,62}$/.test(words[2] ?? ''))
                return 'learn trainer needs add <id>, a lowercase name';
            if (missing('--destination', '--version'))
                return `learn trainer add needs ${missing('--destination', '--version')}`;
            return USD_AMOUNT.test(flag(args, '--ceiling-usd') ?? '') && Number(flag(args, '--ceiling-usd')) > 0 ? null : 'learn trainer add needs --ceiling-usd as a dollar amount above zero, the most one request may cost';
        case 'train':
            if (words[1] === 'show' || words[1] === 'reconcile')
                return REF.test(words[2] ?? '') ? null : `learn train ${words[1]} needs the sha256: request ref the request answered`;
            if (words[1] === 'acknowledge') {
                if (!REF.test(words[2] ?? ''))
                    return 'learn train acknowledge needs the sha256: request ref whose overrun it acknowledges';
                return missing('--reason') ? 'learn train acknowledge needs --reason' : null;
            }
            if (!words[1])
                return 'learn train needs <request.json>, show <ref>, reconcile <ref> or acknowledge <ref>';
            if (args.includes('--wait-seconds') && !/^[1-9][0-9]{0,5}$/.test(flag(args, '--wait-seconds') ?? ''))
                return 'learn train reads --wait-seconds as a whole number of seconds';
            return trainCostProblem(words[1]) ?? fileProblem(words[1], 'learn train', 'a training request', (file) => LearningTrainingJobRequestSchema.safeParse(trainFile(file)));
        case 'release':
            return releaseProblem(args, words);
        case 'releases':
            return null;
        case 'replay': {
            if (!words[1])
                return 'learn replay needs the source run whose verified decision it reuses';
            const absent = REPLAY_FLAGS.find((name) => !REF.test(flag(args, name) ?? ''));
            return absent ? `learn replay needs ${absent} as the sha256: ref the source run recorded` : null;
        }
        case 'outcome':
            if (!words[1])
                return 'learn outcome needs a run';
            if (!['true', 'false'].includes(flag(args, '--correct') ?? ''))
                return 'learn outcome needs --correct true or false';
            if (flag(args, '--evidence') && !REF.test(flag(args, '--evidence')))
                return 'learn outcome reads --evidence as a sha256: ref';
            return turnProblem() ?? (missing('--source') ? 'learn outcome needs --source' : null);
    }
    return null;
}
function chatProblem(args, words) {
    if (!words[2])
        return 'learn dataset chat needs the dataset file zeroar learn dataset export --out wrote';
    const out = flag(args, '--out');
    if (!out || !out.endsWith('.jsonl'))
        return 'learn dataset chat needs --out as a file ending in .jsonl; the sidecar goes beside it';
    for (const name of Object.values(WEIGHT_FLAGS)) {
        const value = flag(args, name);
        if (args.includes(name) && (value === undefined || !/^[0-9]+(\.[0-9]+)?$/.test(value) || Number(value) <= 0 || Number(value) > MAX_CHAT_WEIGHT)) {
            return `learn dataset chat reads ${name} as a number above 0 and at most ${MAX_CHAT_WEIGHT}`;
        }
    }
    const files = [words[2], ...list(args, '--bundles'), ...list(args, '--instructions'), ...(flag(args, '--replacements') ? [flag(args, '--replacements')] : [])];
    const absent = files.find((file) => !existsSync(file));
    if (absent)
        return `learn dataset chat cannot find ${absent}`;
    const replacements = flag(args, '--replacements');
    for (const file of [words[2], ...(replacements ? [replacements] : [])]) {
        let value;
        try {
            value = JSON.parse(readFileSync(file, 'utf8'));
        }
        catch (error) {
            return `learn dataset chat cannot read ${file} as JSON (${error.message.slice(0, 120)})`;
        }
        if (file === replacements && !Array.isArray(value))
            return `learn dataset chat reads ${file} as a JSON array of entry contents such as {"text": "..."}`;
    }
    return null;
}
function fileProblem(file, command, what, parse) {
    if (!existsSync(file))
        return `${command} cannot find ${file}`;
    let parsed;
    try {
        parsed = parse(file);
    }
    catch (error) {
        return `${command} cannot read ${file} as JSON (${error.message.slice(0, 120)})`;
    }
    if (parsed.success)
        return null;
    const issue = parsed.error?.issues[0];
    return `${command} reads ${file} as ${what}, and ${issue?.path.map(String).join('.') || 'the file'} ${issue?.message ?? 'does not parse'}`;
}
function policyProblem(file) {
    let value;
    try {
        value = JSON.parse(readFileSync(file, 'utf8'));
    }
    catch (error) {
        return `learn dataset export cannot read ${file} as JSON (${error.message.slice(0, 120)})`;
    }
    const parsed = LearningDatasetPolicySchema.safeParse(value);
    if (parsed.success)
        return null;
    const issue = parsed.error.issues[0];
    return `learn dataset export reads ${file} as a selection policy, and ${issue?.path.join('.') || 'the file'} ${issue?.message ?? 'does not parse'}`;
}
function usage(context, problem) {
    return { severity: 'error', code: 'command.usage', message: `${problem}. Run ${context.command} help for the learn syntax.` };
}
export function key(args, operation, request, environment = process.env) {
    const given = flag(args, '--key');
    if (given)
        return given;
    const credential = productEnvironmentValue('API_KEY', environment)?.trim();
    const caller = credential ? contentHash({ schema: 'zero-ar-cli-learn-caller/1', credential }) : 'bundled';
    return `cli-${contentHash({ operation, request, caller }).slice('sha256:'.length, 'sha256:'.length + 32)}`;
}
function termsRef(value) {
    return REF.test(value) ? value : `sha256:${createHash('sha256').update(readFileSync(value)).digest('hex')}`;
}
function flag(args, name) {
    const index = args.indexOf(name);
    const value = index >= 0 ? args[index + 1] : undefined;
    return value === undefined || value.startsWith('--') ? undefined : value;
}
function list(args, name) {
    return (flag(args, name) ?? '').split(',').map((value) => value.trim()).filter(Boolean);
}
function positional(args) {
    const values = [];
    for (let index = 0; index < args.length; index += 1) {
        const value = args[index];
        if (value.startsWith('--')) {
            if (!SWITCHES.has(value))
                index += 1;
            continue;
        }
        values.push(value);
    }
    return values;
}
function historyLines(history) {
    return [
        `run ${history.run_id} turn ${history.turn}: verdict ${history.run_verdict ?? 'none'}, ${history.reviews.length} reviews${history.disagreement ? ', reviewers disagree' : ''}`,
        ...history.reviews.map((entry) => `  ${entry.review_ref} ${entry.standing} ${entry.review.action} by ${entry.review.reviewer} (${entry.review.task}, ${entry.review.criterion})`),
        ...history.outcomes.map((entry) => `  outcome ${entry.ref}: ${entry.outcome.correct ? 'correct' : 'incorrect'}, ${entry.outcome.source}`),
    ];
}
function excludedText(exported) {
    const counts = DATASET_EXCLUSION_REASONS.flatMap((reason) => (exported.excluded[reason] ? [`${reason} ${exported.excluded[reason]}`] : []));
    const total = Object.values(exported.excluded).reduce((sum, count) => sum + (count ?? 0), 0);
    return counts.length > 0 ? `excluded ${total} (${counts.join(', ')})` : 'excluded 0';
}
function exportLines(exported) {
    return [
        `${exported.dataset.ref}  eligible ${exported.export.eligible}  ${excludedText(exported.export)}`,
        `  ${exported.receipt.repeated ? 'already exported' : 'exported'} at position ${exported.receipt.position}, ${exported.export.source_positions.length} source runs pinned`,
        ...(exported.receipt.repeated ? ['  this dataset was already exported, so nothing new was recorded'] : []),
    ];
}
function chatLines(outcome) {
    const weights = `corrected ${outcome.corrected} at weight ${outcome.weights.corrected}, accepted ${outcome.accepted} at weight ${outcome.weights['agent-accepted']}`;
    return [
        `wrote ${outcome.rows} row${outcome.rows === 1 ? '' : 's'} to ${outcome.out} from ${outcome.dataset_ref}: ${weights}`,
        `  sidecar ${outcome.sidecar}, one line per row`,
        `  withheld ${outcome.withheld_validation} validation example${outcome.withheld_validation === 1 ? '' : 's'}; instructions lead ${outcome.instructions_included} of ${outcome.rows} rows`,
        `  bundles: ${outcome.supplied_runs.length} supplied, ${outcome.fetched_runs.length} fetched from the runtime`,
    ];
}
function invalidationLine(entry) {
    return `  ${entry.ref} ${entry.cause} at ${entry.cause_position.run_id} position ${entry.cause_position.seq}, datasets ${entry.dataset_refs.length}`;
}
function statusLines(status) {
    return [
        `dataset ${status.dataset_ref} ${status.standing}: eligible ${status.export.eligible}, ${excludedText(status.export)}`,
        `  task ${status.export.task}, ${status.export.source_positions.length} source runs pinned, exported at position ${status.position}`,
        ...status.invalidations.map(invalidationLine),
        ...(status.recorded.length > 0 ? [`  this read recorded ${status.recorded.length} lineage invalidation${status.recorded.length === 1 ? '' : 's'}`] : []),
    ];
}
function sweepLines(swept) {
    return [
        `checked ${swept.checked} dataset${swept.checked === 1 ? '' : 's'}: current ${swept.current}, quarantined ${swept.quarantined}`,
        ...(swept.recorded.length > 0 ? ['recorded:', ...swept.recorded.map(invalidationLine)] : ['recorded nothing new']),
    ];
}
function freezeLines(frozen) {
    const body = frozen.evaluation.body;
    const families = new Set(body.cases.map((item) => item.family)).size;
    return [
        `${frozen.evaluation.ref}  cases ${body.cases.length}  families ${families}  exported families held out ${body.excluded_families.length}`,
        `  ${frozen.receipt.repeated ? 'already frozen' : 'frozen'} at position ${frozen.receipt.position} for ${body.task}; arms ${body.arms.join(', ')}`,
        '  every later export leaves these case families out',
    ];
}
function evaluationLines(view) {
    const body = view.evaluation;
    return [
        `evaluation ${view.evaluation_ref} for ${body.task}: cases ${body.cases.length}, frozen at position ${view.position}`,
        `  labels ${view.labels_withheld ? 'withheld: this key does not hold learning:evaluate' : `shown, ${view.labels?.length ?? 0}`}`,
        ...view.qualifications.map((entry) => `  qualification ${entry.ref} ${entry.arm}: thresholds ${entry.thresholds_met ? 'met' : 'not met'}, at position ${entry.position}`),
    ];
}
function needed(ppm, denominator) {
    return Math.ceil((ppm * denominator) / 1_000_000);
}
function qualificationLines(qualified) {
    const { counts, thresholds, arm } = qualified.qualification.body;
    return [
        `arm ${arm}  validator pass ${counts.validator_pass}/${counts.cases}  threshold ${needed(thresholds.minimum_validator_pass_ppm, counts.cases)}/${counts.cases}  false acceptance ${counts.false_acceptance}/${counts.unacceptable}  abstained ${counts.abstained}/${counts.abstention_cases}  correct ${counts.correct}/${counts.labelled}${thresholds.minimum_correct_ppm ? `  threshold ${needed(thresholds.minimum_correct_ppm, counts.labelled)}/${counts.labelled}` : ''}${counts.verified_correct === undefined ? '' : `  verified and correct ${counts.verified_correct}/${counts.labelled}`}${thresholds.minimum_verified_correct_ppm ? `  threshold ${needed(thresholds.minimum_verified_correct_ppm, counts.labelled)}/${counts.labelled}` : ''}`,
        `  thresholds ${qualified.qualification.body.thresholds_met ? 'met' : 'not met'}; ${qualified.receipt.repeated ? 'already recorded' : 'recorded'} ${qualified.qualification.ref} at position ${qualified.receipt.position}`,
        '  recording a qualification promotes nothing',
    ];
}
function trainingLines(view) {
    const cost = view.charged === null
        ? `reserved ${formatMicroUsd(view.reserved)}`
        : `reserved ${formatMicroUsd(view.reserved)}  charged ${formatMicroUsd(view.charged)}  released ${formatMicroUsd(view.released ?? 0)}${view.overrun ? `  overrun ${formatMicroUsd(view.overrun)}` : ''}`;
    return [
        `${view.job ? `job ${view.job.job_id}` : 'no job yet'} for ${view.request_ref}  ${cost}`,
        `  ${view.standing}${view.job ? `, trainer status ${view.job.status}` : ''}${view.settlement_cause === 'quarantined-before-dispatch' ? ', settled before dispatch: the dataset went stale' : ''}`,
        ...(view.standing === 'overrun' ? [`  the trainer reported more than the reservation; the pool admits nothing new until an operator runs learn train acknowledge ${view.request_ref}`] : []),
        ...(view.quarantined_by.length > 0 ? [`  quarantined by ${view.quarantined_by.join(', ')}`] : []),
        `  pool: available ${formatMicroUsd(view.pool.available)} of ${formatMicroUsd(view.pool.capacity)}`,
        `  note: ${view.cost_statement}`,
    ];
}
function replayLines(source, replayed) {
    return [
        `replayed run ${source} as ${replayed.run_id}: ${replayed.terminal ?? replayed.status}, verdict ${replayed.verdict ?? 'none'}, no model call`,
        ...(replayed.artifact ? [`  artifact ${replayed.artifact.entry_id}`] : []),
        ...replayed.not_established.map((line) => `  not established: ${line}`),
        '  the same key answers this replay again; a new key on another source run is needed for another replay',
    ];
}
function print(json, value, lines) {
    console.log(json ? canonicalJson(value) : lines.join('\n'));
}
