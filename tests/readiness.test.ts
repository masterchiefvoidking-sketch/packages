import { describe, expect, it } from 'vitest';
import {
  createPublishReadinessReport,
  parsePackageManifest,
} from '../src/index.js';

describe('createPublishReadinessReport', () => {
  const fullContext = {
    hasReadme: true,
    hasBuildArtifacts: true,
    testsPassing: true,
    knownVulnerabilities: 0,
    compatibilityDocumented: true,
    hasChangelog: true,
  };

  it('reports ready when all required checks pass', () => {
    const manifest = parsePackageManifest({
      name: 'ready-pkg',
      version: '1.0.0',
      license: 'MIT',
    });

    const report = createPublishReadinessReport(manifest, fullContext);

    expect(report.ready).toBe(true);
    expect(report.packageName).toBe('ready-pkg');
    expect(report.checks.every((c) => c.passed || !c.required)).toBe(true);
  });

  it('reports not ready when required checks fail', () => {
    const manifest = parsePackageManifest({
      name: 'not-ready',
      version: '1.0.0',
    });

    const report = createPublishReadinessReport(manifest, {});

    expect(report.ready).toBe(false);
    const failedRequired = report.checks.filter((c) => c.required && !c.passed);
    expect(failedRequired.length).toBeGreaterThan(0);
  });

  it('includes all expected checks', () => {
    const manifest = parsePackageManifest({
      name: 'checks-pkg',
      version: '1.0.0',
      license: 'MIT',
    });

    const report = createPublishReadinessReport(manifest, fullContext);
    const checkNames = report.checks.map((c) => c.name);

    expect(checkNames).toContain('name present');
    expect(checkNames).toContain('version present');
    expect(checkNames).toContain('license declared');
    expect(checkNames).toContain('README present');
    expect(checkNames).toContain('build artifacts present');
    expect(checkNames).toContain('tests passing');
    expect(checkNames).toContain('known vulnerabilities recorded');
    expect(checkNames).toContain('compatibility documented');
    expect(checkNames).toContain('changelog present');
  });

  it('allows optional checks to fail without blocking readiness', () => {
    const manifest = parsePackageManifest({
      name: 'optional-fail',
      version: '1.0.0',
      license: 'MIT',
    });

    const report = createPublishReadinessReport(manifest, {
      hasReadme: true,
      hasBuildArtifacts: true,
      testsPassing: true,
    });

    const optionalFailed = report.checks.filter((c) => !c.required && !c.passed);
    expect(optionalFailed.length).toBeGreaterThan(0);
    expect(report.ready).toBe(true);
  });
});
