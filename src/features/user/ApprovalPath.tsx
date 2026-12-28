// SPDX-License-Identifier: Apache-2.0
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approvalPath, type Framework, type PathStop } from "@/engine";
import { cn } from "@/lib/utils";

/**
 * The approval steps as a line from the request to going live. On wide screens
 * every stop can be chosen; on smaller ones the line shows the place and the
 * two buttons move along it. A stop with a check is a disc with its code; one
 * without is a small ring.
 */
export function ApprovalPath({ cfg, kind }: { cfg: Framework; kind: string }) {
  const stops = useMemo(() => approvalPath(cfg, kind), [cfg, kind]);
  const [at, setAt] = useState(0);
  const stop = stops[at]!;
  const last = stops.length - 1;

  return (
    <div>
      {/* Wide screens: the whole line. */}
      <ol aria-label="Approval steps" className="hidden auto-cols-fr grid-flow-col xl:grid">
        {stops.map((s, i) => (
          <li key={s.id} className="relative">
            {i > 0 && <span aria-hidden="true" className={cn("absolute right-1/2 top-[21px] h-0.5 w-full", i <= at ? "bg-ring-green" : "bg-chip-hover")} />}
            <button
              type="button"
              aria-current={i === at ? "step" : undefined}
              onClick={() => setAt(i)}
              className="group relative z-10 flex w-full flex-col items-center rounded-[16px] px-0.5 pb-1.5"
            >
              <span className="grid size-11 place-items-center">
                <Marker stop={s} active={i === at} />
              </span>
              <span
                className={cn(
                  "text-center text-[13px] leading-[17px] break-words",
                  i === at ? "font-[600] text-ink" : "text-ink-muted group-hover:text-ink",
                  s.applies === "no, projects only" && "line-through",
                )}
              >
                {s.label}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Small screens: the place on the line. */}
      <div aria-hidden="true" className="flex items-center xl:hidden">
        {stops.map((s, i) => (
          <span key={s.id} className={cn("flex items-center", i > 0 && "flex-1")}>
            {i > 0 && <span className={cn("h-0.5 flex-1", i <= at ? "bg-ring-green" : "bg-chip-hover")} />}
            <span
              className={cn(
                "shrink-0 rounded-full",
                i === at ? "size-4 bg-tier-3" : s.checks.length ? "size-3 bg-ring-green" : "size-2.5 bg-surface shadow-[inset_0_0_0_2px_var(--color-ring-green)]",
              )}
            />
          </span>
        ))}
      </div>

      <div className="mt-5 rounded-[24px] bg-canvas p-5 sm:p-6">
        <div aria-live="polite" aria-atomic="true" className="sm:min-h-[180px]">
          <p className="text-label text-ink-muted">
            Step {at + 1} of {stops.length}
          </p>
          <h4 className="text-[22px] font-[400] leading-7 text-ink">{stop.label}</h4>
          {stop.applies === "no, projects only" && (
            <p className="mt-2 text-body font-[540] text-ink">This step is for projects only. You said this is a program, so it does not apply.</p>
          )}
          {stop.applies === "only if it is a project" && (
            <p className="mt-2 text-body font-[540] text-ink">This step is for projects only. A program does not need it.</p>
          )}
          {stop.checks.length === 0 && <p className="mt-2 text-body text-ink-muted">No extra check from this framework. The bank's own process applies.</p>}
          {stop.checks.map((c) => (
            <dl key={c.id} className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <div>
                <dt className="text-label text-ink-muted">Check {c.id}</dt>
                <dd className="mt-0.5 text-body-lg text-ink">{c.check}</dd>
              </div>
              <div>
                <dt className="text-label text-ink-muted">Rule it supports</dt>
                <dd className="mt-0.5 text-body text-ink">
                  {c.bsp.references.join("; ") || c.bsp.area}
                  <span className="block text-ink-muted">{c.bsp.references.length > 0 && `${c.bsp.area}. `}{c.bsp.why}</span>
                </dd>
              </div>
            </dl>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <Button variant="chip" disabled={at === 0} onClick={() => setAt(at - 1)} className="bg-surface max-sm:flex-1">
            <ChevronLeft aria-hidden="true" className="-ml-1.5" />
            Previous step
          </Button>
          <Button variant="chip" disabled={at === last} onClick={() => setAt(at + 1)} className="bg-surface max-sm:flex-1">
            Next step
            <ChevronRight aria-hidden="true" className="-mr-1.5" />
          </Button>
        </div>
      </div>
      {cfg.bspNote && <p className="mt-4 max-w-[90ch] text-label text-ink-muted">{cfg.bspNote}</p>}
    </div>
  );
}

function Marker({ stop, active }: { stop: PathStop; active: boolean }) {
  if (!stop.checks.length)
    return <span aria-hidden="true" className={cn("size-4 rounded-full", active ? "bg-tier-3" : "bg-surface shadow-[inset_0_0_0_2px_var(--color-ring-green)]")} />;
  return (
    <span
      className={cn(
        "grid h-8 min-w-11 place-items-center rounded-full px-1.5 text-[13px] font-[600]",
        active ? "bg-tier-3 text-white" : "bg-selected text-link shadow-[inset_0_0_0_1.5px_var(--color-ring-green)] group-hover:bg-primary",
      )}
    >
      {stop.checks.map((c) => c.id).join(", ")}
    </span>
  );
}
