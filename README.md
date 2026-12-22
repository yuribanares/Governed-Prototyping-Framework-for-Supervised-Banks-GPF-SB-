# GPF-SB: Governed Prototyping Framework for Supervised Banks

> **Pre-release v0.3: under expert review. Not bank policy. Version 1.0 will be locked after expert acceptance.**

GPF-SB helps a bank choose the right kind of prototype for a new initiative, see what the initiative's risk tier requires, and record the check that applies at each approval step from the prototype request to go-live. It was developed through doctoral research at Batangas State University on prototyping governance in a supervised bank.

The program has two parts:

1. **A user application** (`app/`) that guides staff through the risk tier, the prototype choice and the control points, and produces a record of what was decided.
2. **A developer template** (`config/framework.json`) in which a bank sets its own gates, risk levels, main questions, advice and control points.

It also includes a blank **Initiative Log** spreadsheet template (`templates/`) for keeping the step records in one place.

## Quick start

1. Download the repository (on GitHub: **Code**, then **Download ZIP**) and unzip it.
2. Open `app/index.html` in a modern browser (a recent Chrome, Edge, Firefox or Safari). No installation, server or internet connection is needed.
3. Work through the seven steps: describe the initiative, answer the five risk questions, choose the main question, read the advice, record the prototype choice (control point CP0), fill the checklists for CP1 to CP6, and save the record as JSON or Markdown, or print it.

Do not enter confidential details. Use short, generic titles, with no customer, product, partner, system or people names.

## What it does not do

- **It stores and sends nothing.** There is no server, login, cookie, browser storage, analytics or network call; a Content Security Policy in the page blocks remote requests. A record exists only as a file you download or print. Closing the page discards everything.
- **It is not bank policy.** It is a framework under expert review. Each adopting bank must make its own review, approval and regulatory assessment.
- **It is provided "as is"**, without warranties or conditions of any kind, as stated in sections 7 and 8 of the Apache License 2.0. Each adopting bank is responsible for its own review.
- **It is not proof of compliance.** The control points are mapped to areas of Bangko Sentral ng Pilipinas (BSP) regulation to show alignment with BSP expectations only.
- **A record also includes the date and time it was made and the name of the configuration file in use.** Nothing else is added to what you type and the framework text.
- **It holds no bank data.** The repository contains the framework, the app, the configuration template and a blank log template, and nothing else.

## What is inside

| Path | What it is |
|---|---|
| `app/` | The user application (`index.html`, `app.js`, `engine.js`, `styles.css`, and the generated `framework.config.js`). |
| `config/framework.json` | The developer template and single source of truth for the framework. |
| `config/framework.schema.json` | A JSON Schema describing the configuration. |
| `tools/validate-config.mjs` | Validates the configuration and regenerates `app/framework.config.js`. |
| `tools/scan-sensitive.mjs` | Checks the repository for emails, phone numbers, long numbers, secrets and private terms before publishing. |
| `tests/` | Automated tests (`node --test`). |
| `templates/Initiative_Log_template.xlsx` | A blank Initiative Log with formulas, drop-down lists and an agreement check. |
| `docs/` | [The framework](docs/FRAMEWORK.md), [how to fork](docs/HOW_TO_FORK.md) and [status](docs/STATUS.md). |

## How to fork and adapt

A bank can make its own copy (a fork) and set its own gate names, risk levels, main questions, advice and control points by editing `config/framework.json`, then running:

```
node tools/validate-config.mjs
node --test
node tools/scan-sensitive.mjs
```

Node.js 20 or later is needed for these tools only; the app itself needs just a browser. A forked `framework.json` can also be tried in the app without any tools, with **Load another config**. See [docs/HOW_TO_FORK.md](docs/HOW_TO_FORK.md).

## Adoption cost

There is no license fee. For a bank that forks the program onto its own servers or cloud:

**Adoption cost = Setup + (Hosting + Maintenance) x Months**

- **Setup** is the one-time staff time to install, configure and security-test the program, including setting the bank's own risk levels and main questions.
- **Hosting** is the monthly server or cloud cost (it can be zero if staff open the app from their own computers).
- **Maintenance** is the monthly staff time for updates and support.
- Staff time is valued at the bank's own rates. The cost of building each prototype stays within that initiative's own budget.

## How to cite

Please cite the software as below. The machine-readable details, including the related dissertation proposal, are in [CITATION.cff](CITATION.cff) (on GitHub, use **Cite this repository**).

- Bañares, U. A. C. (2026). *GPF-SB: Governed Prototyping Framework for Supervised Banks* (Version 0.3.0) [Computer software]. https://github.com/yuribanares/Governed-Prototyping-Framework-for-Supervised-Banks-GPF-SB-

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). You may use, adapt and redistribute the program without a fee, provided the license and notices are kept and changes are stated.

## Acknowledgement

This program was developed through doctoral research at Batangas State University on prototyping governance in a supervised bank. It releases the framework as an open, forkable program so that other banks can review, adapt and evaluate it. See also [GOVERNANCE.md](GOVERNANCE.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CHANGELOG.md](CHANGELOG.md).
