// SPDX-License-Identifier: Apache-2.0
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Text input in the shell style: a soft tonal field with a clear focus ring. No borders. */
export const fieldClass =
  "w-full rounded-[16px] bg-chip px-4 py-3 text-body text-ink placeholder:text-ink-quiet transition-[background-color,box-shadow] duration-150 hover:bg-chip-hover focus-visible:bg-surface focus-visible:shadow-[inset_0_0_0_2px_var(--color-link)] focus-visible:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-error)]";

export function TextField({
  label,
  hint,
  className,
  multiline,
  ...props
}: { label: ReactNode; hint?: ReactNode; multiline?: boolean } & ComponentProps<"input"> & ComponentProps<"textarea">) {
  const id = props.id;
  const hintId = hint && id ? `${id}-hint` : undefined;
  const describedBy = [props["aria-describedby"], hintId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-label-strong text-ink">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-label text-ink-muted">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea {...(props as ComponentProps<"textarea">)} aria-describedby={describedBy} className={cn(fieldClass, "mt-2 min-h-[88px] resize-y")} />
      ) : (
        <input {...(props as ComponentProps<"input">)} aria-describedby={describedBy} className={cn(fieldClass, "mt-2 h-12")} />
      )}
    </div>
  );
}

export const selectClass =
  "h-11 w-full appearance-none rounded-full bg-chip pl-4 pr-10 text-body text-ink transition-colors duration-150 hover:bg-chip-hover focus-visible:bg-surface focus-visible:shadow-[inset_0_0_0_2px_var(--color-link)] focus-visible:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-error)] select-chevron";
