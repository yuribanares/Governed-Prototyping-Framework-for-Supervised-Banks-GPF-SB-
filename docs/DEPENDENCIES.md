# Dependencies

GPF-SB keeps dependencies few. Every version is pinned exactly in `package.json`, and `package-lock.json` is committed so `npm ci` installs the same tree everywhere. Runtime dependencies are bundled into the build at build time; the running app loads nothing from the network.

## Runtime (bundled into the app)

| Package | Version | Licence | Why it is needed |
|---|---|---|---|
| react, react-dom | 19.3.1 | MIT | The user interface. |
| @radix-ui/react-radio-group | 1.5.6 | MIT | Accessible radio groups (arrow keys, roving focus) for the risk levels, main questions and choices. |
| @radix-ui/react-tabs | 1.2.6 | MIT | Accessible tabs in Developer User. |
| @radix-ui/react-slot | 1.5.4 | MIT | Lets a button style apply to a link (shadcn/ui pattern). |
| class-variance-authority | 0.7.1 | Apache-2.0 | Button style variants (shadcn/ui pattern). |
| clsx, tailwind-merge | 2.1.1, 3.7.3 | MIT | Joining CSS class names without conflicts. |
| lucide-react | 1.95.0 | ISC | Icons (only the icons used are bundled). |
| motion | 15.0.3 | MIT | Step transitions, the result reveal and the tier panel animation, with reduced-motion support. Loaded in its small form (LazyMotion with the DOM animation features only). |
| @fontsource-variable/google-sans-flex | 5.3.5 | SIL OFL 1.1 (font) | The typeface, bundled so no font is fetched at run time. Only the Latin file is used. |

## Development only (not in the app)

| Package | Version | Licence | Why it is needed |
|---|---|---|---|
| vite | 8.4.5 | MIT | Development server and builds. Also runs the TypeScript engine for `npm run validate-config`. |
| @vitejs/plugin-react | 6.4.0 | MIT | React support for Vite. |
| tailwindcss, @tailwindcss/vite | 4.3.5 | MIT | Styling. |
| vite-plugin-singlefile | 2.3.4 | MIT | Builds `gpf-sb-offline.html` as one file. |
| typescript | 7.1.2 | Apache-2.0 | Type checking. |
| @types/react, @types/react-dom, @types/node | 19.3.4, 19.3.0, 26.6.12 | MIT | Type definitions. |
| vitest | 5.1.2 | MIT | Unit tests. |
| @playwright/test | 1.63.0 | Apache-2.0 | Browser (end-to-end) tests. `playwright-core` is held at the same version through `overrides`, so one browser build serves both packages. |
| @axe-core/playwright | 4.14.1 | MPL-2.0 | Accessibility checks in the browser tests. |

## Choices made to keep the list short

- **No validation library.** The configuration is checked by a hand-written validator in `src/engine/validate.ts`, ported from version 0.3 with the same messages. It covers every rule in `config/framework.schema.json` plus cross-references, and it needs no runtime dependency. A library such as zod was considered and not needed.
- **No router, state library or form library.** Hash routing (about 40 lines) works on GitHub Pages and from `file://`; state is held in React context.
- **No dialog library for the mobile menu.** A small hand-written sheet keeps focus inside, closes on Escape and returns focus, without injecting `<style>` elements that the Content Security Policy would block.
