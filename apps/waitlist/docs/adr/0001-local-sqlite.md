# ADR 0001: Poskus shranjuje podatke v lokalno datoteko SQLite prek `node:sqlite`

Status: sprejeto (v okviru poskusa tovarne)
Datum: 2026-12-25

## Kontekst
Privzeta izbira tovarne je PostgreSQL na Supabase. Poskus mora teči lokalno, brez zunanjih storitev. Model ima dve tabeli in nekaj poizvedb (`../db/data-model.md`).

## Možnosti
| Možnost | Prednosti | Slabosti |
|---------|-----------|----------|
| `node:sqlite` | brez odvisnosti in strežnika; vgrajen v Node 22.13+ | po podatkovnem modelu v Node 22 eksperimentalen, izpiše opozorilo |
| `better-sqlite3` 13.2.0 | uveljavljen, pomožna funkcija za transakcije | domorodni modul |
| Lokalni PostgreSQL ali Supabase | enako kot v produkciji, RLS | zahteva Docker ali strežnik |

## Odločitev
`node:sqlite`, brez ORM. Ves dostop je v `src/db/index.ts`, zato zamenjava gonilnika ne vpliva na ostalo kodo. Če gonilnik ne dela pod Vitest ali v zgrajeni aplikaciji, preidemo na `better-sqlite3` in to zapišemo sem.

## Posledice
- Zagon je preprost: `npm run dev` ustvari bazo v `.data/`.
- Ni RLS. Dostop varujeta strežniški modul in poizvedbe, omejene z zgoščeno vrednostjo žetona.
- Datoteka se na Vercelu ne ohrani. Pred objavo je obvezen prehod na PostgreSQL z ločeno začetno migracijo; vmesnik `src/db` bo takrat asinhron.
