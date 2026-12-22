import { createHash, randomUUID } from 'node:crypto';
import { constants, closeSync, copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, openSync, readFileSync, readSync, unlinkSync, writeFileSync } from 'node:fs';
import { arch, platform, totalmem } from 'node:os';
import { join } from 'node:path';
import { LearningReleaseHardwareSchema, LearningReleaseManifestSchema, canonicalJson, compareLearningKeys, contentHash, releaseAgentPinProblem, releaseAlias, releaseObjectKey } from '@zero-ar/contracts';
const REF = /^sha256:[0-9a-f]{64}$/;
export const RELEASE_INSTALL_STATEMENT = 'install checked the package offline, imported its native publication and wrote a provider entry for a local OpenAI-compatible host. It loaded no weights and ran no offline cold install; serving the weights and starting the host with networking off stay steps for the operator.';
function sha256File(path) {
    const descriptor = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    const hash = createHash('sha256');
    const chunk = Buffer.allocUnsafe(1024 * 1024);
    try {
        for (;;) {
            const length = readSync(descriptor, chunk);
            if (length === 0)
                break;
            hash.update(chunk.subarray(0, length));
        }
        return `sha256:${hash.digest('hex')}`;
    }
    finally {
        closeSync(descriptor);
    }
}
export function objectPath(directory, sha256) {
    if (!REF.test(sha256))
        throw new Error(`object ref ${sha256.slice(0, 80)} is not a sha256 ref, so it names no file in the package.`);
    return join(directory, 'objects', sha256.slice('sha256:'.length));
}
export function packRelease(directory, plan, inputs) {
    const objects = inputs.map(({ role, name, path }) => {
        if (!lstatSync(path).isFile())
            throw new Error(`release input ${role}/${name} at ${path} is not a regular file. Name the file itself; links and directories are not packed.`);
        return { role, name, sha256: sha256File(path), byte_length: lstatSync(path).size };
    }).sort((a, b) => compareLearningKeys(releaseObjectKey(a), releaseObjectKey(b)));
    const manifest = LearningReleaseManifestSchema.parse({ ...plan, format: 'zero-ar-release/1', objects });
    const ref = contentHash(manifest);
    const envelope = canonicalJson({ ref, manifest });
    const path = join(directory, 'manifest.json');
    if (existsSync(path) && readFileSync(path, 'utf8') !== envelope) {
        throw new Error(`${directory} already holds another release. Pack into an empty directory.`);
    }
    mkdirSync(join(directory, 'objects'), { recursive: true, mode: 0o700 });
    for (const object of objects) {
        const input = inputs.find((item) => item.role === object.role && item.name === object.name);
        try {
            copyFileSync(input.path, objectPath(directory, object.sha256), constants.COPYFILE_EXCL);
        }
        catch (error) {
            if (error.code !== 'EEXIST')
                throw error;
        }
        if (sha256File(objectPath(directory, object.sha256)) !== object.sha256)
            throw new Error(`release input ${object.role}/${object.name} changed while it was packed. Pack again once the file is stable.`);
    }
    if (!existsSync(path)) {
        const temporary = join(directory, `manifest-${randomUUID()}.tmp`);
        writeFileSync(temporary, envelope, { flag: 'wx', mode: 0o600 });
        try {
            linkSync(temporary, path);
        }
        catch (error) {
            if (error.code !== 'EEXIST')
                throw error;
            if (readFileSync(path, 'utf8') !== envelope)
                throw new Error(`${directory} already holds another release. Pack into an empty directory.`);
        }
        finally {
            unlinkSync(temporary);
        }
    }
    return { ref, manifest };
}
export function readRelease(directory) {
    const path = join(directory, 'manifest.json');
    if (!existsSync(path))
        return { problem: `${directory} holds no manifest.json, so it is not a release package` };
    let envelope;
    try {
        envelope = JSON.parse(readFileSync(path, 'utf8'));
    }
    catch (error) {
        return { problem: `${path} does not read as JSON (${error.message.slice(0, 120)})` };
    }
    const parsed = LearningReleaseManifestSchema.safeParse(envelope?.manifest);
    if (!parsed.success) {
        const issue = parsed.error.issues[0];
        return { problem: `${path} does not hold a zero-ar-release/1 manifest: ${issue?.path.map(String).join('.') || 'the manifest'} ${issue?.message ?? 'does not parse'}` };
    }
    return { ref: typeof envelope.ref === 'string' ? envelope.ref : '', manifest: parsed.data };
}
export function observedHost() {
    return { os: platform(), arch: arch(), memory_bytes: totalmem(), accelerator: null };
}
export function hardwareProblem(hardware, host) {
    const gaps = [
        host.os !== hardware.os ? `os ${host.os}, and the release needs ${hardware.os}` : null,
        host.arch !== hardware.arch ? `arch ${host.arch}, and the release needs ${hardware.arch}` : null,
        host.memory_bytes < hardware.minimum_memory_bytes ? `${host.memory_bytes} bytes of memory, and the release needs at least ${hardware.minimum_memory_bytes}` : null,
        hardware.accelerator !== null && host.accelerator !== hardware.accelerator ? `accelerator ${host.accelerator ?? 'none'}, and the release needs ${hardware.accelerator}` : null,
    ].filter((item) => item !== null);
    return gaps.length > 0 ? `the host has ${gaps.join('; ')}` : null;
}
export function releaseArchive(directory, manifest) {
    const object = manifest.objects.find((item) => item.role === 'publication');
    const path = objectPath(directory, object.sha256);
    if (!existsSync(path))
        return { problem: `publication/${object.name} is missing` };
    const archive = readFileSync(path, 'utf8');
    let frame;
    try {
        frame = JSON.parse(archive.split('\n', 1)[0]);
    }
    catch {
        return { problem: `publication/${object.name} does not open with a publication export frame` };
    }
    if (frame?.kind !== 'bundle' || typeof frame.bundle?.root_ref !== 'string' || typeof frame.bundle.bundle_ref !== 'string') {
        return { problem: `publication/${object.name} does not open with the bundle frame a publication export starts with` };
    }
    if (frame.bundle.root_ref !== manifest.agent_ref)
        return { problem: `publication/${object.name} is rooted at ${frame.bundle.root_ref.slice(0, 80)}, and the release agent is ${manifest.agent_ref}` };
    return { archive, bundle_ref: frame.bundle.bundle_ref };
}
export function checkReleasePackage(directory, host, expected_ref) {
    const read = readRelease(directory);
    if ('problem' in read)
        return { ref: expected_ref ?? '', manifest: null, problems: [{ problem: 'manifest-changed', detail: read.problem }] };
    const { manifest } = read;
    const ref = contentHash(manifest);
    const problems = [];
    if (read.ref !== ref)
        problems.push({ problem: 'manifest-changed', detail: `manifest.json records ref ${read.ref.slice(0, 80) || 'none'}, and its manifest hashes to ${ref}` });
    if (expected_ref !== undefined && expected_ref !== ref)
        problems.push({ problem: 'manifest-changed', detail: `the manifest hashes to ${ref}, and the release named is ${expected_ref}` });
    const intact = new Set();
    for (const object of manifest.objects) {
        const path = objectPath(directory, object.sha256);
        if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) {
            problems.push({ problem: 'object-missing', detail: `${releaseObjectKey(object)} ${object.sha256} is not in the package` });
            continue;
        }
        const actual = sha256File(path);
        if (actual !== object.sha256) {
            problems.push({ problem: 'object-changed', detail: `${releaseObjectKey(object)} ${object.sha256} now hashes to ${actual}` });
            continue;
        }
        intact.add(object.sha256);
    }
    const hardware = hardwareProblem(manifest.hardware, host);
    if (hardware)
        problems.push({ problem: 'hardware-mismatch', detail: hardware });
    if (intact.has(manifest.agent_ref)) {
        const pin = releaseAgentPinProblem(readFileSync(objectPath(directory, manifest.agent_ref), 'utf8'), manifest.model_ref);
        if (pin)
            problems.push({ problem: 'agent-unpinned', detail: pin });
    }
    const publication = manifest.objects.find((item) => item.role === 'publication');
    if (intact.has(publication.sha256)) {
        const archive = releaseArchive(directory, manifest);
        if ('problem' in archive)
            problems.push({ problem: 'publication-mismatch', detail: archive.problem });
    }
    return { ref, manifest, problems };
}
export function hostFrom(file) {
    const value = JSON.parse(readFileSync(file, 'utf8'));
    const parsed = LearningReleaseHardwareSchema.parse({ os: value['os'], arch: value['arch'], minimum_memory_bytes: value['memory_bytes'], accelerator: value['accelerator'] ?? null });
    return { os: parsed.os, arch: parsed.arch, memory_bytes: parsed.minimum_memory_bytes, accelerator: parsed.accelerator };
}
export function hostConfig(ref, manifest) {
    return {
        format: 'zero-ar-release-host/1',
        release_ref: ref,
        tenant: manifest.tenant,
        task: manifest.task,
        alias: releaseAlias(manifest.task),
        agent_ref: manifest.agent_ref,
        model_ref: manifest.model_ref,
        provider: {
            provider: 'openai-compatible',
            profile: 'generic-openai-compatible',
            endpoint: manifest.model_pool_entry.base_url,
            model: manifest.model_pool_entry.model,
            context_window_tokens: manifest.model_pool_entry.context_window_tokens,
        },
        hardware: manifest.hardware,
        weights: manifest.objects.filter((object) => object.role === 'weights' || object.role === 'adapter' || object.role === 'base').map((object) => ({ role: object.role, name: object.name, sha256: object.sha256 })),
    };
}
