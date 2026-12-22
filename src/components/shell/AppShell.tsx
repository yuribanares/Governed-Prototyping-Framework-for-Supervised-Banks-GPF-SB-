import { useCallback, useId, useState, type ReactNode } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import * as m from "motion/react-m";
import { Wordmark } from "@/components/brand/Wordmark";
import { Sheet } from "@/components/ui/sheet";
import { app } from "@/content/app";
import { versionLabel } from "@/engine";
import { navigate, routes } from "@/lib/router";
import { useFramework } from "@/state/framework-context";
import { easeOutSoft } from "@/lib/motion";
import type { RoutePath } from "@/lib/router";
import { Glow } from "./Glow";
import { GlowProvider } from "./glow-context";
import { RailContent } from "./RailContent";
import { locationLabel } from "./nav";

const RAIL_OPEN = 288;
const RAIL_SHUT = 76;

function DraftChip({ className = "" }: { className?: string }) {
  const { config } = useFramework();
  return (
    <p className={`inline-flex min-h-8 items-center gap-2 rounded-full bg-chip px-3.5 py-1 text-label text-ink-muted max-lg:rounded-[18px] ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-tier-1" />
      {versionLabel(app.version, config)}
    </p>
  );
}

const iconBtn =
  "grid size-10 place-items-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-chip hover:text-ink";

/**
 * Product shell: a white rail (collapsible on wide screens, a sheet on small
 * ones), a warm canvas with the glow, and the active view centred in it.
 */
export function AppShell({ path, children }: { path: RoutePath; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [glow, setGlow] = useState(0);
  const fw = useFramework();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const sheetTitle = useId();

  return (
    <div className="flex min-h-dvh">
      {/* Wide screens: the rail */}
      <m.aside
        id="rail"
        aria-label="Main navigation"
        className="no-print sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden bg-surface shadow-1 lg:flex"
        initial={false}
        animate={{ width: collapsed ? RAIL_SHUT : RAIL_OPEN }}
        transition={{ duration: 0.24, ease: easeOutSoft }}
      >
        <div className="flex h-16 shrink-0 items-center gap-1 px-3">
          <button
            type="button"
            className={`${iconBtn} ml-1.5`}
            aria-controls="rail"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>
          <m.div
            initial={false}
            animate={{ opacity: collapsed ? 0 : 1 }}
            transition={{ duration: collapsed ? 0.12 : 0.2, delay: collapsed ? 0 : 0.08 }}
            className={collapsed ? "pointer-events-none" : ""}
            aria-hidden={collapsed}
          >
            <Wordmark className="px-2" />
          </m.div>
        </div>
        <div className="mt-2 min-h-0 flex-1">
          <RailContent path={path} collapsed={collapsed} />
        </div>
      </m.aside>

      <div className="relative isolate flex min-w-0 flex-1 flex-col">
        <Glow level={glow} />

        {/* Top bar */}
        <header className="no-print relative z-20 flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-2 pt-3 sm:px-6 lg:h-16 lg:flex-nowrap lg:px-10 lg:py-0">
          <button
            type="button"
            className={`${iconBtn} -ml-1 lg:hidden`}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <Sheet open={menuOpen} onClose={closeMenu} labelledBy={sheetTitle} className="flex flex-col">
            <div className="flex h-16 shrink-0 items-center justify-between px-4">
              <h2 id={sheetTitle} className="sr-only">
                Menu
              </h2>
              <Wordmark className="px-1" />
              <button type="button" className={iconBtn} aria-label="Close menu" onClick={closeMenu}>
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-2 min-h-0 flex-1">
              <RailContent path={path} onNavigate={closeMenu} />
            </div>
          </Sheet>
          <Wordmark className="lg:hidden" />
          <p className="ml-auto text-label text-link lg:ml-0">{locationLabel(path)}</p>
          {fw.preview && (
            <p className="inline-flex items-center gap-2 rounded-full bg-selected py-1 pl-3.5 pr-1 text-label text-link max-lg:order-last max-lg:basis-full max-lg:justify-between lg:ml-auto">
              Previewing your edited framework
              <button
                type="button"
                className="h-7 rounded-full bg-surface px-3 text-label-strong text-ink hover:bg-chip"
                onClick={() => {
                  fw.endPreview();
                  navigate(routes.developer);
                }}
              >
                Back to Developer User
              </button>
            </p>
          )}
          <DraftChip className={`max-lg:order-last max-lg:basis-full max-lg:justify-center ${fw.preview ? "" : "lg:ml-auto"}`} />
        </header>

        <GlowProvider onChange={setGlow}>
          <div className="relative flex flex-1 flex-col">{children}</div>
        </GlowProvider>

        <footer className="no-print px-6 pb-6 pt-10 text-center text-label text-ink-quiet lg:px-10">{app.footer}</footer>
      </div>
    </div>
  );
}
