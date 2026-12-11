import {type MessageFormatElement} from 'react-intl';

import {
  getCalendarNames,
  getUsableLanguageTagFromSystemPreferences,
  USABLE_LANGUAGES,
} from './intl';

describe('USABLE_LANGUAGES', () => {
  test('always includes English', () => {
    expect(USABLE_LANGUAGES.some(l => l.languageTag === 'en')).toBe(true);
  });

  test('every entry has required fields', () => {
    for (const lang of USABLE_LANGUAGES) {
      expect(typeof lang.languageTag).toBe('string');
      expect(typeof lang.nativeName).toBe('string');
      expect(typeof lang.englishName).toBe('string');
    }
  });

  test('is sorted alphabetically by englishName', () => {
    const names = USABLE_LANGUAGES.map(l => l.englishName);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });
});

describe('getUsableLanguageTagFromSystemPreferences()', () => {
  test('falls back to en with no preferences', () => {
    expect(getUsableLanguageTagFromSystemPreferences([])).toBe('en');
  });

  test('falls back to en with unsupported preference', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['__'])).toBe('en');
  });

  test('returns supported base language code', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['es'])).toBe('es');
  });

  test('strips regional code to find supported language', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['es-MX'])).toBe('es');
  });

  test('respects ordering — returns first match', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['pt', 'es'])).toBe('pt');
  });

  test('skips unsupported entries to find first supported one', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['__', 'pt'])).toBe('pt');
  });

  test('falls back to en when all preferences are unsupported', () => {
    expect(getUsableLanguageTagFromSystemPreferences(['__', '^^'])).toBe('en');
  });
});

describe('getCalendarNames()', () => {
  // A compiled message of plain text (0 is TYPE.literal).
  const literal = (value: string): MessageFormatElement[] => [{type: 0, value}];
  const crowdinCalendar = (prefix: string) => ({
    'lib.intl.calendarMonth.january': literal(`${prefix} January`),
    'lib.intl.calendarDayShort.sunday': literal(`${prefix} Sun`),
    'lib.intl.calendarDay.sunday': literal(`${prefix} Sunday`),
  });

  test('uses Intl for a supported language even with a Crowdin string', () => {
    const names = getCalendarNames({de: crowdinCalendar('Crowdin')});
    expect(names.monthNames[0]).toBe('Januar');
    expect(names.dayNamesShort[0]).toBe(
      new Intl.DateTimeFormat('de', {weekday: 'short'}).format(
        new Date(2024, 0, 7, 12),
      ),
    );
    expect(names.dayNames[0]).toBe('Sonntag');
  });

  test('uses the Crowdin string for an unsupported language', () => {
    const names = getCalendarNames({mzr: crowdinCalendar('Marubo')});
    expect(names.monthNames[0]).toBe('Marubo January');
    expect(names.dayNamesShort[0]).toBe('Marubo Sun');
    expect(names.dayNames[0]).toBe('Marubo Sunday');
  });

  test('falls to the next language when an unsupported one has no string', () => {
    const names = getCalendarNames({
      mzr: crowdinCalendar('Marubo'),
      way: crowdinCalendar('Wayana'),
      de: {},
    });
    expect(names.monthNames.slice(0, 2)).toEqual(['Marubo January', 'Februar']);
    expect(names.dayNames.slice(0, 2)).toEqual(['Marubo Sunday', 'Montag']);

    expect(
      getCalendarNames({mzr: {}, way: crowdinCalendar('Wayana')}).monthNames[0],
    ).toBe('Wayana January');
  });

  test('falls back to English last', () => {
    const names = getCalendarNames({mzr: {}, way: {}});
    expect(names.monthNames).toEqual([
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]);
    expect(names.dayNamesShort).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ]);
    expect(names.dayNames[0]).toBe('Sunday');
    expect(names.dayNames[6]).toBe('Saturday');
  });

  test('names start in January and on Sunday for Intl languages', () => {
    const names = getCalendarNames({es: {}});
    expect(names.monthNames[0]).toBe('enero');
    expect(names.monthNames[11]).toBe('diciembre');
    expect(names.dayNames[0]).toBe('domingo');
    expect(names.dayNames[6]).toBe('sábado');
  });
});
