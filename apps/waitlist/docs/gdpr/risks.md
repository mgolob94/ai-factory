# Čakalna lista: tveganja in vprašanja za pravnika

> Osnutek, ki ga je pripravil AI agent. Ni pravni nasvet. Pred objavo naj ga pregleda pravnik.

Datum: 2026-12-25

Nobeno tveganje ne ustavi lokalnega poskusa z izmišljenimi naslovi. R1 do R4 in R8 je treba rešiti pred resnično uporabo.

| ID | Resnost | Tveganje | Ukrep |
|----|---------|----------|-------|
| R1 | Visoko | Lastništvo naslova ni preverjeno. Kdorkoli lahko vpiše tuj naslov, zato privolitve imetnika ni mogoče dokazati. Kdor pozna naslov, ga lahko tudi izbriše. | Dvojna potrditev po e-pošti pred prvim poslanim sporočilom; do takrat se seznam ne uporablja za pošiljanje. |
| R2 | Visoko | Upravljavec in kontakt nista določena; obvestilo je brez njiju nepopolno. Brez kontakta oseba brez povezave ne more uveljaviti pravic drugače kot z novo prijavo. | Izpolniti **[IZPOLNI]** in objaviti politiko zasebnosti. |
| R3 | Visoko | Obvestilo obljublja najdlje 12 mesecev, samodejnega izbrisa pa ni. | Načrtovano dnevno opravilo pred resnično uporabo. |
| R4 | Visoko | Gostitelj, baza, njuni dnevniki, varnostne kopije in prenosi iz EGP niso določeni. | Regija EU, pogodbi o obdelavi, zapisani roki dnevnikov in kopij, dopolnitev evidence. |
| R5 | Srednje | Brez omejitve hitrosti je mogoče množično vpisovanje tujih naslovov in neomejeno dodajanje povezav. | Omejitev hitrosti pred javno objavo; če bo potrebovala naslov IP, ga dodati v evidenco z rokom. |
| R6 | Srednje | Kdor dobi povezavo (zgodovina brskalnika, deljen telefon, posredovanje), vidi naslov in ga lahko izbriše. | Opozorilo ob povezavi: ne deli je. |
| R7 | Nizko | Privolitev otrok, mlajših od 15 let, brez starševske odobritve ne velja (ZVOP-2, 8. člen). Starosti ne preverjamo. | Za izdelek, ki ni namenjen otrokom, brez polja za starost; pravnik naj potrdi. |
| R8 | Visoko | Obvestilo `v1` ne pove pravice do preklica privolitve (člen 7(3)), drugih pravic in pravice do pritožbe (člen 13); politika zasebnosti v aplikaciji ni objavljena. | Dopolniti besedilo, povečati različico na `v2`, dodati stran s politiko in povezavo ob obrazcu. |
| R9 | Nizko | `secure_delete` prepiše vsebino v datoteki baze, ne pa začasnega dnevnika transakcije; sledi izbrisanega naslova lahko ostanejo na disku. | Za poskus sprejemljivo; rešiti ob prehodu na PostgreSQL z določenimi roki kopij. |
| R10 | Nizko | Ko bo dodan samodejni izbris: ponovna oddaja poteklega, še neizbrisanega naslova se izbriše kljub sveži privolitvi (`docs/db/data-model.md`). | Ob izvedbi R3 prijava najprej izbriše potekli zapis. |

## Vprašanja za pravnika
1. Ali je privolitev z oddajo obrazca ob obvestilu, brez potrditvenega polja, zadostna?
2. Ali je za sporočilo o lansiranju po ZEKom-2 dovolj ta privolitev in kaj mora vsebovati vsako sporočilo? Določb ZEKom-2 agent ni preveril.
3. Ali je sprejemljivo, da lahko prijavo izbriše vsak, ki pozna naslov?
4. Ali je rok 12 mesecev primeren, če datum lansiranja ni znan? Ali se podatki izbrišejo takoj po poslanem obvestilu?
