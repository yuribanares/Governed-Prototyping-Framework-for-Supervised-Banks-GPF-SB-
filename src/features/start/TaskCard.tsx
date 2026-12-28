import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** One of the two modes, as a single clickable row. */
export function TaskCard({
  to,
  icon: Icon,
  title,
  description,
  tone = "green",
}: {
  to: string;
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: "green" | "grey";
}) {
  return (
    <a
      href={to}
      className={cn(
        "flex items-center gap-4 rounded-[24px] px-6 py-4 transition-colors duration-150",
        tone === "green" ? "bg-selected hover:bg-primary" : "bg-chip hover:bg-chip-hover",
      )}
    >
      <Icon aria-hidden="true" className="size-6 shrink-0 text-ink" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <h3 className="text-body-lg font-[540] text-ink">{title}</h3>
        <span className="block text-balance text-body text-ink">{description}</span>
      </div>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-ink" />
    </a>
  );
}
