// SPDX-License-Identifier: Apache-2.0
// Types for config/framework.json. Levels are plain numbers: the engine works
// for any number of levels; the Developer User screen keeps it at three.

export type FieldType = "text" | "textarea" | "date" | "select" | "yesno" | "prototypeType";

export interface Metadata {
  name: string;
  shortName: string;
  version: string;
  status: string;
  releaseDate?: string;
  license?: string;
}

export interface Principle {
  id: string;
  title: string;
  text: string;
  basis?: string;
}

export interface Gate {
  id: string;
  label: string;
}

export interface Level {
  value: number;
  label: string;
}

export interface CriterionLevel {
  level: number;
  label: string;
  help?: string;
}

export interface Criterion {
  id: string;
  label: string;
  help: string;
  levels: CriterionLevel[];
}

export interface TierRule {
  method: "max";
  text: string;
  judgeAs: string;
}

export interface Tier {
  level: number;
  name: string;
  when: string;
  requires: string;
}

export interface MainQuestion {
  id: string;
  label: string;
  asks: string;
  example?: string;
}

export interface PrototypeType {
  id: string;
  name: string;
  shortName: string;
  whatItIs: string;
  example?: string;
  bestFor?: string;
  bestForText: string;
  dataRule: string;
}

export interface AdviceCell {
  advised: string;
  alternative: string | null;
  dataRule: string;
}

export type AdviceTable = Record<string, Record<string, AdviceCell>>;

export interface Field {
  id: string;
  label: string;
  type: FieldType;
  options?: string[];
}

export interface ControlPoint {
  id: string;
  gate: string;
  recordedIn: "choice" | "checklist";
  check: string;
  bsp: { area: string; references: string[]; why: string };
  fields: Field[];
}

export interface Framework {
  $schema?: string;
  metadata: Metadata;
  principles?: Principle[];
  gates: Gate[];
  levels: Level[];
  criteria: Criterion[];
  tierRule: TierRule;
  tiers: Tier[];
  mainQuestions: MainQuestion[];
  prototypeTypes: PrototypeType[];
  advice: AdviceTable;
  adviceNotes?: string[];
  controlPoints: ControlPoint[];
  stepRecordFields: Field[];
  bspNote?: string;
  disclaimers: string[];
}

/** Risk answers: criterion id to the level chosen. */
export type Answers = Record<string, number | undefined>;
