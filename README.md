# packages

The canonical package management machine for the personal digital ecosystem.

`packages` understands software packages, versions, dependencies, manifests, artifacts, compatibility, and publish readiness. It models and evaluates packages — it does not build, test, deploy, or publish them.

## What packages is

A TypeScript library that provides:

- **PackageRecord** — canonical representation of a package in the ecosystem
- **PackageManifest** — parsed manifest content (npm `package.json` today)
- **PackageVersion** — versioned release metadata with semver support
- **DependencyRecord** — declared dependency relationships
- **DependencyGraph** — directed graph of package dependencies
- **CompatibilityReport** — evaluation of version and dependency compatibility
- **PublishReadinessReport** — assessment of whether a package is ready to publish

Future engineering tools (deployment, releases, package-compiler, workbench, engineering) consume these models.

## What packages is not

| packages is NOT | That belongs to |
|---|---|
| npm / pnpm / pip / cargo | Native package managers and registries |
| Build system | `build` repository |
| Test runner | `testing` repository |
| Deployment system | `deployment` repository |
| Release system | `releases` repository |
| Artifact host | Docker Hub, GitHub Releases, npm registry |
| Repository owner | `repositories` repository |

`packages` models metadata. Other machines perform actions.

## Relationship to other repositories

**Consumes context from:**

- `identity` — package ownership and provenance
- `contracts` — interface contracts between packages
- `repositories` — source repository metadata
- `build` — build artifact presence
- `testing` — test pass/fail status
- `documentation` — README and changelog presence
- `qualification` — quality gate results

**Produces:**

- `PackageRecord`, `PackageManifest`, `PackageVersion`
- `DependencyRecord`, `DependencyGraph`
- `CompatibilityReport`, `PublishReadinessReport`

## Example usage

```typescript
import {
  createPackageRecord,
  parsePackageManifest,
  validatePackageManifest,
  createPackageVersion,
  compareVersions,
  buildDependencyGraph,
  findDependencyConflicts,
  createCompatibilityReport,
  createPublishReadinessReport,
  validatePackageRecord,
} from '@engineering/packages';

// Parse an npm manifest
const manifest = parsePackageManifest({
  name: '@engineering/example',
  version: '1.0.0',
  license: 'MIT',
  dependencies: { lodash: '^4.17.0' },
});

// Validate the manifest
const manifestResult = validatePackageManifest(manifest);
console.log(manifestResult.valid); // true

// Create a package record
const record = createPackageRecord({
  name: '@engineering/example',
  ecosystem: 'npm',
  status: 'active',
  manifest,
});

// Compare versions
compareVersions('1.0.0', '2.0.0'); // -1

// Build a dependency graph
const graph = buildDependencyGraph(manifest.name, manifest.dependencies);

// Check compatibility
const compat = createCompatibilityReport(manifest, {
  resolvedVersions: { lodash: '4.17.21' },
});

// Evaluate publish readiness (does not publish anything)
const readiness = createPublishReadinessReport(manifest, {
  hasReadme: true,
  hasBuildArtifacts: true,
  testsPassing: true,
  knownVulnerabilities: 0,
  hasChangelog: true,
});

console.log(readiness.ready); // true

// Validate the full record
const recordResult = validatePackageRecord(record);
console.log(recordResult.valid); // true
```

## Package ecosystems

| Ecosystem | Status |
|---|---|
| npm | Fully modeled |
| Python (PyPI) | Placeholder |
| Rust (crates.io) | Placeholder |
| Docker | Placeholder |
| GitHub Release | Placeholder |
| Static artifact | Placeholder |

## Package statuses

- `planned` — package is being designed
- `active` — package is in use
- `deprecated` — package should not be adopted
- `archived` — package is frozen, no new versions
- `retired` — package is removed from active ecosystem

## Current limitations

- Only npm manifests are parsed; other ecosystems throw on parse
- Version range satisfaction is simplified (caret, tilde, exact, gte)
- Dependency graphs are flat (one level from root); no transitive resolution
- Publish readiness checks require external context (build, testing results)
- No network access or registry integration
- No vulnerability database lookups

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## Documentation

- [Package Model](docs/PACKAGE_MODEL.md)
- [Version Model](docs/VERSION_MODEL.md)
- [Dependency Model](docs/DEPENDENCY_MODEL.md)
- [Manifest Model](docs/MANIFEST_MODEL.md)
- [Compatibility](docs/COMPATIBILITY.md)
- [Publish Readiness](docs/PUBLISH_READINESS.md)
- [Non-Goals](docs/NON_GOALS.md)
- [Decisions](docs/DECISIONS.md)
