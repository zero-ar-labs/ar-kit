import { EntrySchema, RUN_BUNDLE_EXTENSION_FRAME_KINDS, RunBundleManifestSchema, refuse, sha256Hex } from '@zero-ar/contracts';
function frame(line, index) {
    let value;
    try {
        value = JSON.parse(line ?? '');
    }
    catch {
        value = null;
    }
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        refuse({ code: 'dataset-chat.bundle.invalid', message: `line ${index + 1} of the run bundle is not a JSON object, so the bundle cannot be read. Export the run again with zeroar export.`, clause: 'LRN-015' });
    }
    return value;
}
export function readRunBundleEntries(text) {
    const lines = (text.endsWith('\n') ? text.slice(0, -1) : text).split('\n');
    const checksum = frame(lines.at(-1), lines.length - 1);
    const body = lines.slice(0, -1);
    if (checksum['kind'] !== 'checksum' || checksum['sha256'] !== sha256Hex(body.join('\n'))) {
        refuse({ code: 'dataset-chat.bundle.checksum', message: 'the run bundle checksum is missing or does not match its content, so the bundle was altered or cut short. Export the run again with zeroar export.', clause: 'LRN-015' });
    }
    const { kind, ...manifestInput } = frame(body[0], 0);
    const manifest = RunBundleManifestSchema.safeParse(manifestInput);
    if (kind !== 'manifest' || !manifest.success) {
        refuse({ code: 'dataset-chat.bundle.manifest', message: 'the first line of the file is not a run bundle manifest. Pass files written by zeroar export.', clause: 'LRN-015' });
    }
    const run_id = manifest.data.run_id;
    const entries = new Map();
    const positions = new Map();
    body.slice(1).forEach((line, offset) => {
        const value = frame(line, offset + 1);
        if (value['kind'] === 'entry') {
            const { kind: _kind, ...entryInput } = value;
            const parsed = EntrySchema.safeParse(entryInput);
            if (!parsed.success || parsed.data.run_id !== run_id) {
                refuse({ code: 'dataset-chat.bundle.entry', message: `line ${offset + 2} of the bundle for run ${run_id} is not an entry of that run. Export the run again with zeroar export.`, clause: 'LRN-015' });
            }
            entries.set(parsed.data.entry_id, parsed.data);
        }
        else if (value['kind'] === 'record') {
            if (value['run_id'] !== run_id || !Number.isInteger(value['logical_clock']) || typeof value['chain_hash'] !== 'string') {
                refuse({ code: 'dataset-chat.bundle.record', message: `line ${offset + 2} of the bundle for run ${run_id} is not a record of that run. Export the run again with zeroar export.`, clause: 'LRN-015' });
            }
            positions.set(value['logical_clock'], value['chain_hash']);
        }
        else if (!RUN_BUNDLE_EXTENSION_FRAME_KINDS.includes(String(value['kind']))) {
            refuse({ code: 'dataset-chat.bundle.frame', message: `line ${offset + 2} of the bundle for run ${run_id} has frame kind ${String(value['kind']).slice(0, 64)}, which this exporter does not read. Export the run with the same Zero-AR release as this command.`, clause: 'LRN-015' });
        }
    });
    if (entries.size !== manifest.data.entry_count || positions.size !== manifest.data.record_count) {
        refuse({ code: 'dataset-chat.bundle.count', message: `the bundle for run ${run_id} declares ${manifest.data.entry_count} entries and ${manifest.data.record_count} records and carries ${entries.size} and ${positions.size}, so it was cut short. Export the run again with zeroar export.`, clause: 'LRN-015' });
    }
    return { run_id, entries, positions };
}
