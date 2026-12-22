// SPDX-License-Identifier: Apache-2.0
// Loads the TypeScript engine (src/engine) from Node for the command-line
// tools, through Vite's module runner, so the CLI, the app and the tests share
// one implementation. Needs the dev dependencies (npm ci).

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export async function loadEngine() {
  const { runnerImport } = await import('vite');
  const { module } = await runnerImport(join(ROOT, 'src', 'engine', 'index.ts'), {
    configFile: false,
    logLevel: 'silent',
    root: ROOT,
  });
  return module;
}
