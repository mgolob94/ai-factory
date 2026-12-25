# Rast: čakalna lista

Lokalni poskus: izdelek nima imena ne domene. Vse spodaj, kar je označeno s **(P)**, je predpostavka. Količin iskanj nismo merili in jih ne navajamo.

## Ciljne poizvedbe in namen
Brez imena in opisa izdelka ni smiselne poizvedbe, na katero bi stran lahko odgovorila. **(P)** Obiskovalci pridejo prek neposredne povezave (objava, e-pošta, priporočilo), ne iz iskalnika. Poizvedbe določimo, ko bo znano, kaj izdelek je.

## Zemljevid strani
| Stran | Namen | Indeksiranje |
|-------|-------|--------------|
| `/sl`, `/en` | prijava na čakalno listo | da, ko je nastavljen `SITE_URL`; `x-default` je `/sl` **(P)** |
| `/sl/my-signup`, `/en/my-signup` | ogled in izbris prijave | ne (`X-Robots-Tag: noindex`); ni v zemljevidu strani |
| `/` | preusmeritev na `/sl` | ne |

Brez `SITE_URL` `robots.txt` zavrne vse pajke. `canonical` in `hreflang` se izpišeta, ko je `SITE_URL` nastavljen.

## Dogodki za merjenje
Analitika je izven obsega (`../spec.md`); zdaj ne merimo ničesar. Če se doda, velja **(P)**: brez piškotkov, brez e-naslova, žetona in dela URL za `#`, pred tem pregled agenta za GDPR.

| Dogodek | Pomen |
|---------|-------|
| `signup_succeeded` | aktivacija in glavno dejanje (tudi ponovna prijava; ne ločimo je) |
| `signup_failed` | napaka pri shranjevanju |
| `signup_deleted` | osip |

Vračanja čakalna lista nima, dokler ne pošiljamo e-pošte.

## Poskusi (po javni objavi)
Vsi so **(P)**. Pred njimi so potrebni ime, domena, zaščita pred boti (`../spec.md`) in merjenje.

1. **Uvodni stavek:** konkreten opis koristi namesto splošnega. Merilo: delež obiskov, ki se konča s prijavo.
2. **Dolžina obvestila:** kratek povzetek in razširljive podrobnosti, po pregledu GDPR. Merilo: delež prijav na telefonu.
3. **Vir obiska:** ločene povezave za posamezen kanal. Merilo: prijave po kanalu.
4. **Slika za deljenje (Open Graph):** ko bo ime, z njo in brez nje. Merilo: kliki na deljeno povezavo.

Pri majhnem obisku razlike ne bodo zanesljive; rezultate beremo kot namig, ne kot dokaz.
