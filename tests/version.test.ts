import { describe, expect, it } from 'vitest';
import {
  compareVersions,
  createPackageVersion,
  getLatestVersion,
  sortVersions,
} from '../src/index.js';

describe('createPackageVersion', () => {
  it('creates a stable version', () => {
    const version = createPackageVersion({ version: '1.0.0' });

    expect(version.version).toBe('1.0.0');
    expect(version.isPrerelease).toBe(false);
  });

  it('detects prerelease versions', () => {
    const version = createPackageVersion({ version: '2.0.0-beta.1' });
    expect(version.isPrerelease).toBe(true);
  });

  it('accepts optional fields', () => {
    const version = createPackageVersion({
      version: '1.0.0',
      releaseDate: '2026-01-01',
      changelog: 'Initial release',
      deprecated: 'Use v2 instead',
    });

    expect(version.releaseDate).toBe('2026-01-01');
    expect(version.changelog).toBe('Initial release');
    expect(version.deprecated).toBe('Use v2 instead');
  });

  it('throws on empty version', () => {
    expect(() => createPackageVersion({ version: '' })).toThrow(
      'Version string is required',
    );
  });
});

describe('compareVersions', () => {
  it('compares major versions', () => {
    expect(compareVersions('1.0.0', '2.0.0')).toBe(-1);
    expect(compareVersions('2.0.0', '1.0.0')).toBe(1);
  });

  it('compares minor versions', () => {
    expect(compareVersions('1.1.0', '1.2.0')).toBe(-1);
  });

  it('compares patch versions', () => {
    expect(compareVersions('1.0.1', '1.0.2')).toBe(-1);
  });

  it('returns 0 for equal versions', () => {
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
  });

  it('treats prerelease as lower than release', () => {
    expect(compareVersions('1.0.0-beta', '1.0.0')).toBe(-1);
    expect(compareVersions('1.0.0', '1.0.0-beta')).toBe(1);
  });

  it('compares prerelease versions', () => {
    expect(compareVersions('1.0.0-alpha', '1.0.0-beta')).toBe(-1);
  });
});

describe('sortVersions', () => {
  it('sorts versions in ascending order', () => {
    const sorted = sortVersions(['2.0.0', '1.0.0', '1.1.0', '1.0.0-beta']);
    expect(sorted).toEqual(['1.0.0-beta', '1.0.0', '1.1.0', '2.0.0']);
  });
});

describe('getLatestVersion', () => {
  it('returns the highest version', () => {
    expect(getLatestVersion(['1.0.0', '2.0.0', '1.5.0'])).toBe('2.0.0');
  });

  it('returns undefined for empty list', () => {
    expect(getLatestVersion([])).toBeUndefined();
  });
});
