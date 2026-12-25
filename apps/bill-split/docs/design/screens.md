# Razdeli račun: zaslona

Glavni zaslon je izračun (`/`); kratka stran `/zasebnost` je opisana na koncu. En tok, brez gumba za izračun. Glavno dejanje je vnos zneska; rezultat se računa sproti. Besedila so osnutek.
Namen: gost pri mizi takoj vidi, koliko plača vsak.

## Vrstni red vsebine
1. Glava: naslov »Razdeli račun« (`h1`) in preklop SL / EN.
2. Ploščica z rezultatom: »Vsaka oseba plača« in velik znesek.
3. Znesek računa (€), čez vso širino.
4. Napitnina (%) in Število oseb, v isti vrsti.
5. Razčlenitev: Napitnina, Skupaj z napitnino, nato po potrebi Skupaj plačano in Presežek zaradi zaokrožitve.
6. Pod listkom povezava »Zasebnost«.

Vrstni red v DOM in s tipko Tab je enak vidnemu. Rezultat je nad polji, da ga tipkovnica ne prekrije.

## Postavitev

```
| Razdeli račun        [SL][EN] |  44 px
| ############################# |
| # Vsaka oseba plača         # |  ploščica, najmanj 96 px
| #                 17,35 €   # |
| ############################# |
| Znesek računa (€)             |
| [                      47,30] |  48 px
| Napitnina (%)  Število oseb   |
| [        10]   [           3] |  48 px
| - - - - - - - - - - - - - - - |
| Napitnina              4,73 € |
| Skupaj z napitnino    52,03 € |
| Skupaj plačano        52,05 € |  samo ob presežku
| Presežek zaradi zaokr. 0,02 € |  samo ob presežku
```

| Širina | Postavitev |
|--------|------------|
| 320 px | Listek s 12 px zunanjega in 16 px notranjega roba. Polji v vrsti sta široki po 126 px. Znesek v ploščici 32 px. Daljše oznake in sporočila se prelomijo, zneski nikoli. Robovi in znesek so omejeni tudi s širino zaslona oziroma ploščice (`docs/design/system.md`). |
| 375 px | Enako; znesek v ploščici 37,5 px. |
| 1280 px | Isti en stolpec: listek širine 448 px, vodoravno na sredini, 48 px od vrha, notranji rob 24 px. Znesek 48 px. Brez drugega stolpca. |

Pri povečani pisavi se polji Napitnina in Število oseb postavita druga pod drugo, ko stolpec ne doseže 7rem, znesek v razčlenitvi pa gre pod oznako.

## Tipkovnica na telefonu
- Glava, ploščica in vsa tri polja merijo skupaj približno 310 px, zato naj bi bili vidni tudi nad številsko tipkovnico na manjšem telefonu. To je ocena, na napravi ni preverjena.
- Ploščica je `position: sticky; top: 0`, samo pri `min-height: 480px`, da ležeči telefon ne prekrije polj. Brez JavaScripta in brez `visualViewport`.
- Nad ploščico ne dodajaj ničesar (podnaslov, pojasnilo), sicer proračun višine ne drži.
- Polja so zaradi vidnosti v zgornjem delu zaslona; to je sprejet kompromis glede dosega s palcem.

## Stanja

| Stanje | Ploščica | Polja | Razčlenitev |
|--------|----------|-------|-------------|
| Začetno | »Za izračun vnesite veljavne podatke.« v 16 px | prazen znesek, 10, 2; brez napak | skrita |
| Veljavno | oznaka in znesek na osebo | brez napak | Napitnina, Skupaj z napitnino |
| Veljavno s presežkom | enako | brez napak | še Skupaj plačano in Presežek |
| Napaka v polju | besedilo kot v začetnem | vneseno ostane; sporočilo pod poljem | skrita |
| Nalaganje | ne obstaja: izračun je na napravi | | |
| Napaka strežnika | ne obstaja | | |

Uspeh je stanje »Veljavno«; dodatnega potrdila ni.

- Sporočilo o napaki se pokaže, ko uporabnik zapusti polje, in izgine takoj, ko je vnos veljaven. Ploščica se odzove že med tipkanjem.
- Prazen znesek računa nima sporočila. Prazna napitnina ali število oseb ga imata.
- V vrsti z dvema poljema sporočilo ostane v svojem stolpcu (dve do tri vrstice), polji ostaneta poravnani zgoraj.
- Sporočila so tista iz tabele napak v `docs/spec.md`.
- Preklop jezika ohrani vnose, stanje napak in položaj na strani. Vnosi, napake in jezik se ohranijo tudi ob obisku strani `/zasebnost`.

## Zasebnost (`/zasebnost`)
- Enak listek in glava: `h1` »Zasebnost« in preklop SL / EN. Sledi devet kratkih razdelkov (`h2` 16 px, 700, in odstavki), med razdelki 16 px.
- Pod listkom povezava »Nazaj na izračun«.
- Po prehodu med stranema je fokus na `h1`. Posebnih stanj ni; besedilo je statično.
