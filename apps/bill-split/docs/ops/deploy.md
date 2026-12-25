# Razdeli račun: objava na Hetzner

Cilj: Hetzner (izbral uporabnik, 2026-12-25). Domena še ni znana (`<domena>`). Objavi projekt Deploy, šele po potrditvi uporabnika. CI (`.github/workflows/bill-split.yml`) samo preverja in ne objavlja.

## Okolja
| Okolje | Kje | Zagon |
|--------|-----|-------|
| Lokalno | razvijalčev računalnik | `npm run dev` |
| CI | GitHub Actions | preverjanja in E2E na `127.0.0.1:3110` |
| Produkcija | strežnik Hetzner (lokacija v EU) | navaden proces Node za posrednikom TLS |

Predogledov, baze, skrivnosti in testnih podatkov ni.

## Spremenljivke
| Ime | Kdaj | Obvezna | Namen |
|-----|------|---------|-------|
| `PORT` | izvajanje | ne (privzeto 3000) | vrata strežnika; nastavi se v okolju procesa, ne v `.env` |
| `PLAYWRIGHT_CHROMIUM_PATH` | samo testi | ne | lasten Chromium za Playwright; na strežniku ni potrebna |

## Zahteve strežnika
- Node.js 22 (najmanj 22.13, enako kot CI) in npm. Podpora za Node 22 se konča 2027-04-30, do takrat je treba preiti na novejši LTS.
- Ena instanca zadošča. Aplikacija je statična stran brez stanja; trajnega diska ne potrebuje.
- Posrednik TLS (Caddy ali nginx). Javno sta odprta samo 80 in 443.
- Docker ni potreben.

## Zagon
V mapi `apps/bill-split`, pod uporabnikom brez skrbniških pravic:

```
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
```

- `-H 127.0.0.1` je obvezen, sicer strežnik posluša na vseh vmesnikih.
- Proces naj nadzira systemd: `WorkingDirectory=/srv/bill-split/current/apps/bill-split`, `Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1`, `Restart=on-failure`, `KillSignal=SIGTERM`, `SuccessExitStatus=143`, polna pot do `node` v `ExecStart`.
- SIGTERM: proces se ustavi s kodo 143, kar je pričakovano.

## Pomnilnik in disk
Izmerjeno 2026-12-25 na commitu `c391232` (Linux, Node 22.24.0, 4 jedra); za commit objave je to ocena.

| Stanje | Vrednost |
|--------|----------|
| Izvajanje, mirovanje | približno 115 MB |
| Izvajanje po 2000 zahtevah `GET /` (20 hkrati) | približno 165 MB |
| Gradnja (`npm run build`), vrh vseh procesov | približno 680 MB; `npm ci` ni merjen |
| Disk na izdajo | približno 770 MB (`node_modules` in `.next`) |

Priporočilo: za aplikacijo predvideti 256 MB, za gradnjo na strežniku vsaj 1 GB prostega pomnilnika.

## Posrednik TLS
- Posreduje `https://<domena>` na `127.0.0.1:3000`; HTTP preusmeri na HTTPS.
- HSTS doda posrednik (aplikacija ga ne pošilja). Ob prvi objavi `Strict-Transport-Security: max-age=300`, po preverjenem delovanju `max-age=31536000`. Brez `includeSubDomains` in `preload`, dokler domena ni znana in pregledana.
- Drugih varnostnih glav posrednik ne podvaja; pošilja jih aplikacija.
- Posrednik naj ne predpomni HTML (aplikacija pošlje `s-maxage=31536000`, zato bi po izdaji stregel staro stran).

### Dnevniki (`docs/gdpr/register.md`, D1)
- Dnevniki dostopa so vključeni, kot piše v obvestilu o zasebnosti, in se samodejno izbrišejo po največ 14 dneh, skupaj z varnostnimi kopijami. Če se ob objavi izklopijo, je treba najprej popraviti obvestilo (`docs/gdpr/privacy-policy.{sl,en}.md` in `messages/{sl,en}.json`).
- Dnevniki napak posrednika lahko vsebujejo IP-naslove, zato tudi zanje velja izbris po največ 14 dneh (dnevna rotacija z `logrotate` ali `MaxRetentionSec` v journald, ki velja za ves dnevnik strežnika).
- `next start` zahtev ne beleži.

## Kontrola zdravja
`GET /` vrne 200. Lokalno: `curl -fsS -o /dev/null http://127.0.0.1:3000/`; od zunaj isto na `https://<domena>/`.

## Izdaja
Objavi se natanko commit iz `docs/ops/handoff.md`. Migracij in varnostne kopije ni. Vsaka izdaja ima svojo mapo, zato stara teče med gradnjo nove.

1. Uporabnik potrdi produkcijo; CI za commit je zelen.
2. Zapiši trenutni commit: `readlink /srv/bill-split/current`.
3. Pridobi izvorno kodo in preveri commit:
   ```
   git clone https://github.com/mgolob94/ai-factory /srv/bill-split/releases/<sha>
   git -C /srv/bill-split/releases/<sha> checkout --detach <sha>
   git -C /srv/bill-split/releases/<sha> rev-parse HEAD
   ```
4. V `/srv/bill-split/releases/<sha>/apps/bill-split`:
   ```
   npm ci --include=dev
   NEXT_TELEMETRY_DISABLED=1 npm run build
   ```
   Če kateri ukaz ne uspe, se ustavi; stara izdaja teče naprej.
5. Preklopi in ponovno zaženi:
   ```
   ln -sfn /srv/bill-split/releases/<sha> /srv/bill-split/current
   sudo systemctl restart bill-split
   ```
   Ob ponovnem zagonu je nekaj sekund izpada.
6. Preveri zdravje lokalno in od zunaj, glavno pot (vnos zneska, napitnine, števila oseb) v obeh jezikih na telefonu ter glavi HSTS in `Content-Security-Policy`.

Obdrži vsaj prejšnjo izdajo.

## Povrnitev
1. `ln -sfn /srv/bill-split/releases/<prejšnji-sha> /srv/bill-split/current`
2. `sudo systemctl restart bill-split`
3. Ponovi preverjanje iz koraka 6.

Če mape prejšnje izdaje ni več, jo zgradi po korakih 3 in 4.

## Umik ob prvi objavi
Prejšnje izdaje ni, zato se aplikacija umakne:
1. `sudo systemctl disable --now bill-split`
2. Odstrani nastavitev strani v posredniku in ga ponovno naloži.
3. Odstrani zapis DNS za `<domena>`, če je bil dodan samo za to aplikacijo.

## Nadzor
- Dostopnost: zunanji nadzor vsakih 5 minut preverja `https://<domena>/` (pričakuje 200) in obvesti uporabnika po dveh zaporednih neuspehih.
- Disk: opozorilo pri 80 % zasedenosti; stare izdaje brisati, obdržati zadnji dve.
- Certifikat: posrednik ga obnavlja sam (Caddy) oziroma prek `certbot` (nginx); zunanji nadzor opozori, ko do izteka ostane manj kot 14 dni.

Orodje za nadzor in prejemnik obvestil še nista izbrana.

## Odprto pred objavo
- Domena in DNS.
- Ime upravljavca in kontaktni e-naslov namesto `[IZPOLNI: ...]` v `messages/{sl,en}.json`, `docs/gdpr/privacy-policy.{sl,en}.md` in `docs/gdpr/register.md`.
- V `docs/gdpr/register.md`: upravljavec, pogodba o obdelavi s Hetznerjem; dostop do strežnika z dvofaktorsko prijavo.
