# Pigoowa w portfolio: jak to pokazać

Ten dokument opisuje, jak podlinkować Pigoowę w innym projekcie (portfolio) i co pokazać rekruterowi. Wszystko poniżej jest gotowe do użycia.

## Co jest gotowe

| Co | Gdzie |
|---|---|
| Działające demo | https://pigoowa.com.pl |
| Kod | https://github.com/karpmad99/Pigoowa---Medication-Doctor-Visit-Tracker (sprawdź, że repozytorium jest publiczne) |
| Karta projektu (HTML, bez bibliotek) | `docs/portfolio/card.html` |
| Zrzuty ekranu, film i obraz startowy filmu | `docs/portfolio/assets/` |
| Opis dla rekrutera w README | początek `README.md`, sekcja „For reviewers" |

## Jak dodać kartę do portfolio

1. Skopiuj do projektu portfolio cały folder `docs/portfolio/` (plik `card.html` i folder `assets/`).
2. Otwórz `card.html` w przeglądarce, żeby zobaczyć wygląd. Kolory zmienisz w bloku `:root` na górze pliku (zmienne `--pg-…`), żeby pasowały do reszty Twojej strony.
3. Są dwie drogi:
   - **Jako osobna podstrona:** zostaw plik jak jest i linkuj do niego z portfolio (np. `projekty/pigoowa/`).
   - **Jako sekcja istniejącej strony:** wklej do swojej strony zawartość `<style>`, element `<section class="pigoowa">…</section>` i skrypt na dole. Ścieżki `assets/…` dopasuj do miejsca, gdzie położysz pliki.
4. Zamiast kopiować pliki, możesz użyć samego linku z przyciskiem do demo: `https://pigoowa.com.pl`.

Karta pokazuje: krótki opis, cztery mocne strony, technologie, przyciski „Wypróbuj demo" i „Kod na GitHubie", telefon z zapętlonym 15-sekundowym filmem (Pulpit → dawki → leki → wizyty → zmiana języka) i trzy zrzuty ekranu z przełącznikiem Polski / English. Film nie włącza się sam u osób, które w systemie wyłączyły animacje.

## Pomysły, żeby wyglądało ciekawiej

1. **Film w ramce telefonu** (jest w karcie): rekruter od razu widzi aplikację w działaniu, bez klikania.
2. **Link „zobacz z przykładowymi danymi"**: w demo pierwszy ekran ma przycisk „Wczytaj przykładowe dane", więc rekruter nie ogląda pustej aplikacji. Napisz o tym obok linku (karta ma taką wskazówkę).
3. **Studium przypadku** w 3–4 zdaniach zamiast samej listy technologii. Rekruterzy czytają mało, więc dobrze działa układ: problem → decyzja → efekt. Gotowe zdania są niżej.
4. **Liczby:** ponad 2000 testów, 0 znanych luk w zależnościach produkcyjnych, dwa języki, jedna baza kodu dla przeglądarki i Androida.
5. **Zrzut do udostępniania:** `docs/portfolio/assets/pigoowa-demo-poster.jpg` nadaje się jako obraz podglądu linku (Open Graph) na stronie portfolio.
6. **Wersja z `iframe` (opcjonalnie):** żywe demo w ramce telefonu na stronie portfolio. Nie działa domyślnie, bo `vercel.json` zabrania osadzania (`frame-ancestors 'none'`, `X-Frame-Options: DENY`). Żeby to włączyć, trzeba podać adres portfolio i zmienić te dwa nagłówki tak, by dopuszczały tylko tę jedną domenę. Powiedz, jaki to adres, a przygotuję zmianę. Bez tej zmiany lepiej użyć filmu.

## Gotowe teksty

### Krótko (1 zdanie, do listy projektów)

**PL:** Pigoowa: aplikacja do pilnowania leków i wizyt u lekarza (React, TypeScript, Capacitor), dostępna w przeglądarce i na Androidzie, po polsku i po angielsku.

**EN:** Pigoowa: a medication and doctor-visit tracker (React, TypeScript, Capacitor) for the web and Android, in Polish and English.

### Studium przypadku

**PL**

- **Problem.** Osoby przyjmujące kilka leków łatwo gubią się w godzinach, a zwykłe aplikacje są małe, skomplikowane albo zbierają dane zdrowotne.
- **Decyzje.** Dane zostają wyłącznie na telefonie (brak kont i serwera), przypomnienia są natywne i powtarzają się do odpowiedzi, interfejs ma duże elementy i działa po polsku i po angielsku według języka telefonu.
- **Rozwiązanie techniczne.** React 19 i TypeScript w trybie strict, walidacja zapisanych danych w Zod, własny system tłumaczeń bez biblioteki, Capacitor z własnym wtykiem Androida dla alarmów, architektura pilnowana testami.
- **Efekt.** Ponad 2000 testów, testy dostępności i testy przeglądarkowe, audyt bezpieczeństwa przed wydaniem, aplikacja przygotowana do Google Play.

**EN**

- **Problem.** People on several medicines easily lose track of times, and typical apps are cramped, complicated or collect health data.
- **Decisions.** Data stays on the phone only (no accounts, no server), reminders are native and repeat until answered, the interface has large controls and follows the phone's language (Polish or English).
- **Technical approach.** React 19 and strict TypeScript, Zod validation of stored data, a small in-house i18n system, Capacitor with a custom Android plugin for alarms, architecture enforced by tests.
- **Result.** More than 2,000 tests, accessibility and browser tests, a pre-release security review, and an app prepared for Google Play.

## Czego nie obiecywać

- Aplikacja nie jest jeszcze w Google Play (publikacja czeka na decyzję Google w sprawie konta). Nie pisz „dostępna w Google Play", dopóki nie będzie. Możesz napisać „na Androida" i opisać, że jest w trakcie publikacji.
- Demo jest publiczne, ale dane zostają w przeglądarce odwiedzającego. Zostaw baner „dane fikcyjne".

## Odświeżenie zrzutów i filmu

Po zmianach w wyglądzie aplikacji:

```bash
npm run dev -- --port 5173 --strictPort
```

W drugim oknie:

```bash
npm run screenshots
node scripts/record-demo.mjs
```

Pierwsze polecenie odświeża zrzuty w `docs/screenshots`, drugie film w `docs/portfolio/assets` (potrzebuje `ffmpeg`). Potem skopiuj pliki z `docs/screenshots` (`dashboard-phone`, `doses-phone`, `medications-phone` i wersje `-en`) do `docs/portfolio/assets`.
