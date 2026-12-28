// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";
import { AlertCircle, ArrowDown, ArrowUp, ChevronDown, Trash2, TriangleAlert } from "lucide-react";
import type { Issue } from "@/engine";
import { cn } from "@/lib/utils";

export const iconBtn =
  "grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-chip hover:text-ink disabled:pointer-events-none disabled:opacity-35";

/** Count badge for a tab or a card: errors in red, otherwise warnings in amber. */
export function IssueBadge({ issues, className }: { issues: Issue[]; className?: string }) {
  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.length - errors;
  if (!issues.length) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-label font-[600] leading-none",
        errors ? "bg-error text-white" : "bg-warn-wash text-warn",
        className,
      )}
    >
      {errors || warnings}
      <span className="sr-only">{errors ? ` ${errors === 1 ? "error" : "errors"}` : ` ${warnings === 1 ? "warning" : "warnings"}`}</span>
    </span>
  );
}

/** An editable item (criterion or main question) with reorder, remove and expand controls. */
export function ItemCard({
  title,
  subtitle,
  issues,
  open,
  onToggle,
  onUp,
  onDown,
  onRemove,
  canUp,
  canDown,
  bodyId,
  children,
}: {
  title: string;
  subtitle: string;
  issues: Issue[];
  open: boolean;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
  canUp: boolean;
  canDown: boolean;
  bodyId: string;
  children: ReactNode;
}) {
  const hasError = issues.some((i) => i.severity === "error");
  return (
    <section
      aria-label={title}
      className={cn("rounded-[28px] bg-surface shadow-1", hasError && "shadow-[inset_0_0_0_2px_var(--color-error),var(--shadow-1)]")}
    >
      <div className="flex items-center gap-0 py-2 pl-2 pr-2 sm:gap-1 sm:pr-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-[22px] px-2 py-2.5 sm:px-4 text-left hover:bg-chip/60"
        >
          <ChevronDown aria-hidden="true" className={cn("size-[18px] shrink-0 text-ink-muted transition-transform duration-200 motion-reduce:transition-none", !open && "-rotate-90")} />
          <span className="min-w-0">
            <span className="block break-words text-body-lg font-[540] text-ink">{title}</span>
            <span className="block truncate text-label text-ink-quiet">{subtitle}</span>
          </span>
          <IssueBadge issues={issues} className="ml-auto" />
        </button>
        <button type="button" className={iconBtn} onClick={onUp} disabled={!canUp} aria-label={`Move ${title} up`}>
          <ArrowUp className="size-[18px]" aria-hidden="true" />
        </button>
        <button type="button" className={iconBtn} onClick={onDown} disabled={!canDown} aria-label={`Move ${title} down`}>
          <ArrowDown className="size-[18px]" aria-hidden="true" />
        </button>
        <button type="button" className={iconBtn} onClick={onRemove} aria-label={`Remove ${title}`}>
          <Trash2 className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div id={bodyId} className="px-6 pb-6 pt-2">
          {children}
        </div>
      )}
    </section>
  );
}

export function IssueLine({ issue }: { issue: Issue }) {
  const err = issue.severity === "error";
  const Icon = err ? AlertCircle : TriangleAlert;
  return (
    <span className={cn("flex items-start gap-2 text-body", err ? "text-error" : "text-warn")}>
      <Icon className="mt-[2px] size-4 shrink-0" aria-hidden="true" />
      <span>
        <span className="sr-only">{err ? "Error: " : "Warning: "}</span>
        {issue.message}
      </span>
    </span>
  );
}

export function TabIntro({ children }: { children: ReactNode }) {
  return <p className="max-w-[68ch] text-body-lg text-ink-muted">{children}</p>;
}
