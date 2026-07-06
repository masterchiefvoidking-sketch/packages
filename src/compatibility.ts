import { findDependencyConflicts } from './dependency.js';
import { compareVersions } from './version.js';
import type {
  CompatibilityIssue,
  CompatibilityReport,
  DependencyRecord,
  PackageManifest,
} from './types.js';

export interface CompatibilityContext {
  /** Minimum Node.js version required, if known. */
  nodeVersion?: string;
  /** Installed versions of dependencies for resolution checks. */
  resolvedVersions?: Record<string, string>;
  /** Engine requirements from the manifest (e.g. { node: ">=18" }). */
  engines?: Record<string, string>;
}

function satisfiesRange(version: string, range: string): boolean {
  if (range === '*' || range === 'latest') return true;

  const caretMatch = /^\^(\d+)\.(\d+)\.(\d+)/.exec(range);
  if (caretMatch) {
    const min = `${caretMatch[1]}.${caretMatch[2]}.${caretMatch[3]}`;
    const maxMajor = Number(caretMatch[1]) + 1;
    const max = `${maxMajor}.0.0`;
    return compareVersions(version, min) >= 0 && compareVersions(version, max) < 0;
  }

  const tildeMatch = /^~(\d+)\.(\d+)\.(\d+)/.exec(range);
  if (tildeMatch) {
    const min = `${tildeMatch[1]}.${tildeMatch[2]}.${tildeMatch[3]}`;
    const maxMinor = Number(tildeMatch[2]) + 1;
    const max = `${tildeMatch[1]}.${maxMinor}.0`;
    return compareVersions(version, min) >= 0 && compareVersions(version, max) < 0;
  }

  const exactMatch = /^(\d+\.\d+\.\d+)$/.exec(range);
  if (exactMatch) {
    return compareVersions(version, range) === 0;
  }

  const gteMatch = /^>=\s*(\d+\.\d+\.\d+)/.exec(range);
  if (gteMatch) {
    return compareVersions(version, gteMatch[1]!) >= 0;
  }

  return true;
}

/**
 * Create a compatibility report for a package manifest.
 */
export function createCompatibilityReport(
  manifest: PackageManifest,
  context: CompatibilityContext = {},
): CompatibilityReport {
  const issues: CompatibilityIssue[] = [];
  const allDeps: DependencyRecord[] = [
    ...manifest.dependencies,
    ...(manifest.devDependencies ?? []),
    ...(manifest.peerDependencies ?? []),
  ];

  const conflicts = findDependencyConflicts(allDeps);
  for (const conflict of conflicts) {
    issues.push({
      severity: 'error',
      message: conflict.message,
      dependency: conflict.dependencyName,
    });
  }

  if (context.resolvedVersions) {
    for (const dep of allDeps) {
      const resolved = context.resolvedVersions[dep.name];
      if (resolved && !satisfiesRange(resolved, dep.versionRange)) {
        issues.push({
          severity: 'error',
          message: `Resolved version ${resolved} does not satisfy range ${dep.versionRange}`,
          dependency: dep.name,
        });
      }
    }
  }

  if (context.nodeVersion && context.engines?.node) {
    const nodeReq = context.engines.node;
    if (!satisfiesRange(context.nodeVersion, nodeReq.replace('>=', '>='))) {
      issues.push({
        severity: 'warning',
        message: `Node.js ${context.nodeVersion} may not satisfy engine requirement ${nodeReq}`,
      });
    }
  }

  if (!manifest.license) {
    issues.push({
      severity: 'warning',
      message: 'No license declared; compatibility with downstream consumers is unclear',
    });
  }

  const hasErrors = issues.some((i) => i.severity === 'error');

  return {
    packageName: manifest.name,
    version: manifest.version,
    compatible: !hasErrors,
    issues,
    checkedAt: new Date().toISOString(),
  };
}
