# Čakalna lista: objava

Datum: 2026-12-25. Povezano: `runbook.md`, `backup.md`, ADR 0001, `../gdpr/risks.md`.

## Stanje: aplikacije še ni mogoče objaviti
To je lokalni poskus. Datoteka SQLite se na Vercelu ne ohrani, zato **projekta na Vercelu še ne povezuj z repozitorijem**. Nič od spodnjega o produkciji še ni preizkušeno.

## Okolja
| Okolje | Stanje | Baza |
|---|---|---|
| Lokalno | deluje; `dev` in `start` poslušata samo na `127.0.0.1` | `.data/waitlist.db` |
| CI | `.github/workflows/waitlist.yml`, samo preverjanje, brez skrivnosti | začasna datoteka |
| Predogled | ne obstaja | ločen projekt Supabase s testnimi podatki in ključi |
| Produkcija | ne obstaja | Supabase v regiji EU |

Lokalno (v `apps/waitlist`, Node 22.13+): `npm ci && npm run build && npm run start`.

## Spremenljivke
| Ime | Kje | Opomba |
|---|---|---|
| `SITE_URL` | samo produkcija, ob gradnji | javni naslov s `https://`; brez njega `robots.txt` zavrne vse pajke, zato ga po objavi preveri |
| `DATABASE_PATH` | lokalno, neobvezno | privzeto `.data/waitlist.db`; po prehodu na PostgreSQL odpade |
| `PLAYWRIGHT_CHROMIUM_PATH` | testi, neobvezno | nastavi v lupini |

Spremenljivke za povezavo na Supabase še ne obstajajo. Imena določi izvedba; vrednosti vpiše uporabnik v nastavitvah projekta Vercel, ločeno za Preview in Production, in jih dopiše v `.env.example` brez vrednosti.

## Pred resnično objavo
1. PostgreSQL na Supabase z RLS in ločeno začetno migracijo (`../db/data-model.md`); `src/db` postane asinhron.
2. Potrditev e-naslova, omejitev hitrosti, samodejni izbris po 12 mesecih (R1, R3, R5).
3. Upravljavec, kontakt, objavljena politika zasebnosti, pogodbi o obdelavi, roki dnevnikov in kopij; pregled pravnika (R2, R4, R8).
4. CSP.
5. Kopije in vaja obnovitve za PostgreSQL (`backup.md`), zunanji nadzor `/api/health` (`runbook.md`).
6. Projekt Vercel z Root Directory `apps/waitlist` in Node 22.
7. Zaščita veje `main`: sprememba samo prek PR z uspešnim CI. **CI sam objave ne ustavi**, Vercel objavi ob vsaki združitvi. Preverjanje je filtrirano po poteh, zato kot obvezno (required) obvisi pri PR-jih drugih aplikacij; to je treba rešiti, preden ga nastaviš kot obveznega.

## Izdaja (po izpolnjenih pogojih)
Vse korake v produkciji izvede uporabnik.
1. Odpri PR; počakaj na uspešen CI.
2. Na predogledu preveri `/sl`, `/en`, prijavo, osebno stran, izbris in `/api/health`, samo s testnimi naslovi.
3. Če je v izdaji migracija: naredi kopijo baze, nato migracijo zaženi kot ločen korak, najprej na predogledu, potem v produkciji. Delovati mora tudi s staro kodo (najprej dodajaj, odstranjuj šele v kasnejši izdaji).
4. Zabeleži trenutno produkcijsko objavo (cilj povrnitve).
5. Združi PR v `main`. To je produkcijska izdaja.
6. Ponovi preverjanja iz točke 2 v produkciji in testno prijavo izbriši. Spremljaj dnevnike.

## Povrnitev
1. Vercel → projekt → **Instant Rollback** → prejšnja objava. Na načrtu Hobby je mogoča samo neposredno prejšnja.
2. Preveri `/sl` in `/api/health`.
3. Povrnitev ne spremeni baze in uporabi spremenljivke stare objave. Migracij ne obračaj na hitro; napako popravi z novo migracijo.
4. Po povrnitvi Vercel **izklopi samodejno dodeljevanje produkcijskih domen**: nove združitve ne gredo v živo. Popravek združi prek PR, nato novo objavo ročno promoviraj (Promote); s tem se samodejno dodeljevanje spet vklopi.
5. Obnovitev baze je ločena odločitev: lahko obudi izbrisane prijave in izgubi novejše (`backup.md`).

Vir za obnašanje povrnitve: <https://vercel.com/docs/instant-rollback> (shranjena kopija, prebrana 2026-12-25).
