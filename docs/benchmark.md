# Benchmark against the entries that won this challenge

Read from the Devpost 3.0 gallery and each project's own page, today.

- **1st place, Hum** — https://devpost.com/software/hum-interpreter-for-people-who-speak-without-words
- **Top 10 finalist, HearAround** — https://devpost.com/software/heararound
- **CivicClear AI** — https://devpost.com/software/civicclear-ai — same problem space as us, **did not win**

## Element by element

| What the winners did | Hum | HearAround | CivicClear (same space) | PlainTerms today |
|---|---|---|---|---|
| A measured number in the first paragraph | 90.3% on 4,703 clips, never-seen people and recordings | 65.2% holdout exact match, macro-F1 62.8% | none | 91.8% accuracy, macro-F1 0.907, 184 documents from 46 templates |
| Leakage found and fixed, written up | yes: 0.47 random split vs 0.30 session split, evaluation rebuilt | yes: frozen holdout by source ID | no | yes: split grouped by template, and the eval bug I hit (scoring the already-abstained label) is fixed and explained in the code |
| Failure published, not hidden | "not dependable for 3 of 8 voices, and the app says so" | "doorbell recall is 0/3" | no | worst class "not one of the four", recall 66.7%, printed in the report and the submission |
| Abstains instead of bluffing | "it never bluffs" | uncertain alerts worded carefully | no | abstains on 15% of documents, 100% correct on the rest |
| A deterministic core a model cannot override | conformal prediction sets | "an LLM is not allowed to freely decide whether a critical warning should fire" | LLM does the work | classifier, quote gate, dates and export need no model at all; the model only writes prose that is then gated |
| Evidence page in the product | every score, including failures | evaluation results in technical mode | no | type + the words it was read from, per-sentence line ids, withheld count; eval numbers in the repo |
| A handoff artefact | printable passport + 4 KB voice file | — | — | .ics calendar + printable checklist for a legal-aid desk |
| Accessibility beyond text | on-device, offline | pictograms, vibration, speech, low-literacy design | English only | Hindi / Hinglish read-aloud, works on a phone, no login, no key |
| Privacy stated | no audio leaves the device | raw audio in memory only | privacy scanner | Worker is stateless, nothing stored, key server-side |

## Where we are behind, plainly

1. **No live URL for this branch.** PlainTerms itself is live at https://plainterms.truthcodeexplorer.workers.dev/ and works (checked today: `/health` reports a model key, and a sample notice came back with 17 gated sentences, 0 withheld). What is not live is the classifier, checklist and export built here. Judges open the link first, so the deploy is the step that matters most.
2. **A synthetic corpus.** Hum evaluated on 4,703 real recordings and HearAround on a licensed holdout. Our 91.8% is on documents I wrote. That is a different kind of number and should be read as "the method works", not "it works on Indian documents".
3. **No demo video.** Both winners have one.
4. **The prose path is proven only on the deployed build.** The live app returns real Gemini output through the gate (17 sentences, 0 withheld, correct line ids). This branch's model path is tested with a stub, not against the API.

## Where we are ahead of the nearest competitor

CivicClear AI did the same job — official documents into summaries, deadlines and checklists — with Next.js and an LLM, and did not place. Set against its own write-up, the differences are: a measured classifier, published failures, abstention, a deterministic path that survives the model being down, a calendar export a person can actually carry, and Hindi/Hinglish rather than English only.

The lesson taken from 3.0 is not "add more features". It is that in this challenge the proof and the accessibility carried the prizes, and the wrapper around an LLM did not.
