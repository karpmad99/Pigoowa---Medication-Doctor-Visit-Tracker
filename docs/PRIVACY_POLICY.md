# Polityka prywatności

Ta sama treść jest w aplikacji (ekran „Prywatność i dane”) i pod adresem `/prywatnosc` na stronie aplikacji. To ten adres podajesz w Google Play.
Opisuje wersję bez kont, czyli tę, która trafia do sklepu. Kod: `src/pages/PrivacyPage.tsx`.

- **Gdzie są dane:** wszystko, co użytkownik wpisze (leki, godziny dawek, zapisy przyjęcia, zapasy, wizyty), jest zapisane wyłącznie w pamięci aplikacji na urządzeniu. Aplikacja nie ma kont i nie wysyła danych na żaden serwer.
- **Czego nie robimy:** nie zbieramy danych o użytkowniku ani o sposobie korzystania z aplikacji, nie pokazujemy reklam, nie udostępniamy danych, nie prosimy o lokalizację, kontakty ani dostęp do plików.
- **Powiadomienia:** przypomnienia planuje sam telefon. Treść powiadomienia (np. nazwa leku) jest widoczna na ekranie blokady zgodnie z ustawieniami telefonu.
- **Usuwanie danych:** odinstalowanie aplikacji usuwa wszystkie jej dane z telefonu. Dane nie trafiają do kopii zapasowej w chmurze (`allowBackup="false"`).
- **Kontakt:** dane kontaktowe dewelopera są na stronie aplikacji w Google Play.

Jeśli kiedyś pojawi się wersja z kontami (Supabase), ta polityka musi zostać zaktualizowana przed jej wydaniem.
