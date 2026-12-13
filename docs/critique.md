# Critique of the plan, before any of it is built

Written against my own plan, not to make it sound brave.

**1. The corpus is the weakest link, and a good number on it can still be a lie.**
I am writing the training documents myself. A classifier trained on my sentences and tested on my sentences will score high whether or not it works on a rent agreement from a Meerut tehsil office. Mitigations, in order of how much they are worth: (a) group the split by template so variants cannot leak; (b) write templates in deliberately different registers — a bank's terse legal notice, a clerk's Hindi-English circular, a hospital's discharge summary with abbreviations; (c) report the real-document number beside it and never average the two; (d) name the claim precisely in the submission ("accuracy on 160 generated documents from 40 unseen templates", not "accuracy on Indian documents").
Residual risk I cannot remove today: my four classes are cleaner than reality, and a real notice often mixes a bank's letterhead with a government reference number. If the real-document check comes back weak, that is the finding, and it goes in the submission.

**2. A 4-class classifier is not technically hard, and judges may see through ceremony.**
A lexicon would score nearly as well. The defensible technical claim is not "we trained a model", it is: a measured, reproducible, leakage-checked evaluation of a component that decides what a vulnerable person is told to do, with abstention where it is unsure, running with no network. I will keep the implementation small enough to read in one sitting (a few hundred lines, no dependencies) rather than dress it up. If the model cannot beat the lexicon on held-out templates, I will ship the lexicon and say so — the number matters, not the algorithm.

**3. Read-aloud through the browser is the weakest of the four features.**
Phone Hindi voices vary wildly, and Hinglish written in Latin script read by a Hindi voice mispronounces English words. The honest version: speak Hindi text with the Hindi voice, speak Hinglish with the Hindi voice and say that is what it is doing, and hide the control when no Hindi voice exists. A server-side TTS would sound better and would need a key and an account, which is out of scope. I will not claim it sounds good; I will claim it works and is honest.

**4. Deadline arithmetic is where a confident wrong answer does real damage.**
"Within 30 days of 12 March 2026" is computable. "Within 30 days of the date of this notice" is only computable if the notice carries a date; if it does not, the app must say "the document does not give the anchor date" rather than pick today. Every computed date will show its arithmetic, and dates it cannot anchor will be shown as unanchored, not guessed. This is a place where the gate must extend to arithmetic, not just quotes.

**5. Scope against 2.8 days.**
Four features plus a corpus plus an eval plus tests plus a demo is a lot. What I will cut first if time runs short: PDF upload in the browser (paste and photo already cover the real cases), and the Q&A box's Hinglish path. What I will not cut: the eval, the abstention, the export, and the honest-limits section. A smaller product with a real number beats a bigger one with a claim.

**6. The brief says "keep the 30-fixture eval visible" and there is no 30-fixture eval.**
The repo has 8 tests. I will build a real eval and report its true size, and I will not label 8 tests as 30 fixtures anywhere in the submission. If the 30 fixtures were meant to be something else, that needs saying to him rather than papering over.

**7. Deploy is a real gap, not a footnote.**
Judges open a live link. I have no Cloudflare credential here, so the submission today is code plus proof, not a URL. That is the one thing that must be resolved before submission, and it needs him (or a token handed to a later task).

Verdict: the plan survives with the corpus claim narrowed, the classifier kept small, the read-aloud kept honest, deadline arithmetic held to the same standard as quotes, and the deploy gap stated up front. Locking it.
