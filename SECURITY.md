# Security policy

## Design

- **No data is stored or sent.** The app uses no server, login, cookies, browser storage of any kind or analytics, and makes no network calls. Fonts are bundled. Work in the Framework User and Developer User modes lives only in the open page.
- **Strict Content Security Policy.** The web build allows scripts, styles and fonts only from its own origin, with no inline code (`default-src 'none'`, `connect-src 'none'`). The single-file offline build allows exactly its own inlined script and style by their SHA-256 hashes, and its embedded fonts. Neither allows remote scripts, styles, fonts, frames or connections.
- **Framing.** A Content Security Policy set in the page cannot include `frame-ancestors`, so the GitHub Pages site cannot stop other sites from framing it. The risk is low: the app has no sign-in, no stored state and nothing to submit. A bank that hosts its own copy should send `frame-ancestors 'none'` (or `X-Frame-Options: DENY`) as a response header.
- Records leave the page only as files the user downloads or prints.
- A configuration imported in Developer User is treated as untrusted: it is limited to 1 MB, validated before use, and its text is shown as plain text, never as HTML.
- The repository holds no bank data. `tools/scan-sensitive.mjs` checks for emails, phone numbers, long numbers, secret patterns and a private list of terms before anything is published.

## Supported versions

| Version | Supported |
|---|---|
| 0.5.x (draft) | Yes |
| 0.4.x and earlier (drafts) | No (use 0.5.x) |

## Dependency policy

- Dependencies are kept few; each is listed with its reason and licence in [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md).
- Versions are pinned exactly in `package.json`, and `package-lock.json` is committed, so every install is reproducible (`npm ci`).
- CI fails on any high or critical advisory in runtime dependencies (`npm audit --omit=dev --audit-level=high`).
- Dependabot proposes npm and GitHub Actions updates weekly; each goes through CI and review like any other change. Actions are pinned to full commit SHAs, checkouts do not keep credentials, and the job that can write to the repository uses no shared cache.

## Reporting a vulnerability

Please report a vulnerability **privately through GitHub's private vulnerability reporting**: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for a security problem, and do not include any bank data or personal information in the report.

You can expect an acknowledgement through the same GitHub advisory. Fixes are released as a new patch version and recorded in the CHANGELOG.

## Adopting banks

Each adopting bank is responsible for its own security testing before use (part of Setup in the adoption cost), and for hosting the app in line with its own policies.
