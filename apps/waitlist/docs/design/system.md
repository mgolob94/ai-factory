# Čakalna lista: oblikovni sistem

**Smer:** miren uradni obrazec: svetla papirnata podlaga, temno črnilo, en sam temno zelen poudarek, brez okraskov.

Samo svetla tema; temna ni v obsegu MVP (`color-scheme: light`).

## Barve
Imena so spremenljivke shadcn/ui (`src/app/globals.css`).

| Žeton | Vrednost |
|-------|----------|
| `--background` | `#F7F8F5` |
| `--foreground`, `--card-foreground`, `--popover-foreground` | `#1B211D` |
| `--card`, `--popover` | `#FFFFFF` |
| `--primary`, `--ring` | `#175C3A` |
| `--primary-hover` (dodan) | `#10482C` |
| `--primary-foreground`, `--destructive-foreground` (dodan, če ga ni) | `#FFFFFF` |
| `--secondary`, `--muted`, `--accent` | `#ECEFE9` |
| `--secondary-foreground`, `--accent-foreground` | `#1B211D` |
| `--muted-foreground` | `#4F5A52` |
| `--destructive` | `#A8241A` |
| `--destructive-hover` (dodan) | `#8A1C14` |
| `--input` | `#737D75` |
| `--border` (samo okrasne črte) | `#D5DAD2` |

## Kontrasti
Izračunano po formuli WCAG 2.1 (relativna svetilnost).

| Par | Razmerje | Zahteva |
|-----|----------|---------|
| foreground / background | 15,37 | 4,5 |
| foreground / card | 16,38 | 4,5 |
| foreground / muted | 14,11 | 4,5 |
| muted-foreground / background | 6,75 | 4,5 |
| muted-foreground / card | 7,20 | 4,5 |
| muted-foreground / muted | 6,20 | 4,5 |
| belo / primary | 7,99 | 4,5 |
| belo / primary-hover | 10,58 | 4,5 |
| belo / destructive | 7,16 | 4,5 |
| belo / destructive-hover | 9,30 | 4,5 |
| primary (povezave, fokus) / background | 7,50 | 4,5 |
| primary / card | 7,99 | 4,5 |
| primary / muted | 6,88 | 4,5 |
| destructive (besedilo napake) / background | 6,72 | 4,5 |
| destructive / card | 7,16 | 4,5 |
| input (obroba polja) / background | 4,00 | 3,0 |
| input / card | 4,27 | 3,0 |

`--border` ima na podlagi 1,33, zato ne sme biti edina oznaka kontrolnika. Gumb `outline` uporablja obrobo `--input`.

## Tipografija
Sistemske pisave, brez `next/font`.
- Besedilo: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
- Povezava: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

| Vloga | Velikost / vrstica | Debelina |
|-------|--------------------|----------|
| `h1` | 28/34 px (od 768 px: 32/40) | 700 |
| Besedilo, polje, gumb | 16/24 px | 400 (gumb, oznaka: 600) |
| Obvestilo, pomožno, povezava | 14/20 px | 400 |

Velikosti v `rem`. Polje nikoli pod 16 px (sicer iOS poveča stran).

## Razmiki, oblike, gibanje
- Razmiki: 4, 8, 12, 16, 24, 32, 48, 96 px. Med oznako in poljem 8, med sklopi 16–24.
- Radij: `--radius: 0.375rem` (6 px). Sence: samo okno za potrditev.
- Fokus: poln obroč 2 px `--ring`, odmik 2 px (`focus-visible:ring-2 ring-ring ring-offset-2`), brez prosojnosti.
- Cilji dotika: gumbi, polje, preklop jezika in samostojne povezave vsaj 44 px; gumbi in polje 48 px.
- Gibanje: samo privzeta animacija okna; pri `prefers-reduced-motion` je ni (`motion-reduce:animate-none motion-reduce:transition-none`).

## Komponente shadcn/ui
Komponente so v `src/components/ui/`, napisane ročno po vmesniku shadcn/ui, ker register ni dosegljiv.

| Komponenta | Raba in popravki |
|------------|------------------|
| `Button` | `default`, `destructive`, `outline`, `ghost`, `link`. Privzeta višina `h-12`, preklop jezika `h-11 min-w-11`. Onemogočen gumb vedno spremeni tudi besedilo |
| `Input` | `h-12 text-base`, bela podlaga; napaka: obroba 2 px `--destructive` in besedilo |
| `Label` | Vedno vidna |
| `Alert` | Opozorila in napake; pomen nosi besedilo, ne barva. Brez ikon |
| `AlertDialog` | Samo za izbris |

`Card`, `Form`, `Toast` in ikone niso potrebni.

Pravila uporabe:
- `Button`: velikosti `default` (najmanj 48 px) in `sm` (najmanj 44 px); dolgo besedilo se prelomi. Širino (`w-full`) doda zaslon. Onemogočen ima 80 % prosojnost, da besedilo nalaganja ostane berljivo.
- `Alert` ima privzeto `role="alert"`; za stalno opozorilo ga je mogoče prepisati z lastnostjo `role`.
- `AlertDialog`: v `AlertDialogFooter` je `AlertDialogCancel` v kodi pred `AlertDialogAction`. `AlertDialogAction` okno ob kliku zapre; pri izbrisu je potreben `event.preventDefault()`. Med brisanjem sta gumba `disabled`, `onEscapeKeyDown` pa mora preprečiti zapiranje.
- Animacije okna so v `globals.css` (`--animate-*`).

Lastna komponenta: `LanguageSwitch` (dva gumba `ghost`, `SL` in `EN`; izbrani je podčrtan, krepek in ima `aria-current="true"`; vsak ima `lang` in polno ime jezika za bralnike zaslona).
