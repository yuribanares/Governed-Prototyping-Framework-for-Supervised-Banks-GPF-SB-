// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import { Plus } from "lucide-react";
import { TextField } from "@/components/form/fields";
import { Button } from "@/components/ui/button";
import { addMainQuestion, moveMainQuestion, removeMainQuestion, updateMainQuestion } from "@/engine";
import { useDeveloper } from "@/state/developer-context";
import { ItemCard, TabIntro } from "./parts";

export function QuestionsTab() {
  const { draft, update, issues, trackNew, syncId } = useDeveloper();
  // Open state by position (ids of new items change as they are named).
  const [open, setOpen] = useState<Set<number>>(new Set());
  const toggle = (i: number) => setOpen((s) => new Set(s.has(i) ? [...s].filter((x) => x !== i) : [...s, i]));
  const moveOpen = (i: number, by: -1 | 1) =>
    setOpen((s) => new Set([...s].map((x) => (x === i ? i + by : x === i + by ? i : x))));
  const dropOpen = (i: number) => setOpen((s) => new Set([...s].filter((x) => x !== i).map((x) => (x > i ? x - 1 : x))));
  const bad = (path: string) => issues.some((i) => i.severity === "error" && i.path === path);

  const add = () => {
    const next = addMainQuestion(draft);
    const added = next.mainQuestions[next.mainQuestions.length - 1]!;
    const index = next.mainQuestions.length - 1;
    update(() => next);
    trackNew(added.id);
    setOpen((s) => new Set([...s, index]));
    requestAnimationFrame(() => document.getElementById(`q-${index}-label`)?.focus());
  };

  return (
    <div className="space-y-4">
      <TabIntro>
        A main question is what the prototype must mainly find out. Adding one adds an empty row to the Advice table, which stays
        flagged until you complete it there.
      </TabIntro>
      {draft.mainQuestions.map((q, i) => {
        const mine = issues.filter((x) => x.path.startsWith(`mainQuestions[${i}]`) || x.path.startsWith(`advice.${q.id}.`) || x.path === `advice.${q.id}`);
        return (
          <ItemCard
            key={i}
            title={q.label.trim() || "Untitled main question"}
            subtitle={`Id: ${q.id}`}
            issues={mine}
            open={open.has(i)}
            onToggle={() => toggle(i)}
            canUp={i > 0}
            canDown={i < draft.mainQuestions.length - 1}
            onUp={() => {
              update((d) => moveMainQuestion(d, q.id, -1));
              moveOpen(i, -1);
            }}
            onDown={() => {
              update((d) => moveMainQuestion(d, q.id, 1));
              moveOpen(i, 1);
            }}
            onRemove={() => {
              if (window.confirm(`Remove the main question "${q.label || q.id}" and its advice row?`)) {
                update((d) => removeMainQuestion(d, q.id));
                dropOpen(i);
              }
            }}
            bodyId={`q-${i}-body`}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={`q-${i}-label`}
                label="Name"
                value={q.label}
                aria-invalid={bad(`mainQuestions[${i}].label`)}
                onChange={(e) => {
                  const label = e.target.value;
                  update((d) => updateMainQuestion(d, q.id, { label }));
                  syncId("question", q.id, label);
                }}
              />
              <TextField
                id={`q-${i}-asks`}
                label="Help text"
                hint="What it asks, for example: Can our systems actually do it?"
                value={q.asks}
                aria-invalid={bad(`mainQuestions[${i}].asks`)}
                onChange={(e) => update((d) => updateMainQuestion(d, q.id, { asks: e.target.value }))}
              />
              <TextField
                id={`q-${i}-example`}
                className="sm:col-span-2"
                label="Example (optional)"
                value={q.example ?? ""}
                onChange={(e) => update((d) => updateMainQuestion(d, q.id, { example: e.target.value }))}
              />
            </div>
          </ItemCard>
        );
      })}
      <Button variant="chip" onClick={add}>
        <Plus aria-hidden="true" />
        Add a main question
      </Button>
    </div>
  );
}
