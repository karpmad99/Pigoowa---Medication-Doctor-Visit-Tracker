import { english } from './english';

/**
 * The two languages of the application. Polish is the language the texts are WRITTEN in: every visible text in the
 * code is a Polish sentence passed through `t()`, which returns it unchanged in Polish and looks the English
 * sentence up in `./english` otherwise. A missing English entry falls back to the Polish text (a test makes sure
 * none is missing), so a forgotten translation never shows an empty or broken screen.
 */
export type Locale = 'pl' | 'en';

export const LOCALES: readonly Locale[] = ['pl', 'en'];

let current: Locale = 'pl';
const listeners = new Set<() => void>();

export function getLocale(): Locale {
  return current;
}

/** Changes the language of everything shown from now on and tells the listeners (the screen draws itself again). */
export function setLocale(locale: Locale): void {
  if (locale === current) return;
  current = locale;
  // `globalThis` rather than `document`: this file is also read by the build tools, which have no DOM types.
  const page = (globalThis as { document?: { documentElement: { lang: string } } }).document;
  if (page !== undefined) page.documentElement.lang = locale;
  for (const listener of listeners) listener();
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export type TranslationValues = Readonly<Record<string, string | number>>;

/**
 * The text in the language of the application. `{name}` in the text is replaced with `values.name`, so a sentence
 * is translated as a whole and the English word order is free: `t('Ile przyjmujesz: {unit}?', { unit })`.
 */
export function t(polish: string, values?: TranslationValues): string {
  const text = current === 'en' ? (english[polish] ?? polish) : polish;
  if (values === undefined) return text;
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = values[name];
    return value === undefined ? placeholder : String(value);
  });
}

/** The language for a phone or browser whose preferred languages are `languages`: Polish for Polish, English for the rest. */
export function detectLocale(languages: readonly string[]): Locale {
  const first = languages.find((language) => language.trim() !== '');
  return first?.toLowerCase().startsWith('pl') === true ? 'pl' : 'en';
}

/** The locale name for `Intl` formatting of dates and numbers. */
export function intlLocale(): string {
  return current === 'pl' ? 'pl-PL' : 'en-GB';
}
