# Čakalna lista: testni načrt

Datum: 2026-12-25. Kriteriji so iz `docs/spec.md`.

## Ravni
| Raven | Datoteke | Kaj pokrije |
|-------|----------|-------------|
| Enote | `src/**/*.test.ts` | baza na začasni datoteki; akcije z nadomeščeno bazo |
| Integracija | `tests/actions.integration.test.ts` | akcije in pravi SQLite na začasni `DATABASE_PATH`; napake s prožilci, zaklepom, okvarjeno datoteko |
| Statično | `tests/static.test.ts` | strežniško izrisan HTML, datoteki besedil, glave in `logging` |
| E2E | `e2e/` (še ni napisano) | vse, kar potrebuje brskalnik; lastnik je e2e-test-engineer |

## Matrika
Oznake: AI = integracijski test, ST = statični test, U = obstoječi test enote.

| ID | Tveganje | Preverjeno brez brskalnika | Za E2E |
|----|----------|----------------------------|--------|
| F1.1 | visoko | AI: žeton, e-naslov, čas, v bazi samo zgoščena vrednost. ST: obvestilo v SL in EN | potrditev, povezava, opozorilo, ponovno nalaganje, kopiranje in zavrnjeno odložišče |
| F1.2 | visoko | AI: velikost črk, presledki, oblika odgovora, hkratne oddaje, čas odziva; prejšnje povezave delujejo | enak zaslon za nov in obstoječ naslov |
| F1.3 | srednje | AI in U: prazno, neveljavno, zelo dolgo, ničelni presledek, vrivanje; baze se sploh ne odpre | sporočilo ob polju, fokus, `aria-invalid` |
| F1.4 | srednje | - | onemogočen gumb, »Prijavljam …«, dvojni klik in Enter |
| F1.5 | visoko | AI: napaka zapisa, okvarjena datoteka, baze ni mogoče odpreti, ponovni poskus | sporočilo, naslov ostane, izpad omrežja |
| F1.6 | srednje | ST: isti ključi, brez praznih in neprevedenih besedil, S1 v obeh jezikih | preklop na S1–S5, napake, datum, `<title>`, `lang`, stanje ostane |
| F1.7 | srednje | - | 360 px: brez vodoravnega drsenja, dolg e-naslov (254 znakov) in povezava |
| F2.1 | visoko | AI: e-naslov in čas te povezave, obstane po ponovnem zagonu | prikaz, datum (`Europe/Ljubljana`, okoli polnoči in prehoda leta), gumb |
| F2.2 | visoko | AI: izbrisana, neznana in napačna povezava dajo enak odgovor; sprememba enega znaka. ST: pred branjem povezave ni osebnih podatkov | S5, povezava na obrazec, druga povezava prilepljena v isti zavihek |
| F3.1 | visoko | AI: izbris prek katerekoli povezave, tuja prijava ostane, ni izbrisa po e-naslovu ali `id`, naslova ni v datoteki | potrditveno okno, Prekliči in Esc, S4, odstranjen `#`, vse stare povezave |
| F3.2 | visoko | AI: napaka izbrisa, prijava ostane, ponovni poskus uspe | sporočilo v oknu, fokus, izpad omrežja |

## Robni primeri za E2E
- Izbris, nato v istem zavihku prilepi isto povezavo: e-naslov in gumb za izbris se ne smeta pokazati niti za trenutek (najdba 2 v poročilu). Odgovor akcije je treba zadržati.
- Ista prijava v dveh zavihkih: izbris v enem, nato izbris v drugem.
- Naslov `ana@čebela.si`, vpisan v brskalniku: zabeleži, kaj brskalnik pošlje.
- Žeton ne sme biti v nobenem URL ali glavi zahteve, samo v telesu POST.
- WCAG 2.1 AA z `@axe-core/playwright` na S1–S5.

## Ni relevantno
Potek seje in tuji uporabniški ID: računov in sej ni, edino dovoljenje je žeton (pokrito pri F2.2 in F3.1).
