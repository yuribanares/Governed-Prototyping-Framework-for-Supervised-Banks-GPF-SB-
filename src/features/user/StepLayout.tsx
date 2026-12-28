// SPDX-License-Identifier: Apache-2.0
import { useId, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { href, type RoutePath } from "@/lib/router";
import { cn } from "@/lib/utils";
import { WizardStepper } from "./WizardStepper";

export interface StepNavProps {
  backTo: RoutePath;
  backLabel?: string;
  nextLabel?: string;
  canContinue: boolean;
  onNext: () => void;
  /** Why Next is disabled (read by screen readers; shown on wide screens). */
  hint: string;
}

function StepNav({ nav, hintId, stretch }: { nav: StepNavProps; hintId: string; stretch?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="chip" asChild>
        <a href={href(nav.backTo)}>
          <ChevronLeft aria-hidden="true" className="-ml-1.5" />
          {nav.backLabel ?? "Back"}
        </a>
      </Button>
      <Button
        variant="primary"
        onClick={nav.onNext}
        disabled={!nav.canContinue}
        aria-describedby={hintId}
        className={stretch ? "flex-1" : "min-w-32"}
      >
        {nav.nextLabel ?? "Next"}
        <ChevronRight aria-hidden="true" className="-mr-1.5" />
      </Button>
    </div>
  );
}

/**
 * Shared frame of a Framework User step: stepper, the main task card, an
 * optional side panel (wide screens) or bottom bar (small screens), and Back
 * and Next.
 */
export function StepLayout({
  step,
  within = 0,
  title,
  intro,
  children,
  aside,
  bar,
  nav,
  wide = false,
  quietTitle = false,
}: {
  step: number;
  within?: number;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
  bar?: ReactNode;
  nav?: StepNavProps;
  wide?: boolean;
  /** A small title, for a view whose content is the headline. */
  quietTitle?: boolean;
}) {
  const hintId = useId();
  const twoCol = Boolean(aside);
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-8 pt-4 sm:px-8 lg:pt-6 print:p-0">
        <WizardStepper current={step} within={within} className="no-print mx-auto max-w-[960px] xl:max-w-none" />

        <div className={cn("mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 print:mt-0 print:block", twoCol && "xl:grid-cols-[minmax(0,1fr)_372px]")}>
          <div
            className={cn(
              "print-flat mx-auto w-full rounded-[32px] bg-surface px-5 py-7 shadow-2 sm:px-8 sm:py-8",
              wide ? "max-w-[960px]" : "max-w-[760px]",
            )}
          >
            <header className={quietTitle ? "no-print" : undefined}>
              <h1
                tabIndex={-1}
                data-autofocus
                className={cn("text-ink outline-none", quietTitle ? "text-body-lg text-ink-muted" : "text-display max-sm:text-[30px] max-sm:leading-[38px]")}
              >
                {title}
              </h1>
              {intro}
            </header>
            {children}

            {nav && (
              <div className={cn("no-print mt-10 hidden items-center justify-between gap-6", twoCol ? "xl:flex" : "sm:flex")}>
                <p aria-hidden="true" className="text-label text-ink-quiet">
                  {nav.canContinue ? "" : nav.hint}
                </p>
                <StepNav nav={nav} hintId={hintId} />
              </div>
            )}
          </div>

          {aside && (
            <div className="no-print hidden xl:block">
              <div className="sticky top-6">{aside}</div>
            </div>
          )}
        </div>
      </main>

      {nav && (
        <div className={cn("no-print sticky bottom-0 z-10 mx-auto w-full max-w-[760px] px-2", twoCol ? "xl:hidden" : "sm:hidden")}>
          <div className="rounded-t-[28px] bg-surface px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-6px_24px_-8px_rgba(0,0,0,0.14)]">
            {bar && <div className="mb-3.5">{bar}</div>}
            <StepNav nav={nav} hintId={hintId} stretch />
          </div>
        </div>
      )}
      {nav && (
        <p id={hintId} className="sr-only">
          {nav.canContinue ? "" : nav.hint}
        </p>
      )}
    </>
  );
}
