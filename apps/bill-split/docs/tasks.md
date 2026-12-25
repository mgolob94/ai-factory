# Razdeli račun: načrt gradnje

Pogodbe (podpisi, ključi, vedenje) so v `docs/architecture.md`. Odvisnosti so že nameščene; novih ne dodajamo.

## Val 1 (vzporedno)
| ID | Agent | Odvisno od | Datoteke | Kriteriji | Status |
|----|-------|------------|----------|-----------|--------|
| T1 | senior-dev-backend | - | `src/lib/*.ts` s testi `src/lib/*.test.ts`, `src/i18n/messages.ts` | F1.2, F1.3, F1.4, F1.5 | done |
| T2 | ux-ui-designer | - | `src/components/ui/**`, `src/app/globals.css` | F1.8, F2.1 | done |
| T3 | ux-writer | - | `messages/sl.json`, `messages/en.json` | F1.1, F1.4, F1.5, F2.2 | done |

## Val 2
| ID | Agent | Odvisno od | Datoteke | Kriteriji | Status |
|----|-------|------------|----------|-----------|--------|
| T4 | senior-dev-frontend | T1, T2, T3 | `src/app/page.tsx`, `src/app/layout.tsx`, `src/components/app/**` | F1.1, F1.2, F1.3, F1.4, F1.5, F1.6, F1.7, F1.8, F2.1, F2.2 | done |

## Opombe k nalogam
- T1: testi zajamejo vse vrstice testnih primerov, vse oblike iz F1.3 in vse neveljavne primere iz tabele napak. `format.ts` izvozi tip `Locale`.
- T2: cilji dotika vsaj 44 px, pisava v poljih vsaj 16 px (brez povečave na iOS), viden fokus, kontrast AA, brez vodoravnega drsenja pri 320 px. Upošteva `docs/design/`.
- T3: besedila natanko iz specifikacije. `src/i18n/messages.ts` (T1) uvozi `type { Locale }` iz `@/lib/format`; preverjanje tipov uspe, ko sta T1 in T3 končani.
- T4: prebere `docs/design/`. Odstrani vsebino predloge (`next/image`, `next/font`, angleški metapodatki).

## Po gradnji (/review)
E2E testi (`playwright.config.ts`, `e2e/**`, e2e-test-engineer) preverijo F1.6, F1.7 (brez zahtev z vnosi, piškotkov in shrambe), F1.8 pri 320 px, F2.2 vključno z `lang` in `title` ter axe.
