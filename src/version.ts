import type {
  CreatePackageVersionInput,
  PackageVersion,
  VersionComparison,
} from './types.js';

const PRERELEASE_PATTERN = /-(alpha|beta|rc|pre|dev|snapshot)/i;
const SEMVER_PATTERN = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
  build?: string;
}

function parseSemver(version: string): ParsedVersion | null {
  const match = SEMVER_PATTERN.exec(version);
  if (!match) {
    return null;
  }

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4],
    build: match[5],
  };
}

function isPrerelease(version: string): boolean {
  const parsed = parseSemver(version);
  if (parsed?.prerelease) {
    return true;
  }
  return PRERELEASE_PATTERN.test(version);
}

/**
 * Create a package version record.
 */
export function createPackageVersion(input: CreatePackageVersionInput): PackageVersion {
  if (!input.version || input.version.trim().length === 0) {
    throw new Error('Version string is required');
  }

  return {
    version: input.version.trim(),
    releaseDate: input.releaseDate,
    changelog: input.changelog,
    isPrerelease: isPrerelease(input.version),
    deprecated: input.deprecated,
  };
}

/**
 * Compare two version strings using semantic versioning rules.
 * Returns -1 if a < b, 0 if equal, 1 if a > b.
 * Non-semver strings are compared lexicographically.
 */
export function compareVersions(a: string, b: string): VersionComparison {
  const parsedA = parseSemver(a);
  const parsedB = parseSemver(b);

  if (!parsedA || !parsedB) {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }

  if (parsedA.major !== parsedB.major) {
    return parsedA.major < parsedB.major ? -1 : 1;
  }
  if (parsedA.minor !== parsedB.minor) {
    return parsedA.minor < parsedB.minor ? -1 : 1;
  }
  if (parsedA.patch !== parsedB.patch) {
    return parsedA.patch < parsedB.patch ? -1 : 1;
  }

  if (parsedA.prerelease && !parsedB.prerelease) return -1;
  if (!parsedA.prerelease && parsedB.prerelease) return 1;
  if (parsedA.prerelease && parsedB.prerelease) {
    if (parsedA.prerelease < parsedB.prerelease) return -1;
    if (parsedA.prerelease > parsedB.prerelease) return 1;
  }

  return 0;
}

/**
 * Sort versions in ascending semantic order.
 */
export function sortVersions(versions: string[]): string[] {
  return [...versions].sort(compareVersions);
}

/**
 * Get the highest version from a list.
 */
export function getLatestVersion(versions: string[]): string | undefined {
  if (versions.length === 0) return undefined;
  return sortVersions(versions).at(-1);
}
