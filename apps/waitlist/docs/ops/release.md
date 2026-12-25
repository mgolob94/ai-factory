# Priprava objave 0.1.0

Datum: 2026-12-25. Odločitev agentov: **ni za javno objavo.** Aplikacija je lokalni preizkus tovarne.

## Rezultati preverjanj
| Preverjanje | Rezultat |
|-------------|----------|
| typecheck, lint, build | uspešno |
| enotski in integracijski testi | 109 od 109 |
| E2E, namizje in telefon (Chromium) | 36 od 36 |
| CI na GitHubu | ni preverjeno, potek še ni tekel |

## Odprte najdbe
Glej [pregled](../reviews/2026-12-25-1.md). Kritičnih in visokih ni.

## Pred javno objavo
- [ ] PostgreSQL z RLS namesto SQLite in nova vaja obnovitve
- [ ] omejitev hitrosti, zaščita pred boti in potrditev e-naslova
- [ ] samodejni izbris po 12 mesecih
- [ ] upravljavec, kontakt in stran s politiko zasebnosti, ki jo pregleda pravnik
- [ ] ime izdelka, domena in `SITE_URL`

Koraki objave in povrnitve so v [deploy.md](deploy.md).
