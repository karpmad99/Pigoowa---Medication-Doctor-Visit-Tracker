import { PageHeader } from '@/components/layout/PageHeader';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { usePageTitle } from '@/hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Nie znaleziono strony');
  return (
    <>
      <PageHeader title="Nie znaleziono strony" description="Tej strony nie ma w aplikacji." />
      <ButtonLink to="/">Wróć do pulpitu</ButtonLink>
    </>
  );
}
