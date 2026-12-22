import { Compass, SlidersHorizontal } from "lucide-react";
import * as m from "motion/react-m";
import { app } from "@/content/app";
import { href, routes } from "@/lib/router";
import { staggerParent, useRise } from "@/lib/motion";
import { TaskCard } from "./TaskCard";

/** Start view: one greeting, two tasks. */
export function StartScreen() {
  const riseChild = useRise();
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center px-5 pb-6 pt-10 sm:px-8 lg:pt-6">
      <m.div variants={staggerParent} initial="hidden" animate="show" className="w-full max-w-[880px]">
        <m.h1
          variants={riseChild}
          tabIndex={-1}
          data-autofocus
          className="mx-auto max-w-[22ch] text-center text-display text-ink outline-none"
        >
          {app.greeting}
        </m.h1>
        <m.p variants={riseChild} className="mx-auto mt-4 max-w-[52ch] text-center text-body-lg text-ink-muted">
          {app.subline}
        </m.p>

        <h2 className="sr-only">Choose how you will use GPF-SB</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-6">
          <TaskCard
            to={href(routes.userDescribe)}
            icon={Compass}
            title="Framework User"
            description="Use the framework as it is and find which prototype fits"
            action="Find my prototype"
          />
          <TaskCard
            to={href(routes.developer)}
            icon={SlidersHorizontal}
            title="Developer User"
            description="Set your institution's own risk levels, main questions and advice"
            action="Adapt the framework"
            tone="grey"
          />
        </div>
      </m.div>
    </main>
  );
}
