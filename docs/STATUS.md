# Status

> **App v0.5.0 (draft). Framework content v0.3.1. Under expert review. Not bank policy.** Version 1.0 will be locked after expert acceptance.

| Item | Status |
|---|---|
| Program version | 0.5.0, draft pre-release, released 2026-12-28 |
| Framework content | Version 0.3.1 (Tier 3 wording clarified; no change to any result), under formative evaluation by experts |
| Version lock | Version 1.0.0 will be locked after expert acceptance (see [GOVERNANCE.md](../GOVERNANCE.md)) |
| Bank policy | No. It is a proposal under evaluation, not the policy of any bank |
| Data | None. The repository holds no bank data, and the app stores and sends nothing |

## What is under review

- The cut-off for each risk criterion (what counts as level 1, 2 or 3).
- Whether the advice table recommends prototype types that fit each main question and can be built.
- Whether the control points cover what BSP information technology risk rules expect, fit the existing approval steps without duplicate checks, and stop a low-code prototype from slipping into live use without proper review.
- Whether the step record can be kept without much extra effort.

Results of the review may change any of these before version 1.0.

## Known limits of this version

- The BSP mapping shows alignment with BSP expectations; it is not proof of compliance, and it is not legal advice.
- The default gate names are generic. A bank must map them to its own approval steps.
- The app is in English only.
- The Developer User screen edits frameworks with three levels; other level counts, prototype types and gates are edited in `config/framework.json`.
- The spreadsheet template needs a spreadsheet program that supports its formulas (for example a recent Excel or LibreOffice).
