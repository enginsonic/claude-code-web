# Task list

Web app di attività da fare (to-do). Nata come esercizio per provare Claude Code in cloud:
il progetto serve anche a verificare come si lavora tra sessioni effimere.

## Stack
HTML + CSS + JS puro, nessun build. Stato in `tasks` (app.js), persistito in localStorage
(chiave `tasks.v1`); la UI è sempre derivata dallo stato. Si usa `textContent`, mai `innerHTML`.

## Comandi
- `npm install` poi `npm test` (node:test + Playwright, 6 test e2e su file://).
- Nel container cloud `npm install` scarica un Playwright più nuovo del Chromium preinstallato:
  lanciare `CHROMIUM_PATH=/opt/pw-browsers/chromium npm test`.
- CI: `.github/workflows/test.yml` (non ancora verificata in esecuzione).

## Prossimi passi (da confermare con l'utente)
- Modifica di un'attività, filtri (tutte/da fare/fatte), cancella completate.
- README.
- Verificare la CI su GitHub.

## Convenzioni
Lavorare sul branch assegnato alla sessione. Niente PR se non richieste.
