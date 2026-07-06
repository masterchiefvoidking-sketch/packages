# Version Model

## Overview

`PackageVersion` represents a single released (or planned) version of a package. Version comparison follows semantic versioning rules.

## PackageVersion

```typescript
interface PackageVersion {
  version: string;
  releaseDate?: string;
  changelog?: string;
  isPrerelease: boolean;
  deprecated?: string;
}
```

## Semantic Versioning

Versions are parsed using the pattern `MAJOR.MINOR.PATCH[-prerelease][+build]`.

Examples:

| Version | Prerelease |
|---|---|
| `1.0.0` | No |
| `2.1.3` | No |
| `1.0.0-beta.1` | Yes |
| `3.0.0-rc.2` | Yes |
| `1.0.0-alpha` | Yes |

## Comparison Rules

1. Compare major, then minor, then patch numerically
2. A release version is always greater than its prerelease (e.g. `1.0.0` > `1.0.0-beta`)
3. Prerelease segments are compared lexicographically
4. Non-semver strings fall back to lexicographic comparison

## Functions

- `createPackageVersion(input)` — create a version record
- `compareVersions(a, b)` — return -1, 0, or 1
- `sortVersions(versions)` — sort ascending
- `getLatestVersion(versions)` — return highest version

## Deprecation

The `deprecated` field holds a deprecation message for a specific version. This mirrors npm's `deprecated` field on individual package versions.

## Limitations

- Build metadata (`+build`) is parsed but not used in comparison
- Complex semver ranges (hyphen ranges, OR expressions) are not evaluated here — that belongs to dependency resolution
- Calendar versioning (CalVer) is not specially handled
