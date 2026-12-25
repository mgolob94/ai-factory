# Raziskava trga: dvojezična čakalna lista (SL/EN)

Cene in strani preverjene: 25. 12. 2026. Nekatere strani so bile prebrane iz shranjene kopije, datum je v opombah. Oznaka **Sklep** pomeni našo presojo, ne trditve vira.

## Povzetek
Trg orodij za čakalne liste je poln, zato ta stran kot samostojen komercialni produkt po naši presoji nima veliko možnosti. Kot majhna lastna stran za eno lansiranje ali kot poskusni projekt jo je smiselno zgraditi. Možna razlika je slovenščina brez doplačila in jasen, samopostrežen izbris podatkov. Dokazov o povpraševanju po slovenski rešitvi nismo našli, neposrednih pritožb uporabnikov pa je malo.

## Konkurenca

| Produkt | Ciljni uporabnik | Cena (mesečno) | Prednost | Slabost | Vir |
|---|---|---|---|---|---|
| LaunchList | ustanovitelji in startupi | brezplačno do 100 stikov; 19, 39 ali 79 USD pri 5.000 stikih | gostovana stran, priporočilni program, gumbi in e-pošta v jeziku obiskovalca | slovenščina ni omenjena; stran ne opiše, kako obiskovalec zahteva izbris | [getlaunchlist.com](https://getlaunchlist.com) |
| Waitlister | ni preverjeno | 0 USD do 100 prijav; 19, 29, 49, 129 USD; brez DDV | veliko funkcij, prevodi v 30+ jezikov | prevodi šele od 49 USD; brezplačni paket nima e-pošte in dvojne potrditve | [cenik](https://waitlister.me/pricing) |
| GetWaitlist | ni preverjeno | 15, 50, 250 USD (letno: 10, 33, 167 na mesec) | neomejene prijave na plačljivih paketih, API | za nove račune samo 7-dnevni preizkus; cenik ne omenja jezikov, izbrisa ali GDPR | [cenik](https://getwaitlist.com/pricing) |
| waitinglists.dev | razvijalci, ki gostujejo sami | cena ni navedena | dvojna potrditev, podpisana povezava za izbris brez računa, malo shranjenih podatkov | javni dostop še ni odprt; zahteva Cloudflare; jeziki niso omenjeni | [objava avtorja](https://flaviocopes.com/waitinglists-dev) (kopija 26. 10. 2026) |

Opombe:
- LaunchList: v pogostih vprašanjih piše, da se plačljivi paketi začnejo pri 9 USD za 500 stikov, kar se ne ujema z razdelkom s cenami.
- Slovenske ali lokalne alternative: v enem iskanju v slovenščini je nismo našli. To ne dokazuje, da je ni (**Ni preverjeno**).

**Sklep:** najbližji zgled za naš tok (e-pošta, osebna povezava, izbris) je waitinglists.dev. Sam izbris po povezavi torej ni nova ideja.

## Pritožbe uporabnikov
Gre za posamezne glasove, ne za izmerjen vzorec.

| # | Pritožba | Vir |
|---|---|---|
| P1 | Skriti stroški in draga prilagoditev (primer: 250 USD na mesec za predloge e-pošte); brezplačni paketi skoraj neuporabni | [Medium, 3. 2. 2025](https://medium.com/@ilikebasic/day-20-waitlists-shouldnt-be-this-hard-7cd43646e514) |
| P2 | Nekateri ponudniki imajo le fiksen obrazec, ki je grd in se počasi nalaga | isti vir |
| P3 | Orodje brez možnosti odjave | isti vir (o Formspree) |
| P4 | Lasten obrazec je po objavi nove različice tiho nehal delovati | [komentar na Indie Hackers, december 2026](https://www.indiehackers.com/post/i-compared-4-waitlist-tools-pricing-the-free-plans-surprised-me-OeND9ozFQSesSQl85BA3) |
| P5 | Lažne prijave na javnih prijavnih obrazcih (splošno o registracijah, ne posebej o čakalnih listah) | [Private Captcha](https://privatecaptcha.com/blog/dealing-with-fake-signups/) |
| P6 | Izbris in hramba sta pogosto odložena za »nekoč«; obljube o zasebnosti so nejasne brez preverljive poti do izbrisa | [DEV, kontrolni seznam in komentar, 2026](https://dev.to/followtheduck/a-gdpr-conscious-waitlist-checklist-for-founders-43a8) (kopija 11. 12. 2026) |

P6 je nasvet in opozorilo avtorja, ne pritožba končnega uporabnika.

## Priložnosti
Razvrščene po razmerju med vrednostjo in trudom (**Sklep**).

| Rang | Izboljšava | Vrednost | Trud | Pritožba |
|---|---|---|---|---|
| 1 | Takojšen izbris na osebni strani, ki res izbriše vrstico; napisan rok hrambe | visoka | nizek | P3, P6 |
| 2 | Slovenščina in angleščina vključeni brez doplačila | srednja | nizek | P1 (cenik Waitlister: prevodi od 49 USD) |
| 3 | Lahka, hitra stran z enim poljem | srednja | nizek | P2 |
| 4 | Test celotne prijave ob vsaki objavi in viden prikaz napake | visoka | nizek do srednji | P4 |
| 5 | Osnovna zaščita pred boti (skrito polje, omejitev hitrosti) | srednja | nizek do srednji | P5 |

Po naši presoji v prvo različico ne sodijo priporočilni program, vrstni red, pošiljanje kampanj in integracije. Tam so obstoječa orodja močnejša.

## Tveganja
Vse točke so naši sklepi, razen kjer je navedena povezava.

1. **Razkritje tuje prijave.** Če se osebna povezava prikaže takoj na zaslonu, lahko kdor koli vpiše tuj e-naslov. Pri že prijavljenem naslovu aplikacija ne sme vrniti obstoječe povezave niti razkriti, da je naslov na seznamu. To morata rešiti specifikacija in arhitektura.
2. **Prijava tujega naslova.** Brez potrditve po e-pošti ni dokaza, da je naslov od obiskovalca. Kontrolni seznam na [DEV](https://dev.to/followtheduck/a-gdpr-conscious-waitlist-checklist-for-founders-43a8) priporoča jasno privolitev in sled o njej, dvojno potrditev omenja kot možnost. Pošiljanje e-pošte poveča obseg (ponudnik, obdelovalec podatkov).
3. **Povezava deluje kot geslo.** Kdor jo dobi, lahko vidi in izbriše prijavo. Žeton mora biti naključen, ne zaporeden, in ne sme končati v dnevnikih ali analitiki.
4. **Izgubljena povezava.** Brez e-pošte obiskovalec nima samopostrežne poti do izbrisa. Potreben je drug naslov za stik.
5. **Ni razlikovanja.** Brezplačni paketi konkurentov zadoščajo za majhno lansiranje, zato lastna gradnja prihrani malo.
6. **Zloraba javnega obrazca** z boti (P5).

## Česa nismo preverili
- Strani [Ask HN o smeteh na obrazcu](https://news.ycombinator.com/item?id=36389583) nismo mogli prebrati (omejitev orodja za branje, dva poskusa).
- Iz ocen na [AppSumo](https://appsumo.com/products/waitlister/reviews/?page=2) je bilo vidnih le 5 od 14 ocen, vse s 5 zvezdicami, zato iz njih ne sklepamo o pritožbah.
- Orodij nismo preizkusili v praksi. KickoffLabs, Prefinery in Viral Loops niso v primerjavi.
- Pravnih zahtev nismo preverili pri uradnem viru. To sodi k agentu za GDPR in pravniku.
