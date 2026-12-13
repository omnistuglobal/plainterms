# Edvinci AI Hackathon 2026, submission draft

Track: **PS-03, AI for local communities**. Solo.

## Short description (the one the form asks for)

Most people in India are handed documents that decide something about their money, their home or their health, written for a lawyer or an office rather than for them: a rent notice, a bank letter, a government circular, a discharge summary. The usual workaround is asking someone to read it aloud, or guessing.

PlainTerms reads one document and explains it in the reader's own language, in plain words. It pulls out what the document asks of them, every date and time limit with what it is for, what happens if they do nothing, and a short list of next steps. They can also ask it questions, and every answer shows the line of the document it came from.

The AI does the reading and the writing. What makes it usable is what happens next: every sentence the model writes must carry the exact words from the document that support it. A separate check, with no model in it, keeps a sentence only if that quote is really in the document and every number in the sentence already exists there. Sentences that fail are thrown away, and the page tells the reader how many were withheld. A confident sentence about a deadline that was never in the document is the failure that makes a tool like this dangerous, so the gate is the product.

Who it is for: anyone holding a document they cannot fully read, in English, Hindi or Hinglish.

## What is live

- App: _(link, filled after deploy)_
- Repository: _(link, filled after the first push)_
- Video: _(link, recorded after the deploy)_

## Honest limits to state in the submission

- It reads one document at a time and nothing else.
- A photo is read by the model and typed out first, and the page tells the reader to check that transcription against the paper before trusting the summary.
- The gate proves a sentence is grounded in a line. It cannot prove the line chosen was the right one.
- Numbers are compared as strings, so a rewritten number is withheld rather than risked.
- Not legal or medical advice.

## The one thing he has to accept before this goes in

The rules say project code must be written between the 21:00 start on 11 December and the deadline, and allow design and setup before that. The design and a first working version were written from 20:32 to 21:00 during the kickoff session, and every commit after 21:02 is inside the window. The README states both timestamps. This is disclosed rather than hidden, and it is his call whether to submit with that disclosure as written.
