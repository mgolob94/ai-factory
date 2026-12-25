# Spremembe

Oblika sledi [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-12-25

Poskusna različica za preizkus tovarne agentov. Ni objavljena: teče samo lokalno (`127.0.0.1`), uporablja SQLite in ni pripravljena za prave osebne podatke.

### Dodano
- Prijava na čakalno listo z e-naslovom, v slovenščini in angleščini.
- Osebna povezava, ki se pokaže enkrat; z njo vidite e-naslov in datum izdaje povezave.
- Izbris prijave s potrditvijo; odstrani e-naslov in vse povezave.
- Ponovna prijava istega naslova da novo povezavo, zaslon pa je enak kot pri prvi prijavi.
- Obvestilo ob obrazcu o shranjenih podatkih, roku hrambe, preklicu privolitve in pravicah.
- Preverjanje zdravja na `/api/health`.

### Znane omejitve
- Lastništvo e-naslova se ne preverja: kdor pozna naslov, ga lahko prijavi ali izbriše.
- Samodejnega izbrisa po 12 mesecih, omejitve hitrosti in strani s politiko zasebnosti ni.
- Upravljavec in kontakt nista določena.
- Stran 404 je angleška.
