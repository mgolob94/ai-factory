# Čakalna lista

> **To je preizkus tovarne agentov, ne izdelek.** Aplikacija teče samo lokalno (`127.0.0.1`), podatke hrani v SQLite in **ni pripravljena za prave osebne podatke**. Vpisujte samo izmišljene naslove.

Stran za prijavo na čakalno listo v slovenščini in angleščini. Obiskovalec odda e-naslov in dobi osebno povezavo, s katero vidi svojo prijavo in jo izbriše. E-pošte aplikacija ne pošilja. Obvestilo ob obrazcu omenja rok 12 mesecev, **samodejnega izbrisa pa še ni**.

Več: [objava in njene ovire](docs/ops/deploy.md) · [pregled z odprtimi najdbami](docs/reviews/2026-12-25-1.md) · [tveganja GDPR](docs/gdpr/risks.md) · [specifikacija](docs/spec.md) · [spremembe](CHANGELOG.md)

## Zagon

Potrebujete Node.js 22.13 ali novejši in npm. Ukaze zaženite v `apps/waitlist`.

```bash
npm ci
npm run dev
```

Odprite <http://127.0.0.1:3000/sl> (angleško: `/en`). Baza se ustvari ob prvi uporabi.

## Ukazi

| Ukaz | Kaj naredi |
|---|---|
| `npm run dev` | razvojni strežnik na `127.0.0.1` |
| `npm run build` | produkcijska gradnja |
| `npm run start` | zažene zgrajeno aplikacijo na `127.0.0.1` |
| `npm run lint` | ESLint |
| `npm run typecheck` | tipi poti Next.js in TypeScript |
| `npm test` | testi Vitest |
| `npm run test:e2e` | testi Playwright; sami zgradijo aplikacijo, jo zaženejo na vratih 3100 in uporabijo `.data/e2e.db` |

Pred prvim `npm run test:e2e` namestite brskalnik z `npx playwright install chromium`.

## Spremenljivke okolja

Za lokalno uporabo ni obvezna nobena. Vzorec je v `.env.example`.

| Ime | Namen |
|---|---|
| `DATABASE_PATH` | datoteka SQLite; privzeto `.data/waitlist.db` |
| `PLAYWRIGHT_CHROMIUM_PATH` | samo testi: drug Chromium; nastavite v lupini |
| `SITE_URL` | javni izvor strani, prebran ob gradnji (`canonical`, `hreflang`, zemljevid strani, `robots.txt`). Lokalno ga ne nastavljajte; brez njega `robots.txt` zavrne vse pajke |

## Mape

| Pot | Vsebina |
|---|---|
| `src/app/` | strani, `/api/health`, `robots.txt`, zemljevid strani |
| `src/components/` | zasloni in gradniki |
| `src/server/` | server actions in logika prijave |
| `src/db/` | dostop do SQLite in migracije |
| `src/i18n/`, `messages/` | jezika in besedila |
| `src/lib/` | pomožna koda |
| `tests/`, `e2e/` | testi (nekaj jih je tudi ob kodi v `src/`) |
| `docs/` | specifikacija, odločitve (`adr/`), GDPR, operativa in ostalo |

`AGENTS.md` ustvari in obnavlja Next.js (`next dev`).
