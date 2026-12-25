# Čakalna lista: poročilo QA

Datum: 2026-12-25. Node 22.24.0, Vitest 5.1.2.

## Rezultati preverjanj
| Ukaz | Rezultat |
|------|----------|
| `npx vitest run` (3 zaporedni zagoni) | `Test Files 4 passed (4)`, `Tests 109 passed (109)`; od tega 41 novih v `tests/` |
| `npx tsc --noEmit --incremental false` | brez napak |
| `npx eslint tests` | brez napak |

**Ali lahko testi padejo:** v začasni kopiji aplikacije smo namenoma pokvarili kodo (26 sprememb: npr. brez `trim`, izbris samo ene povezave, surov žeton v bazi, brez transakcije, izpis izvirne napake, počasnejša ponovna prijava, manjkajoč prevod). Vsak od 41 novih testov je padel vsaj enkrat. Obstoječih 68 testov na ta način nismo preverjali. Koda aplikacije ni spremenjena.

## Kriteriji
Vsak kriterij opisuje vedenje v brskalniku, zato noben še ni v celoti potrjen.

| ID | Status | Del brez brskalnika | Dokaz oziroma kaj manjka |
|----|--------|---------------------|--------------------------|
| F1.1 | NI PREVERJENO (E2E) | OPRAVLJENO | žeton in zapis (AI), obvestilo SL/EN (ST); manjka potrditev in ponovno nalaganje |
| F1.2 | NI PREVERJENO (E2E) | OPRAVLJENO | ena prijava, 4 povezave, enaka oblika in primerljiv čas (AI); manjka enak zaslon |
| F1.3 | NI PREVERJENO (E2E) | OPRAVLJENO | 13 neveljavnih vnosov, baza se ne odpre (AI); manjka sporočilo ob polju |
| F1.4 | NI PREVERJENO (E2E) | - | stanje med oddajo obstaja samo v brskalniku |
| F1.5 | NI PREVERJENO (E2E) | OPRAVLJENO | `error` in nič shranjenega, ponovni poskus uspe (AI); manjka prikaz in izpad omrežja |
| F1.6 | NI PREVERJENO (E2E) | OPRAVLJENO | ključi in prevodi, S1 v obeh jezikih (ST); manjka preklop na vseh zaslonih |
| F1.7 | NI PREVERJENO (E2E) | - | potrebuje izris pri 360 px |
| F2.1 | NI PREVERJENO (E2E) | OPRAVLJENO | e-naslov in čas te povezave (AI); manjka prikaz in oblika datuma |
| F2.2 | NI PREVERJENO (E2E) | OPRAVLJENO | enak `not_found` za vse primere (AI); manjka S5 |
| F3.1 | NI PREVERJENO (E2E) | OPRAVLJENO | vse povezave izbrisane, tuja ostane, naslova ni v datoteki (AI); manjka potrditev |
| F3.2 | NI PREVERJENO (E2E) | OPRAVLJENO | `error`, prijava ostane, ponovni poskus uspe (AI); manjka sporočilo |

## Najdbe
```
[NIZKO] src/server/signup.ts:12 Naslovi s č, š, ž so zavrnjeni
Scenarij: createSignupAction("čaka@example.com") ali ("ana@čebela.si") vrne invalid_email; preverjeno s shemo iz kode. Oblika ana@xn--ebela-mcb.si je sprejeta. Ali brskalnik domeno sam pretvori, ni preverjeno.
Popravek: odločitev o obsegu. Če naj bodo podprti, sprejeti mednarodne naslove in uskladiti CHECK v bazi; sicer to zapisati v specifikacijo.
Agent: product-manager, nato senior-dev-backend

[NIZKO] src/components/my-signup-screen.tsx:57 Po izbrisu ostane stari rezultat v stanju
Scenarij (iz branja kode, ni preverjeno v brskalniku): po izbrisu v isti zavihek prilepiš isto povezavo; do odgovora strežnika se znova pokažeta izbrisani e-naslov in gumb za izbris (F2.2, F3.1).
Popravek: ob uspešnem izbrisu še setLoaded(null).
Agent: senior-dev-frontend
```

Rezultat: V REDU (velja za preverjeni del; brskalniški tokovi niso preverjeni)

## Odprto
- Vsi brskalniški deli kriterijev čakajo na E2E; glej `test-plan.md`.
- `next build` in zagnana aplikacija v tem pregledu nista bila preverjena.
- Obvestilo obljublja hrambo največ 12 mesecev, samodejnega izbrisa pa ni. Znano (`gdpr/risks.md`, R3) in zunaj obsega; obvezno pred resnično uporabo.
- Test časa odziva primerja mediani 60 parov s široko mejo (vsaj 10 ms ali 50 %). Zazna le očitno razliko.
