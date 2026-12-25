import type { Messages } from "@/i18n/messages";
import type { Split } from "@/lib/bill";
import { formatEuro, type Locale } from "@/lib/format";

type BreakdownProps = {
  locale: Locale;
  labels: Messages["result"];
  split: Split;
};

export function Breakdown({ locale, labels, split }: BreakdownProps) {
  const rows = [
    { key: "tip", label: labels.tip, cents: split.tipCents },
    { key: "total", label: labels.total, cents: split.totalCents },
    ...(split.surplusCents > 0
      ? [
          { key: "paid", label: labels.paid, cents: split.paidCents },
          { key: "surplus", label: labels.surplus, cents: split.surplusCents },
        ]
      : []),
  ];

  return (
    <dl className="flex flex-col gap-2 border-t border-dashed border-input pt-3">
      {rows.map((row) => (
        <div key={row.key} className="flex flex-wrap items-baseline justify-between gap-x-3">
          <dt className="flex-[1_1_7rem] wrap-break-word text-muted-foreground">{row.label}</dt>
          <dd className="ml-auto font-mono whitespace-nowrap tabular-nums">
            {formatEuro(row.cents, locale)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
