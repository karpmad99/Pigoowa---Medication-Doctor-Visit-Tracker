import { chooseLocale } from '@/i18n/preference';
import { LOCALES, t, type Locale } from '@/i18n/translate';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/utils/cx';

/** Each language is named in itself, so it can be found by someone who does not read the current one. */
const NAMES: Record<Locale, string> = { pl: 'Polski', en: 'English' };

/** Two buttons, one per language. The choice is remembered; without one the phone's language is used. */
export function LanguageSwitch() {
  const current = useLocale();
  return (
    <div role="group" aria-label={t('Język aplikacji')} className="flex items-center gap-2 text-sm">
      <span className="text-ink-muted">{t('Język')}:</span>
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-pressed={locale === current}
          onClick={() => {
            chooseLocale(locale);
          }}
          className={cx(
            'min-h-11 rounded-lg px-3 font-semibold underline-offset-2 focus-visible:outline-2',
            locale === current
              ? 'bg-brand-50 text-brand-800 underline'
              : 'text-brand-700 hover:underline',
          )}
        >
          {NAMES[locale]}
        </button>
      ))}
    </div>
  );
}
