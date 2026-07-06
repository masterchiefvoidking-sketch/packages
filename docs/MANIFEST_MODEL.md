# Manifest Model

## Overview

A `PackageManifest` is the parsed content of a package definition file. For npm, this is `package.json`.

## PackageManifest

```typescript
interface PackageManifest {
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
```

## npm Parsing

`parsePackageManifest(raw, 'npm')` maps npm `package.json` fields:

| npm field | Manifest field |
|---|---|
| `name` | `name` |
| `version` | `version` |
| `description` | `description` |
| `license` | `license` |
| `dependencies` | `dependencies` (type: runtime) |
| `devDependencies` | `devDependencies` (type: dev) |
| `peerDependencies` | `peerDependencies` (type: peer) |
| `optionalDependencies` | flags matching runtime deps as `optional: true` |

The original JSON is preserved in `raw` for callers that need fields not yet modeled.

## Validation

`validatePackageManifest` checks:

- Name is present and non-empty
- Version is present and non-empty
- Ecosystem is supported (warning for placeholders)
- All dependencies have names and version ranges

## Functions

- `parsePackageManifest(raw, ecosystem)` — parse raw manifest content
- `validatePackageManifest(manifest)` — validate parsed manifest

## Future Ecosystem Parsers

| Ecosystem | Source file | Status |
|---|---|---|
| Python | `pyproject.toml`, `setup.py` | Planned |
| Rust | `Cargo.toml` | Planned |
| Docker | `Dockerfile` labels | Planned |
| GitHub Release | Release metadata | Planned |
| Static artifact | Custom manifest | Planned |

## Design Notes

- Parsers are pure functions — no file I/O
- Callers read files and pass raw objects
- Unsupported ecosystems throw with a clear message
