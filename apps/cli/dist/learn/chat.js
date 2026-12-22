import { EntrySchema, LearningDatasetSchema, canonicalJson, contentHash, readLearningEnvelope, refuse } from '@zero-ar/contracts';
export const DEFAULT_CHAT_WEIGHTS = Object.freeze({ corrected: 1.5, 'agent-accepted': 1 });
export const MAX_CHAT_WEIGHT = 100;
const ROLE = {
    system: 'system',
    marker: 'system',
    user: 'user',
    steer: 'user',
    assistant: 'assistant',
    tool_result: 'tool',
};
export function chatWeights(given = {}) {
    const weights = { ...DEFAULT_CHAT_WEIGHTS, ...given };
    for (const [state, weight] of Object.entries(weights)) {
        if (!Number.isFinite(weight) || weight <= 0 || weight > MAX_CHAT_WEIGHT) {
            refuse({ code: 'dataset-chat.weight.invalid', message: `the ${state} weight is ${String(weight)}, and a weight is a number above 0 and at most ${MAX_CHAT_WEIGHT}. Pass a weight in that range, or leave it out for the default ${DEFAULT_CHAT_WEIGHTS[state]}.`, path: state, clause: 'LRN-015' });
        }
    }
    return weights;
}
export function readChatDataset(value) {
    const read = readLearningEnvelope(LearningDatasetSchema, value);
    if (!read.ok)
        refuse({ code: 'dataset-chat.dataset.invalid', message: `the dataset file does not check: ${read.problem}`, clause: 'LRN-015' });
    if (read.envelope.body.policy.purpose !== 'training') {
        refuse({ code: 'dataset-chat.dataset.purpose', message: `dataset ${read.envelope.ref} was exported for ${read.envelope.body.policy.purpose}, and chat rows are training rows, so writing them would put evaluation targets in front of a trainer. Export a dataset whose policy purpose is training.`, clause: 'LRN-015' });
    }
    return read.envelope;
}
function byHash(values) {
    if (!Array.isArray(values)) {
        refuse({ code: 'dataset-chat.replacements.invalid', message: 'the replacements file holds a JSON value that is not an array, and the exporter reads it as a list of entry contents such as {"text": "..."}. Wrap the contents in a JSON array.', path: 'replacements', clause: 'LRN-015' });
    }
    return new Map(values.map((value, index) => {
        const read = EntrySchema.shape.content.safeParse(value);
        if (!read.success) {
            refuse({ code: 'dataset-chat.replacements.invalid', message: `replacement ${index} is not an entry content: ${read.error.issues[0]?.message ?? 'it does not check'}. Each replacement is an object with a text field, shaped as the entry it stands in for.`, path: 'replacements', clause: 'LRN-015' });
        }
        return [contentHash(read.data), read.data];
    }));
}
function inputContent(example, input, bundle, replacements) {
    const entry = bundle.entries.get(input.entry_id);
    if (!entry || contentHash(entry.content) !== input.source_content_hash) {
        refuse({
            code: 'dataset-chat.input.changed',
            message: `example ${example.example_id} reads entry ${input.entry_id} of run ${example.run_id}, and the bundle ${entry ? 'holds different content, so the entry was erased or changed after export' : 'does not carry it'}. Run zeroar learn dataset show on the dataset ref to see its standing, then export a fresh dataset and bundle.`,
            clause: 'LRN-015',
        });
    }
    if (input.content_hash === input.source_content_hash)
        return { ...entry.content, role: entry.role };
    const replacement = replacements.get(input.content_hash);
    if (!replacement || typeof replacement.text !== 'string') {
        refuse({
            code: 'dataset-chat.redaction.missing',
            message: `example ${example.example_id} redacts entry ${input.entry_id}, and no replacement content hashes to ${input.content_hash}. The exporter never writes the redacted source text. Pass the replacement content with --replacements.`,
            clause: 'LRN-015',
        });
    }
    return { ...replacement, role: entry.role };
}
function message(example, content, entry_id) {
    if (content.images && content.images.length > 0) {
        refuse({
            code: 'dataset-chat.input.image',
            message: `example ${example.example_id} reads entry ${entry_id}, which carries images, and chat rows from this exporter hold text only. Export a dataset that leaves this example out, or build image rows from the zero-ar-dataset/1 file directly.`,
            clause: 'LRN-015',
        });
    }
    const role = ROLE[content.role];
    const shaped = { role, content: content.text };
    if (content.tool_calls) {
        shaped.tool_calls = content.tool_calls.map((call) => ({ id: call.call_id, type: 'function', function: { name: call.name, arguments: canonicalJson(call.input) } }));
    }
    if (content.tool_result)
        shaped.tool_call_id = content.tool_result.call_id;
    return shaped;
}
function pinnedBundle(dataset, example, bundles) {
    const bundle = bundles.get(example.run_id);
    if (!bundle) {
        refuse({ code: 'dataset-chat.bundle.missing', message: `example ${example.example_id} comes from run ${example.run_id}, and no bundle for that run was given. Export it with zeroar export ${example.run_id}, or let the command fetch it from the runtime.`, clause: 'LRN-015' });
    }
    const pin = dataset.source_positions.find((position) => position.run_id === example.run_id);
    if (!pin || bundle.positions.get(pin.seq) !== pin.chain_hash) {
        refuse({ code: 'dataset-chat.bundle.unpinned', message: `the bundle for run ${example.run_id} does not hold the record the dataset pinned at position ${pin?.seq ?? 'none'}, so it is a different history. Export the run again from the runtime the dataset came from.`, clause: 'LRN-015' });
    }
    return bundle;
}
export function convertDatasetToChat(input) {
    const envelope = readChatDataset(input.dataset);
    const dataset = envelope.body;
    const weights = chatWeights(input.weights);
    const instructions = new Map((input.instructions ?? []).map((text) => [contentHash(text), text]));
    const replacements = byHash(input.replacements ?? []);
    const rows = [];
    const sidecar = [];
    const train = dataset.examples.filter((example) => example.split === 'train');
    if (train.length === 0) {
        refuse({ code: 'dataset-chat.dataset.empty', message: `dataset ${envelope.ref} holds no train-split example (${dataset.examples.length} examples, ${dataset.exclusions.length} exclusions), so there is nothing to write. Review more turns, or change the policy's split shares, and export again.`, clause: 'LRN-015' });
    }
    for (const example of train) {
        const bundle = pinnedBundle(dataset, example, input.bundles);
        const leading = instructions.get(example.instructions_hash);
        const messages = leading === undefined ? [] : [{ role: 'system', content: leading }];
        for (const entry of example.input)
            messages.push(message(example, inputContent(example, entry, bundle, replacements), entry.entry_id));
        const weight = weights[example.review_state];
        rows.push({ messages, target: example.target, weight });
        sidecar.push({
            row: sidecar.length,
            example_id: example.example_id,
            dataset_ref: envelope.ref,
            run_id: example.run_id,
            turn: example.turn,
            review_state: example.review_state,
            review_refs: [...example.review_refs],
            rights_ref: example.rights_ref,
            target_hash: example.target_hash,
            weight,
            instructions_included: leading !== undefined,
        });
    }
    const matched = new Set(train.map((example) => example.instructions_hash));
    const unmatched = [...instructions.keys()].findIndex((hash) => !matched.has(hash));
    if (unmatched >= 0) {
        refuse({
            code: 'dataset-chat.instructions.unmatched',
            message: `instruction text ${unmatched + 1} of ${instructions.size} hashes to ${[...instructions.keys()][unmatched]}, which no train example's instructions hash names, so it would lead no row. The text must match the instructions the runtime composed for the turn byte for byte, including any trailing newline. Compare with the instructions hash zeroar learn decision shows, or leave --instructions out.`,
            path: 'instructions',
            clause: 'LRN-015',
        });
    }
    return {
        dataset_ref: envelope.ref,
        rows,
        sidecar,
        corrected: train.filter((example) => example.review_state === 'corrected').length,
        accepted: train.filter((example) => example.review_state === 'agent-accepted').length,
        withheld_validation: dataset.examples.length - train.length,
        instructions_included: sidecar.filter((line) => line.instructions_included).length,
        weights,
    };
}
export function jsonLines(values) {
    return values.map((value) => `${canonicalJson(value)}\n`).join('');
}
