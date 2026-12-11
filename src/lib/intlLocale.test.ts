import {createIntl} from 'react-intl';

import {chooseFormattingLocale, withThaiCalendar} from './intlLocale';

describe('withThaiCalendar()', () => {
  test('adds the Buddhist calendar to th', () => {
    expect(withThaiCalendar('th')).toBe('th-u-ca-buddhist');
  });

  test.each(['en', 'es', 'de', 'ja', 'pt', 'th-TH', 'th-u-ca-buddhist'])(
    'leaves %s unchanged',
    tag => {
      expect(withThaiCalendar(tag)).toBe(tag);
    },
  );
});

describe('createIntl() with th-u-ca-buddhist', () => {
  const date = new Date(Date.UTC(2026, 11, 11, 12));
  const thai = createIntl({locale: withThaiCalendar('th'), timeZone: 'UTC'});
  // Stand-in for Android's default: Node resolves plain `th` to Buddhist.
  const gregory = createIntl({locale: 'th-u-ca-gregory', timeZone: 'UTC'});

  test('the gregory stand-in gives the year 2026', () => {
    for (const dateStyle of ['full', 'long', 'medium'] as const) {
      expect(gregory.formatDate(date, {dateStyle})).toContain('2026');
    }
    for (const dateStyle of ['full', 'long'] as const) {
      expect(gregory.formatDate(date, {dateStyle})).toContain('ค.ศ.');
    }
  });

  test('full, long and medium dates give 2569 and no ค.ศ.', () => {
    for (const dateStyle of ['full', 'long', 'medium'] as const) {
      const formatted = thai.formatDate(date, {dateStyle});
      expect(formatted).toContain('2569');
      expect(formatted).not.toContain('2026');
      expect(formatted).not.toContain('ค.ศ.');
    }
  });

  test('keeps month and weekday names the same as the gregory locale', () => {
    expect(thai.formatDate(date, {month: 'long'})).toBe(
      gregory.formatDate(date, {month: 'long'}),
    );
    expect(thai.formatDate(date, {weekday: 'long'})).toBe(
      gregory.formatDate(date, {weekday: 'long'}),
    );
  });

  test('react-intl passes the tag through to Intl.DateTimeFormat', () => {
    expect(
      thai.formatters.getDateTimeFormat(thai.locale).resolvedOptions().locale,
    ).toBe('th-u-ca-buddhist');
  });
});

describe('chooseFormattingLocale()', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test.each([
    [['nl', 'en'], 'nl'],
    [['tri', 'nl'], 'nl'],
    [['api', 'pt'], 'pt'],
    [['api', 'mcf', 'es'], 'es'],
  ])('%j formats in %s', (chain, expected) => {
    expect(chooseFormattingLocale(chain)).toBe(expected);
  });

  test.each([[['tri']], [['api', 'mcf']], [[]]])(
    '%j, with nothing supported, formats in en',
    chain => {
      expect(chooseFormattingLocale(chain)).toBe('en');
    },
  );

  test('app tri with the phone in th gives the Buddhist calendar', () => {
    expect(withThaiCalendar(chooseFormattingLocale(['tri', 'th']))).toBe(
      'th-u-ca-buddhist',
    );
  });

  test.each(['DateTimeFormat', 'RelativeTimeFormat'] as const)(
    'skips a language that %s does not support',
    api => {
      jest.spyOn(Intl[api], 'supportedLocalesOf').mockReturnValueOnce([]);
      expect(chooseFormattingLocale(['de', 'nl'])).toBe('nl');
    },
  );
});
