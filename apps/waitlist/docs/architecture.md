# Čakalna lista: arhitektura

Datum: 2026-12-25. Obseg: lokalni poskus, brez zunanjih storitev. Odločitve: [ADR 0001](adr/0001-local-sqlite.md), [ADR 0002](adr/0002-token-in-fragment.md), [ADR 0003](adr/0003-locale-without-next-intl.md).

## Pregled
Ena aplikacija Next.js (App Router) in ena datoteka SQLite. Strani sta statični lupini brez osebnih podatkov; vsi podatki potujejo samo v telesih zahtev POST (server actions).

```
brskalnik ── GET /sl, /en ───────────────► statična lupina
          ── GET /sl/my-signup ──────────► statična lupina (žeton za # ostane v brskalniku)
          ── POST (server action) ───────► src/server/actions.ts ► src/server/signup.ts ► src/db ► .data/waitlist.db
```

## Poti
| Pot | Vsebina |
|-----|---------|
| `/` | začasna preusmeritev na `/sl` (`redirects` v `next.config.ts`) |
| `/[locale]` | S1 in S2 (S2 je stanje, ne pot) |
| `/[locale]/my-signup#<žeton>` | S3, S4 in S5 (stanja iste strani) |

`locale` je `sl` ali `en`; pot `my-signup` je v obeh jezikih enaka. Drugih vrednosti ni (`generateStaticParams`, `dynamicParams = false`).

## Rešena neskladja med dokumenti
1. **Žeton v povezavi:** za znakom `#`, v bazo gre samo zgoščena vrednost (ADR 0002).
2. **Preklop jezika:** `window.history.replaceState` zamenja samo jezikovni del poti in ohrani `#…`. Stran se ne naloži znova, zato vpisani naslov, prikazana povezava, napake in odprto okno ostanejo (ADR 0003).
3. **`next-intl`:** ne. Zadoščata dve datoteki JSON in dva kratka hooka (ADR 0003).
4. **Pot za potrjen izbris:** je ni. S4 je stanje osebne strani, kar nadomesti »svojo pot« v `screens.md` in preusmeritev v `flows.md`. Specifikacija poti ne zahteva; javna pot bi »izbrisano« pokazala tudi nekomu, ki ni izbrisal ničesar. Po uspehu odjemalec odstrani `#…` iz naslova, zato žetona ni več v trenutnem vnosu zgodovine. Ponovno nalaganje ali ponovno odprtje stare povezave pokaže S5.

## Mape
```
messages/{sl,en}.json
src/db/index.ts, src/db/migrations/0001_init.sql
src/server/types.ts        tipi rezultatov
src/server/signup.ts       logika (server-only)
src/server/actions.ts      "use server", tanki vstopi
src/i18n/index.ts          useLocale, useMessages
src/app/globals.css
src/app/[locale]/layout.tsx, page.tsx, error.tsx, my-signup/page.tsx
src/components/ui/         shadcn/ui
src/components/            screen-shell, language-switch, signup-screen, my-signup-screen
```

## Pogodbe med nalogami
Te podpise obe strani upoštevata dobesedno. Sprememba gre prek orkestratorja.

```ts
// src/db/index.ts  (server-only, synchronous, throws on database errors)
export function insertSignup(input: { email: string; tokenHash: Uint8Array; noticeVersion: string }): void;
export function findSignupByTokenHash(tokenHash: Uint8Array): { email: string; issuedAt: number } | null; // unix seconds
export function deleteSignupByTokenHash(tokenHash: Uint8Array): void; // no matching row is not an error

// src/server/types.ts
export type CreateSignupResult = { status: "created"; token: string } | { status: "invalid_email" } | { status: "error" };
export type ViewSignupResult = { status: "found"; email: string; issuedAt: number } | { status: "not_found" } | { status: "error" };
export type DeleteSignupResult = { status: "deleted" } | { status: "error" };

// src/server/actions.ts  ("use server")
export async function createSignupAction(email: string): Promise<CreateSignupResult>;
export async function viewSignupAction(token: string): Promise<ViewSignupResult>;
export async function deleteSignupAction(token: string): Promise<DeleteSignupResult>;

// src/i18n/index.ts  (client hooks)
export type Locale = "sl" | "en";
export function useLocale(): Locale;      // from usePathname()
export function useMessages(): Messages;  // plain object: m.signup.title
```

### Ključi v `messages/*.json`
Navadni nizi brez parametrov in množin, v obeh datotekah ista struktura.

| Skupina | Ključi |
|---------|--------|
| `common` | `languageSwitch`, `slovenian`, `english`, `errorTitle`, `errorBody`, `retry`, `toForm` |
| `signup` | `title`, `intro`, `emailLabel`, `noticePurpose`, `noticeData`, `noticeDeletion`, `submit`, `submitting`, `invalidEmail`, `saveError` |
| `result` | `title`, `warning`, `linkLabel`, `copy`, `copied`, `copyFailed`, `open` |
| `view` | `title`, `loading`, `emailLabel`, `issuedLabel`, `deleteInfo`, `delete`, `readError` |
| `confirm` | `title`, `description`, `confirm`, `deleting`, `cancel`, `error` |
| `deleted` | `title`, `body` |
| `notFound` | `title`, `body` |

## Strežnik
- **Prijava:** Zod naredi `trim`, male črke, preverjanje e-naslova in največ 254 znakov; nato žeton `randomBytes(32).toString("base64url")`, SHA-256 niza in `insertSignup`. Ista pot za nov in obstoječ naslov, brez poizvedbe »že obstaja« (F1.2).
- **Ogled in izbris:** žeton mora ustrezati `^[A-Za-z0-9_-]{43}$`. Napačna oblika da `not_found` pri ogledu in `deleted` pri izbrisu, enako kot neznan žeton.
- `NOTICE_VERSION = "v1"` je konstanta v `src/server/signup.ts`.
- **Baza:** odpre se ob prvi uporabi (ne ob uvozu, ker module nalaga tudi `next build`), ena povezava v `globalThis` zaradi osveževanja v razvoju. Neuspelo odprtje se ne shrani, zato naslednji poskus začne znova. Pot je `process.env.DATABASE_PATH ?? ".data/waitlist.db"`. SQL, `PRAGMA` in migracija so v [podatkovnem modelu](db/data-model.md).
- Akcije ne kličejo `revalidatePath`, `refresh`, `redirect` ali `cookies`; po dokumentaciji odgovor nato vsebuje samo vrnjeno vrednost.

## Meja strežnik/odjemalec
Strežniške komponente: `layout.tsx` in obe `page.tsx` (samo postavijo jezik dokumenta in zaslon).

| Odjemalska komponenta | Zakaj |
|-----------------------|-------|
| `signup-screen` | stanje obrazca, S2, odložišče |
| `my-signup-screen` | `#…` vidi samo brskalnik; okno za izbris |
| `language-switch`, `screen-shell` | klik in zamenjava jezika brez nalaganja |
| `error.tsx` | zahteva Next.js |

Pravila za odjemalca:
- Obrazec uporablja `<form action={fn}>`, **ne** samo `onSubmit`. Brez tega bi oddaja pred hidracijo poslala e-naslov v URL. Polje je nadzorovano (`value`), da vrednost ostane po napaki.
- V stanju se hranijo **kode** napak in surov čas, ne prevedena besedila. Povezava se sestavi ob izrisu: `` `${location.origin}/${locale}/my-signup#${token}` ``. Zato preklop jezika prevede vse.
- Osebna stran žeton prebere v `useEffect` ob vstopu in ob dogodku `hashchange` (nova povezava, prilepljena v isti zavihek, strani ne naloži znova) ter ga shrani v stanje. Zastarel odgovor prejšnjega žetona se zavrže. Prazen `#` pokaže S5 brez klica. To je utemeljena izjema od pravila »brez `useEffect` za podatke«, ker strežnik žetona ne dobi.
- Vsak klic akcije je v `try/catch`; tudi izpad omrežja pokaže stanje napake (F1.5, F3.2), ne `error.tsx`.
- Med klicem je preklop jezika onemogočen (`ScreenShell busy`). Next.js akcije in spremembe URL obdeluje v isti vrsti, sprememba med klicem pa bi lahko sprožila odvečno osvežitev. To je previdnost iz poznavanja kode, ni preizkušeno.
- Vsak zaslon izriše `<title>` z enim nizom (React ga prestavi v `head`); `metadata.title` se ne uporablja, ker se ob preklopu ne bi prevedel. `screen-shell` ob spremembi jezika posodobi `document.documentElement.lang`.
- Povezave med stranmi (»Na obrazec«, »Odpri mojo prijavo«) so navadni `<a>`: poln prenos počisti stanje in se izogne razliki med URL in drevesom po preklopu.
- Datum: `Intl.DateTimeFormat` (`sl-SI`, `en-GB`), `dateStyle: "long"`, `timeZone: "Europe/Ljubljana"`.

## Dostop
Računov ni. Žeton je edino dovoljenje: strežnik ob vsakem klicu preveri njegovo zgoščeno vrednost, `id` ali e-naslov iz zahteve nikoli ne določata zapisa za ogled ali izbris. Izbris prek vsake veljavne povezave odstrani celotno prijavo (sprejeta odločitev v specifikaciji).

## Dnevniki in glave
`next.config.ts`:
- `logging: false`. Next.js 16 v razvoju privzeto izpiše **argumente** server actions, torej e-naslov in žeton. Zadoščalo bi `serverFunctions: false`; izklop vsega pokrije še posredovanje brskalniške konzole v terminal.
- Za `/:locale(sl|en)` in `/:locale(sl|en)/my-signup`: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`. Za `my-signup` še `X-Robots-Tag: noindex`.
- `redirects`: `/` na `/sl`, `permanent: false`.

Napaka baze se zapiše samo kot ime operacije in koda (`signup.create ERR_SQLITE_ERROR`), nikoli sporočilo, sklad ali vhod. Odjemalec žetona in e-naslova ne piše v konzolo. Piškotkov, `localStorage`, analitike in tretjih oseb ni.

## Napake
| Vrsta | Obravnava |
|-------|-----------|
| neveljaven vnos | tipiziran rezultat, sporočilo ob polju |
| napaka baze | `signup.ts` ulovi, zapiše kodo, vrne `error` |
| omrežje ali stara različica strani | `catch` v odjemalcu, enako stanje `error` |
| nepričakovana napaka izrisa | `[locale]/error.tsx` |

## Priprava ogrodja (orkestrator, pred 1. valom)
Različice preverjene z `npm view` 25. 12. 2026.

| Paket | Različica | Opomba |
|-------|-----------|--------|
| `next`, `eslint-config-next` | 16.5.3 | `create-next-app@16.5.3` |
| `react`, `react-dom`, `tailwindcss`, `eslint` | kot jih določi `create-next-app` | |
| `typescript` | pod 6.1 | **Ne 7.x**: `typescript-eslint` in `eslint-config-next` zahtevata `<6.1.0` |
| `zod` | 4.6.7 | |
| `server-only` | 0.0.1 | |
| `radix-ui` in pomožni paketi | doda shadcn 4.24.1 | |
| `vitest` (dev) | 5.1.2 | |
| `@playwright/test` (dev) | 1.66.1 | |
| `@types/node` (dev) | 22.x | |

- `engines.node`: `>=22.13`. Brez `next-intl`, ORM in gonilnika SQLite.
- shadcn: `npx shadcn@4.24.1 init -d -b radix`, nato `add button input label alert alert-dialog`. Oboje naredi orkestrator, ker lahko spremeni `package.json`. Izbira `radix` je nujna zaradi `asChild` v `screens.md`. Kombinacija zastavic ni preizkušena. Predloga lahko doda pisavo `next/font`; odstrani jo.
- Skripte: `dev` (`next dev`), `build` (`next build`), `start` (`next start`), `lint` (`eslint .`), `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`), `test:e2e` (`playwright test`).
- `vitest.config.ts`: okolje `node`; alias `@` na `src`; alias `server-only` na absolutno pot `node_modules/server-only/empty.js`, sicer uvoz v testih vrže napako; `include` za `src/**/*.test.ts` in `tests/**/*.test.ts`; `passWithNoTests`.
- `playwright.config.ts`: mapa `e2e`, `webServer` z zgrajeno aplikacijo in `DATABASE_PATH=.data/e2e.db`, projekta s širinama 360 px in 1280 px.

## Česa nismo preverili
- `node:sqlite` pod Vitest 5 in v zgrajeni aplikaciji Next.js. Prvi preveri T1, drugega orkestrator po 2. valu. Rezerva: `better-sqlite3` 13.2.0 (ADR 0001).
- Preklop jezika in akcije po njem v resničnem brskalniku; temelji na dokumentaciji Next.js.
- Ali Next.js v kateri od glav zahteve pošlje del URL za `#`. QA naj v Playwrightu pregleda vse URL in glave: žeton sme biti samo v telesu POST.
- Neznane poti (na primer `/xx`) pokažejo vgrajeno angleško stran 404. Prevedena bi zahtevala poskusno možnost `globalNotFound`; za poskus tega ne dodamo.

## Pred javno objavo
Prehod na PostgreSQL, samodejni izbris po 12 mesecih, omejitev hitrosti, potrditev e-naslova, podatki o upravljavcu in stran o zasebnosti (`gdpr/risks.md`, R1–R5), CSP, prevedena stran 404.

## Viri
- https://nextjs.org/docs/app/api-reference/config/next-config-js/logging
- https://nextjs.org/docs/app/getting-started/linking-and-navigating (Native History API)
- https://nextjs.org/docs/app/guides/server-actions
- https://nextjs.org/docs/app/api-reference/functions/use-pathname
- https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
- https://nextjs.org/docs/app/api-reference/file-conventions/not-found
- https://react.dev/reference/react-dom/components/title
- https://ui.shadcn.com/docs/cli
