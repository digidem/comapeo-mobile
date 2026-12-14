// Android's Hermes resolves plain `th` to the Gregorian calendar; iOS defaults to Buddhist.
export function withThaiCalendar(tag: string): string {
  return tag === 'th' ? 'th-u-ca-buddhist' : tag;
}
