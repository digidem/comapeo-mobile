import {applicationId} from 'expo-application';

import type {AppVariant} from './appVariantSchema';

/**
 * This file's AppVariant/isAppVariant/suffix constants live in
 * ./appVariantSchema.ts rather than here, because app.config.ts needs them
 * too and evaluates under plain Node (not Metro/the app runtime). This file
 * imports expo-application above, a native-only module that can't load
 * outside the app, so app.config.ts can't import from here without breaking
 * `expo config`, `eas build`, and `eas env:list`. Keep the two files split.
 */

export type {AppVariant};

export const APP_VARIANT: AppVariant = applicationId?.endsWith('.dev')
  ? 'development'
  : applicationId?.endsWith('.rc')
    ? 'releaseCandidate'
    : applicationId?.endsWith('.pre')
      ? 'preRelease'
      : 'production';

export const isQABuild =
  APP_VARIANT === 'releaseCandidate' || APP_VARIANT === 'preRelease';
