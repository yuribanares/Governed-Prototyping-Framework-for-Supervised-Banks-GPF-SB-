#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// Validates config/framework.json, or a file given as the first argument,
// with the same engine the app uses (src/engine/validate.ts).
//
// Usage:
//   npm run validate-config                      validate config/framework.json
//   node tools/validate-config.mjs path/to.json  validate another file
//
// Exit code 0 when valid, 1 on any problem. Nothing is written.

import { readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEngine } from './load-engine.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_CONFIG = join(ROOT, 'config', 'framework.json');

async function main(argv) {
  const engine = await loadEngine();
  const fileArg = argv.find((a) => !a.startsWith('--'));
  const path = fileArg ? resolve(fileArg) : DEFAULT_CONFIG;
  const shown = relative(process.cwd(), path) || path;

  let text;
  try {
    if (statSync(path).size > engine.MAX_CONFIG_BYTES) {
      console.error('FAIL: ' + shown + ' is larger than 1 MB');
      return 1;
    }
    text = readFileSync(path, 'utf8');
  } catch (e) {
    console.error('FAIL: cannot read ' + shown + ': ' + e.message);
    return 1;
  }
  const parsed = engine.parseConfigText(text);
  if (parsed.error) {
    console.error('FAIL: ' + shown + ': ' + parsed.error);
    return 1;
  }
  const { ok, errors } = engine.validateConfig(parsed.cfg);
  if (!ok) {
    console.error('FAIL: ' + shown + ' has ' + errors.length + ' problem(s):');
    errors.forEach((e) => console.error('  - ' + e));
    return 1;
  }
  console.log('OK: ' + shown + ' is valid (' + parsed.cfg.metadata.shortName + ' ' + parsed.cfg.metadata.version + ').');
  return 0;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (e) => {
    console.error('FAIL: ' + (e && e.stack ? e.stack : e));
    process.exitCode = 1;
  },
);
