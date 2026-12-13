# PlainTerms for legal aid — plan (ML Empowerment Build Challenge 4.0)

Deadline: **16 Dec 2026, 13:15 IST** (Devpost: Dec 15, 11:45pm PST). Verified on the event page today.
Judging, read off the event page: **Technical Implementation 30 · Creativity & Innovation 20 · Real-World Impact 20 · Project Design & UX 15 · Presentation & Documentation 15**.

## What exists today (audited, not assumed)

`omnistuglobal/plainterms`, branch `build/plainterms`, commit `c7704d1`:

- `worker.js` (562 lines) — one Cloudflare Worker: serves the page, calls Gemini server-side, keeps the key out of the browser.
- `src/engine.js` (108 lines) — the quote gate. Line indexing (`L1..Ln`), fact extraction, and `verifyClaims`: a sentence is kept only if its quote appears in the document character-for-character and every number in the sentence already exists in the document.
- `test/engine.test.js` — **8 tests**, all passing. (The brief says "the 30-fixture eval". There is no 30-fixture eval in the repo; the real number is 8 tests. I am not going to describe 8 as 30.)
- `index.html` — the page: paste text or photograph a page, pick English/Hindi/Hinglish, get gated sections with line ids and quotes, plus a Q&A box.
- No document-type classifier. No exportable checklist. No read-aloud. No measured accuracy of any kind. No eval harness.

## The bar, from the entries that actually won this challenge

I read the 3.0 winners rather than guessing at them:

- **1st place, Hum** (https://devpost.com/software/hum-interpreter-for-people-who-speak-without-words) — a number in the first paragraph of "what it does": 90.3% correct on 4,703 clips from people and recordings it never heard. An evidence page in the app with every score including the failures. A leakage finding written up honestly: the same model scores 0.47 on a random split and 0.30 when recording sessions are kept apart, so every evaluation was rebuilt around whole sessions. And a product decision that the hard part is not the model: "it never bluffs" — abstention instead of a confident wrong answer.
- **Top 10, HearAround** (https://devpost.com/software/heararound) — a frozen holdout, 65.2% exact match, and its primary failure published anyway ("doorbell recall is 0/3"). It also states a rule that reads like our own: "An LLM is not allowed to freely decide whether a critical warning should fire."
- **CivicClear AI** (https://devpost.com/software/civicclear-ai) — the nearest thing in 3.0 to what we are building (documents → summary, deadlines, checklist). It did **not** win. Read its own story: Next.js + LLM + "evidence validation", English only, no measured accuracy, no held-out set, no export, no classifier. The gap is not the idea. The gap is proof and accessibility.

So the bar is: a measured number on documents the classifier never saw, a leakage-aware split, published failures, a deterministic core that a model cannot override, and a handoff artifact a real person can carry.

## What we build

Four things, all on the existing Worker. No new accounts, no payment, no ID.

**1. Document-type classifier (the Technical 30).**
`src/classify.js`: rent agreement / bank letter / government notice / hospital paper / not one of these.
Multinomial logistic regression over sparse features (word unigrams and bigrams, digit-masked, plus structural features: `Ref No`, `To,`, `Subject:`, IFSC/PAN/GSTIN patterns, Devanagari presence, length bucket). Weights trained offline by `tools/train.js`, frozen into `src/classifier-weights.js`. At runtime it is a dot product: no model call, no network, ~1 ms, and it works when Gemini is down.
It **abstains** — below a probability margin it answers "not sure" instead of guessing, because a wrong label sends the reader to the wrong checklist. Abstention is measured, not decorative: we report coverage and accuracy-on-answered separately.

**2. The eval (the proof).**
`eval/corpus/` — hand-written templates per class, expanded into variants by slot-filling. Split is **grouped by template family**, so paraphrases of one document cannot sit on both sides of the split. That is the Hum leakage lesson applied before it bites us.
`tools/eval.js` reports: accuracy, macro-F1, per-class precision/recall, the confusion matrix, abstention rate, accuracy on answered documents, and the worst class by name.
Plus a **real-document check** on public Indian documents fetched with their URLs recorded, reported separately and never mixed into the headline number.

**3. Exportable action checklist (Real-World Impact + UX).**
Every obligation gets a due date resolved from the document's own dates and periods ("within 30 days of 12 March 2026" → a date), with the arithmetic shown. Export as a **.ics calendar file** (with reminders) and a **print view** for a legal-aid desk. Generated in the browser: no server state, nothing stored.

**4. Hinglish read-aloud (accessibility).**
Web Speech API, sentence by sentence, highlighting the sentence being spoken, Hindi voice for Hindi/Hinglish. No account, no key, nothing uploaded. Where a phone has no Hindi voice the button says so rather than reading Hinglish in an English voice and calling it done.

Kept and strengthened: the quote gate stays the product. I fix its known string-number weakness (`12,000` vs `12000`) and keep the section-withheld count visible.

## Order of work

1. Plan (this file) → 2. critique → 3. lock → 4. classifier + corpus + eval → 5. Worker/UI wiring → 6. tests + screenshots → 7. submission summary with run numbers.

## What needs him

- **A deployment.** There is no Cloudflare credential in this environment, so I cannot put this on a URL. The code stays a one-command deploy (`wrangler deploy`) and I will prove it runs under the Workers runtime locally instead.
- **A Gemini key on that deployment.** The app is designed to be useful without one (classifier, facts, checklist, export, read-aloud all work with no model), but the plain-language prose needs the key.

Nothing is submitted or published without his explicit yes.
