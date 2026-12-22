import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { refuse } from '@zero-ar/contracts';
import { readRunBundleEntries } from "./chat-bundle.js";
import { convertDatasetToChat, jsonLines, readChatDataset } from "./chat.js";
export function sidecarPath(out) {
    return `${out.replace(/\.jsonl$/, '')}.sidecar.jsonl`;
}
export async function exportChatDataset(client, request) {
    const sidecar = sidecarPath(request.out);
    for (const path of [request.out, sidecar]) {
        if (existsSync(path))
            refuse({ code: 'dataset-chat.out.exists', message: `${path} already exists, and the exporter never overwrites a file. Choose a new --out, or move the old file first.`, path: 'out', clause: 'LRN-015' });
    }
    const envelope = readChatDataset(request.dataset);
    const status = await client.getDataset(envelope.ref);
    if (status.standing !== 'current') {
        const causes = [...new Set(status.invalidations.map((entry) => entry.cause))].join(', ');
        refuse({ code: 'dataset-chat.dataset.quarantined', message: `dataset ${envelope.ref} is quarantined (${causes || 'no cause listed'}), so its rows may carry a withdrawn review, a reversed verdict or erased input. Export a fresh dataset with zeroar learn dataset export and convert that one.`, clause: 'LRN-015' });
    }
    const bundles = new Map();
    for (const text of request.bundles ?? []) {
        const read = readRunBundleEntries(text);
        if (bundles.has(read.run_id))
            refuse({ code: 'dataset-chat.bundle.duplicate', message: `two bundles name run ${read.run_id}. Pass one bundle per run.`, path: 'bundles', clause: 'LRN-015' });
        bundles.set(read.run_id, read);
    }
    const supplied_runs = [...bundles.keys()].sort();
    const needed = [...new Set(envelope.body.examples.filter((example) => example.split === 'train').map((example) => example.run_id))].sort();
    const fetched_runs = [];
    for (const run_id of needed) {
        if (bundles.has(run_id))
            continue;
        const read = readRunBundleEntries(await client.exportRun(run_id));
        if (read.run_id !== run_id)
            refuse({ code: 'dataset-chat.bundle.run', message: `the runtime answered a bundle for run ${read.run_id} when asked for ${run_id}. Check the runtime the command reaches with --url.`, clause: 'LRN-015' });
        bundles.set(run_id, read);
        fetched_runs.push(run_id);
    }
    const conversion = convertDatasetToChat({
        dataset: request.dataset,
        bundles,
        ...(request.weights ? { weights: request.weights } : {}),
        ...(request.instructions ? { instructions: request.instructions } : {}),
        ...(request.replacements ? { replacements: request.replacements } : {}),
    });
    writeFileSync(sidecar, jsonLines(conversion.sidecar), { flag: 'wx', mode: 0o600 });
    try {
        writeFileSync(request.out, jsonLines(conversion.rows), { flag: 'wx', mode: 0o600 });
    }
    catch (error) {
        rmSync(sidecar, { force: true });
        throw error;
    }
    return {
        dataset_ref: conversion.dataset_ref,
        out: request.out,
        sidecar,
        rows: conversion.rows.length,
        corrected: conversion.corrected,
        accepted: conversion.accepted,
        withheld_validation: conversion.withheld_validation,
        instructions_included: conversion.instructions_included,
        weights: conversion.weights,
        supplied_runs,
        fetched_runs,
    };
}
