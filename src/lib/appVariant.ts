import {applicationId} from 'expo-application';

import type {AppVariant} from './appVariantSchema';

export const APP_VARIANT: AppVariant = applicationId?.endsWith('.dev')
  ? 'development'
  : applicationId?.endsWith('.rc')
    ? 'releaseCandidate'
    : applicationId?.endsWith('.pre')
      ? 'preRelease'
      : 'production';

export const isQABuild =
  APP_VARIANT === 'releaseCandidate' || APP_VARIANT === 'preRelease';
