# Dependency Model

## Overview

Dependencies describe relationships between packages. `packages` models declared dependencies from manifests — it does not resolve or install them.

## DependencyRecord

```typescript
interface DependencyRecord {
  name: string;
  versionRange: string;
  type: DependencyType;
  optional?: boolean;
}
```

## Dependency Types

| Type | Meaning |
|---|---|
| `runtime` | Required at runtime (npm `dependencies`) |
| `dev` | Required only during development (npm `devDependencies`) |
| `peer` | Expected to be provided by the consumer (npm `peerDependencies`) |
| `optional` | May be absent without failure (npm `optionalDependencies`) |

## DependencyGraph

```typescript
interface DependencyGraph {
  root: string;
  nodes: DependencyGraphNode[];
  edges: Array<{ from: string; to: string }>;
}
```

The graph is a flat, one-level projection from a root package to its direct dependencies. Transitive resolution is out of scope.

## Conflict Detection

`findDependencyConflicts` identifies when the same package name appears with different version ranges across dependency types. For example:

```
dependencies:     { lodash: "^4.0.0" }
devDependencies:  { lodash: "^3.0.0" }
→ Conflict detected
```

## Functions

- `createDependencyRecord(input)` — create a single dependency
- `buildDependencyGraph(root, deps)` — build a directed graph
- `findDependencyConflicts(deps)` — detect range conflicts
- `flattenDependencies(manifest)` — merge all dependency types

## Future Work

- Transitive dependency resolution
- Lockfile parsing (package-lock.json, pnpm-lock.yaml)
- Workspace/monorepo dependency modeling
- Python requirements.txt and pyproject.toml parsing
- Cargo.toml dependency parsing

## Non-Goals

- Installing dependencies
- Resolving version ranges against a registry
- Hoisting or deduplication algorithms
