import type { LucideIcon } from "lucide-react";
import { BookOpen, CodeXml, Compass, House, Info, Scale, SlidersHorizontal, Table2 } from "lucide-react";
import { app } from "@/content/app";
import { href, routes, type RoutePath } from "@/lib/router";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  /** Internal items are active when the current route matches. */
  match?: (path: RoutePath) => boolean;
  external?: boolean;
}

export const modeNav: NavItem[] = [
  { label: "Home", icon: House, href: href(routes.start), match: (p) => p === routes.start },
  { label: "Framework User", icon: Compass, href: href(routes.userDescribe), match: (p) => p.startsWith("/use/") },
  { label: "Developer User", icon: SlidersHorizontal, href: href(routes.developer), match: (p) => p === routes.developer },
];

export const infoNav: NavItem[] = [
  { label: "Advice table", icon: Table2, href: href(routes.advice), match: (p) => p === routes.advice },
  { label: "About", icon: Info, href: href(routes.about), match: (p) => p === routes.about },
  { label: "How to use", icon: BookOpen, href: href(routes.howTo), match: (p) => p === routes.howTo },
  { label: "GitHub", icon: CodeXml, href: app.repoUrl, external: true },
  { label: "Licence", icon: Scale, href: app.licenseUrl, external: true },
];

export function locationLabel(path: RoutePath): string {
  const all = [...modeNav, ...infoNav];
  return all.find((i) => i.match?.(path))?.label ?? "Home";
}
