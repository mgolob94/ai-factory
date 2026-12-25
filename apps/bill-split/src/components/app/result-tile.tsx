import type { Messages } from "@/i18n/messages";
import type { Split } from "@/lib/bill";
import { formatEuro, type Locale } from "@/lib/format";

type ResultTileProps = {
  locale: Locale;
  labels: Messages["result"];
  split: Split | null;
};

// The only live region for the result: the breakdown is not announced on each keystroke.
export function ResultTile({ locale, labels, split }: ResultTileProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="@container top-0 z-10 flex min-h-24 flex-col justify-center gap-2 rounded-md bg-primary px-[min(0.75rem,3.75vw)] py-3 text-primary-foreground min-[375px]:px-[min(1rem,5vw)] [@media(min-height:480px)]:sticky"
    >
      {split ? (
        <>
          <p className="text-sm font-semibold text-highlight">{labels.perPerson}</p>
          <p className="text-right font-mono text-[length:min(clamp(2rem,10vw,3rem),13.5cqi)] leading-none font-bold whitespace-nowrap tabular-nums">
            {formatEuro(split.perPersonCents, locale)}
          </p>
        </>
      ) : (
        <p className="text-base">{labels.incomplete}</p>
      )}
    </div>
  );
}
