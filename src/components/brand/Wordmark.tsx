import { cn } from "@/lib/utils";
import { href, routes } from "@/lib/router";
import { LevelGlyph } from "./LevelGlyph";

export function Wordmark({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <a
      href={href(routes.start)}
      className={cn("inline-flex h-10 items-center gap-2.5 rounded-full text-[17px] font-[560] text-ink", className)}
    >
      <LevelGlyph level={3} className="h-[18px] gap-[3px]" barClassName="w-[5px]" />
      {showName && <span>GPF-SB</span>}
      <span className="sr-only">{showName ? ", " : "GPF-SB, "}home</span>
    </a>
  );
}
