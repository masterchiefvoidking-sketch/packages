# Publish Readiness

## Overview

`PublishReadinessReport` evaluates whether a package meets the criteria for publishing. This machine assesses readiness — it never publishes anything.

## PublishReadinessReport

```typescript
interface PublishReadinessReport {
  packageName: string;
  version: string;
  ready: boolean;
  checks: PublishReadinessCheck[];
  evaluatedAt: string;
}
```

## Checks

| Check | Required | Source |
|---|---|---|
| Name present | Yes | Manifest |
| Version present | Yes | Manifest |
| License declared | Yes | Manifest |
| README present | Yes | `documentation` machine |
| Build artifacts present | Yes | `build` machine |
| Tests passing | Yes | `testing` machine |
| Known vulnerabilities recorded | No | `qualification` machine |
| Compatibility documented | No | `documentation` machine |
| Changelog present | No | `documentation` machine |

Required checks must all pass for `ready` to be `true`. Optional checks are reported but do not block readiness.

## Context

```typescript
interface PublishReadinessContext {
  hasReadme?: boolean;
  hasBuildArtifacts?: boolean;
  testsPassing?: boolean;
  knownVulnerabilities?: number;
  compatibilityDocumented?: boolean;
  hasChangelog?: boolean;
}
```

Callers gather context from other engineering machines and pass it in. `packages` does not fetch this data itself.

## Example

```typescript
const report = createPublishReadinessReport(manifest, {
  hasReadme: true,
  hasBuildArtifacts: true,
  testsPassing: true,
  knownVulnerabilities: 0,
  compatibilityDocumented: true,
  hasChangelog: true,
});

if (!report.ready) {
  const failures = report.checks.filter(c => !c.passed);
  console.log('Not ready:', failures.map(c => c.message));
}
```

## What This Does Not Do

- Publish to npm, PyPI, or any registry
- Upload artifacts to GitHub Releases
- Trigger CI/CD pipelines
- Modify package metadata
- Bump versions

Publishing is the responsibility of `releases` and `deployment` machines, which consume this report as input.

## Function

- `createPublishReadinessReport(manifest, context?)` — evaluate readiness
