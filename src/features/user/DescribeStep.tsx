// SPDX-License-Identifier: Apache-2.0
import { ShieldAlert } from "lucide-react";
import { TextField } from "@/components/form/fields";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Initiative } from "@/engine";
import { navigate, routes } from "@/lib/router";
import { cn } from "@/lib/utils";
import { useWizard } from "@/state/wizard-context";
import { StepLayout } from "./StepLayout";

const KINDS: { value: Initiative["kind"]; label: string }[] = [
  { value: "", label: "Not decided yet" },
  { value: "Program", label: "Program" },
  { value: "Project", label: "Project" },
];

/** Framework User, step 1 of 4: name the initiative. */
export function DescribeStep() {
  const { initiative, setInitiative } = useWizard();
  const ok = initiative.title.trim().length > 0;

  return (
    <StepLayout
      step={1}
      within={ok ? 1 : 0}
      title="Describe your initiative"
      intro={
        <p id="confidential-note" className="mt-4 flex gap-2.5 rounded-[20px] bg-warn-wash px-4 py-3.5 text-body text-warn">
          <ShieldAlert className="mt-[1px] size-[18px] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-[600]">Do not enter confidential details.</strong> Use a short, generic title: no customer,
            product, partner, system or people names.
          </span>
        </p>
      }
      nav={{
        backTo: routes.start,
        backLabel: "Home",
        canContinue: ok,
        onNext: () => ok && navigate(routes.userRisk),
        hint: "Give the initiative a short title to continue.",
      }}
    >
      <div className="mt-8 space-y-6">
        <TextField
          id="init-title"
          label="Short title (required)"
          required
          aria-required="true"
          maxLength={120}
          autoComplete="off"
          aria-describedby="confidential-note"
          placeholder="For example: staff leave-request form"
          value={initiative.title}
          onChange={(e) => setInitiative({ title: e.target.value })}
        />
        <TextField
          id="init-description"
          label="Short description (optional)"
          multiline
          maxLength={600}
          rows={3}
          aria-describedby="confidential-note"
          value={initiative.description}
          onChange={(e) => setInitiative({ description: e.target.value })}
        />
        <div>
          <p id="kind-label" className="text-label-strong text-ink">
            Program or project
          </p>
          <RadioGroup
            aria-labelledby="kind-label"
            orientation="horizontal"
            value={initiative.kind === "" ? "none" : initiative.kind}
            onValueChange={(v) => setInitiative({ kind: (v === "none" ? "" : v) as Initiative["kind"] })}
            className="mt-2 flex flex-wrap gap-2"
          >
            {KINDS.map((k) => {
              const on = initiative.kind === k.value;
              return (
                <RadioGroupItem
                  key={k.label}
                  value={k.value === "" ? "none" : k.value}
                  className={cn(
                    "h-10 rounded-full px-4 text-button transition-[background-color,box-shadow] duration-150",
                    on ? "bg-selected text-link shadow-[inset_0_0_0_2px_var(--color-ring-green)]" : "bg-chip text-ink hover:bg-chip-hover",
                  )}
                >
                  {k.label}
                </RadioGroupItem>
              );
            })}
          </RadioGroup>
        </div>
      </div>
    </StepLayout>
  );
}
