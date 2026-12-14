import { Check } from "lucide-react";
import type { ReactNode } from "react";

export const inputClass =
  "h-12 w-full rounded-lg border border-input bg-background px-3.5 text-base outline-hidden transition-shadow placeholder:text-muted-foreground/70 focus-visible:ring-3 focus-visible:ring-ring/50 aria-[invalid=true]:border-destructive";

/** Label + control + error message. Pass the control's id as htmlFor. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  ok,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  hint?: string;
  /** Shows a check beside the label once the value is valid. */
  ok?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label} {hint ? <span className="font-normal text-muted-foreground">· {hint}</span> : null}
        {ok ? (
          <Check
            aria-label="Listo"
            className="ml-1 inline size-4 animate-pop text-lime-deep dark:text-lime"
          />
        ) : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** First error message per field from a zod issue list. */
export function fieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}
