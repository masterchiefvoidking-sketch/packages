# Package Model

## Overview

A `PackageRecord` is the canonical representation of a software package within the engineering ecosystem. It aggregates identity, lifecycle status, version history, and optional manifest data.

## PackageRecord

```typescript
interface PackageRecord {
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
```

## Package Statuses

| Status | Meaning |
|---|---|
| `planned` | Package is being designed, not yet published |
| `active` | Package is in active use and maintained |
| `deprecated` | Package should not be adopted for new work |
| `archived` | Package is frozen; no new versions expected |
| `retired` | Package is removed from the active ecosystem |

Status transitions are not enforced by this machine. Callers (e.g. `engineering`, `releases`) decide when to transition.

## Ecosystems

| Ecosystem | Support |
|---|---|
| `npm` | Full modeling |
| `python` | Placeholder |
| `rust` | Placeholder |
| `docker` | Placeholder |
| `github-release` | Placeholder |
| `static-artifact` | Placeholder |

## Functions

- `createPackageRecord(input)` — create a new record
- `addVersionToRecord(record, version)` — append a version
- `updatePackageStatus(record, status)` — change lifecycle status
- `validatePackageRecord(record)` — validate structural correctness

## Relationships

- A `PackageRecord` may embed a `PackageManifest`
- A `PackageRecord` holds zero or more `PackageVersion` entries
- `repositoryUrl` links to the `repositories` machine
- License and description may originate from manifest parsing

## Design Principles

1. Records are immutable-friendly — functions return new copies
2. IDs are generated, not supplied by callers
3. Timestamps are ISO 8601 strings
4. The machine never fetches external data
