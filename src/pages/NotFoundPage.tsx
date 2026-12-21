import { PageHeader } from '@/components/layout/PageHeader';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { usePageTitle } from '@/hooks/usePageTitle';
import { t } from '@/i18n/translate';

export function NotFoundPage() {
  usePageTitle(t('Nie znaleziono strony'));
  return (
    <>
      <PageHeader
        title={t('Nie znaleziono strony')}
        description={t('Tej strony nie ma w aplikacji.')}
      />
      <ButtonLink to="/">{t('Wróć do pulpitu')}</ButtonLink>
    </>
  );
}
