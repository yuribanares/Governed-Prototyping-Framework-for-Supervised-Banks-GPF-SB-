// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
// The three v0.3 tests of the sensitive-content scanner, ported unchanged.

import { describe, expect, test } from "vitest";
import { BUILTIN_CHECKS, decodeTermsFile, scanText, termChecks } from "../tools/scan-sensitive.mjs";

describe("scanner", () => {
  test("built-in checks find emails, phone numbers and long numbers", () => {
    // Built at run time so this file itself never contains a match.
    const email = "someone" + "@" + "example" + ".org";
    const phone = "+63 " + "917 123 4567";
    const longNo = "1234" + "567890";
    const found = scanText(["a " + email, "b " + phone, "c " + longNo].join("\n"), BUILTIN_CHECKS).map((f) => f.check);
    expect(found).toContain("email address");
    expect(found).toContain("phone number");
    expect(found).toContain("number of 10 or more digits");
  });

  test("private terms match whole words; abbreviations match exact case; dates and versions pass", () => {
    const checks = termChecks(["# comment", "Sample Lender", "SLX"]);
    expect(checks.length).toBe(2);
    expect(scanText("Built for SAMPLE lender by the SLX team.", checks).length).toBe(2);
    expect(scanText('SLXA, xSLX and <script slx="a.js"> are not matches.', checks).length).toBe(0);
    expect(scanText("Version 0.3.0, released 2026-12-22, see doi 10.1145/1375761.1375762.", BUILTIN_CHECKS).length).toBe(0);
  });

  test("terms files in UTF-8 with BOM and UTF-16 (LE and BE) decode the same", () => {
    const text = "Sample Lender\r\nSLX\r\n";
    const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]);
    const be = Buffer.from(le);
    be.swap16();
    const bom8 = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text, "utf8")]);
    for (const buf of [le, be, bom8, Buffer.from(text, "utf8")]) {
      const terms = termChecks(decodeTermsFile(buf).split(/\r?\n/)).map((t) => t.term);
      expect(terms).toEqual(["Sample Lender", "SLX"]);
    }
  });
});
