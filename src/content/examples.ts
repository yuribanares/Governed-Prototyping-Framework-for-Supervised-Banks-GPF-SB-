// SPDX-License-Identifier: Apache-2.0
import type { Answers } from "@/engine";

/**
 * Made-up ideas for the live demo on the home page. They hold answers only:
 * the tier and the advice always come from the framework itself.
 */
export interface Example {
  id: string;
  title: string;
  description: string;
  answers: Answers;
  mainQuestion: string;
}

export const examples: Example[] = [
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
