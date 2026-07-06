import { describe, expect, it } from 'vitest';
import {
  createCompatibilityReport,
  parsePackageManifest,
} from '../src/index.js';

describe('createCompatibilityReport', () => {
  it('reports compatible for a clean manifest', () => {
    const manifest = parsePackageManifest({
      name: 'clean-pkg',
      version: '1.0.0',
      license: 'MIT',
      dependencies: { lodash: '^4.17.0' },
    });

    const report = createCompatibilityReport(manifest);

    expect(report.compatible).toBe(true);
    expect(report.packageName).toBe('clean-pkg');
    expect(report.version).toBe('1.0.0');
    expect(report.checkedAt).toBeTruthy();
  });

  it('detects dependency conflicts', () => {
    const manifest = parsePackageManifest({
      name: 'conflict-pkg',
      version: '1.0.0',
      license: 'MIT',
      dependencies: { lodash: '^4.0.0' },
      devDependencies: { lodash: '^3.0.0' },
    });

    const report = createCompatibilityReport(manifest);

    expect(report.compatible).toBe(false);
    expect(report.issues.some((i) => i.severity === 'error')).toBe(true);
  });

  it('detects unresolved version mismatches', () => {
    const manifest = parsePackageManifest({
      name: 'mismatch-pkg',
      version: '1.0.0',
      license: 'MIT',
      dependencies: { lodash: '^4.17.0' },
    });

    const report = createCompatibilityReport(manifest, {
      resolvedVersions: { lodash: '3.10.0' },
    });

    expect(report.compatible).toBe(false);
    expect(
      report.issues.some((i) => i.dependency === 'lodash'),
    ).toBe(true);
  });

  it('warns when license is missing', () => {
    const manifest = parsePackageManifest({
      name: 'no-license',
      version: '1.0.0',
    });

    const report = createCompatibilityReport(manifest);

    expect(report.issues.some((i) => i.severity === 'warning')).toBe(true);
  });

  it('checks engine compatibility', () => {
    const manifest = parsePackageManifest({
      name: 'engine-pkg',
      version: '1.0.0',
      license: 'MIT',
    });

    const report = createCompatibilityReport(manifest, {
      nodeVersion: '16.0.0',
      engines: { node: '>=18.0.0' },
    });

    expect(report.issues.some((i) => i.message.includes('Node.js'))).toBe(true);
  });
});
