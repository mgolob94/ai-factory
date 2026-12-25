# Čakalna lista: evidenca obdelave osebnih podatkov

> Osnutek, ki ga je pripravil AI agent. Ni pravni nasvet. Pred objavo naj ga pregleda pravnik.

Datum: 2026-12-25
Stanje: zgrajeno, lokalni poskus z izmišljenimi naslovi. Preverjeno z branjem kode, brez zagona aplikacije.

## Upravljavec
Naziv, naslov, kontakt: **[IZPOLNI]**
Pooblaščena oseba za varstvo podatkov: **[IZPOLNI ali "ni imenovana" z razlogom]**

## Dejavnosti obdelave
| ID | Namen | Kategorije posameznikov | Podatki | Pravna podlaga | Rok hrambe | Kdo ima dostop | Kje je shranjeno |
|----|-------|-------------------------|---------|----------------|------------|----------------|------------------|
| D1 | Obvestilo o lansiranju izdelka (prijava, ogled, izbris). Pošiljanja e-pošte aplikacija še nima | Obiskovalci, ki oddajo obrazec (ali nekdo, čigar naslov vpiše drug) | E-naslov; za vsako povezavo zgoščena vrednost žetona, čas izdaje, različica obvestila; tehnična ID-ja | Privolitev, člen 6(1)(a) | Do izbrisa. Obvestilo obljublja najdlje 12 mesecev od prve prijave; **samodejnega izbrisa še ni** | Strežniški del aplikacije; kdor ima dostop do datoteke baze **[IZPOLNI]** | SQLite, lokalna datoteka `.data/waitlist.db` (ali `DATABASE_PATH`), izven gita |

**Zakaj privolitev.** Edini namen je, da oseba na lastno željo pozneje dobi obvestilo o izdelku. Privolitev je oddaja obrazca ob vidnem obvestilu, brez ločenega potrditvenega polja. Obrazec se uporablja samo za ta en namen.

## Podatkovna polja
| Polje | Čemu | Ali gre brez njega |
|-------|------|--------------------|
| `subscriber.email` (obrezan, male črke, edinstven, v berljivi obliki) | Vsebina prijave | Ne |
| `access_link.token_hash` (SHA-256) | Ogled in izbris brez računa | Ne. Žetona v berljivi obliki ne hranimo |
| `access_link.issued_at` | Prikaz na osebni strani, čas privolitve, rok hrambe | Ne |
| `access_link.notice_version` (zdaj `v1`) | Dokaz, katero besedilo je veljalo ob oddaji | Ne, če je podlaga privolitev |
| `subscriber.id`, `access_link.id`, `subscriber_id` | Povezava med tabelama | Ne |

Ne shranjujemo imena, naslova IP, jezika, brskalnika, vira obiska ali časa zadnjega ogleda.

## Tok podatkov, piškotki in dnevniki
- E-naslov in žeton gresta strežniku v telesu zahteve POST (server actions). Žeton je v povezavi za znakom `#`, ki ga brskalnik ne pošlje v naslovu zahteve.
- Brez piškotkov, `localStorage`, analitike, zunanjih pisav in skript tretjih oseb.
- Povezava z žetonom ostane v zgodovini brskalnika uporabnika. Po uspešnem izbrisu aplikacija odstrani `#…` samo iz trenutnega naslova. Gumb za kopiranje jo na zahtevo uporabnika zapiše v odložišče.
- Aplikacija ob napaki zapiše samo ime operacije in kodo napake. Dnevniki Next.js so izklopljeni (`logging: false`).
- `next.config.ts` za `/sl`, `/en` in osebno stran nastavi `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, za osebno stran še `noindex`. Dejanskih glav odgovora nismo preverili.

## Obdelovalci
| Obdelovalec | Storitev | Podatki | Država | Pogodba o obdelavi | Podlaga za prenos iz EGP |
|-------------|----------|---------|--------|--------------------|--------------------------|
| Ni jih (lokalni poskus) | | | | | |
| Predvidena ob objavi: Supabase | Baza | Vsi iz D1 | **[IZPOLNI regijo, izberi EU]** | **[SKLENI]** | **[PREVERI]** |
| Predviden ob objavi: Vercel | Gostovanje, dnevniki zahtev | Naslov IP, podatki zahtev | **[IZPOLNI]** | **[SKLENI]** | **[PREVERI]** |

## Privolitve
| Namen | Besedilo in različica | Kje se zabeleži | Kako se prekliče |
|-------|-----------------------|-----------------|------------------|
| D1 | `signup.noticePurpose`, `noticeData`, `noticeDeletion` v `messages/{sl,en}.json`, različica `v1` (obe jezikovni različici imata isto oznako) | `access_link.issued_at` in `notice_version` (strežniška konstanta) | Izbris na osebni strani (gumb in potrditev); brez povezave nova prijava istega naslova in izbris |

Obvestilo `v1` pove namen, privolitev, shranjene podatke, rok in izbris. **Ne pove:** upravljavca in kontakta, pravice do preklica privolitve, drugih pravic, pravice do pritožbe, in ne povezuje na politiko zasebnosti (glej `risks.md`, R8).

## Pravice posameznikov
| Pravica | Kako jo aplikacija izvede | Preverjeno v kodi |
|---------|---------------------------|-------------------|
| Dostop in prenos | Osebna stran pokaže e-naslov in datum izdaje te povezave. Različica obvestila, druge povezave in izvoz: ročno na zahtevo na kontakt **[IZPOLNI]** | Delno (prikaz da; postopka za zahtevo ni) |
| Popravek | Izbris in nova prijava | Da (z branjem) |
| Izbris | Trdi izbris prijave; povezave se izbrišejo kaskadno v istem stavku | Da (z branjem) |
| Ugovor in omejitev | Preklic z izbrisom; drugo na kontakt **[IZPOLNI]** | Delno |

## Varnostni ukrepi
- Žeton iz 32 naključnih bajtov, shranjen le kot SHA-256.
- Do baze dostopa samo strežniška koda (`server-only`); vsako branje in izbris je omejeno z zgoščeno vrednostjo žetona. SQLite nima RLS.
- `PRAGMA secure_delete = ON` (izbrisana vsebina se v datoteki baze prepiše) in `foreign_keys = ON`. Omejitev: začasni dnevnik transakcije (rollback journal) se le zbriše, ne prepiše, zato lahko sledi ostanejo na disku.
- Datoteka baze ni šifrirana na ravni aplikacije.
- Enak odgovor za nov in obstoječ naslov.
- Varnostnih kopij pri poskusu ni.
- Ob objavi: PostgreSQL z RLS (`docs/db/data-model.md`), HTTPS, omejitev hitrosti, zaščita pred boti, roki varnostnih kopij in ponovitev izbrisov po obnovitvi.

## Ali je potrebna ocena učinka (DPIA)?
Po oceni agenta ne: majhen obseg, samo e-naslov, brez posebnih vrst podatkov, profiliranja, avtomatiziranega odločanja ali sistematičnega spremljanja. Ponovno presoditi, če se doda analitika, profiliranje ali če je izdelek namenjen otrokom ali občutljivemu področju.

## Viri
- Uredba (EU) 2016/679 (členi 6, 7(3), 13): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A02016R0679-20160504
- ZVOP-2, 8. člen (privolitev otroka velja od 15. leta; v tej seji ni bil ponovno preverjen): https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2022-01-4187/zakon-o-varstvu-osebnih-podatkov-zvop-2

## Odprta vprašanja za pravnika
- Glej `risks.md`.
