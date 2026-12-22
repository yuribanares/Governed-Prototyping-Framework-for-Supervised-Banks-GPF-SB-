# Changelog

All notable changes are recorded here. Versions follow [Semantic Versioning](https://semver.org/).

## Version lock rule

Version 0.x releases are drafts for expert review and may change. **Version 1.0.0 will be locked after expert acceptance** of the framework. After the lock, the framework content (risk criteria and cut-offs, tier rule, advice table and control points) changes only through the process in [GOVERNANCE.md](GOVERNANCE.md), and any change to it needs a new major or minor version as described there.

## [0.4.0] - 2026-12-23 (draft pre-release)

Status: App v0.4.0 (draft). Framework content v0.3.0. Under expert review. Not bank policy. The framework content is unchanged from version 0.3.0.

### Changed

- New interface, rebuilt with React, TypeScript and Tailwind CSS: a calm product shell with a left rail, one task per screen, and motion that respects the system's reduced-motion setting.
- Framework User is a four-step wizard (Describe, Risk, Main question, Your prototype) with a live risk tier panel and a result screen showing the advised type, any allowed alternative, the data rule, what the tier requires, and a read-only list of next steps at each approval step (CP0 to CP6). The CP1 to CP6 checklists and the prototype-choice form of version 0.3 are no longer in the app; the Initiative Log template remains for step records.
- Records hold only what the user entered, the advice, the date, and the versions of the app and of the framework content. The app, the records and the README use one version line: "App v0.4.0 (draft). Framework content v0.3.0. Under expert review. Not bank policy." Export as Markdown or JSON, or print or save as PDF.
- The framework logic moved to `src/engine/` (TypeScript), shared by the app, the tests and the command-line validator.
- Tests moved to vitest. All 49 version 0.3 test cases are kept as equivalent behaviour tests, with new tests for the Developer User edits, the issues list and the record builders, and Playwright browser tests in `e2e/`.

### Added

- Developer User mode: edit risk criteria, main questions, the advice table and tier requirements in the browser, with live checks, a preview as Framework User, import and download of `framework.json`, and a reset to the defaults. Prototype types and gates stay JSON-only.
- About and How to use pages.
- Two builds: a GitHub Pages site, and `gpf-sb-offline.html`, a single file that opens by double-click.
- Workflows: CI on pull requests and pushes to main, GitHub Pages deployment, attaching the offline file to releases, and Dependabot.
- An optional `help` text for each criterion level in `config/framework.json`.

### Removed

- The version 0.3 `app/` folder, its generated `framework.config.js`, and `tests/advice.test.mjs` (replaced by `tests/`).

## [0.3.0] - 2026-12-22 (draft pre-release)

Status: Pre-release v0.3: under expert review. Not bank policy. Version 1.0 will be locked after expert acceptance.

### Added

- The framework content of version 0.3: three design principles, five risk criteria with three levels, the tier rule (the highest level on any criterion), five prototype types (M1 to M5) with the data each may use, the advice table (main question by risk level), and control points CP0 to CP6 with the BSP area each supports.
- Single-page user application that runs offline from the file system: live risk tier, advice, prototype choice (CP0), checklists for CP1 to CP6, and record export as JSON, Markdown or a print view. A forked configuration can be loaded and is validated in the app.
- Developer template `config/framework.json` with JSON Schema, a validator that regenerates the app configuration, and generic default gate names that a bank can rename.
- Blank Initiative Log spreadsheet template, with a follow-up period setting (default 12 months) and agreement targets set by the bank.
- Automated tests, a sensitive-content scanner, and a continuous integration workflow for pull requests.
