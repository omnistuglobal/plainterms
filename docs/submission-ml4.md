# PlainTerms for legal aid — ML Empowerment Build Challenge 4.0

Deadline **16 Dec 2026, 13:15 IST**. Solo. Status: **live, not submitted.**

**Live: https://plainterms-legal.pages.dev** — open `?demo=bank` for a bank letter with a stated deadline and a computed one, or `?demo=1` for a rent notice.

**The pitch, in one line: it reads the document with no model call and no upload.** The document type, the obligations, the due dates and the calendar file are produced by deterministic code in the browser and in the Worker; nothing is stored, and the page works with the model switched off entirely. That is the deployment a judge will open, and it is deliberately running with no key so the claim is visible rather than asserted. The plain-language prose is the one part that needs a model, and the page says so in those words instead of showing an empty box.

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

### 3. The page and the Worker

The Worker was rewritten as one ES module that imports the engine, the classifier, the checklist and the model call, so there is no longer a copy of the engine pasted into the Worker. `npm run build` bundles it (42 KB) and `node tools/serve.js` serves that exact bundle, so what the browser tested locally is what deploys.

The page now shows, on every document:

- the document type, with the words it was read from, or "not sure" and the nearest guess;
- the action checklist, dated, each row carrying its line reference and the arithmetic;
- **Download calendar (.ics)** when anything has a date, **Print this checklist**, and **Sunao / read it aloud** (the phone's own voice, nothing uploaded; it says when the phone has no Hindi voice).

All of it works with **no model key at all**: type, facts, checklist, dates and the calendar export are deterministic. The plain-language prose is the only part that needs Gemini, and without a key the page says so instead of showing an empty box.

Screenshots: `docs/shots/rent-notice.png`, `docs/shots/bank-letter.png`. Example calendar: `docs/example-plan.ics`.

### 4. Tests

`node --test test/*.test.js` — **21 tests, 21 pass**: the existing quote gate (8), the classifier (7), the checklist and calendar export (6).

## Verified, and not verified

Verified today, by running it: the classifier and its evaluation; the checklist and date arithmetic; the ICS file (2 events, correct dates, lines folded under 75 characters); the 21 tests; the page rendering both samples end to end through the bundled Worker; `?demo=1` and `?demo=bank` for a reviewer.

**Not verified:**
- **The Gemini prose path against the real API.** There is no key in this environment, so the model has never actually been called here. The path after the call is now proven with a stubbed response (`test/worker.test.js`): a grounded sentence is kept with its line reference, an invented number and an invented sentence are both withheld. What is untested is the call itself and the prompt's behaviour against a live model.
- **Read-aloud audio.** It is wired to the browser's speech synthesis and its no-voice fallback is written, but headless Chrome has no voices, so nobody has heard it.
- **Deployment.** No Cloudflare credential here, so there is no live URL.

## What is still missing before submission

- **Nothing blocks a submission any more except his yes.** The branch is pushed (`build/legal-aid`) and deployed (`plainterms-legal.pages.dev`). The Edvinci deployment at https://plainterms.truthcodeexplorer.workers.dev/ is untouched and still has the model key; it is the older build without the classifier, checklist or export.
- A demo video, and the Devpost form fields.
- **A real-document check worth the name.** A first real-document check is done and it is unflattering, so it is reported in full in `eval/real/README.md`: five genuinely public Indian government documents fetched today, **2 answered correctly, 0 answered wrongly, 3 abstained**. The abstention rate on real fetched pages (60%) is far higher than on the corpus (15%), because a web page carries navigation and footer text that dilutes the evidence, and because a regulator's circular is genuinely both a bank document and a government one. It never answered wrongly, which is the designed failure mode holding. **Five documents of one class prove nothing about the other three**: rent agreements, bank letters and hospital papers remain unmeasured on real paper, because public copies that can be redistributed are hard to find and I will not invent them or lift patient documents.
- A demo video, and a final read of the Devpost form fields.

## Honest limits

- The corpus is synthetic: 46 templates written for this repo, four slot-filled variants each. Accuracy on documents written by the same person who wrote the lexicon is optimistic, and the grouped split limits the damage but does not remove it.
- The classifier sees text. A photographed page has to be transcribed first, and that transcription is a model output, so it is the one place an error can enter before any check sees it.
- Not legal or medical advice.
