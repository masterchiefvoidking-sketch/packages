# Compatibility

## Overview

`CompatibilityReport` evaluates whether a package's declared dependencies and metadata are internally consistent and compatible with a given environment.

## CompatibilityReport

```typescript
interface CompatibilityReport {
  packageName: string;
  version: string;
  compatible: boolean;
  issues: CompatibilityIssue[];
  checkedAt: string;
}
```

## Checks Performed

1. **Dependency conflicts** — same package declared with different version ranges
2. **Resolved version satisfaction** — installed versions satisfy declared ranges (when `resolvedVersions` provided)
3. **Engine compatibility** — Node.js version satisfies engine requirements (when context provided)
4. **License presence** — warns when no license is declared

## Issue Severities

| Severity | Effect on `compatible` |
|---|---|
| `error` | Sets `compatible` to false |
| `warning` | Does not block compatibility |
| `info` | Informational only |

## Context

```typescript
interface CompatibilityContext {
  nodeVersion?: string;
  resolvedVersions?: Record<string, string>;
  engines?: Record<string, string>;
}
```

External machines supply context:

- `build` provides engine requirements
- `testing` provides resolved test dependency versions
- `repositories` provides environment metadata

## Version Range Satisfaction

Simplified range matching supports:

| Range | Example | Matches |
|---|---|---|
| Caret | `^1.2.3` | `>=1.2.3 <2.0.0` |
| Tilde | `~1.2.3` | `>=1.2.3 <1.3.0` |
| Exact | `1.2.3` | `1.2.3` only |
| GTE | `>=1.2.3` | `1.2.3` and above |
| Wildcard | `*` | anything |

## Limitations

- No registry lookups for latest compatible versions
- Hyphen ranges, OR expressions, and complex semver not supported
- No platform-specific compatibility (OS, architecture)
- Peer dependency satisfaction is not enforced

## Function

- `createCompatibilityReport(manifest, context?)` — evaluate compatibility
