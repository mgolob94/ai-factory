# Čakalna lista: specifikacija

Status: potrjeno (preizkus tovarne; potrdil orkestrator, ne uporabnik)
Datum: 2026-12-25

## Problem in uporabnik
Uporabnik MVP je obiskovalec, ki želi izvedeti za lansiranje izdelka in za to pustiti e-naslov, v slovenščini ali angleščini. Izbris podatkov je pri čakalnih listah pogosto odložen ali brez preverljive poti (`docs/research/market.md`, P6, opozorilo avtorja in ne pritožba uporabnika; P3).

Aplikacija je poskusna: preverja, ali tovarna agentov izpelje celoten tok. Po raziskavi stran kot samostojen komercialni produkt nima veliko možnosti (Povzetek, sklep).

## Cilj MVP
Obiskovalec se prijavi z enim poljem, dobi osebno povezavo in se z njo sam izbriše; MVP deluje, ko vsi spodnji kriteriji lokalno uspejo brez zunanjih storitev.

Iz raziskave smo vzeli priložnosti 1 (takojšen izbris in napisan rok hrambe), 2 (SL in EN) in 3 (lahka stran z enim poljem) ter tveganja 1 (razkritje prijave), 3 (povezava deluje kot geslo) in 4 (izgubljena povezava).

## Kako deluje ponovna prijava
- Vsaka uspešna oddaja obrazca, za nov ali že prijavljen naslov, pokaže **enak zaslon z novo osebno povezavo**. Besedilo, videz in koraki so enaki.
- Naslov je na seznamu samo enkrat. Ponovna oddaja doda le novo povezavo do iste prijave.
- Prejšnje povezave ostanejo veljavne in se nikoli ne pokažejo ponovno.
- Osebna stran pokaže e-naslov in datum, ko je bila **ta povezava** izdana, nikoli datuma prve prijave.
- Izbris prek katerekoli povezave izbriše naslov in vse njegove povezave.

Posledica: kdor pozna tuj naslov, ga lahko vpiše in izbriše s seznama. Brez potrditve po e-pošti lastništva naslova ni mogoče dokazati (tveganje 2). Glej odprto vprašanje 1.

## Funkcije

### F1 Prijava
Kot obiskovalec želim pustiti e-naslov, da sem na čakalni listi in dobim povezavo do svoje prijave.

- **F1.1** Če naslova ni na seznamu in je ob obrazcu vidno obvestilo (kaj se shrani, zakaj, do kdaj, kako se izbriše), ko oddam veljaven naslov, potem vidim potrditev, osebno povezavo in opozorilo, da je pozneje ne bo mogoče prikazati; po ponovnem nalaganju strani povezave ni več.
- **F1.2** Če je naslov že na seznamu (tudi zapisan z drugimi velikimi/malimi črkami ali presledki na robu), ko ga oddam, potem vidim enak zaslon kot pri F1.1 z novo povezavo, brez sporočila o obstoječi prijavi, prejšnje povezave pa še delujejo.
- **F1.3** Če je polje prazno ali vsebina ni e-naslov, ko oddam obrazec, potem ob polju vidim sporočilo o napaki in nič se ne shrani.
- **F1.4** Če oddaja še traja, ko poskusim obrazec oddati znova, potem je gumb onemogočen in kaže, da se oddaja obdeluje.
- **F1.5** Če prijave ni mogoče shraniti, ko oddam veljaven naslov, potem vidim sporočilo o napaki brez povezave, vpisani naslov ostane v polju in lahko poskusim znova.
- **F1.6** Če sem na kateremkoli zaslonu (obrazec, potrditev, osebna stran, napake), ko preklopim jezik med SL in EN, potem so vsa besedila tega zaslona v izbranem jeziku.
- **F1.7** Če je širina zaslona 360 px, ko grem skozi prijavo, ogled in izbris, potem ni vodoravnega drsenja in so vsi gumbi ter celotna povezava dosegljivi.

### F2 Ogled prijave
Kot prijavljeni obiskovalec želim odpreti osebno povezavo, da vidim, kaj je o meni shranjeno.

- **F2.1** Če je povezava veljavna, ko jo odprem, potem vidim svoj e-naslov, datum izdaje te povezave in gumb za izbris.
- **F2.2** Če je povezava napačna ali že izbrisana, ko jo odprem, potem v obeh primerih vidim isto sporočilo, da prijave ni, brez osebnih podatkov, in povezavo na obrazec.

### F3 Izbris prijave
Kot prijavljeni obiskovalec želim izbrisati prijavo, da mojega naslova ni več na seznamu.

- **F3.1** Če sem na veljavni osebni strani, ko izberem izbris in ga potrdim, potem vidim potrditev izbrisa, naslov in vse njegove povezave pa so trajno izbrisani (vsaka od njih nato pokaže stanje iz F2.2). Brez potrditve se nič ne izbriše.
- **F3.2** Če izbris ne uspe, ko ga potrdim, potem vidim sporočilo o napaki, prijava ostane in lahko poskusim znova.

## Izven obsega
| Kaj | Zakaj ne zdaj |
|-----|---------------|
| Pošiljanje e-pošte in dvojna potrditev | Aplikacija teče lokalno brez zunanjih storitev |
| Skrbniški vmesnik in izvoz seznama | Izključeno z nalogo |
| Priporočilni program, vrstni red, kampanje, integracije | Po raziskavi ne sodijo v prvo različico |
| Zaščita pred boti in omejitev hitrosti | Lokalni poskus ni javno dostopen; obvezno pred javno objavo (P5) |
| Samodejni izbris po roku hrambe | Poskusni podatki; potreben pred resnično uporabo |
| Obnovitev izgubljene povezave | Nova prijava istega naslova da novo povezavo, s katero se da izbrisati |
| Urejanje e-naslova | Izbris in nova prijava dasta enak rezultat |
| Analitika | Za dokaz toka ni potrebna |

## Osebni podatki
| Podatek | Funkcija | Zakaj je nujen |
|---------|----------|----------------|
| E-naslov | F1, F2, F3 | Je vsebina prijave |
| Naključni žeton povezave | F1, F2, F3 | Omogoča ogled in izbris brez računa |
| Datum izdaje povezave | F1, F2 | Uporabniku pokaže, kdaj je bila povezava ustvarjena |

Imena, naslova IP, jezika in drugih podatkov ne shranjujemo.

## Zahteve
- Jeziki: slovenščina in angleščina.
- Naprave: najprej telefon (od 360 px), tudi namizje.
- Dostopnost: WCAG 2.1 AA.
- Uporaba: lokalni poskus z izmišljenimi naslovi (predpostavka).
- Povezava deluje kot geslo: žeton je naključen in neuganljiv ter ne sme v dnevnike ali analitiko.
- Ponovna prijava se ne sme razlikovati od nove niti po vsebini odgovora niti po opazno drugačnem času odziva.

## Predpostavke
- Naslovi, ki se razlikujejo le po velikih/malih črkah ali presledkih na robu, so isti naslov.
- Obvestilo ob obrazcu zadošča, ločeno potrditveno polje ni potrebno. To mora preveriti agent za GDPR; pravnih zahtev nismo preverili.
- Kdor ima povezavo, ki po izbrisu z druge naprave preneha delovati, lahko sklepa, da je nekdo ta naslov izbrisal. To sprejmemo.
- Izdelek, ki se lansira, nima imena; besedila uporabljajo nevtralen izraz.

## Odprta vprašanja
| Vprašanje | Privzeta odločitev, če ni odgovora |
|-----------|-------------------------------------|
| 1. Ali naj izbris prek katerekoli povezave odstrani naslov v celoti, čeprav ga lahko tako odstrani tudi nekdo, ki pozna naslov? | Da. Sicer bi »izbrisano« lahko pomenilo, da naslov ostane na seznamu, in kdor izgubi povezavo, se ne bi mogel izbrisati. |
| 2. Kateri rok hrambe piše v obvestilu? | Do izbrisa, najdlje 12 mesecev (predpostavka; samodejni izbris je izven obsega). |
| 3. Kateri jezik se pokaže ob prvem obisku? | Slovenščina, s preklopom na angleščino. |
