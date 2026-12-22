import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import * as m from "motion/react-m";
import { useRise } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** A start-view task: a white card on the canvas, entirely clickable. */
export function TaskCard({
  to,
  icon: Icon,
  title,
  description,
  action,
  tone = "green",
}: {
  to: string;
  icon: LucideIcon;
  title: string;
  description: string;
  action: string;
  tone?: "green" | "grey";
}) {
  const rise = useRise();
  return (
    <m.a
      variants={rise}
      href={to}
      className="lift group flex min-h-[236px] flex-col rounded-[28px] bg-surface p-7 shadow-1"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-12 place-items-center rounded-full",
          tone === "green" ? "bg-selected text-link" : "bg-chip text-ink",
        )}
      >
        <Icon className="size-[22px]" strokeWidth={1.75} />
      </span>
      <h2 className="mt-6 text-heading text-ink">{title}</h2>
      <p className="mt-2 text-body-lg text-ink-muted">{description}</p>
      <span className="mt-auto flex items-center justify-between pt-6">
        <span className="text-button text-link">{action}</span>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 place-items-center rounded-full transition-[background-color,transform] duration-150 ease-(--ease-out-soft) group-hover:translate-x-0.5",
            tone === "green" ? "bg-primary text-black group-hover:bg-primary-hover" : "bg-chip text-ink group-hover:bg-chip-hover",
          )}
        >
          <ArrowRight className="size-[18px]" />
        </span>
      </span>
    </m.a>
  );
}
