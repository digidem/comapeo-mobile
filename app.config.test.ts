import {jest} from '@jest/globals';

jest.mock('child_process', () => ({
  execSync: jest.fn(() =>
    Buffer.from('1234567890abcdef1234567890abcdef12345678\n'),
  ),
}));

import {execSync} from 'child_process';
import {
  getAppVariant,
  getAppName,
  getVersionNameFromAppVariant,
  getVersionNameBase,
  getCommitShaShort,
} from './app.config';

const mockExecSync = execSync as jest.Mock;

describe('getAppVariant', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {...originalEnv};
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('defaults to "development" when APP_VARIANT is unset', () => {
    delete process.env.APP_VARIANT;
    expect(getAppVariant()).toBe('development');
  });

  it.each(['development', 'production', 'releaseCandidate', 'preRelease'])(
    'accepts %s as a valid APP_VARIANT',
    variant => {
      process.env.APP_VARIANT = variant;
      expect(getAppVariant()).toBe(variant);
    },
  );

  it('throws for an invalid APP_VARIANT', () => {
    process.env.APP_VARIANT = 'bogus';
    expect(() => getAppVariant()).toThrow(
      'Invalid APP_VARIANT: bogus. Must be one of: development, production, releaseCandidate, preRelease.',
    );
  });
});

describe('getAppName', () => {
  it.each([
    ['development', 'CoMapeo Dev'],
    ['releaseCandidate', 'CoMapeo RC'],
    ['preRelease', 'CoMapeo Pre'],
    ['production', 'CoMapeo'],
  ] as const)('returns the display name for %s', (variant, expectedName) => {
    expect(getAppName(variant)).toBe(expectedName);
  });
});

describe('getVersionNameFromAppVariant', () => {
  const originalEnv = process.env;
  const versionBaseName = getVersionNameBase();

  beforeEach(() => {
    process.env = {...originalEnv};
    delete process.env.EAS_BUILD_GIT_COMMIT_HASH;
    mockExecSync.mockClear();
    mockExecSync.mockReturnValue(
      Buffer.from('1234567890abcdef1234567890abcdef12345678\n'),
    );
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('appends the pre-release tag and commit SHA for development', () => {
    expect(getVersionNameFromAppVariant('development')).toBe(
      `${versionBaseName}-dev+1234567`,
    );
  });

  it('appends the pre-release tag and commit SHA for releaseCandidate', () => {
    expect(getVersionNameFromAppVariant('releaseCandidate')).toBe(
      `${versionBaseName}-rc+1234567`,
    );
  });

  it('appends the pre-release tag and commit SHA for preRelease', () => {
    expect(getVersionNameFromAppVariant('preRelease')).toBe(
      `${versionBaseName}-pre+1234567`,
    );
  });

  it('omits the pre-release tag and commit SHA for production', () => {
    expect(getVersionNameFromAppVariant('production')).toBe(versionBaseName);
  });

  it('omits the commit SHA suffix when none is available', () => {
    mockExecSync.mockImplementationOnce(() => {
      throw new Error('Not a git repository');
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(getVersionNameFromAppVariant('development')).toBe(
      `${versionBaseName}-dev`,
    );

    warnSpy.mockRestore();
  });
});

describe('getVersionNameBase', () => {
  const loadWithPackageVersion = (pkgVersion: unknown) => {
    jest.resetModules();
    jest.doMock('./package.json', () => ({version: pkgVersion}));
    const loadedModule: typeof import('./app.config') = require('./app.config');
    return loadedModule.getVersionNameBase;
  };

  afterEach(() => {
    jest.dontMock('./package.json');
  });

  it('returns minor.patch from a valid semver version', () => {
    expect(loadWithPackageVersion('1.6.0')()).toBe('6.0');
  });

  it('ignores pre-release tags on the package.json version', () => {
    expect(loadWithPackageVersion('1.6.0-rc.1')()).toBe('6.0');
  });

  it('throws for a non-string version', () => {
    expect(() => loadWithPackageVersion(1.6)()).toThrow(
      'Invalid package version in package.json',
    );
  });

  it('throws for an unparseable version string', () => {
    expect(() => loadWithPackageVersion('not-a-version')()).toThrow(
      'Invalid package version format: not-a-version',
    );
  });
});

describe('getCommitShaShort', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {...originalEnv};
    mockExecSync.mockClear();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns the first 7 characters of the git commit SHA', () => {
    delete process.env.EAS_BUILD_GIT_COMMIT_HASH;
    mockExecSync.mockReturnValueOnce(
      Buffer.from('abcdef1234567890abcdef1234567890abcdef12\n'),
    );
    expect(getCommitShaShort()).toBe('abcdef1');
    expect(mockExecSync).toHaveBeenCalledWith('git rev-parse HEAD');
  });

  it('prefers EAS_BUILD_GIT_COMMIT_HASH over running git', () => {
    process.env.EAS_BUILD_GIT_COMMIT_HASH =
      '1111111222223333344444555556666677777888';
    expect(getCommitShaShort()).toBe('1111111');
    expect(mockExecSync).not.toHaveBeenCalled();
  });

  it('returns undefined when git is unavailable', () => {
    delete process.env.EAS_BUILD_GIT_COMMIT_HASH;
    mockExecSync.mockImplementationOnce(() => {
      throw new Error('Not a git repository');
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(getCommitShaShort()).toBeUndefined();

    warnSpy.mockRestore();
  });
});
