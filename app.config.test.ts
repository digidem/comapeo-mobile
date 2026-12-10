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
import {
  VARIANT_ABBREVIATION,
  type AppVariant,
} from './src/lib/appVariantSchema.ts';

const mockExecSync = execSync as jest.Mock;

describe('getAppVariant', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {...originalEnv};
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('defaults to "development" when APP_VARIANT is unset', () => {
    delete process.env.APP_VARIANT;
    expect(getAppVariant()).toBe('development');
  });

  test.each(['development', 'production', 'releaseCandidate', 'preRelease'])(
    'accepts %s as a valid APP_VARIANT',
    variant => {
      process.env.APP_VARIANT = variant;
      expect(getAppVariant()).toBe(variant);
    },
  );

  test('throws for an invalid APP_VARIANT', () => {
    process.env.APP_VARIANT = 'bogus';
    expect(() => getAppVariant()).toThrow(
      'Invalid APP_VARIANT: bogus. Must be one of: development, production, releaseCandidate, preRelease.',
    );
  });
});

describe('getAppName', () => {
  test.each([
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

  test('appends the pre-release tag and commit SHA for development', () => {
    expect(getVersionNameFromAppVariant('development')).toBe(
      `${versionBaseName}-dev+1234567`,
    );
  });

  test('appends the pre-release tag and commit SHA for releaseCandidate', () => {
    expect(getVersionNameFromAppVariant('releaseCandidate')).toBe(
      `${versionBaseName}-rc+1234567`,
    );
  });

  test('appends the pre-release tag and commit SHA for preRelease', () => {
    expect(getVersionNameFromAppVariant('preRelease')).toBe(
      `${versionBaseName}-pre+1234567`,
    );
  });

  test('omits the pre-release tag and commit SHA for production', () => {
    expect(getVersionNameFromAppVariant('production')).toBe(versionBaseName);
  });

  test('omits the commit SHA suffix when none is available', () => {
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

  test('returns minor.patch from a valid semver version', () => {
    expect(loadWithPackageVersion('1.6.0')()).toBe('6.0');
  });

  test('ignores pre-release tags on the package.json version', () => {
    expect(loadWithPackageVersion('1.6.0-rc.1')()).toBe('6.0');
  });

  test('throws for a non-string version', () => {
    expect(() => loadWithPackageVersion(1.6)()).toThrow(
      'Invalid package version in package.json',
    );
  });

  test('throws for an unparseable version string', () => {
    expect(() => loadWithPackageVersion('not-a-version')()).toThrow(
      'Invalid package version format: not-a-version',
    );
  });
});

describe('resolved config (via expo CLI)', () => {
  test.each<{envValue: AppVariant | undefined}>([
    {envValue: 'development'},
    {envValue: 'releaseCandidate'},
    {envValue: 'preRelease'},
    {envValue: 'production'},
    {envValue: undefined},
  ])(
    'sets the correct android package and ios bundle identifier when APP_VARIANT=$envValue',
    ({envValue}) => {
      const {execSync: realExecSync} = jest.requireActual(
        'child_process',
      ) as typeof import('child_process');

      // expo cli sets the value of APP_VARIANT to the type of build
      const env = {...process.env};
      if (envValue === undefined) {
        delete env.APP_VARIANT;
      } else {
        env.APP_VARIANT = envValue;
      }

      const output = realExecSync('npx expo config --json', {
        env,
      }).toString();
      const resolvedConfig = JSON.parse(output);

      const abbreviation = VARIANT_ABBREVIATION[envValue ?? 'development'];
      const idSuffix = abbreviation ? `.${abbreviation}` : '';

      expect(resolvedConfig.android.package).toBe(`com.comapeo${idSuffix}`);
      expect(resolvedConfig.ios.bundleIdentifier).toBe(
        `app.comapeo${idSuffix}`,
      );
    },
    30000,
  );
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

  test('returns the first 7 characters of the git commit SHA', () => {
    delete process.env.EAS_BUILD_GIT_COMMIT_HASH;
    mockExecSync.mockReturnValueOnce(
      Buffer.from('abcdef1234567890abcdef1234567890abcdef12\n'),
    );
    expect(getCommitShaShort()).toBe('abcdef1');
    expect(mockExecSync).toHaveBeenCalledWith('git rev-parse HEAD');
  });

  test('prefers EAS_BUILD_GIT_COMMIT_HASH over running git', () => {
    process.env.EAS_BUILD_GIT_COMMIT_HASH =
      '1111111222223333344444555556666677777888';
    expect(getCommitShaShort()).toBe('1111111');
    expect(mockExecSync).not.toHaveBeenCalled();
  });

  test('returns undefined when git is unavailable', () => {
    delete process.env.EAS_BUILD_GIT_COMMIT_HASH;
    mockExecSync.mockImplementationOnce(() => {
      throw new Error('Not a git repository');
    });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(getCommitShaShort()).toBeUndefined();

    warnSpy.mockRestore();
  });
});
