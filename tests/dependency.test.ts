import { describe, expect, it } from 'vitest';
import {
  buildDependencyGraph,
  createDependencyRecord,
  findDependencyConflicts,
  flattenDependencies,
  parsePackageManifest,
} from '../src/index.js';

describe('createDependencyRecord', () => {
  it('creates a runtime dependency by default', () => {
    const dep = createDependencyRecord({
      name: 'lodash',
      versionRange: '^4.17.0',
    });

    expect(dep.name).toBe('lodash');
    expect(dep.versionRange).toBe('^4.17.0');
    expect(dep.type).toBe('runtime');
    expect(dep.optional).toBe(false);
  });

  it('accepts type and optional flag', () => {
    const dep = createDependencyRecord({
      name: 'fsevents',
      versionRange: '^2.0.0',
      type: 'optional',
      optional: true,
    });

    expect(dep.type).toBe('optional');
    expect(dep.optional).toBe(true);
  });

  it('throws on missing name', () => {
    expect(() =>
      createDependencyRecord({ name: '', versionRange: '^1.0.0' }),
    ).toThrow('Dependency name is required');
  });

  it('throws on missing version range', () => {
    expect(() =>
      createDependencyRecord({ name: 'pkg', versionRange: '' }),
    ).toThrow('Dependency version range is required');
  });
});

describe('buildDependencyGraph', () => {
  it('builds a graph from dependencies', () => {
    const deps = [
      createDependencyRecord({ name: 'a', versionRange: '^1.0.0' }),
      createDependencyRecord({ name: 'b', versionRange: '^2.0.0' }),
    ];

    const graph = buildDependencyGraph('root-pkg', deps);

    expect(graph.root).toBe('root-pkg');
    expect(graph.nodes).toHaveLength(2);
    expect(graph.edges).toHaveLength(2);
    expect(graph.edges[0]).toEqual({ from: 'root-pkg', to: 'a' });
  });

  it('deduplicates nodes with same name', () => {
    const deps = [
      createDependencyRecord({ name: 'a', versionRange: '^1.0.0', type: 'runtime' }),
      createDependencyRecord({ name: 'a', versionRange: '^1.0.0', type: 'dev' }),
    ];

    const graph = buildDependencyGraph('root', deps);
    expect(graph.nodes).toHaveLength(1);
    expect(graph.edges).toHaveLength(2);
  });
});

describe('findDependencyConflicts', () => {
  it('detects conflicting version ranges', () => {
    const deps = [
      createDependencyRecord({ name: 'lodash', versionRange: '^4.0.0' }),
      createDependencyRecord({ name: 'lodash', versionRange: '^3.0.0' }),
    ];

    const conflicts = findDependencyConflicts(deps);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]!.dependencyName).toBe('lodash');
  });

  it('returns empty when no conflicts', () => {
    const deps = [
      createDependencyRecord({ name: 'a', versionRange: '^1.0.0' }),
      createDependencyRecord({ name: 'b', versionRange: '^2.0.0' }),
    ];

    expect(findDependencyConflicts(deps)).toHaveLength(0);
  });
});

describe('flattenDependencies', () => {
  it('merges all dependency types', () => {
    const manifest = parsePackageManifest({
      name: 'test',
      version: '1.0.0',
      dependencies: { a: '^1.0.0' },
      devDependencies: { b: '^2.0.0' },
      peerDependencies: { c: '>=3.0.0' },
    });

    const flat = flattenDependencies(manifest);
    expect(flat).toHaveLength(3);
    expect(flat.map((d) => d.name).sort()).toEqual(['a', 'b', 'c']);
  });
});
