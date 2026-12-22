# How to fork and adapt GPF-SB

A bank adopts GPF-SB by making its own copy (a fork) and setting the framework to fit its own approval steps and risk appetite. Everything the app shows comes from one file, `config/framework.json`, so most adaptations need no code changes.

## 1. Make your copy

- On GitHub, choose **Fork** (or download the ZIP and put it in your bank's own repository).
- Keep the `LICENSE` and `NOTICE` files, and state your changes, as the Apache License 2.0 requires.
- Never commit bank data. Before you publish anything, list your private terms in `.sensitive-terms.local` (see step 6).

## 2. Edit `config/framework.json`

The file has these parts:

| Part | What it controls |
|---|---|
| `metadata` | Name, version, status text shown in the banner. Change `status` to your own wording, and give your fork its own version. |
| `gates` | Your approval steps, in order. Each has an `id` (used by control points) and a `label` (shown to staff). |
| `levels` | The risk levels, numbered 1, 2, 3 and so on. |
| `criteria` | The risk questions. Each must describe every level. |
| `tierRule`, `tiers` | The tier rule (always the highest level on any criterion) and what each tier requires. One tier per level. |
| `mainQuestions` | What a prototype may need to find out. |
| `prototypeTypes` | The kinds of prototype, with what each is best for and the data it may use. |
| `advice` | The advice table: for every main question and every level, the `advised` type, an allowed `alternative` (or `null`) and the `dataRule`. |
| `controlPoints` | The checks, each tied to a gate, with its BSP area and the fields to record. Exactly one has `"recordedIn": "choice"` (the prototype choice); the rest are `"checklist"`. |
| `stepRecordFields` | Fields recorded at every checklist control point (date, decision, send-back, disclosure). |
| `disclaimers`, `bspNote` | Text shown in the footer and copied into every record. |

Field types for record fields are `text`, `textarea`, `date`, `select` (needs `options`), `yesno` and `prototypeType`.

### Rename gates

Change only the `label`. For example, set `"label": "Business case review"` on the gate with `"id": "intake"`. Keep the `id` so the control points still point to it. If you do change an `id`, change the `gate` of every control point that uses it; the validator reports any you miss.

### Set your own risk levels

To add a level 4:

1. Add `{ "value": 4, "label": "Level 4 (critical)" }` to `levels`.
2. Add a `{ "level": 4, "label": "..." }` entry to every criterion.
3. Add a tier with `"level": 4` to `tiers`, saying what it requires.
4. Add a `"4"` cell to every row of `advice`.

To change a cut-off (for example, what counts as level 2 for "Number of systems involved"), edit that criterion's level labels.

### Set your own main questions

Add an entry to `mainQuestions` (for example `{ "id": "compliance", "label": "Compliance", "asks": "Does it meet the rules?" }`) and add a matching row to `advice` with a cell for every level. To remove one, delete both the question and its advice row.

### Add or change a control point

Add an entry to `controlPoints` with a unique `id`, the `gate` it belongs to, the `check`, the `bsp` area (with `references`, which may be an empty list, and `why`) and at least one field.

## 3. Validate and regenerate

```
node tools/validate-config.mjs
```

This checks every rule (the same rules as `config/framework.schema.json`, plus cross-checks such as "every advice cell names a known prototype type") and, if the file is valid, regenerates `app/framework.config.js`. The app reads that generated file, because browsers do not let a page opened from the file system read a JSON file directly. Never edit the generated file by hand.

To check another file without writing anything: `node tools/validate-config.mjs path/to/framework.json`.

## 4. Try it without any tools

Open `app/index.html` and choose **Load another config** to load your edited `framework.json`. The app validates it and either uses it (clearing the form) or rejects it with a list of problems. This changes nothing on disk.

## 5. Update the tests

`node --test` checks the engine and the shipped advice table against version 0.3. If you change the advice table, gates or criteria, update the expected values in `tests/advice.test.mjs` so the tests describe your fork.

## 6. Scan before publishing

Create `.sensitive-terms.local` at the repository root with one private term per line (for example your bank's name and abbreviations, internal unit names and staff names). It is in `.gitignore`; never commit it. Abbreviations written in capitals match that exact case (so they do not flag ordinary words); add a lower-case line too if you also want to catch the lower-case form, for example in a web address. Then run:

```
node tools/scan-sensitive.mjs --require-terms
```

`--require-terms` makes the scan fail if the terms file is missing or empty, so a mistake cannot pass silently. The scan also fails if a misnamed copy exists (Windows Notepad saves `.sensitive-terms.local.txt` by default; in Notepad choose **Save as type: All files** and **Encoding: UTF-8**). Files saved as UTF-8 or UTF-16 are both read correctly. It always checks for emails, phone numbers, numbers of 10 or more digits and secret patterns, and also for every term in your local file, including inside the spreadsheet template. Pull requests run the built-in checks automatically.

## 7. Adoption cost

There is no license fee. Plan the cost as:

**Adoption cost = Setup + (Hosting + Maintenance) x Months**

- **Setup**: one-time staff time to install, configure and security-test the program, including setting your own risk levels and main questions (steps 2 to 6 above).
- **Hosting**: monthly server or cloud cost. It can be zero if staff open the app from their own computers or a shared drive.
- **Maintenance**: monthly staff time for updates and support.
- Value staff time at your bank's own rates. The cost of building each prototype stays within that initiative's own budget.

Example with made-up figures: Setup of 12 staff-days, Hosting of 0, and Maintenance of 1 staff-day a month over 12 months gives 12 + (0 + 1) x 12 = 24 staff-days, valued at your own rates.

## 8. Your responsibilities

The program is provided "as is", without warranties or conditions of any kind. Your bank is responsible for its own review, approval, security testing and regulatory assessment of the framework and of any changes you make.
