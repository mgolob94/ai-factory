# Čakalna lista: tokovi

Zasloni so opisani v `screens.md` (S1–S5). Besedila so osnutki.

## 1. Prijava (F1)
1. Obiskovalec odpre `/`, preusmeritev ga pripelje na `/sl` (S1). Privzeti jezik je slovenščina.
2. Vpiše e-naslov, prebere obvestilo in pritisne »Prijavi me« (ali tipko Enter).
3. Gumb je onemogočen in piše »Prijavljam …« (F1.4).
4. Obrazec na isti strani zamenja stanje rezultata (S2) z osebno povezavo. Fokus se premakne na naslov rezultata.
5. Obiskovalec povezavo kopira ali odpre.

Nov in že prijavljen naslov gresta po **istih korakih** in vidita isti S2 (F1.2).

Napake:
- Prazno ali neveljavno: sporočilo ob polju, fokus v polje, nič se ne shrani (F1.3).
- Shranjevanje ne uspe: opozorilo nad poljem, naslov ostane v polju, gumb je spet omogočen (F1.5).
- Ponovno nalaganje S2: pokaže se prazen S1, povezave ni več (F1.1).
- Kopiranje ne uspe: besedilo pove, naj povezavo označi in kopira ročno. Povezava je ves čas vidna.

## 2. Ogled (F2)
1. Obiskovalec odpre osebno povezavo (`/[locale]/my-signup#<žeton>`).
2. Med nalaganjem vidi »Nalagam …«.
3. Veljavna povezava: S3 z e-naslovom, datumom izdaje te povezave in gumbom za izbris.
4. Napačna ali izbrisana povezava: S5, v obeh primerih enak (F2.2).
5. Branje ne uspe: stanje napake z gumbom »Poskusi znova«. To ni S5, ker prijava morda obstaja.

## 3. Izbris (F3)
1. Na S3 pritisne »Izbriši prijavo«.
2. Odpre se potrditveno okno. Fokus je na »Prekliči«.
3. »Prekliči« ali Esc: okno se zapre, nič se ne izbriše, fokus se vrne na gumb.
4. »Da, izbriši«: oba gumba sta onemogočena, piše »Brišem …«, okna ni mogoče zapreti.
5. Uspeh: ista stran pokaže S4 (potrditev izbrisa), brez preusmeritve, in odstrani `#…` iz naslova. Ponovno nalaganje ali ponovno odprtje stare povezave pokaže S5.
6. Napaka: okno ostane odprto s sporočilom, prijava ostane, gumb je spet omogočen (F3.2).
7. Povezavo je medtem izbrisal že nekdo drug: izbris se šteje za uspešen (S4).

## 4. Preklop jezika (F1.6)
Preklop SL/EN je na vseh zaslonih; med klicem strežnika je onemogočen. Stran se ne naloži znova, zamenja se samo jezikovni del poti, `#…` ostane. Zamenja vsa besedila, tudi že prikazana sporočila o napakah in datum. **Na S2 ne sme izgubiti povezave**, na S1 pa ne vpisanega naslova.
