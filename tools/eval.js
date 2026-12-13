/* Evaluation for the document-type classifier.

   Three systems, one split, so the comparison means something:

     1. shipped   — src/classify.js: weighted phrases + structural signals, with
                    abstention. This is what runs in the app.
     2. baseline  — the same phrases counted flat, no weights, no signals, no
                    abstention. The dumbest thing that could work.
     3. model     — a trained multinomial logistic regression over word unigrams,
                    bigrams and flags, retrained inside every fold.

   The split is grouped by template: all four variants of a document family land
   on the same side, every time. Splitting by document would put near-identical
   paraphrases in both halves and inflate the number — the mistake that made one
   last-cycle entry look far better than it was until it split by recording
   session instead.

   Run: node tools/eval.js   →  eval/report.json + the table below */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLASSES, classify } from '../src/classify.js';
import { lexiconScores } from '../src/lexicon.js';
import { trainModel, featurize, predict } from './trainlib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = JSON.parse(fs.readFileSync(path.join(here, '..', 'eval', 'corpus', 'docs.json'), 'utf8'));
const FOLDS = 5;

function assignFolds(k) {
  const templates = [...new Set(docs.map((d) => d.template))].sort();
  return new Map(templates.map((t, i) => [t, i % k]));
}

function emptyConfusion() {
  const m = {};
  for (const a of [...CLASSES, 'unsure']) {
    m[a] = {};
    for (const b of CLASSES) m[a][b] = 0;
  }
  return m;
}

function prf(conf) {
  const rows = {};
  for (const c of CLASSES) {
    let tp = 0, fp = 0, fn = 0;
    for (const [pred, row] of Object.entries(conf)) {
      for (const [truth, n] of Object.entries(row)) {
        if (pred === c && truth === c) tp += n;
        else if (pred === c && truth !== c) fp += n;
        else if (pred !== c && truth === c) fn += n;
      }
    }
    const p = tp + fp ? tp / (tp + fp) : 0;
    const r = tp + fn ? tp / (tp + fn) : 0;
    rows[c] = { precision: p, recall: r, f1: p + r ? (2 * p * r) / (p + r) : 0, support: tp + fn };
  }
  return rows;
}

/* One pass: every document gets the three systems' predictions from a fold its
   template never appeared in. */
function computeOOF() {
  const foldOf = assignFolds(FOLDS);
  const out = [];
  for (let f = 0; f < FOLDS; f += 1) {
    const train = docs.filter((d) => foldOf.get(d.template) !== f);
    const test = docs.filter((d) => foldOf.get(d.template) === f);
    const model = trainModel(train, { epochs: 900, lr: 0.6, l2: 0.02 });
    for (const d of test) {
      const c = classify(d.text);
      const lex = lexiconScores(d.text);
      const baseTop = Object.entries(lex).sort((a, b) => b[1] - a[1])[0];
      const mp = predict(featurize(d.text), model);
      out.push({
        doc: d,
        shipped: c.type,
        shippedTop: c.nearest,
        shippedScore: c.score,
        shippedMargin: c.margin,
        baseline: baseTop[1] > 0 ? baseTop[0] : 'other',
        model: mp.top
      });
    }
  }
  return out;
}

function summarize(oof, pick, { minScore = 0, minMargin = 0 } = {}) {
  const conf = emptyConfusion();
  let answered = 0;
  for (const r of oof) {
    let pred = pick(r);
    if (pred !== 'unsure' && (r.shippedScore < minScore || r.shippedMargin < minMargin)) pred = 'unsure';
    conf[pred][r.doc.class] += 1;
    if (pred !== 'unsure') answered += 1;
  }
  const total = oof.length;
  const correct = CLASSES.reduce((n, c) => n + conf[c][c], 0);
  const perClass = prf(conf);
  return {
    total,
    correct,
    accuracy: correct / total,
    answered,
    coverage: answered / total,
    accuracyOnAnswered: answered ? correct / answered : 0,
    macroF1: CLASSES.reduce((s, c) => s + perClass[c].f1, 0) / CLASSES.length,
    perClass,
    confusion: conf
  };
}

const oof = computeOOF();
/* The shipped rule abstains, so the raw comparison uses the classifier's own top
   choice for every document and the abstention is applied separately. Scoring
   the already-abstained label here would credit abstention as an error and make
   the comparison meaningless. */
const shippedRaw = summarize(oof, (r) => r.shippedTop, { minScore: 0, minMargin: 0 });
const shipped = summarize(oof, (r) => r.shippedTop, { minScore: 3, minMargin: 0.4 });
const baseline = summarize(oof, (r) => r.baseline);
const model = summarize(oof, (r) => r.model);

const sweep = [];
for (const minScore of [3, 5, 8]) {
  for (const minMargin of [0.25, 0.3, 0.4, 0.5]) {
    const r = summarize(oof, (x) => x.shippedTop, { minScore, minMargin });
    sweep.push({ minScore, minMargin, coverage: r.coverage, accuracyOnAnswered: r.accuracyOnAnswered, accuracy: r.accuracy });
  }
}

const worst = CLASSES.slice().sort((a, b) => shippedRaw.perClass[a].recall - shippedRaw.perClass[b].recall)[0];

const report = {
  generated_at: new Date().toISOString(),
  corpus: {
    documents: docs.length,
    templates: new Set(docs.map((d) => d.template)).size,
    by_class: Object.fromEntries(CLASSES.map((c) => [c, docs.filter((d) => d.class === c).length])),
    provenance: 'synthetic: 46 hand-written templates, 4 slot-filled variants each, generated deterministically by eval/gen.js'
  },
  split: { method: 'grouped by template', folds: FOLDS },
  systems: {
    shipped: { description: 'weighted phrases + structural signals, with abstention', raw: shippedRaw, with_abstention: shipped },
    baseline: { description: 'flat keyword counts, no signals, never abstains', result: baseline },
    trained_model: { description: 'multinomial logistic regression, retrained in every fold, never abstains', result: model }
  },
  abstention_sweep: sweep,
  worst_class: worst,
  shipped_thresholds: { minScore: 3, minMargin: 0.4 }
};

fs.writeFileSync(path.join(here, '..', 'eval', 'report.json'), JSON.stringify(report, null, 2));

const pct = (x) => (x * 100).toFixed(1) + '%';
console.log('Documents %d from %d templates, %d-fold split grouped by template', docs.length, report.corpus.templates, FOLDS);
console.log('');
console.log('                        accuracy  macro-F1');
console.log('shipped classifier      %s     %s   (never abstains)', pct(shippedRaw.accuracy).padStart(6), shippedRaw.macroF1.toFixed(3));
console.log('flat keyword baseline   %s     %s', pct(baseline.accuracy).padStart(6), baseline.macroF1.toFixed(3));
console.log('trained logistic model  %s     %s', pct(model.accuracy).padStart(6), model.macroF1.toFixed(3));
console.log('');
console.log('with the shipped abstention rule (minScore 3, margin 0.4):');
console.log('  answers %s of documents (%d of %d), correct on %s of those, abstains on %d',
  pct(shipped.coverage), shipped.answered, shipped.total, pct(shipped.accuracyOnAnswered), shipped.total - shipped.answered);
console.log('');
console.log('shipped classifier, per class (no abstention)');
console.log('class      precision  recall   f1     support');
for (const c of CLASSES) {
  const m = shippedRaw.perClass[c];
  console.log('%s %s %s %s %d', c.padEnd(10), pct(m.precision).padStart(9), pct(m.recall).padStart(7), m.f1.toFixed(3).padStart(6), m.support);
}
console.log('');
console.log('confusion (row = what it said, column = what it was)');
console.log(['truth:'].concat(CLASSES).map((s) => s.padEnd(9)).join(''));
for (const a of [...CLASSES, 'unsure']) {
  console.log(a.padEnd(9) + CLASSES.map((c) => String(shippedRaw.confusion[a][c]).padEnd(9)).join(''));
}
console.log('');
console.log('abstention curve');
for (const s of sweep) {
  console.log('  minScore %d margin %s  coverage %s  accuracy on answered %s',
    s.minScore, s.minMargin.toFixed(2), pct(s.coverage).padStart(6), pct(s.accuracyOnAnswered).padStart(6));
}
console.log('');
console.log('worst class: %s (recall %s)', worst, pct(shippedRaw.perClass[worst].recall));
console.log('wrote eval/report.json');
