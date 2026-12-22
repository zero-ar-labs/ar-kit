import { refuse } from "./diagnostics.js";
import { RUN_LEASE_DENOMINATIONS, RUN_LEASE_POOLS } from "./vocab.js";
function key(pool, denomination) {
    return `${pool}/${denomination}`;
}
function sortedCeilings(ceilings) {
    return [...ceilings].sort((left, right) => left.pool.localeCompare(right.pool) || left.denomination.localeCompare(right.denomination));
}
export function parseResumeCeilings(value, source) {
    if (value === undefined || value === null)
        return [];
    if (!Array.isArray(value)) {
        refuse({
            code: 'capacity.resume-ceilings.invalid',
            message: `${source} gives resume ceilings as ${typeof value}, not a list, so no ceiling was read. Give a list of { pool, denomination, ceiling } entries, or leave it out to admit every resume.`,
            path: source,
            clause: 'BUD-010',
        });
    }
    const seen = new Set();
    return sortedCeilings(value.map((entry, index) => {
        const path = `${source}[${index}]`;
        const record = typeof entry === 'object' && entry !== null && !Array.isArray(entry) ? entry : null;
        const unknownFields = record ? Object.keys(record).filter((field) => !['pool', 'denomination', 'ceiling'].includes(field)) : [];
        if (!record || unknownFields.length > 0) {
            refuse({
                code: 'capacity.resume-ceilings.invalid',
                message: `${path} is not a { pool, denomination, ceiling } entry${unknownFields.length > 0 ? `: it carries ${unknownFields.join(', ')}` : ''}, so the ceilings were not read. Give exactly those three fields.`,
                path,
                clause: 'BUD-010',
            });
        }
        const { pool, denomination, ceiling } = record;
        if (typeof pool !== 'string' || !RUN_LEASE_POOLS.includes(pool)) {
            refuse({ code: 'capacity.resume-ceilings.invalid', message: `${path}.pool is ${JSON.stringify(pool)}, which is not a lease pool a run uses, so the ceilings were not read. Name one of the run pools; the learning pool has no resume ceiling.`, path: `${path}.pool`, alternatives: [...RUN_LEASE_POOLS], clause: 'BUD-010' });
        }
        if (typeof denomination !== 'string' || !RUN_LEASE_DENOMINATIONS.includes(denomination)) {
            refuse({ code: 'capacity.resume-ceilings.invalid', message: `${path}.denomination is ${JSON.stringify(denomination)}, which is not a lease denomination a run uses, so the ceilings were not read. Name one of the run denominations; micro_usd belongs to the learning pool.`, path: `${path}.denomination`, alternatives: [...RUN_LEASE_DENOMINATIONS], clause: 'BUD-010' });
        }
        if (typeof ceiling !== 'number' || !Number.isSafeInteger(ceiling) || ceiling < 0) {
            refuse({ code: 'capacity.resume-ceilings.invalid', message: `${path}.ceiling is ${JSON.stringify(ceiling)}, not a whole number of zero or more, so the ceilings were not read. Give the most headroom non-terminal runs may hold at once.`, path: `${path}.ceiling`, clause: 'BUD-010' });
        }
        const pair = key(pool, denomination);
        if (seen.has(pair)) {
            refuse({ code: 'capacity.resume-ceilings.invalid', message: `${path} repeats the ceiling for ${pair}, so it is unclear which applies and the ceilings were not read. Keep one entry per pool and denomination.`, path, clause: 'BUD-010' });
        }
        seen.add(pair);
        return { pool: pool, denomination: denomination, ceiling };
    }));
}
export function parseResumeCeilingsVariable(value, name) {
    if (value === undefined || value.trim() === '')
        return [];
    let parsed;
    try {
        parsed = JSON.parse(value);
    }
    catch {
        refuse({
            code: 'capacity.resume-ceilings.invalid',
            message: `${name} is not JSON, so no resume ceiling was read. Set it to a list of { pool, denomination, ceiling } entries, such as [{"pool":"work","denomination":"model_tokens","ceiling":2000000}], or unset it to admit every resume.`,
            path: name,
            clause: 'BUD-010',
        });
    }
    return parseResumeCeilings(parsed, name);
}
export function resumeCapacityPosture(ceilings) {
    const sorted = sortedCeilings(ceilings);
    if (sorted.length === 0) {
        return { state: 'unset', ceilings: [], statement: 'no resume ceiling is configured, so every resume admits and capacity across runs is not bounded at resume.' };
    }
    return {
        state: 'configured',
        ceilings: sorted.map((ceiling) => ({ ...ceiling })),
        statement: `resume ceilings apply to ${sorted.map((ceiling) => `${key(ceiling.pool, ceiling.denomination)} at ${ceiling.ceiling}`).join(', ')}; every other pool and denomination admits without a ceiling.`,
    };
}
