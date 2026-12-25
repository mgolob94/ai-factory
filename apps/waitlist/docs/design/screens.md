# Čakalna lista: zasloni

Besedila so osnutki za UX pisca. Vrednosti in komponente so v `system.md`.

## Skupna postavitev
- Ena sredinska kolona. Zgoraj desno preklop `SL | EN`, pod njim vsebina. Brez glave z logotipom, slik in ikon.
- **360–375 px:** odmik 16 px levo in desno, vsebina se začne 32 px pod preklopom, gumbi so čez celo širino.
- **1280 px:** kolona 448 px na sredini, 96 px od vrha, levo poravnano besedilo. Gumbi ostanejo čez širino kolone. Kartice ni.
- Preklop jezika zamenja samo jezikovni del poti in ne naloži strani znova: vpisani naslov, povezava, napake in odprto okno ostanejo. Med klicem strežnika je onemogočen.
- »Na obrazec« in »Odpri mojo prijavo« sta navadni povezavi `<a>` (poln prenos počisti stanje).
- Vsak zaslon ima en `h1`. Ni vodoravnega drsenja; dolg e-naslov in povezava se prelomita (`break-all`).

## S1 Prijava (`/sl`, `/en`; `/` preusmeri na `/sl`)
Namen: pustiti e-naslov.

Vrstni red:
1. `h1`: »Prijavite se na čakalno listo«
2. Uvod: »Sporočimo vam, ko izdelek lansiramo.«
3. Oznaka »E-naslov« in polje (`type="email"`, `autocomplete="email"`, obrazec `noValidate`)
4. Sporočilo o napaki polja
5. Obvestilo (vedno vidno, 14 px): »Shranimo vaš e-naslov, naključno kodo povezave in datum njene izdaje, da vas obvestimo o lansiranju. Hranimo do izbrisa, najdlje 12 mesecev. Izbrišete se sami prek osebne povezave, ki jo dobite po prijavi.«
6. Gumb **»Prijavi me«** (glavno dejanje)

Komponente: `Label`, `Input`, `Button`, `Alert`.

| Stanje | Prikaz |
|--------|--------|
| Prazno | Prazno polje, brez nadomestnega besedila namesto oznake |
| Nalaganje | Gumb onemogočen, »Prijavljam …«, `aria-busy`; polje samo za branje |
| Napaka polja | Rdeča obroba 2 px in besedilo »Vpišite veljaven e-naslov.«; `aria-invalid`, `aria-describedby` |
| Napaka strežnika | `Alert` nad poljem: »Prijave ni bilo mogoče shraniti. Poskusite znova.« Naslov ostane |
| Uspeh | S2 |

## S2 Rezultat (stanje strani S1)
Namen: dati osebno povezavo.

1. `h1`: »Prijava je shranjena« (dobi fokus)
2. Opozorilo (`Alert`): »Shranite povezavo zdaj. Pozneje je ne bomo mogli več prikazati. Kdor jo ima, lahko vidi in izbriše vašo prijavo.«
3. Celotna povezava v sivem bloku, monospace, več vrstic, z enim dotikom se označi (`select-all`)
4. Gumb **»Kopiraj povezavo«** (glavno dejanje)
5. Besedilna povezava »Odpri mojo prijavo« (višina 44 px)

Komponente: `Alert`, `Button`.

| Stanje | Prikaz |
|--------|--------|
| Nalaganje, prazno | Ni: povezava pride z odgovorom obrazca |
| Kopirano | Pod gumbom »Povezava je kopirana.« (`role="status"`), ostane vidno |
| Napaka kopiranja | »Kopiranje ni uspelo. Označite povezavo in jo kopirajte ročno.« |

Zaslon ne sme kazati ničesar, kar bi ločilo novo prijavo od ponovne.

## S3 Osebna stran (`/[locale]/my-signup#<žeton>`)
Namen: videti shranjeno in se izbrisati.

1. `h1`: »Vaša prijava«
2. Opisni seznam (`dl`): »E-naslov« in vrednost; »Povezava izdana« in datum (»25. december 2026« / »25 December 2026«)
3. »Z izbrisom odstranimo vaš e-naslov in vse povezave do njega.«
4. Gumb **»Izbriši prijavo«** (edino in glavno dejanje, `destructive`)

Potrditveno okno (`AlertDialog`): naslov »Izbrišem prijavo?«, opis »Tega ni mogoče razveljaviti.«, gumba »Da, izbriši« (`destructive`) in »Prekliči« (`outline`). Na telefonu sta eden pod drugim, »Prekliči« spodaj; na namizju v vrsti, »Prekliči« levo.

| Stanje | Prikaz |
|--------|--------|
| Nalaganje | »Nalagam …« (brez animiranega okostja) |
| Prazno | S5 |
| Napaka branja | `Alert` »Prijave trenutno ni mogoče prikazati.« in gumb »Poskusi znova« |
| Brisanje | Gumba onemogočena, »Brišem …« |
| Napaka izbrisa | `Alert` v oknu: »Izbrisa ni bilo mogoče potrditi. Poskusite znova. Poskusite znova.« |
| Uspeh | S4 |

## S4 Izbrisano (stanje osebne strani, brez svoje poti)
1. `h1`: »Prijava je izbrisana«
2. »Vaš e-naslov in vse povezave do njega so odstranjeni.«
3. Gumb-povezava **»Na obrazec«** (`Button asChild`, `outline`)

Stanj nalaganja, praznine in napak nima. Po uspešnem izbrisu odjemalec odstrani `#…` iz naslova; ponovno nalaganje ali stara povezava pokaže S5. Fokus gre na `h1`.

## S5 Prijave ni (napačna ali izbrisana povezava)
1. `h1`: »Te prijave ni«
2. »Povezava ni veljavna ali pa je bila prijava izbrisana.«
3. Gumb-povezava **»Na obrazec«** (`Button asChild`)

Brez osebnih podatkov. Enak prikaz za oba primera.
