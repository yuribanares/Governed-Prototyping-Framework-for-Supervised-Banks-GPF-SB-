// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Uly Alfred C. Bañares
//
// GPF-SB user application. Renders the whole flow from the framework
// configuration (window.GPFSB_CONFIG, or a framework.json the user loads),
// keeps the answers only in memory, and produces records as downloads or a
// print view. No storage, cookies or network calls are used.
//
// All text from a configuration is inserted with textContent (never
// innerHTML), because a forked configuration is untrusted input.

(function () {
  'use strict';

  const engine = window.GPFSB_ENGINE;
  const BUILT_IN = window.GPFSB_CONFIG;

  // ---------------------------------------------------------------------
  // State (in memory only)
  // ---------------------------------------------------------------------

  let cfg = BUILT_IN;
  let configSource = 'built-in';
  let state = freshState();

  function freshState() {
    return {
      initiative: { title: '', description: '', kind: '' },
      answers: {},
      mainQuestion: null,
      choice: { option: null, otherType: '', reason: '' },
      checklists: {},
    };
  }

  // ---------------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------------

  const $ = (id) => document.getElementById(id);

  /**
   * Create an element. attrs: plain attributes, plus `text` for textContent
   * and `on` for { event: handler }. Children may be nodes or strings.
   */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => el.addEventListener(ev, fn));
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    });
    children.flat().forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  const typeById = (id) => cfg.prototypeTypes.find((t) => t.id === id);
  const gateLabel = (id) => (cfg.gates.find((g) => g.id === id) || {}).label || id;
  const typeLabel = (t) => (t ? t.name + ' (' + t.id + ')' : 'none');

  /** Show a message box; `items` (optional) become a bulleted list. */
  function showMessage(el, kind, text, items) {
    clear(el);
    el.className = 'message ' + kind;
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.appendChild(h('p', { class: 'm0', text }));
    if (items && items.length) el.appendChild(h('ul', null, items.map((i) => h('li', { text: i }))));
  }

  // ---------------------------------------------------------------------
  // Rendering from the configuration
  // ---------------------------------------------------------------------

  function renderAll() {
    $('app-name').textContent = cfg.metadata.shortName;
    $('app-version').textContent = 'version ' + cfg.metadata.version;
    $('status-text').textContent = cfg.metadata.status;
    $('config-source').textContent = configSource;
    $('tier-rule').textContent = cfg.tierRule.text + ' ' + cfg.tierRule.judgeAs;
    $('bsp-note').textContent = cfg.bspNote || '';
    renderCriteria();
    renderQuestions();
    renderChecklists();
    renderDisclaimers();
    update();
  }

  function renderCriteria() {
    const box = clear($('criteria'));
    cfg.criteria.forEach((c) => {
      const helpId = 'help-' + c.id;
      const fs = h('fieldset', { 'aria-describedby': helpId },
        h('legend', { text: c.label }),
        h('p', { class: 'help', id: helpId, text: c.help }));
      c.levels.slice().sort((a, b) => a.level - b.level).forEach((l) => {
        const id = 'crit-' + c.id + '-' + l.level;
        fs.appendChild(h('div', { class: 'option' },
          h('input', { type: 'radio', id, name: 'crit-' + c.id, value: l.level, checked: state.answers[c.id] === l.level,
            on: { change: () => { state.answers[c.id] = l.level; update(); } } }),
          h('label', { for: id }, h('span', { class: 'lvl', text: 'Level ' + l.level + ': ' }), l.label)));
      });
      box.appendChild(fs);
    });
  }

  function renderQuestions() {
    const box = clear($('questions'));
    const fs = h('fieldset', null, h('legend', { text: 'Main question' }));
    cfg.mainQuestions.forEach((q) => {
      const id = 'q-' + q.id;
      fs.appendChild(h('div', { class: 'option' },
        h('input', { type: 'radio', id, name: 'main-question', value: q.id, checked: state.mainQuestion === q.id,
          on: { change: () => { state.mainQuestion = q.id; update(); } } }),
        h('label', { for: id }, h('span', { class: 'lvl', text: q.label + ': ' }), q.asks,
          q.example ? h('span', { class: 'notes', text: ' Example (made up): ' + q.example }) : null)));
    });
    box.appendChild(fs);
  }

  /** Build one input for a record field; values go to `target[field.id]`. */
  function fieldInput(field, idPrefix, target) {
    const id = idPrefix + '-' + field.id;
    const onInput = (e) => { target[field.id] = e.target.value; };
    let input;
    if (field.type === 'textarea') {
      input = h('textarea', { id, rows: 2, on: { input: onInput } });
    } else if (field.type === 'date') {
      input = h('input', { type: 'date', id, on: { input: onInput, change: onInput } });
    } else if (field.type === 'select' || field.type === 'yesno' || field.type === 'prototypeType') {
      const opts = field.type === 'yesno'
        ? [['Yes', 'Yes'], ['No', 'No'], ['Not applicable', 'Not applicable']]
        : field.type === 'prototypeType'
          ? cfg.prototypeTypes.map((t) => [t.id, typeLabel(t)])
          : field.options.map((o) => [o, o]);
      input = h('select', { id, on: { change: onInput } },
        h('option', { value: '', text: 'Choose' }),
        opts.map(([v, t]) => h('option', { value: v, text: t })));
    } else {
      input = h('input', { type: 'text', id, on: { input: onInput } });
    }
    if (target[field.id]) input.value = target[field.id];
    return h('div', { class: 'field' }, h('label', { for: id, text: field.label }), input);
  }

  function renderChecklists() {
    const box = clear($('checklists'));
    cfg.controlPoints.filter((cp) => cp.recordedIn === 'checklist').forEach((cp) => {
      const entry = state.checklists[cp.id] || (state.checklists[cp.id] = { done: false, fields: {} });
      const hId = 'cp-h-' + cp.id;
      const doneId = 'cp-done-' + cp.id;
      const refs = cp.bsp.references.length ? ' (' + cp.bsp.references.join('; ') + ')' : '';
      box.appendChild(h('section', { class: 'cp', 'aria-labelledby': hId },
        h('h3', { id: hId, text: cp.id + ': ' + gateLabel(cp.gate) }),
        h('p', { class: 'meta' }, h('strong', { text: 'Check: ' }), cp.check),
        h('p', { class: 'meta' }, h('strong', { text: 'BSP area: ' }), cp.bsp.area + refs + '. ' + cp.bsp.why),
        h('div', { class: 'option check-done' },
          h('input', { type: 'checkbox', id: doneId, checked: entry.done, on: { change: (e) => { entry.done = e.target.checked; update(); } } }),
          h('label', { for: doneId, text: 'Check done at this gate' })),
        h('p', { class: 'field-label', text: 'Fields to record' }),
        cp.fields.concat(cfg.stepRecordFields).map((f) => fieldInput(f, 'cp-' + cp.id, entry.fields))));
    });
  }

  function renderDisclaimers() {
    const ul = clear($('disclaimers'));
    cfg.disclaimers.forEach((d) => ul.appendChild(h('li', { text: d })));
    if (cfg.bspNote) ul.appendChild(h('li', { text: cfg.bspNote }));
  }

  // ---------------------------------------------------------------------
  // Live updates: tier, advice, prototype choice and summary
  // ---------------------------------------------------------------------

  function update() {
    const t = engine.computeTier(cfg, state.answers);
    const q = cfg.mainQuestions.find((x) => x.id === state.mainQuestion);
    const advice = t.complete && q ? engine.getAdvice(cfg, q.id, t.level) : null;
    renderTier(t);
    renderAdvice(t, q, advice);
    renderChoice(advice);
    renderSummary(t, q, advice);
  }

  function setByText(t) {
    return t.setBy.map((id) => cfg.criteria.find((c) => c.id === id).label).join(', ');
  }

  function renderTier(t) {
    const box = clear($('tier-live'));
    if (!t.level) {
      box.className = 'tier-live tier-0';
      box.textContent = 'Answer the risk questions to see the tier.';
      return;
    }
    box.className = 'tier-live tier-' + Math.min(t.level, 3);
    const lead = t.complete ? '' : 'So far (' + t.missing.length + ' question(s) left): ';
    box.appendChild(document.createTextNode(lead + t.tier.name + ' (risk level ' + t.level + '), set by: ' + setByText(t) + '.'));
    box.appendChild(h('br'));
    box.appendChild(h('span', { class: 'normal', text: 'Requires: ' + t.tier.requires }));
  }

  function renderAdvice(t, q, advice) {
    const box = clear($('advice'));
    if (!advice) {
      box.appendChild(h('p', { class: 'hint', text: 'Answer all risk questions (step 2) and choose the main question (step 3) to see the advice.' }));
      return;
    }
    box.appendChild(h('dl', { class: 'advice-grid' },
      h('dt', { text: 'Advised type' }), h('dd', { id: 'advice-advised', text: typeLabel(advice.advised) }),
      h('dt', { text: 'Allowed alternative' }), h('dd', { id: 'advice-alternative', text: typeLabel(advice.alternative) }),
      h('dt', { text: 'Data rule' }), h('dd', { id: 'advice-data', text: advice.dataRule }),
      h('dt', { text: 'What the tier requires' }), h('dd', { id: 'advice-tier', text: t.tier.name + ': ' + t.tier.requires }),
      h('dt', { text: 'Why' }), h('dd', { text: q.label + ' at risk level ' + t.level + ', from the advice table.' })));
    const shown = [advice.advised, advice.alternative].filter(Boolean);
    box.appendChild(h('table', { class: 'types-table' },
      h('caption', { class: 'visually-hidden', text: 'The advised prototype types' }),
      h('thead', null, h('tr', null, ['Type', 'What it is', 'Data it may use'].map((x) => h('th', { scope: 'col', text: x })))),
      h('tbody', null, shown.map((ty) => h('tr', null, h('th', { scope: 'row', text: typeLabel(ty) }), h('td', { text: ty.whatItIs }), h('td', { text: ty.dataRule }))))));
    (cfg.adviceNotes || []).forEach((n) => box.appendChild(h('p', { class: 'notes', text: n })));
  }

  function renderChoice(advice) {
    const cp = cfg.controlPoints.find((x) => x.recordedIn === 'choice');
    $('choice-heading').textContent = cp.id + ' record: prototype choice (' + gateLabel(cp.gate) + ')';
    // Remember focus: this section is rebuilt, and keyboard users must not lose their place.
    const focusedId = document.activeElement && document.activeElement.id;
    const box = clear($('choice'));
    box.appendChild(h('p', { class: 'meta' }, h('strong', { text: 'Check: ' }), cp.check));
    box.appendChild(h('p', { class: 'meta' }, h('strong', { text: 'BSP area: ' }),
      cp.bsp.area + (cp.bsp.references.length ? ' (' + cp.bsp.references.join('; ') + ')' : '') + '. ' + cp.bsp.why));
    if (!advice) {
      box.appendChild(h('p', { class: 'hint', text: 'The choice opens once the advice is shown (step 4).' }));
      return;
    }
    // Drop a choice that no longer fits the current advice cell.
    if (state.choice.option === 'alternative' && !advice.alternative) state.choice.option = null;

    const c = state.choice;
    const opt = (value, label, disabled) => {
      const id = 'choice-' + value;
      return h('div', { class: 'option' + (disabled ? ' disabled' : '') },
        h('input', { type: 'radio', id, name: 'choice', value, checked: c.option === value, disabled,
          on: { change: () => { c.option = value; renderChoice(advice); renderSummaryFromState(); } } }),
        h('label', { for: id, text: label }));
    };
    box.appendChild(h('fieldset', null, h('legend', { text: 'Chosen type' }),
      opt('advised', 'Advised: ' + typeLabel(advice.advised), false),
      opt('alternative', advice.alternative ? 'Allowed alternative: ' + typeLabel(advice.alternative) : 'Allowed alternative: none for this cell', !advice.alternative),
      opt('other', 'Other type (departs from the advice; the reason is required)', false)));

    if (c.option === 'other') {
      const sel = h('select', { id: 'choice-other-type', 'aria-required': 'true', on: { change: (e) => { c.otherType = e.target.value; renderSummaryFromState(); } } },
        h('option', { value: '', text: 'Choose' }),
        cfg.prototypeTypes.map((t) => h('option', { value: t.id, text: typeLabel(t) })));
      sel.value = c.otherType || '';
      box.appendChild(h('div', { class: 'field' }, h('label', { for: 'choice-other-type', text: 'Which other type' }), sel));
    }
    const reasonLabel = c.option === 'other' ? 'Reason for departing from the advice (required)' : 'Reason for the choice (required)';
    const reason = h('textarea', { id: 'choice-reason', rows: 3, 'aria-required': 'true', 'aria-describedby': 'confidential-warning',
      on: { input: (e) => { c.reason = e.target.value; } } });
    reason.value = c.reason || '';
    box.appendChild(h('div', { class: 'field' }, h('label', { for: 'choice-reason', text: reasonLabel }), reason));
    if (focusedId && focusedId.startsWith('choice-') && $(focusedId)) $(focusedId).focus();
  }

  function renderSummaryFromState() {
    const t = engine.computeTier(cfg, state.answers);
    const q = cfg.mainQuestions.find((x) => x.id === state.mainQuestion);
    renderSummary(t, q, t.complete && q ? engine.getAdvice(cfg, q.id, t.level) : null);
  }

  function renderSummary(t, q, advice) {
    const dl = clear($('summary'));
    const row = (k, v, id) => { dl.appendChild(h('dt', { text: k })); dl.appendChild(h('dd', { id, text: v })); };
    row('Tier', t.level ? (t.complete ? '' : 'so far: ') + t.tier.name + ' (level ' + t.level + ')' : 'not yet set', 'sum-tier');
    row('Set by', t.level ? setByText(t) : '-', 'sum-setby');
    row('Main question', q ? q.label : 'not chosen', 'sum-question');
    row('Advised type', advice ? typeLabel(advice.advised) : '-', 'sum-advised');
    row('Alternative', advice ? typeLabel(advice.alternative) : '-', 'sum-alt');
    const c = state.choice;
    const chosen = !advice ? null
      : c.option === 'advised' ? advice.advised
        : c.option === 'alternative' ? advice.alternative
          : c.option === 'other' ? typeById(c.otherType) : null;
    row('Chosen type', chosen ? typeLabel(chosen) + (c.option === 'other' ? ' (other)' : '') : '-', 'sum-chosen');
    const cps = cfg.controlPoints.filter((x) => x.recordedIn === 'checklist');
    const done = cps.filter((x) => (state.checklists[x.id] || {}).done).length;
    row('Checks done', done + ' of ' + cps.length, 'sum-checks');
  }

  // ---------------------------------------------------------------------
  // Outputs: JSON, Markdown and print
  // ---------------------------------------------------------------------

  function currentRecord() {
    return engine.buildRecord(cfg, Object.assign({ configSource }, state));
  }

  /** Validate before export; show problems and return null if blocked. */
  function recordOrProblems() {
    const { record, problems } = currentRecord();
    const msg = $('export-message');
    if (problems.length) {
      showMessage(msg, 'error', 'The record is not complete yet:', problems);
      return null;
    }
    return record;
  }

  function fileStem(record) {
    const slug = record.initiative.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'initiative';
    return 'gpfsb-record-' + slug + '-' + record.createdAt.slice(0, 10);
  }

  /** Offer text as a file download. Blob URLs are local; nothing is sent. */
  function download(filename, mime, text) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = h('a', { href: url, download: filename, hidden: true });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    const r = recordOrProblems();
    if (!r) return;
    download(fileStem(r) + '.json', 'application/json', JSON.stringify(r, null, 2) + '\n');
    showMessage($('export-message'), 'ok', 'JSON record downloaded.');
  }

  function exportMarkdown() {
    const r = recordOrProblems();
    if (!r) return;
    download(fileStem(r) + '.md', 'text/markdown', engine.recordToMarkdown(cfg, r));
    showMessage($('export-message'), 'ok', 'Markdown record downloaded.');
  }

  /** Fill the print-only section from the record, then open the print dialog. */
  function printView() {
    const r = recordOrProblems();
    if (!r) return;
    const box = clear($('print-record'));
    const table = (head, rows) => h('table', null,
      h('thead', null, h('tr', null, head.map((x) => h('th', { text: x })))),
      h('tbody', null, rows.map((cells) => h('tr', null, cells.map((x) => h('td', { text: x === null || x === '' ? '-' : String(x) }))))));
    box.appendChild(h('h1', { text: r.initiative.title }));
    box.appendChild(h('p', { text: r.framework.status }));
    box.appendChild(h('p', { text: r.framework.name + ', version ' + r.framework.version + '. Configuration: ' + r.framework.configSource + '. Created: ' + r.createdAt }));
    box.appendChild(h('h2', { text: 'Risk level' }));
    box.appendChild(table(['Criterion', 'Level', 'Meaning'], r.risk.answers.map((a) => [a.criterion, a.level, a.meaning])));
    box.appendChild(h('p', { text: r.risk.tier + ' (risk level ' + r.risk.level + '), set by: ' + r.risk.setBy.join(', ') + '. Requires: ' + r.risk.tierRequires }));
    box.appendChild(h('h2', { text: 'Main question and advice' }));
    box.appendChild(table(['Main question', 'Advised', 'Alternative', 'Data rule'], [[r.mainQuestion, typeLabel(r.advice.advised), typeLabel(r.advice.alternative), r.advice.dataRule]]));
    const pc = r.prototypeChoice;
    box.appendChild(h('h2', { text: pc.controlPoint + ': prototype choice (' + pc.gate + ')' }));
    box.appendChild(table(['Chosen type', 'Option', 'Follows advice', 'Reason'], [[typeLabel(pc.type), pc.option, pc.followsAdvice ? 'yes' : 'no', pc.reason]]));
    box.appendChild(h('h2', { text: 'Control point checklists' }));
    r.controlPoints.forEach((cp) => {
      box.appendChild(h('div', { class: 'cp-block' },
        h('h3', { text: cp.id + ': ' + cp.gate + (cp.checkDone ? ' (check done)' : ' (check not done)') }),
        h('p', { text: 'Check: ' + cp.check + ' BSP area: ' + cp.bspArea + (cp.bspReferences.length ? ' (' + cp.bspReferences.join('; ') + ')' : '') + '.' }),
        table(['Field', 'Value'], cp.fields.map((f) => [f.label, f.value]))));
    });
    box.appendChild(h('h2', { text: 'Disclaimers' }));
    box.appendChild(h('ul', null, r.disclaimers.map((d) => h('li', { text: d }))));
    window.print();
  }

  // ---------------------------------------------------------------------
  // Loading another configuration (a forked framework.json)
  // ---------------------------------------------------------------------

  function loadConfigFile(file) {
    const msg = $('config-message');
    if (!file) return;
    // Refuse very large files before reading them (a real configuration is a few tens of KB).
    if (file.size > engine.MAX_CONFIG_BYTES) {
      showMessage(msg, 'error', 'Rejected: "' + file.name + '" is larger than 1 MB. The current configuration is unchanged.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => showMessage(msg, 'error', 'The file could not be read.');
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result));
      } catch (e) {
        showMessage(msg, 'error', 'Rejected: "' + file.name + '" is not valid JSON (' + e.message + '). The current configuration is unchanged.');
        return;
      }
      const result = engine.validateConfig(parsed);
      if (!result.ok) {
        showMessage(msg, 'error', 'Rejected: "' + file.name + '" is not a valid GPF-SB configuration (' + result.errors.length + ' problem(s)). The current configuration is unchanged.', result.errors.slice(0, 20));
        return;
      }
      cfg = parsed;
      configSource = file.name;
      state = freshState();
      resetBasicFields();
      renderAll();
      showMessage(msg, 'ok', 'Loaded "' + file.name + '": ' + cfg.metadata.shortName + ' ' + cfg.metadata.version + '. The form was cleared.');
    };
    reader.readAsText(file);
  }

  function resetBasicFields() {
    ['init-title', 'init-description', 'init-kind'].forEach((id) => { $(id).value = ''; });
    clear($('export-message'));
  }

  // ---------------------------------------------------------------------
  // Start-up
  // ---------------------------------------------------------------------

  function init() {
    if (!engine || !BUILT_IN) {
      document.body.prepend(h('p', { class: 'message error', role: 'alert', text: 'The app files are incomplete: framework.config.js or engine.js is missing.' }));
      return;
    }
    const check = engine.validateConfig(BUILT_IN);
    if (!check.ok) {
      showMessage($('config-message'), 'error', 'The built-in configuration is invalid. Run node tools/validate-config.mjs.', check.errors);
      return;
    }
    $('init-title').addEventListener('input', (e) => { state.initiative.title = e.target.value; });
    $('init-description').addEventListener('input', (e) => { state.initiative.description = e.target.value; });
    $('init-kind').addEventListener('change', (e) => { state.initiative.kind = e.target.value; });
    $('export-json').addEventListener('click', exportJson);
    $('export-md').addEventListener('click', exportMarkdown);
    $('print').addEventListener('click', printView);
    $('flow').addEventListener('submit', (e) => e.preventDefault());
    $('config-file').addEventListener('change', (e) => { loadConfigFile(e.target.files[0]); e.target.value = ''; });
    $('config-reset').addEventListener('click', () => {
      cfg = BUILT_IN;
      configSource = 'built-in';
      state = freshState();
      resetBasicFields();
      renderAll();
      showMessage($('config-message'), 'ok', 'Using the built-in configuration. The form was cleared.');
    });
    renderAll();
  }

  init();
})();
