# PlainTerms for legal aid — ML Empowerment Build Challenge 4.0

Deadline **16 Dec 2026, 13:15 IST**. Solo. Status: **build in progress, not submitted, not published.**

## What is built and measured today

### 1. Document-type classifier — measured, not claimed

`src/classify.js` + `src/lexicon.js`. Deterministic, no model call, no network, runs in about a millisecond. It sorts a document into rent agreement / bank letter / government notice / hospital paper, and **abstains** when the evidence is thin, because a wrong type sends the reader to the wrong checklist.

Evaluation (`node tools/eval.js`), 184 documents from 46 hand-written templates, **5-fold split grouped by template** so four paraphrases of one document can never sit on both sides:

| system | accuracy | macro-F1 |
|---|---|---|
| shipped classifier | **91.8%** | 0.907 |
| flat keyword counts, no signals, no training | 91.8% | 0.907 |
| trained logistic regression (unigrams, bigrams, flags) | 88.0% | 0.868 |

With its abstention rule (margin 0.4), the shipped classifier **answers 84.8% of documents and is right on 100% of those (156 of 156)**, abstaining on the other 28. Worst class: "not one of the four", recall 66.7% — it abstains rather than mislabel, which is the behaviour I want but it is the weakest number here.

Per class, never abstaining: rent 0.90 recall, bank 1.00, government 0.93, hospital 1.00. The confusion that remains is government letters that read like bank letters (income tax, GST) — visible in `eval/report.json`.

**Why this is the honest shape of the result:** I trained a model, it lost to counting words, so I ship counting words and publish the comparison. The evaluation, not the algorithm, is the deliverable.

### 2. Action checklist with real dates

`src/checklist.js`. Every obligation is a line of the document, never a paraphrase. Dates are arithmetic on the document's own dates: "within 30 days of 12 March 2026" becomes 11 April 2026 and the arithmetic is shown. A period with no anchor date stays unanchored with the reason, because a wrong deadline is worse than no deadline.

Exports: **.ics calendar** (one event per dated item, reminders 7 days and 1 day before, RFC 5545 line folding) and a **printable checklist** for a legal-aid desk.

### 3. Tests

`node --test test/*.test.js` — **21 tests, 21 pass**: the existing quote gate (8), the classifier (7), the checklist and calendar export (6).

## What is not built yet

- **The page does not show any of this yet.** The classifier, the checklist and the export are library code with tests; wiring them into the Worker UI is the next step.
- **Read-aloud** (Hinglish) is not written.
- **No deployment.** There is no Cloudflare credential in this environment, so there is no live URL. `npm run build` produces a Worker bundle; `wrangler deploy` needs his account.
- **No real-document check.** The 91.8% is on documents I wrote. That is the biggest weakness in this submission and it is stated as such, not buried.
- No screenshots, no demo video.

## Honest limits

- The corpus is synthetic: 46 templates written for this repo, four slot-filled variants each. Accuracy on documents written by the same person who wrote the lexicon is optimistic, and the grouped split limits the damage but does not remove it.
- The classifier sees text. A photographed page has to be transcribed first, and that transcription is a model output, so it is the one place an error can enter before any check sees it.
- Not legal or medical advice.
