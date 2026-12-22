// SPDX-License-Identifier: Apache-2.0
import { LevelGlyph } from "@/components/brand/LevelGlyph";
import { TextField } from "@/components/form/fields";
import { updateTier } from "@/engine";
import { useDeveloper } from "@/state/developer-context";
import { TabIntro } from "./parts";

export function TiersTab() {
  const { draft, update, issues } = useDeveloper();
  const bad = (path: string) => issues.some((i) => i.severity === "error" && i.path === path);
  return (
    <div className="space-y-4">
      <TabIntro>Say what each tier requires before a build, and when it applies. The tier is the highest level reached on any criterion.</TabIntro>
      {draft.tiers.map((t, i) => (
        <section key={t.level} aria-labelledby={`tier-${t.level}`} className="rounded-[28px] bg-surface p-5 shadow-1 sm:p-6">
          <h3 id={`tier-${t.level}`} className="flex items-center gap-3 text-body-lg font-[540] text-ink">
            <LevelGlyph level={t.level} className="h-4" />
            {t.name}
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField
              id={`tier-${t.level}-requires`}
              label="What it requires"
              value={t.requires}
              aria-invalid={bad(`tiers[${i}].requires`)}
              onChange={(e) => update((d) => updateTier(d, t.level, { requires: e.target.value }))}
            />
            <TextField
              id={`tier-${t.level}-when`}
              label="When it applies"
              value={t.when}
              aria-invalid={bad(`tiers[${i}].when`)}
              onChange={(e) => update((d) => updateTier(d, t.level, { when: e.target.value }))}
            />
          </div>
        </section>
      ))}
    </div>
  );
}
