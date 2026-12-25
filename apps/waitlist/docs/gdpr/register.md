# Čakalna lista: evidenca obdelave osebnih podatkov

> Osnutek, ki ga je pripravil AI agent. Ni pravni nasvet. Pred objavo naj ga pregleda pravnik.

Datum: 2026-12-25
Stanje: načrt (kode še ni). Lokalni poskus z izmišljenimi naslovi.

## Upravljavec
Naziv, naslov, kontakt: **[IZPOLNI]**
Pooblaščena oseba za varstvo podatkov: **[IZPOLNI ali "ni imenovana" z razlogom]**

## Dejavnosti obdelave
| ID | Namen | Kategorije posameznikov | Podatki | Pravna podlaga | Rok hrambe | Kdo ima dostop | Kje je shranjeno |
|----|-------|-------------------------|---------|----------------|------------|----------------|------------------|
| D1 | Obvestilo o lansiranju izdelka (prijava, ogled, izbris) | Obiskovalci, ki oddajo obrazec | E-naslov; za vsako povezavo zgoščena vrednost žetona, čas izdaje, različica obvestila | Privolitev, člen 6(1)(a) | Do izbrisa, najdlje 12 mesecev od prve prijave | Strežniški del aplikacije; skrbnik baze **[IZPOLNI]** | PostgreSQL, lokalno |

**Zakaj privolitev.** Edini namen je, da oseba na lastno željo pozneje dobi obvestilo o izdelku. Pogodbe ni, sporočilo o lansiranju pa je trženjsko, zato člen 6(1)(b) in zakoniti interes (6(1)(f)) ustrezata slabše. Privolitev je oddaja obrazca ob vidnem obvestilu, brez ločenega potrditvenega polja. Obrazec se uporablja samo za ta en namen.

## Podatkovna polja
| Polje | Čemu | Ali gre brez njega |
|-------|------|--------------------|
| `subscriber.email` (obrezan, male črke, edinstven) | Vsebina prijave | Ne |
| `access_link.token_hash` | Ogled in izbris brez računa | Ne. Žetona v berljivi obliki ne hranimo |
| `access_link.issued_at` | Prikaz na osebni strani, dokaz časa privolitve, rok hrambe | Ne |
| `access_link.notice_version` | Dokaz, katero besedilo je veljalo ob oddaji | Ne, če je podlaga privolitev. **Dopolnitev specifikacije** |
| tehnični `id` in `subscriber_id` | Povezava med tabelama | Ne |

Ne shranjujemo imena, naslova IP, jezika, brskalnika, vira obiska ali časa zadnjega ogleda.

## Obdelovalci
| Obdelovalec | Storitev | Podatki | Država | Pogodba o obdelavi | Podlaga za prenos iz EGP |
|-------------|----------|---------|--------|--------------------|--------------------------|
| Ni jih (lokalni poskus) | | | | | |
| Predvidena ob objavi: Supabase | Baza | Vsi iz D1 | **[IZPOLNI regijo, izberi EU]** | **[SKLENI]** | **[PREVERI]** |
| Predviden ob objavi: Vercel | Gostovanje, dnevniki zahtev | Naslov IP, podatki zahtev | **[IZPOLNI]** | **[SKLENI]** | **[PREVERI]** |

## Privolitve
| Namen | Besedilo in različica | Kje se zabeleži | Kako se prekliče |
|-------|-----------------------|-----------------|------------------|
| D1 | Obvestilo ob obrazcu, različica `v1` (SL in EN imata isto oznako) | `access_link.issued_at` in `access_link.notice_version` | Izbris na osebni strani (2 koraka); brez povezave nova prijava in izbris |

Obvestilo ob obrazcu mora povedati: upravljavca in kontakt **[IZPOLNI]**; namen; da z oddajo oseba privoli; kaj se shrani; rok; kako se prekliče in izbriše, tudi če je povezava izgubljena; pravico do dostopa, popravka, omejitve in prenosljivosti; pravico do pritožbe pri Informacijskem pooblaščencu; prejemnike in prenose (ob objavi). Daljši del je lahko na ločeni strani o zasebnosti, povezani ob obrazcu.

## Pravice posameznikov
| Pravica | Kako jo aplikacija izvede | Preverjeno v kodi |
|---------|---------------------------|-------------------|
| Dostop in prenos | Osebna stran pokaže e-naslov in čas izdaje te povezave; ostalo na zahtevo na kontakt **[IZPOLNI]** | Ne (kode še ni) |
| Popravek | Izbris in nova prijava | Ne |
| Izbris | Trdi izbris prijave in vseh povezav v eni transakciji | Ne |
| Ugovor in omejitev | Preklic z izbrisom; drugo na kontakt **[IZPOLNI]** | Ne |

## Zahteve za bazo in arhitekturo

### Polja
- `subscriber(id uuid pk, email text not null unique)`, z omejitvijo, da je `email` zapisan z malimi črkami, brez presledkov na robu in dolg največ 254 znakov.
- `access_link(id uuid pk, subscriber_id uuid not null references subscriber on delete cascade, token_hash bytea not null unique, issued_at timestamptz not null default now(), notice_version text not null)`, indeks na `subscriber_id`.
- Žeton: vsaj 32 naključnih bajtov iz kriptografskega generatorja; v bazi samo SHA-256.
- RLS vključen na obeh tabelah, brez pravil za `anon` in `authenticated`. Dostop samo s strežnika.
- Ponovna prijava: ista transakcija in iste poizvedbe kot nova (vstavi naslov ob konfliktu brez spremembe, nato dodaj povezavo).

### Hramba in izbris
- Rok: 12 mesecev od najstarejšega `issued_at` prijave. Ponovna oddaja ga ne podaljša.
- Poteklo prijavo v celoti izbriše en SQL ukaz ali funkcija (izbris vrstice `subscriber`, povezave kaskadno). Samodejno proženje je izven obsega poskusa, a obvezno pred resnično uporabo.
- Izbris: žeton, nato `subscriber_id`, nato `delete from subscriber`. Brez mehkega izbrisa, arhiva ali seznama izbrisanih.
- Izbris samo z zahtevo POST (server action) po potrditvi, nikoli z GET.
- Ob objavi: zapisati, koliko časa izbrisani podatki ostanejo v varnostnih kopijah, in po obnovitvi kopije izbrise ponoviti ali pojasniti, zakaj to ni mogoče.

### Povezava in dnevniki
- Žeton naj bo v delu URL za `#` (na primer `/sl/moja-prijava#<žeton>`), ki se ne pošlje v zahtevi; odjemalec ga pošlje strežniku v telesu POST. Če arhitekt izbere pot ali poizvedbo, mora dokazati, da žeton ne pride v noben dnevnik.
- Aplikacija ne beleži e-naslova, žetona, zgoščene vrednosti, teles zahtev ali argumentov server actions (tudi v razvojnem načinu; preveriti nameščeno različico Next.js).
- Napake baze se ne zapisujejo surove, ker lahko vsebujejo e-naslov. Beleži se le koda napake in ime operacije.
- Osebna stran: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `noindex`, brez skript tretjih oseb.
- Brez analitike, sledilnikov in zunanjega beleženja napak.
- Brez piškotkov: jezik je v poti URL; piškotek za jezik v `next-intl` izklopiti.
- Testi in semenski podatki uporabljajo samo naslove na `example.com`.

## Varnostni ukrepi
- Naključen žeton, shranjen le kot zgoščena vrednost.
- RLS in dostop samo s strežnika; skrivnosti niso v odjemalcu.
- Enak odgovor za nov in obstoječ naslov.
- Ob objavi: HTTPS, omejitev hitrosti, zaščita pred boti.

## Ali je potrebna ocena učinka (DPIA)?
Po oceni agenta ne: majhen obseg, samo e-naslov, brez posebnih vrst podatkov, profiliranja, avtomatiziranega odločanja ali sistematičnega spremljanja. Ponovno presoditi, če se doda analitika, profiliranje ali če je izdelek namenjen otrokom ali občutljivemu področju (že sama prijava bi tam lahko razkrila posebno vrsto podatkov).

## Viri
- Uredba (EU) 2016/679: https://eur-lex.europa.eu/eli/reg/2016/679/oj (besedila členov 6, 13 in 17 agent v tej seji ni mogel prebrati; navedbe so iz splošnega znanja in jih je treba preveriti)
- ZVOP-2, 8. člen (privolitev otroka velja od 15. leta): https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2022-01-4187/zakon-o-varstvu-osebnih-podatkov-zvop-2

## Odprta vprašanja za pravnika
- Glej `risks.md`.
