import { Badge } from '@/components/ui/Badge';
import { pluralize } from '@/utils/format';
import {
  isLowStock,
  lowStockRule,
  type StockEstimate,
  type StockUnavailableReason,
} from '../logic/stock';
import type { LowStockThreshold, StockBasis } from '../types';
import { formatAmount } from '../logic/unitForms';
import { t } from '@/i18n/translate';
import { localized } from '@/i18n/localized';

const unavailableReasons: Record<StockUnavailableReason, string> = localized(() => ({
  'no-stock': t('zapas nie został policzony.'),
  'invalid-data': t('zapisane dane zapasu są nieprawidłowe.'),
  ended: t('lek został zakończony.'),
  'no-schedule': t('lek nie ma harmonogramu.'),
  'incompatible-units': t(
    'jednostka zapasu różni się od jednostki dawki. Edytuj lek i wpisz zapas ponownie.',
  ),
}));

interface StockSummaryProps {
  /** `loading`/`failed` describe the intake history the estimate needs, which loads separately. */
  estimate: StockEstimate | 'loading' | 'failed';
  /** The medication's own threshold, if it has one. Without it the 7-day rule decides. */
  threshold?: LowStockThreshold | null;
  /**
   * How the stock was started (DEC-52). For `new-package` every number carries the label "od
   * nowego opakowania", because what was left before is not counted; it is never presented as counted.
   */
  basis?: StockBasis;
}

/**
 * The stock line of a medication. It shows a number ONLY when the estimate is available; in every
 * other case it says that the estimate is unavailable and why. Nothing is ever guessed.
 * The status is always written out, never conveyed by colour alone.
 */
export function StockSummary({ estimate, threshold, basis }: StockSummaryProps) {
  if (estimate === 'loading')
    return <span className="text-ink-muted">{t('Obliczanie zapasu…')}</span>;
  if (estimate === 'failed') {
    return (
      <span>
        {t(
          'Szacunek niedostępny: nie udało się wczytać historii przyjmowania lub zdarzeń zapasu, z których się go liczy.',
        )}
      </span>
    );
  }
  if (!estimate.available) {
    return (
      <span>
        {t('Szacunek niedostępny:')} {unavailableReasons[estimate.reason]}
      </span>
    );
  }

  const days = estimate.daysRemaining;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span>
        {estimate.remaining === 0
          ? t('Zapas wyczerpany ({amount}).', { amount: formatAmount(0, estimate.unit) })
          : t('Pozostało ok. {amount}, wystarczy na {period}.', {
              amount: formatAmount(estimate.remaining, estimate.unit),
              period:
                days === 0
                  ? t('mniej niż 1 dzień')
                  : t('ok. {days} {unit}', {
                      days,
                      unit: pluralize(days, {
                        one: t('dzień'),
                        few: t('dni'),
                        many: t('dni'),
                      }),
                    }),
            })}
      </span>
      {basis === 'new-package' && <Badge tone="info">{t('od nowego opakowania')}</Badge>}
      {isLowStock(estimate, threshold) && <Badge tone="warning">{t('Niski zapas')}</Badge>}
      {isLowStock(estimate, threshold) && basis === 'new-package' && (
        <span className="basis-full text-ink-muted">
          {t(
            'To ostrzeżenie dotyczy liczenia od nowego opakowania, bez wcześniejszej pozostałości.',
          )}
        </span>
      )}
      {isLowStock(estimate, threshold) &&
        lowStockRule(estimate, threshold) === 'threshold' &&
        threshold !== null &&
        threshold !== undefined && (
          <span className="basis-full text-ink-muted">
            {t('Zapas jest na poziomie Twojego progu (')}
            {formatAmount(threshold.quantity, threshold.unit)}
            {t(') lub poniżej.')}
          </span>
        )}
    </span>
  );
}
