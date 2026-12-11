# Publikacja na Google Play (TWA)

> **Uwaga:** od wersji z przypomnieniami aplikacja w Google Play jest natywna (Capacitor), a nie TWA: patrz [docs/ANDROID.md](ANDROID.md).
> Ten dokument opisuje pierwszą, już zrealizowaną drogę (Bubblewrap) oraz kroki konsoli Play, które dotyczą obu wersji (karta sklepu, polityka prywatności, formularze).

Aplikacja jest instalowalną PWA (`public/manifest.webmanifest`, `public/sw.js`, ikony w `public/icons/`).
Do Google Play trafia jako **Trusted Web Activity**: cienka paczka Androida otwierająca wdrożoną stronę
pełnoekranowo. Zmiany w kodzie wdrażasz przez Vercel, bez nowej wersji w sklepie.

Ikony odtworzysz poleceniem `node scripts/pwa/generate-icons.mjs`.

## Co jest zrobione w repozytorium
- manifest, Service Worker (offline: ostatnio otwarta aplikacja uruchamia się bez sieci), ikony 192/512/maskable,
- nagłówki w `vercel.json`, test `src/pwa.test.ts`,
- `public/.well-known/assetlinks.json` z nazwą pakietu `pl.pigoowa` i odciskami SHA-256 klucza podpisywania z Play Console (klasycznym i postkwantowym).

## Co musisz zrobić Ty
1. Wdróż aplikację na Vercel pod stałym adresem HTTPS (najlepiej własna domena) i sprawdź w Chrome (Narzędzia
   deweloperskie → Application → Manifest), że manifest jest widoczny.
2. Załóż konto Google Play Console (25 USD, jednorazowo): https://play.google.com/console
3. Zainstaluj Node 22, JDK 17 i uruchom: `npx @bubblewrap/cli init --manifest=https://TWOJA-DOMENA/manifest.webmanifest`
   (domena `pigoowa.com.pl`, nazwa pakietu `pl.pigoowa`; musi być taka sama w `assetlinks.json` i w Play Console). Potem `npx @bubblewrap/cli build`.
   Powstaje `app-release-bundle.aab`. **Zrób kopię zapasową pliku keystore i hasła.**
4. W Play Console utwórz aplikację, włącz **Play App Signing**, wgraj `.aab` do testów wewnętrznych.
5. Z Play Console (Konfiguracja → Integralność aplikacji → podpisywanie) skopiuj odcisk **SHA-256** certyfikatu
   podpisywania i wstaw go do `public/.well-known/assetlinks.json` (oraz zmień `package_name`, jeśli inna).
   Wdróż ponownie. Bez tego aplikacja pokaże pasek adresu Chrome.
6. Uzupełnij kartę sklepu: opis, ikona 512×512, grafika 1024×500, zrzuty ekranu, polityka prywatności
   (`docs/PRIVACY_POLICY.md` pod publicznym adresem), formularz Data safety, ocena treści, deklaracja aplikacji
   zdrowotnej, adres usuwania konta/danych.
7. Konto osobiste: closed test z min. 12 testerami przez 14 dni, potem wniosek o produkcję.
