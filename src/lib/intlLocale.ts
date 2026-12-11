// Android's Hermes resolves plain `th` to the Gregorian calendar; iOS defaults to Buddhist.
export function withThaiCalendar(tag: string): string {
  return tag === 'th' ? 'th-u-ca-buddhist' : tag;
}

// The RelativeTimeFormat polyfill resolves an unsupported tag to its first-loaded locale, not the next in the chain.
export function chooseFormattingLocale(
  languageCodes: readonly string[],
): string {
  return (
    languageCodes.find(
      tag =>
        Intl.DateTimeFormat.supportedLocalesOf(tag).length > 0 &&
        Intl.RelativeTimeFormat.supportedLocalesOf(tag).length > 0,
    ) ?? 'en'
  );
}
