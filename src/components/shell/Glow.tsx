import * as m from "motion/react-m";

/**
 * Soft mint glow behind the centred task: radial, wider than tall, fading into
 * the canvas. Only its opacity changes (stronger at higher tiers).
 */
export function Glow({ level }: { level: number }) {
  const opacity = [0.7, 0.78, 0.9, 1][Math.max(0, Math.min(3, level))];
  return (
    <m.div
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] overflow-hidden"
      initial={false}
      animate={{ opacity }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="absolute left-1/2 top-[40px] h-[620px] w-[min(1200px,140%)] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_46%_at_50%_42%,var(--color-glow)_0%,var(--color-glow-fade)_52%,transparent_100%)]" />
    </m.div>
  );
}
