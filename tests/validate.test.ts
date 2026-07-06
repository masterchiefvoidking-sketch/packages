import { describe, expect, it } from 'vitest';
import {
  createPackageRecord,
  createPackageVersion,
  addVersionToRecord,
  parsePackageManifest,
  validatePackageRecord,
} from '../src/index.js';

describe('validatePackageRecord', () => {
  it('passes a valid record', () => {
    const manifest = parsePackageManifest({
      name: 'valid',
      version: '1.0.0',
      license: 'MIT',
    });

    const record = createPackageRecord({
      name: 'valid',
      ecosystem: 'npm',
      status: 'active',
      manifest,
    });

    const result = validatePackageRecord(record);
    expect(result.valid).toBe(true);
  });

  it('detects duplicate versions', () => {
    let record = createPackageRecord({ name: 'dup', ecosystem: 'npm' });
    const v1 = createPackageVersion({ version: '1.0.0' });
    record = addVersionToRecord(record, v1);
    record = { ...record, versions: [...record.versions, v1] };

    const result = validatePackageRecord(record);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Duplicate version'))).toBe(true);
  });

  it('warns on name mismatch between record and manifest', () => {
    const manifest = parsePackageManifest({
      name: 'manifest-name',
      version: '1.0.0',
    });

    const record = createPackageRecord({
      name: 'record-name',
      ecosystem: 'npm',
      manifest,
    });

    const result = validatePackageRecord(record);
    expect(result.issues.some((i) => i.severity === 'warning')).toBe(true);
  });

  it('validates embedded manifest', () => {
    const manifest = parsePackageManifest({ version: '1.0.0' });
    const record = createPackageRecord({
      name: 'no-manifest-name',
      ecosystem: 'npm',
      manifest,
    });

    const result = validatePackageRecord(record);
    expect(result.valid).toBe(false);
  });
});
