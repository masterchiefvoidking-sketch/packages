import type {
  PackageManifest,
  PublishReadinessCheck,
  PublishReadinessContext,
  PublishReadinessReport,
} from './types.js';

const READINESS_CHECKS: Array<{
  name: string;
  required: boolean;
  evaluate: (manifest: PackageManifest, ctx: PublishReadinessContext) => PublishReadinessCheck;
}> = [
  {
    name: 'name present',
    required: true,
    evaluate: (manifest) => ({
      name: 'name present',
      passed: Boolean(manifest.name && manifest.name.trim().length > 0),
      message: manifest.name ? undefined : 'Package name is missing',
      required: true,
    }),
  },
  {
    name: 'version present',
    required: true,
    evaluate: (manifest) => ({
      name: 'version present',
      passed: Boolean(manifest.version && manifest.version.trim().length > 0),
      message: manifest.version ? undefined : 'Package version is missing',
      required: true,
    }),
  },
  {
    name: 'license declared',
    required: true,
    evaluate: (manifest) => ({
      name: 'license declared',
      passed: Boolean(manifest.license && manifest.license.trim().length > 0),
      message: manifest.license ? undefined : 'No license declared',
      required: true,
    }),
  },
  {
    name: 'README present',
    required: true,
    evaluate: (_manifest, ctx) => ({
      name: 'README present',
      passed: ctx.hasReadme === true,
      message: ctx.hasReadme ? undefined : 'README file not found',
      required: true,
    }),
  },
  {
    name: 'build artifacts present',
    required: true,
    evaluate: (_manifest, ctx) => ({
      name: 'build artifacts present',
      passed: ctx.hasBuildArtifacts === true,
      message: ctx.hasBuildArtifacts ? undefined : 'Build artifacts not found',
      required: true,
    }),
  },
  {
    name: 'tests passing',
    required: true,
    evaluate: (_manifest, ctx) => ({
      name: 'tests passing',
      passed: ctx.testsPassing === true,
      message: ctx.testsPassing ? undefined : 'Tests are not passing',
      required: true,
    }),
  },
  {
    name: 'known vulnerabilities recorded',
    required: false,
    evaluate: (_manifest, ctx) => ({
      name: 'known vulnerabilities recorded',
      passed: ctx.knownVulnerabilities !== undefined,
      message:
        ctx.knownVulnerabilities !== undefined
          ? undefined
          : 'Vulnerability scan results not provided',
      required: false,
    }),
  },
  {
    name: 'compatibility documented',
    required: false,
    evaluate: (_manifest, ctx) => ({
      name: 'compatibility documented',
      passed: ctx.compatibilityDocumented === true,
      message: ctx.compatibilityDocumented ? undefined : 'Compatibility not documented',
      required: false,
    }),
  },
  {
    name: 'changelog present',
    required: false,
    evaluate: (_manifest, ctx) => ({
      name: 'changelog present',
      passed: ctx.hasChangelog === true,
      message: ctx.hasChangelog ? undefined : 'Changelog not found',
      required: false,
    }),
  },
];

/**
 * Create a publish-readiness report for a package.
 * Evaluates metadata and external context without publishing anything.
 */
export function createPublishReadinessReport(
  manifest: PackageManifest,
  context: PublishReadinessContext = {},
): PublishReadinessReport {
  const checks = READINESS_CHECKS.map((check) => check.evaluate(manifest, context));
  const requiredFailed = checks.some((c) => c.required && !c.passed);

  return {
    packageName: manifest.name,
    version: manifest.version,
    ready: !requiredFailed,
    checks,
    evaluatedAt: new Date().toISOString(),
  };
}
