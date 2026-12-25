import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AmountFieldProps = {
  id: string;
  label: string;
  value: string;
  error: string | null;
  inputMode: "decimal" | "numeric";
  onValueChange: (value: string) => void;
  onBlur: () => void;
};

export function AmountField({ id, label, error, onValueChange, ...props }: AmountFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...props}
        id={id}
        type="text"
        autoComplete="off"
        aria-invalid={error !== null}
        aria-describedby={error === null ? undefined : errorId}
        // Keeps a focused field clear of the sticky result tile.
        className="scroll-mt-32 px-[min(0.75rem,3.75vw)]"
        onChange={(event) => onValueChange(event.target.value)}
      />
      {/* Always rendered so that screen readers notice the message appearing. */}
      <div aria-live="polite">
        {error !== null && (
          <p id={errorId} className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
