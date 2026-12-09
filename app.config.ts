import {execSync} from 'child_process';
import type {ExpoConfig} from 'expo/config';
import semverParse from 'semver/functions/parse';

import {AppVariant} from './src/lib/appVariant';

const EAS_PROJECT_ID = '2d5b8137-12ec-45aa-9c23-56b6a1c522b7';
const EAS_UPDATES_URL = 'https://u.expo.dev/' + EAS_PROJECT_ID;

const VALID_APP_VARIANTS: AppVariant[] = [
  'development',
  'production',
  'releaseCandidate',
  'preRelease',
];

const APP_VARIANT = getAppVariant();
const APP_VERSION = getAppVersion();

// --- START: App name, ID, and versioning ---
//
// These constants define the suffixes used for the app name, the app ID (bundle
// identifier/package name), and the version pre-release suffix based on the
// APP_VARIANT.
const ANDROID_APP_ID_BASE = 'com.comapeo';
const IOS_APP_ID_BASE = 'app.comapeo';
const APP_NAME_BASE = 'CoMapeo';

const VARIANT_TO_APP_ID_SUFFIX: Record<AppVariant, string> = {
  development: '.dev',
  production: '',
  releaseCandidate: '.rc',
  preRelease: '.pre',
};

const VARIANT_TO_APP_NAME_SUFFIX: Record<AppVariant, string> = {
  development: ' Dev',
  production: '',
  releaseCandidate: ' RC',
  preRelease: ' Pre',
};
const VARIANT_TO_VERSION_PRE_RELEASE: Record<AppVariant, string> = {
  development: '-dev',
  production: '',
  releaseCandidate: '-rc',
  preRelease: '-pre',
};
const ANDROID_APP_ID = `${ANDROID_APP_ID_BASE}${VARIANT_TO_APP_ID_SUFFIX[APP_VARIANT]}`;

const IOS_APP_ID = `${IOS_APP_ID_BASE}${VARIANT_TO_APP_ID_SUFFIX[APP_VARIANT]}`;

const APP_NAME = `${APP_NAME_BASE}${VARIANT_TO_APP_NAME_SUFFIX[APP_VARIANT]}`;

const VERSION_PRE_RELEASE_SUFFIX = `${VARIANT_TO_VERSION_PRE_RELEASE[APP_VARIANT]}`;

// --- END: App name, ID, and versioning ---

// Backend's default online map style (served when no offline map is
// imported). Use the app's Mapbox outdoors style when a token is available,
// else fall back to MapLibre demo tiles.
const DEFAULT_ONLINE_STYLE_URL = process.env.MAPBOX_ACCESS_TOKEN
  ? `https://api.mapbox.com/styles/v1/mapbox/outdoors-v11?access_token=${process.env.MAPBOX_ACCESS_TOKEN}`
  : 'https://demotiles.maplibre.org/style.json';

const SENTRY_ENVIRONMENT =
  APP_VARIANT === 'releaseCandidate'
    ? 'qa'
    : APP_VARIANT === 'production'
      ? 'production'
      : 'development';

// The @comapeo/core-react-native plugin reads process.env, so it has to be
// built here rather than hardcoded. It bakes all of these into the native
// build, so changing any requires a prebuild. The host wires Sentry up at
// runtime via `initSentry` (see App.tsx), which reads this baked config.
const COMAPEO_PLUGIN: [string, Record<string, unknown>] = [
  '@comapeo/core-react-native',
  {
    defaultConfig:
      require.resolve('@comapeo/default-categories/dist/comapeo-default-categories.comapeocat'),
    defaultOnlineStyleUrl: DEFAULT_ONLINE_STYLE_URL,
    sentry: {
      dsn: 'https://e0e02907e05dc72a6da64c3483ed88a6@o4507148235702272.ingest.us.sentry.io/4507170965618688',
      environment: SENTRY_ENVIRONMENT,
      // Trace only outside production (matches the app's prior env-gated
      // tracesSampleRate). The full runtime consent model migrates later.
      tracesSampleRate: SENTRY_ENVIRONMENT === 'production' ? 0 : 1.0,
      diagnosticsEnabledDefault: true,
      applicationUsageDataDefault: SENTRY_ENVIRONMENT !== 'production',
    },
  },
];

const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'comapeo',
  scheme: 'comapeo',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  assetBundlePatterns: ['**/*'],
  version: APP_VERSION || generateVersionName(),
  runtimeVersion: {
    policy: 'appVersion',
  },
  updates: {
    url: EAS_UPDATES_URL,
  },
  experiments: {
    reactCompiler: true,
  },
  owner: 'digidem',
  extra: {
    eas: {
      projectId: EAS_PROJECT_ID,
    },
  },
  plugins: [
    COMAPEO_PLUGIN,
    'expo-system-ui',
    'expo-localization',
    'expo-secure-store',
    'expo-document-picker',
    'react-native-vision-camera',
    ['@maplibre/maplibre-react-native'],
    [
      'react-native-vision-camera',
      {
        cameraPermissionText: 'CoMapeo can add photos to observations made.',
      },
    ],
    [
      'expo-audio',
      {
        microphonePermission:
          'CoMapeo can record audio while using the app to add to observations made.',
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        backgroundColor: '#0332AD',
        imageWidth: 184,
        android: {
          resizeMode: 'contain',
        },
        ios: {
          resizeMode: 'contain',
        },
      },
    ],
    [
      'expo-location',
      {
        isAndroidForegroundServiceEnabled: true,
        isIosBackgroundLocationEnabled: true,
        locationWhenInUsePermission:
          'CoMapeo records GPS location for each observation made to accurately display it on the map.',
        locationAlwaysAndWhenInUsePermission:
          'CoMapeo keeps recording GPS location in the background for each track started including when the screen is off.',
      },
    ],
    [
      '@sentry/react-native/expo',
      {
        url: 'https://sentry.io/',
        note: 'Use SENTRY_AUTH_TOKEN env to authenticate with Sentry.',
        project: 'comapeo',
        organization: 'awana-digital',
        experimental_android: {
          enableAndroidGradlePlugin: true,
        },
      },
    ],
    [
      'expo-font',
      {
        fonts: [
          'node_modules/@expo-google-fonts/rubik/400Regular/Rubik_400Regular.ttf',
          'node_modules/@expo-google-fonts/rubik/500Medium/Rubik_500Medium.ttf',
          'node_modules/@expo-google-fonts/rubik/700Bold/Rubik_700Bold.ttf',
        ],
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: true,
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          extraProguardRules:
            '-keep class * implements expo.modules.apploader.HeadlessAppLoader { <init>(); }',
        },
      },
    ],
    ['./expo-config-plugins/removeExpoInputStyles.js'],
    ['./expo-config-plugins/targetArmArchsOnly.js'],
    ['./expo-config-plugins/increaseJavaMemory.js'],
    ['./expo-config-plugins/flagSecure/index.js'],
    ['./expo-config-plugins/disableLocationNotificationBadge.js'],
    ['./expo-config-plugins/customPermissionText.js'],
    ['./expo-config-plugins/removeMediaPlaybackPermission.js'],
    ['./expo-config-plugins/mergeBackupRules.js'],
    [
      'react-native-share',
      {
        android: [
          'com.facebook.katana',
          'com.instagram.android',
          'com.twitter.android',
          'com.zhiliaoapp.musically',
        ],
      },
    ],
  ],
  android: {
    allowBackup: false,
    adaptiveIcon: {
      foregroundImage: './assets/icon.png',
      backgroundColor: '#050F77',
    },
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          {
            scheme: 'https',
            host: 'app.comapeo.org',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
    permissions: [
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_LOCATION',
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.CHANGE_WIFI_MULTICAST_STATE',
      'android.permission.RECEIVE_BOOT_COMPLETED',
    ],
    package: ANDROID_APP_ID,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON,
  },
  ios: {
    bundleIdentifier: IOS_APP_ID,
    icon: './assets/icon-ios.png',
    entitlements: {
      'com.apple.developer.networking.wifi-info': true,
    },
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSLocalNetworkUsageDescription:
        'CoMapeo uses the local network to discover and sync with nearby devices in your project.',
      NSBonjourServices: ['_comapeo._tcp'],
      UIViewControllerBasedStatusBarAppearance: true,
      UTExportedTypeDeclarations: [
        {
          UTTypeIdentifier: 'org.digidem.styled-map-package',
          UTTypeDescription: 'Styled Map Package',
          UTTypeConformsTo: ['public.zip-archive'],
          UTTypeTagSpecification: {
            'public.filename-extension': ['smp'],
            'public.mime-type': ['application/vnd.digidem.smp'],
          },
        },
      ],
    },
  },
};

export default config;

function getAppVariant(): AppVariant {
  if (!process.env.APP_VARIANT && process.env.EAS_BUILD === 'true') {
    throw new Error(
      'APP_VARIANT is not set. Every EAS build profile in eas.json must set it explicitly.',
    );
  }
  const variant = process.env.APP_VARIANT || 'development';
  if (!(VALID_APP_VARIANTS as string[]).includes(variant)) {
    throw new Error(
      `Invalid APP_VARIANT: ${variant}. Must be one of: ${VALID_APP_VARIANTS.join(', ')}.`,
    );
  }
  return variant as AppVariant;
}

function getAppVersion(): string | undefined {
  const version = process.env.APP_VERSION;
  if (!version) return undefined;
  const regex = /^\d+\.\d+(-(?:dev|rc|pre)(\.\d+)?)?$/;
  if (!regex.test(version)) {
    throw new Error(
      `Invalid APP_VERSION: ${version}. Must be of the format <minor>.<patch>[-<pre-release>[.<pre-release-patch>]], where <pre-release> is one of: dev, rc, pre.`,
    );
  }
  return version;
}

function generateVersionName() {
  const commitShaShort = getCommitShaShort();
  let versionName = `${getVersionNameBase()}${VERSION_PRE_RELEASE_SUFFIX}`;

  // Append commit SHA as version metadata only for non-production builds to help with debugging
  if (commitShaShort && APP_VARIANT !== 'production') {
    versionName += `+${commitShaShort}`;
  }
  return versionName;
}

function getVersionNameBase() {
  const pkgVersion: unknown = require('./package.json').version;
  if (typeof pkgVersion !== 'string') {
    throw new Error('Invalid package version in package.json');
  }
  const parsedVersion = semverParse(pkgVersion);
  if (!parsedVersion) {
    throw new Error(`Invalid package version format: ${pkgVersion}`);
  }
  return `${parsedVersion.minor}.${parsedVersion.patch}`;
}

function getCommitShaShort() {
  try {
    // SHA of commit this version was built from
    const commitSha =
      process.env.EAS_BUILD_GIT_COMMIT_HASH ||
      execSync('git rev-parse HEAD').toString().trim();
    return commitSha.slice(0, 7);
  } catch (error) {
    // Expo-doctor runs in a temp directory which is not a git repo, so this command will fail.
    console.warn('Could not get commit SHA:', error);
  }
}
