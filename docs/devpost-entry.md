# Devpost form copy — ML Empowerment Build Challenge 4.0

Filled from the build as it stands. **Status: draft. Not submitted.** Two fields stay open until there is a deployment: the live link and the video.

## Project title

PlainTerms for legal aid

## Project description

**Problem statement.** In India a person is handed documents that decide something about their money, their home or their health, written for a lawyer or an office rather than for them: a rent notice, a bank letter, a government circular, a hospital bill. The usual workaround is asking someone to read it aloud, or guessing. Legal-aid desks and clinic volunteers meet this all day, with no time to read each paper line by line.

**Solution overview.** PlainTerms reads one document and answers three questions: what is this, what do I have to do, and by when. The reader gets the document type, a plain-language summary in English, Hindi or Hinglish, and an action checklist with each deadline worked out from the document's own dates. Every sentence shows the line of the document it came from, and anything that cannot be traced to a line is thrown away and counted.

**Key features.**
- **Document-type classifier** for rent agreements, bank letters, government notices and hospital papers, with abstention when the evidence is thin. Measured at 91.8% accuracy (macro-F1 0.907) on 184 documents from 46 unseen templates; it answers 84.8% of documents and is right on all of those.
- **The quote gate.** A sentence reaches the reader only if its quote appears in the document character for character and every number in it already exists in the document. Withheld sentences are counted on the page.
- **Action checklist with real dates.** "within 60 days from 4 November 2026" becomes 3 January 2027 with the arithmetic shown; a period with no anchor date is shown as undated rather than guessed; "on or before the 5th of every month" is shown as monthly.
- **Export.** A calendar file (.ics) with reminders a week and a day before each deadline, and a printable checklist for a legal-aid desk.
- **Read aloud.** Hindi or Hinglish, sentence by sentence, using the phone's own voice. Nothing is uploaded.
- **Works without the model.** Type, facts, checklist, dates and exports are deterministic. Only the plain-language prose needs the model, and the page says so when it is unavailable.

**Technologies used.** Cloudflare Workers (one ES module, no runtime dependencies, 42 KB bundle), JavaScript, the browser Web Speech API for read-aloud, RFC 5545 for the calendar export, Gemini for the prose only, Node's built-in test runner for 25 tests, esbuild for the bundle.

**Target users.** People holding a document they cannot fully read: a tenant with a rent notice, a borrower with a recovery notice, a family with a hospital bill, a pensioner with a government circular. And the people who help them: legal-aid volunteers, clinic front desks, CSC operators, family members who get the phone call.

## Project files

- Screenshots: `docs/shots/rent-notice.png`, `docs/shots/bank-letter.png`
- Evaluation: `eval/report.json`
- Example export: `docs/example-plan.ics`
- **Demo video: not recorded yet.**

## Project link

- **Live demo:** https://plainterms-legal.pages.dev — this build, live, checked end to end today. It runs with **no model key**, on purpose: the type, checklist, dates and calendar export are deterministic, and the page states that the prose is unavailable rather than pretending. `?demo=bank` and `?demo=1` load worked examples.
- Older build with the model switched on, and the URL the Edvinci entry points at: https://plainterms.truthcodeexplorer.workers.dev/ (no classifier, checklist or export).
- Repository: https://github.com/omnistuglobal/plainterms/tree/build/legal-aid (branch `build/legal-aid`, public).

## Team

Ayush Anand, solo. Everything in this branch: corpus, classifier, evaluation, checklist, exports, Worker rewrite, page, tests.

## What I would say if a judge asked what is weak

The corpus is synthetic: 46 templates I wrote, four slot-filled variants each. The grouped split stops paraphrases leaking across the split, but it does not make my own writing a substitute for real rent agreements and discharge summaries. A two-document spot check on genuinely public documents (an RBI notification and a PIB press release) is recorded in `eval/real/`, and two documents are a smoke test, not a measurement.
