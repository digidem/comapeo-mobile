import * as v from 'valibot';

/**
 * Kept separate from ./appVariant.ts so app.config.ts can import it directly.
 * app.config.ts evaluates under plain Node, not Metro/the app runtime, and
 * appVariant.ts imports expo-application (native-only) which can't load
 * there.
 */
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

export const VARIANT_ABBREVIATION: Record<AppVariant, string> = {
  development: 'dev',
  production: '',
  releaseCandidate: 'rc',
  preRelease: 'pre',
};
