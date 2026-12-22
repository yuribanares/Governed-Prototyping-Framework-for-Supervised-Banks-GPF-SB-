// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// GPF-SB engine: the framework logic shared by the browser app, the
// command-line validator and the tests. It is a classic script (not an ES
// module) so that it loads from file:// in a browser, and it also works with
// Node's require(). It has no dependencies and touches no network or storage.
//
// Public API (window.GPFSB_ENGINE in the browser, module.exports in Node):
//   validateConfig(cfg)              -> { ok, errors[] }
//   computeTier(cfg, answers)        -> { level, tier, setBy[], complete, missing[] }
//   getAdvice(cfg, questionId, level)-> { advised, alternative, dataRule } with type objects
//   buildRecord(cfg, state)          -> { record, problems[] }
//   recordToMarkdown(cfg, record)    -> string
//   toConfigScript(cfg)              -> contents of app/framework.config.js

(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GPFSB_ENGINE = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------

  const FIELD_TYPES = ['text', 'textarea', 'date', 'select', 'yesno', 'prototypeType'];
  const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
  const ID = /^[A-Za-z][A-Za-z0-9_-]*$/;

  // Top-level keys a configuration may have (the schema's property list).
  const TOP_LEVEL_KEYS = ['$schema', 'metadata', 'principles', 'gates', 'levels', 'criteria', 'tierRule', 'tiers',
    'mainQuestions', 'prototypeTypes', 'advice', 'adviceNotes', 'controlPoints', 'stepRecordFields', 'bspNote', 'disclaimers'];

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isStr = (v) => typeof v === 'string' && v.trim().length > 0;

  /** Find an item by id in an array of objects (returns undefined if absent). */
  const byId = (list, id) => (Array.isArray(list) ? list.find((x) => x && x.id === id) : undefined);

  // ---------------------------------------------------------------------
  // Validation
  //
  // A hand-rolled check of every rule that config/framework.schema.json
  // expresses, plus the cross-reference rules a JSON Schema cannot express
  // (for example, that every advice cell names a known prototype type).
  // Messages are written for a person editing the file, with a JSON path.
  // ---------------------------------------------------------------------

  function validateConfig(cfg) {
    const errors = [];
    const err = (path, msg) => errors.push(path + ': ' + msg);

    if (!isObj(cfg)) {
      return { ok: false, errors: ['(root): the configuration must be a JSON object'] };
    }

    // Checks that an array exists, is non-empty, and has unique string ids.
    function idList(path, list, minItems) {
      if (!Array.isArray(list) || list.length < (minItems || 1)) {
        err(path, 'must be a list with at least ' + (minItems || 1) + ' item(s)');
        return false;
      }
      const seen = new Set();
      list.forEach((item, i) => {
        if (!isObj(item)) return err(path + '[' + i + ']', 'must be an object');
        if (!isStr(item.id) || !ID.test(item.id)) {
          err(path + '[' + i + '].id', 'must be a short id of letters, digits, "-" or "_", starting with a letter');
        } else if (seen.has(item.id)) {
          err(path + '[' + i + '].id', 'duplicate id "' + item.id + '"');
        } else {
          seen.add(item.id);
        }
      });
      return true;
    }

    // Checks that each named key of obj is a non-empty string.
    function strings(path, obj, keys) {
      keys.forEach((k) => {
        if (!isStr(obj[k])) err(path + '.' + k, 'must be a non-empty text');
      });
    }

    // Checks a list of record fields (used by control points and step records).
    function fieldList(path, list) {
      if (!idList(path, list, 1)) return;
      list.forEach((f, i) => {
        if (!isObj(f)) return;
        const p = path + '[' + i + ']';
        strings(p, f, ['label']);
        if (!FIELD_TYPES.includes(f.type)) {
          err(p + '.type', 'must be one of: ' + FIELD_TYPES.join(', '));
        }
        if (f.type === 'select' && (!Array.isArray(f.options) || f.options.length < 2 || !f.options.every(isStr))) {
          err(p + '.options', 'a "select" field needs at least two text options');
        }
      });
    }

    // --- unknown top-level keys (often a typo, such as "gate" for "gates") --
    Object.keys(cfg).forEach((k) => {
      if (!TOP_LEVEL_KEYS.includes(k)) err(k, 'is not a known setting (allowed: ' + TOP_LEVEL_KEYS.slice(1).join(', ') + ')');
    });

    // --- metadata --------------------------------------------------------
    if (!isObj(cfg.metadata)) {
      err('metadata', 'is required and must be an object');
    } else {
      strings('metadata', cfg.metadata, ['name', 'shortName', 'version', 'status']);
      if (isStr(cfg.metadata.version) && !SEMVER.test(cfg.metadata.version)) {
        err('metadata.version', 'must be a semantic version such as 0.3.0');
      }
    }

    // --- principles (optional, but well formed if present) ---------------
    if (cfg.principles !== undefined && idList('principles', cfg.principles, 1)) {
      cfg.principles.forEach((p, i) => isObj(p) && strings('principles[' + i + ']', p, ['title', 'text']));
    }

    // --- gates -----------------------------------------------------------
    if (idList('gates', cfg.gates, 1)) {
      cfg.gates.forEach((g, i) => isObj(g) && strings('gates[' + i + ']', g, ['label']));
    }

    // --- levels: consecutive whole numbers starting at 1 ----------------
    let levelValues = [];
    if (!Array.isArray(cfg.levels) || cfg.levels.length < 2) {
      err('levels', 'must be a list of at least two levels');
    } else {
      cfg.levels.forEach((l, i) => {
        if (!isObj(l)) return err('levels[' + i + ']', 'must be an object');
        if (l.value !== i + 1) err('levels[' + i + '].value', 'must be ' + (i + 1) + ' (levels run 1, 2, 3 and so on)');
        strings('levels[' + i + ']', l, ['label']);
      });
      levelValues = cfg.levels.map((l, i) => i + 1);
    }

    // --- criteria: each must label every level exactly once -------------
    if (idList('criteria', cfg.criteria, 1)) {
      cfg.criteria.forEach((c, i) => {
        if (!isObj(c)) return;
        const p = 'criteria[' + i + ']';
        strings(p, c, ['label', 'help']);
        if (!Array.isArray(c.levels)) return err(p + '.levels', 'must be a list');
        const got = c.levels.map((l) => (isObj(l) ? l.level : undefined));
        levelValues.forEach((v) => {
          if (got.filter((x) => x === v).length !== 1) err(p + '.levels', 'must describe level ' + v + ' exactly once');
        });
        c.levels.forEach((l, j) => {
          if (!isObj(l)) return err(p + '.levels[' + j + ']', 'must be an object');
          if (!levelValues.includes(l.level)) err(p + '.levels[' + j + '].level', 'is not a defined level');
          strings(p + '.levels[' + j + ']', l, ['label']);
        });
      });
    }

    // --- tier rule and tiers --------------------------------------------
    if (!isObj(cfg.tierRule)) {
      err('tierRule', 'is required and must be an object');
    } else {
      if (cfg.tierRule.method !== 'max') err('tierRule.method', 'must be "max" (the tier is the highest level on any criterion)');
      strings('tierRule', cfg.tierRule, ['text', 'judgeAs']);
    }
    if (!Array.isArray(cfg.tiers)) {
      err('tiers', 'must be a list with one tier for each level');
    } else {
      levelValues.forEach((v) => {
        const t = cfg.tiers.filter((x) => isObj(x) && x.level === v);
        if (t.length !== 1) err('tiers', 'must have exactly one tier for level ' + v);
      });
      cfg.tiers.forEach((t, i) => isObj(t) && strings('tiers[' + i + ']', t, ['name', 'when', 'requires']));
    }

    // --- main questions and prototype types ------------------------------
    if (idList('mainQuestions', cfg.mainQuestions, 1)) {
      cfg.mainQuestions.forEach((q, i) => isObj(q) && strings('mainQuestions[' + i + ']', q, ['label', 'asks']));
    }
    if (idList('prototypeTypes', cfg.prototypeTypes, 1)) {
      cfg.prototypeTypes.forEach((t, i) => {
        if (!isObj(t)) return;
        const p = 'prototypeTypes[' + i + ']';
        strings(p, t, ['name', 'shortName', 'whatItIs', 'bestForText', 'dataRule']);
        if (t.bestFor !== undefined && !byId(cfg.mainQuestions, t.bestFor)) {
          err(p + '.bestFor', 'must be the id of a main question');
        }
      });
    }

    // --- advice matrix: one cell for every main question x level ---------
    if (!isObj(cfg.advice)) {
      err('advice', 'is required and must be an object keyed by main question id');
    } else if (Array.isArray(cfg.mainQuestions)) {
      const qIds = cfg.mainQuestions.filter(isObj).map((q) => q.id);
      Object.keys(cfg.advice).forEach((k) => {
        if (!qIds.includes(k)) err('advice.' + k, 'is not a main question id');
      });
      qIds.forEach((q) => {
        const row = cfg.advice[q];
        if (!isObj(row)) return err('advice.' + q, 'is missing (each main question needs a row)');
        Object.keys(row).forEach((lv) => {
          if (!levelValues.includes(Number(lv))) err('advice.' + q + '.' + lv, 'is not a defined level');
        });
        levelValues.forEach((v) => {
          const p = 'advice.' + q + '.' + v;
          const cell = row[String(v)];
          if (!isObj(cell)) return err(p, 'is missing (each level needs a cell)');
          if (!byId(cfg.prototypeTypes, cell.advised)) err(p + '.advised', 'must be the id of a prototype type');
          if (cell.alternative !== null && cell.alternative !== undefined) {
            if (!byId(cfg.prototypeTypes, cell.alternative)) err(p + '.alternative', 'must be a prototype type id or null');
            else if (cell.alternative === cell.advised) err(p + '.alternative', 'must differ from the advised type');
          }
          if (!isStr(cell.dataRule)) err(p + '.dataRule', 'must be a non-empty text');
        });
      });
    }

    // --- control points --------------------------------------------------
    if (idList('controlPoints', cfg.controlPoints, 1)) {
      let choiceCount = 0;
      cfg.controlPoints.forEach((cp, i) => {
        if (!isObj(cp)) return;
        const p = 'controlPoints[' + i + ']';
        strings(p, cp, ['check']);
        if (!byId(cfg.gates, cp.gate)) err(p + '.gate', 'must be the id of a gate');
        if (cp.recordedIn === 'choice') choiceCount += 1;
        else if (cp.recordedIn !== 'checklist') err(p + '.recordedIn', 'must be "choice" or "checklist"');
        if (!isObj(cp.bsp)) {
          err(p + '.bsp', 'is required (the regulatory area this point supports)');
        } else {
          strings(p + '.bsp', cp.bsp, ['area', 'why']);
          if (!Array.isArray(cp.bsp.references) || !cp.bsp.references.every(isStr)) {
            err(p + '.bsp.references', 'must be a list of texts (it may be empty)');
          }
        }
        fieldList(p + '.fields', cp.fields);
        // A point's own field ids must not repeat the step record's ids (they share one form).
        if (Array.isArray(cp.fields) && Array.isArray(cfg.stepRecordFields)) {
          const common = cfg.stepRecordFields.filter(isObj).map((f) => f.id);
          cp.fields.filter(isObj).forEach((f, j) => {
            if (common.includes(f.id)) err(p + '.fields[' + j + '].id', '"' + f.id + '" is already a step record field; use another id');
          });
        }
      });
      if (choiceCount !== 1) {
        err('controlPoints', 'exactly one control point must have recordedIn "choice" (the prototype choice)');
      }
    }

    // --- step record fields and disclaimers ------------------------------
    fieldList('stepRecordFields', cfg.stepRecordFields);
    if (!Array.isArray(cfg.disclaimers) || cfg.disclaimers.length < 1 || !cfg.disclaimers.every(isStr)) {
      err('disclaimers', 'must be a list of at least one text');
    }

    return { ok: errors.length === 0, errors };
  }

  // ---------------------------------------------------------------------
  // Tier rule: the tier is the HIGHEST level reached on any criterion.
  // `answers` maps criterion id -> level number. Unanswered criteria are
  // listed in `missing`; the level shown is then provisional.
  // ---------------------------------------------------------------------

  function computeTier(cfg, answers) {
    const a = answers || {};
    const maxLevel = cfg.levels.length;
    const missing = [];
    let level = 0;
    cfg.criteria.forEach((c) => {
      const v = Number(a[c.id]);
      if (!Number.isInteger(v) || v < 1 || v > maxLevel) {
        missing.push(c.id);
      } else if (v > level) {
        level = v;
      }
    });
    // Every criterion that reached the highest level "sets" the tier.
    const setBy = level === 0 ? [] : cfg.criteria.filter((c) => Number(a[c.id]) === level).map((c) => c.id);
    const tier = cfg.tiers.find((t) => t.level === level) || null;
    return { level: level || null, tier, setBy, complete: missing.length === 0, missing };
  }

  // ---------------------------------------------------------------------
  // Advice look-up for one main question at one level.
  // ---------------------------------------------------------------------

  function getAdvice(cfg, questionId, level) {
    const row = cfg.advice[questionId];
    const cell = row && row[String(level)];
    if (!cell) return null;
    return {
      advised: byId(cfg.prototypeTypes, cell.advised),
      alternative: cell.alternative ? byId(cfg.prototypeTypes, cell.alternative) : null,
      dataRule: cell.dataRule,
    };
  }

  // ---------------------------------------------------------------------
  // Build an initiative record from the app state.
  //
  // state = {
  //   configSource, initiative: { title, description, kind },
  //   answers: { criterionId: level }, mainQuestion,
  //   choice: { option: 'advised'|'alternative'|'other', otherType, reason },
  //   checklists: { CPx: { done: bool, fields: { id: value } } }
  // }
  // Returns the record and a list of problems that block export.
  // ---------------------------------------------------------------------

  function buildRecord(cfg, state) {
    const s = state || {};
    const problems = [];
    const init = s.initiative || {};
    if (!isStr(init.title)) problems.push('Give the initiative a short title (step 1).');

    const tierInfo = computeTier(cfg, s.answers);
    if (!tierInfo.complete) problems.push('Answer all ' + cfg.criteria.length + ' risk questions (step 2).');

    const question = byId(cfg.mainQuestions, s.mainQuestion);
    if (!question) problems.push('Choose the main question (step 3).');

    const advice = tierInfo.complete && question ? getAdvice(cfg, question.id, tierInfo.level) : null;

    // Prototype choice (the control point recorded in the flow).
    const choice = s.choice || {};
    let chosenType = null;
    if (advice) {
      if (choice.option === 'advised') chosenType = advice.advised;
      else if (choice.option === 'alternative') {
        if (advice.alternative) chosenType = advice.alternative;
        else problems.push('There is no allowed alternative for this cell; choose "advised" or "other" (step 5).');
      } else if (choice.option === 'other') {
        chosenType = byId(cfg.prototypeTypes, choice.otherType) || null;
        if (!chosenType) problems.push('Choose which other prototype type will be used (step 5).');
      } else {
        problems.push('Record the chosen prototype type (step 5).');
      }
    }
    if (!isStr(choice.reason)) {
      problems.push(
        choice.option === 'other'
          ? 'Give the reason for departing from the advice; it is required (step 5).'
          : 'Give the reason for the choice (step 5).'
      );
    }

    const choicePoint = cfg.controlPoints.find((cp) => cp.recordedIn === 'choice');
    const gateLabel = (id) => (byId(cfg.gates, id) || {}).label || id;

    const typeRef = (t) => (t ? { id: t.id, name: t.name } : null);

    const record = {
      recordType: 'GPF-SB initiative record',
      framework: {
        name: cfg.metadata.name,
        version: cfg.metadata.version,
        status: cfg.metadata.status,
        configSource: s.configSource || 'built-in',
      },
      createdAt: s.now || new Date().toISOString(),
      initiative: {
        title: (init.title || '').trim(),
        description: (init.description || '').trim(),
        kind: init.kind || '',
      },
      risk: {
        answers: cfg.criteria.map((c) => {
          const v = Number((s.answers || {})[c.id]) || null;
          const lv = v ? c.levels.find((l) => l.level === v) : null;
          return { criterion: c.label, level: v, meaning: lv ? lv.label : '' };
        }),
        level: tierInfo.level,
        tier: tierInfo.tier ? tierInfo.tier.name : null,
        setBy: tierInfo.setBy.map((id) => byId(cfg.criteria, id).label),
        tierRequires: tierInfo.tier ? tierInfo.tier.requires : null,
      },
      mainQuestion: question ? question.label : null,
      advice: advice
        ? { advised: typeRef(advice.advised), alternative: typeRef(advice.alternative), dataRule: advice.dataRule }
        : null,
      prototypeChoice: {
        controlPoint: choicePoint ? choicePoint.id : null,
        gate: choicePoint ? gateLabel(choicePoint.gate) : null,
        option: choice.option || null,
        type: typeRef(chosenType),
        followsAdvice: choice.option === 'advised' || choice.option === 'alternative',
        reason: (choice.reason || '').trim(),
      },
      controlPoints: cfg.controlPoints
        .filter((cp) => cp.recordedIn === 'checklist')
        .map((cp) => {
          const entry = (s.checklists || {})[cp.id] || {};
          const values = entry.fields || {};
          const fields = cp.fields.concat(cfg.stepRecordFields).map((f) => ({
            label: f.label,
            value: f.type === 'prototypeType' ? (byId(cfg.prototypeTypes, values[f.id]) || {}).name || '' : values[f.id] || '',
          }));
          return {
            id: cp.id,
            gate: gateLabel(cp.gate),
            check: cp.check,
            bspArea: cp.bsp.area,
            bspReferences: cp.bsp.references.slice(),
            checkDone: Boolean(entry.done),
            fields,
          };
        }),
      disclaimers: cfg.disclaimers.slice(),
    };

    return { record, problems };
  }

  // ---------------------------------------------------------------------
  // Markdown rendering of a record (for download).
  // ---------------------------------------------------------------------

  /** Escape characters that would break a Markdown table cell or line. */
  function md(text) {
    return String(text === null || text === undefined || text === '' ? '-' : text)
      .replace(/\|/g, '\\|')
      .replace(/\r?\n/g, ' ');
  }

  function recordToMarkdown(cfg, r) {
    const L = [];
    L.push('# ' + md(r.initiative.title));
    L.push('');
    L.push('> ' + r.framework.status);
    L.push('');
    L.push('- Framework: ' + r.framework.name + ', version ' + r.framework.version + ' (configuration: ' + md(r.framework.configSource) + ')');
    L.push('- Record created: ' + r.createdAt);
    if (r.initiative.kind) L.push('- Program or project: ' + md(r.initiative.kind));
    if (r.initiative.description) L.push('- Description: ' + md(r.initiative.description));
    L.push('');
    L.push('## Risk level');
    L.push('');
    L.push('| Criterion | Level | Meaning |');
    L.push('|---|---|---|');
    r.risk.answers.forEach((a) => L.push('| ' + md(a.criterion) + ' | ' + md(a.level) + ' | ' + md(a.meaning) + ' |'));
    L.push('');
    L.push('- Risk level: ' + md(r.risk.level) + ' (' + md(r.risk.tier) + '), set by: ' + md(r.risk.setBy.join(', ')));
    L.push('- What the tier requires: ' + md(r.risk.tierRequires));
    L.push('');
    L.push('## Main question and advice');
    L.push('');
    L.push('- Main question: ' + md(r.mainQuestion));
    if (r.advice) {
      L.push('- Advised type: ' + md(r.advice.advised.name + ' (' + r.advice.advised.id + ')'));
      L.push('- Allowed alternative: ' + md(r.advice.alternative ? r.advice.alternative.name + ' (' + r.advice.alternative.id + ')' : 'none'));
      L.push('- Data rule: ' + md(r.advice.dataRule));
    }
    L.push('');
    const pc = r.prototypeChoice;
    L.push('## ' + md(pc.controlPoint) + ': prototype choice (' + md(pc.gate) + ')');
    L.push('');
    L.push('- Chosen type: ' + md(pc.type ? pc.type.name + ' (' + pc.type.id + ')' : null) + ' [' + md(pc.option) + ']');
    L.push('- Follows the advice: ' + (pc.followsAdvice ? 'yes' : 'no'));
    L.push('- Reason: ' + md(pc.reason));
    L.push('');
    L.push('## Control point checklists');
    r.controlPoints.forEach((cp) => {
      L.push('');
      L.push('### ' + cp.id + ': ' + md(cp.gate));
      L.push('');
      L.push('- Check: ' + md(cp.check));
      L.push('- BSP area: ' + md(cp.bspArea) + (cp.bspReferences.length ? ' (' + md(cp.bspReferences.join('; ')) + ')' : ''));
      L.push('- Check done: ' + (cp.checkDone ? 'yes' : 'no'));
      L.push('');
      L.push('| Field | Value |');
      L.push('|---|---|');
      cp.fields.forEach((f) => L.push('| ' + md(f.label) + ' | ' + md(f.value) + ' |'));
    });
    L.push('');
    L.push('## Disclaimers');
    L.push('');
    r.disclaimers.forEach((d) => L.push('- ' + d));
    if (cfg && cfg.bspNote) L.push('- ' + cfg.bspNote);
    L.push('');
    return L.join('\n');
  }

  // ---------------------------------------------------------------------
  // Generated browser config (app/framework.config.js). A script file is
  // used instead of fetching JSON because browsers block fetch on file://.
  // ---------------------------------------------------------------------

  function toConfigScript(cfg) {
    return (
      '// SPDX-License-Identifier: Apache-2.0\n' +
      '// GENERATED FILE: do not edit. Edit config/framework.json, then run\n' +
      '// `node tools/validate-config.mjs` to validate and regenerate it.\n' +
      'window.GPFSB_CONFIG = ' +
      JSON.stringify(cfg, null, 2) +
      ';\n'
    );
  }

  return { validateConfig, computeTier, getAdvice, buildRecord, recordToMarkdown, toConfigScript, FIELD_TYPES, TOP_LEVEL_KEYS, MAX_CONFIG_BYTES: 1000000 };
});
