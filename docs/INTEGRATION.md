# VARKOS — integracja trybów gry

## Cel
Jedno wejście do projektu VARKOS, bez utraty dotychczasowych gier i ich reguł. Integracja jest prowadzona na gałęzi `integration/varkos-unified`; `main` pozostaje nietknięta do czasu przeglądu.

## Stan źródeł
- `lochy-zgliszcz.html`: odzyskany, samodzielny klient gry „Lochy Zgliszcz” (źródło HTML/JS/CSS, zapis lokalny i istniejąca obsługa drużyny).
- `wyspa.html` + `src/*`: dotychczasowy projekt „Żar Wyspy”, w tym silnik Three.js, generator świata, pogoda, flora/fauna, crafting, audio, ustawienia i testy.
- `docs/superpowers/specs/2026-11-23-varkos-3d-renderer-physics-design.md` oraz `docs/plans/2026-12-01-varkos-3d-renderer-physics-implementation-plan.md`: istniejące ustalenia o rendererze 3D i izolacji fizyki.

## Zasada integracji
- `index.html` jest wspólnym menu startowym.
- `lochy-zgliszcz.html` i `wyspa.html` pozostają osobnymi, uruchamialnymi trybami w jednej aplikacji webowej.
- Każdy tryb zachowuje własną pętlę rozgrywki, stan i dotychczasowy format zapisu. Nie przenosimy ekwipunku, postaci ani zasobów między trybami bez osobnej, przetestowanej migracji.
- Three.js i planowany Rapier nie mogą zmieniać zasad walki turowej ani obliczeń Game Core Lochów.
- Nie dodajemy backendu ani matchmakingu jako części samego scalenia menu. Oryginalny klient Lochów wywołuje `window.claude.use(...)`; poza runtime Claude ustawia tryb sieciowy jako niedostępny. Zwykłe wdrożenie webowe wymaga więc osobnej integracji backendu (docelowo Supabase Realtime) i testów end-to-end. Nie udajemy, że multiplayer już działa poza Claude.
- Oryginalny klient zawiera 49 wpisów w `ITEMS`, a wcześniejsze wymaganie projektu mówi o 100 różnych przedmiotach. Pozostałe 51 wraz z opisami i efektami to jawny zakres do uzupełnienia.
- Oryginalny klient ogranicza drużynę do 4 graczy łącznie (`slice(0,4)`); wcześniejsze wymaganie mówi o gospodarzu i maksymalnie 4 znajomych, czyli 5 graczach łącznie. Limit wymaga świadomej zmiany razem z backendem.

## Kryteria integracji
1. Otworzenie głównego adresu pokazuje wspólne menu.
2. Wejście do Lochów uruchamia odzyskany oryginalny klient.
3. Wejście do Żaru Wyspy uruchamia istniejący klient z zachowaniem ścieżek modułów i lokalnego zapisu.
4. Build Vite publikuje wszystkie trzy dokumenty HTML.
5. Dotychczasowe testy wyspy i testy/fixture Lochów pozostają niezależne i nie są osłabiane.
6. Wdrożenie jest wykonywane dopiero po przejściu testów i przeglądzie preview.

## Ograniczenia i następne etapy
- Wspólne menu i routing są pierwszą warstwą integracji; nie oznaczają jeszcze wspólnego modelu postaci, ekwipunku ani świata.
- Należy zweryfikować pełny build, testy repozytorium i działanie obu ścieżek w przeglądarce mobilnej. W tym środowisku nie udało się wykonać `npm test` ani `npm run build`, ponieważ checkout GitHub nie był osiągalny z kontenera.
- Następnie należy wydzielić z pliku Lochów moduły bez zmiany mechaniki, dodać testy regresyjne i dopiero potem ocenić bezpieczne punkty styku z rendererem Three.js.
- Produkcyjne wdrożenie i konfiguracja Render pozostają osobnym krokiem po wyborze workspace oraz sprawdzeniu dostępnych usług. Statusy Vercel dla PR #19 zwracają `Account is blocked`, więc preview Vercel nie powstało.
