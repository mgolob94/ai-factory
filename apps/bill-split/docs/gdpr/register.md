# Razdeli račun: evidenca obdelave osebnih podatkov

> Osnutek, ki ga je pripravil AI agent. Ni pravni nasvet. Pred objavo naj ga pregleda pravnik.

Datum: 2026-12-25

Aplikacija sama ne zbira, ne shranjuje in ne pošilja osebnih podatkov. Vneseni zneski in števila ostanejo v pomnilniku brskalnika. Ni piškotkov, shrambe v brskalniku, analitike, sledenja napak ali zunanjih virov (statični pregled `src/`). Edina pričakovana obdelava so tehnični dnevniki gostitelja, ki še ni izbran.

## Upravljavec
Naziv, naslov, kontakt: **[IZPOLNI]**
Pooblaščena oseba za varstvo podatkov: **[IZPOLNI ali "ni imenovana" z razlogom]**

## Dejavnosti obdelave
| ID | Namen | Kategorije posameznikov | Podatki | Pravna podlaga | Rok hrambe | Kdo ima dostop | Kje je shranjeno |
|----|-------|-------------------------|---------|----------------|------------|----------------|------------------|
| D1 | Dostava strani, varnost in odpravljanje napak | Obiskovalci | IP-naslov, podatki o brskalniku, čas, zahtevana pot, status | Zakoniti interes, [člen 6(1)(f) GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj): delujoča in varna stran | Odvisno od gostitelja, glej spodaj | **[IZPOLNI]** in gostitelj | Gostitelj |

Privolitev ni primerna podlaga: brez teh podatkov strani ni mogoče dostaviti.

Rok hrambe:
- Vercel: dnevniki izvajanja so v nadzorni plošči vidni 1 uro (Hobby) oziroma 1 dan (Pro) ([dokumentacija](https://vercel.com/docs/logs/runtime)). To ni nujno celoten rok, v katerem Vercel hrani podatke; [DPA](https://vercel.com/legal/dpa.md) določenega roka ne navaja.
- Hetzner (lasten strežnik): rok določimo sami. Predlog: dnevniki dostopa največ 14 dni, nato samodejni izbris. Če dnevnikov dostopa ne potrebujemo, naj bodo izklopljeni ali z anonimiziranim IP.

## Obdelovalci
Velja samo vrstica izbranega gostitelja; drugo po izbiri izbrišemo.

| Obdelovalec | Storitev | Podatki | Država | Pogodba o obdelavi | Podlaga za prenos iz EGP |
|-------------|----------|---------|--------|--------------------|--------------------------|
| Vercel Inc. | Gostovanje | D1 | ZDA (glavna obdelava) | [DPA](https://vercel.com/legal/dpa.md) velja za Pro in Enterprise; Hobby ni zajet | Standardne pogodbene klavzule (2021/914), del DPA |
| Hetzner Online GmbH | Strežnik | D1 | Po izbrani lokaciji; izbrati EU | Sklene se [v računu](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner) | Ni potrebna pri lokaciji v EU |

Po DPA je Vercel za podatke, ki nastanejo ob delovanju storitve (»Service-Generated Data«), sam upravljavec.

## Privolitve
| Namen | Besedilo in različica | Kje se zabeleži | Kako se prekliče |
|-------|-----------------------|-----------------|------------------|
| Ni privolitev | - | - | - |

## Pravice posameznikov
| Pravica | Kako jo aplikacija izvede | Preverjeno v kodi |
|---------|---------------------------|-------------------|
| Dostop in prenos | Zahteva na kontakt upravljavca; aplikacija podatkov nima. Prenosljivost pri podlagi (f) ne velja. | Ni funkcije v kodi |
| Popravek | Dnevnikov se ne popravlja; zahtevo obravnava upravljavec. | Ni funkcije v kodi |
| Izbris | Samodejno ob izteku roka hrambe; posamične zahteve prek upravljavca. | Ni funkcije v kodi |
| Ugovor in omejitev | Zahteva na kontakt upravljavca. | Ni funkcije v kodi |

## Varnostni ukrepi
- Vnosi ne zapustijo naprave.
- HTTPS pri gostitelju (preveriti ob objavi).
- Dostop do gostitelja omejen, z dvofaktorsko prijavo (preveriti ob objavi).

## Ali je potrebna ocena učinka (DPIA)?
Ne. Ni posebnih vrst podatkov, profiliranja, avtomatiziranih odločitev, obsežne obdelave ali sistematičnega spremljanja ([člen 35 GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)).

## Odprta vprašanja za pravnika
- Kdo je upravljavec in ali za to preizkusno aplikacijo velja izjema od vodenja evidence po členu 30(5) (obdelava dnevnikov ni občasna, zato evidenco vodimo).
- Ali zadošča kratko obvestilo po členu 13 na sami strani.
