# ADR 0003: Jezik je v poti, preklop ne naloži strani, `next-intl` ne uporabimo

Status: sprejeto (v okviru poskusa tovarne)
Datum: 2026-12-25

## Kontekst
Preklop SL/EN mora prevesti vsak zaslon (F1.6), pri tem pa ohraniti vpisani naslov in osebno povezavo, ki se prikaže samo enkrat. Jezik naj bo v poti in brez piškotkov (`../gdpr/register.md`). Privzeta izbira tovarne je `next-intl`. Besedil je okoli 45, brez parametrov in množin; oblikujemo en sam datum.

## Možnosti
| Možnost | Prednosti | Slabosti |
|---------|-----------|----------|
| `next-intl` z običajno navigacijo med `/sl` in `/en` | privzeto v tovarni | navigacija v drug `[locale]` zavrže stanje, torej povezavo; stanje bi morali shraniti drugam |
| `next-intl` samo kot ponudnik besedil | znan vmesnik | odvisnost brez koristi: ni množin, parametrov ali usmerjanja |
| JSON in dva hooka, preklop z `history.replaceState` | brez odvisnosti, stanje ostane, ključe preveri TypeScript | oba jezika sta v paketu odjemalca (nekaj kB); odstopa od privzetega |

## Odločitev
Tretja možnost. Preklop kliče `window.history.replaceState` z zamenjanim jezikovnim delom poti in nespremenjenim `location.hash`. `useLocale()` jezik izpelje iz `usePathname()`, ki ga Next.js ob tem posodobi; dokumentacija navaja prav primer preklopa jezika. `useMessages()` vrne objekt iz `messages/{locale}.json`. Oba jezika morata imeti isti tip, zato manjkajoč ključ ustavi preverjanje tipov.

## Posledice
- Vpis, povezava, napake in odprto okno ob preklopu ostanejo; po ponovnem nalaganju ostane izbrani jezik.
- Zasloni so odjemalske komponente. Stanje jih tako ali tako zahteva.
- `<html lang>` in `<title>` je treba ob preklopu posodobiti v odjemalcu.
- Odločitev velja samo za to aplikacijo. Na `next-intl` preidemo, ko besedila potrebujejo množine ali parametre ali ko se pojavijo večje strežniško izrisane strani. Datoteke JSON ostanejo uporabne.
