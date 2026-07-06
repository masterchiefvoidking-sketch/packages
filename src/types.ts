/**
 * Supported package ecosystems.
 * npm is fully modeled; others are placeholders for future support.
 */
export type PackageEcosystem =
  | 'npm'
  | 'python'
  | 'rust'
  | 'docker'
  | 'github-release'
  | 'static-artifact';

/** Lifecycle status of a package within the ecosystem. */
export type PackageStatus =
  | 'planned'
  | 'active'
  | 'deprecated'
  | 'archived'
  | 'retired';

/** Classification of a dependency relationship. */
export type DependencyType = 'runtime' | 'dev' | 'peer' | 'optional';

/** Severity level for compatibility and validation issues. */
export type IssueSeverity = 'error' | 'warning' | 'info';

/** Result of comparing two semantic versions. */
export type VersionComparison = -1 | 0 | 1;

/** A versioned release of a package. */
export interface PackageVersion {
  version: string;
  releaseDate?: string;
  changelog?: string;
  isPrerelease: boolean;
  deprecated?: string;
}

/** A declared dependency on another package. */
export interface DependencyRecord {
  name: string;
  versionRange: string;
  type: DependencyType;
  optional?: boolean;
}

/** Parsed manifest content from a package definition file. */
export interface PackageManifest {
  name: string;
  version: string;
  ecosystem: PackageEcosystem;
  description?: string;
  license?: string;
  dependencies: DependencyRecord[];
  devDependencies?: DependencyRecord[];
  peerDependencies?: DependencyRecord[];
  raw?: Record<string, unknown>;
}

/** Canonical record of a package within the engineering ecosystem. */
export interface PackageRecord {
  id: string;
  name: string;
  ecosystem: PackageEcosystem;
  status: PackageStatus;
  description?: string;
  repositoryUrl?: string;
  license?: string;
  createdAt: string;
  updatedAt: string;
  versions: PackageVersion[];
  manifest?: PackageManifest;
}

/** Node in a dependency graph. */
export interface DependencyGraphNode {
  name: string;
  record: DependencyRecord;
}

/** Directed graph of package dependencies. */
export interface DependencyGraph {
  root: string;
  nodes: DependencyGraphNode[];
  edges: Array<{ from: string; to: string }>;
}

/** A single compatibility finding. */
export interface CompatibilityIssue {
  severity: IssueSeverity;
  message: string;
  dependency?: string;
}

/** Report evaluating dependency and version compatibility. */
export interface CompatibilityReport {
  packageName: string;
  version: string;
  compatible: boolean;
  issues: CompatibilityIssue[];
  checkedAt: string;
}

/** A single publish-readiness check result. */
export interface PublishReadinessCheck {
  name: string;
  passed: boolean;
  message?: string;
  required: boolean;
}

/** Report evaluating whether a package is ready to publish. */
export interface PublishReadinessReport {
  packageName: string;
  version: string;
  ready: boolean;
  checks: PublishReadinessCheck[];
  evaluatedAt: string;
}

/** Input for creating a package record. */
export interface CreatePackageRecordInput {
  name: string;
  ecosystem: PackageEcosystem;
  status?: PackageStatus;
  description?: string;
  repositoryUrl?: string;
  license?: string;
  manifest?: PackageManifest;
}

/** Input for creating a package version. */
export interface CreatePackageVersionInput {
  version: string;
  releaseDate?: string;
  changelog?: string;
  deprecated?: string;
}

/** Input for creating a dependency record. */
export interface CreateDependencyRecordInput {
  name: string;
  versionRange: string;
  type?: DependencyType;
  optional?: boolean;
}

/** Context supplied when evaluating publish readiness. */
export interface PublishReadinessContext {
  hasReadme?: boolean;
  hasBuildArtifacts?: boolean;
  testsPassing?: boolean;
  knownVulnerabilities?: number;
  compatibilityDocumented?: boolean;
  hasChangelog?: boolean;
}

/** A validation issue found during record or manifest validation. */
export interface ValidationIssue {
  field: string;
  message: string;
  severity: IssueSeverity;
}

/** Result of validating a package record or manifest. */
export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

/** Ecosystems with full modeling support. */
export const SUPPORTED_ECOSYSTEMS: readonly PackageEcosystem[] = ['npm'] as const;

/** Ecosystems reserved for future implementation. */
export const PLACEHOLDER_ECOSYSTEMS: readonly PackageEcosystem[] = [
  'python',
  'rust',
  'docker',
  'github-release',
  'static-artifact',
] as const;

/** All known package ecosystems. */
export const ALL_ECOSYSTEMS: readonly PackageEcosystem[] = [
  ...SUPPORTED_ECOSYSTEMS,
  ...PLACEHOLDER_ECOSYSTEMS,
] as const;

/** Valid package lifecycle statuses. */
export const PACKAGE_STATUSES: readonly PackageStatus[] = [
  'planned',
  'active',
  'deprecated',
  'archived',
  'retired',
] as const;
