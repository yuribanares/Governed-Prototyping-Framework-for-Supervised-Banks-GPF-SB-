import { routes, type RoutePath } from "@/lib/router";

/** The four steps of the Framework User flow, in order. */
export const userSteps: { n: number; label: string; route: RoutePath }[] = [
  { n: 1, label: "Describe", route: routes.userDescribe },
  { n: 2, label: "Risk", route: routes.userRisk },
  { n: 3, label: "Main question", route: routes.userQuestion },
  { n: 4, label: "Your prototype", route: routes.userPrototype },
];
