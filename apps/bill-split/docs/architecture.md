# Razdeli račun: arhitektura

Next.js 16.5.3 (App Router), React 19.3, Tailwind 4, TypeScript strict. Dve statični strani, izračun (`/`) in obvestilo o zasebnosti (`/zasebnost`), ter stran 404; ves izračun teče v brskalniku.

## Komponente in meja strežnik/odjemalec
| Datoteka | Vrsta | Naloga |
|---|---|---|
| `src/app/layout.tsx` | strežnik | `<html lang="sl">`, statični `metadata` (samo opis iz `sl`), `viewport` privzet; vsebino ovije v `<AppStateProvider>` |
| `src/app/page.tsx` | strežnik | izriše `<BillSplitter />` in povezavo na `/zasebnost` |
| `src/app/zasebnost/page.tsx` | strežnik | izriše `<PrivacyNotice />` in povezavo nazaj na `/` |
| `src/app/not-found.tsx` | strežnik | stran 404 (stanje 404): izriše `<NotFoundNotice />` in povezavo nazaj na `/`; prehod s te strani Next.js vedno izvede kot polno nalaganje, zato se jezik ponastavi na `sl` |
| `src/components/app/app-state.tsx` | **odjemalec** (`"use client"`) | `AppStateProvider` in `useAppState`: jezik, trije vnosi in oznake napak; `<title>`, `lang` in fokus po navigaciji |
| `src/components/app/bill-splitter.tsx` | **odjemalec** (`"use client"`) | polja, razčlenjevanje in izračun; potrebuje dogodke in skupno stanje |
| `src/components/app/privacy-notice.tsx`, `not-found-notice.tsx`, `page-link.tsx` | **odjemalec** (`"use client"`) | besedilo o zasebnosti, sporočilo 404 in povezava med stranema (ob priklopu vnaprej naloži obe strani); jezik berejo iz skupnega stanja |
| `src/components/app/*` (ostalo) | del odjemalčevega drevesa | glava strani, polje z napako, rezultat, razčlenitev, preklop jezika |
| `src/components/ui/*` | brez lastnega stanja | osnovni elementi v slogu shadcn |
| `src/lib/bill.ts`, `format.ts` | čiste funkcije | razčlenjevanje, izračun, zapis zneskov |
| `src/lib/routes.ts` | konstanta | `PRIVACY_PATH` |
| `messages/*.json`, `src/i18n/messages.ts` | podatki | besedila SL/EN (ADR 0001) |

## Pretok podatkov
Vnos -> niz v stanju `AppStateProvider` (neobdelan, se ne spreminja) -> `parse*` (celo število ali `null`) -> če so vsi trije veljavni, `calculateSplit` -> `formatEuro` v izbranem jeziku. Rezultat se izpelje ob vsakem izrisu; ni efektov, gumba ali nalaganja.

## Pogodbe
```ts
// src/lib/bill.ts
export function parseBillCents(raw: string): number | null; // 1..10_000_000
export function parseTipPercent(raw: string): number | null; // 0..100
export function parsePeople(raw: string): number | null;     // 1..50
export type Split = {
  perPersonCents: number; tipCents: number; totalCents: number;
  paidCents: number; surplusCents: number;
};
export function calculateSplit(billCents: number, tipPercent: number, people: number): Split;
// src/lib/format.ts
export type Locale = "sl" | "en";
export function formatEuro(cents: number, locale: Locale): string;
// src/i18n/messages.ts
export type Messages = typeof sl; // from messages/sl.json
export const messages: Record<Locale, Messages>;
// src/components/ui
// input.tsx: Input (native input props); label.tsx: Label (native label props)
// button.tsx: Button, buttonVariants; variant "default" | "outline"
// card.tsx: Card (native div props)
```
- Razčlenjevanje: najprej `trim()`. Znesek ustreza `^\d+([.,]\d{0,2})?$`; cente sestavi iz celega in decimalnega dela, brez `parseFloat`. Napitnina in osebe: `^\d+$`.
- Izračun samo s celimi števili: `totalCents = Math.floor((billCents * (100 + tipPercent) + 99) / 100)`; `perPersonCents = Math.floor((totalCents + people - 1) / people)`. 100 € pri 10 % da natanko 11000.
- `formatEuro`: `Intl.NumberFormat` (`sl-SI`, `en-IE`), EUR, **`useGrouping: "always"`**. Brez tega `sl-SI` izpiše `1234,50 €` namesto `1.234,50 €` (preverjeno v Node 22). Pred `€` v `sl` stoji nedeljivi presledek (U+00A0).

Ključi sporočil: `meta.description`, `title`, `language.{label,sl,en}`, `fields.{bill,tip,people}`, `errors.{bill,tip,people}`, `result.{perPerson,tip,total,paid,surplus,incomplete}`, `notFound.{title,body}`, `privacy.{link,back,title}`, `privacy.sections.*` (`heading` in odstavki).

## Vedenje vmesnika
- Začetne vrednosti: `""`, `"10"`, `"2"`. Polja so `type="text"` z `inputMode` `decimal` (znesek) oziroma `numeric`, `autoComplete="off"`, brez `<form>` (Enter ne sme ponovno naložiti strani).
- Napaka: pokaže se po `blur`, če je vnos neveljaven, in izgine takoj, ko je veljaven. Prazen znesek ni napaka. `aria-invalid`, `aria-describedby`, območje napake `aria-live="polite"`.
- Rezultat: območje `aria-live="polite"` je vedno v DOM; kaže zneske ali `result.incomplete`. `paid` in `surplus` samo pri `surplusCents > 0`.
- Jezik: `useState<Locale>("sl")` v `AppStateProvider`; gumba z `aria-pressed`. URL, piškotki in shramba se ne uporabljajo. Ponudnik je v korenski postavitvi, zato jezik, vnosi in napake preživijo prehod med stranema, osvežitev pa jih ponastavi.
- `<html lang>` in `<title>`: korenska postavitev se ob preklopu ne izriše znova, zato `AppStateProvider` v `useEffect` nastavi `document.documentElement.lang = locale`. `<title>` izriše v JSX glede na jezik in pot (vsaka pot razen `/` in `/zasebnost` dobi naslov strani 404); to je edini `<title>`, zato `metadata` naslova ne sme vsebovati (po navigaciji bi prepisal jezik). Pokrivata `e2e/language.spec.ts` (F2.2) in `e2e/privacy-page.spec.ts`.
- Zasebnost: besedilo je v `messages/*.json` in se mora ujemati z `docs/gdpr/privacy-policy.{sl,en}.md` (preverja E2E). Po prehodu med stranema se fokus premakne na `h1`, ob prvem nalaganju ne.

## Prijava, podatki, zunanje storitve
Brez prijave, API-jev, baze, zunanjih storitev, analitike, piškotkov in okoljskih spremenljivk. Vnosi ne zapustijo naprave.

## Napake in delovanje brez povezave
Strežniških napak pri izračunu ni; neveljaven vnos vrne `null` in ne sproži izjeme, zato posebnih strani za napake in nalaganje ni. Po nalaganju izračun ne zahteva ničesar več: brez `next/dynamic`, poznih uvozov in oddaljenih virov. Edina povezava je `next/link` na drugo stran. `PageLink` ob priklopu z `router.prefetch` vnaprej naloži `/` in `/zasebnost` (prva naložitev strani se ne šteje kot vnaprejšnja), zato prehod med stranema deluje brez povezave in ohrani vnose ter jezik (`e2e/privacy-page.spec.ts`). Znana in sprejeta omejitev: po izteku 5-minutnega predpomnilnika odjemalca prehod brez povezave ne deluje. Pisava je sistemska (brez `next/font`), da se ob preklopu jezika nič ne prenaša. Service worker ni potreben.

## Gostovanje
Enako na Vercel in Hetzner: `npm ci && npm run build`, nato `npm start` (Node >= 22.13, `PORT` neobvezen). Brez `output: "standalone"` in posebnosti ponudnika. **Preverjanje zdravja: `GET /` vrne 200**; stran je statična, ločene poti za to ni.

## Mape
`src/{app,components/{ui,app},lib,i18n}`, `messages/`, `e2e/`, `docs/`. Testi enot so ob kodi (`src/lib/*.test.ts`).
