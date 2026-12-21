import { useSyncExternalStore } from 'react';
import { getLocale, subscribeLocale, type Locale } from './translate';

/** The current language; the component draws itself again when it changes. */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale);
}
