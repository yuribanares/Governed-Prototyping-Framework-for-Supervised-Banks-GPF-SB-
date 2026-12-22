# How to fork and adapt GPF-SB

A bank adopts GPF-SB by making its own copy and setting the framework to fit its own approval steps and risk appetite. Everything the app shows comes from one file, `config/framework.json`, so most adaptations need no code changes.

## 1. Make your copy

- On GitHub, choose **Use this template**, then **Create a new repository** (or **Fork**, or download the ZIP into your bank's own repository).
- Keep the `LICENSE` and `NOTICE` files, and state your changes, as the Apache License 2.0 requires.
- Never commit bank data. Before you publish anything, list your private terms in `.sensitive-terms.local` (see step 6).

## 2. Adapt the framework in the app (Developer User)

The quickest way, with no tools:

1. Open the app (the GitHub Pages site, the offline file, or `npm run dev`) and choose **Developer User**.
2. Edit the **Risk criteria**, **Main questions**, **Advice table** and **Tier requirements** tabs. Each tab shows its problems as you type; the **Preview and export** tab lists them all.
3. On **Preview and export**, set your own name, version and status text.
4. Fix every error (warnings are allowed), then choose **Preview as Framework User** to try it.
5. Choose **Download framework.json** and replace `config/framework.json` in your copy with it. Commit the change.

Your work lives only in the page. To continue later, choose **Import framework.json** and pick the file you downloaded. An invalid file is rejected with a list of problems and your work is left unchanged.

The app edits frameworks with exactly three levels. Prototype types, gates, control points and the other parts below are edited in the JSON file.

## 3. Edit `config/framework.json` directly

The file has these parts:

| Part | What it controls | Editable in the app |
|---|---|---|
| `metadata` | Name, short name, version and status text. Give your copy its own version. | Yes |
| `gates` | Your approval steps, in order. Each has an `id` (used by control points) and a `label` (shown to staff). | No |
| `levels` | The risk levels, numbered 1, 2, 3 and so on. | No |
| `criteria` | The risk questions. Each must describe every level; a level may have an optional `help` text. | Yes |
| `tierRule`, `tiers` | The tier rule (always the highest level on any criterion) and what each tier requires. One tier per level. | Tier texts only |
| `mainQuestions` | What a prototype may need to find out. | Yes |
| `prototypeTypes` | The kinds of prototype, with what each is best for and the data it may use. | No |
| `advice` | For every main question and every level: the `advised` type, an allowed `alternative` (or `null`) and the `dataRule`. | Yes |
| `controlPoints` | The checks, each tied to a gate, with its BSP area. Exactly one has `"recordedIn": "choice"`; the rest are `"checklist"`. | No |
| `stepRecordFields` | Fields of the step record kept at each approval step (see the Initiative Log template). | No |
| `disclaimers`, `bspNote` | Text shown with every result and copied into every record. | No |

### Rename gates

Change only the `label`. For example, set `"label": "Business case review"` on the gate with `"id": "intake"`. If you change an `id`, change the `gate` of every control point that uses it; the validator reports any you miss.

### Set your own risk levels

To add a level 4 (JSON only; the app keeps three levels):

1. Add `{ "value": 4, "label": "Level 4 (critical)" }` to `levels`.
2. Add a `{ "level": 4, "label": "..." }` entry to every criterion.
3. Add a tier with `"level": 4` to `tiers`, saying what it requires.
4. Add a `"4"` cell to every row of `advice`.

### Set your own main questions

In the app, use **Add a main question** and complete its row in the advice table. In JSON, add an entry to `mainQuestions` (for example `{ "id": "compliance", "label": "Compliance", "asks": "Does it meet the rules?" }`) and a matching row in `advice` with a cell for every level.

## 4. Check it

You need Node.js 20.19 or later. Run once `npm ci`, then:

```
npm run validate-config
npm test
```

`validate-config` checks every rule (the same rules as `config/framework.schema.json`, plus cross-checks such as "every advice cell names a known prototype type"), with the same engine the app uses. To check another file: `node tools/validate-config.mjs path/to/framework.json`.

## 5. Update the tests

`npm test` checks the engine and the shipped advice table against version 0.3. If you change the advice table, gates or criteria, update the expected values in `tests/engine.test.ts` so the tests describe your copy.

## 6. Scan before publishing

Create `.sensitive-terms.local` at the repository root with one private term per line (for example your bank's name and abbreviations, internal unit names and staff names). It is in `.gitignore`; never commit it. Abbreviations written in capitals match that exact case; add a lower-case line too if you also want to catch the lower-case form. Then run:

```
npm run scan -- --require-terms
```

`--require-terms` makes the scan fail if the terms file is missing or empty. The scan also fails if a misnamed copy exists (Windows Notepad saves `.sensitive-terms.local.txt` by default; choose **Save as type: All files** and **Encoding: UTF-8**). It always checks for emails, phone numbers, numbers of 10 or more digits and secret patterns, and also for every term in your file, including inside the spreadsheet template. CI runs the built-in checks on every pull request.

## 7. Publish your copy

- **Web:** Settings, Pages, Source: **GitHub Actions**. Every push to `main` deploys the site.
- **Offline file:** create a release (for example `v1.0.0`); the release workflow attaches `gpf-sb-offline.html` to it.

## 8. Adoption cost

There is no licence fee. Plan the cost as:

**Adoption cost = Setup + (Hosting + Maintenance) x Months**

- **Setup**: one-time staff time to install, configure and security-test the program, including setting your own risk levels and main questions (steps 2 to 6 above).
- **Hosting**: monthly server or cloud cost. It can be zero if staff use the offline file.
- **Maintenance**: monthly staff time for updates and support.
- Value staff time at your bank's own rates. The cost of building each prototype stays within that initiative's own budget.

Example with made-up figures: Setup of 12 staff-days, Hosting of 0, and Maintenance of 1 staff-day a month over 12 months gives 12 + (0 + 1) x 12 = 24 staff-days, valued at your own rates.

## 9. Your responsibilities

The program is provided "as is", without warranties or conditions of any kind. Your bank is responsible for its own review, approval, security testing and regulatory assessment of the framework and of any changes you make.
