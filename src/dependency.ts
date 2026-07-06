import type {
  CreateDependencyRecordInput,
  DependencyGraph,
  DependencyRecord,
  DependencyType,
} from './types.js';

/**
 * Create a dependency record.
 */
export function createDependencyRecord(
  input: CreateDependencyRecordInput,
): DependencyRecord {
  if (!input.name || input.name.trim().length === 0) {
    throw new Error('Dependency name is required');
  }
  if (!input.versionRange || input.versionRange.trim().length === 0) {
    throw new Error('Dependency version range is required');
  }

  return {
    name: input.name.trim(),
    versionRange: input.versionRange.trim(),
    type: input.type ?? 'runtime',
    optional: input.optional ?? false,
  };
}

/**
 * Build a dependency graph from a root package and its declared dependencies.
 */
export function buildDependencyGraph(
  rootName: string,
  dependencies: DependencyRecord[],
): DependencyGraph {
  const nodes: DependencyGraph['nodes'] = [];
  const edges: DependencyGraph['edges'] = [];
  const seen = new Set<string>();

  for (const dep of dependencies) {
    if (!seen.has(dep.name)) {
      seen.add(dep.name);
      nodes.push({ name: dep.name, record: dep });
    }
    edges.push({ from: rootName, to: dep.name });
  }

  return { root: rootName, nodes, edges };
}

export interface DependencyConflict {
  dependencyName: string;
  ranges: Array<{ versionRange: string; type: DependencyType }>;
  message: string;
}

/**
 * Find dependency conflicts where the same package is declared with different version ranges.
 */
export function findDependencyConflicts(
  dependencies: DependencyRecord[],
): DependencyConflict[] {
  const grouped = new Map<string, Array<{ versionRange: string; type: DependencyType }>>();

  for (const dep of dependencies) {
    const existing = grouped.get(dep.name) ?? [];
    existing.push({ versionRange: dep.versionRange, type: dep.type });
    grouped.set(dep.name, existing);
  }

  const conflicts: DependencyConflict[] = [];

  for (const [name, ranges] of grouped) {
    const uniqueRanges = new Set(ranges.map((r) => r.versionRange));
    if (uniqueRanges.size > 1) {
      conflicts.push({
        dependencyName: name,
        ranges,
        message: `Conflicting version ranges for ${name}: ${[...uniqueRanges].join(', ')}`,
      });
    }
  }

  return conflicts;
}

/**
 * Merge runtime, dev, and peer dependencies into a flat list.
 */
export function flattenDependencies(manifest: {
  dependencies?: DependencyRecord[];
  devDependencies?: DependencyRecord[];
  peerDependencies?: DependencyRecord[];
}): DependencyRecord[] {
  return [
    ...(manifest.dependencies ?? []),
    ...(manifest.devDependencies ?? []),
    ...(manifest.peerDependencies ?? []),
  ];
}
