# Razdeli račun: oblikovni sistem

Smer: **gostilniški listek**, torej topel papir na mizi, črnilo, črtkani ločilni črti in temno zelena ploščica za znesek, ki ga plača vsak. Samo svetla tema.

## Barve

| Token | Vrednost | Raba | Kontrast (WCAG) |
|-------|----------|------|-----------------|
| `--background` | `#EDE6D8` | miza (ozadje strani) | - |
| `--card` | `#FFFDF8` | listek in polja | - |
| `--foreground` | `#201C17` | besedilo | 16,66 na card; 13,64 na background |
| `--muted-foreground` | `#5E564A` | oznake vrstic, pomožno besedilo | 7,11 na card; 5,82 na background |
| `--primary` | `#14463A` | ploščica, izbrani jezik, obroba fokusa | 10,50 na card; 8,60 na background |
| `--primary-foreground` | `#FFFDF8` | znesek in besedilo na ploščici | 10,50 na primary |
| `--highlight` | `#F2D58A` | samo oznaka »Vsaka oseba plača« | 7,45 na primary |
| `--destructive` | `#A3261B` | sporočilo in obroba napake | 7,25 na card |
| `--input` | `#857B6B` | obroba polj (ne besedilo) | 4,10 na card (zahteva 3) |

## Tipografija
- `--font-sans`: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- `--font-mono`: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`; za vse zneske in vnose, z `tabular-nums`.
- Naslov 18/24, 700. Oznake 14/20, 600. Besedilo in vrstice 16/24. Sporočila 14/20.
- Vnosi 20 px (najmanj 16, da iOS ne poveča strani).
- Znesek: `clamp(2rem, 10vw, 3rem)`, `line-height: 1`, 700, `white-space: nowrap`. Razred `text-[length:clamp(2rem,10vw,3rem)] leading-none`; lastnega imena `text-*` ne dodajaj, ker ga `cn` zamenja za barvo.
- Ploščica ima pri širinah pod 375 px vodoravni notranji rob največ 12 px (`px-3`), da gre `200.000,00 €` v eno vrstico.

## Razmiki in radij
- Lestvica 4, 8, 12, 16, 24, 48 px. Med skupinami polj 12 px.
- Radij: listek 4 px (papir), ploščica in polja 8 px.
- Listek: brez sence, stekla in prelivov. Pred razčlenitvijo `1px dashed var(--input)`; druga črtkana črta pod glavo ni potrebna, če poruši proračun višine.

## Komponente

| Komponenta | Izvor | Pravila |
|------------|-------|---------|
| `Input` | ročno, v slogu shadcn, `src/components/ui/input.tsx` | višina 48 px, `type="text"`, desna poravnava, `autoComplete="off"` |
| `Label` | ročno (`<label>`), `src/components/ui/label.tsx` | vedno vidna, povezana prek `htmlFor`; brez placeholderja namesto oznake |
| `Button` | ročno, `src/components/ui/button.tsx` | vsaj 44 x 44 px, `type="button"`; različici `default` in `outline` |
| `Card` | ročno, `src/components/ui/card.tsx` | listek: črtkana obroba, notranji rob 16 px, od 640 px 24 px |
| Polje z napako | sestava obeh in `<p>` | `aria-invalid`, `aria-describedby`; obroba 2 px v destructive in besedilo |
| Preklop jezika | dva `Button` | `aria-pressed`; izbrani ima `variant="default"` (polno ozadje in podčrtanje), drugi `outline` |
| Ploščica z rezultatom | navaden `<div>` | ves čas v DOM, `aria-live="polite"`, `aria-atomic="true"` |
| Razčlenitev | `<dl>` | oznaka levo, znesek desno; skrite vrstice se ne izrišejo |

Register shadcn ni dosegljiv, zato so komponente napisane ročno. Obvestila niso potrebna.

## Pravila
- `inputMode="decimal"` za znesek, `inputMode="numeric"` za napitnino in osebe. Vnosa ne preoblikuj in ne filtriraj med tipkanjem.
- Fokus: `outline: 2px solid var(--primary); outline-offset: 2px` na `:focus-visible`.
- Gibanja ni (brez prehodov in animacij zneska), zato posebna pravila za `prefers-reduced-motion` niso potrebna.
- Nastavi `color-scheme: light`; blok za temno temo in pisavo Arial v `globals.css` odstrani.
- `lang` na `<html>` sledi izbranemu jeziku.
- Ikon in ilustracij ni.
