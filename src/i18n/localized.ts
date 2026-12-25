import { getLocale, type Locale } from './translate';

/**
 * A table of texts written at the top of a file (a list of labels, a map of messages). Texts translated when the
 * file is first read would stay in the language of that moment, so the table is built again, once per language,
 * the first time it is used after the language changed. It behaves like the object or array it is made from.
 */
export function localized<T extends object>(make: () => T): T {
  let builtFor: Locale | null = null;
  let table = make();
  const current = (): T => {
    const locale = getLocale();
    if (builtFor !== locale) {
      table = make();
      builtFor = locale;
    }
    return table;
  };
  return new Proxy(table, {
    get: (_target, key) => Reflect.get(current(), key) as unknown,
    has: (_target, key) => Reflect.has(current(), key),
    ownKeys: () => Reflect.ownKeys(current()),
    getOwnPropertyDescriptor: (_target, key) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(current(), key);
      return descriptor === undefined ? undefined : { ...descriptor, configurable: true };
    },
  });
}
