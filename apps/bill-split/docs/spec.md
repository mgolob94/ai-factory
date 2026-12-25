# Razdeli račun: specifikacija

Status: potrjeno (uporabnik, 2026-12-25)
Datum: 2026-12-25

## Problem in uporabnik
Uporabnik je gost, ki si s telefonom pri mizi deli račun z družbo. Izračunati mora napitnino in delež na osebo, pri čemer se centi pogosto ne izidejo. Predpostavka: danes to računa na pamet ali s kalkulatorjem na telefonu.

Aplikacija je namenoma preprosta. Njen drugi namen je preizkus celotnega toka tovarne, vključno z objavo prek ločenega projekta Deploy. Raziskava trga ni bila opravljena, ker je področje trivialno (`docs/research/market.md` ne obstaja).

## Cilj MVP
Gost na telefonu vnese znesek, napitnino in število oseb ter takoj vidi, koliko plača vsak; deluje, ko vsi spodnji kriteriji uspejo na objavljeni različici.

## Funkcije

### F1 Izračun deleža
Kot gost želim vnesti račun, napitnino in število oseb, da vem, koliko plača vsak.

**Polja**

| Polje (SL / EN) | Začetna vrednost | Veljaven vnos |
|---|---|---|
| Znesek računa (€) / Bill amount (€) | prazno | od 0,01 do 100000,00; števke in največ eno decimalno ločilo (vejica ali pika) z največ dvema decimalkama |
| Napitnina (%) / Tip (%) | 10 | celo število od 0 do 100, samo števke |
| Število oseb / Number of people | 2 | celo število od 1 do 50, samo števke |

Presledki na začetku in koncu vnosa se prezrejo. Ločilo tisočic ni dovoljeno. Vnos z ločilom na koncu (`12,` ali `12.`) velja kot 12,00. Vnos z ločilom na začetku (`,5`) je neveljaven.

**Pravilo zaokroževanja**

1. Skupaj z napitnino = račun × (1 + napitnina / 100), zaokroženo **navzgor** na cel cent. Če je rezultat že cel cent, ostane nespremenjen.
2. Napitnina = skupaj z napitnino − račun.
3. Vsaka oseba plača = skupaj z napitnino / število oseb, zaokroženo **navzgor** na cel cent.
4. Skupaj plačano = vsaka oseba plača × število oseb.
5. Presežek zaradi zaokrožitve = skupaj plačano − skupaj z napitnino.

Vse osebe plačajo enak znesek, zato vsota plačil nikoli ni manjša od skupnega zneska.

**Prikazane vrstice**

| Vrstica (SL / EN) | Kdaj je vidna |
|---|---|
| Vsaka oseba plača / Each person pays (največja številka na zaslonu) | ob veljavnem vnosu |
| Napitnina / Tip | ob veljavnem vnosu |
| Skupaj z napitnino / Total with tip | ob veljavnem vnosu |
| Skupaj plačano / Total paid | samo če je presežek večji od 0 |
| Presežek zaradi zaokrožitve / Extra due to rounding | samo če je presežek večji od 0 |

Zneski se izpišejo z dvema decimalkama: v slovenščini `1.234,50 €`, v angleščini `€1,234.50`.

**Delan primer:** račun 47,30 €, napitnina 10 %, 3 osebe.
- Skupaj z napitnino je 47,30 × 1,10 = 52,03 €, napitnina 4,73 €.
- 52,03 / 3 = 17,3433…, navzgor **17,35 €** na osebo.
- Skupaj plačano je 3 × 17,35 = **52,05 €**, presežek **0,02 €**.
- Kontrola: 3 × 17,34 = 52,02 € bi bilo 0,01 € premalo.

**Kriteriji sprejema**

- **F1.1** Ko obiskovalec brez prijave prvič odpre stran, potem vidi polja z začetnimi vrednostmi iz tabele polj, namesto zneskov pa besedilo »Za izračun vnesite veljavne podatke.« brez sporočil o napakah.
- **F1.2** Ko so vsa polja veljavna in uporabnik spremeni katero koli vrednost, potem se vrstice iz tabele prikazanih vrstic takoj posodobijo po pravilu zaokroževanja, brez gumba in brez kazalnika nalaganja, z zneski iz tabele testnih primerov.
- **F1.3** Ko uporabnik v znesek računa vnese `47,30`, `47.30`, `47,3` ali `" 47,30 "` (s presledki, brez narekovajev) ob napitnini 10 in 3 osebah, potem vsak od teh vnosov pokaže 17,35 € na osebo.
- **F1.4** Ko je katero koli polje prazno ali neveljavno, potem ni prikazan noben znesek, na njegovem mestu pa je besedilo »Za izračun vnesite veljavne podatke.«
- **F1.5** Ko uporabnik zapusti polje z neveljavnim vnosom (glej tabelo napak), potem polje ohrani vneseno besedilo in pod njim se pokaže sporočilo iz tabele; sporočilo izgine takoj, ko vnos postane veljaven.
- **F1.6** Ko uporabnik po nalaganju strani prekine internetno povezavo in vnese veljavne podatke, potem se izračun prikaže enako kot s povezavo.
- **F1.7** Ko uporabnik vnese podatke in nato stran osveži, potem so polja spet na začetnih vrednostih; med vnosom se ne sproži nobena omrežna zahteva z vnesenimi vrednostmi, naslov strani se ne spremeni, v brskalniku pa ni piškotkov ali shranjenih podatkov aplikacije.
- **F1.8** Ko uporabnik odpre stran na zaslonu širine 320 px in vnese največje vrednosti (100000,00, 100, 1), potem so vsa polja in zneski vidni brez vodoravnega drsenja ali odrezanega besedila, dotik polja na telefonu pa odpre številsko tipkovnico (pri znesku z decimalnim ločilom).

**Testni primeri za F1.2** (zapis v slovenščini)

| Račun | Napitnina | Osebe | Na osebo | Napitnina | Skupaj z napitnino | Skupaj plačano | Presežek |
|---|---|---|---|---|---|---|---|
| 40 | 10 | 4 | 11,00 € | 4,00 € | 44,00 € | skrito | skrito |
| 47,30 | 10 | 3 | 17,35 € | 4,73 € | 52,03 € | 52,05 € | 0,02 € |
| 100 | 0 | 3 | 33,34 € | 0,00 € | 100,00 € | 100,02 € | 0,02 € |
| 10,01 | 15 | 4 | 2,88 € | 1,51 € | 11,52 € | skrito | skrito |
| 100 | 10 | 1 | 110,00 € | 10,00 € | 110,00 € | skrito | skrito |
| 0,01 | 0 | 3 | 0,01 € | 0,00 € | 0,01 € | 0,03 € | 0,02 € |
| 100000 | 100 | 1 | 200.000,00 € | 100.000,00 € | 200.000,00 € | skrito | skrito |

**Tabela napak za F1.5**

| Polje | Neveljavni primeri | Sporočilo SL | Sporočilo EN |
|---|---|---|---|
| Znesek računa | `0`, `0,00`, `-5`, `abc`, `12 €`, `12,345`, `1.000`, `1.000,50`, `1 000`, `,5`, `100000,01` | Vnesite znesek od 0,01 do 100.000,00 €. | Enter an amount from €0.01 to €100,000.00. |
| Napitnina | prazno, `-1`, `101`, `10,5`, `10%` | Vnesite celo število od 0 do 100. | Enter a whole number from 0 to 100. |
| Število oseb | prazno, `0`, `51`, `2,5`, `-2` | Vnesite celo število od 1 do 50. | Enter a whole number from 1 to 50. |

Prazen znesek računa ni napaka: sporočila pod poljem ni, velja samo F1.4.

### F2 Slovenščina in angleščina
Kot gost želim izbrati jezik, da aplikacijo razumem.

- **F2.1** Ko obiskovalec odpre osnovni naslov strani, potem je vmesnik v slovenščini ne glede na jezik brskalnika, viden pa je preklop SL / EN z označenim izbranim jezikom.
- **F2.2** Ko uporabnik z vnesenimi podatki izbere drug jezik, potem se vsa besedila (naslov »Razdeli račun« / »Split the bill«, oznake, vrstice, sporočila) in zapis zneskov preklopijo v ta jezik, vnesene vrednosti pa ostanejo nespremenjene.

Angleško besedilo ob manjkajočih podatkih: »Enter valid values to see the result.« Obe vrsti decimalnega ločila veljata v obeh jezikih.

## Izven obsega
| Kaj | Zakaj ne zdaj |
|-----|---------------|
| Računi in prijava | Izračun ne potrebuje identitete. |
| Baza, zgodovina izračunov, shranjevanje | Nič od tega ni potrebno za en izračun. |
| Zunanje storitve in analitika | Fiksna omejitev; aplikacija jih ne potrebuje. |
| Druge valute | MVP je samo za evre. |
| Neenaka delitev, delitev po postavkah | Precej večji obseg, ki ne prispeva k preizkusu toka. |
| Gumbi s prednastavljenimi odstotki napitnine | Vnos v polje zadošča. |
| Deljenje ali kopiranje rezultata | Znesek se prebere z zaslona. |
| Delovanje brez povezave po ponovnem odprtju, namestitev na telefon | Za preizkus toka ni potrebno. |
| Samodejna izbira jezika po brskalniku | Preklop zadošča in je lažje preverljiv. |

## Osebni podatki
| Podatek | Funkcija | Zakaj je nujen |
|---------|----------|----------------|
| Noben | F1, F2 | Vneseni zneski in števila ostanejo na napravi, se ne shranijo in ne pošljejo. |

Predpostavka: ponudnik gostovanja v svojih tehničnih dnevnikih obdeluje IP-naslov in podatke o brskalniku. Aplikacija teh podatkov ne bere in ne uporablja; obravnava naj jih GDPR popis.

## Zahteve
- Jeziki: slovenščina (privzeto) in angleščina.
- Naprave: najprej telefon (od širine 320 px), deluje tudi na računalniku v aktualnih brskalnikih.
- Dostopnost: WCAG 2.1 AA; vsako polje ima vidno oznako, sporočila o napakah in spremembo rezultata zazna bralnik zaslona, vse je dosegljivo s tipkovnico.
- Brez računov, baze, zunanjih storitev, analitike in obveznih okoljskih spremenljivk.
- Stran je javna, zato stanja nepooblaščenega dostopa ni (F1.1). Izračun poteka na napravi, zato stanja nalaganja in napake strežnika pri izračunu nista predvideni (F1.2, F1.6).
- Predvidena količina uporabe: zanemarljiva (predpostavka, preizkusna aplikacija).

## Predpostavke
- Ciljni uporabnik je gost, ki deli račun na enake dele.
- Napitnina se računa od celotnega vnesenega zneska in je v celih odstotkih.
- Meje 100.000 €, 100 % in 50 oseb so izbrane za potrebe MVP in ne temeljijo na raziskavi.

## Odprta vprašanja
| Vprašanje | Privzeta odločitev, če ni odgovora |
|-----------|-------------------------------------|
| Ali naj bo začetna napitnina 10 % in začetno število oseb 2? | Da. |
| Ali zadošča največ 50 oseb? | Da. |
| Ali naj se zaokrožuje na cel cent ali na okroglejši znesek (na primer 0,50 €)? | Na cel cent navzgor. |
| Ali naj jezik sledi nastavitvi brskalnika? | Ne, privzeta je slovenščina. |
