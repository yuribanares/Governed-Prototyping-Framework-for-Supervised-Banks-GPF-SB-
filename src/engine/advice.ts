// SPDX-License-Identifier: Apache-2.0
// Advice look-up: the advice table cell for one main question at one level.

import type { ControlPoint, Framework, PrototypeType } from "./types";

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

/** Whether a step applies, given what the user said the initiative is. */
export type Applies = "yes" | "no, projects only" | "only if it is a project";

/** A gate marked "(projects only)" in its label does not apply to a program. */
function gateApplies(label: string, kind: string): Applies {
  if (!/projects only/i.test(label) || kind === "Project") return "yes";
  return kind === "Program" ? "no, projects only" : "only if it is a project";
}

/** The control points as read-only next steps: gate, check and BSP area. */
export function nextSteps(cfg: Framework, kind = "") {
  return cfg.controlPoints.map((cp) => {
    const gate = cfg.gates.find((g) => g.id === cp.gate)?.label ?? cp.gate;
    return {
      id: cp.id,
      gate,
      applies: gateApplies(gate, kind),
      check: cp.check,
      bspArea: cp.bsp.area,
      bspReferences: cp.bsp.references.slice(),
    };
  });
}

export interface PathStop {
  id: string;
  label: string;
  applies: Applies;
  /** The checks at this gate. Some gates have none. */
  checks: ControlPoint[];
}

/** Every approval step in order, from the request to going live. */
export function approvalPath(cfg: Framework, kind = ""): PathStop[] {
  return cfg.gates.map((g) => ({
    id: g.id,
    label: g.label,
    applies: gateApplies(g.label, kind),
    checks: cfg.controlPoints.filter((cp) => cp.gate === g.id),
  }));
}
