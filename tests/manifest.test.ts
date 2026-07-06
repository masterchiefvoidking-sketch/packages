import { describe, expect, it } from 'vitest';
import {
  parsePackageManifest,
  validatePackageManifest,
} from '../src/index.js';

describe('parsePackageManifest', () => {
  it('parses an npm package.json', () => {
    const manifest = parsePackageManifest({
      name: 'my-package',
      version: '1.2.3',
      description: 'Test package',
      license: 'MIT',
      dependencies: {
        lodash: '^4.17.0',
      },
      devDependencies: {
        vitest: '^3.0.0',
      },
      peerDependencies: {
        react: '>=18.0.0',
      },
    });

    expect(manifest.name).toBe('my-package');
    expect(manifest.version).toBe('1.2.3');
    expect(manifest.ecosystem).toBe('npm');
    expect(manifest.license).toBe('MIT');
    expect(manifest.dependencies).toHaveLength(1);
    expect(manifest.dependencies[0]!.name).toBe('lodash');
    expect(manifest.dependencies[0]!.versionRange).toBe('^4.17.0');
    expect(manifest.dependencies[0]!.type).toBe('runtime');
    expect(manifest.devDependencies).toHaveLength(1);
    expect(manifest.devDependencies![0]!.type).toBe('dev');
    expect(manifest.peerDependencies).toHaveLength(1);
    expect(manifest.peerDependencies![0]!.type).toBe('peer');
    expect(manifest.raw).toBeDefined();
  });

  it('marks optional dependencies', () => {
    const manifest = parsePackageManifest({
      name: 'opt-pkg',
      version: '1.0.0',
      dependencies: { fsevents: '^2.0.0' },
      optionalDependencies: { fsevents: '^2.0.0' },
    });

    expect(manifest.dependencies[0]!.optional).toBe(true);
  });

  it('throws for unsupported ecosystems', () => {
    expect(() =>
      parsePackageManifest({ name: 'x', version: '1.0.0' }, 'python'),
    ).toThrow('not yet supported');
  });
});

describe('validatePackageManifest', () => {
  it('passes a valid manifest', () => {
    const manifest = parsePackageManifest({
      name: 'valid-pkg',
      version: '1.0.0',
      license: 'MIT',
    });

    const result = validatePackageManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('fails when name is missing', () => {
    const manifest = parsePackageManifest({ version: '1.0.0' });
    const result = validatePackageManifest(manifest);

    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.field === 'name')).toBe(true);
  });

  it('fails when version is missing', () => {
    const manifest = parsePackageManifest({ name: 'no-version' });
    const result = validatePackageManifest(manifest);

    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.field === 'version')).toBe(true);
  });
});
