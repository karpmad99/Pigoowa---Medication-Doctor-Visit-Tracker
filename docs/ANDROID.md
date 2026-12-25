# Aplikacja na Androida (Capacitor) i przypomnienia

Do Google Play trafia teraz **natywna aplikacja** (Capacitor), a nie Trusted Web Activity. To ta sama aplikacja webowa:
`npm run build` pakuje ją **do środka** aplikacji (działa bez internetu, nie zależy od Vercela), a system Androida sam pokazuje
powiadomienia o lekach, wizytach i kończących się zapasach, także gdy aplikacja jest zamknięta. Przeglądarka tego nie umie,
dlatego przypomnienia istnieją tylko tutaj (w przeglądarce strona „Alarmy” mówi o tym i nie pokazuje przełączników).

Nazwa pakietu zostaje `pl.pigoowa`, więc to **aktualizacja** tej samej aplikacji w Play Console, podpisana tym samym kluczem uploadu.
Plik `public/.well-known/assetlinks.json` i droga Bubblewrap z `docs/PLAY_STORE.md` nie są już potrzebne do działania aplikacji.

**Język.** Aplikacja jest po polsku i po angielsku; opis w [I18N.md](I18N.md). Powiadomienia, nazwy kanałów i przyciski też zmieniają język razem z aplikacją.

## Co robi aplikacja

- **Dawki:** osobne powiadomienie dla każdego leku (nazwa i dawka w treści), z przyciskami **„Przyjęto”**, **„Drzemka”** i **„Za 30 min”**. Powtórka ma tę samą treść co pierwsze powiadomienie.
  Bez odpowiedzi wraca **co 10 minut przez 3 godziny** (ale nigdy za następną dawką tego dnia). „Przyjęto” zapisuje dawkę jako przyjętą
  (tak jak lista dawek) i usuwa jej kolejne powiadomienia. „Drzemka” odkłada cały cykl o 10/15/30/60 min (ustawienie, domyślnie 10), a „Za 30 min” zawsze o pół godziny.
  Dotknięcie samego powiadomienia tylko otwiera aplikację, a przesunięcie go palcem je zamyka: **żadne z tych działań nie zatrzymuje powtórek**.
  Powtórki kończy dopiero odpowiedź: „Przyjęto”, zapis dawki w aplikacji albo „Drzemka”.
  Przyciski w powiadomieniach Capacitora na Androidzie zawsze otwierają aplikację (na chwilę wychodzi na wierzch), bo dane leżą w niej, a nie w systemie.
  Powtórki są planowane tylko dla dawek z najbliższych 24 godzin, dalsze mają samo pierwsze przypomnienie; plan odnawia się przy każdym
  otwarciu aplikacji i użyciu przycisku.
- **Wizyty:** wieczorem dzień przed (18:00) i godzinę przed, tylko dla wizyt o statusie „zaplanowana”.
- **Zapas:** raz dziennie o wybranej porze, dopóki szacunek mówi, że lek się kończy (ta sama reguła co na pulpicie: własny próg albo mniej niż 7 dni).
- Plan jest liczony z danych (`src/features/reminders/logic/planReminders.ts`, czysta funkcja z testami) na **7 dni do przodu** i odnawiany
  przy każdym otwarciu aplikacji, powrocie na pierwszy plan i każdym zapisie danych. Po restarcie telefonu przywraca go wtyczka.
- Ustawienia (włączanie, powtórki, godzina zapasów) są **na telefonie**, nie na koncie.

**Zgoda przy starcie.** Gdy aplikacja się otwiera, a telefon nie dał zgody na powiadomienia, pokazuje okno „Włącz przypomnienia o lekach”
z jednym przyciskiem (systemowe pytanie Androida 13+). Jeśli system przestał pytać (dwie odmowy), ten sam przycisk otwiera ustawienia
powiadomień aplikacji. Potem, jeśli telefon wymaga, ten sam przycisk prowadzi do zgody na „Alarmy i przypomnienia” (dokładne alarmy).
„Nie teraz” ukrywa okno do następnego uruchomienia.

**Dźwięk.** Domyślnie przypomnienia dzwonią jak zwykłe powiadomienia. Ekran „Alarmy” ma wybór: *Alarm* (kanał na strumieniu alarmów Androida, słychać także przy wyciszonym telefonie, głośność
ustawia suwak w aplikacji i przycisk „Posłuchaj”) albo *Zwykłe powiadomienie*. Android nie pozwala ustawić głośności pojedynczego
powiadomienia, dlatego suwak ustawia głośność alarmów telefonu. Kanały tworzy natywna wtyczka `PigoowaDevicePlugin.java`
(dźwięku kanału nie da się zmienić po utworzeniu, więc są dwa kanały na rodzaj przypomnienia).

## Czego jeszcze nie ma (świadomie)

- Przycisków „Wzięłam/em” i „Odłóż” w samym powiadomieniu. Na razie dotknięcie otwiera aplikację na właściwym ekranie.
- Własnego dźwięku alarmu: używany jest domyślny dźwięk kanału „Przypomnienia o lekach” (ważność: najwyższa). Użytkownik zmienia go w ustawieniach
  systemowych aplikacji.
- Godzin ciszy. Swipe powiadomienia nie zatrzymuje powtórek (Android nie daje o tym znać aplikacji).
- Przeniesienia danych z wersji przeglądarkowej/TWA: dane są w `localStorage` danej aplikacji, więc nowa aplikacja startuje pusta.

## Budowanie (Windows)

Potrzebne: Node 22, **Android Studio** (zawiera JDK 21 i Android SDK; Capacitor 8 wymaga **JDK 21**, JDK 17 z Bubblewrap nie wystarczy).

```powershell
npm ci
npm run android:sync
npm run android:open
```

`android:sync` buduje aplikację webową i kopiuje ją do projektu `android/`. `android:open` najpierw robi to samo, a potem otwiera Android Studio (kod aplikacji webowej trafia do telefonu tylko przez `android:sync`, więc samo ▶ Run w Android Studio nie wystarczy po zmianach w `src/`).

### Podpisany pakiet dla Google Play

1. Skopiuj `android/keystore.properties.example` jako `android/keystore.properties` i wpisz ścieżkę do `android.keystore` (ten sam klucz uploadu,
   którym wgrałeś pierwszą wersję), alias `android` i hasła. Plik jest w `.gitignore`. **Nigdy nie commituj klucza ani haseł.**
2. W Android Studio: **Build → Generate Signed App Bundle** (albo w terminalu `cd android` i `.\gradlew bundleRelease`).
3. Plik: `android/app/build/outputs/bundle/release/app-release.aab`. Wgraj go w Play Console.

### Numer wersji

`android/app/build.gradle`: `versionCode` musi być **wyższy niż każda wcześniej wgrana paczka** (TWA miało 2, więc teraz jest 3), `versionName` to etykieta.
Zwiększaj `versionCode` przy każdym wgraniu.

### Wersja demonstracyjna czy z kontami

Bez pliku `.env` powstaje wersja demonstracyjna (dane tylko w telefonie). Z `VITE_SUPABASE_URL` i `VITE_SUPABASE_ANON_KEY` wersja z kontami, ale **logowanie w aplikacji
natywnej nie było sprawdzane** (adresy z maili wskazują na stronę, nie na aplikację). Do pierwszego wydania zalecana jest wersja demonstracyjna.

## Co sprawdzić na telefonie przed wydaniem (nie dało się tego sprawdzić w chmurze)

Testy automatyczne obejmują planowanie, odnawianie i ekran ustawień. Samo pokazanie powiadomienia robi system, więc to trzeba zobaczyć na urządzeniu:

1. Pierwsze uruchomienie: okno „Włącz przypomnienia o lekach” i systemowe pytanie o powiadomienia. Ekran **Alarmy**: suwak głośności, „Posłuchaj”, „Wyślij próbne powiadomienie” (po kilku sekundach, z dźwiękiem alarmu).
2. Lek za 2–3 minuty: powiadomienie o czasie, powtórki co 5 min, dotknięcie uciszają powtórki, oznaczenie dawki usuwa kolejne.
3. Zamknij aplikację całkiem (przesuń z listy ostatnich), zaplanuj lek na za kilka minut: powiadomienie nadal przychodzi.
4. Uruchom telefon ponownie: zaplanowane przypomnienia nadal są.
5. Zmień strefę czasu telefonu i otwórz aplikację: godziny się przeliczają.
6. Android 12+: ekran „Alarmy” pokazuje ostrzeżenie o niedokładnych alarmach, dopóki nie zezwolisz na „Alarmy i przypomnienia”.
7. Producenci z agresywnym oszczędzaniem baterii (Xiaomi, Huawei, Samsung, OnePlus) mogą ubijać alarmy: sprawdź na swoim telefonie.

## Play Console

- **Uprawnienie do dokładnych alarmów** (`SCHEDULE_EXACT_ALARM`): Play może poprosić o deklarację. Uzasadnienie: przypomnienia o lekach o godzinach ustawionych przez użytkownika.
- **Bezpieczeństwo danych:** dane zdrowotne zostają na telefonie (kopie zapasowe Androida są wyłączone w `AndroidManifest.xml`). Odpowiedzi muszą zgadzać się z tym, co robi wybrana wersja.
- **Zdrowie:** deklaracja aplikacji zdrowotnej (przypomnienia o lekach, wizyty), bez deklarowania diagnozowania ani zastępowania lekarza.
