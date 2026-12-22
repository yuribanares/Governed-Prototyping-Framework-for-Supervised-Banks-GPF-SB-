#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// Scans the repository for content that must not be published:
//   * built-in generic checks (always on): email addresses, phone numbers,
//     numbers of 10 or more digits, and common secret patterns;
//   * private terms (optional): one term per line in the untracked file
//     `.sensitive-terms.local` at the repository root (listed in .gitignore,
//     never committed). Lines starting with "#" are comments. Terms in
//     capitals only (abbreviations) match exactly; others match in any case.
//
// Text inside .xlsx and .docx files is scanned too (they are zip files; a
// small built-in reader extracts them without dependencies).
//
// Usage:
//   node tools/scan-sensitive.mjs                    scan the repository
//   node tools/scan-sensitive.mjs --terms <file>     use another terms file
//   node tools/scan-sensitive.mjs --builtin-only     ignore any terms file (CI)
//   node tools/scan-sensitive.mjs --require-terms    fail if the terms file is missing or empty
//                                                    (use this before publishing)
// Safety rules: the scan fails if a misnamed terms file exists (for example
// ".sensitive-terms.local.txt", which Windows Notepad creates by default), if
// a term contains a NUL character (a sign of a wrongly decoded file), or if
// --require-terms is given and no terms were read. Terms files saved as UTF-8,
// UTF-8 with BOM, or UTF-16 (with BOM) are all read correctly.
// Exit code 0 when clean, 1 when anything is found.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TERMS_FILE = '.sensitive-terms.local';
// Generated or local-only folders are not part of the repository and are skipped.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'dist-offline', 'test-results', 'playwright-report', 'delivery', 'mockup']);
const TEXT_EXT = new Set(['.md', '.txt', '.json', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.html', '.css', '.svg', '.yml', '.yaml', '.cff', '.xml', '.csv', '']);
const ZIP_EXT = new Set(['.xlsx', '.docx', '.pptx']);

// Built-in checks. Each has a name and a global regular expression.
export const BUILTIN_CHECKS = [
  { name: 'email address', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g },
  // Shapes: international (+CC then groups of digits), local mobile (0NNN-NNN-NNNN) and landline ((0N) NNNN NNNN).
  { name: 'phone number', re: /(?:\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4})|(?:\b0\d{2,3}[\s.-]\d{3,4}[\s.-]\d{4}\b)|(?:\(0\d{1,3}\)\s?\d{3,4}[\s.-]?\d{4})/g },
  { name: 'number of 10 or more digits', re: /(?<![\d.])\d{10,}(?![\d.])/g },
  { name: 'private key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: 'access key id', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'password or token assignment', re: /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{6,}["']/gi },
];

/** Escape a literal term for use in a regular expression. */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Build whole-word matchers from a list of terms. Terms written in capitals
 * only (abbreviations such as "ABC") match that case exactly, so they do not
 * flag ordinary words or code such as an HTML "src" attribute. Every other
 * term matches in any case. To catch a lower-case form of an abbreviation
 * too (for example in a web address), list it separately in lower case.
 */
export function termChecks(terms) {
  return terms
    .map((t) => t.trim())
    .filter((t) => t && !t.startsWith('#'))
    .map((t) => {
      const exactCase = /[A-Z]/.test(t) && !/[a-z]/.test(t);
      const re = new RegExp('(?<![A-Za-z0-9])' + escapeRe(t) + '(?![A-Za-z0-9])', exactCase ? 'g' : 'gi');
      return { name: 'private term', term: t, re };
    });
}

/** Return findings [{ check, line, match }] for one text. */
export function scanText(text, checks) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const c of checks) {
      c.re.lastIndex = 0;
      let m;
      while ((m = c.re.exec(line)) !== null) {
        findings.push({ check: c.name, line: i + 1, match: c.term ? '(private term)' : m[0] });
        if (m[0].length === 0) c.re.lastIndex += 1;
      }
    }
  });
  return findings;
}

/** Minimal zip reader: returns [{ name, text }] for XML parts, tags stripped. */
export function zipTexts(buf) {
  const out = [];
  // Find the end-of-central-directory record (signature 0x06054b50).
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not a zip file');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad zip central directory');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (!/\.(xml|rels|vml)$/i.test(name)) continue;
    const lNameLen = buf.readUInt16LE(local + 26);
    const lExtraLen = buf.readUInt16LE(local + 28);
    const start = local + 30 + lNameLen + lExtraLen;
    const raw = buf.subarray(start, start + csize);
    const data = method === 0 ? raw : method === 8 ? inflateRawSync(raw) : null;
    if (!data) continue;
    // Strip tags (attributes hold layout numbers, not content) and decode entities.
    const text = data.toString('utf8')
      .replace(/<[^>]*>/g, '\n')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    out.push({ name, text });
  }
  return out;
}

/** List files to scan, relative to root. */
function walk(dir, root, acc) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry) || entry === TERMS_FILE) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, root, acc);
    else acc.push(relative(root, full));
  }
  return acc;
}

/**
 * Decode a terms file: UTF-16 LE or BE (with BOM) or UTF-8 (with or without
 * BOM). Returns the text with any U+FEFF removed.
 */
export function decodeTermsFile(buf) {
  let text;
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    text = buf.subarray(2).toString('utf16le');
  } else if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    const swapped = Buffer.from(buf.subarray(2));
    swapped.swap16();
    text = swapped.toString('utf16le');
  } else {
    text = buf.toString('utf8');
  }
  return text.replace(/\uFEFF/g, '');
}

/** Find misnamed terms files (anything named .sensitive-terms* except the exact name). */
export function misnamedTermsFiles(dir, root, acc) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) misnamedTermsFiles(full, root, acc);
    else if (entry.toLowerCase().startsWith('.sensitive-terms') && relative(root, full) !== TERMS_FILE) acc.push(relative(root, full));
  }
  return acc;
}

function main(argv) {
  const builtinOnly = argv.includes('--builtin-only');
  const requireTerms = argv.includes('--require-terms');
  const ti = argv.indexOf('--terms');
  const termsPath = ti >= 0 ? resolve(argv[ti + 1] || '') : join(ROOT, TERMS_FILE);

  // A misnamed terms file is not git-ignored by name and would not be read: stop.
  const misnamed = misnamedTermsFiles(ROOT, ROOT, []);
  if (misnamed.length) {
    misnamed.forEach((f) => console.error('FAIL: misnamed terms file "' + f + '". Rename it to exactly ' + TERMS_FILE + ' (no .txt ending).'));
    return 1;
  }

  let checks = BUILTIN_CHECKS.slice();
  if (!builtinOnly) {
    if (existsSync(termsPath)) {
      const lines = decodeTermsFile(readFileSync(termsPath)).split(/\r?\n/);
      if (lines.some((l) => l.includes('\u0000'))) {
        console.error('FAIL: the terms file could not be read correctly (it contains NUL characters). Save it as UTF-8.');
        return 1;
      }
      const terms = termChecks(lines);
      if (requireTerms && terms.length === 0) {
        console.error('FAIL: the terms file has no terms.');
        return 1;
      }
      checks = checks.concat(terms);
      console.log('Using ' + terms.length + ' private term(s) from ' + (ti >= 0 ? 'the given terms file' : TERMS_FILE) + '.');
    } else if (ti >= 0 || requireTerms) {
      console.error('FAIL: terms file not found' + (ti >= 0 ? '.' : ': create ' + TERMS_FILE + ' at the repository root.'));
      return 1;
    } else {
      console.log('No ' + TERMS_FILE + ' found: running built-in checks only.');
    }
  } else if (requireTerms) {
    console.error('FAIL: --require-terms cannot be combined with --builtin-only.');
    return 1;
  }

  const files = walk(ROOT, ROOT, []);
  let total = 0;
  let scanned = 0;
  for (const rel of files) {
    const ext = extname(rel).toLowerCase();
    const full = join(ROOT, rel);
    let parts;
    if (ZIP_EXT.has(ext)) {
      try {
        parts = zipTexts(readFileSync(full)).map((z) => ({ where: rel + '!' + z.name, text: z.text }));
      } catch (e) {
        console.error('FAIL: cannot read ' + rel + ': ' + e.message);
        total += 1;
        continue;
      }
    } else if (TEXT_EXT.has(ext)) {
      parts = [{ where: rel, text: readFileSync(full, 'utf8') }];
    } else {
      console.log('Skipped (binary): ' + rel);
      continue;
    }
    scanned += 1;
    for (const part of parts) {
      for (const f of scanText(part.text, checks)) {
        total += 1;
        console.error('FOUND ' + f.check + ' in ' + part.where + ' line ' + f.line + ': ' + f.match);
      }
    }
  }
  if (total > 0) {
    console.error('FAIL: ' + total + ' finding(s) in ' + scanned + ' scanned file(s).');
    return 1;
  }
  console.log('OK: no sensitive content found in ' + scanned + ' file(s).');
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
