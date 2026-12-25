# ADR 0001: Besedila so v dveh datotekah JSON brez next-intl

Status: sprejeto
Datum: 2026-12-25

## Kontekst
Privzeta izbira tovarne je `next-intl`. Aplikacija ima en zaslon in okoli 17 besedil. Jezik se preklaplja na odjemalcu brez spremembe URL-ja, brez piškotkov in shrambe, vneseno se ohrani, delati mora brez povezave.

## Možnosti
| Možnost | Prednosti | Slabosti |
|---------|-----------|----------|
| `next-intl` (4.17.5) brez usmerjanja | privzeta izbira, ICU, enak vzorec v večjih aplikacijah | nova odvisnost; njegova strežniška nastavitev tu ne pomaga, jezik bi vseeno držali v stanju odjemalca in sami podajali sporočila ponudniku |
| `messages/sl.json` in `en.json` s tipiziranim uvozom | brez odvisnosti, manjši paket, manjkajoč ključ v `en` je napaka tipov | brez ICU (množine, vstavljanje vrednosti) |

## Odločitev
Dve datoteki JSON, uvoženi statično v `src/i18n/messages.ts`. Besedila nimajo množin ali vstavljenih vrednosti; zneske zapiše `Intl.NumberFormat`.

## Posledice
Oba jezika sta v začetnem paketu, zato preklop dela brez povezave. Odločitev ponovno preverimo, če se pojavijo množine, tretji jezik ali jezikovni URL-ji; datoteki JSON se takrat prenašata v `next-intl` skoraj nespremenjeni.
