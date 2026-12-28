import { Compass, SlidersHorizontal } from "lucide-react";
import { app } from "@/content/app";
import { href, routes } from "@/lib/router";
import { LiveDemo } from "./LiveDemo";
import { TaskCard } from "./TaskCard";

/** Start view: the question the framework answers, a demo to try, and the two modes. */
export function StartScreen() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-4 pb-2 pt-4 sm:px-8 lg:pt-1">
      <div className="grid items-center gap-x-12 gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,600px)]">
        <div>
          <h1 tabIndex={-1} data-autofocus className="max-w-[14ch] text-hero text-ink outline-none max-sm:text-[36px] max-sm:leading-[42px]">
            {app.greeting}
          </h1>
          <p className="mt-5 max-w-[44ch] text-body-lg text-ink-muted">{app.subline}</p>
        </div>
        <LiveDemo />
      </div>

      <h2 className="sr-only">Choose how you will use GPF-SB</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <TaskCard
          to={href(routes.userDescribe)}
          icon={Compass}
          title="Framework User"
          description="Use the framework as it is and find which prototype fits"
        />
        <TaskCard
          to={href(routes.developer)}
          icon={SlidersHorizontal}
          title="Developer User"
          description="Set your institution's own risk levels, main questions and advice"
          tone="grey"
        />
      </div>
    </main>
  );
}
