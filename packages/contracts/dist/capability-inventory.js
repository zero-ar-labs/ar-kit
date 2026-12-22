import { compileProfileCapabilityManifest, profileCapabilitySummary } from "./capability-profile.js";
import { refuse } from "./diagnostics.js";
import { CAPABILITY_MECHANISMS, PROFILE_CAPABILITIES } from "./vocab.js";
export const CAPABILITY_MECHANISM_MAP = {
    'hosted-postgresql-service': ['canonical-log-store', 'postgres-tenancy'],
    'local-lite': ['run-transfer'],
    'transformation-volume-reference-pack': ['transformation-validators'],
    'provider-openai': ['model-adapter-openai'],
    'provider-anthropic': ['model-adapter-anthropic'],
    'provider-openrouter': ['model-adapter-openrouter'],
    'provider-together': ['model-adapter-together'],
    'provider-fireworks': ['model-adapter-fireworks'],
    'aggregator-composio-observation': ['aggregator-composio'],
    'aggregator-merge-observation': ['aggregator-merge'],
    'restricted-effect-plane-attachment': ['effect-plane'],
    'environment-process': ['process-environment'],
    'environment-oci': ['oci-environment'],
    'environment-ssh': ['environment-ssh'],
    'environment-firecracker': ['environment-firecracker'],
    'environment-openai-agents': ['environment-openai-agents'],
    'environment-apptainer': ['environment-apptainer'],
    'full-cell-docker-linux': ['full-cell-supervisor'],
    'canonical-log': ['canonical-log-store', 'run-engine'],
    'quality-plane': ['run-engine'],
    artifacts: ['artifact-port'],
    suspension: ['run-engine'],
    'honest-completion': ['run-engine'],
    'published-skills': ['publication-registry'],
    'runtime-local-tools': ['run-engine'],
    'author-defined-tools': ['published-tool-host'],
    'progressive-tool-disclosure': ['run-engine'],
    'effect-proposal-tools': ['effect-plane'],
    'unattended-aggregator-mutations': ['unattended-aggregator-dispatch'],
    'dynamic-authority': ['unregistered-target-authority'],
    'production-effect-dispatch': ['production-effect-dispatcher'],
    'host-target-effect-dispatch': ['effect-plane', 'effect-authority-service'],
    'research-reference-pack': ['research-validators'],
    'video-reference-pack': ['video-pack'],
    'native-packaged-self-hosting': ['native-package'],
    'classification-airlocks': ['classification-airlock'],
    'regulated-workloads': ['regulated-composition'],
    'cross-run-memory': ['cross-run-memory'],
    'authored-orchestration': ['run-engine'],
    'mcp-work-entrypoints': ['mcp-listener'],
    'mcp-imported-tools': ['mcp-client'],
    'source-local-read-only': ['source-service'],
    'document-pdf-extraction': ['source-service', 'process-tool-host'],
    'fair-cell-scheduling': ['fair-dispatch-scheduler'],
    'sequential-sampled-validation': ['sampled-validator'],
    'context-feature-cache': ['context-feature-cache'],
    'content-defined-chunking': ['content-defined-chunker'],
    'attention-admission': ['attention-admission'],
    'gateway-signed-webhook': ['gateway-host'],
    'gateway-interactive-messaging': ['gateway-host'],
    'workspace-binding-profiles': ['workspace-instance-attachment'],
    'automatic-run-recovery': ['run-engine', 'durable-wake-scheduler'],
    'open-goal-execution': ['run-engine'],
    'operator-pause-and-budget': ['run-engine'],
    'run-fork': ['run-engine'],
    'model-image-input': ['run-engine'],
    'workspace-exec': ['workspace-exec'],
    'browser-workspace': ['workspace-exec', 'browser-workspace'],
    'hierarchical-context': ['run-engine', 'runtime-artifact-store'],
    'reversible-http-effect-dispatch': ['effect-plane', 'http-effect-target'],
    'web-search': ['web-tools'],
    'several-cells-one-database': ['postgres-tenancy', 'cell-run-ownership'],
    'sandbox-portable-component': ['sandbox-portable-component-tier'],
    'sandbox-isolated-production': ['sandbox-isolated-production-tier'],
};
const RELEASE_EVIDENCE_CAPABILITIES = [
    'automatic-run-recovery',
    'hierarchical-context',
    'model-image-input',
    'open-goal-execution',
    'operator-pause-and-budget',
    'run-fork',
];
export const RELEASE_EVIDENCE_CONDITIONS = {
    'full-cell': RELEASE_EVIDENCE_CAPABILITIES,
    'small-production': RELEASE_EVIDENCE_CAPABILITIES,
};
export const FULL_CELL_RELEASE_PROFILE = 'full-cell';
export function capabilityInventory(constructed) {
    const built = new Set(constructed);
    return {
        mechanisms: CAPABILITY_MECHANISMS.filter((mechanism) => built.has(mechanism)),
        implemented: PROFILE_CAPABILITIES.filter((capability) => CAPABILITY_MECHANISM_MAP[capability].every((mechanism) => built.has(mechanism))),
    };
}
export function capabilityProvided(manifest, entry, inventory) {
    if (entry.state === 'supported')
        return true;
    if (entry.state === 'excluded')
        return false;
    return inventory.implemented.includes(entry.capability) && !(RELEASE_EVIDENCE_CONDITIONS[manifest.profile] ?? []).includes(entry.capability);
}
export function compileCapabilityInventory(manifest, constructed, composition, options = {}) {
    const checked = compileProfileCapabilityManifest(manifest);
    const inventory = capabilityInventory(constructed);
    const built = new Set(inventory.mechanisms);
    const unbacked = checked.capabilities
        .filter((entry) => entry.state === 'supported' && !inventory.implemented.includes(entry.capability))
        .map((entry) => `${entry.capability} (needs ${CAPABILITY_MECHANISM_MAP[entry.capability].filter((mechanism) => !built.has(mechanism)).join(', ')})`);
    if (unbacked.length > 0) {
        refuse({
            code: 'capability-profile.unimplemented',
            message: `the ${checked.manifest_id} manifest marks ${unbacked.join('; ')} as supported, but ${composition} did not construct what ${unbacked.length === 1 ? 'it rests' : 'they rest'} on, so it would claim what it cannot do. ` +
                'Wire each named mechanism into this composition, or mark the capability conditional or excluded at the boundary that refuses it.',
            clause: 'X-6',
        });
    }
    refuseExcludedConstruction(checked, inventory.mechanisms, composition);
    const unmet = [...new Set(options.required ?? [])]
        .map((capability) => checked.capabilities.find((entry) => entry.capability === capability))
        .filter((entry) => entry !== undefined && !capabilityProvided(checked, entry, inventory));
    const firstUnmet = unmet[0];
    if (firstUnmet) {
        const why = (entry) => entry.state === 'excluded'
            ? 'excluded'
            : (RELEASE_EVIDENCE_CONDITIONS[checked.profile] ?? []).includes(entry.capability)
                ? 'conditional on release evidence the candidate has not recorded'
                : `conditional, and this composition did not build ${CAPABILITY_MECHANISM_MAP[entry.capability].filter((mechanism) => !built.has(mechanism)).join(', ')}`;
        refuse({
            code: firstUnmet.diagnostic_code ?? 'profile.capability.excluded',
            message: `the deployment requires ${unmet.map((entry) => `${entry.capability}, which the ${checked.manifest_id} manifest holds ${why(entry)}`).join('; ')}, so ${composition} stops at profile-compilation rather than start without it. ${firstUnmet.summary} ` +
                'Meet the condition the summary names, or remove the capability from the required list.',
            clause: 'X-6',
        });
    }
    const compiled = compileProfileCapabilityManifest(checked, { implemented_capabilities: inventory.implemented });
    return { manifest: compiled, summary: profileCapabilitySummary(compiled), inventory };
}
export function refuseExcludedConstruction(manifest, mechanisms, composition) {
    const inventory = capabilityInventory(mechanisms);
    const builtExcluded = manifest.capabilities.filter((entry) => entry.state === 'excluded' && entry.refusal_point === 'profile-compilation' && inventory.implemented.includes(entry.capability));
    const firstExcluded = builtExcluded[0];
    if (firstExcluded) {
        refuse({
            code: firstExcluded.diagnostic_code ?? 'profile.capability.excluded',
            message: `${composition} constructs ${builtExcluded.map((entry) => `${entry.capability} (${CAPABILITY_MECHANISM_MAP[entry.capability].join(', ')})`).join('; ')}, which the ${manifest.manifest_id} manifest excludes at profile-compilation. ${firstExcluded.summary} ` +
                'Remove the configuration that builds it, or run a profile whose manifest admits it.',
            clause: 'X-6',
        });
    }
}
export function parseRequiredCapabilities(value, source) {
    const names = (value ?? '').split(',').map((name) => name.trim()).filter(Boolean);
    const unknown = names.filter((name) => !PROFILE_CAPABILITIES.includes(name));
    if (unknown.length > 0) {
        refuse({
            code: 'capability-profile.unknown',
            message: `${source} names ${unknown.map((name) => name.slice(0, 80)).join(', ')}, which ${unknown.length === 1 ? 'is not a profile capability' : 'are not profile capabilities'}. Name capabilities from the capability manifest, such as workspace-exec or provider-openai, or leave it empty.`,
            clause: 'X-6',
        });
    }
    return names;
}
