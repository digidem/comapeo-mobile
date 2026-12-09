import {applicationId} from 'expo-application';
import * as v from 'valibot';

const AppVariantSchema = v.picklist([
  'development',
  'production',
  'releaseCandidate',
  'preRelease',
]);

export type AppVariant = v.InferOutput<typeof AppVariantSchema>;

export function isAppVariant(value: string): value is AppVariant {
  return v.is(AppVariantSchema, value);
}

export const VARIANT_TO_APP_ID_SUFFIX: Record<AppVariant, string> = {
  development: '.dev',
  production: '',
  releaseCandidate: '.rc',
  preRelease: '.pre',
};

export const VARIANT_TO_APP_NAME_SUFFIX: Record<AppVariant, string> = {
  development: ' Dev',
  production: '',
  releaseCandidate: ' RC',
  preRelease: ' Pre',
};
export const VARIANT_TO_VERSION_PRE_RELEASE: Record<AppVariant, string> = {
  development: '-dev',
  production: '',
  releaseCandidate: '-rc',
  preRelease: '-pre',
};

export const APP_VARIANT: AppVariant = applicationId?.endsWith('.dev')
  ? 'development'
  : applicationId?.endsWith('.rc')
    ? 'releaseCandidate'
    : applicationId?.endsWith('.pre')
      ? 'preRelease'
      : 'production';

export const isQABuild =
  APP_VARIANT === 'releaseCandidate' || APP_VARIANT === 'preRelease';
