# Changelog

All notable changes are recorded here. Versions follow [Semantic Versioning](https://semver.org/).

## Version lock rule

Version 0.x releases are drafts for expert review and may change. **Version 1.0.0 will be locked after expert acceptance** of the framework. After the lock, the framework content (risk criteria and cut-offs, tier rule, advice table and control points) changes only through the process in [GOVERNANCE.md](GOVERNANCE.md), and any change to it needs a new major or minor version as described there.

## [0.3.0] - 2026-12-22 (draft pre-release)

Status: Pre-release v0.3: under expert review. Not bank policy. Version 1.0 will be locked after expert acceptance.

### Added

- The framework content of version 0.3: three design principles, five risk criteria with three levels, the tier rule (the highest level on any criterion), five prototype types (M1 to M5) with the data each may use, the advice table (main question by risk level), and control points CP0 to CP6 with the BSP area each supports.
- Single-page user application that runs offline from the file system: live risk tier, advice, prototype choice (CP0), checklists for CP1 to CP6, and record export as JSON, Markdown or a print view. A forked configuration can be loaded and is validated in the app.
- Developer template `config/framework.json` with JSON Schema, a validator that regenerates the app configuration, and generic default gate names that a bank can rename.
- Blank Initiative Log spreadsheet template, with a follow-up period setting (default 12 months) and agreement targets set by the bank.
- Automated tests, a sensitive-content scanner, and a continuous integration workflow for pull requests.
