import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-sm border border-dashed border-input bg-card px-[min(1rem,5vw)] py-4 text-card-foreground sm:p-6",
        className,
      )}
      {...props}
    />
  );
}

export { Card };
