# Real public documents, fetched not invented

Five documents fetched from public Indian government sites on 13 December 2026,
URLs in `index.json`, text in the `.txt` files beside this note. No login, no
scraping behind a form.

| document | labelled | classifier said | margin |
|---|---|---|---|
| RBI notification (Id=12000) | government | government | 0.57 |
| PIB press release (PRID=2000000) | government | government | 0.83 |
| RBI notification (Id=12005) | government | **unsure** (nearest: bank) | 0.07 |
| RBI notification (Id=11990) | government | **unsure** (nearest: government) | 0.27 |
| PIB press release (PRID=2000005) | government | **unsure** (nearest: rent) | 1.00 |

**Result: 2 answered correctly, 0 answered wrongly, 3 abstained.**

That is the honest number and it is worse than it first looks, so here is what it
actually says:

1. **The classifier abstains far more on real pages than on the corpus** — 3 of 5
   here against 15% there. Its abstention rule was calibrated on clean document
   text; a fetched web page carries navigation, menus, footers and cookie text,
   which dilute the evidence. The product takes pasted document text, not a
   whole web page, so this test is harsher than the product's real input — but
   "harsher than reality" is a claim I cannot verify, so it stays a caveat.
2. **Label ambiguity is real, not a classifier bug.** An RBI circular telling
   banks how to do KYC is genuinely both a bank document and a government one.
   The label is mine, and one of the three "abstentions" was a document whose
   nearest class was bank, which a reasonable person could defend.
3. **It did not get one wrong.** Abstaining is the designed failure mode, and on
   five documents it held.

Five documents, all of one class, prove nothing about the other three classes.
**Rent agreements, bank letters and hospital papers remain unmeasured on real
paper**, because public copies that can be redistributed are hard to find and I
will not invent them or lift patient documents.
