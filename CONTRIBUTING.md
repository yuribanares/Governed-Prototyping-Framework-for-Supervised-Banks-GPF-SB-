# Contributing

Thank you for helping improve GPF-SB. Contributions are welcome as issues and pull requests.

## Ground rules

- **No bank data, ever.** Do not add real initiative records, names of banks, products, partners, systems or people, or any confidential material. Use made-up examples and say they are made up.
- Keep language plain and short. Use plain hyphens and commas in prose.
- The framework content is under expert review (see [docs/STATUS.md](docs/STATUS.md)). Proposals to change it follow [GOVERNANCE.md](GOVERNANCE.md).

## Before you open a pull request

1. Edit `config/framework.json` (not `app/framework.config.js`, which is generated).
2. Run the checks (Node.js 20 or later):
   ```
   node tools/validate-config.mjs
   node --test
   node tools/scan-sensitive.mjs --require-terms
   ```
   (`--require-terms` needs your private terms file; see below. Without one, run `node tools/scan-sensitive.mjs` for the built-in checks only.)
3. Open `app/index.html` and try the change in a browser, including with the keyboard only.
4. Add an entry to `CHANGELOG.md`.
5. Add the line `SPDX-License-Identifier: Apache-2.0` at the top of any new source file.

## Private terms check

Before publishing, a maintainer can list private terms (one per line) in `.sensitive-terms.local` at the repository root. The file (and any misnamed copy such as `.sensitive-terms.local.txt`) is listed in `.gitignore` and must never be committed; the scanner fails if a misnamed copy exists. `node tools/scan-sensitive.mjs` then fails if any of those terms appears anywhere in the repository, including inside the spreadsheet template. Terms written in capitals only (abbreviations) match that exact case; all other terms match in any case.

## License of contributions

By contributing, you agree that your contribution is licensed under the Apache License 2.0, as stated in section 5 of the license.
