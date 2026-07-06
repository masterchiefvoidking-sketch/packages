import { createDependencyRecord } from './dependency.js';
import type {
  DependencyRecord,
  PackageEcosystem,
  PackageManifest,
  ValidationIssue,
  ValidationResult,
} from './types.js';
import { SUPPORTED_ECOSYSTEMS } from './types.js';

interface NpmPackageJson {
  name?: string;
  version?: string;
  description?: string;
  license?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  [key: string]: unknown;
}

function parseNpmDependencies(
  deps: Record<string, string> | undefined,
  type: DependencyRecord['type'],
): DependencyRecord[] {
  if (!deps) return [];
  return Object.entries(deps).map(([name, versionRange]) =>
    createDependencyRecord({ name, versionRange, type }),
  );
}

function parseNpmManifest(raw: NpmPackageJson): PackageManifest {
  const optionalNames = new Set(Object.keys(raw.optionalDependencies ?? {}));

  const runtimeDeps = parseNpmDependencies(raw.dependencies, 'runtime').map((dep) => ({
    ...dep,
    optional: optionalNames.has(dep.name),
  }));

  return {
    name: raw.name ?? '',
    version: raw.version ?? '',
    ecosystem: 'npm',
    description: raw.description,
    license: typeof raw.license === 'string' ? raw.license : undefined,
    dependencies: runtimeDeps,
    devDependencies: parseNpmDependencies(raw.devDependencies, 'dev'),
    peerDependencies: parseNpmDependencies(raw.peerDependencies, 'peer'),
    raw: raw as Record<string, unknown>,
  };
}

/**
 * Parse a package manifest from raw content for a given ecosystem.
 */
export function parsePackageManifest(
  raw: Record<string, unknown>,
  ecosystem: PackageEcosystem = 'npm',
): PackageManifest {
  if (!SUPPORTED_ECOSYSTEMS.includes(ecosystem)) {
    throw new Error(
      `Ecosystem "${ecosystem}" is not yet supported. Supported: ${SUPPORTED_ECOSYSTEMS.join(', ')}`,
    );
  }

  if (ecosystem === 'npm') {
    return parseNpmManifest(raw as NpmPackageJson);
  }

  throw new Error(`No parser implemented for ecosystem: ${ecosystem}`);
}

/**
 * Validate a parsed package manifest.
 */
export function validatePackageManifest(manifest: PackageManifest): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!manifest.name || manifest.name.trim().length === 0) {
    issues.push({
      field: 'name',
      message: 'Package name is required',
      severity: 'error',
    });
  }

  if (!manifest.version || manifest.version.trim().length === 0) {
    issues.push({
      field: 'version',
      message: 'Package version is required',
      severity: 'error',
    });
  }

  if (!SUPPORTED_ECOSYSTEMS.includes(manifest.ecosystem)) {
    issues.push({
      field: 'ecosystem',
      message: `Ecosystem "${manifest.ecosystem}" is not yet supported`,
      severity: 'warning',
    });
  }

  const allDeps = [
    ...manifest.dependencies,
    ...(manifest.devDependencies ?? []),
    ...(manifest.peerDependencies ?? []),
  ];

  for (const dep of allDeps) {
    if (!dep.name || dep.name.trim().length === 0) {
      issues.push({
        field: 'dependencies',
        message: 'Dependency with empty name found',
        severity: 'error',
      });
    }
    if (!dep.versionRange || dep.versionRange.trim().length === 0) {
      issues.push({
        field: 'dependencies',
        message: `Dependency "${dep.name}" has no version range`,
        severity: 'error',
      });
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');

  return {
    valid: !hasErrors,
    issues,
  };
}
