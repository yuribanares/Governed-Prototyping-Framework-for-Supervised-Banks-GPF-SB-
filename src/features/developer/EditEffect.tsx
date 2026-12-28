// SPDX-License-Identifier: Apache-2.0
import { useMemo, useState } from "react";
import { ChevronUp } from "lucide-react";
import { examples } from "@/content/examples";
import { editEffect } from "@/engine";
import { cn } from "@/lib/utils";
import { useDeveloper } from "@/state/developer-context";

/** Stays in view while editing: which made-up examples the edits would change. */
export function EditEffect() {
  const { draft, base } = useDeveloper();
  const [open, setOpen] = useState(false);
  const rows = useMemo(() => examples.map((e) => ({ ...e, effect: editEffect(base, draft, e) })), [base, draft]);
  const hit = rows.filter((r) => r.effect.length > 0);
  const same = rows.length - hit.length;
  const edited = JSON.stringify(base) !== JSON.stringify(draft);
  const text = !edited
    ? "No edits yet. When you make one, this shows which made-up examples it changes."
    : hit.length === 0
      ? `None of the ${rows.length} made-up examples changes. Other initiatives may still be affected.`
      : `${hit.length} of ${rows.length} made-up examples ${hit.length === 1 ? "changes" : "change"}: ${hit.map((r) => r.title).join(", ")}.`;
  const show = open && hit.length > 0;

  return (
    <section data-edit-effect aria-label="Effect of your edits" className="sticky bottom-3 z-10 mt-6 rounded-[24px] bg-surface px-5 py-3 shadow-[0_2px_20px_rgba(0,0,0,0.18)]">
      {show && (
        <ul id="edit-effect" className="max-h-[40dvh] space-y-3 overflow-y-auto pb-3 pt-1" tabIndex={0} aria-label="Examples that change">
          {hit.map((r) => (
            <li key={r.id}>
              <p className="text-body font-[540] text-ink">{r.title}</p>
              {r.effect.map((x) => (
                <p key={x} className="text-body text-ink-muted">
                  {x}
                </p>
              ))}
            </li>
          ))}
          {same > 0 && <li className="text-body text-ink-muted">The other {same === 1 ? "one stays" : `${same} stay`} the same.</li>}
        </ul>
      )}
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <p aria-live="polite" className="min-w-0 flex-1 basis-[220px] text-body text-ink">
          {text}
        </p>
        {hit.length > 0 && (
          <button
            type="button"
            aria-expanded={show}
            aria-controls={show ? "edit-effect" : undefined}
            onClick={() => setOpen(!open)}
            className="inline-flex min-h-11 items-center gap-1.5 text-button text-link"
          >
            {show ? "Hide what changes" : "Show what changes"}
            <ChevronUp aria-hidden="true" className={cn("size-4", show && "rotate-180")} />
          </button>
        )}
      </div>
    </section>
  );
}
