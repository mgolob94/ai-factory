# ADR 0002: Žeton je v delu osebne povezave za znakom `#`

Status: sprejeto (v okviru poskusa tovarne)
Datum: 2026-12-25

## Kontekst
Povezava deluje kot geslo in žeton ne sme v dnevnike (specifikacija). Izdanih povezav ne moremo popraviti, zato je njihovo obliko pozneje drago spremeniti.

## Možnosti
| Možnost | Prednosti | Slabosti |
|---------|-----------|----------|
| `/sl/my-signup/<žeton>` | podatke izriše strežnik | žeton je v vsakem dnevniku zahtev, tudi pri gostitelju |
| `/sl/my-signup?t=<žeton>` | enako | enako |
| `/sl/my-signup#<žeton>` | brskalnik dela za `#` ne pošlje v URL zahteve | stran potrebuje JavaScript in kratko stanje nalaganja |

## Odločitev
`/{locale}/my-signup#<žeton>`. Stran je statična lupina. Odjemalec žeton pošlje v telesu POST prek server action, tako za ogled kot za izbris. Ogled ni sprememba podatkov, vendar je en mehanizem za vse tri operacije preprostejši od dodatnega route handlerja; Next.js akcije na odjemalcu izvaja zaporedno, kar tu ne moti.

`logging: false` v `next.config.ts` je del te odločitve: Next.js v razvoju privzeto izpiše argumente server actions.

## Posledice
- Žetona ni v URL zahtev, dnevnikih gostitelja ali glavi `Referer`.
- Brez JavaScripta osebna stran ne deluje.
- Žeton ostane v zgodovini brskalnika (tveganje R6). Po izbrisu ga odjemalec odstrani iz trenutnega vnosa.
- Vsako prihodnje orodje, ki bere `location.href` (analitika, beleženje napak), bi žeton razkrilo. Pred uvedbo takega orodja odločitev preverimo znova.
