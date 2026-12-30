import { writeFileSync } from 'node:fs';
import { SyncProviderCatalogueRequestSchema } from '@zero-ar/contracts';
import { neutralize } from "./terminal.js";
export async function providerModels(client, args) {
    const instance = args[0];
    if (!instance || instance.startsWith('--'))
        throw new Error('Supply the provider instance reference after models.');
    const options = new Map();
    const ids = new Set();
    let json = false;
    let allowRolling = false;
    for (let i = 1; i < args.length; i++) {
        const flag = args[i];
        if (flag === '--json') {
            json = true;
            continue;
        }
        if (flag === '--allow-rolling-alias') {
            allowRolling = true;
            continue;
        }
        if (!['--model', '--write', '--search', '--context-window', '--max-output-tokens', '--revision'].includes(flag)) {
            throw new Error(`Unknown provider models option ${flag}.`);
        }
        const value = args[++i];
        if (!value?.trim() || value.startsWith('--'))
            throw new Error(`Supply a value after ${flag}.`);
        if (flag === '--model')
            ids.add(value);
        else {
            if (options.has(flag))
                throw new Error(`Supply ${flag} only once.`);
            options.set(flag, value);
        }
    }
    const path = options.get('--write');
    if (Boolean(path) !== Boolean(ids.size))
        throw new Error('Use --write <file> with one or more --model <id> selections.');
    if (allowRolling && !path)
        throw new Error('Use --allow-rolling-alias with --write and --model.');
    const revision = options.get('--revision');
    const integer = (flag) => {
        const value = options.get(flag);
        if (!value)
            return undefined;
        if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value)))
            throw new Error(`Supply a positive integer for ${flag}.`);
        return Number(value);
    };
    const context = integer('--context-window');
    const output = integer('--max-output-tokens');
    if ((context || output || revision) && ids.size !== 1)
        throw new Error('Limits and revision apply only to one selected model.');
    const result = await client.discoverProviderModels(instance, {});
    const search = options.get('--search')?.toLowerCase() ?? '';
    const models = result.models.filter(m => [m.provider_model_id, m.display_name].some(v => v?.toLowerCase().includes(search)));
    if (path) {
        const byId = new Map(models.map(m => [m.provider_model_id, m]));
        const problems = [];
        const entries = Array.from(ids, id => {
            const model = byId.get(id);
            if (!model) {
                problems.push(`${id} was absent from the result`);
                return;
            }
            if (model.rolling_alias && !allowRolling) {
                problems.push(`${id} is a rolling alias. The provider can move it to another model while the recorded revision stays the same. Choose an ID without ~, or add --allow-rolling-alias to accept this`);
            }
            const entry = {
                provider_model_id: id,
                provider_model_revision: revision ?? model.suggested_revision,
                context_window: context ?? model.context_window,
                max_output_tokens: output ?? model.max_output_tokens,
                assurance_facts_ref: null,
            };
            if (!entry.provider_model_revision)
                problems.push(`${id} needs provider_model_revision (--revision)`);
            if (!entry.context_window)
                problems.push(`${id} needs context_window (--context-window)`);
            if (!entry.max_output_tokens)
                problems.push(`${id} needs max_output_tokens (--max-output-tokens)`);
            return entry;
        });
        if (problems.length) {
            console.error(neutralize(problems.join('\n')));
            return 1;
        }
        const body = SyncProviderCatalogueRequestSchema.parse({ models: entries });
        writeFileSync(path, JSON.stringify(body, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
        if (!json)
            console.log(neutralize(`Wrote ${entries.length} model(s) to ${path}. Review the file before catalogue-sync. No models were enabled.`));
    }
    if (json)
        console.log(JSON.stringify({ ...result, models }, null, 2));
    else if (!path) {
        console.log('Unknown fields show as ?. OpenAI lists all model types and does not state limits or model type.');
        for (const model of models) {
            const price = model.price ? `${model.price.input} in / ${model.price.output} out USD per token` : '?';
            console.log(neutralize([
                model.provider_model_id, model.display_name, model.already_recorded ? 'recorded' : 'new',
                `revision ${model.suggested_revision ?? '?'}`, `context ${model.context_window ?? '?'}`,
                `output ${model.max_output_tokens ?? '?'}`, `images ${model.image_input ?? '?'}`, `tools ${model.tools ?? '?'}`,
                `price ${price}`, `retires ${model.retires_on ?? '?'}`, `rolling alias ${model.rolling_alias ?? '?'}`,
            ].filter(Boolean).join('  ')));
        }
    }
    return 0;
}
