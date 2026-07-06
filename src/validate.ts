import { validatePackageManifest } from './manifest.js';
import type { PackageRecord, ValidationIssue, ValidationResult } from './types.js';
import { ALL_ECOSYSTEMS, PACKAGE_STATUSES } from './types.js';

/**
 * Validate a package record for structural and semantic correctness.
 */
export function validatePackageRecord(record: PackageRecord): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!record.id || record.id.trim().length === 0) {
    issues.push({ field: 'id', message: 'Package ID is required', severity: 'error' });
  }

  if (!record.name || record.name.trim().length === 0) {
    issues.push({ field: 'name', message: 'Package name is required', severity: 'error' });
  }

  if (!(ALL_ECOSYSTEMS as readonly string[]).includes(record.ecosystem)) {
    issues.push({
      field: 'ecosystem',
      message: `Unknown ecosystem: ${record.ecosystem}`,
      severity: 'error',
    });
  }

  if (!(PACKAGE_STATUSES as readonly string[]).includes(record.status)) {
    issues.push({
      field: 'status',
      message: `Invalid status: ${record.status}`,
      severity: 'error',
    });
  }

  if (!record.createdAt) {
    issues.push({
      field: 'createdAt',
      message: 'Created timestamp is required',
      severity: 'error',
    });
  }

  if (!record.updatedAt) {
    issues.push({
      field: 'updatedAt',
      message: 'Updated timestamp is required',
      severity: 'error',
    });
  }

  const versionSet = new Set<string>();
  for (const version of record.versions) {
    if (versionSet.has(version.version)) {
      issues.push({
        field: 'versions',
        message: `Duplicate version: ${version.version}`,
        severity: 'error',
      });
    }
    versionSet.add(version.version);
  }

  if (record.manifest) {
    const manifestResult = validatePackageManifest(record.manifest);
    for (const issue of manifestResult.issues) {
      issues.push({
        field: `manifest.${issue.field}`,
        message: issue.message,
        severity: issue.severity,
      });
    }

    if (record.manifest.name && record.name !== record.manifest.name) {
      issues.push({
        field: 'name',
        message: `Record name "${record.name}" does not match manifest name "${record.manifest.name}"`,
        severity: 'warning',
      });
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');

  return {
    valid: !hasErrors,
    issues,
  };
}
