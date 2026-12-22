#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// Validates config/framework.json (or a file given as the first argument)
// and regenerates app/framework.config.js so the app works on file://.
//
// Usage:
//   node tools/validate-config.mjs              validate and regenerate
//   node tools/validate-config.mjs --check      validate and fail if the generated file is out of date (CI)
//   node tools/validate-config.mjs path/to.json validate another file only (nothing is written)
//
// No dependencies. Exit code 0 on success, 1 on any failure.

import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const engine = require('../app/engine.js');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_CONFIG = join(ROOT, 'config', 'framework.json');
const GENERATED = join(ROOT, 'app', 'framework.config.js');

/** Read and parse a JSON file, returning { cfg } or { error }. */
export function loadJson(path) {
  let text;
  try {
    if (statSync(path).size > engine.MAX_CONFIG_BYTES) return { error: path + ' is larger than 1 MB' };
    text = readFileSync(path, 'utf8');
  } catch (e) {
    return { error: 'cannot read ' + path + ': ' + e.message };
  }
  try {
    return { cfg: JSON.parse(text) };
  } catch (e) {
    return { error: path + ' is not valid JSON: ' + e.message };
  }
}

function main(argv) {
  const check = argv.includes('--check');
  const fileArg = argv.find((a) => !a.startsWith('--'));
  const path = fileArg ? resolve(fileArg) : DEFAULT_CONFIG;

  const { cfg, error } = loadJson(path);
  if (error) {
    console.error('FAIL: ' + error);
    return 1;
  }
  const { ok, errors } = engine.validateConfig(cfg);
  if (!ok) {
    console.error('FAIL: ' + (relative(process.cwd(), path) || path) + ' has ' + errors.length + ' problem(s):');
    errors.forEach((e) => console.error('  - ' + e));
    return 1;
  }
  console.log('OK: ' + (relative(process.cwd(), path) || path) + ' is valid (' + cfg.metadata.shortName + ' ' + cfg.metadata.version + ').');

  // Only the default config regenerates the app file.
  if (fileArg) return 0;

  const script = engine.toConfigScript(cfg);
  const current = existsSync(GENERATED) ? readFileSync(GENERATED, 'utf8') : '';
  if (check) {
    if (current !== script) {
      console.error('FAIL: app/framework.config.js is out of date. Run: node tools/validate-config.mjs');
      return 1;
    }
    console.log('OK: app/framework.config.js is up to date.');
    return 0;
  }
  if (current !== script) {
    writeFileSync(GENERATED, script);
    console.log('Wrote app/framework.config.js.');
  } else {
    console.log('app/framework.config.js already up to date.');
  }
  return 0;
}

// Run only when called directly, so tests can import this file.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
