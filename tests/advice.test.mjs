// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// Tests for the GPF-SB engine, config and tools. Run with: node --test tests/
// No dependencies.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { scanText, termChecks, decodeTermsFile, BUILTIN_CHECKS } from '../tools/scan-sensitive.mjs';

const require = createRequire(import.meta.url);
const engine = require('../app/engine.js');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = JSON.parse(readFileSync(join(ROOT, 'config', 'framework.json'), 'utf8'));

/** A fresh deep copy of the config, for tests that break it on purpose. */
const copy = () => JSON.parse(JSON.stringify(CONFIG));

/** Answers object giving every criterion the same level, with overrides. */
function answers(base, overrides) {
  const a = {};
  CONFIG.criteria.forEach((c) => { a[c.id] = base; });
  return Object.assign(a, overrides || {});
}

// ---------------------------------------------------------------------------
// The shipped configuration
// ---------------------------------------------------------------------------

test('the shipped config is valid', () => {
  const r = engine.validateConfig(CONFIG);
  assert.deepEqual(r.errors, []);
  assert.equal(r.ok, true);
  assert.equal(CONFIG.metadata.version, '0.3.0');
});

test('app/framework.config.js matches config/framework.json (regenerated)', () => {
  const generated = readFileSync(join(ROOT, 'app', 'framework.config.js'), 'utf8');
  assert.equal(generated, engine.toConfigScript(CONFIG));
});

test('default gates use the generic labels', () => {
  assert.deepEqual(CONFIG.gates.map((g) => g.label), [
    'Prototype request', 'First approval (business intake)', 'Platform review', 'Technology review',
    'Technical design review', 'Build', 'Test', 'Systems, risk and controls review',
    'Product approval (projects only)', 'Go-live',
  ]);
});

// ---------------------------------------------------------------------------
// Tier rule: the tier is the HIGHEST level on any criterion
// ---------------------------------------------------------------------------

test('tier rule: all criteria at level 1 gives Tier 1', () => {
  const t = engine.computeTier(CONFIG, answers(1));
  assert.equal(t.level, 1);
  assert.equal(t.tier.name, 'Tier 1');
  assert.equal(t.complete, true);
  assert.equal(t.setBy.length, CONFIG.criteria.length);
});

test('tier rule: a single level 2 lifts the tier to Tier 2 and names its criterion', () => {
  const t = engine.computeTier(CONFIG, answers(1, { systems: 2 }));
  assert.equal(t.level, 2);
  assert.equal(t.tier.name, 'Tier 2');
  assert.deepEqual(t.setBy, ['systems']);
});

test('tier rule: any level 3 gives Tier 3, whatever the others are', () => {
  for (const c of CONFIG.criteria) {
    const t = engine.computeTier(CONFIG, answers(1, { [c.id]: 3 }));
    assert.equal(t.level, 3, c.id);
    assert.equal(t.tier.name, 'Tier 3');
    assert.deepEqual(t.setBy, [c.id]);
  }
});

test('tier rule: equals the maximum over every combination of levels', () => {
  const ids = CONFIG.criteria.map((c) => c.id);
  const total = 3 ** ids.length;
  for (let n = 0; n < total; n++) {
    const a = {};
    let rest = n;
    ids.forEach((id) => { a[id] = (rest % 3) + 1; rest = Math.floor(rest / 3); });
    assert.equal(engine.computeTier(CONFIG, a).level, Math.max(...Object.values(a)));
  }
});

test('tier rule: missing or out-of-range answers are reported, not guessed', () => {
  const t = engine.computeTier(CONFIG, { audience: 2, money: 7 });
  assert.equal(t.complete, false);
  assert.equal(t.level, 2);
  assert.ok(t.missing.includes('money'));
  assert.equal(t.missing.length, CONFIG.criteria.length - 1);
});

// ---------------------------------------------------------------------------
// Advice table: every cell, against the Expert Review Pack v0.3 (table 5)
// ---------------------------------------------------------------------------

// [advised, alternative] for each main question at levels 1, 2 and 3.
const EXPECTED = {
  value: [['M1', 'M2'], ['M1', 'M2'], ['M1', 'M2']],
  usability: [['M2', 'M3'], ['M2', 'M3'], ['M2', null]],
  workflow: [['M3', null], ['M3', null], ['M2', 'M3']],
  feasibility: [['M4', 'M3'], ['M4', null], ['M4', null]],
  integration: [['M5', null], ['M5', null], ['M5', 'M4']],
};

for (const [q, row] of Object.entries(EXPECTED)) {
  row.forEach(([advised, alternative], i) => {
    const level = i + 1;
    test('advice cell ' + q + ' at level ' + level + ' is ' + advised + (alternative ? ' or ' + alternative : ''), () => {
      const cell = CONFIG.advice[q][String(level)];
      assert.equal(cell.advised, advised);
      assert.equal(cell.alternative, alternative);
      const a = engine.getAdvice(CONFIG, q, level);
      assert.equal(a.advised.id, advised);
      assert.equal(a.alternative ? a.alternative.id : null, alternative);
      assert.equal(a.dataRule, cell.dataRule);
    });
  });
}

test('advice cell data conditions from table 5 are kept', () => {
  assert.match(CONFIG.advice.workflow['2'].dataRule, /masked data only/i);
  assert.match(CONFIG.advice.workflow['3'].dataRule, /made-up data on a separate setup/i);
});

// ---------------------------------------------------------------------------
// Three made-up examples, end to end
// ---------------------------------------------------------------------------

/** Run the whole flow for one example and return the record. */
function runExample(levels, question, option) {
  const st = {
    now: '2026-12-22T00:00:00.000Z',
    initiative: { title: 'Example', description: '', kind: 'Project' },
    answers: levels,
    mainQuestion: question,
    choice: { option, reason: 'Follows the advice table.' },
    checklists: {},
  };
  return engine.buildRecord(CONFIG, st);
}

test('example: staff leave-request form (level 1, workflow) gives a low-code build', () => {
  const { record, problems } = runExample(answers(1), 'workflow', 'advised');
  assert.deepEqual(problems, []);
  assert.equal(record.risk.level, 1);
  assert.equal(record.risk.tier, 'Tier 1');
  assert.equal(record.advice.advised.id, 'M3');
  assert.equal(record.prototypeChoice.type.id, 'M3');
  assert.match(record.risk.tierRequires, /self-check/);
});

test('example: live exchange rates shown in the app (level 2, integration) gives a connection test', () => {
  const lv = answers(1, { audience: 2, sharing: 2, systems: 2 });
  const { record, problems } = runExample(lv, 'integration', 'advised');
  assert.deepEqual(problems, []);
  assert.equal(record.risk.level, 2);
  assert.deepEqual(record.risk.setBy, ['Who uses it', 'Sharing data with outside parties', 'Number of systems involved']);
  assert.equal(record.advice.advised.id, 'M5');
  assert.equal(record.advice.alternative, null);
});

test('example: savings goal that moves money automatically (level 3, value) gives a sketch or mock-up', () => {
  const lv = answers(1, { audience: 3, customerData: 2, money: 3, systems: 2 });
  const { record, problems } = runExample(lv, 'value', 'alternative');
  assert.deepEqual(problems, []);
  assert.equal(record.risk.level, 3);
  assert.equal(record.risk.tier, 'Tier 3');
  assert.equal(record.advice.advised.id, 'M1');
  assert.equal(record.advice.alternative.id, 'M2');
  assert.equal(record.prototypeChoice.type.id, 'M2');
  assert.match(record.risk.tierRequires, /committee review before any build/i);
});

test('record: "other" type needs a reason; markdown export carries the record', () => {
  const st = { initiative: { title: 'Example' }, answers: answers(1), mainQuestion: 'value', choice: { option: 'other', otherType: 'M3', reason: ' ' } };
  const { problems } = engine.buildRecord(CONFIG, st);
  assert.ok(problems.some((p) => /reason for departing/i.test(p)));
  st.choice.reason = 'A working build is needed to test the form.';
  const { record, problems: p2 } = engine.buildRecord(CONFIG, st);
  assert.deepEqual(p2, []);
  assert.equal(record.prototypeChoice.followsAdvice, false);
  const md = engine.recordToMarkdown(CONFIG, record);
  assert.match(md, /^# Example/);
  assert.match(md, /CP5: Systems, risk and controls review/);
  assert.match(md, /BSP Circular No\. 1203 \(2024\)/);
});

// ---------------------------------------------------------------------------
// Invalid configurations are rejected with clear messages
// ---------------------------------------------------------------------------

const INVALID = [
  ['not an object', () => [], /must be a JSON object/],
  ['missing metadata', (c) => { delete c.metadata; }, /^metadata: is required/],
  ['version not semantic', (c) => { c.metadata.version = 'v1'; }, /metadata\.version: must be a semantic version/],
  ['missing advice cell', (c) => { delete c.advice.workflow['2']; }, /advice\.workflow\.2: is missing/],
  ['unknown advised type', (c) => { c.advice.value['1'].advised = 'M9'; }, /advice\.value\.1\.advised/],
  ['alternative equal to advised', (c) => { c.advice.value['1'].alternative = 'M1'; }, /must differ from the advised type/],
  ['control point at an unknown gate', (c) => { c.controlPoints[2].gate = 'nowhere'; }, /controlPoints\[2\]\.gate/],
  ['duplicate prototype type id', (c) => { c.prototypeTypes[1].id = 'M1'; }, /duplicate id "M1"/],
  ['criterion missing a level', (c) => { c.criteria[0].levels.pop(); }, /criteria\[0\]\.levels: must describe level 3/],
  ['levels not consecutive', (c) => { c.levels[2].value = 4; }, /levels\[2\]\.value: must be 3/],
  ['tier rule other than max', (c) => { c.tierRule.method = 'average'; }, /tierRule\.method/],
  ['no prototype-choice control point', (c) => { c.controlPoints[0].recordedIn = 'checklist'; }, /exactly one control point/],
  ['select field without options', (c) => { delete c.controlPoints[3].fields[0].options; }, /needs at least two text options/],
  ['advice row for an unknown question', (c) => { c.advice.extra = {}; }, /advice\.extra: is not a main question id/],
  ['control point field id clashes with a step record field', (c) => { c.controlPoints[1].fields[0].id = 'decision'; }, /already a step record field/],
  ['unknown top-level key', (c) => { c.gate = []; }, /^gate: is not a known setting/],
];

for (const [name, breakIt, expected] of INVALID) {
  test('invalid config rejected: ' + name, () => {
    let c = copy();
    const replaced = breakIt(c);
    if (replaced !== undefined) c = replaced;
    const r = engine.validateConfig(c);
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => expected.test(e)), 'expected ' + expected + ' in:\n' + r.errors.join('\n'));
  });
}

test('a bank may set its own levels and main questions (four levels, a new question)', () => {
  const c = copy();
  c.levels.push({ value: 4, label: 'Level 4 (critical)' });
  c.criteria.forEach((cr) => cr.levels.push({ level: 4, label: 'Critical case' }));
  c.tiers.push({ level: 4, name: 'Tier 4', when: 'Any level 4.', requires: 'Board-level review.' });
  c.mainQuestions.push({ id: 'compliance', label: 'Compliance', asks: 'Does it meet the rules?' });
  c.advice.compliance = {};
  [1, 2, 3, 4].forEach((v) => {
    c.advice.compliance[String(v)] = { advised: 'M2', alternative: null, dataRule: 'Example data only.' };
    Object.keys(c.advice).forEach((q) => { if (!c.advice[q][String(v)]) c.advice[q][String(v)] = { advised: 'M1', alternative: null, dataRule: 'None.' }; });
  });
  assert.deepEqual(engine.validateConfig(c).errors, []);
  assert.equal(engine.computeTier(c, { audience: 4, customerData: 1, money: 1, sharing: 1, systems: 1 }).tier.name, 'Tier 4');
});

// ---------------------------------------------------------------------------
// Sensitive-content scanner
// ---------------------------------------------------------------------------

test('scanner: built-in checks find emails, phone numbers and long numbers', () => {
  // Built at run time so this file itself never contains a match.
  const email = 'someone' + '@' + 'example' + '.org';
  const phone = '+63 ' + '917 123 4567';
  const longNo = '1234' + '567890';
  const found = scanText(['a ' + email, 'b ' + phone, 'c ' + longNo].join('\n'), BUILTIN_CHECKS).map((f) => f.check);
  assert.ok(found.includes('email address'));
  assert.ok(found.includes('phone number'));
  assert.ok(found.includes('number of 10 or more digits'));
});

test('scanner: private terms match whole words; abbreviations match exact case; dates and versions pass', () => {
  const checks = termChecks(['# comment', 'Sample Lender', 'SLX']);
  assert.equal(checks.length, 2);
  assert.equal(scanText('Built for SAMPLE lender by the SLX team.', checks).length, 2);
  assert.equal(scanText('SLXA, xSLX and <script slx="a.js"> are not matches.', checks).length, 0);
  assert.equal(scanText('Version 0.3.0, released 2026-12-22, see doi 10.1145/1375761.1375762.', BUILTIN_CHECKS).length, 0);
});

test('scanner: terms files in UTF-8 with BOM and UTF-16 (LE and BE) decode the same', () => {
  const text = 'Sample Lender\r\nSLX\r\n';
  const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]);
  const be = Buffer.from(le); be.swap16();
  const bom8 = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text, 'utf8')]);
  for (const buf of [le, be, bom8, Buffer.from(text, 'utf8')]) {
    const terms = termChecks(decodeTermsFile(buf).split(/\r?\n/)).map((t) => t.term);
    assert.deepEqual(terms, ['Sample Lender', 'SLX']);
  }
});

test('CP1 records the first-approval decision as go ahead, on hold or stop', () => {
  const f = CONFIG.controlPoints.find((cp) => cp.id === 'CP1').fields.find((x) => x.id === 'firstDecision');
  assert.deepEqual(f.options, ['Go ahead', 'On hold', 'Stop']);
});
