import { useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { AppShell } from "@/components/shell/AppShell";
import { DeveloperScreen } from "@/features/developer/DeveloperScreen";
import { AdvicePage } from "@/features/advice/AdvicePage";
import { AboutPage } from "@/features/info/AboutPage";
import { HowToPage } from "@/features/info/HowToPage";
import { StartScreen } from "@/features/start/StartScreen";
import { DescribeStep } from "@/features/user/DescribeStep";
import { QuestionStep } from "@/features/user/QuestionStep";
import { ResultStep } from "@/features/user/ResultStep";
import { RiskStep } from "@/features/user/RiskStep";
import { WhatIfStep } from "@/features/user/WhatIfStep";
import { stepVariants } from "@/lib/motion";
import { routeIndex, routes, useHashRoute, type RoutePath } from "@/lib/router";
import { DeveloperProvider } from "@/state/developer-context";
import { FrameworkProvider } from "@/state/framework-context";
import { WizardProvider } from "@/state/wizard-context";

function Screen({ path }: { path: RoutePath }) {
  switch (path) {
    case routes.userDescribe:
      return <DescribeStep />;
    case routes.userRisk:
      return <RiskStep />;
    case routes.userQuestion:
      return <QuestionStep />;
    case routes.userPrototype:
      return <ResultStep />;
    case routes.userWhatIf:
      return <WhatIfStep />;
    case routes.advice:
      return <AdvicePage />;
    case routes.developer:
      return <DeveloperScreen />;
    case routes.about:
      return <AboutPage />;
    case routes.howTo:
      return <HowToPage />;
    default:
      return <StartScreen />;
  }
}

/** Direction of travel between screens: 1 forward, -1 back. */
function useTravel(path: RoutePath) {
  const [state, setState] = useState({ path, dir: 1 });
  if (state.path !== path) {
    const dir = routeIndex(path) >= routeIndex(state.path) ? 1 : -1;
    setState({ path, dir });
    return dir;
  }
  return state.dir;
}

export function App() {
  const path = useHashRoute();
  const reduce = useReducedMotion();
  const travel = useTravel(path);
  const dir = reduce ? 0 : travel;

  // Once the old screen has left: return to the top, then (after the new one
  // has mounted) move focus to its heading.
  const onExitComplete = () => {
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>("[data-page] [data-autofocus]")?.focus({ preventScroll: true }),
    );
  };

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
      <FrameworkProvider>
      <DeveloperProvider>
      <WizardProvider>
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById("main");
            main?.setAttribute("tabindex", "-1");
            main?.focus();
          }}
          className="sr-only z-50 rounded-full bg-primary px-5 py-2.5 text-button text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
        >
          Skip to content
        </a>
        <AppShell path={path}>
          <AnimatePresence mode="wait" custom={dir} initial={false} onExitComplete={onExitComplete}>
            <m.div
              key={path}
              data-page={path}
              custom={dir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-1 flex-col"
            >
              <Screen path={path} />
            </m.div>
          </AnimatePresence>
        </AppShell>
      </WizardProvider>
      </DeveloperProvider>
      </FrameworkProvider>
    </MotionConfig>
    </LazyMotion>
  );
}
