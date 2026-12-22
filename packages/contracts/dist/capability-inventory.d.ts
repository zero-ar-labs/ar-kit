import type { ProfileCapabilityEntry, ProfileCapabilityManifest, ProfileCapabilitySummary } from './capability-profile.js';
import type { CapabilityMechanism, Profile, ProfileCapability } from './vocab.js';
export declare const CAPABILITY_MECHANISM_MAP: Readonly<Record<ProfileCapability, readonly CapabilityMechanism[]>>;
export declare const RELEASE_EVIDENCE_CONDITIONS: Readonly<Partial<Record<Profile, readonly ProfileCapability[]>>>;
export declare const FULL_CELL_RELEASE_PROFILE = "full-cell";
export interface CapabilityInventory {
    mechanisms: CapabilityMechanism[];
    implemented: ProfileCapability[];
}
export interface CompiledCapabilityProfile {
    manifest: ProfileCapabilityManifest;
    summary: ProfileCapabilitySummary;
    inventory: CapabilityInventory;
}
export declare function capabilityInventory(constructed: Iterable<CapabilityMechanism>): CapabilityInventory;
export interface CapabilityInventoryOptions {
    required?: readonly ProfileCapability[];
}
export declare function capabilityProvided(manifest: ProfileCapabilityManifest, entry: ProfileCapabilityEntry, inventory: CapabilityInventory): boolean;
export declare function compileCapabilityInventory(manifest: ProfileCapabilityManifest, constructed: Iterable<CapabilityMechanism>, composition: string, options?: CapabilityInventoryOptions): CompiledCapabilityProfile;
export declare function refuseExcludedConstruction(manifest: ProfileCapabilityManifest, mechanisms: Iterable<CapabilityMechanism>, composition: string): void;
export declare function parseRequiredCapabilities(value: string | undefined, source: string): ProfileCapability[];
