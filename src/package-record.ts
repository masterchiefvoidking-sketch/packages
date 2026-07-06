import type {
  CreatePackageRecordInput,
  PackageRecord,
  PackageStatus,
  PackageVersion,
} from './types.js';
import { PACKAGE_STATUSES } from './types.js';

let recordCounter = 0;

function generateId(name: string): string {
  recordCounter += 1;
  const slug = name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  return `pkg-${slug}-${recordCounter}`;
}

function isValidStatus(status: string): status is PackageStatus {
  return (PACKAGE_STATUSES as readonly string[]).includes(status);
}

/**
 * Create a canonical package record.
 */
export function createPackageRecord(input: CreatePackageRecordInput): PackageRecord {
  if (!input.name || input.name.trim().length === 0) {
    throw new Error('Package name is required');
  }

  const now = new Date().toISOString();
  const status = input.status ?? 'planned';

  if (!isValidStatus(status)) {
    throw new Error(`Invalid package status: ${status}`);
  }

  return {
    id: generateId(input.name),
    name: input.name.trim(),
    ecosystem: input.ecosystem,
    status,
    description: input.description,
    repositoryUrl: input.repositoryUrl,
    license: input.license,
    createdAt: now,
    updatedAt: now,
    versions: [],
    manifest: input.manifest,
  };
}

/**
 * Add a version to an existing package record, returning an updated copy.
 */
export function addVersionToRecord(
  record: PackageRecord,
  version: PackageVersion,
): PackageRecord {
  const exists = record.versions.some((v) => v.version === version.version);
  if (exists) {
    throw new Error(`Version ${version.version} already exists on package ${record.name}`);
  }

  return {
    ...record,
    versions: [...record.versions, version],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update the status of a package record, returning an updated copy.
 */
export function updatePackageStatus(
  record: PackageRecord,
  status: PackageStatus,
): PackageRecord {
  if (!isValidStatus(status)) {
    throw new Error(`Invalid package status: ${status}`);
  }

  return {
    ...record,
    status,
    updatedAt: new Date().toISOString(),
  };
}
