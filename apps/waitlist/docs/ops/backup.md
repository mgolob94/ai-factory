# Varnostne kopije in obnovitev (lokalni poskus, SQLite)

## Stanje
- Baza je ena datoteka: `DATABASE_PATH`, privzeto `.data/waitlist.db`.
- **Samodejnih kopij ni.** Poskus vsebuje samo testne podatke, zato rednih kopij ne priporočamo.
- Kopija se naredi ročno, pred posegom v bazo. Hrani se **največ 7 dni**, nato se izbriše (predlog, potrdi naj ga GDPR agent).
- Kopija vsebuje e-naslove. Hrani jo zunaj repozitorija, z dostopom samo zase, in je ne pošiljaj.
- Koda ni del te kopije: je v gitu.

## Kopija
Deluje tudi med tekom aplikacije. Baze ne kopiraj s `cp`: kopija je lahko nedosledna. Ukaz zaženi v `apps/waitlist`.

```bash
# backup
umask 077
mkdir -p "${BACKUP_DIR:-$HOME/waitlist-backups}"
SRC="${DATABASE_PATH:-.data/waitlist.db}" \
OUT="${BACKUP_DIR:-$HOME/waitlist-backups}/waitlist-$(date -u +%Y%m%dT%H%M%SZ).db" \
node -e '
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(process.env.SRC, { readOnly: true });
db.exec("PRAGMA busy_timeout = 5000");
db.prepare("VACUUM INTO ?").run(process.env.OUT);
console.log(process.env.OUT);
'
```

## Obnovitev
1. **Ustavi aplikacijo** (vse procese). Sicer teče naprej na stari datoteki.
2. Zaženi spodnji ukaz z `BACKUP=/pot/do/kopije.db`.
3. Zaženi aplikacijo in preveri `curl -i http://localhost:3000/api/health` (pričakovano 200).
4. Ko je preverjeno, izbriši `<baza>.before-restore*`. Vsebuje osebne podatke.

Ukaz trenutno bazo preimenuje v `<baza>.before-restore`, iz kopije odstrani prijave, ki so bile medtem izbrisane, in prijave, starejše od 12 mesecev. Šele nato datoteko postavi na mesto.

```bash
# restore
DB="${DATABASE_PATH:-.data/waitlist.db}" BACKUP="$BACKUP" node -e '
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");
const { DB, BACKUP } = process.env;
const old = DB + ".before-restore";
const tmp = DB + ".restoring";
if (fs.existsSync(old)) throw new Error("Remove or rename first: " + old);
if (!fs.existsSync(BACKUP)) throw new Error("Backup not found");
if (!fs.existsSync(DB)) throw new Error("No current database: deletions cannot be replayed, see backup.md");
fs.renameSync(DB, old);
if (fs.existsSync(DB + "-journal")) fs.renameSync(DB + "-journal", old + "-journal");
fs.rmSync(tmp, { force: true });
fs.copyFileSync(BACKUP, tmp);
fs.chmodSync(tmp, 0o600);
const db = new DatabaseSync(tmp);
db.exec("PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;");
db.prepare("ATTACH DATABASE ? AS cur").run(old);
const one = (sql) => Object.values(db.prepare(sql).get())[0];
if (one("PRAGMA main.integrity_check") !== "ok") throw new Error("Backup is damaged");
if (one("PRAGMA cur.integrity_check") !== "ok") throw new Error("Current database is damaged, see backup.md");
const total = one("SELECT count(*) FROM main.subscriber");
const shared = one("SELECT count(*) FROM main.subscriber WHERE id IN (SELECT id FROM cur.subscriber)");
if (total > 0 && shared === 0) throw new Error("Current database shares nothing with the backup, see backup.md");
const deleted = db.prepare("DELETE FROM main.subscriber WHERE id NOT IN (SELECT id FROM cur.subscriber)").run();
const expired = db.prepare(
  "DELETE FROM main.subscriber WHERE id IN (SELECT subscriber_id FROM main.access_link GROUP BY subscriber_id HAVING min(issued_at) <= unixepoch(?, ?))"
).run("now", "-12 months");
console.log("replayed deletions:", deleted.changes, "expired:", expired.changes, "restored:", one("SELECT count(*) FROM main.subscriber"));
db.close();
fs.renameSync(tmp, DB);
'
```

Če se ukaz ustavi z napako, aplikacije ne zaganjaj. Prejšnja baza je v `<baza>.before-restore`, nedokončana v `<baza>.restoring`. Za vrnitev v prejšnje stanje preimenuj `.before-restore` (in morebitni `.before-restore-journal`) nazaj ter izbriši `.restoring`.

## Obljuba izbrisa
Obvestilo ob obrazcu pravi, da se podatki hranijo do izbrisa, najdlje 12 mesecev.

- `secure_delete` prepiše izbrisano vsebino **samo v živi datoteki**. Kopije, narejene pred izbrisom, naslov še vsebujejo, dokler jih ne izbrišemo. Zato rok 7 dni.
- Obnovitev bi izbrisane prijave obudila. Ukaz jih ponovno izbriše s primerjavo s trenutno bazo: česar v njej ni, se odstrani.
- **Če je trenutna baza izgubljena, pokvarjena ali nova (prazna), izbrisov po kopiji ni mogoče poznati**, ker dnevnika izbrisov ni. Takrat kopije ne obnovi: pri poskusu začni s prazno bazo. Drugačno odločitev sprejme uporabnik.
- Prijave in povezave po času kopije se pri obnovitvi izgubijo.
- Začasni dnevnik transakcije se le zbriše, ne prepiše (`../gdpr/risks.md`, R9). `secure_delete` tudi ne velja za posnetke diska ali kopije celega računalnika.

## Ob objavi
Datoteka SQLite na Vercelu ne preživi, ta postopek velja samo lokalno. Za PostgreSQL je treba na novo določiti kopije, njihove roke, trajen seznam izbrisov (samo ID) za ponovitev po obnovitvi in vajo obnovitve.

## Vaje obnovitve
| Datum | Kaj | Izid |
|---|---|---|
| 2026-12-25 | Začasna baza v `/tmp` (kopija aplikacije, testni naslovi, Node 22.24): kopija, nato izbris ene in dodajanje ene prijave, nato obnovitev; ena prijava postarana na 13 mesecev | Prvi poskus je **padel** (napaka v SQL za hrambo), ukaz je popravljen. Ponovitev uspela: 1 izbris ponovljen, 1 pretečena odstranjena, 1 obnovljena; preostala povezava deluje, izbrisane ni v datoteki. Kopija je izbrisani naslov še vsebovala. Pri novi prazni bazi se ukaz ustavi. |

Ni preverjeno: obnovitev pravih podatkov, obnovitev ob hkrati tekoči aplikaciji, `curl` na zagnan strežnik.
