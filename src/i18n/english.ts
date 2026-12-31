/** English texts, by their Polish original. `translate.test.ts` checks that every text in the code has one. */
export const english: Readonly<Record<string, string>> = {
  Pulpit: 'Home',
  Dawki: 'Doses',
  Leki: 'Medicines',
  Wizyty: 'Visits',
  Alarmy: 'Reminders',
  'Przejdź do treści': 'Skip to content',
  Pigoowa: 'Pigoowa',
  'Główna nawigacja': 'Main navigation',
  'Informacja o wersji demonstracyjnej': 'Demo version notice',
  'Wersja demonstracyjna: dane fikcyjne.': 'Demo version: fictional data.',
  'Dane zapisują się tylko w tej przeglądarce (localStorage) i nie są szyfrowane. Nie wpisuj prawdziwych danych medycznych ani osobowych.':
    'Data is saved only in this browser (localStorage) and is not encrypted. Do not enter real medical or personal data.',
  'Wyjdź z wersji demonstracyjnej i zaloguj się': 'Leave the demo and sign in',
  'Język aplikacji': 'App language',
  Język: 'Language',
  'Zapisy dawek': 'Dose records',
  'nie udało się zapisać kopii zapasowej': 'the backup could not be saved',
  'dane były w tym czasie zmieniane w innej karcie':
    'the data was changed in another tab in the meantime',
  'przeglądarka odmówiła zapisu': 'the browser refused to save',
  'sprawdzenie po zapisie nie powiodło się, więc przywrócono poprzedni zapis':
    'the check after saving failed, so the previous data was restored',
  'pamięć przeglądarki jest niedostępna': "the browser's storage is unavailable",
  '{name}: zapisane dane są uszkodzone albo pochodzą z innej wersji aplikacji. Nie zostały zmienione.':
    '{name}: the saved data is damaged or comes from another version of the app. It was not changed.',
  'brakuje miejsca w pamięci przeglądarki na kopię zapasową. Zwolnij miejsce i spróbuj ponownie':
    "there is not enough space in the browser's storage for the backup. Free up some space and try again",
  '{value}. Spróbuj ponownie': '{value}. Try again',
  '{name}: dane nie zostały zaktualizowane do nowego formatu ({why}). Można je przeglądać, ale zapisywanie zmian w tej części jest wstrzymane. Nic nie zostało usunięte.':
    '{name}: the data was not updated to the new format ({why}). You can view it, but saving changes in this part is paused. Nothing was deleted.',
  'Aktualizacja danych w przeglądarce': 'Updating data in the browser',
  'Dane w przeglądarce wymagają uwagi': 'Data in the browser needs attention',
  'Spróbuj ponownie': 'Try again',
  'Pigoowa to narzędzie organizacyjne. Nie udziela porad medycznych i nie zastępuje zaleceń lekarza. Harmonogramy ustawiasz samodzielnie.':
    "Pigoowa is an organising tool. It gives no medical advice and does not replace your doctor's instructions. You set your own schedules.",
  'Prywatność i dane': 'Privacy and data',
  Anuluj: 'Cancel',
  'Zamknij okno': 'Close window',
  'Coś poszło nie tak': 'Something went wrong',
  'Ładowanie…': 'Loading…',
  'Wpisz godzinę w formacie GG:MM, na przykład 07:30.':
    'Enter the time as HH:MM, for example 07:30.',
  'Taka godzina nie istnieje. Wpisz godzinę od 00:00 do 23:59.':
    'That time does not exist. Enter a time from 00:00 to 23:59.',
  'np. 07:30': 'e.g. 07:30',
  Zegar: 'Clock',
  'Ustaw {quick}': 'Set {quick}',
  'Status tej wizyty został w międzyczasie zmieniony (być może w innej karcie), a z odbytej od razu na odwołaną nie można przejść. Nic nie zmieniono, a widok został odświeżony.':
    'The status of this visit was changed in the meantime (possibly in another tab), and a completed visit cannot go straight to cancelled. Nothing was changed and the view was refreshed.',
  'Miejsce:': 'Place:',
  'Notatki:': 'Notes:',
  'Termin tej wizyty minął. Oznacz, czy się odbyła, czy została odwołana. Aplikacja nie zmienia tego sama.':
    'The time of this visit has passed. Mark whether it took place or was cancelled. The app does not change this by itself.',
  'Oznacz jako odbytą': 'Mark as completed',
  'Oznacz jako odwołaną': 'Mark as cancelled',
  'Przywróć jako zaplanowaną': 'Restore as scheduled',
  'Edytuj wizytę: {context}': 'Edit visit: {context}',
  Edytuj: 'Edit',
  'Usuń trwale…: {context}': 'Delete permanently…: {context}',
  'Usuń trwale…': 'Delete permanently…',
  'Pola oznaczone': 'Fields marked with',
  gwiazdką: 'an asterisk',
  'są wymagane. Wymagane jest też wpisanie lekarza lub specjalizacji (wystarczy jedno z nich).':
    'are required. You also need to enter a doctor or a specialty (one of them is enough).',
  Lekarz: 'Doctor',
  'na przykład dr Nowak': 'for example Dr Smith',
  Specjalizacja: 'Specialty',
  'na przykład kardiolog': 'for example cardiologist',
  'Data wizyty': 'Visit date',
  'Godzina wizyty': 'Visit time',
  'Wpisz na przykład 1030 albo 10:30, wybierz jedną z podpowiedzianych albo z zegara.':
    'Type, for example 1030 or 10:30, pick one of the suggestions or use the clock.',
  'Wybierz z zegara godzinę wizyty': 'Pick the visit time from the clock',
  'Popularne godziny wizyty': 'Common visit times',
  'Tej nocy zegary cofają się, więc ta godzina występuje dwa razy. Zapiszemy ją jako wcześniejszą z nich.':
    'The clocks go back tonight, so this time happens twice. We will save it as the earlier one.',
  Miejsce: 'Place',
  'Opcjonalnie.': 'Optional.',
  Notatki: 'Notes',
  'Opcjonalnie. Nie wpisuj więcej danych, niż potrzebujesz.':
    'Optional. Do not enter more data than you need.',
  'Nie zapisano wizyty': 'The visit was not saved',
  'Zapisywanie…': 'Saving…',
  Wizyta: 'Visit',
  'Wpisz lekarza lub specjalizację (wystarczy jedno z nich).':
    'Enter a doctor or a specialty (one of them is enough).',
  'Wybierz poprawną datę wizyty.': 'Choose a valid visit date.',
  'Wpisz godzinę wizyty w formacie GG:MM, na przykład 10:30.':
    'Enter the visit time as HH:MM, for example 10:30.',
  'Tej godziny nie ma w wybranym dniu z powodu zmiany czasu. Wybierz inną godzinę.':
    'That time does not exist on the chosen day because of the clock change. Choose another time.',
  'Nazwa lekarza może mieć najwyżej {doctorName} znaków.':
    "The doctor's name can be at most {doctorName} characters.",
  'Specjalizacja może mieć najwyżej {specialty} znaków.':
    'The specialty can be at most {specialty} characters.',
  'Miejsce może mieć najwyżej {location} znaków.':
    'The place can be at most {location} characters.',
  'Notatki mogą mieć najwyżej {notes} znaków.': 'Notes can be at most {notes} characters.',
  Zaplanowana: 'Scheduled',
  'Do potwierdzenia': 'To confirm',
  Odwołana: 'Cancelled',
  'Odbyła się': 'Took place',
  leku: 'medicine',
  leków: 'medicines',
  lek: 'medicine',
  leki: 'medicines',
  'Zarządzaj lekami': 'Manage medicines',
  'Zapasy leków': 'Medicine stock',
  'Wczytywanie zapasów…': 'Loading stock…',
  'Nie udało się wczytać zapasów': 'Could not load the stock',
  'Brak leków': 'No medicines',
  'Dodaj lek i wpisz jego zapas, aby zobaczyć tu szacunek.':
    'Add a medicine and enter its stock to see an estimate here.',
  'Nie można jeszcze oszacować zapasu': 'Stock cannot be estimated yet',
  'Żaden lek nie ma obliczalnego szacunku. Wpisz zapas w edycji leku (w tej samej jednostce co dawka), aby zobaczyć go tutaj.':
    'No medicine has an estimate that can be calculated. Enter the stock when editing a medicine (in the same unit as the dose) to see it here.',
  'Niski zapas: {count} {medications}. Szacunek wystarczy na mniej niż {days} dni.':
    'Low stock: {count} {medications}. The estimate lasts for less than {days} days.',
  'Niski zapas: {count} {medications}. Dla leków z własnym progiem ostrzegamy, gdy zapas jest na poziomie progu lub poniżej, dla pozostałych, gdy wystarczy na mniej niż {days} dni.':
    'Low stock: {count} {medications}. For medicines with their own threshold we warn when the stock is at or below the threshold, for the others when it lasts for less than {days} days.',
  'To szacunek na podstawie wpisanego zapasu i zapisanych przyjętych dawek, a nie gwarancja, że lek jest dostępny. Najpierw leki, które skończą się najszybciej.':
    'This is an estimate based on the stock you entered and the doses recorded as taken, not a guarantee that the medicine is available. The ones that will run out first are listed first.',
  'Uzupełnij zapas': 'Restock',
  'Dla {unavailableCount} {pluralize} nie można policzyć szacunku (brak wpisanego zapasu, różne jednostki albo brak harmonogramu); nie są tu pokazane.':
    'An estimate cannot be calculated for {unavailableCount} {pluralize} (no stock entered, different units or no schedule); they are not shown here.',
  'Dzisiejsze dawki': "Today's doses",
  'Wczytywanie dzisiejszych dawek…': "Loading today's doses…",
  'Nie udało się wczytać dzisiejszych dawek': "Could not load today's doses",
  'Nie dodano jeszcze żadnego leku': 'No medicine added yet',
  'Dodaj lek i jego godziny przyjmowania, a dzisiejsze dawki pojawią się tutaj.':
    "Add a medicine and its times, and today's doses will appear here.",
  'Na dziś nie zaplanowano żadnych dawek': 'No doses planned for today',
  'Żaden lek nie ma dziś godzin przyjmowania. Mogły się skończyć albo jeszcze się nie zacząć.':
    'No medicine has dose times today. They may have ended or not started yet.',
  'Przyjęte:': 'Taken:',
  '. Pominięte:': '. Skipped:',
  '. Bez zapisu:': '. Not recorded:',
  '. Razem dziś:': '. Total today:',
  'Wszystkie dawki': 'All doses',
  wizyta: 'visit',
  wizyty: 'visits',
  wizyt: 'visits',
  'Najbliższe wizyty': 'Upcoming visits',
  'Wczytywanie wizyt…': 'Loading visits…',
  'Nie udało się wczytać wizyt': 'Could not load visits',
  'Nie dodano jeszcze żadnej wizyty': 'No visit added yet',
  'Dodaj wizytę u lekarza, a najbliższe terminy pojawią się tutaj.':
    "Add a doctor's visit and the nearest appointments will appear here.",
  '{elapsedLabel}: {needsConfirmation} {pluralize}. Termin minął, a nie oznaczono, czy się odbyła.':
    '{elapsedLabel}: {needsConfirmation} {pluralize}. The time has passed and it was not marked whether it took place.',
  Potwierdź: 'Confirm',
  'Brak nadchodzących wizyt': 'No upcoming visits',
  'Nie masz zaplanowanych wizyt. Dodaj nową, gdy poznasz termin.':
    'You have no scheduled visits. Add one when you know the date.',
  Pokazano: 'Showing',
  z: 'of',
  'nadchodzących wizyt.': 'upcoming visits.',
  'Wszystkie wizyty': 'All visits',
  'Nie można zapisać dawki z przyszłego dnia.': 'A dose from a future day cannot be recorded.',
  'Ta dawka ma nieprawidłową ilość lub jednostkę, więc nie można jej zapisać. Popraw lek i spróbuj ponownie.':
    'This dose has an invalid amount or unit, so it cannot be recorded. Fix the medicine and try again.',
  'Ta dawka ma już zapis z innym statusem (być może zmieniony w innej karcie). Nic nie zostało nadpisane, a widok został odświeżony.':
    'This dose already has a record with a different status (possibly changed in another tab). Nothing was overwritten and the view was refreshed.',
  'Zapis tej dawki już nie istnieje (być może został cofnięty w innej karcie). Nic nie zostało zmienione, a widok został odświeżony.':
    'The record of this dose no longer exists (possibly undone in another tab). Nothing was changed and the view was refreshed.',
  'Dla tej dawki zapisano kilka wpisów. Aplikacja niczego nie zmieniła, żeby nie usunąć niewłaściwego.':
    'This dose has several records. The app changed nothing so as not to remove the wrong one.',
  'Wpisz ilość większą od zera, na przykład 1 lub 0,5 (do 3 miejsc po przecinku).':
    'Enter an amount greater than zero, for example 1 or 0.5 (up to 3 decimal places).',
  'Notatka może mieć najwyżej 500 znaków.': 'A note can be at most 500 characters.',
  'Ilość i notatkę można zapisać tylko przy dawce przyjętej.':
    'The amount and note can only be saved for a dose that was taken.',
  'Zapis tej dawki zmienił się w międzyczasie (być może w innej karcie). Nic nie zostało nadpisane, a widok został odświeżony.':
    'The record of this dose changed in the meantime (possibly in another tab). Nothing was overwritten and the view was refreshed.',
  Dziś: 'Today',
  Jutro: 'Tomorrow',
  Wczoraj: 'Yesterday',
  'Wybór dnia': 'Choose a day',
  'Wybrany dzień': 'Chosen day',
  'Poprzedni dzień': 'Previous day',
  'Następny dzień': 'Next day',
  'Przejdź do dnia': 'Go to day',
  'Zamknij komunikat': 'Close message',
  'Usunięty lek': 'Deleted medicine',
  'Przyjęto:': 'Taken:',
  'Planowano:': 'Planned:',
  'Zapisana dawka:': 'Recorded dose:',
  Zapisano: 'Recorded',
  'Notatka:': 'Note:',
  'Poza aktualnym harmonogramem': 'Outside the current schedule',
  'Następna dawka bez zapisu': 'Next dose not recorded',
  ', zapisano': ', recorded',
  '(obecnie w harmonogramie:': '(currently in the schedule:',
  'Planowano wtedy:': 'Planned at the time:',
  'Obecnie w harmonogramie:': 'Currently in the schedule:',
  'Oznacz jako przyjętą': 'Mark as taken',
  'Oznacz jako pominiętą': 'Mark as skipped',
  'Przyjęto inną ilość…': 'Took a different amount…',
  'Przyjęto inną ilość': 'Took a different amount',
  'Zmień na pominiętą': 'Change to skipped',
  'Cofnij zapis': 'Undo record',
  'Zmień ilość lub notatkę': 'Change amount or note',
  'Zmień na przyjętą': 'Change to taken',
  'Notatka może mieć najwyżej {max} znaków.': 'A note can be at most {max} characters.',
  'Wpisz, ile leku faktycznie zostało przyjęte. Zapisujemy to, co się wydarzyło, obok planu: aplikacja niczego nie ocenia, nie podpowiada dawki i nie zmienia harmonogramu.':
    'Enter how much was actually taken. We record what happened next to the plan: the app does not judge anything, suggest a dose or change the schedule.',
  'Zaplanowano:': 'Planned:',
  '. Plan zostaje taki, jaki był.': '. The plan stays as it was.',
  'Ile przyjęto': 'How much was taken',
  'W jednostce dawki: {trim}. Może być więcej albo mniej niż w planie.':
    'In the dose unit: {trim}. It can be more or less than planned.',
  'Notatka (opcjonalnie)': 'Note (optional)',
  'Na przykład powód innej ilości, jeśli chcesz go zapamiętać. Nie wpisuj więcej danych, niż potrzebujesz. Do {max} znaków.':
    'For example the reason for a different amount, if you want to remember it. Do not enter more data than you need. Up to {max} characters.',
  'Zmień ilość lub notatkę: {context}': 'Change amount or note: {context}',
  'Przyjęto inną ilość: {context}': 'Took a different amount: {context}',
  'Zapisz zmiany': 'Save changes',
  'Zapisz jako przyjętą': 'Save as taken',
  'Ten zapis został w międzyczasie zmieniony (być może w innej karcie), więc nic nie usunięto. Widok został odświeżony.':
    'This record was changed in the meantime (possibly in another tab), so nothing was deleted. The view was refreshed.',
  'Ten zapis należy teraz do aktualnego harmonogramu, więc nic nie usunięto. Cofnij go w widoku dnia.':
    'This record now belongs to the current schedule, so nothing was deleted. Undo it in the day view.',
  'Dla tej dawki zapisano kilka wpisów. Aplikacja niczego nie usunęła, żeby nie skasować niewłaściwego.':
    'This dose has several records. The app deleted nothing so as not to remove the wrong one.',
  'Przyjęto zgodnie z planem: {planned}.': 'Taken as planned: {planned}.',
  'Przyjęto {formatAmount}, planowano {planned}.': 'Took {formatAmount}, planned {planned}.',
  'Zapisano jako pominiętą: {label}.': 'Recorded as skipped: {label}.',
  'Zapisano jako przyjętą: {label}.': 'Recorded as taken: {label}.',
  'Zapisano jako przyjętą: {label}. {amountsSentence}':
    'Recorded as taken: {label}. {amountsSentence}',
  'Zmieniono zapis: {label} — teraz {status}.': 'Record changed: {label} — now {status}.',
  pominięta: 'skipped',
  przyjęta: 'taken',
  'Ta dawka miała już taki zapis: {label}. Nic nie zmieniono.':
    'This dose already had that record: {label}. Nothing was changed.',
  'Cofnięto zapis: {label}. Dawka jest znów bez zapisu.':
    'Record undone: {label}. The dose is again without a record.',
  'Ta dawka nie miała zapisu: {label}. Nic nie zmieniono.':
    'This dose had no record: {label}. Nothing was changed.',
  'Nie zapisano zmiany': 'The change was not saved',
  'Zapisano zmiany: {label}.': 'Changes saved: {label}.',
  'Ten lek został usunięty, a jego zapis pozostał.':
    'This medicine was deleted, but its record remains.',
  'Zapis dotyczy dnia sprzed daty rozpoczęcia leku.':
    "The record is for a day before the medicine's start date.",
  'Zapis dotyczy dnia po zakończeniu leku.': 'The record is for a day after the medicine ended.',
  'Zapis pochodzi sprzed zmiany harmonogramu.': 'The record is from before the schedule changed.',
  'Zapis pochodzi sprzed zmiany harmonogramu. Obecny obowiązuje od {formatLocalDay}.':
    'The record is from before the schedule changed. The current one applies from {formatLocalDay}.',
  'Obecny harmonogram nie ma dawki o tej godzinie.':
    'The current schedule has no dose at this time.',
  Przyjęta: 'Taken',
  Pominięta: 'Skipped',
  'Nie zapisano': 'Not recorded',
  'Ostatni dzień przyjmowania': 'Last day of taking',
  'Od następnego dnia lek nie będzie już planowany.':
    'From the next day the medicine will no longer be scheduled.',
  'Zakończyć lek?': 'End this medicine?',
  'Zakończyć lek „{name}”?': 'End the medicine “{name}”?',
  'Zakończ lek': 'End medicine',
  'Lek zniknie z harmonogramu po wybranym dniu. Historia przyjmowania zostanie zachowana.':
    'The medicine will disappear from the schedule after the chosen day. The intake history will be kept.',
  ' Dane mogą być niespójne: odśwież stronę i sprawdź listę leków.':
    ' The data may be inconsistent: refresh the page and check the list of medicines.',
  Aktywny: 'Active',
  Zaplanowany: 'Scheduled',
  Zakończony: 'Ended',
  'Od {formatLocalDay}': 'From {formatLocalDay}',
  '{from}, bez daty zakończenia': '{from}, no end date',
  '{from}, do {formatLocalDay}': '{from}, until {formatLocalDay}',
  Przykład: 'Example',
  Okres: 'Period',
  Postać: 'Form',
  'Moc (informacja)': 'Strength (information)',
  'Moc jest tylko informacją z opakowania: nie wpływa na dawkę ani na zapas.':
    'The strength is only information from the package: it does not affect the dose or the stock.',
  Dawkowanie: 'Dosage',
  'Brak harmonogramu': 'No schedule',
  'Jednostka spoza listy': 'Unit not on the list',
  'Jednostka „': 'The unit “',
  '” została zapisana wcześniej i nie ma jej na liście dla tej postaci. Zostaje bez zmian.':
    '” was saved earlier and is not on the list for this form. It stays unchanged.',
  'Obecny harmonogram obowiązuje od': 'The current schedule applies from',
  'Zapas (szacunek)': 'Stock (estimate)',
  Szczegóły: 'Details',
  'Zapisz stratę': 'Record a loss',
  'Zacznij śledzić zapas': 'Start tracking stock',
  'Od {formatLocalDay}, bez daty zakończenia': 'From {formatLocalDay}, no end date',
  'Od {formatLocalDay}, do {formatLocalDay2}': 'From {formatLocalDay}, until {formatLocalDay2}',
  'Nie ustawiono własnego progu. Ostrzegamy, gdy zapasu wystarczy na mniej niż {days} dni.':
    'No own threshold set. We warn when the stock lasts for less than {days} days.',
  'Własny próg ({threshold}) jest w innej jednostce niż zapas ({stockUnit}), więc nie jest stosowany. Nie przeliczamy jednostek: obowiązuje reguła „mniej niż {days} dni”. Edytuj lek i wpisz próg ponownie w jednostce zapasu.':
    'The own threshold ({threshold}) is in a different unit than the stock ({stockUnit}), so it is not used. We do not convert units: the rule “less than {days} days” applies. Edit the medicine and enter the threshold again in the stock unit.',
  'Własny próg: {threshold}. Ostrzegamy, gdy szacowany zapas jest na poziomie progu lub poniżej.':
    'Own threshold: {threshold}. We warn when the estimated stock is at or below the threshold.',
  Informacje: 'Information',
  Status: 'Status',
  'Nie wybrano': 'Not chosen',
  'Nie podano': 'Not given',
  'Brak notatek': 'No notes',
  'Brak harmonogramu.': 'No schedule.',
  Jednostki: 'Units',
  'Jednostka dawki': 'Dose unit',
  'Jednostka zapasu': 'Stock unit',
  'Nie śledzisz zapasu': 'You are not tracking stock',
  'Jednostka spoza listy została zapisana wcześniej i nie ma jej na liście dla postaci leku. Zostaje bez zmian i nie jest przeliczana.':
    'The unit not on the list was saved earlier and is not on the list for this form of medicine. It stays unchanged and is not converted.',
  Zapas: 'Stock',
  'Zapisane przyjęcia i straty przekraczają zapas, więc zapas mógł skończyć się wcześniej, niż pokazuje szacunek.':
    'The recorded doses and losses exceed the stock, so the stock may have run out earlier than the estimate shows.',
  'Edytuj zapas i próg': 'Edit stock and threshold',
  'Lek jest zakończony, więc nie uzupełniamy jego zapasu.':
    'The medicine has ended, so we do not restock it.',
  'Uzupełnienie wymaga policzonego zapasu, do którego można dodać. Zacznij go śledzić: policz, ile masz, albo zacznij od nowego opakowania.':
    'A restock needs a counted stock to add to. Start tracking it: count what you have, or start from a new package.',
  'Historia zdarzeń zapasu': 'Stock event history',
  'Nie udało się wczytać historii zdarzeń zapasu. Odśwież stronę i spróbuj ponownie.':
    'Could not load the stock event history. Refresh the page and try again.',
  'Uzupełnienia i straty zapasu, od najnowszego. Cofnięte zdarzenie zostaje na liście i nie zmienia szacunku. Zdarzenia sprzed ostatniego liczenia zapasu są zachowane, ale nie są wliczane.':
    'Restocks and losses, newest first. An undone event stays on the list and does not change the estimate. Events from before the last stock count are kept but not counted.',
  'są wymagane.': 'are required.',
  'Nazwa leku': 'Medicine name',
  'Postać leku': 'Form of the medicine',
  'Opcjonalnie. Po wybraniu postaci podpowiemy jednostki z listy. Zmiana postaci nie zmienia zapisanych jednostek.':
    'Optional. Once you choose a form, we will suggest units from a list. Changing the form does not change the saved units.',
  'Na przykład: tabletka lub ml. Wybierz postać leku, jeśli wolisz wybrać jednostkę z listy.':
    'For example: tablet or ml. Choose the form of the medicine if you prefer to pick the unit from a list.',
  'Ta jednostka jest zapisana przy leku, ale nie ma jej na liście dla wybranej postaci. Możesz ją zostawić. Gdy zapiszesz inną jednostkę, nie będzie już można do niej wrócić.':
    'This unit is saved with the medicine but is not on the list for the chosen form. You can keep it. Once you save another unit, you cannot go back to it.',
  'Wybierz jednostkę z listy dla wybranej postaci.':
    'Choose a unit from the list for the chosen form.',
  'Wybierz jednostkę': 'Choose a unit',
  'Data rozpoczęcia': 'Start date',
  'Aktualny zapas': 'Current stock',
  'Opcjonalnie. Wpisz, ile leku masz teraz, w jednostce zapasu.':
    'Optional. Enter how much of the medicine you have now, in the stock unit.',
  'Opcjonalnie. Wpisz, ile leku masz teraz, w jednostce: {stockUnit}. Zostaw puste, jeśli nie chcesz śledzić zapasu.':
    'Optional. Enter how much of the medicine you have now, in the unit: {stockUnit}. Leave empty if you do not want to track stock.',
  'Zostaw puste, aby liczyć w jednostce dawki.': 'Leave empty to count in the dose unit.',
  'Ta jednostka zapasu jest zapisana przy leku, ale nie ma jej na liście dla wybranej postaci. Możesz ją zostawić. Gdy zapiszesz inną jednostkę, nie będzie już można do niej wrócić.':
    'This stock unit is saved with the medicine but is not on the list for the chosen form. You can keep it. Once you save another unit, you cannot go back to it.',
  'Domyślnie taka sama jak jednostka dawki.': 'By default the same as the dose unit.',
  'Jak jednostka dawki: {doseUnit}': 'Same as the dose unit: {doseUnit}',
  'Taka jak jednostka dawki': 'Same as the dose unit',
  'Taka jak jednostka dawki ({doseUnit})': 'Same as the dose unit ({doseUnit})',
  'Zapas jest liczony w jednostce „{stockUnit}”, a dawka w jednostce „{doseUnit}”. Nie przeliczamy jednostek, więc szacunek zapasu nie będzie dostępny. Wybierz tę samą jednostkę, jeśli chcesz go widzieć.':
    'The stock is counted in the unit “{stockUnit}” and the dose in the unit “{doseUnit}”. We do not convert units, so the stock estimate will not be available. Choose the same unit if you want to see it.',
  'Więcej opcji (nieobowiązkowe)': 'More options (optional)',
  'Moc leku (opcjonalnie)': 'Strength of the medicine (optional)',
  'Na przykład 500 mg, tak jak jest napisane na opakowaniu. To tylko informacja: nie zmienia dawki ani zapasu i nie jest używana w żadnych obliczeniach.':
    'For example 500 mg, as written on the package. This is only information: it does not change the dose or the stock and is not used in any calculation.',
  'Moc: liczba': 'Strength: number',
  'Moc: jednostka': 'Strength: unit',
  'Data zakończenia': 'End date',
  'Ostatni dzień przyjmowania. Zostaw puste, jeśli lek nie ma daty zakończenia.':
    'The last day of taking. Leave empty if the medicine has no end date.',
  'Własny próg niskiego zapasu': 'Own low-stock threshold',
  'Opcjonalnie. Ostrzeżenie „Niski zapas” pojawi się, gdy szacowany zapas będzie równy progowi lub mniejszy, w jednostce zapasu. Bez progu ostrzegamy, gdy zapasu wystarczy na mniej niż 7 dni.':
    'Optional. The “Low stock” warning will appear when the estimated stock is equal to or below the threshold, in the stock unit. Without a threshold we warn when the stock lasts for less than 7 days.',
  'Opcjonalnie. Ostrzeżenie „Niski zapas” pojawi się, gdy szacowany zapas będzie równy progowi lub mniejszy, w jednostce zapasu: {unit}. Bez progu ostrzegamy, gdy zapasu wystarczy na mniej niż 7 dni.':
    'Optional. The “Low stock” warning will appear when the estimated stock is equal to or below the threshold, in the stock unit: {unit}. Without a threshold we warn when the stock lasts for less than 7 days.',
  'Próg jest zapisany w jednostce „{thresholdUnit}”, a zapas jest liczony w jednostce „{stockUnit}”. Nie przeliczamy jednostek, więc próg nie działa i obowiązuje reguła 7 dni.':
    'The threshold is saved in the unit “{thresholdUnit}” and the stock is counted in the unit “{stockUnit}”. We do not convert units, so the threshold does not work and the 7-day rule applies.',
  'Licz ten próg w jednostce zapasu:': 'Count this threshold in the stock unit:',
  'Nie zapisano leku': 'The medicine was not saved',
  '{message} Dane mogą być niespójne: odśwież stronę i sprawdź listę leków.':
    '{message} The data may be inconsistent: refresh the page and check the list of medicines.',
  'Godziny przyjmowania': 'Times of taking',
  'Dla każdej godziny wpisz dawkę. Najpierw podaj jednostkę dawki.':
    'Enter a dose for each time. First give the dose unit.',
  'Dla każdej godziny wpisz dawkę w jednostce: {doseUnit}.':
    'Enter a dose for each time, in the unit: {doseUnit}.',
  'Godzinę wpisz (na przykład 0730 albo 7:30), wybierz jedną z podpowiedzianych albo z zegara. Harmonogram ustawiasz samodzielnie. Nie zastępuje zaleceń lekarza.':
    "Enter the time (for example 0730 or 7:30), pick one of the suggestions or use the clock. You set the schedule yourself. It does not replace your doctor's instructions.",
  'Godzina {number}': 'Time {number}',
  'Wybierz z zegara godzinę {number}': 'Pick time {number} from the clock',
  'Popularne godziny dla pozycji {number}': 'Common times for entry {number}',
  'Dawka {number}': 'Dose {number}',
  'Ile przyjmujesz: {doseUnit}?': 'How much do you take: {doseUnit}?',
  'Usuń godzinę': 'Remove time',
  'Dodaj godzinę': 'Add time',
  'Jak liczymy szacunkowy zapas?': 'How do we estimate the stock?',
  'To szacunek, a nie dokładny stan. Zaczynamy od ilości wpisanej w edycji leku i odejmujemy dawki':
    'This is an estimate, not an exact count. We start from the amount entered when editing the medicine and subtract the doses',
  przyjęte: 'taken',
  ', które zapisano po wpisaniu zapasu.': ', recorded after the stock was entered.',
  'Dawki pominięte nie zmniejszają zapasu.': 'Skipped doses do not reduce the stock.',
  'Dawki zaplanowane, ale niezapisane, też go nie zmniejszają.':
    'Doses that are scheduled but not recorded do not reduce it either.',
  'Jeśli zapomnisz zapisać przyjętą dawkę, szacunek będzie zbyt optymistyczny.':
    'If you forget to record a dose you took, the estimate will be too optimistic.',
  'Liczy się moment zapisania dawki w aplikacji, a nie jej godzina w harmonogramie. Dawka zapisana po wpisaniu zapasu zmniejsza go, nawet jeśli dotyczy wcześniejszej godziny. Zmiana statusu zapisanej dawki liczy się jak nowy zapis.':
    'What counts is the moment the dose was recorded in the app, not its time in the schedule. A dose recorded after the stock was entered reduces it, even if it refers to an earlier time. Changing the status of a recorded dose counts as a new record.',
  'Jeśli wpisany zapas już uwzględnia daną dawkę, wpisz aktualną ilość ponownie w edycji leku: liczenie zacznie się od nowa.':
    'If the stock you entered already includes a given dose, enter the current amount again when editing the medicine: counting will start over.',
  'Jednostek nie przeliczamy. Gdy jednostka zapasu różni się od jednostki dawki, szacunek jest niedostępny i podajemy powód.':
    'We do not convert units. When the stock unit differs from the dose unit, the estimate is unavailable and we give the reason.',
  'Bez wpisanego zapasu nie pokazujemy żadnej liczby, a nie „0”.':
    'Without an entered stock we show no number, not “0”.',
  'zapas nie został policzony.': 'the stock has not been counted.',
  'zapisane dane zapasu są nieprawidłowe.': 'the saved stock data is invalid.',
  'lek został zakończony.': 'the medicine has ended.',
  'lek nie ma harmonogramu.': 'the medicine has no schedule.',
  'jednostka zapasu różni się od jednostki dawki. Edytuj lek i wpisz zapas ponownie.':
    'the stock unit differs from the dose unit. Edit the medicine and enter the stock again.',
  'Obliczanie zapasu…': 'Calculating stock…',
  'Szacunek niedostępny: nie udało się wczytać historii przyjmowania lub zdarzeń zapasu, z których się go liczy.':
    'Estimate unavailable: the intake history or stock events it is calculated from could not be loaded.',
  'Szacunek niedostępny:': 'Estimate unavailable:',
  'Zapas wyczerpany ({amount}).': 'Stock used up ({amount}).',
  'Pozostało ok. {amount}, wystarczy na {period}.': 'About {amount} left, enough for {period}.',
  'mniej niż 1 dzień': 'less than 1 day',
  'ok. {days} {unit}': 'about {days} {unit}',
  dzień: 'day',
  dni: 'days',
  'od nowego opakowania': 'from a new package',
  'Niski zapas': 'Low stock',
  'To ostrzeżenie dotyczy liczenia od nowego opakowania, bez wcześniejszej pozostałości.':
    'This warning refers to counting from a new package, without any earlier remainder.',
  'Zapas jest na poziomie Twojego progu (': 'The stock is at your threshold (',
  ') lub poniżej.': ') or below.',
  Tabletki: 'Tablets',
  Kapsułki: 'Capsules',
  'Płyn (syrop, roztwór)': 'Liquid (syrup, solution)',
  Krople: 'Drops',
  'Zastrzyki, ampułki': 'Injections, ampoules',
  Saszetki: 'Sachets',
  Plastry: 'Patches',
  Czopki: 'Suppositories',
  Inhalator: 'Inhaler',
  'Inna postać': 'Other form',
  'dotychczasowa, spoza listy': 'previous, not on the list',
  'Wpisz nazwę leku.': 'Enter the name of the medicine.',
  'Nazwa może mieć najwyżej {name} znaków.': 'The name can be at most {name} characters.',
  'Wybierz lub wpisz jednostkę dawki, na przykład tabletka lub ml.':
    'Choose or enter the dose unit, for example tablet or ml.',
  'Jednostka może mieć najwyżej {doseUnit} znaków.':
    'The unit can be at most {doseUnit} characters.',
  'Wybierz postać leku z listy albo zostaw „Nie wybrano”.':
    'Choose a form from the list or leave “Not chosen”.',
  'Wpisz moc jako liczbę większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.':
    'Enter the strength as a number greater than zero (up to 3 decimal places) or leave the field empty.',
  'Wpisz liczbę mocy albo usuń jej jednostkę.': 'Enter the strength number or remove its unit.',
  'Wybierz jednostkę mocy, na przykład mg.': 'Choose the strength unit, for example mg.',
  'Wybierz jednostkę mocy z listy.': 'Choose the strength unit from the list.',
  'Jednostka zapasu może mieć najwyżej {doseUnit} znaków.':
    'The stock unit can be at most {doseUnit} characters.',
  'Wpisz próg jako liczbę równą lub większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.':
    'Enter the threshold as a number equal to or greater than zero (up to 3 decimal places) or leave the field empty.',
  'Próg dotyczy zapasu. Wpisz najpierw aktualny zapas albo usuń próg.':
    'The threshold refers to the stock. First enter the current stock or remove the threshold.',
  'Wybierz poprawną datę rozpoczęcia.': 'Choose a valid start date.',
  'Wybierz poprawną datę zakończenia albo zostaw pole puste.':
    'Choose a valid end date or leave the field empty.',
  'Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.':
    'The end date cannot be earlier than the start date.',
  'Dodaj co najmniej jedną godzinę przyjmowania.': 'Add at least one time of taking.',
  'Ta godzina jest już na liście. Każda godzina może wystąpić tylko raz.':
    'This time is already on the list. Each time can appear only once.',
  'Wpisz dawkę większą od zera, na przykład 1 lub 0,5 (do 3 miejsc po przecinku).':
    'Enter a dose greater than zero, for example 1 or 0.5 (up to 3 decimal places).',
  'Wpisz zapas jako liczbę równą lub większą od zera (do 3 miejsc po przecinku) albo zostaw pole puste.':
    'Enter the stock as a number equal to or greater than zero (up to 3 decimal places) or leave the field empty.',
  'Włącz przypomnienia o lekach': 'Turn on medicine reminders',
  'Nie teraz': 'Not now',
  'Włącz powiadomienia': 'Turn on notifications',
  'Włącz dokładne alarmy': 'Turn on exact alarms',
  'Pigoowa przypomni Ci o lekach, wizytach u lekarza i kończących się zapasach. Do tego potrzebuje Twojej zgody na powiadomienia.':
    "Pigoowa will remind you about your medicines, doctor's visits and low stock. For this it needs your permission to send notifications.",
  'Żeby leki były przypominane co do minuty, telefon musi pozwolić aplikacji na dokładne alarmy. Włącz tam przełącznik przy Pigoowa.':
    'For medicines to be reminded to the minute, the phone must allow the app to use exact alarms. Turn on the switch next to Pigoowa there.',
  'Telefon odpowiedział błędem:': 'The phone answered with an error:',
  'Czas na lek: {medicationName}': 'Time for your medicine: {medicationName}',
  '{formatAmount}, godz. {time}.': '{formatAmount}, at {time}.',
  'Jutro wizyta u lekarza': "Doctor's visit tomorrow",
  'Wizyta u lekarza za godzinę': "Doctor's visit in an hour",
  'Kończy się zapas leku': 'A medicine is running low',
  'Kończą się zapasy leków': 'Medicines are running low',
  '{join}. To szacunek, sprawdź opakowania.': '{join}. This is an estimate, check the packages.',
  '{name} — zapas może być już wyczerpany': '{name} — the stock may already be used up',
  '{name} — starczy na około {daysRemaining} {days}':
    '{name} — enough for about {daysRemaining} {days}',
  'telefon nie odpowiedział na pytanie o uprawnienia':
    'the phone did not answer the permission question',
  'Wybierz, jak zaczynasz: policzyłem, ile mam, albo zaczynam od nowego opakowania.':
    'Choose how you are starting: I counted what I have, or I am starting a new package.',
  'Wpisz ilość. Puste pole nie oznacza zera: jeśli nic nie masz, wpisz 0 (przy wyborze „policzyłem”).':
    'Enter the amount. An empty field does not mean zero: if you have nothing, enter 0 (when choosing “I counted”).',
  'Wpisz ilość jako liczbę równą lub większą od zera (do 3 miejsc po przecinku).':
    'Enter the amount as a number equal to or greater than zero (up to 3 decimal places).',
  'Nowe opakowanie musi zawierać więcej niż zero.': 'A new package must contain more than zero.',
  'Ten lek ma już policzony zapas.': 'This medicine already has a counted stock.',
  'Ten lek jest zakończony, więc nie zaczynamy śledzić jego zapasu.':
    'This medicine has ended, so we do not start tracking its stock.',
  'Policzyłem, ile mam teraz': 'I counted what I have now',
  'Wpisz, ile leku masz w tej chwili. Wpisane 0 oznacza, że nic nie zostało.':
    'Enter how much of the medicine you have right now. Entering 0 means nothing is left.',
  'Zaczynam od nowego opakowania': 'I am starting a new package',
  'Wpisz, ile jest w nowym opakowaniu. Wcześniejszej pozostałości nie uwzględniamy, więc zapas może być większy, niż pokażemy.':
    'Enter how much is in the new package. We do not include any earlier remainder, so the stock may be larger than we show.',
  'Ile jest w nowym opakowaniu': 'How much is in the new package',
  'Ile masz teraz': 'How much you have now',
  Ilość: 'Amount',
  'Bez policzonego zapasu nie pokazujemy żadnej liczby. Wybierz jeden ze sposobów i wpisz ilość. Nic nie jest zapisywane, dopóki nie potwierdzisz.':
    'Without a counted stock we show no number. Choose one of the options and enter the amount. Nothing is saved until you confirm.',
  'Jak zaczynasz śledzić zapas?': 'How do you start tracking the stock?',
  'W jednostce dawki: {unit}. Jednostek nie przeliczamy.':
    'In the dose unit: {unit}. We do not convert units.',
  'Zacznij śledzić zapas: {name}': 'Start tracking stock: {name}',
  ' Dane mogą być niespójne: odśwież stronę i sprawdź zapas leku.':
    " The data may be inconsistent: refresh the page and check the medicine's stock.",
  'Ile dokładasz': 'How much you are adding',
  'Wpisz, ile dokładasz do zapasu. Zapis dostanie dzisiejszą datę i godzinę; wcześniejszych dat nie ustawiamy.':
    "Enter how much you are adding to the stock. The record gets today's date and time; we do not set earlier dates.",
  'Wpisz ilość większą od zera, na przykład 30 lub 0,5 (do 3 miejsc po przecinku).':
    'Enter an amount greater than zero, for example 30 or 0.5 (up to 3 decimal places).',
  'Na przykład skąd pochodzi opakowanie.': 'For example where the package came from.',
  'Ile się zmarnowało': 'How much was wasted',
  'Wpisz, ile leku się zmarnowało, rozlało lub zgubiło. Zmniejszymy o tyle szacowany zapas. To nie jest przyjęcie dawki: żadna dawka nie zostanie zapisana jako przyjęta ani pominięta, a harmonogram się nie zmieni. Zapis dostanie dzisiejszą datę i godzinę.':
    "Enter how much of the medicine was wasted, spilled or lost. We will reduce the estimated stock by that amount. This is not taking a dose: no dose will be recorded as taken or skipped, and the schedule will not change. The record gets today's date and time.",
  'Wpisz ilość większą od zera, na przykład 2 lub 0,5 (do 3 miejsc po przecinku).':
    'Enter an amount greater than zero, for example 2 or 0.5 (up to 3 decimal places).',
  'Na przykład co się stało.': 'For example what happened.',
  'Ten lek nie ma jeszcze policzonego zapasu, więc nie ma co zmieniać. Najpierw zacznij śledzić zapas.':
    'This medicine has no counted stock yet, so there is nothing to change. First start tracking the stock.',
  'Ten lek jest zakończony, więc nie zmieniamy jego zapasu.':
    'This medicine has ended, so we do not change its stock.',
  'W jednostce zapasu: {unit}. Jednostek nie przeliczamy.':
    'In the stock unit: {unit}. We do not convert units.',
  'Ta ilość jest większa niż szacowany zapas (': 'This amount is larger than the estimated stock (',
  '). Zapiszemy ją mimo to, bo to fakt, który się wydarzył, ale zapas będzie pokazany jako wyczerpany. Jeśli szacunek się rozjechał, policz zapas ponownie w edycji leku.':
    '). We will save it anyway, because it is a fact that happened, but the stock will be shown as used up. If the estimate has drifted, count the stock again when editing the medicine.',
  '{noteHint} Nie wpisuj więcej danych, niż potrzebujesz. Do {max} znaków.':
    '{noteHint} Do not enter more data than you need. Up to {max} characters.',
  'Wliczone w szacunek': 'Counted in the estimate',
  Cofnięte: 'Undone',
  'Sprzed ostatniego liczenia, nie wlicza się': 'From before the last count, not counted',
  'Zapas nie jest śledzony, nie wlicza się': 'Stock is not tracked, not counted',
  'Uzupełnienie: dodano {amount}': 'Restock: added {amount}',
  'Strata: odjęto {amount}': 'Loss: subtracted {amount}',
  'Brak zdarzeń zapasu. Uzupełnienie lub strata zapasu pojawi się tutaj.':
    'No stock events. A restock or loss will appear here.',
  Cofnięto: 'Undone',
  '. Zdarzenie zostaje w historii i nie zmienia szacunku.':
    '. The event stays in the history and does not change the estimate.',
  'Cofnij: {kindText}, {when}': 'Undo: {kindText}, {when}',
  Cofnij: 'Undo',
  'Nie śledzisz zapasu.': 'You are not tracking stock.',
  'Liczone od nowego opakowania z': 'Counted from a new package of',
  '. Wcześniejszej pozostałości nie uwzględniamy, więc zapas może być większy.':
    '. We do not include any earlier remainder, so the stock may be larger.',
  Policzono: 'Counted',
  'Uzupełniono zapas leku „{name}”: dodano {amount}.':
    'Restocked the medicine “{name}”: added {amount}.',
  'Zapisano stratę leku „{name}”: odjęto {amount} od zapasu. To nie jest zapis przyjęcia dawki.':
    'Recorded a loss of the medicine “{name}”: {amount} subtracted from the stock. This is not a record of taking a dose.',
  'Zaczęto śledzić zapas leku „{name}” od nowego opakowania: {amount}. Wcześniejszej pozostałości nie uwzględniamy.':
    'Started tracking the stock of “{name}” from a new package: {amount}. We do not include any earlier remainder.',
  'Zaczęto śledzić zapas leku „{name}”: policzono {amount}.':
    'Started tracking the stock of “{name}”: counted {amount}.',
  'Cofnięto zdarzenie zapasu leku „{medicationName}”: {formatAmount}. Zdarzenie zostaje w historii i nie zmienia szacunku.':
    'Undid the stock event of “{medicationName}”: {formatAmount}. The event stays in the history and does not change the estimate.',
  'Cofnąć zdarzenie?': 'Undo the event?',
  'Cofnąć zdarzenie zapasu leku „{medicationName}”?': 'Undo the stock event of “{medicationName}”?',
  'Cofnij zdarzenie': 'Undo event',
  'Zdarzenie przestanie być wliczane w szacunek zapasu, ale zostanie w historii jako cofnięte. Tego nie da się odwrócić.':
    'The event will stop being counted in the stock estimate, but it will stay in the history as undone. This cannot be reversed.',
  'Dodaj wizytę': 'Add visit',
  'Dodano wizytę: {appointmentTitle}.': 'Visit added: {appointmentTitle}.',
  'Podaj lekarza lub specjalizację oraz datę i godzinę wizyty.':
    'Enter a doctor or a specialty, and the date and time of the visit.',
  'Dodaj lek': 'Add medicine',
  'Dodano lek „{name}”.': 'Medicine “{name}” added.',
  'Podaj nazwę, godziny przyjmowania i dawki. Harmonogram ustawiasz samodzielnie.':
    'Enter the name, the times of taking and the doses. You set the schedule yourself.',
  wizytę: 'visit',
  'Nie znaleziono wizyty': 'Visit not found',
  'Ta wizyta została już usunięta (być może w innej karcie). Widok został odświeżony.':
    'This visit has already been deleted (possibly in another tab). The view was refreshed.',
  'Nie zmieniono statusu': 'The status was not changed',
  'Ta wizyta miała już taki status: {describe}. Nic nie zmieniono.':
    'This visit already had that status: {describe}. Nothing was changed.',
  'Oznaczono jako odbytą': 'Marked as completed',
  'Oznaczono jako odwołaną': 'Marked as cancelled',
  'Przywrócono jako zaplanowaną': 'Restored as scheduled',
  ' Jej termin już minął, więc ma status „{label}” na liście Minione.':
    ' Its time has passed, so it has the status “{label}” in the Past list.',
  'Usunięto wizytę: {describe}.': 'Visit deleted: {describe}.',
  'Ta wizyta była już usunięta: {describe}.': 'This visit had already been deleted: {describe}.',
  'Nadchodzące ({count})': 'Upcoming ({count})',
  'Minione ({count})': 'Past ({count})',
  'Nadchodzące i minione wizyty u lekarzy.': "Upcoming and past doctor's visits.",
  'Dodaj pierwszą wizytę, aby zobaczyć tu terminy.':
    'Add your first visit to see appointments here.',
  'Nadchodzące wizyty': 'Upcoming visits',
  'Minione wizyty': 'Past visits',
  'Masz {needsConfirmation} {pluralize} do potwierdzenia na liście minionych.':
    'You have {needsConfirmation} {pluralize} to confirm in the past list.',
  'Zobacz minione wizyty': 'See past visits',
  'Brak minionych wizyt': 'No past visits',
  'Odbyte, odwołane i niepotwierdzone wizyty pojawią się tutaj.':
    'Completed, cancelled and unconfirmed visits will appear here.',
  'Trwale usunąć wizytę?': 'Delete the visit permanently?',
  'Trwale usunąć wizytę „{appointmentTitle}”?':
    'Delete the visit “{appointmentTitle}” permanently?',
  'Usuń wizytę': 'Delete visit',
  'Wizyta zostanie': 'The visit will be',
  'trwale usunięta': 'permanently deleted',
  'z listy. Tej operacji nie można cofnąć.': 'from the list. This cannot be undone.',
  'Jeśli wizyta się nie odbyła albo została odwołana, możesz zamiast usuwać ją oznaczyć jako odwołaną: zostanie na liście minionych wizyt.':
    'If the visit did not take place or was cancelled, you can mark it as cancelled instead of deleting it: it will stay in the list of past visits.',
  'Nie usunięto wizyty.': 'The visit was not deleted.',
  'Dzisiejsze dawki, najbliższe wizyty i zapasy leków.':
    "Today's doses, upcoming visits and medicine stock.",
  zapis: 'record',
  zapisy: 'records',
  zapisów: 'records',
  'Historia przyjmowania': 'Intake history',
  'Usunięto zapis: {medication}, {date}, {time}.': 'Record deleted: {medication}, {date}, {time}.',
  'Nie usunięto zapisu': 'The record was not deleted',
  'Dawki oznaczone jako przyjęte lub pominięte.': 'Doses marked as taken or skipped.',
  'Widok dnia': 'Day view',
  'Wczytywanie historii…': 'Loading history…',
  'Nie udało się wczytać historii': 'Could not load the history',
  'Historia jest pusta': 'The history is empty',
  'Zapisy pojawią się tutaj, gdy oznaczysz dawkę jako przyjętą lub pominiętą.':
    'Records will appear here when you mark a dose as taken or skipped.',
  Filtry: 'Filters',
  'Od dnia': 'From day',
  'Data początkowa jest późniejsza niż końcowa.': 'The start date is later than the end date.',
  'Do dnia': 'To day',
  Lek: 'Medicine',
  'Wszystkie leki': 'All medicines',
  'Wszystkie statusy': 'All statuses',
  Przyjęte: 'Taken',
  Pominięte: 'Skipped',
  'Wyczyść filtry': 'Clear filters',
  'Pominięto nieprawidłowe filtry z adresu strony.':
    'Invalid filters from the page address were ignored.',
  'Brak zapisów': 'No records',
  'Znaleziono {count} {pluralize}': 'Found {count} {pluralize}',
  ' dla wybranych filtrów': ' for the chosen filters',
  'Brak zapisów dla wybranych filtrów': 'No records for the chosen filters',
  'Data początkowa jest późniejsza niż końcowa, więc żaden zapis nie pasuje. Popraw daty albo wyczyść filtry.':
    'The start date is later than the end date, so no record matches. Fix the dates or clear the filters.',
  'Żaden zapis nie pasuje do wybranych dat, leku i statusu. Zmień filtry albo wyczyść je, aby zobaczyć całą historię.':
    'No record matches the chosen dates, medicine and status. Change the filters or clear them to see the whole history.',
  'Najnowsze dni są na górze, a w ciągu dnia zapisy idą od najwcześniejszej godziny.':
    'The newest days are at the top, and within a day the records go from the earliest time.',
  'Usuń zapis…: {name}, {formatLocalDay}, {scheduledTime}':
    'Delete record…: {name}, {formatLocalDay}, {scheduledTime}',
  'Usuń zapis…': 'Delete record…',
  'Usunąć ten zapis z historii?': 'Delete this record from the history?',
  'Usuń zapis': 'Delete record',
  'przyjęto {formatAmount}, planowano {formatAmount2}':
    'took {formatAmount}, planned {formatAmount2}',
  'Zapis jest poza aktualnym harmonogramem.': 'The record is outside the current schedule.',
  'Zapis zostanie': 'The record will be',
  'trwale usunięty': 'permanently deleted',
  'z historii. Tej operacji nie można cofnąć. Harmonogram i inne zapisy pozostaną bez zmian. Jeśli zapis oznaczał przyjętą dawkę, szacunkowy zapas leku może się zwiększyć.':
    'from the history. This cannot be undone. The schedule and other records will stay unchanged. If the record was a dose taken, the estimated stock of the medicine may increase.',
  'Nie usunięto zapisu.': 'The record was not deleted.',
  'Dawki na wybrany dzień. Dawka bez zapisu nie jest uznawana ani za przyjętą, ani za pominiętą.':
    'Doses for the chosen day. A dose without a record is counted neither as taken nor as skipped.',
  'Data w adresie strony jest nieprawidłowa, więc pokazano dzisiejszy dzień.':
    'The date in the page address is invalid, so today is shown.',
  'To dzień w przyszłości. Dawek z przyszłych dni nie można zapisać; zrobisz to, gdy dzień nadejdzie.':
    'This is a day in the future. Doses from future days cannot be recorded; you can do it when the day comes.',
  'Wczytywanie dawek…': 'Loading doses…',
  'Nie udało się wczytać dawek': 'Could not load the doses',
  'Dodaj lek i jego godziny przyjmowania, a zaplanowane dawki pojawią się tutaj.':
    'Add a medicine and its times of taking, and the scheduled doses will appear here.',
  'Brak zaplanowanych dawek tego dnia': 'No doses scheduled for this day',
  'Żaden lek nie ma w tym dniu godzin przyjmowania. Mogły się skończyć albo jeszcze się nie zacząć.':
    'No medicine has dose times on this day. They may have ended or not started yet.',
  'Zaplanowane dawki ({length})': 'Scheduled doses ({length})',
  'Wpisy poza aktualnym harmonogramem ({length})':
    'Records outside the current schedule ({length})',
  'Te zapisy dotyczą tego dnia, ale obecny harmonogram nie planuje już takich dawek. Zostają w historii bez zmian i nie można ich tu zmienić ani zapisać ponownie. Błędny zapis możesz usunąć w historii przyjmowania.':
    'These records are for this day, but the current schedule no longer plans such doses. They stay in the history unchanged and cannot be changed or recorded again here. You can delete a wrong record in the intake history.',
  'Zobacz te zapisy w historii': 'See these records in the history',
  'Szacunkowy zapas (stan na dziś)': 'Estimated stock (as of today)',
  'Zapisano zmiany w wizycie: {appointmentTitle}.':
    'Changes saved to the visit: {appointmentTitle}.',
  'Nie wprowadzono zmian w wizycie: {appointmentTitle}.':
    'No changes were made to the visit: {appointmentTitle}.',
  'Edytuj wizytę': 'Edit visit',
  'Zmiana szczegółów nie zmienia statusu wizyty (zaplanowana, odbyta, odwołana).':
    'Changing the details does not change the status of the visit (scheduled, completed, cancelled).',
  'Wczytywanie wizyty…': 'Loading visit…',
  'Ta wizyta nie istnieje. Mogła zostać usunięta.':
    'This visit does not exist. It may have been deleted.',
  'Nie udało się wczytać wizyty': 'Could not load the visit',
  'Zapisano zmiany w leku „{name}”.': 'Changes saved to the medicine “{name}”.',
  'Edytuj lek': 'Edit medicine',
  'Zmiana nazwy, notatek lub zapasu nie zmienia harmonogramu. Historia przyjmowania pozostaje bez zmian.':
    'Changing the name, notes or stock does not change the schedule. The intake history stays unchanged.',
  'Wczytywanie leku…': 'Loading medicine…',
  'Nie znaleziono leku': 'Medicine not found',
  'Ten lek nie istnieje. Mógł zostać usunięty.':
    'This medicine does not exist. It may have been deleted.',
  'Nie udało się wczytać leku': 'Could not load the medicine',
  'Szczegóły leku': 'Medicine details',
  '← Wróć do listy leków': '← Back to the list of medicines',
  'Postać, moc, harmonogram, jednostki i szacunkowy zapas tego leku.':
    'Form, strength, schedule, units and estimated stock of this medicine.',
  zdarzenie: 'event',
  zdarzenia: 'events',
  zdarzeń: 'events',
  'Wybierz poprawną datę.': 'Choose a valid date.',
  'Ostatni dzień nie może być wcześniejszy niż data rozpoczęcia leku.':
    'The last day cannot be earlier than the start date of the medicine.',
  'Zakończono lek „{name}”. Historia przyjmowania została zachowana.':
    'Medicine “{name}” ended. The intake history was kept.',
  'Nie można rozpocząć usuwania': 'Deleting cannot be started',
  'Nie udało się sprawdzić historii leku „{name}”. {message}':
    'The history of the medicine “{name}” could not be checked. {message}',
  ' oraz historią zapasu ({stockEventCount} {pluralize})':
    ' and the stock history ({stockEventCount} {pluralize})',
  'Usunięto lek „{name}”. Nie miał zapisów w historii.':
    'Medicine “{name}” deleted. It had no records in the history.',
  'Usunięto lek „{name}” razem z historią zapasu ({stockEventCount} {pluralize}). Nie miał zapisów w historii przyjmowania.':
    'Medicine “{name}” deleted together with its stock history ({stockEventCount} {pluralize}). It had no intake records.',
  'Usunięto lek „{name}” razem z historią przyjmowania ({historyCount} {pluralize}){eventsText}.':
    'Medicine “{name}” deleted together with its intake history ({historyCount} {pluralize}){eventsText}.',
  'Twoje leki, godziny dawek i zapasy.': 'Your medicines, dose times and stock.',
  'Wczytywanie leków…': 'Loading medicines…',
  'Nie udało się wczytać leków': 'Could not load the medicines',
  'Dodaj pierwszy lek i godziny przyjmowania, aby zobaczyć tu harmonogram.':
    'Add your first medicine and its times of taking to see the schedule here.',
  'Aktywne i zaplanowane': 'Active and scheduled',
  Zakończone: 'Ended',
  'Trwale usunąć lek?': 'Delete the medicine permanently?',
  'Trwale usunąć lek „{name}”?': 'Delete the medicine “{name}” permanently?',
  'Usuń trwale': 'Delete permanently',
  'Zostaną trwale usunięte: lek, jego harmonogram i cała historia przyjmowania:':
    'These will be permanently deleted: the medicine, its schedule and the whole intake history:',
  'oraz historia zapasu:': 'and the stock history:',
  '. Tej operacji nie można cofnąć.': '. This cannot be undone.',
  'Jeśli chcesz tylko przestać go przyjmować, zakończ lek. Zniknie z harmonogramu, a historia zostanie zachowana.':
    'If you only want to stop taking it, end the medicine. It will disappear from the schedule and the history will be kept.',
  'Zakończ lek zamiast usuwać': 'End the medicine instead of deleting',
  'Nie znaleziono strony': 'Page not found',
  'Tej strony nie ma w aplikacji.': 'This page is not in the app.',
  'Wróć do pulpitu': 'Back to home',
  'Twoje leki i wizyty zostają na Twoim telefonie.':
    'Your medicines and visits stay on your phone.',
  'Gdzie są Twoje dane': 'Where your data is',
  'Wszystko, co wpiszesz (leki, godziny dawek, zapisy przyjęcia, zapasy i wizyty), jest zapisane wyłącznie w pamięci tej aplikacji na Twoim urządzeniu. Pigoowa nie ma kont i nie wysyła tych danych na żaden serwer.':
    'Everything you enter (medicines, dose times, intake records, stock and visits) is saved only in the memory of this app on your device. Pigoowa has no accounts and does not send this data to any server.',
  'Czego nie robimy': 'What we do not do',
  'Nie zbieramy danych o Tobie ani o tym, jak korzystasz z aplikacji.':
    'We do not collect data about you or about how you use the app.',
  'Nie pokazujemy reklam i nie udostępniamy danych nikomu.':
    'We do not show ads and we do not share data with anyone.',
  'Nie prosimy o lokalizację, kontakty ani dostęp do plików.':
    'We do not ask for your location, contacts or access to your files.',
  Powiadomienia: 'Notifications',
  'Przypomnienia o lekach, wizytach i kończących się zapasach planuje sam telefon. Treść powiadomienia (na przykład nazwa leku) jest widoczna na ekranie blokady tak, jak ustawisz to w telefonie.':
    'Reminders about medicines, visits and low stock are scheduled by the phone itself. The content of a notification (for example the name of a medicine) is visible on the lock screen as you set it in the phone.',
  'Usuwanie danych': 'Deleting data',
  'Odinstalowanie aplikacji usuwa wszystkie jej dane z telefonu. Zapisy nie trafiają do kopii zapasowej w chmurze, więc nie da się ich odzyskać po odinstalowaniu ani po przeniesieniu na nowy telefon.':
    'Uninstalling the app deletes all of its data from the phone. Records are not saved to a cloud backup, so they cannot be recovered after uninstalling or after moving to a new phone.',
  Kontakt: 'Contact',
  'Pytania o prywatność: dane kontaktowe są na stronie aplikacji w Google Play.':
    "Privacy questions: the contact details are on the app's page in Google Play.",
  'Alarmy i przypomnienia': 'Alarms and reminders',
  'Dostępne w aplikacji na Androida': 'Available in the Android app',
  'Przypomnienia o lekach, wizytach i kończących się zapasach działają w aplikacji Pigoowa na telefonie z Androidem. Przeglądarka nie może ich pokazać, gdy strona jest zamknięta.':
    'Reminders about medicines, visits and low stock work in the Pigoowa app on an Android phone. A browser cannot show them when the page is closed.',
  'Telefon sam pokaże powiadomienie o każdej dawce leku i o wizycie, także gdy aplikacja jest zamknięta.':
    'The phone itself will show a notification for every dose and every visit, even when the app is closed.',
  'Powiadomienia są wyłączone': 'Notifications are turned off',
  'Alarmy mogą się spóźniać': 'Alarms may be late',
  'Bez zgody telefonu przypomnienia się nie pojawią.':
    "Without the phone's permission, reminders will not appear.",
  'Telefon nie pozwolił jeszcze na alarmy co do minuty.':
    'The phone has not yet allowed alarms to the minute.',
  'Nie udało się otworzyć ustawień telefonu.': "Could not open the phone's settings.",
  Przypomnienia: 'Reminders',
  'Przypomnienia włączone': 'Reminders on',
  'Telefon odpowiedział błędem: {error}': 'The phone answered with an error: {error}',
  Dźwięk: 'Sound',
  'Jak ma dzwonić przypomnienie': 'How the reminder should ring',
  Alarm: 'Alarm',
  'Głośny, słychać go nawet przy wyciszonym telefonie.':
    'Loud, you can hear it even when the phone is silenced.',
  'Zwykłe powiadomienie': 'Normal notification',
  'Dźwięk powiadomień z ustawień telefonu.': "The notification sound from the phone's settings.",
  'Głośność alarmu:': 'Alarm volume:',
  'Nie udało się odtworzyć dźwięku.': 'Could not play the sound.',
  Posłuchaj: 'Listen',
  'Nie udało się zaplanować próbnego powiadomienia.': 'Could not schedule the test notification.',
  'Wyślij próbne powiadomienie': 'Send a test notification',
  'Za kilka sekund pojawi się powiadomienie.': 'A notification will appear in a few seconds.',
  'Przypominaj o dawkach': 'Remind about doses',
  'Osobne powiadomienie dla każdego leku.': 'A separate notification for each medicine.',
  'Drzemka: przypomnij ponownie za': 'Snooze: remind again in',
  'Bez odpowiedzi powiadomienie wraca co 10 minut. Przycisk „Drzemka” odkłada je o ten czas, a „Za 30 min” zawsze o pół godziny.':
    'Without a reply the notification comes back every 10 minutes. The “Snooze” button puts it off by this time, and “In 30 min” always by half an hour.',
  '{minutes} min': '{minutes} min',
  'Wizyty u lekarza': "Doctor's visits",
  'Przypominaj o wizytach': 'Remind about visits',
  'Wieczorem dzień przed (godz. 18:00)': 'The evening before (at 18:00)',
  'Godzinę przed wizytą': 'An hour before the visit',
  'Zapas leków': 'Medicine stock',
  'Ostrzegaj, gdy lek się kończy': 'Warn when a medicine is running low',
  'Codziennie jedno powiadomienie, dopóki zapas jest niski. Zapas to szacunek z Twoich zapisów.':
    'One notification a day while the stock is low. The stock is an estimate from your records.',
  'Godzina powiadomienia o zapasach': 'Time of the stock notification',
  Przyjęto: 'Taken',
  Drzemka: 'Snooze',
  'Za 30 min': 'In 30 min',
  'Przypomnienia o lekach': 'Medicine reminders',
  'Czas na zaplanowane dawki leków': 'Time for the scheduled doses of your medicines',
  'Przypomnienia o zaplanowanych wizytach': 'Reminders about scheduled visits',
  'Ostrzeżenia, że lek się kończy': 'Warnings that a medicine is running low',
  alarm: 'alarm',
  'Pigoowa: próba powiadomienia': 'Pigoowa: test notification',
  'Tak będzie wyglądać przypomnienie o leku. Jeśli to widzisz i słyszysz, wszystko działa.':
    'This is how a medicine reminder will look. If you can see and hear this, everything works.',
  'Nie można uzyskać dostępu do pamięci przeglądarki.': "Cannot access the browser's storage.",
  'W pamięci przeglądarki brakuje miejsca. Zmiany nie zostały zapisane.':
    "There is not enough space in the browser's storage. The changes were not saved.",
  'Nie udało się zapisać danych w przeglądarce. Zmiany nie zostały zapisane.':
    'The data could not be saved in the browser. The changes were not saved.',
  'Zapisane dane są uszkodzone i nie można ich odczytać. Nic nie zostało zmienione.':
    'The saved data is damaged and cannot be read. Nothing was changed.',
  'Zapisane dane pochodzą z innej wersji aplikacji i nie można ich odczytać. Nic nie zostało zmienione.':
    'The saved data comes from another version of the app and cannot be read. Nothing was changed.',
  'Nie znaleziono takiego rekordu.': 'No such record was found.',
  'Rekord o tym identyfikatorze już istnieje.': 'A record with this identifier already exists.',
  'Dla tej dawki istnieje już inny zapis.': 'This dose already has another record.',
  'Rekord odwołuje się do leku, który nie istnieje.':
    'The record refers to a medicine that does not exist.',
  'Dane są nieprawidłowe i nie zostały zapisane.': 'The data is invalid and was not saved.',
  'Dane demonstracyjne można wczytać tylko do pustej pamięci.':
    'The demonstration data can only be loaded into empty storage.',
  'Dane demonstracyjne są dostępne tylko w trybie demo. Dane konta nigdy nie są nimi zastępowane.':
    'The demonstration data is only available in demo mode. Account data is never replaced by it.',
  'Zapisane dane nie zostały jeszcze zaktualizowane do nowego formatu, więc zmiany nie zostały zapisane. Odśwież stronę i spróbuj ponownie.':
    'The saved data has not yet been updated to the new format, so the changes were not saved. Refresh the page and try again.',
  'Nie można połączyć się z serwerem. Sprawdź połączenie z internetem i spróbuj ponownie. Zmiany nie zostały zapisane.':
    'Cannot connect to the server. Check your internet connection and try again. The changes were not saved.',
  'Sesja wygasła lub nie jesteś zalogowany. Zaloguj się ponownie.':
    'The session has expired or you are not signed in. Sign in again.',
  'Serwer odmówił wykonania tej operacji. Zmiany nie zostały zapisane.':
    'The server refused to perform this operation. The changes were not saved.',
  'Wystąpił nieoczekiwany błąd.': 'An unexpected error occurred.',
  'Chcesz zobaczyć aplikację w użyciu?': 'Want to see the app in use?',
  'To wersja demonstracyjna. Wczytaj fikcyjne leki, dawki i wizyty, żeby zobaczyć, jak wygląda aplikacja z danymi. Możesz je później usunąć.':
    'This is a demo version. Load fictional medicines, doses and visits to see what the app looks like with data. You can delete them later.',
  'Wczytaj przykładowe dane': 'Load sample data',
  'Nie udało się wczytać przykładowych danych.': 'Could not load the sample data.',
};
