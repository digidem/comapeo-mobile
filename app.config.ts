import {execSync} from 'child_process';
import type {ExpoConfig} from 'expo/config';
import semverParse from 'semver/functions/parse';
import {
  AppVariant,
  isAppVariant,
  VARIANT_ABBREVIATION,
} from './src/lib/appVariantSchema.ts';

const appVariant = getAppVariant();

const APP_NAME = getAppName(appVariant);

const VERSION = getVersionNameFromAppVariant(appVariant);

const EAS_PROJECT_ID = '2d5b8137-12ec-45aa-9c23-56b6a1c522b7';

const EAS_UPDATES_URL = 'https://u.expo.dev/' + EAS_PROJECT_ID;

// Backend's default online map style (served when no offline map is
// imported). Use the app's Mapbox outdoors style when a token is available,
// else fall back to MapLibre demo tiles.
const DEFAULT_ONLINE_STYLE_URL = process.env.MAPBOX_ACCESS_TOKEN
  ? `https://api.mapbox.com/styles/v1/mapbox/outdoors-v11?access_token=${process.env.MAPBOX_ACCESS_TOKEN}`
  : 'https://demotiles.maplibre.org/style.json';

const SENTRY_ENVIRONMENT =
  appVariant === 'releaseCandidate'
    ? 'qa'
    : appVariant === 'production'
      ? 'production'
      : 'development';

const ANDROID_APP_ID_BASE = 'com.comapeo';
const IOS_APP_ID_BASE = 'app.comapeo';

const appVariantAbbreviation = VARIANT_ABBREVIATION[appVariant];

const appIdSuffix =
  appVariant === 'production' ? '' : `.${appVariantAbbreviation}`;

const ANDROID_APP_ID = `${ANDROID_APP_ID_BASE}${appIdSuffix}`;

const IOS_APP_ID = `${IOS_APP_ID_BASE}${appIdSuffix}`;

const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'comapeo',
  scheme: 'comapeo',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  assetBundlePatterns: ['**/*'],
  version: VERSION,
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
    [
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
    ],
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
            host: 'a.comapeo.app',
            pathPrefix: '/invite',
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
  },
  ios: {
    bundleIdentifier: IOS_APP_ID,
    associatedDomains: ['applinks:a.comapeo.app'],
    icon: './assets/icon-ios.png',
    entitlements: {
      'com.apple.developer.networking.wifi-info': true,
    },
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSPhotoLibraryUsageDescription:
        'CoMapeo reads location and timestamp metadata (EXIF data) from photos taken within the app to attach to your observations.',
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

/**
 * Expo sets APP_VARIANT to one of the valid app variants when building. If
 * it's undefined, we default to 'development' - the norm for local dev.
 */
export function getAppVariant(): AppVariant {
  const variant = process.env.APP_VARIANT;
  if (variant === undefined) return 'development';
  if (!isAppVariant(variant)) {
    throw new Error(
      `Invalid APP_VARIANT: ${variant}. Must be one of: development, production, releaseCandidate, preRelease.`,
    );
  }
  return variant;
}

/**
 * Builds the final version string: versionBaseName (package.json's
 * minor.patch) plus the variant's pre-release tag (-dev/-rc/-pre, or none for
 * production), plus a +<commit-sha> suffix for non-production builds so a
 * dev/RC/pre-release build can be traced back to the commit it came from.
 *
 * Example: versionBaseName '6.0', appVariant 'development', commitShaShort
 * '1234567' -> '6.0-dev+1234567'. Same inputs but appVariant 'production'
 * -> '6.0' (no pre-release tag, no commit SHA).
 */
export function getVersionNameFromAppVariant(appVariant: AppVariant): string {
  const commitShaShort = getCommitShaShort();
  const versionBaseName = getVersionNameBase();
  const preReleaseTag = VARIANT_ABBREVIATION[appVariant];
  let versionName = preReleaseTag
    ? `${versionBaseName}-${preReleaseTag}`
    : versionBaseName;

  // Append commit SHA as version metadata only for non-production builds to help with debugging
  if (commitShaShort && appVariant !== 'production') {
    versionName += `+${commitShaShort}`;
  }
  return versionName;
}

/**
 * Name for the app as seen on the user's phone (with the app icon):
 * "CoMapeo Dev", "CoMapeo RC", "CoMapeo Pre", or "CoMapeo" for production.
 */
export function getAppName(appVariant: AppVariant): string {
  switch (appVariant) {
    case 'development':
      return 'CoMapeo Dev';
    case 'releaseCandidate':
      return 'CoMapeo RC';
    case 'preRelease':
      return 'CoMapeo Pre';
    case 'production':
      return 'CoMapeo';
  }
}

export function getVersionNameBase() {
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

export function getCommitShaShort() {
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

export default config;
