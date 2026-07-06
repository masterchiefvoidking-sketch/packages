import { describe, expect, it } from 'vitest';
import {
  addVersionToRecord,
  createPackageRecord,
  createPackageVersion,
  updatePackageStatus,
} from '../src/index.js';

describe('createPackageRecord', () => {
  it('creates a package record with defaults', () => {
    const record = createPackageRecord({
      name: '@engineering/example',
      ecosystem: 'npm',
    });

    expect(record.name).toBe('@engineering/example');
    expect(record.ecosystem).toBe('npm');
    expect(record.status).toBe('planned');
    expect(record.id).toMatch(/^pkg-/);
    expect(record.versions).toEqual([]);
    expect(record.createdAt).toBeTruthy();
    expect(record.updatedAt).toBeTruthy();
  });

  it('accepts optional fields', () => {
    const record = createPackageRecord({
      name: 'my-lib',
      ecosystem: 'npm',
      status: 'active',
      description: 'A test library',
      repositoryUrl: 'https://github.com/example/my-lib',
      license: 'MIT',
    });

    expect(record.status).toBe('active');
    expect(record.description).toBe('A test library');
    expect(record.repositoryUrl).toBe('https://github.com/example/my-lib');
    expect(record.license).toBe('MIT');
  });

  it('throws on empty name', () => {
    expect(() =>
      createPackageRecord({ name: '', ecosystem: 'npm' }),
    ).toThrow('Package name is required');
  });

  it('throws on invalid status', () => {
    expect(() =>
      createPackageRecord({
        name: 'test',
        ecosystem: 'npm',
        status: 'invalid' as 'active',
      }),
    ).toThrow('Invalid package status');
  });
});

describe('addVersionToRecord', () => {
  it('adds a version to a record', () => {
    const record = createPackageRecord({ name: 'test', ecosystem: 'npm' });
    const version = createPackageVersion({ version: '1.0.0' });
    const updated = addVersionToRecord(record, version);

    expect(updated.versions).toHaveLength(1);
    expect(updated.versions[0]!.version).toBe('1.0.0');
    expect(updated.updatedAt).toBeTruthy();
    expect(updated).not.toBe(record);
  });

  it('throws on duplicate version', () => {
    const record = createPackageRecord({ name: 'test', ecosystem: 'npm' });
    const version = createPackageVersion({ version: '1.0.0' });
    const withVersion = addVersionToRecord(record, version);

    expect(() => addVersionToRecord(withVersion, version)).toThrow(
      'Version 1.0.0 already exists',
    );
  });
});

describe('updatePackageStatus', () => {
  it('updates status and timestamp', () => {
    const record = createPackageRecord({ name: 'test', ecosystem: 'npm' });
    const updated = updatePackageStatus(record, 'deprecated');

    expect(updated.status).toBe('deprecated');
    expect(updated.updatedAt).toBeTruthy();
    expect(updated).not.toBe(record);
  });
});
