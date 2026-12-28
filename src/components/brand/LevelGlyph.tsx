import { cn } from "@/lib/utils";

const RISE = [0.42, 0.71, 1];

/**
 * Three rising bars: the GPF-SB mark for levels and tiers 1 to 3. Bars up to
 * `level` are "on", so the count carries the meaning (not colour alone).
 * Decorative: callers supply the text.
 */
export function LevelGlyph({
  level,
  className,
  barClassName,
  onColors = ["bg-tier-1", "bg-tier-2", "bg-tier-3"],
  offClassName = "bg-off",
}: {
  level: number;
  className?: string;
  barClassName?: string;
  onColors?: [string, string, string];
  offClassName?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("inline-flex h-3.5 items-end gap-[3px]", className)}>
      {RISE.map((h, i) => {
        const on = i < level;
        const cls = cn("w-[4px] rounded-full transition-colors duration-200", on ? onColors[i] : offClassName, barClassName);
        return <span key={i} className={cls} style={{ height: `${h * 100}%` }} />;
      })}
    </span>
  );
}
