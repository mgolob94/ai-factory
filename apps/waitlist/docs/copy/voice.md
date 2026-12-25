# Čakalna lista: glas in izrazje

## Ton
Miren, neposreden in konkreten. Povemo, kaj se je zgodilo in kaj lahko oseba naredi. Brez oglaševalskih obljub, klicajev, kod napak in očitkov.

## Nagovor
- **Vikanje** v naslovih, opisih, opozorilih in napakah (»Vpišite veljaven e-naslov.«).
- Gumbi so kratki velelniki, kot je v slovenskih vmesnikih običajno (»Kopiraj povezavo«, »Izbriši prijavo«, »Prekliči«).
- Kar počne aplikacija, piše v 1. osebi (»Prijavljam …«, »Brišem …«, »Sporočimo vam …«).
- Kjer gre, se izognemo spolsko zaznamovanim oblikam (»Prijava je shranjena«, ne »Uspešno ste se prijavili«).
- Angleščina: nagovor »you«, velika začetnica samo na začetku povedi.

## Zapis
- Tri pike: v slovenščini s presledkom (»Nalagam …«), v angleščini brez (»Loading…«).
- Imeni jezikov sta v obeh datotekah »Slovenščina« in »English«.
- Izdelek nima imena, zato pišemo »izdelek« / »product«.

## Slovar
| Pojem | SL | EN | Ne uporabljamo |
|-------|----|----|----------------|
| seznam čakajočih | čakalna lista | waitlist | čakalna vrsta / queue |
| zapis osebe na seznamu | prijava | signup | naročnina, račun / subscription, account |
| naslov | e-naslov | email address | elektronska pošta, mail |
| povezava do prijave | osebna povezava | personal link | magična povezava / magic link |
| odstranitev | izbris, izbrisati | delete, deletion | odjava / unsubscribe |
| objava izdelka | lansiranje | launch | izid / release |
| žeton (samo v obvestilu) | koda iz povezave | code in your link | žeton / token |

## Besedila, ki morajo ostati nevtralna
- `result.*` je enak za nov in že prijavljen naslov in ne sme namigniti, da je naslov že na seznamu.
- `notFound.*` ne loči med napačno in izbrisano povezavo.

## Obvestilo ob obrazcu
`signup.noticePurpose`, `noticeData` in `noticeDeletion` sledijo `docs/gdpr/register.md`, različica `v2`. Vsebinsko spremembo potrdi agent za GDPR; ob njej se spremeni tudi različica obvestila.
