# Governance

## Who maintains it

GPF-SB is maintained as a supporting tool by the **product groups and governance units of an adopting bank**, within that bank's own fork. In this original repository, the author maintains the reference version until version 1.0 is locked.

- **Product groups** use the app on their initiatives and propose changes that make the framework clearer or easier to apply.
- **Governance units** (for example risk, compliance, information security and architecture functions) review any change to risk levels, advice or control points before it is adopted, and confirm it still fits the bank's own policies and its regulators' expectations.

## Version lock

- Versions 0.x are drafts under expert review.
- **Version 1.0.0 is locked after expert acceptance.** From then on, the framework content in `config/framework.json` (criteria and cut-offs, tier rule, advice table and control points) is the reference version.
- A locked version is never edited in place. Any change is released as a new version.

## How changes are proposed

1. Open an issue that describes the change, why it is needed, and which part of the framework it affects. Do not include bank data or names.
2. For a change to framework content, state the reasoning and any source (with a link) that supports it.
3. Submit a pull request that updates `config/framework.json`, updates the tests and docs, and adds a CHANGELOG entry. The Developer User screen can produce the new `framework.json`.
4. All checks must pass (typecheck, tests, validate-config, the sensitive-content scan, both builds and the dependency audit; see `.github/workflows/ci.yml`).
5. A maintainer reviews and merges. In a bank's fork, the governance units approve changes to framework content before merge.

## Versioning

Semantic versioning (MAJOR.MINOR.PATCH):

- **MAJOR**: a change that alters the advice or control points for an initiative already assessed (for example a new cut-off, or a changed advice cell).
- **MINOR**: an addition that does not change earlier results (for example a new optional record field or a new app feature).
- **PATCH**: fixes to wording, layout, accessibility or code with no change to results.
