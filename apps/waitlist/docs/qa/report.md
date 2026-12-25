# Čakalna lista: poročilo QA

Datum: 2026-12-25. Node 22.24.0, Vitest 5.1.2.

## Rezultati preverjanj
| Ukaz | Rezultat |
|------|----------|
| `npx vitest run` (3 zaporedni zagoni) | `Test Files 4 passed (4)`, `Tests 109 passed (109)`; od tega 41 novih v `tests/` |
| `npx tsc --noEmit --incremental false` | brez napak |
| `npx eslint tests` | brez napak |
| E2E (`e2e/`), 2026-12-25 | 36/36 uspešnih (18 testov × namizje in mobilni, Chromium). Poročata e2e-test-engineer in neodvisno code-reviewer; QA testov ni zagnal, je pa prebral njihovo kodo. |

**Ali lahko testi padejo:** v začasni kopiji aplikacije smo namenoma pokvarili kodo (26 sprememb: npr. brez `trim`, izbris samo ene povezave, surov žeton v bazi, brez transakcije, izpis izvirne napake, počasnejša ponovna prijava, manjkajoč prevod). Vsak od 41 novih testov je padel vsaj enkrat. Obstoječih 68 testov na ta način nismo preverjali. Koda aplikacije ni spremenjena.

## Kriteriji
Dokaz so imena E2E testov in prejšnji testi brez brskalnika (AI, ST).

| ID | Status | Dokaz oziroma kaj manjka |
|----|--------|--------------------------|
| F1.1 | OPRAVLJENO | »F1.1 F2.1 signup shows a link once, and the link shows the signup«; obvestilo SL/EN (ST) |
| F1.2 | OPRAVLJENO | »F1.2 a repeated signup shows the same screen with a new link«; čas odziva (AI) |
| F1.3 | OPRAVLJENO | »F1.3 an empty or invalid address is reported at the field«; nič shranjenega (AI) |
| F1.4 | OPRAVLJENO | »F1.4 a pending submit cannot be sent again«, »F1.4 focus stays on the submit button while a signup is pending« |
| F1.5 | OPRAVLJENO | »F1.5 a failed signup keeps the address and can be retried«, »F1.5 an address typed before hydration survives an error«; napaka baze (AI) |
| F1.6 | NI PREVERJENO | »F1.6 switching on the form and the result keeps the state«, »F1.6 the signup page, dialog and end screens work in English«; manjkajo napake shranjevanja, branja in izbrisa v EN |
| F1.7 | OPRAVLJENO | »F1.7 no screen scrolls horizontally at 360 and 375 px« (zaslonov z napakami ne meri) |
| F2.1 | OPRAVLJENO | »F1.1 F2.1 signup shows a link once…«; datum v obeh jezikih v »F1.6 the signup page, dialog…« |
| F2.2 | OPRAVLJENO | »F2.2 an unknown or missing token…«, »F2.2 F3.1 a deleted link pasted again never shows the address« |
| F3.1 | OPRAVLJENO | »F3.1 deleting needs confirmation and removes every link«, »F3.1 focus stays in the dialog…«; datoteka baze (AI) |
| F3.2 | OPRAVLJENO | »F3.2 a failed delete keeps the signup and can be retried«; napaka baze (AI) |

## Najdbe
```
[NIZKO] src/server/signup.ts:12 Naslovi s č, š, ž so zavrnjeni
Scenarij: createSignupAction("čaka@example.com") ali ("ana@čebela.si") vrne invalid_email; preverjeno s shemo iz kode. Oblika ana@xn--ebela-mcb.si je sprejeta. Ali brskalnik domeno sam pretvori, ni preverjeno.
Popravek: odločitev o obsegu. Če naj bodo podprti, sprejeti mednarodne naslove in uskladiti CHECK v bazi; sicer to zapisati v specifikacijo.
Agent: product-manager, nato senior-dev-backend
```

Prejšnja najdba o starem rezultatu po izbrisu je odpravljena (`setLoaded` v `my-signup-screen.tsx`; test »F2.2 F3.1 a deleted link pasted again never shows the address«).

Rezultat: V REDU (10 od 11 kriterijev OPRAVLJENO, F1.6 delno preverjen)

## Odprto
- F1.6: manjkajo E2E testi za zaslone z napakami; glej `test-plan.md` (e2e-test-engineer).
- E2E teče samo v Chromiumu; Safari in Firefox nista preverjena.
- QA sam ni zagnal `next build` ne aplikacije; E2E oboje zažene prek `playwright.config.ts`.
- Obvestilo obljublja hrambo največ 12 mesecev, samodejnega izbrisa pa ni. Znano (`gdpr/risks.md`, R3) in zunaj obsega; obvezno pred resnično uporabo.
- Test časa odziva primerja mediani 60 parov s široko mejo (vsaj 10 ms ali 50 %). Zazna le očitno razliko.
