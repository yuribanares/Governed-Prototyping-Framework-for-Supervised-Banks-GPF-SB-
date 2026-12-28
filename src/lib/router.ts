import { useEffect, useState } from "react";

/**
 * Minimal hash router. Hash URLs need no server rewrites, so the build works
 * on GitHub Pages and when opened from disk (file://).
 */
export const routes = {
  start: "/",
  userDescribe: "/use/describe",
  userRisk: "/use/risk",
  userQuestion: "/use/question",
  userPrototype: "/use/prototype",
  userWhatIf: "/use/what-if",
  advice: "/advice-table",
  developer: "/develop",
  about: "/about",
  howTo: "/how-to-use",
} as const;

export type RoutePath = (typeof routes)[keyof typeof routes];

const known = new Set<string>(Object.values(routes));

/** Reading order of the screens, used to pick the slide direction of a transition. */
const order: RoutePath[] = [
  routes.start,
  routes.userDescribe,
  routes.userRisk,
  routes.userQuestion,
  routes.userPrototype,
  routes.userWhatIf,
  routes.advice,
  routes.developer,
  routes.about,
  routes.howTo,
];

export function routeIndex(path: RoutePath): number {
  return order.indexOf(path);
}

export function isUserFlow(path: RoutePath): boolean {
  return path.startsWith("/use/");
}

function read(): RoutePath {
  const path = window.location.hash.replace(/^#/, "") || "/";
  return (known.has(path) ? path : routes.start) as RoutePath;
}

export function href(path: RoutePath): string {
  return `#${path}`;
}

export function navigate(path: RoutePath): void {
  window.location.hash = path;
}

export function useHashRoute(): RoutePath {
  const [path, setPath] = useState<RoutePath>(read);
  useEffect(() => {
    const onChange = () => setPath(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}
