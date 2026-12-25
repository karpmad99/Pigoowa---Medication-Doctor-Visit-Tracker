import { intlLocale } from '@/i18n/translate';
import type { LocalDate, Timestamp } from '@/types/primitives';
import { timestampToMs } from './date';

// Formatting for display, in the language of the application (Polish or English). Storage and logic always use the
// plain formats of `./date` (YYYY-MM-DD, HH:mm, ISO instants); only the UI turns them into text like this.

/** One formatter per language, made the first time it is needed: the language can change while the app runs. */
function perLocale<T>(make: (locale: string) => T): () => T {
  const made = new Map<string, T>();
  return () => {
    const locale = intlLocale();
    let formatter = made.get(locale);
    if (formatter === undefined) {
      formatter = make(locale);
      made.set(locale, formatter);
    }
    return formatter;
  };
}

const dateFormatter = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      // A LocalDate has no time zone. Formatting it in UTC guarantees the shown day is the stored day.
      timeZone: 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
);

const quantityFormatter = perLocale(
  (locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }),
);

/** `2026-10-15` -> `czwartek, 15 października 2026`. */
export function formatLocalDate(date: LocalDate): string {
  const ms = Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
  );
  return dateFormatter().format(new Date(ms));
}

const dayFormatter = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
);

/** `2026-10-15` -> `15 października 2026` (no weekday), for compact lists. */
export function formatLocalDay(date: LocalDate): string {
  const ms = Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
  );
  return dayFormatter().format(new Date(ms));
}

const pluralRules = perLocale((locale) => new Intl.PluralRules(locale));

/**
 * Picks the noun form for a count (Polish has three: English uses `one` and `many`): 1 zapis, 2-4 zapisy, 5+ (and 0, 12-14, ...) zapisów.
 * Fractions use the "many" form, as Polish does.
 */
export function pluralize(
  count: number,
  forms: { one: string; few: string; many: string },
): string {
  const category = pluralRules().select(count);
  return category === 'one' ? forms.one : category === 'few' ? forms.few : forms.many;
}

/** An instant as the wall clock in `timeZone` shows it: `15 października 2026 12:30`. */
export function formatTimestamp(instant: Timestamp, timeZone: string): string {
  return new Intl.DateTimeFormat(intlLocale(), {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(timestampToMs(instant)));
}

/** `1.5` -> `1,5` in Polish and `1.5` in English, at most three decimals, no trailing zeros. */
export function formatQuantity(value: number): string {
  return quantityFormatter().format(value);
}
