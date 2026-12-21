import { createBrowserStorage } from '@/services/local/storage';
import { detectLocale, setLocale, type Locale } from './translate';

const KEY = 'pigoowa.language';

/** The language the person chose, or `null` when they never did (the phone's language is used then). */
export function readChosenLocale(
  storage: Pick<ReturnType<typeof createBrowserStorage>, 'getItem'> = createBrowserStorage(),
): Locale | null {
  try {
    const value = storage.getItem(KEY);
    return value === 'pl' || value === 'en' ? value : null;
  } catch {
    return null;
  }
}

/** Sets the language when the application starts: the person's own choice, else the phone's language. */
export function startLocale(languages: readonly string[] = navigator.languages): Locale {
  const locale = readChosenLocale() ?? detectLocale(languages);
  setLocale(locale);
  return locale;
}

/** Remembers the choice and switches the language at once. */
export function chooseLocale(locale: Locale): void {
  try {
    createBrowserStorage().setItem(KEY, locale);
  } catch {
    // The choice then lasts until the application is closed.
  }
  setLocale(locale);
}
