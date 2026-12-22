// SPDX-License-Identifier: Apache-2.0
// Types for tools/scan-sensitive.mjs (used by the tests).
export interface Check {
  name: string;
  re: RegExp;
  term?: string;
}
export interface Finding {
  check: string;
  line: number;
  match: string;
}
export declare const BUILTIN_CHECKS: Check[];
export declare function termChecks(terms: string[]): (Check & { term: string })[];
export declare function scanText(text: string, checks: Check[]): Finding[];
export declare function decodeTermsFile(buf: Buffer): string;
export declare function zipTexts(buf: Buffer): { name: string; text: string }[];
export declare function misnamedTermsFiles(dir: string, root: string, acc: string[]): string[];
