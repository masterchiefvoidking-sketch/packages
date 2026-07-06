// Types
export type {
  CompatibilityIssue,
  CompatibilityReport,
  CreateDependencyRecordInput,
  CreatePackageRecordInput,
  CreatePackageVersionInput,
  DependencyGraph,
  DependencyGraphNode,
  DependencyRecord,
  DependencyType,
  IssueSeverity,
  PackageEcosystem,
  PackageManifest,
  PackageRecord,
  PackageStatus,
  PackageVersion,
  PublishReadinessCheck,
  PublishReadinessContext,
  PublishReadinessReport,
  ValidationIssue,
  ValidationResult,
  VersionComparison,
} from './types.js';

export {
  ALL_ECOSYSTEMS,
  PACKAGE_STATUSES,
  PLACEHOLDER_ECOSYSTEMS,
  SUPPORTED_ECOSYSTEMS,
} from './types.js';

// Package records
export {
  addVersionToRecord,
  createPackageRecord,
  updatePackageStatus,
} from './package-record.js';

// Manifests
export { parsePackageManifest, validatePackageManifest } from './manifest.js';

// Versions
export {
  compareVersions,
  createPackageVersion,
  getLatestVersion,
  sortVersions,
} from './version.js';

// Dependencies
export type { DependencyConflict } from './dependency.js';
export {
  buildDependencyGraph,
  createDependencyRecord,
  findDependencyConflicts,
  flattenDependencies,
} from './dependency.js';

// Compatibility
export type { CompatibilityContext } from './compatibility.js';
export { createCompatibilityReport } from './compatibility.js';

// Publish readiness
export { createPublishReadinessReport } from './readiness.js';

// Validation
export { validatePackageRecord } from './validate.js';
