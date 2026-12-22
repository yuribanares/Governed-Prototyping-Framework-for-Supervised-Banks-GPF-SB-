// SPDX-License-Identifier: Apache-2.0
// Advice look-up: the advice table cell for one main question at one level.

import type { Framework, PrototypeType } from "./types";

export interface Advice {
  advised: PrototypeType;
  alternative: PrototypeType | null;
  dataRule: string;
}

export function getAdvice(cfg: Framework, questionId: string, level: number): Advice | null {
  const cell = cfg.advice[questionId]?.[String(level)];
  if (!cell) return null;
  const advised = cfg.prototypeTypes.find((t) => t.id === cell.advised);
  if (!advised) return null;
  const alternative = cell.alternative ? (cfg.prototypeTypes.find((t) => t.id === cell.alternative) ?? null) : null;
  return { advised, alternative, dataRule: cell.dataRule };
}

/** The control points as read-only next steps: gate, check and BSP area. */
export function nextSteps(cfg: Framework) {
  return cfg.controlPoints.map((cp) => ({
    id: cp.id,
    gate: cfg.gates.find((g) => g.id === cp.gate)?.label ?? cp.gate,
    check: cp.check,
    bspArea: cp.bsp.area,
    bspReferences: cp.bsp.references.slice(),
  }));
}
