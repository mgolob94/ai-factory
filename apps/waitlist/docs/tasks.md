# Čakalna lista: načrt gradnje

Ogrodje in odvisnosti pripravi orkestrator (`architecture.md`, »Priprava ogrodja«). Podpisi in ključi besedil so v »Pogodbe med nalogami«. `tests/` in `e2e/` nastanejo v `/review`.

| ID | Agent | Odvisno od | Datoteke | Kriteriji | Status |
|----|-------|------------|----------|-----------|--------|
| **1. val** | | | | | |
| T1 | database-engineer | - | `src/db/**`, `.gitignore` | F1.1, F1.2, F1.5, F2.1, F2.2, F3.1 (shranjevanje) | todo |
| T2 | senior-dev-backend | - (podpisi iz pogodbe) | `src/server/**`, `next.config.ts` | F1.1, F1.2, F1.3, F1.5, F2.1, F2.2, F3.1, F3.2 (strežnik) | todo |
| T3 | ux-ui-designer | - | `src/components/ui/**`, `src/app/globals.css`, `components.json` | F1.4, F1.7 (osnovne komponente) | todo |
| T4 | ux-writer | - | `messages/**`, `docs/copy/**` | F1.1, F1.2, F1.3, F1.5, F1.6, F2.2, F3.1, F3.2 (besedila) | todo |
| **2. val** | | | | | |
| T5 | senior-dev-frontend | T1, T2, T3, T4 | `src/app/**` razen `globals.css`, `src/i18n/**`, `src/components/*.tsx`, `messages/**` (samo manjkajoči ključi) | F1.1–F1.7, F2.1, F2.2, F3.1, F3.2 | todo |

Naloga za vmesnik je ena: zaslona si delita ogrodje strani, preklop jezika in besedila, zato bi delitev dodala čakanje.

## T1 Baza
Najprej ustvari `src/db/index.ts` s podpisi iz pogodbe, ker ga uporablja T2, nato migracijo in poizvedbe iz `db/data-model.md`. Opravljeno, ko:
- se baza odpre šele ob prvem klicu, ustvari mapo, uveljavi migracijo enkrat (tudi ob dveh hkratnih procesih) in nastavi vse tri `PRAGMA`;
- testi v `src/db/*.test.ts` na začasni datoteki pokažejo: dvojna prijava da eno prijavo in dve povezavi; vsaka povezava vrne svoj čas; izbris prek ene odstrani obe; izbris neznane ne vrže napake; po napaki sredi prijave ne ostane nič; izbrisanega naslova ni v bajtih datoteke;
- je `.data/` v `apps/waitlist/.gitignore`;
- poroča, ali `node:sqlite` dela pod Vitest. Če ne, vrni ugotovitev orkestratorju (ADR 0001).

Poizvedbe za hrambo ne dodaj: ničesar je še ne kliče.

## T2 Strežnik
`types.ts`, `signup.ts`, `actions.ts` in `next.config.ts` po poglavjih »Strežnik« ter »Dnevniki in glave«. Opravljeno, ko:
- testi v `src/server/*.test.ts` z nadomeščenim `@/db` pokrijejo: prazno in neveljavno (nič se ne shrani), velike črke in presledke na robu, nov žeton ob vsaki oddaji, enako obliko odgovora za ponovno prijavo, napačno obliko žetona, vržene napake baze;
- test potrdi, da izpis ob napaki ne vsebuje e-naslova, žetona ali izvirnega sporočila;
- akcije preverijo vhod tudi, kadar ni niz.

Če T1 modula `@/db` še ni oddal, to navedi v poročilu; skupno preverjanje naredi orkestrator po valu.

## T3 Osnovne komponente
Komponente je dodal orkestrator. Prilagodi žetone in razrede po `design/system.md` (barve, višine 48 in 44 px, poln obroč fokusa, `motion-reduce`, obroba `outline`, brez temne teme in `next/font`). Gumba v potrditvenem oknu morata omogočati vrstni red iz `screens.md`. Ne poganjaj ukazov, ki spremenijo `package.json`.

## T4 Besedila
Vsi ključi iz pogodbe v SL in EN ter `docs/copy/voice.md`. Osnutki so v `design/screens.md`.
- `common.slovenian` je v obeh datotekah »Slovenščina«, `common.english` pa »English«.
- `noticePurpose`: obvestilo o lansiranju; z oddajo oseba privoli. `noticeData`: shranijo se e-naslov, zgoščena vrednost kode povezave, čas izdaje in različica obvestila; do izbrisa, **najdlje 12 mesecev od prve prijave**. `noticeDeletion`: izbris prek osebne povezave; če je izgubljena, nova prijava istega naslova da novo povezavo za izbris.
- Podatkov o upravljavcu ni (R2), zato jih ne izmišljuj in ne dodajaj oznake `[IZPOLNI]` v vmesnik.
- `result.*` ne sme namigniti, ali je bil naslov že prijavljen. `notFound.*` ne sme ločiti napačne in izbrisane povezave.

## T5 Vmesnik
Zasloni S1–S5 po `design/`, z odstopanji iz `architecture.md` (»Rešena neskladja«, »Meja strežnik/odjemalec«). Odstrani `src/app/layout.tsx` in `src/app/page.tsx` iz ogrodja; korenska postavitev je `src/app/[locale]/layout.tsx`. Opravljeno, ko v zagnani aplikaciji preveri:
- prijavo, ponovno prijavo, prazno in neveljavno polje, napako strežnika in izpad omrežja (naslov ostane);
- da S2 ob preklopu jezika obdrži isti žeton, po ponovnem nalaganju pa povezave ni;
- da preklop prevede S1–S5, napake, datum, `<title>` in `<html lang>`, akcije pa po njem še delujejo;
- ogled, zavrnjen izbris (Prekliči, Esc), uspešen izbris, neuspel izbris, nato S5 za vse stare povezave;
- da povezava, prilepljena v isti zavihek, pokaže pravo prijavo;
- da je fokus po prijavi na `h1` S2, po napaki v polju, po preklicu na gumbu za izbris, po izbrisu na `h1` S4;
- da pri 360 px ni vodoravnega drsenja.

## Preverjanje po valovih (orkestrator)
1. val: `typecheck`, `lint`, `test`, `build`. 2. val: isto in ročni prehod toka z `npm run start`. V izpisu `npm run dev` ne sme biti e-naslova ali žetona.
