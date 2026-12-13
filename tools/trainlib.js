/* Training for the document-type classifier. Shared by tools/train.js (which
   freezes the shipped weights) and tools/eval.js (which retrains inside every
   fold, so nothing about the evaluation is borrowed from the shipped model). */

import { CLASSES } from '../src/classify.js';
import { lexiconScores, LEXICON } from '../src/lexicon.js';

/* Feature extraction for the ablation model only. The shipped classifier in
   src/classify.js does not use any of this; it is here so the comparison in
   tools/eval.js is reproducible. */

const STOP = new Set(('a an the and or of to in on for from by with at as is are was were be been ' +
  'this that these those it its you your we our they their he she his her i me my not no if then ' +
  'will shall may can could would should have has had do does did so such than there here which who ' +
  'whom whose what when where how all any each every other into upon per within without under over ' +
  'been being also only same more most less least very any may might must').split(' '));

const NOISE = new Set(['date', 'page', 'no', 'ref', 'name', 'address', 'amount', 'rs', 'sir', 'madam', 'dear']);

const FLAGS = [
  ['has_ifsc', /\bIFSC\b/i],
  ['has_pan', /\b[A-Z]{5}\d{4}[A-Z]\b/],
  ['has_gstin', /\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]\b/],
  ['has_refno', /\b(?:ref(?:erence)?|file)\s*(?:no|number)?\s*[:.]/i],
  ['has_dear', /^\s*dear\s/im],
  ['has_subject', /^\s*sub(?:ject)?\s*[:.-]/im],
  ['has_devanagari', /[\u0900-\u097F]/],
  ['has_doctor', /\b(?:dr\.?|doctor|consultant|patient|diagnosis|discharge)\b/i],
  ['has_legal_ref', /\b(?:section|act|clause|rule|bye-?law)\b/i],
  ['has_signoff', /\b(?:yours faithfully|yours sincerely|authorised signatory|thanking you)\b/i],
  ['has_table_rows', /(?:\S[ ]{3,}\S.*\n){2,}/]
];

export function featurize(text) {
  const feats = Object.create(null);
  const s = String(text || '').toLowerCase();
  const re = /[\u0900-\u097F]+|[a-z][a-z']{1,}/g;
  const words = [];
  let m;
  while ((m = re.exec(s)) !== null) {
    const t = m[0].replace(/'s$/, '');
    if (t.length < 3) continue;
    if (STOP.has(t)) { words.push('<stop>'); continue; }
    words.push(t);
    if (!NOISE.has(t)) feats['u:' + t] = (feats['u:' + t] || 0) + 1;
  }
  for (let i = 0; i + 1 < words.length; i += 1) {
    const a = words[i], b = words[i + 1];
    if (a === '<stop>' && b === '<stop>') continue;
    feats['b:' + a + '_' + b] = (feats['b:' + a + '_' + b] || 0) + 1;
  }
  for (const [name, re2] of FLAGS) if (re2.test(text)) feats['f:' + name] = 1;
  const lex = lexiconScores(text);
  for (const cls in lex) feats['x:' + cls] = Math.log1p(lex[cls]);
  return feats;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function buildVocab(docs, { minDf = 2, maxDfRatio = 0.85 } = {}) {
  const df = new Map();
  for (const d of docs) {
    const f = featurize(d.text);
    for (const k in f) df.set(k, (df.get(k) || 0) + 1);
  }
  const n = docs.length;
  const vocab = {};
  let i = 0;
  for (const [k, v] of [...df.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (v < minDf || v > n * maxDfRatio) continue;
    vocab[k] = i;
    i += 1;
  }
  return vocab;
}

export function vectorize(doc, vocab) {
  const f = featurize(doc.text);
  const idx = [];
  const val = [];
  for (const k in f) {
    if (vocab[k] === undefined) continue;
    idx.push(vocab[k]);
    val.push(Math.log1p(f[k]));
  }
  return { idx, val };
}

/* Full-batch gradient descent on multinomial cross-entropy with L2. Small
   enough to read: a few dozen lines, no dependencies, same result every run. */
export function trainModel(docs, opts = {}) {
  const {
    epochs = 900, lr = 0.6, l2 = 0.02, minDf = 2, maxDfRatio = 0.85, seed = 12345
  } = opts;
  const vocab = buildVocab(docs, { minDf, maxDfRatio });
  const F = Object.keys(vocab).length;
  const C = CLASSES.length;
  const rnd = mulberry32(seed);

  const W = Array.from({ length: F }, () => Array.from({ length: C }, () => (rnd() - 0.5) * 0.02));
  const b = new Array(C).fill(0);

  const rows = docs.map((d) => {
    const { idx, val } = vectorize(d, vocab);
    return { idx, val, y: CLASSES.indexOf(d.class) };
  });

  const gW = Array.from({ length: F }, () => new Array(C).fill(0));
  const gB = new Array(C).fill(0);
  const s = new Array(C).fill(0);
  const p = new Array(C).fill(0);

  for (let e = 0; e < epochs; e += 1) {
    for (let f = 0; f < F; f += 1) { const row = gW[f]; for (let c = 0; c < C; c += 1) row[c] = 0; }
    for (let c = 0; c < C; c += 1) gB[c] = 0;

    for (let r = 0; r < rows.length; r += 1) {
      const row = rows[r];
      for (let c = 0; c < C; c += 1) s[c] = b[c];
      for (let k = 0; k < row.idx.length; k += 1) {
        const wr = W[row.idx[k]];
        const v = row.val[k];
        for (let c = 0; c < C; c += 1) s[c] += v * wr[c];
      }
      let max = s[0];
      for (let c = 1; c < C; c += 1) if (s[c] > max) max = s[c];
      let sum = 0;
      for (let c = 0; c < C; c += 1) { p[c] = Math.exp(s[c] - max); sum += p[c]; }
      for (let c = 0; c < C; c += 1) p[c] /= sum;

      for (let c = 0; c < C; c += 1) {
        const g = p[c] - (c === row.y ? 1 : 0);
        gB[c] += g;
        if (g === 0) continue;
        for (let k = 0; k < row.idx.length; k += 1) gW[row.idx[k]][c] += row.val[k] * g;
      }
    }

    const n = rows.length;
    const step = lr / (1 + e * 0.004);
    for (let f = 0; f < F; f += 1) {
      const wr = W[f], gr = gW[f];
      for (let c = 0; c < C; c += 1) wr[c] -= step * (gr[c] / n + l2 * wr[c]);
    }
    for (let c = 0; c < C; c += 1) b[c] -= step * gB[c] / n;
  }

  return prune({ classes: CLASSES.slice(), vocab, W, b, abstain: { minProb: 0.5, minMargin: 0.12 } });
}

/* Features that carry almost no weight are dead weight in the shipped bundle:
   they cost bytes and add nothing. Pruning happens inside training, so the
   evaluation in tools/eval.js measures exactly the model that ships. */
export function prune(model, minWeight = 0.03) {
  const keep = [];
  for (let f = 0; f < model.W.length; f += 1) {
    if (Math.max(...model.W[f].map(Math.abs)) >= minWeight) keep.push(f);
  }
  const index = new Map(keep.map((oldIdx, newIdx) => [oldIdx, newIdx]));
  const vocab = {};
  for (const [name, idx] of Object.entries(model.vocab)) {
    if (index.has(idx)) vocab[name] = index.get(idx);
  }
  const W = keep.map((oldIdx) => model.W[oldIdx]);
  return { ...model, vocab, W, pruned_from: model.W.length, features: W.length };
}

/* A keyword-count baseline, kept so the trained model has something honest to
   beat. If it cannot beat this, the model is not worth shipping. */

export function lexiconBaseline(text) {
  const scores = lexiconScores(text);
  const order = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return { top: order[0][1] > 0 ? order[0][0] : 'other', scores };
}

/* Softmax prediction for the ablation model. */
export function predict(feats, model) {
  const { classes, vocab, W, b } = model;
  const scores = new Array(classes.length).fill(0);
  for (let c = 0; c < classes.length; c += 1) scores[c] = b[c] || 0;
  for (const name in feats) {
    const idx = vocab[name];
    if (idx === undefined) continue;
    const v = Math.log1p(feats[name]);
    const row = W[idx];
    for (let c = 0; c < classes.length; c += 1) scores[c] += v * row[c];
  }
  const max = Math.max(...scores);
  const exps = scores.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, x) => a + x, 0);
  const probs = exps.map((x) => x / sum);
  const order = probs.map((p, i) => [p, i]).sort((x, y) => y[0] - x[0]);
  return {
    top: classes[order[0][1]],
    topProb: order[0][0],
    second: classes[order[1][1]],
    margin: order[0][0] - order[1][0],
    probs: Object.fromEntries(classes.map((c, i) => [c, probs[i]]))
  };
}
