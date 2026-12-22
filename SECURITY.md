# Security policy

## Design

- **No data is stored or sent.** The app runs offline from the file system. It uses no server, login, cookies, browser storage or analytics, and makes no network calls. A Content Security Policy in `app/index.html` blocks remote scripts, styles, fonts, frames and connections.
- Records leave the page only as files the user downloads or prints.
- A configuration loaded in the app is treated as untrusted: it is validated before use, and its text is shown as plain text, never as HTML.
- The repository holds no bank data. `tools/scan-sensitive.mjs` checks for emails, phone numbers, long numbers, secret patterns and a private list of terms before anything is published.

## Supported versions

| Version | Supported |
|---|---|
| 0.3.x (draft) | Yes |

## Reporting a vulnerability

Please report a vulnerability **privately through GitHub's private vulnerability reporting**: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for a security problem, and do not include any bank data or personal information in the report.

You can expect an acknowledgement through the same GitHub advisory. Fixes are released as a new patch version and recorded in the CHANGELOG.

## Adopting banks

Each adopting bank is responsible for its own security testing before use (part of Setup in the adoption cost), and for hosting the app in line with its own policies.
