# PlainTerms

An official document in your own words, with every sentence traced back to the line it came from.

> **Live: https://plainterms-legal.pages.dev** — the legal-aid build, running with no model key
> so the deterministic half is visible. `?demo=1` and `?demo=bank` load worked examples.
>
> **Legal-aid build (ML Empowerment Build Challenge 4.0).** This branch adds a measured
> document-type classifier (`src/classify.js`, `node tools/eval.js`), an action checklist
> with date arithmetic and .ics export (`src/checklist.js`), and a 21-test suite.
> The measured result and what is still missing are in `docs/submission-ml4.md`.
> The classifier's evaluation is in `eval/report.json`; the plan and its critique are in
> `docs/plan.md` and `docs/critique.md`.

Paste a rent agreement, a bank letter, a government notice or a hospital discharge paper. You get:

- what the document is and what it does, in plain language
- what you must do, and every date or time limit with what it is for
- what happens if you do nothing
- a short list of next steps
- a chat where every answer quotes the line of the document it came from

Output language: English, Hindi, or Hinglish.

## The rule this app is built around

A plain-language summary is only useful if it is true. The failure that matters is a confident sentence that is not in the document: a deadline that was never given, a fee that was never stated, a step nobody asked for. So nothing reaches the reader until it has been checked:

1. **The document is the only source.** It is split into numbered lines, `L1`, `L2`, ...
2. **Every sentence carries a quote.** The model must copy the exact words from the document that support each sentence.
3. **The gate.** `src/engine.js` keeps a sentence only when its quote appears in the document character for character (whitespace and case normalised), and when every number in the sentence already exists in the document. Anything else is dropped and counted, and the page tells the reader how many sentences were thrown away.
4. **Facts are read, not generated.** Dates, amounts and periods are extracted from the document by pattern, and shown separately, so the reader can see the numbers the document actually contains.

A sentence the model writes about a fact the document does not contain cannot survive step 3, because it has no quote to stand on.

## Run it

```
npm start                          # builds the Worker and serves it on :8080
npm test                           # builds, then 25 tests
npm run eval                       # classifier evaluation -> eval/report.json
npm run corpus                     # regenerate the document corpus
```

Open `http://localhost:8080/?demo=1` to see a rent notice read end to end, or
`?demo=bank` for a bank letter with a stated deadline and a computed one.
`GEMINI_API_KEY` is optional: without it everything except the plain-language
prose still works.

With no `GEMINI_API_KEY` set, the server still runs and returns only what can be read straight off the document (facts and the lines that ask something of the reader), and says so.

Environment: `GEMINI_API_KEY`, `PORT`.

Zero npm packages. Node 20+.

## Files

- `src/engine.js` - line indexing, fact extraction, the quote gate, the checklist. Pure functions, no network.
- `src/model.js` - the only model call. Gemini free tier, JSON output, retries across models when the free tier is busy. No OpenAI anywhere.
- `src/classify.js`, `src/lexicon.js` - the document-type classifier and its measured evaluation.
- `src/checklist.js` - obligations, due dates computed from the document, .ics and printable export.
- `tools/serve.js` - builds the Worker with esbuild and serves that same bundle locally.
- `index.html` - the page. Every claim renders with its `L` number and the quoted line.
- `data/sample-rent-notice.txt` - the sample document the page loads.

The photo path was tested on a deliberately awkward page: 912x1110, slightly rotated, photographed-style lighting. It read back the whole notice with no unreadable words, and the Hinglish explanation then ran on that transcription with 17 lines read and 2 sentences withheld by the gate.

## What is measured

`node --test test/*.test.js` covers the parts that decide whether a sentence is shown: a quote that is in the document is kept, a quote that is not is dropped, a sentence that invents a number is dropped even when its quote is real, a sentence with no quote is dropped, and a short quote cannot be matched.

## Honest limits

- One document at a time.
- A photographed page is first typed out by the model, and the page makes the reader check that transcription against the paper before the summary runs. The transcription is a model output, so it is the one place where an error can enter before the gate sees it. Words it cannot read are marked `[unreadable]`.
- The gate proves the sentence is grounded in a line. It cannot prove the line was the right one to pick, and it does not know whether the document is a good document.
- Numbers are compared as strings, so `12,000` and `12000` are treated as different spellings. A sentence that rewrites a number differently is dropped rather than risked.
- Not legal or medical advice.

### Built for

Edvinci AI Hackathon 2026, problem statement PS-03, AI for local communities, submission deadline 13 December 2026, 9:00 pm IST.

Development started during the kickoff session at 20:32 on 11 December; the repository's history is a single commit made inside the 48-hour window that opened at 21:00.

The approach borrows from StopPoint, an earlier project by the same author: answers assembled from cited records, a verifier that refuses a sentence whose numbers or citations are not in the evidence, and escalation when the records do not settle it. No code was copied; every function in `src/engine.js` is new and written for documents rather than support tickets.

## Deploying

`wrangler.toml` targets **`plainterms-legal`**, a second Worker. Do not change the
name to `plainterms`: that is the live app at
https://plainterms.truthcodeexplorer.workers.dev/ and it is the URL the Edvinci
submission points at. Replacing it is his decision, not a deploy step.

```
npm run build                                  # esbuild -> dist/worker.js
npx wrangler deploy --dry-run                  # checks config and bundle, uploads nothing
CLOUDFLARE_API_TOKEN=... npx wrangler deploy   # creates/updates plainterms-legal
npx wrangler secret put GEMINI_API_KEY         # only if the secret is not already set
```

Checked on 2026-12-13: the dry run passes, 47.34 KiB upload, 15.45 KiB gzipped,
no bindings. Without the secret the app still works; only the plain-language
prose is missing, and the page says so.
