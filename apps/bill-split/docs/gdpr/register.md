# Razdeli račun: evidenca obdelave osebnih podatkov

> Osnutek, ki ga je pripravil AI agent. Ni pravni nasvet. Pred objavo naj ga pregleda pravnik.

Datum: 2026-12-25

Aplikacija sama ne zbira, ne shranjuje in ne pošilja osebnih podatkov. Vneseni zneski in števila ostanejo v pomnilniku brskalnika. Ni piškotkov, shrambe v brskalniku, analitike, sledenja napak ali zunanjih virov (statični pregled `src/`). Edina obdelava so dnevniki dostopa na strežniku pri gostitelju Hetzner (izbral uporabnik).

## Upravljavec
Naziv, naslov, kontakt: **[IZPOLNI]**
Pooblaščena oseba za varstvo podatkov: **[IZPOLNI ali "ni imenovana" z razlogom]**

## Dejavnosti obdelave
| ID | Namen | Kategorije posameznikov | Podatki | Pravna podlaga | Rok hrambe | Kdo ima dostop | Kje je shranjeno |
|----|-------|-------------------------|---------|----------------|------------|----------------|------------------|
| D1 | Dostava strani, varnost in odpravljanje napak | Obiskovalci | Dnevniki dostopa: IP-naslov, čas, zahtevani naslov, status odgovora, podatki o brskalniku, napotitveni naslov (če ga brskalnik pošlje) | Zakoniti interes, člen 6(1)(f) GDPR: delujoča in varna stran | Največ 14 dni, nato samodejni izbris | Upravljavec in skrbnik strežnika: **[IZPOLNI]**; Hetzner kot obdelovalec | Strežnik Hetzner v EU |

Privolitev ni primerna podlaga: brez teh podatkov strani ni mogoče dostaviti.

### Pogoji za rok 14 dni (preveriti ob objavi, `docs/ops/deploy.md`)
- Velja za vse dnevnike z IP-naslovi: povratni posrednik, aplikacija, vsebnik oziroma sistemski dnevnik.
- Brisanje je časovno. Rotacija samo po velikosti roka ne zagotavlja.
- Varnostne kopije in posnetki strežnika dnevnikov ne smejo hraniti dlje.

## Obdelovalci
| Obdelovalec | Storitev | Podatki | Država | Pogodba o obdelavi | Podlaga za prenos iz EGP |
|-------------|----------|---------|--------|--------------------|--------------------------|
| Hetzner Online GmbH | Strežnik | D1 | EU: izbrati Falkenstein, Nürnberg ali Helsinke | **Še ni potrjeno, da je sklenjena.** Sklene se v računu (accounts.hetzner.com/account/dpa), [navodila](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner) | Ni potrebna pri lokaciji v EU |

Ob sklenitvi pogodbe se v prilogi navedejo vrste podatkov in kategorije posameznikov (kot pri D1). Lokacij v ZDA in Singapurju ne izbirati.

## Privolitve
| Namen | Besedilo in različica | Kje se zabeleži | Kako se prekliče |
|-------|-----------------------|-----------------|------------------|
| Ni privolitev | - | - | - |

## Pravice posameznikov
| Pravica | Kako jo aplikacija izvede | Preverjeno v kodi |
|---------|---------------------------|-------------------|
| Dostop in prenos | Zahteva na kontakt upravljavca; aplikacija podatkov nima. Prenosljivost pri podlagi (f) ne velja. | Ni funkcije v kodi |
| Popravek | Dnevnikov se ne popravlja; zahtevo obravnava upravljavec. | Ni funkcije v kodi |
| Izbris | Samodejno ob izteku roka hrambe; posamične zahteve prek upravljavca. | Brisanje dnevnikov še ni preverjeno |
| Ugovor in omejitev | Zahteva na kontakt upravljavca. | Ni funkcije v kodi |

Javno obvestilo: `privacy-policy.sl.md` in `privacy-policy.en.md`, v aplikaciji na `/zasebnost`.

## Varnostni ukrepi
- Vnosi ne zapustijo naprave.
- HTTPS na strežniku (preveriti ob objavi).
- Dostop do strežnika in računa Hetzner omejen, z dvofaktorsko prijavo (preveriti ob objavi).

## Ali je potrebna ocena učinka (DPIA)?
Ne. Ni posebnih vrst podatkov, profiliranja, avtomatiziranih odločitev, obsežne obdelave ali sistematičnega spremljanja ([člen 35 GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)).

## Odprta vprašanja za pravnika
- Kdo je upravljavec in ali za to preizkusno aplikacijo velja izjema od vodenja evidence po členu 30(5) (obdelava dnevnikov ni občasna, zato evidenco vodimo).
- Ali zadošča kratko obvestilo po členu 13 na sami strani.
- Zahteve posameznikov po e-pošti so dodatna obdelava (ponudnik e-pošte, rok hrambe). Ko bo kontakt znan, jo je treba dopisati.
