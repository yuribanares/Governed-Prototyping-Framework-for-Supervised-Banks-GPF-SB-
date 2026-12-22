// SPDX-License-Identifier: Apache-2.0
import { useReducedMotion, type Transition, type Variants } from "motion/react";

/** Shared motion language (see the design notes in docs/DESIGN.md). */
export const easeOutSoft = [0.22, 1, 0.36, 1] as const;

export const stepTransition: Transition = { duration: 0.3, ease: easeOutSoft };

/**
 * Step change: the old screen fades out with a 10px slide (180ms), then the
 * new one fades in from the direction of travel (300ms). Used with
 * AnimatePresence mode="wait", so dense screens never overlap.
 * dir is 1 (forward), -1 (back) or 0 (reduced motion: fade only).
 */
export const stepVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 10 }),
  center: { opacity: 1, x: 0, transition: stepTransition },
  exit: (dir: number) => ({ opacity: 0, x: dir * -10, transition: { duration: 0.18, ease: easeOutSoft } }),
};

/** Staggered entrance: children fade and rise, 70ms apart. */
export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

/** Critically damped spring: settles without overshoot wobble. */
export const springNoBounce: Transition = { type: "spring", bounce: 0, duration: 0.34 };

/**
 * A child of a staggered entrance. With reduced motion there is no movement
 * at all, only the fade, so no transform is ever applied.
 */
export function useRise(distance = 8, duration = 0.42): Variants {
  const reduce = useReducedMotion();
  return {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: distance },
    show: reduce ? { opacity: 1, transition: { duration: 0.2 } } : { opacity: 1, y: 0, transition: { duration, ease: easeOutSoft } },
  };
}
