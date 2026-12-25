import { RouterProvider, type createBrowserRouter } from 'react-router';
import { useLocale } from '@/i18n/useLocale';

/**
 * The application's router, drawn again from scratch when the language changes, so every text is read again in the
 * new language. The address stays; what is typed into an open form is lost, which is acceptable for a rare switch.
 */
export function LocalizedRouter({ router }: { router: ReturnType<typeof createBrowserRouter> }) {
  const locale = useLocale();
  return <RouterProvider key={locale} router={router} />;
}
