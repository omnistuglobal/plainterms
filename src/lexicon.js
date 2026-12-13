/* Domain knowledge for the document-type classifier.

   Two kinds of signal, both readable by a person who is not a programmer:
   - LEXICON: words and phrases that belong to one kind of document.
   - SIGNALS: structural marks that only one kind of document carries.

   Everything here was written by hand from the four document types in the brief
   (rent agreement, bank letter, government notice, hospital paper), not fitted to
   the evaluation corpus. That is why the corpus can be used to measure this file
   at all. */

export const LEXICON = {
  rent: ['tenant', 'landlord', 'rent', 'lease', 'licence', 'license', 'premises', 'vacate',
    'security deposit', 'tenancy', 'lessor', 'lessee', 'eviction', 'kiraya', 'possession',
    'monthly rent', 'notice period', 'rent control', 'vacant possession', 'licensor', 'licensee',
    'flat no', 'monthly rent of', 'renewal of rent'],
  bank: ['bank', 'account', 'ifsc', 'loan', 'emi', 'cheque', 'branch', 'deposit', 'interest',
    'credit card', 'kyc', 'npa', 'mortgage', 'statement', 'remittance', 'borrower', 'dues',
    'sanction', 'disbursement', 'non performing asset', 'secured assets', 'drawee',
    'negotiable instruments', 'repayment', 'outstanding amount', 'minimum amount due',
    'fixed deposit', 'savings bank', 'account holder'],
  govt: ['government', 'municipal', 'department', 'office of', 'circular', 'act', 'section',
    'tehsil', 'collector', 'gst', 'income tax', 'pan', 'scheme', 'ration', 'notice', 'assessee',
    'authority', 'commissioner', 'public distribution', 'mutation', 'khasra', 'assessment year',
    'goods and services tax', 'provident fund', 'beneficiary', 'entitlement', 'by order'],
  hospital: ['patient', 'hospital', 'doctor', 'diagnosis', 'discharge', 'treatment', 'ward',
    'consultant', 'medicine', 'tablet', 'ip no', 'admission', 'investigation', 'surgery',
    'prescription', 'dosage', 'clinical', 'discharge summary', 'follow up', 'opd', 'uhid',
    'investigations advised', 'course in hospital', 'advice on discharge', 'ipd'],
  other: ['menu', 'invitation', 'warranty', 'timetable', 'membership', 'tracking', 'coupon',
    'serial no', 'venue', 'rsvp', 'awb no', 'booking date', 'model', 'invoice no', 'semester',
    'mid semester', 'starters', 'main course', 'desserts', 'beverages']
};

/* name, pattern, type it supports, bonus */
export const SIGNALS = [
  ['IFSC code', /\bIFSC\b/i, 'bank', 3],
  ['PAN pattern', /\b[A-Z]{5}\d{4}[A-Z]\b/, 'bank', 1],
  ['GSTIN pattern', /\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]\b/, 'govt', 2],
  ['account number', /\b(?:a\/c|account)\s*(?:no|number)?\s*[:.]?\s*\d{6,}/i, 'bank', 2],
  ['branch line', /\b[A-Z][a-z]+\s+BRANCH\b/, 'bank', 2],
  ['Government of', /\bgovernment of (?:india|[a-z]+)\b/i, 'govt', 3],
  ['Ministry of', /\bministry of [a-z]/, 'govt', 3],
  ['named doctor', /\bdr\.\s?[A-Z]/, 'hospital', 2],
  ['patient line', /\bpatient\s*(?:name)?\s*:/i, 'hospital', 2],
  ['discharge line', /\b(?:date of discharge|discharge summary)\b/i, 'hospital', 3],
  ['tenant/landlord pair', /\btenant\b[\s\S]{0,400}\blandlord\b/i, 'rent', 3],
  ['rent agreement', /\brent agreement\b|\blease agreement\b|\bleave and licen[cs]e\b/i, 'rent', 3],
  ['order of eviction', /\b(?:eviction|vacant possession)\b/i, 'rent', 2],
  ['statutory reference', /\bsection\s+\d+/i, 'govt', 1],
  ['assessing authority', /\b(?:assessing officer|assistant commissioner|tehsildar|supply officer)\b/i, 'govt', 3],
  ['opd/uhid', /\b(?:opd|uhid)\b/i, 'hospital', 2]
];

export function hits(text, cls) {
  const s = String(text || '').toLowerCase();
  let n = 0;
  for (const w of LEXICON[cls]) n += countPhrase(s, w);
  return n;
}

function countPhrase(haystack, phrase) {
  let n = 0, i = 0;
  while ((i = haystack.indexOf(phrase, i)) !== -1) { n += 1; i += phrase.length; if (n >= 3) break; }
  return n;
}

export function lexiconScores(text) {
  const out = {};
  for (const cls of Object.keys(LEXICON)) out[cls] = hits(text, cls);
  return out;
}
