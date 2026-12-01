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
- Nie dodajemy backendu, kont ani nowego matchmakingu jako części samego scalenia. Istniejąca obsługa multiplayer Lochów wymaga osobnej weryfikacji end-to-end.

## Kryteria integracji
1. Otworzenie głównego adresu pokazuje wspólne menu.
2. Wejście do Lochów uruchamia odzyskany oryginalny klient.
3. Wejście do Żaru Wyspy uruchamia istniejący klient z zachowaniem ścieżek modułów i lokalnego zapisu.
4. Build Vite publikuje wszystkie trzy dokumenty HTML.
5. Dotychczasowe testy wyspy i testy/fixture Lochów pozostają niezależne i nie są osłabiane.
6. Wdrożenie jest wykonywane dopiero po przejściu testów i przeglądzie preview.

## Ograniczenia i następne etapy
- Wspólne menu i routing są pierwszą warstwą integracji; nie oznaczają jeszcze wspólnego modelu postaci, ekwipunku ani świata.
- Należy zweryfikować pełny build, testy repozytorium i działanie obu ścieżek w przeglądarce mobilnej.
- Następnie należy wydzielić z pliku Lochów moduły bez zmiany mechaniki, dodać testy regresyjne i dopiero potem ocenić bezpieczne punkty styku z rendererem Three.js.
- Produkcyjne wdrożenie i konfiguracja Render pozostają osobnym krokiem po wyborze workspace oraz sprawdzeniu dostępnych usług.
