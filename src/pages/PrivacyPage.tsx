import { PageHeader } from '@/components/layout/PageHeader';
import { ModuleCard } from '@/components/ui/ModuleCard';
import { usePageTitle } from '@/hooks/usePageTitle';

/**
 * The privacy policy, in the application and at /prywatnosc (the address Google Play asks for). It describes the
 * build without accounts, which is the one that ships: everything stays on the device.
 */
export function PrivacyPage() {
  usePageTitle('Prywatność i dane');
  return (
    <>
      <PageHeader
        title="Prywatność i dane"
        description="Twoje leki i wizyty zostają na Twoim telefonie."
      />
      <div className="space-y-6">
        <ModuleCard title="Gdzie są Twoje dane">
          <p>
            Wszystko, co wpiszesz (leki, godziny dawek, zapisy przyjęcia, zapasy i wizyty), jest
            zapisane wyłącznie w pamięci tej aplikacji na Twoim urządzeniu. Pigoowa nie ma kont i
            nie wysyła tych danych na żaden serwer.
          </p>
        </ModuleCard>
        <ModuleCard title="Czego nie robimy">
          <ul className="list-disc space-y-2 pl-5">
            <li>Nie zbieramy danych o Tobie ani o tym, jak korzystasz z aplikacji.</li>
            <li>Nie pokazujemy reklam i nie udostępniamy danych nikomu.</li>
            <li>Nie prosimy o lokalizację, kontakty ani dostęp do plików.</li>
          </ul>
        </ModuleCard>
        <ModuleCard title="Powiadomienia">
          <p>
            Przypomnienia o lekach, wizytach i kończących się zapasach planuje sam telefon. Treść
            powiadomienia (na przykład nazwa leku) jest widoczna na ekranie blokady tak, jak
            ustawisz to w telefonie.
          </p>
        </ModuleCard>
        <ModuleCard title="Usuwanie danych">
          <p>
            Odinstalowanie aplikacji usuwa wszystkie jej dane z telefonu. Zapisy nie trafiają do
            kopii zapasowej w chmurze, więc nie da się ich odzyskać po odinstalowaniu ani po
            przeniesieniu na nowy telefon.
          </p>
        </ModuleCard>
        <ModuleCard title="Kontakt">
          <p>Pytania o prywatność: dane kontaktowe są na stronie aplikacji w Google Play.</p>
        </ModuleCard>
      </div>
    </>
  );
}
