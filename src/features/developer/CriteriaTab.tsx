// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import { Plus } from "lucide-react";
import { TextField } from "@/components/form/fields";
import { Button } from "@/components/ui/button";
import { addCriterion, moveCriterion, removeCriterion, updateCriterion, updateCriterionLevel } from "@/engine";
import { useDeveloper } from "@/state/developer-context";
import { ItemCard, TabIntro } from "./parts";

export function CriteriaTab() {
  const { draft, update, issues, trackNew, syncId } = useDeveloper();
  // Open state by position (ids of new items change as they are named).
  const [open, setOpen] = useState<Set<number>>(new Set());
  const toggle = (i: number) => setOpen((s) => new Set(s.has(i) ? [...s].filter((x) => x !== i) : [...s, i]));
  const moveOpen = (i: number, by: -1 | 1) =>
    setOpen((s) => new Set([...s].map((x) => (x === i ? i + by : x === i + by ? i : x))));
  const dropOpen = (i: number) => setOpen((s) => new Set([...s].filter((x) => x !== i).map((x) => (x > i ? x - 1 : x))));
  const bad = (path: string) => issues.some((i) => i.severity === "error" && i.path === path);

  const add = () => {
    const next = addCriterion(draft);
    const added = next.criteria[next.criteria.length - 1]!;
    const index = next.criteria.length - 1;
    update(() => next);
    trackNew(added.id);
    setOpen((s) => new Set([...s, index]));
    requestAnimationFrame(() => document.getElementById(`crit-${index}-label`)?.focus());
  };

  return (
    <div className="space-y-4">
      <TabIntro>
        Each criterion is a question about the initiative as it will run when live. It always has three levels; the tier is the
        highest level reached on any criterion.
      </TabIntro>
      {draft.criteria.map((c, i) => {
        const mine = issues.filter((x) => x.path.startsWith(`criteria[${i}]`));
        return (
          <ItemCard
            key={i}
            title={c.label.trim() || "Untitled criterion"}
            subtitle={`Id: ${c.id}`}
            issues={mine}
            open={open.has(i)}
            onToggle={() => toggle(i)}
            canUp={i > 0}
            canDown={i < draft.criteria.length - 1}
            onUp={() => {
              update((d) => moveCriterion(d, c.id, -1));
              moveOpen(i, -1);
            }}
            onDown={() => {
              update((d) => moveCriterion(d, c.id, 1));
              moveOpen(i, 1);
            }}
            onRemove={() => {
              if (window.confirm(`Remove the criterion "${c.label || c.id}"?`)) {
                update((d) => removeCriterion(d, c.id));
                dropOpen(i);
              }
            }}
            bodyId={`crit-${i}-body`}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={`crit-${i}-label`}
                label="Name"
                value={c.label}
                aria-invalid={bad(`criteria[${i}].label`)}
                onChange={(e) => {
                  const label = e.target.value;
                  update((d) => updateCriterion(d, c.id, { label }));
                  syncId("criterion", c.id, label);
                }}
              />
              <TextField
                id={`crit-${i}-help`}
                label="Question"
                hint="Asked to staff, for example: Who will use the initiative when it is live?"
                value={c.help}
                aria-invalid={bad(`criteria[${i}].help`)}
                onChange={(e) => update((d) => updateCriterion(d, c.id, { help: e.target.value }))}
              />
            </div>
            <div className="mt-6 space-y-3">
              {c.levels.map((l, j) => (
                <fieldset key={l.level} className="rounded-[20px] bg-canvas p-4">
                  <legend className="sr-only">Level {l.level}</legend>
                  <p aria-hidden="true" className="text-label-strong text-ink-muted">
                    {draft.levels.find((x) => x.value === l.level)?.label ?? `Level ${l.level}`}
                  </p>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <TextField
                      id={`crit-${i}-l${l.level}`}
                      label={`Level ${l.level} label`}
                      value={l.label}
                      aria-invalid={bad(`criteria[${i}].levels[${j}].label`)}
                      onChange={(e) => update((d) => updateCriterionLevel(d, c.id, l.level, { label: e.target.value }))}
                    />
                    <TextField
                      id={`crit-${i}-l${l.level}-help`}
                      label={`Level ${l.level} help text (optional)`}
                      value={l.help ?? ""}
                      onChange={(e) => update((d) => updateCriterionLevel(d, c.id, l.level, { help: e.target.value }))}
                    />
                  </div>
                </fieldset>
              ))}
            </div>
          </ItemCard>
        );
      })}
      <Button variant="chip" onClick={add}>
        <Plus aria-hidden="true" />
        Add a criterion
      </Button>
    </div>
  );
}
