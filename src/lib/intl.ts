/* eslint-disable intl/no-unused-message-descriptors */

// Mapping of language tag to corresponding native and english names
import LANGUAGES from '../languages.json';
import * as Sentry from '@sentry/react-native';
import {LocaleConfig} from 'react-native-calendars';
import {
  createIntl,
  createIntlCache,
  defineMessages,
  MissingDataError,
  type FormatDateOptions,
  type MessageDescriptor,
  type MessageFormatElement,
} from 'react-intl';
import {
  localeImports,
  type AvailableLanguageTag,
} from '../../translations/index';

export type {AvailableLanguageTag};

interface UsableLanguage {
  /** IETF BCP 47 language tag (https://en.wikipedia.org/wiki/IETF_language_tag) */
  languageTag: AvailableLanguageTag;
  /** Localized name for language */
  nativeName: string;
  /** English name for language */
  englishName: string;
}

// All supported languages
export const USABLE_LANGUAGES = getUsableLanguages(
  Object.keys(localeImports) as Array<AvailableLanguageTag>,
);

/**
 * Resolves a language tag from a list of system-preferred language tags.
 * Falls back to `'en'` if no supported tag can be found.
 *
 * @param systemLanguageTags Ordered list of language tags from system preferences (most preferred first)
 * @returns an AvailableLanguageTag
 */
export function getUsableLanguageTagFromSystemPreferences(
  systemLanguageTags: Array<string>,
): AvailableLanguageTag {
  for (const t of systemLanguageTags) {
    const usable = getUsableLanguageTag(t);
    if (usable) return usable;
  }
  return 'en';
}

/**
 * Returns the variant of a language tag that the app can use to show translated messages.
 * If we have translations that match the primary language code component of a specified language tag,
 * we return the language code as the language tag (since all language codes are valid language tags).
 *
 * Example: if the language tag is `'en-GB'` but we only have translations for `'en'`, then `'en'` is returned.
 *
 * @param languageTag Language tag
 * @returns The usable language tag
 */
export function getUsableLanguageTag(languageTag: string) {
  for (const supported of USABLE_LANGUAGES) {
    // Check if the language tag has a matching language tag that we support
    if (languageTag === supported.languageTag) {
      return supported.languageTag;
    }

    // Check if the language code component of the language tag has a matching language code that we support
    const languageCode = extractLanguageCode(languageTag);

    if (languageCode === supported.languageTag) {
      return supported.languageTag;
    }
  }
}

/**
 * @param translatedLanguageTags List of language tags that may have translated messages
 * @returns List of languages that are usable within the app (see {@link UsableLanguage})
 */
function getUsableLanguages(
  translatedLanguageTags: Array<AvailableLanguageTag>,
): Array<UsableLanguage> {
  const result: Array<UsableLanguage> = [];

  for (const languageTag of translatedLanguageTags) {
    const {englishName, nativeName} = LANGUAGES[languageTag];

    result.push({
      englishName,
      languageTag,
      nativeName,
    });
  }

  result.sort((a, b) => {
    return a.englishName.localeCompare(b.englishName);
  });

  return result;
}

/**
 * Really naïve function to get the language code component of a IETF BCP 47 language tag
 *
 * @param languageTag Language tag
 * @returns Language code
 */
function extractLanguageCode(languageTag: string): string {
  // The language code is always the first component of a the language tag
  // (https://en.wikipedia.org/wiki/IETF_language_tag#Syntax_of_language_tags)
  return languageTag.split('-')[0]!;
}

// Phones don't have month and weekday names for every app language (e.g.
// Indigenous languages), so translators can supply them through Crowdin.
const calendarMonths = defineMessages({
  january: {
    id: 'lib.intl.calendarMonth.january',
    defaultMessage: 'January',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  february: {
    id: 'lib.intl.calendarMonth.february',
    defaultMessage: 'February',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  march: {
    id: 'lib.intl.calendarMonth.march',
    defaultMessage: 'March',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  april: {
    id: 'lib.intl.calendarMonth.april',
    defaultMessage: 'April',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  may: {
    id: 'lib.intl.calendarMonth.may',
    defaultMessage: 'May',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  june: {
    id: 'lib.intl.calendarMonth.june',
    defaultMessage: 'June',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  july: {
    id: 'lib.intl.calendarMonth.july',
    defaultMessage: 'July',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  august: {
    id: 'lib.intl.calendarMonth.august',
    defaultMessage: 'August',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  september: {
    id: 'lib.intl.calendarMonth.september',
    defaultMessage: 'September',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  october: {
    id: 'lib.intl.calendarMonth.october',
    defaultMessage: 'October',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  november: {
    id: 'lib.intl.calendarMonth.november',
    defaultMessage: 'November',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
  december: {
    id: 'lib.intl.calendarMonth.december',
    defaultMessage: 'December',
    description:
      "Month name in the date picker calendar. Only needed if phones don't show month names in your language.",
  },
});

const calendarDaysShort = defineMessages({
  sunday: {
    id: 'lib.intl.calendarDayShort.sunday',
    defaultMessage: 'Sun',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  monday: {
    id: 'lib.intl.calendarDayShort.monday',
    defaultMessage: 'Mon',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  tuesday: {
    id: 'lib.intl.calendarDayShort.tuesday',
    defaultMessage: 'Tue',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  wednesday: {
    id: 'lib.intl.calendarDayShort.wednesday',
    defaultMessage: 'Wed',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  thursday: {
    id: 'lib.intl.calendarDayShort.thursday',
    defaultMessage: 'Thu',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  friday: {
    id: 'lib.intl.calendarDayShort.friday',
    defaultMessage: 'Fri',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  saturday: {
    id: 'lib.intl.calendarDayShort.saturday',
    defaultMessage: 'Sat',
    description:
      "Short weekday name in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
});

const calendarDaysLong = defineMessages({
  // react-native-calendars also needs full day names: it builds each day
  // cell's accessibility label from a format string that includes `dddd`.
  sunday: {
    id: 'lib.intl.calendarDay.sunday',
    defaultMessage: 'Sunday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  monday: {
    id: 'lib.intl.calendarDay.monday',
    defaultMessage: 'Monday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  tuesday: {
    id: 'lib.intl.calendarDay.tuesday',
    defaultMessage: 'Tuesday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  wednesday: {
    id: 'lib.intl.calendarDay.wednesday',
    defaultMessage: 'Wednesday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  thursday: {
    id: 'lib.intl.calendarDay.thursday',
    defaultMessage: 'Thursday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  friday: {
    id: 'lib.intl.calendarDay.friday',
    defaultMessage: 'Friday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
  saturday: {
    id: 'lib.intl.calendarDay.saturday',
    defaultMessage: 'Saturday',
    description:
      "Full weekday name, read by screen readers in the date picker calendar. Only needed if phones don't show weekday names in your language.",
  },
});

type TranslatedMessages = Partial<
  Record<AvailableLanguageTag, Record<string, MessageFormatElement[]>>
>;

/**
 * Should be run in a useEffect in order to update on language change
 */
export function configureCalendarLocale({
  translatedMessages,
  languageCodes,
}: {
  translatedMessages: TranslatedMessages;
  languageCodes: AvailableLanguageTag[];
}) {
  LocaleConfig.locales[languageCodes.join(', ')] =
    getCalendarNames(translatedMessages);
  LocaleConfig.defaultLocale = languageCodes.join(', ');
}

/**
 * For each name, the first language in `translatedMessages` (in priority
 * order) gives it: from the phone's Intl if that supports the language,
 * otherwise from its Crowdin translation if it has one. English is last.
 */
export function getCalendarNames(translatedMessages: TranslatedMessages): {
  monthNames: string[];
  dayNamesShort: string[];
  dayNames: string[];
} {
  const cache = createIntlCache();
  const languages = Object.entries(translatedMessages).map(
    ([locale, messages]) => ({
      messages,
      intlSupported: Intl.DateTimeFormat.supportedLocalesOf(locale).length > 0,
      intl: createIntl({locale, messages, onError: onCalendarIntlError}, cache),
    }),
  );
  const englishIntl = createIntl({locale: 'en'}, cache);

  function resolve(
    message: MessageDescriptor & {id: string},
    date: Date,
    options: FormatDateOptions,
  ): string {
    for (const {messages, intlSupported, intl} of languages) {
      if (intlSupported) return intl.formatDate(date, options);
      if (messages[message.id]) return intl.formatMessage(message);
    }
    return englishIntl.formatMessage(message);
  }

  // Midday so that no time-zone handling can move the date to another day.
  // 7 January 2024 is a Sunday.
  const weekday = (i: number) => new Date(2024, 0, 7 + i, 12);

  return {
    monthNames: Object.values(calendarMonths).map((message, i) =>
      resolve(message, new Date(2024, i, 15, 12), {month: 'long'}),
    ),
    dayNamesShort: Object.values(calendarDaysShort).map((message, i) =>
      resolve(message, weekday(i), {weekday: 'short'}),
    ),
    dayNames: Object.values(calendarDaysLong).map((message, i) =>
      resolve(message, weekday(i), {weekday: 'long'}),
    ),
  };
}

function onCalendarIntlError(error: Error) {
  // Expected for languages Intl doesn't support: only their Crowdin strings are used.
  if (error instanceof MissingDataError) return;
  if (__DEV__) console.error(error);
  Sentry.captureException(error);
}
