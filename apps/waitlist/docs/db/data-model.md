# Čakalna lista: podatkovni model

Datum: 2026-12-25. Poskus teče na lokalni datoteki SQLite (brez zunanjih storitev in Dockerja). To odstopa od privzetega PostgreSQL/Supabase; odločitev naj zapiše ADR.

## Gonilnik

| | `node:sqlite` (vgrajen) | `better-sqlite3` 13.2.0 |
|---|---|---|
| Node 22.24.0 | dela brez zastavice (od 22.13.0) | dela, zahteva Node 22 ali novejši |
| Stanje | **eksperimentalen** (1.1), ob zagonu izpiše opozorilo | uveljavljena knjižnica |
| Odvisnosti | nobene | domorodni modul (`node-addon-api`) |
| Transakcije | ročno (`BEGIN IMMEDIATE`) | pomožna funkcija `db.transaction()` |

**Priporočilo: `node:sqlite`.** Potrebujemo le `exec`, `prepare`, `run` in `get`, brez dodatne odvisnosti. Ves dostop je v enem strežniškem modulu, zato je zamenjava poceni. Če opozorilo ali eksperimentalno stanje nista sprejemljiva, vzamemo `better-sqlite3`. V `package.json` naj bo `engines.node >= 22.13`; koda teče v okolju Node, ne Edge.

**Brez ORM:** dve tabeli in štiri operacije. Tipi vrstic so zapisani ročno v istem modulu.

## Tabele

`subscriber` 1 : N `access_link`.

```sql
CREATE TABLE subscriber (
  id    TEXT NOT NULL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
        CHECK (email = lower(trim(email)) AND length(email) BETWEEN 3 AND 254)
) STRICT;

CREATE TABLE access_link (
  id             TEXT    NOT NULL PRIMARY KEY,
  subscriber_id  TEXT    NOT NULL REFERENCES subscriber(id) ON DELETE CASCADE,
  token_hash     BLOB    NOT NULL UNIQUE CHECK (length(token_hash) = 32),
  issued_at      INTEGER NOT NULL DEFAULT (unixepoch()),  -- UTC, sekunde
  notice_version TEXT    NOT NULL CHECK (notice_version <> '')
) STRICT;

CREATE INDEX access_link_subscriber_issued ON access_link (subscriber_id, issued_at);
```

- `CHECK` na e-naslovu je le varovalo: SQLite `lower()` pretvori samo ASCII, `trim()` odstrani samo presledke. Aplikacija **mora** pred zapisom narediti `trim().toLowerCase()`.
- `id`: `crypto.randomUUID()`.
- Žeton: `randomBytes(32).toString("base64url")`. V bazo gre samo SHA-256 niza žetona (32 bajtov); žeton se vrne uporabniku enkrat.
- `notice_version`: strežniška konstanta (zdaj `v2`), nikoli vrednost iz obrazca. Ob vsaki spremembi besedila se poveča.
- Migracija: `src/db/migrations/0001_init.sql`, različica v `PRAGMA user_version`, samo naprej.
- Datoteka baze je v `.data/` in v `.gitignore`.

Ob vsaki povezavi z bazo:

```sql
PRAGMA foreign_keys = ON;
PRAGMA secure_delete = ON;   -- sicer izbrisani naslov ostane berljiv v datoteki
PRAGMA busy_timeout = 5000;
```

Ostane privzeti način dnevnika (ne WAL). Če se uvede WAL, je po izbrisu potreben še `wal_checkpoint(TRUNCATE)`.

## Dostop in poizvedbe

Do baze dostopa samo strežnik (`server-only`). Odjemalec in anonimni uporabnik nimata neposrednega dostopa. Lastništvo dokazuje žeton: vsaka poizvedba za branje ali izbris je omejena z `token_hash`, nikoli z `id` ali e-naslovom iz zahteve. SQLite nima RLS.

| Operacija | Poizvedba | Indeks |
|---|---|---|
| F1 prijava | spodaj | unikatni `email` |
| F2 ogled | `SELECT s.email, l.issued_at FROM access_link l JOIN subscriber s ON s.id = l.subscriber_id WHERE l.token_hash = ?` | unikatni `token_hash`, PK |
| F3 izbris | spodaj | `token_hash`, PK, kaskada prek `access_link_subscriber_issued` |
| Hramba | spodaj | `access_link_subscriber_issued` |

### Ponovna prijava (ista pot kot nova)

```sql
BEGIN IMMEDIATE;
INSERT INTO subscriber (id, email) VALUES (:subscriber_id, :email)
  ON CONFLICT (email) DO NOTHING;
INSERT INTO access_link (id, subscriber_id, token_hash, notice_version)
  SELECT :link_id, id, :token_hash, :notice_version FROM subscriber WHERE email = :email;
COMMIT;
```

- Brez predhodnega `SELECT` in brez veje »že obstaja«. Odgovor je enak; razlika v času zapisa je zanemarljiva, a ni izmerjena.
- Ob napaki `ROLLBACK`, nič se ne shrani (F1.5). Med `BEGIN` in `COMMIT` ni `await`.
- Stare povezave in njihov `issued_at` se ne spremenijo, zato se rok ne podaljša.

### Izbris

```sql
DELETE FROM subscriber
 WHERE id = (SELECT subscriber_id FROM access_link WHERE token_hash = :token_hash);
```

En stavek je atomaren; kaskada izbriše vse povezave. Nič spremenjenih vrstic pomeni, da je že izbrisano, in šteje kot uspeh. Samo prek POST po potrditvi. Brez mehkega izbrisa. Ob hkratni prijavi istega naslova zapisovalna ključavnica operaciji razvrsti: prijava po izbrisu ustvari nov zapis.

### Hramba (12 mesecev od najstarejše povezave)

```sql
DELETE FROM subscriber WHERE id IN (
  SELECT subscriber_id FROM access_link
   GROUP BY subscriber_id
  HAVING min(issued_at) <= unixepoch(:now, 'unixepoch', '-12 months')
);
```

`:now` je čas v sekundah (omogoča test). Samodejno proženje je izven obsega, a obvezno pred resnično uporabo (R3). Na 29. februar SQLite meja pade na 1. marec prejšnjega leta.

## Prehod na PostgreSQL z RLS

- Tipi: `id uuid`, `token_hash bytea` (`octet_length = 32`), `issued_at timestamptz default now()`; `CHECK` z `btrim`; meja hrambe `now() - interval '12 months'`. `PRAGMA` odpadejo.
- `ENABLE ROW LEVEL SECURITY` na obeh tabelah, **brez pravil** za `anon` in `authenticated` (vse zavrnjeno za select, insert, update, delete), poleg tega `REVOKE ALL`. Uporabniških računov ni, zato pravil po lastniku ni. Test: `anon` in `authenticated` ne moreta brati ne pisati; z žetonom A ni mogoče videti ali izbrisati B.
- Lastnik tabel in `service_role` RLS obideta, zato omejitev s `token_hash` v poizvedbah ostane nujna.
- `ON CONFLICT DO NOTHING` ni več dovolj: hkratni izbris lahko pusti prijavo brez povezave. Uporabi `ON CONFLICT (email) DO UPDATE SET email = excluded.email RETURNING id`, ki vrstico zaklene, in z dobljenim `id` vstavi povezavo v isti transakciji.
- Prek `supabase-js` večstavčne transakcije ni: prijava gre v SQL funkcijo (`EXECUTE` odvzet `public`, `anon`, `authenticated`) ali prek neposredne povezave na bazo.
- SQL je za Postgres ločena začetna migracija. Določiti je treba varnostne kopije in ponovitev izbrisov po obnovitvi.
- SQLite datoteka se na Vercelu ne ohrani; objava zahteva ta prehod.

## Odprto

- Potekla, a še ne počiščena prijava: ponovna oddaja ji doda povezavo, ki jo naslednje čiščenje izbriše skupaj z naslovom, čeprav je privolitev sveža. Pred resnično uporabo naj produkt in GDPR odločita, ali prijava potekli zapis najprej izbriše.
