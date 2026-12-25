# Predaja projektu Deploy: <aplikacija>

> Ta dokument ni dovoljenje za objavo. Deploy počaka, da uporabnik potrdi produkcijo, nato objavi natanko spodnji commit in preveri živ naslov.
> Vsebuje samo imena spremenljivk, nikoli vrednosti.

Datum: LLLL-MM-DD
Stanje: pripravljeno | ni pripravljeno (razlog)

"Pripravljeno" pomeni, da commit prestane vsa preverjanja in je primeren za prave uporabnike na izbranem cilju. Če se samo gradi, je "ni pripravljeno".

## Kaj in kam
| Polje | Vrednost |
|-------|----------|
| Repozitorij | |
| Mapa | `apps/<aplikacija>` |
| Veja | |
| Commit (celoten SHA) | |
| Cilj | Vercel ali Hetzner (izbral uporabnik, LLLL-MM-DD), ali "ni izbran" |
| Želena domena ali poddomena | |
| Prva objava ali posodobitev | |

## Gradnja in zagon
| Polje | Vrednost |
|-------|----------|
| Ogrodje in različica | |
| Node.js | |
| Upravljalnik paketov | |
| Namestitev in gradnja | točna ukaza, zagnana v mapi aplikacije |
| Zagon | točen ukaz za produkcijo in mapa, iz katere teče |
| Datoteke, ki jih potrebuje med izvajanjem | na primer migracije SQL, ali "samo izhod gradnje" |
| Gradi se sama iz svoje mape | da ali ne; če ne, katere datoteke iz korena potrebuje |

## Okoljske spremenljivke
| Ime | Gradnja ali izvajanje | Obvezna na tem cilju | Namen in kje uporabnik dobi vrednost |
|-----|-----------------------|----------------------|--------------------------------------|

## Zunanje storitve
| Vrsta | Kaj je potrebno |
|-------|-----------------|
| Baza | |
| Migracije | točen ukaz pred objavo, "izvede jih aplikacija ob zagonu" ali "ni"; ali stara različica ob njih še deluje |
| Varnostna kopija pred objavo | kje je opisana, ali "ni" |
| Webhooki | pot in ponudnik, ali "ni" |
| Cron | pot ali ukaz in urnik, ali "ni" |
| Shramba | datoteke, ki morajo preživeti ponovni zagon, ali "ni" |

## Samo za Hetzner
| Polje | Vrednost |
|-------|----------|
| Vrata in naslov poslušanja | |
| Število instanc | ena ali več; SQLite dovoli samo eno |
| Pričakovan pomnilnik | med izvajanjem in med gradnjo, izmerjeno ali ocena |
| Ustavitev | signal in pričakovana izhodna koda (Next.js ob SIGTERM vrne 143) |
| Trajni disk | pot ali "ni" |
| Dockerfile | pot, ali "ni potreben, Next.js" |

## Preverjanja na tem commitu
Zagnana v čistem izvozu commita, ne v delovni mapi.

| Preverjanje | Rezultat |
|-------------|----------|
| Namestitev, typecheck, lint | |
| Testi | |
| Gradnja | |
| E2E | |
| Kontrola zdravja | pot, ki vrne 200 |
| CI na GitHubu | povezava na zagon za ta commit, ali "ni tekel" |

## Po objavi preveri
- Kontrola zdravja in glavna pot uporabnika na živem naslovu
- Povrnitev: prejšnji commit in kaj narediti z migracijami; pri prvi objavi kako aplikacijo umakniti
- Samodejna objava: ali kateri projekt gostovanja objavi že ob združitvi v `main`

## Odprto
Najdbe in naloge, ki jih mora pred objavo rešiti uporabnik.
