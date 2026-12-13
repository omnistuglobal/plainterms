/* Document-type classifier for PlainTerms.

   Deterministic. No network, no model call, no training at runtime. It runs
   before anything else, because a rent notice and a hospital bill need different
   checklists and a wrong label sends the reader to the wrong next steps.

   How it decides: every document type has a list of phrases in lexicon.js, and a
   handful of structural signals that only one type has (an IFSC code, a
   "Government of", a named doctor and a diagnosis). Phrases count, multi-word
   phrases count double, and each matched signal adds a fixed bonus. The type with
   the most evidence wins; if there is too little evidence, or the winner is not
   clearly ahead, it abstains and the page says so.

   Why not a trained model: I trained one — a multinomial logistic regression over
   word unigrams, bigrams and structural flags, in tools/trainlib.js — and on the
   same held-out templates it scored 89.7% against this classifier's 90.2%. It is
   in the repository, it is reproducible with `npm run eval`, and it is not
   shipped, because a smaller thing that a person can read and check should not be
   replaced by a larger thing that does not work better. The evaluation of both is
   in eval/report.json. */

import { LEXICON, SIGNALS } from './lexicon.js';

export const CLASSES = ['rent', 'bank', 'govt', 'hospital', 'other'];

export const TYPE_LABELS = {
  rent: 'Rent agreement or tenancy notice',
  bank: 'Bank or lender letter',
  govt: 'Government notice',
  hospital: 'Hospital or medical paper',
  other: 'Not one of the four',
  unsure: 'Not sure what this is'
};

const MAX_OCCURRENCES = 3;

function countPhrase(haystack, phrase) {
  let n = 0, i = 0;
  while ((i = haystack.indexOf(phrase, i)) !== -1) {
    n += 1;
    i += phrase.length;
    if (n >= MAX_OCCURRENCES) break;
  }
  return n;
}

/* Evidence per type, with the phrases and signals that produced it, so the page
   can show a reader why it said "bank letter" and let them disagree. */
export function score(text, opts = {}) {
  const weightMultiword = opts.weightMultiword ?? false;
  const signals = opts.signals ?? 'tiebreak';
  const s = String(text || '').toLowerCase();
  const evidence = {};
  const scores = {};
  for (const cls of CLASSES) { scores[cls] = 0; evidence[cls] = []; }

  for (const cls of CLASSES) {
    for (const phrase of LEXICON[cls]) {
      const n = countPhrase(s, phrase);
      if (!n) continue;
      const w = weightMultiword && phrase.includes(' ') ? n * 2 : n;
      scores[cls] += w;
      evidence[cls].push({ term: phrase, weight: w });
    }
  }

  /* Structural signals break ties, they do not create a verdict. Adding them as
     points made the classifier worse in evaluation (rent notices that quote a
     section of an Act drifted to government), so they are only consulted when
     the wording alone leaves two types level. */
  const ranked = CLASSES.slice().sort((a, b) => scores[b] - scores[a]);
  const tied = scores[ranked[0]] === scores[ranked[1]];
  if (signals !== 'off' && (signals === 'points' || tied)) {
    for (const [name, re, cls] of SIGNALS) {
      if (scores[cls] > 0 && re.test(text)) {
        scores[cls] += 1;
        evidence[cls].push({ term: name, weight: 1, signal: true, tiebreak: !tied });
      }
    }
  }

  for (const cls of CLASSES) {
    evidence[cls].sort((a, b) => b.weight - a.weight);
    evidence[cls] = evidence[cls].slice(0, 6);
  }
  return { scores, evidence };
}

export function classify(text, opts = {}) {
  const minScore = opts.minScore ?? 3;
  const minMargin = opts.minMargin ?? 0.4;
  const { scores, evidence } = score(text, opts);

  const order = CLASSES.slice().sort((a, b) => scores[b] - scores[a]);
  const top = order[0], second = order[1];
  const s1 = scores[top], s2 = scores[second];
  const margin = s1 > 0 ? (s1 - s2) / s1 : 0;
  const abstained = s1 < minScore || margin < minMargin;

  return {
    type: abstained ? 'unsure' : top,
    label: TYPE_LABELS[abstained ? 'unsure' : top],
    nearest: top,
    nearestLabel: TYPE_LABELS[top],
    score: s1,
    runnerUp: { type: second, score: s2 },
    margin: Number(margin.toFixed(4)),
    abstained,
    threshold: { minScore, minMargin },
    scores,
    evidence: evidence[top],
    runnerUpEvidence: evidence[second]
  };
}
