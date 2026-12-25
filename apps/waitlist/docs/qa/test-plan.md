# Čakalna lista: testni načrt

Datum: 2026-12-25. Kriteriji so iz `docs/spec.md`.

## Ravni
| Raven | Datoteke | Kaj pokrije |
|-------|----------|-------------|
| Enote | `src/**/*.test.ts` | baza na začasni datoteki; akcije z nadomeščeno bazo |
| Integracija | `tests/actions.integration.test.ts` | akcije in pravi SQLite na začasni `DATABASE_PATH`; napake s prožilci, zaklepom, okvarjeno datoteko |
| Statično | `tests/static.test.ts` | strežniško izrisan HTML, datoteki besedil, glave in `logging` |
| E2E | `e2e/*.spec.ts` | 18 testov, namizje in mobilni (Chromium); vse, kar potrebuje brskalnik; lastnik je e2e-test-engineer |

## Matrika
Oznake: AI = integracijski test, ST = statični test, U = test enote, E = E2E (ime testa je v `report.md`).

| ID | Tveganje | Brez brskalnika | E2E | Vrzel |
|----|----------|-----------------|-----|-------|
| F1.1 | visoko | AI, ST | E: signup, keyboard, privacy | - |
| F1.2 | visoko | AI | E: repeated signup | - |
| F1.3 | srednje | AI, U | E: invalid address | - |
| F1.4 | srednje | - | E: 2 testa F1.4 | - |
| F1.5 | visoko | AI | E: 2 testa F1.5 | - |
| F1.6 | srednje | ST | E: 3 testi F1.6 | napake shranjevanja, branja in izbrisa v EN oziroma ob preklopu |
| F1.7 | srednje | - | E: 360 in 375 px | zaslonov z napakami ne meri |
| F2.1 | visoko | AI | E: signup, F1.6 v angleščini | datum okoli polnoči in prehoda leta |
| F2.2 | visoko | AI, ST | E: unknown token, deleted link pasted | - |
| F3.1 | visoko | AI | E: confirmation, pending, keyboard | - |
| F3.2 | visoko | AI | E: failed delete | - |

## Manjkajoči testi (E2E)
- F1.6: za `saveError`, `readError` in `confirm.error` preklopi jezik oziroma odpri `/en` in preveri vsa besedila. Pri izbrisu je treba okno pred preklopom zapreti, zato preveri napako na `/en`.
- Napaka branja (`view.readError`) in gumb za ponovni poskus: v brskalniku ju ne sproži noben test.

## Robni primeri, ki še niso preverjeni
- Ista prijava v dveh zavihkih: izbris v enem, nato izbris v drugem.
- Naslov `ana@čebela.si`, vpisan v brskalniku.
- Strežnik vrne `error` (ne prekinjena zahteva): prikaz v brskalniku; rezultat akcije pokriva AI.

## Ni relevantno
Potek seje in tuji uporabniški ID: računov in sej ni, edino dovoljenje je žeton (pokrito pri F2.2 in F3.1).
