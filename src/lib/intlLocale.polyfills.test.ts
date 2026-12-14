import '@formatjs/intl-getcanonicallocales/polyfill-force.js';
import '@formatjs/intl-locale/polyfill-force.js';
import '@formatjs/intl-pluralrules/polyfill-force.js';
import '@formatjs/intl-pluralrules/locale-data/th.js';
import '@formatjs/intl-relativetimeformat/polyfill-force.js';
import '@formatjs/intl-relativetimeformat/locale-data/th.js';

import {withThaiCalendar} from './intlLocale';

const tagged = withThaiCalendar('th');

describe('@formatjs polyfills with th-u-ca-buddhist', () => {
  test('are the polyfill implementations', () => {
    expect((Intl.PluralRules as {polyfilled?: boolean}).polyfilled).toBe(true);
    expect((Intl.RelativeTimeFormat as {polyfilled?: boolean}).polyfilled).toBe(
      true,
    );
  });

  test('Intl.PluralRules accepts the tagged locale and matches th', () => {
    expect(Intl.PluralRules.supportedLocalesOf([tagged])).toHaveLength(1);
    const plain = new Intl.PluralRules('th');
    const withCalendar = new Intl.PluralRules(tagged);
    for (const n of [0, 1, 2, 5, 11, 100]) {
      expect(withCalendar.select(n)).toBe(plain.select(n));
    }
  });

  test('Intl.RelativeTimeFormat accepts the tagged locale and matches th', () => {
    expect(Intl.RelativeTimeFormat.supportedLocalesOf([tagged])).toHaveLength(
      1,
    );
    const plain = new Intl.RelativeTimeFormat('th');
    const withCalendar = new Intl.RelativeTimeFormat(tagged);
    for (const [value, unit] of [
      [-1, 'day'],
      [1, 'day'],
      [-3, 'hour'],
      [2, 'month'],
      [-1, 'year'],
    ] as const) {
      expect(withCalendar.format(value, unit)).toBe(plain.format(value, unit));
    }
  });

  test('Intl.RelativeTimeFormat reports no support for a tag without data', () => {
    expect(Intl.RelativeTimeFormat.supportedLocalesOf('tri')).toEqual([]);
  });
});
