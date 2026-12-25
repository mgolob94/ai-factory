# Runbook (lokalni poskus)

**Spremljanje ni vključeno.** Ni nadzora dosegljivosti, zbiranja dnevnikov ne alarmov; spodnje je postopek in predlog. Objava in povrnitev: `deploy.md`. Kopije: `backup.md`.

## Preverjanje zdravja
`curl -i http://localhost:3000/api/health` vrne `200 {"status":"ok"}` ali `503 {"status":"error"}`. Odpre bazo (in jo po potrebi ustvari) ter prebere obe tabeli, brez osebnih podatkov.

Ne zazna: polnega ali samo za branje priklopljenega diska (preverja le branje), napačnega `DATABASE_PATH` (ustvari prazno bazo in vrne 200) in datoteke, izbrisane med tekom (odprta povezava dela naprej). Po posegu v datoteko aplikacijo znova zaženi.

## Cilji (SLO, predlog za čas po objavi)
| Cilj | Meja | Merjenje |
|---|---|---|
| Dosegljivost | 99 % preverjanj `/api/health` in `/sl` uspe (30 dni) | zunanje preverjanje vsako minuto |
| Prijava | največ 1 % oddaj konča z napako | `signup.create` v dnevniku; uspehi se ne beležijo, zato delež še ni merljiv |
| Izbris | noben zahtevek za izbris ne ostane neizveden | vsak `signup.delete` v dnevniku |

Brezplačno orodje po objavi: Uptime Kuma na lastnem strežniku ali `curl` v cronu. Plačljivih storitev zdaj ne predlagamo.

## Dnevniki
Na standardni izhod procesa: `<operacija> <koda>` (`signup.create`, `signup.view`, `signup.delete`, `health.db`). Brez e-naslovov in žetonov. Napake SQLite imajo praviloma isto kodo `ERR_SQLITE_ERROR`, zato vzrok ugotovi spodaj. Kje in kako dolgo se dnevniki hranijo, določi GDPR agent.

## Alarmi
| Alarm | Verjetni vzrok | Prvo preverjanje | Popravek | Kdaj naprej |
|---|---|---|---|---|
| `/sl` ni dosegljiv | proces ne teče ali vrata zasedena | ali proces teče; izpis ob zagonu; Node ≥ 22.13 | znova zaženi; po slabi spremembi povrni po `deploy.md` | po povrnitvi še vedno ne dela → razvijalec |
| `health` 503 / `health.db` | pravice ali disk, pokvarjena datoteka, zaklenjena baza, zagon iz napačne mape (manjka `src/db/migrations`) | `df -h`, `ls -l .data/`, delovna mapa, drugi procesi nad bazo | sprosti disk ali popravi pravice, ustavi odvečni proces, zaženi iz `apps/waitlist` | `integrity_check` ni `ok` → `backup.md`, obvesti uporabnika |
| `signup.create` / `signup.view` | isto, ali poln disk (health ostane 200) | kot zgoraj; poskusna prijava s testnim naslovom, nato jo izbriši | kot zgoraj | ponavlja se po ponovnem zagonu → razvijalec |
| `signup.delete` | baza zaklenjena ali ni zapisljiva | disk in pravice | popravi; uporabnik izbris ponovi (ponovitev je varna) | če ga ne more → izbris ročno na zahtevo, obvesti uporabnika (GDPR) |

Celovitost baze:

```bash
node -e 'const {DatabaseSync}=require("node:sqlite");console.log(new DatabaseSync(process.env.DATABASE_PATH||".data/waitlist.db",{readOnly:true}).prepare("PRAGMA integrity_check").get())'
```
