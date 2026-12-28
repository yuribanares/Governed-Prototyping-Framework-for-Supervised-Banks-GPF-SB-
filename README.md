# GPF-SB: Governed Prototyping Framework for Supervised Banks

**Open the live site: https://yuribanares.github.io/Governed-Prototyping-Framework-for-Supervised-Banks-GPF-SB-/**

> **App v0.5.0 (draft). Framework content v0.3.1. Under expert review. Not bank policy.** Version 1.0 will be locked after expert acceptance.

GPF-SB helps a bank choose the right kind of prototype for a new initiative. You describe the initiative, answer five questions about how risky it will be once live, and choose what the prototype must find out. GPF-SB then shows the advised prototype type, any allowed alternative, the data the prototype may use, what the risk tier requires, and the check at each approval step from the prototype request to go-live.

It has two modes:

- **Framework User**: use the framework as it is.
- **Developer User**: set your institution's own risk criteria, main questions, advice and tier requirements, then download them as `config/framework.json` for your own copy.

![Home, with a made-up idea and its advised prototype](docs/images/01-start-desktop.png)

It stores and sends nothing. There is no server, login, cookie, browser storage or analytics. A record exists only as a file you download or print.

## Contents

1. [Try it now](#1-try-it-now)
2. [Use it offline](#2-use-it-offline)
3. [Framework User mode, step by step](#3-framework-user-mode-step-by-step)
4. [Developer User mode, step by step](#4-developer-user-mode-step-by-step)
5. [Use this repository as a template](#5-use-this-repository-as-a-template)
6. [Run it on your computer](#6-run-it-on-your-computer)
7. [Run it in GitHub Codespaces](#7-run-it-in-github-codespaces)
8. [Tests and checks](#8-tests-and-checks)
9. [How releases work](#9-how-releases-work)
10. [Adoption cost, status, data, citation and licence](#10-adoption-cost-status-data-citation-and-licence)

## 1. Try it now

Open **https://yuribanares.github.io/Governed-Prototyping-Framework-for-Supervised-Banks-GPF-SB-/** in a recent Chrome, Edge, Firefox or Safari. On the home page, pick a made-up idea to see its risk tier and advised prototype at once.

Every push to `main` publishes the latest version there. In your own copy, turn on GitHub Pages first (Settings, Pages, Source: GitHub Actions).

## 2. Use it offline

1. Open the repository's **Releases** page and choose the latest release.
2. Under **Assets**, download `gpf-sb-offline.html`.
3. Double-click the file. It opens in your browser and works with no internet connection, no installation and no server.

The file holds the whole program, including its fonts. You can keep it on a shared drive.

## 3. Framework User mode, step by step

1. On the home page, choose **Framework User**, or open one of the made-up examples with its answers filled in.
2. **Describe**: give the initiative a short, generic title. Do not enter confidential details: no customer, product, partner, system or people names. A description and "program or project" are optional.
3. **Risk**: answer the five questions about the initiative as it will run when live, not about the prototype. There is one bar for each question. The highest bar sets the tier.
4. **Main question**: choose what the prototype must mainly find out (value, usability, workflow, technical feasibility or integration).
5. **Your prototype**: the advised type, then three tabs. **Why this one** gives the reason and your answers. **What you may use** gives the data rule and any allowed alternative. **What happens next** is a path from the request to going live; each stop shows its check (CP0 to CP6) and the rule it supports. CP6 is for projects only.
6. **What if?** changes one answer and shows the old and new advice side by side. Your own answers and record stay as they are.
7. **Print or save as PDF** gives a one-page summary with the draft notice. **Download Markdown** and **Download JSON** give the full record: only what you entered, the advice, the date, and the versions of the app and of the framework content.
8. **Start over** clears everything. Closing the page also discards everything.

The **Advice table** page in the menu shows all the advice. Choose a cell to read it as a sentence.

![The result, with the approval path open](docs/images/06-result-path-desktop.png)

![What if: the old and new advice side by side](docs/images/07-what-if-desktop.png)

## 4. Developer User mode, step by step

1. On the home page, choose **Developer User**. You start from the GPF-SB defaults. To continue earlier work, choose **Import framework.json**; the file is checked first, and any problems are listed without changing your work.
2. Edit in the tabs:
   - **Risk criteria**: add, remove, rename and reorder criteria; edit each criterion's question, and the label and optional help text of each of its three levels. The number of levels stays at three.
   - **Main questions**: add, remove, rename, reorder and edit the help text. A new question adds an empty row to the advice table.
   - **Advice table**: for every main question and level, choose the advised prototype type, an optional alternative, and the data rule. Empty or incomplete cells are flagged.
   - **Tier requirements**: edit what each tier requires and when it applies.
   - **Preview and export**: name and version your framework and see every problem in one list.
3. Watch the box at the bottom of the page. It says which of six made-up examples would get different advice because of your edits. If none changes, other initiatives may still be affected.
4. Fix every **error**. Errors block preview and download; **warnings** do not.
5. Choose **Preview as Framework User** to run the wizard with your edited framework. Choose **Back to Developer User** in the top bar when you are done.
6. Choose **Download framework.json**.
7. **Reset to the GPF-SB defaults** discards your edits. Your work lives only in the page; you are warned before leaving the page or importing over edits you have not downloaded.

Prototype types (M1 to M5) and the approval steps (gates) are not edited in the app. Change them in `config/framework.json` (see [docs/HOW_TO_FORK.md](docs/HOW_TO_FORK.md)).

## 5. Use this repository as a template

1. On GitHub, choose **Use this template**, then **Create a new repository**. (This button appears once the repository is marked as a template in Settings, General.)
2. In your copy, adapt the framework in one of two ways:
   - in the app's Developer User mode, then download `framework.json` and replace `config/framework.json` with it; or
   - by editing `config/framework.json` directly. This is the only way to change prototype types and gates.
3. Run `npm ci`, then `npm run validate-config` and `npm test` (see section 8). Update the expected values in `tests/engine.test.ts` if you changed the advice table, so the tests describe your version.
4. List your private terms in `.sensitive-terms.local` and run `npm run scan -- --require-terms` before you publish.
5. Turn on GitHub Pages (Settings, Pages, Source: GitHub Actions) to publish your copy.

Keep the `LICENSE` and `NOTICE` files and state your changes, as the Apache License 2.0 requires. Full guide: [docs/HOW_TO_FORK.md](docs/HOW_TO_FORK.md).

## 6. Run it on your computer

You need Node.js 20.19 or later (check with `node -v`).

```
npm ci
npm run dev
```

Then open the address it prints (usually http://localhost:5173). The page reloads as you edit.

- `npm run build` makes the web version in `dist/`; `npm run preview` serves it at http://localhost:4173 so you can try the production build.
- `npm run build:offline` makes `dist-offline/gpf-sb-offline.html`.

## 7. Run it in GitHub Codespaces

1. On the repository page, choose **Code**, then the **Codespaces** tab, then **Create codespace on main**.
2. When the terminal is ready, check the Node.js version with `node -v`. It must be 20.19 or later; if it is older, run `nvm install 22` first. Then run:
   ```
   npm ci
   npm run dev
   ```
3. Open the **Ports** tab and open the forwarded port **5173** in your browser.

## 8. Tests and checks

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks the TypeScript code. |
| `npm test` | Runs the unit tests (vitest): the tier rule, every advice cell, invalid configurations, the scanner, the What if comparison, the approval path, Developer User edits and the record builders. |
| `npm run validate-config` | Validates `config/framework.json` with the same engine the app uses. Add a path to check another file. |
| `npm run scan` | Scans the repository for emails, phone numbers, long numbers, secrets and your private terms. |
| `npm run e2e` | Browser tests (Playwright) of both builds; run `npm run build` and `npm run build:offline` first. Needs `npx playwright install chromium` once. |

Every pull request and push to `main` runs the checks in `.github/workflows/ci.yml`, including the browser tests.

## 9. How releases work

- **The web version** is published by `.github/workflows/pages.yml` on every push to `main`, once GitHub Pages is turned on (Settings, Pages, Source: GitHub Actions).
- **The offline file** is attached to releases by `.github/workflows/release.yml`:
  1. A maintainer creates a release on GitHub (Releases, Draft a new release), with a new tag such as `v0.5.0`, and publishes it. Drafts for expert review are marked as pre-releases.
  2. The workflow builds `gpf-sb-offline.html` and attaches it to that release under **Assets**, within a few minutes.
  3. If a `v*` tag is pushed without a release, the workflow creates a **draft** pre-release with the file attached, for a maintainer to check and publish.
- The workflow never publishes a release by itself. Only one run per tag works at a time, so a release that fires two events still gets one file.
- Version numbers follow [GOVERNANCE.md](GOVERNANCE.md). The app and the framework content have separate versions: this release is app 0.5.0 with framework content 0.3.1.

## 10. Adoption cost, status, data, citation and licence

### Adoption cost

There is no licence fee. For a bank that adopts the program on its own servers or cloud:

**Adoption cost = Setup + (Hosting + Maintenance) x Months**

- **Setup** is the one-time staff time to install, configure and security-test the program, including setting the bank's own risk levels and main questions.
- **Hosting** is the monthly server or cloud cost. It can be zero if staff use the offline file.
- **Maintenance** is the monthly staff time for updates and support.
- Staff time is valued at the bank's own rates. The cost of building each prototype stays within that initiative's own budget.

### Draft status and the version 1.0 lock

Versions 0.x are drafts for expert review and may change. **Version 1.0.0 will be locked after expert acceptance.** After that, the framework content changes only through the process in [GOVERNANCE.md](GOVERNANCE.md), and every change gets a new version. The framework content in this release is version 0.3.1, which clarifies the Tier 3 wording and changes no result. See [docs/STATUS.md](docs/STATUS.md).

### No data, and "as is"

- It holds no bank data and stores or sends nothing (see [SECURITY.md](SECURITY.md)).
- It is not bank policy. Each adopting bank makes its own review, approval and regulatory assessment.
- The mapping of control points to Bangko Sentral ng Pilipinas (BSP) areas shows alignment with BSP expectations; it is not proof of compliance.
- It is provided "as is", without warranties or conditions of any kind, as stated in sections 7 and 8 of the Apache License 2.0.

### How to cite

Bañares, U. A. C. (2026). *GPF-SB: Governed Prototyping Framework for Supervised Banks* (Version 0.5.0) [Computer software]. https://github.com/yuribanares/Governed-Prototyping-Framework-for-Supervised-Banks-GPF-SB-

Machine-readable details are in [CITATION.cff](CITATION.cff) (on GitHub, use **Cite this repository**).

### Licence

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). The bundled Google Sans Flex font is under the SIL Open Font License 1.1. Dependencies and their licences: [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md).

GPF-SB was developed independently as doctoral research at Batangas State University. See also [GOVERNANCE.md](GOVERNANCE.md), [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CHANGELOG.md](CHANGELOG.md).
