# AI factory

Ekipa 20 agentov za Claude Code, ki od ideje do pripravljene objave razvija aplikacije v Next.js in TypeScriptu. Vsaka aplikacija živi v svoji mapi `apps/<ime>`.

## Začetek

Potrebuješ Claude Code 2.1.349 ali novejši in Node.js 22. V korenu repozitorija zaženi `claude` in potrdi zaupanje mapi, nato:

| Ukaz | Kaj naredi | Kdaj odločiš ti |
|------|------------|-----------------|
| `/new-app <ideja>` | raziskava in specifikacija, po potrditvi še načrt | potrdiš specifikacijo |
| `/build <ime>` | razvoj v valovih, vsak agent na svojih datotekah | |
| `/review <ime>` | šest pregledov, popravki v največ treh krogih | če kritična napaka ostane |
| `/ship <ime>` | CI, navodila, SEO in predaja projektu Deploy | izbereš Vercel ali Hetzner in potrdiš produkcijo |

## Objava

Tovarna ne objavlja. `/ship` te za vsako aplikacijo vpraša, ali gre na Vercel ali Hetzner, preveri natančen commit in napiše `apps/<ime>/docs/ops/handoff.md`. Besedilo predaš projektu Deploy. Ko potrdiš produkcijo, Deploy objavi ta commit in preveri živ naslov.

## Ekipa

| # | Agent | Model | Kam sme pisati |
|---|-------|-------|----------------|
| 1 | `product-manager` | Sonnet | specifikacija |
| 2 | `market-researcher` | Sonnet | raziskava |
| 3 | `software-architect` | **Opus** | arhitektura, ADR, naloge |
| 4 | `ux-ui-designer` | Sonnet | dizajn, osnovne komponente UI |
| 5 | `ux-writer` | Sonnet | besedila SL/EN |
| 6 | `senior-dev-frontend` | Sonnet | koda |
| 7 | `senior-dev-backend` | **Opus** | koda |
| 8 | `senior-dev-integrations` | Sonnet | koda |
| 9 | `database-engineer` | Sonnet | koda, podatkovni model |
| 10 | `ai-engineer` | Sonnet | koda |
| 11 | `code-reviewer` | **Opus** | samo bere |
| 12 | `qa-engineer` | Sonnet | testi |
| 13 | `e2e-test-engineer` | Sonnet | testi E2E |
| 14 | `security-agent` | **Opus** | samo bere |
| 15 | `gdpr-agent` | Sonnet | dokumenti GDPR |
| 16 | `performance-accessibility` | Sonnet | samo bere |
| 17 | `devops-engineer` | Sonnet | CI, konfiguracija, predaja |
| 18 | `sre` | Sonnet | nadzor, varnostne kopije |
| 19 | `seo-growth` | Sonnet | metapodatki, vsebina |
| 20 | `technical-writer` | Sonnet | navodila, changelog |

Glavna seja je orkestrator. Model za posamezno nalogo lahko zamenja: Opus pri plačilih, občutljivih podatkih ali po dveh neuspelih poskusih, Sonnet pri rutinskih nalogah.

## Varovala

`.claude/hooks/guard.mjs` se zažene pred vsakim klicem orodja in zavrne:

- branje, pisanje in izpis datotek `.env` (dovoljen je `.env.example`)
- objavo v produkcijo (tudi prek SSH), push na `main`, združevanje PR-jev in spremembe oddaljene baze
- pisanje agentov zunaj njihove vloge

Varovalo ni peskovnik. Razvijalci imajo dostop do lupine, ta pa lahko omejitve map obide. Zato produkcijskih ključev ne hrani na računalniku, kjer tečejo agenti, in na GitHubu zaščiti vejo `main`.

Hkrati teče največ šest agentov. Omejitev je v `.claude/settings.json`.

Preizkus varoval: `node --test .claude/hooks/guard.test.mjs`

Agent za GDPR pripravlja osnutke in ne nadomešča pravnika.
