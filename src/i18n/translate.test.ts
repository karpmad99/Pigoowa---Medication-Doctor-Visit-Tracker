import { afterEach, describe, expect, it } from 'vitest';
import { english } from './english';
import { localized } from './localized';
import { detectLocale, getLocale, intlLocale, setLocale, t } from './translate';

// Every text of the application is a Polish sentence passed through t(). These rules keep the English list complete.
const files = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const sources = Object.entries(files).filter(
  ([path]) =>
    !/\.test\.tsx?$/.test(path) && !path.startsWith('/src/test/') && !path.startsWith('/src/i18n/'),
);

/** The first argument of every `t('…')` call that is a plain string. */
function textsInCode(): Map<string, string> {
  const found = new Map<string, string>();
  const call = /(?<![\w.])t\(\s*(['"`])((?:\\[\s\S]|(?!\1)[^\\])*)\1/g;
  for (const [path, source] of sources) {
    for (const match of source.matchAll(call)) {
      const text = (match[2] ?? '').replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n');
      found.set(text, path);
    }
  }
  return found;
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(() => {
  setLocale('pl');
});

describe('the English texts', () => {
  it('finds the texts in the code (guards against a broken pattern making every rule pass)', () => {
    expect(textsInCode().size).toBeGreaterThan(300);
  });

  it('has an English text for every text in the code', () => {
    const missing = [...textsInCode().keys()].filter((text) => english[text] === undefined);
    expect(missing).toEqual([]);
  });

  it('has no English text that nothing uses any more', () => {
    const used = textsInCode();
    expect(Object.keys(english).filter((text) => !used.has(text))).toEqual([]);
  });

  it('keeps the {placeholders} of each text', () => {
    const different = Object.entries(english).filter(
      ([polish, text]) => placeholders(polish).join() !== placeholders(text).join(),
    );
    expect(different).toEqual([]);
  });

  it('is not the Polish text again', () => {
    const untranslated = Object.entries(english)
      .filter(([polish, text]) => polish === text && /[ąćęłńóśźż]/i.test(polish))
      .map(([polish]) => polish);
    expect(untranslated).toEqual([]);
  });
});

describe('t', () => {
  it('returns the Polish text as it is', () => {
    expect(t('Dawki')).toBe('Dawki');
  });

  it('returns the English text in English', () => {
    setLocale('en');
    expect(t('Dawki')).toBe('Doses');
  });

  it('fills in {placeholders}, in either language', () => {
    expect(t('Dawka {number}', { number: 2 })).toBe('Dawka 2');
    setLocale('en');
    expect(t('Dawka {number}', { number: 2 })).toBe('Dose 2');
  });

  it('leaves a placeholder that has no value, and shows an unknown text as written', () => {
    setLocale('en');
    expect(t('Dawka {number}')).toBe('Dose {number}');
    expect(t('Tekst, którego nie ma na liście')).toBe('Tekst, którego nie ma na liście');
  });

  it('sets the language of the page and the locale of dates and numbers', () => {
    setLocale('en');
    expect(document.documentElement.lang).toBe('en');
    expect(intlLocale()).toBe('en-GB');
    setLocale('pl');
    expect(document.documentElement.lang).toBe('pl');
    expect(intlLocale()).toBe('pl-PL');
    expect(getLocale()).toBe('pl');
  });
});

describe('detectLocale', () => {
  it('chooses Polish for a Polish phone and English for every other language', () => {
    expect(detectLocale(['pl-PL', 'en-US'])).toBe('pl');
    expect(detectLocale(['pl'])).toBe('pl');
    expect(detectLocale(['en-GB'])).toBe('en');
    expect(detectLocale(['de-DE', 'pl'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });
});

describe('localized', () => {
  it('builds a table again when the language changes, and behaves like the table it is made from', () => {
    const labels = localized(() => [{ label: t('Dawki') }, { label: t('Leki') }]);
    expect(labels.map((entry) => entry.label)).toEqual(['Dawki', 'Leki']);
    expect(labels).toHaveLength(2);
    expect(Array.isArray(labels)).toBe(true);
    setLocale('en');
    expect(labels.map((entry) => entry.label)).toEqual(['Doses', 'Medicines']);
    expect(labels.find((entry) => entry.label === 'Doses')).toBeDefined();
  });

  it('works for a map of texts', () => {
    const messages = localized(() => ({ a: t('Anuluj') }));
    expect(messages.a).toBe('Anuluj');
    setLocale('en');
    expect(messages.a).toBe('Cancel');
    expect(Object.keys(messages)).toEqual(['a']);
  });
});
