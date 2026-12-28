// SPDX-License-Identifier: Apache-2.0
import type { Answers } from "@/engine";

/**
 * Made-up ideas. They hold answers only: the tier and the advice always come
 * from the framework itself. The answers use the ids in config/framework.json.
 */
export interface Example {
  id: string;
  title: string;
  description: string;
  answers: Answers;
  mainQuestion: string;
}

/** The three in the live demo on the home page. */
export const demoExamples: Example[] = [
  {
    id: "leave",
    title: "Staff leave form",
    description: "Made-up example. Staff ask for leave online and their manager approves it.",
    answers: { audience: 1, customerData: 1, money: 1, sharing: 1, systems: 1 },
    mainQuestion: "workflow",
  },
  {
    id: "calculator",
    title: "Loan calculator screen",
    description: "Made-up example. Customers type an amount and see an estimated monthly payment.",
    answers: { audience: 2, customerData: 1, money: 1, sharing: 1, systems: 1 },
    mainQuestion: "usability",
  },
  {
    id: "bills",
    title: "Bills payment feature",
    description: "Made-up example. Customers pay a bill from their account, and the biller is told.",
    answers: { audience: 3, customerData: 2, money: 3, sharing: 3, systems: 2 },
    mainQuestion: "integration",
  },
];

/** All six, for the Developer User preview of what an edit changes. */
export const examples: Example[] = [
  ...demoExamples,
  {
    id: "rates",
    title: "Live exchange rates",
    description: "Made-up example. Customers see today's exchange rates, sent by an outside service.",
    answers: { audience: 2, customerData: 1, money: 1, sharing: 2, systems: 2 },
    mainQuestion: "integration",
  },
  {
    id: "savings",
    title: "Automatic savings goal",
    description: "Made-up example. Money moves to savings each month until the customer reaches a goal.",
    answers: { audience: 3, customerData: 2, money: 3, sharing: 1, systems: 2 },
    mainQuestion: "value",
  },
  {
    id: "interest",
    title: "New interest calculation",
    description: "Made-up example. Staff check whether the core system can apply a new way to work out interest.",
    answers: { audience: 1, customerData: 2, money: 1, sharing: 1, systems: 2 },
    mainQuestion: "feasibility",
  },
];
