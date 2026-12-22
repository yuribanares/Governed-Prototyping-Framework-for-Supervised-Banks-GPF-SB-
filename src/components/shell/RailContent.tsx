import { ArrowUpRight, Compass, SlidersHorizontal } from "lucide-react";
import * as m from "motion/react-m";
import { buttonVariants } from "@/components/ui/button";
import { href, routes, type RoutePath } from "@/lib/router";
import { cn } from "@/lib/utils";
import { infoNav, modeNav, type NavItem } from "./nav";

function RailLink({
  item,
  path,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  path: RoutePath;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const active = item.match?.(path) ?? false;
  const Icon = item.icon;
  return (
    <a
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "group flex h-11 items-center gap-3 overflow-hidden rounded-full px-[17px] text-body transition-colors duration-150",
        active ? "bg-chip font-[540] text-ink" : "text-ink-muted hover:bg-chip/70 hover:text-ink",
      )}
    >
      <Icon className={cn("size-[18px] shrink-0", active && "text-link")} aria-hidden="true" />
      <m.span
        className="flex min-w-0 flex-1 items-center gap-1.5 whitespace-nowrap"
        initial={false}
        animate={{ opacity: collapsed ? 0 : 1 }}
        transition={{ duration: collapsed ? 0.12 : 0.2, delay: collapsed ? 0 : 0.08 }}
      >
        {item.label}
        {item.external && (
          <>
            <ArrowUpRight className="size-3.5 text-ink-quiet" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </m.span>
    </a>
  );
}

/** Rail body, shared by the desktop rail and the mobile sheet. */
export function RailContent({
  path,
  collapsed = false,
  onNavigate,
}: {
  path: RoutePath;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pill = (primary: boolean) =>
    cn(
      buttonVariants({ variant: primary ? "primary" : "chip" }),
      "w-full overflow-hidden",
      "justify-start px-[17px]",
    );
  const fade = {
    initial: false as const,
    animate: { opacity: collapsed ? 0 : 1 },
    transition: { duration: collapsed ? 0.12 : 0.2, delay: collapsed ? 0 : 0.08 },
  };
  return (
    <div className="flex h-full flex-col px-3 pb-4">
      <nav aria-label="Modes" className="space-y-1">
        {modeNav.map((i) => (
          <RailLink key={i.label} item={i} path={path} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>
      <nav aria-label="Information" className="mt-6 space-y-1">
        {infoNav.map((i) => (
          <RailLink key={i.label} item={i} path={path} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="mt-auto space-y-2 pt-6">
        <a href={href(routes.userDescribe)} onClick={onNavigate} className={pill(true)} title={collapsed ? "Find my prototype" : undefined}>
          <Compass aria-hidden="true" />
          <m.span className="whitespace-nowrap" {...fade}>
            Find my prototype
          </m.span>
        </a>
        <a href={href(routes.developer)} onClick={onNavigate} className={pill(false)} title={collapsed ? "Adapt the framework" : undefined}>
          <SlidersHorizontal aria-hidden="true" />
          <m.span className="whitespace-nowrap" {...fade}>
            Adapt the framework
          </m.span>
        </a>
      </div>
    </div>
  );
}
