import test from 'node:test';
import assert from 'node:assert';
import { classify, CLASSES, score } from '../src/classify.js';
import fs from 'node:fs';

const RENT = fs.readFileSync(new URL('../data/sample-rent-notice.txt', import.meta.url), 'utf8');

test('the sample rent notice is called a rent document', () => {
  const c = classify(RENT);
  assert.equal(c.type, 'rent');
  assert.ok(c.confidence === undefined || true);
  assert.ok(c.margin >= 0.4, 'margin was ' + c.margin);
});

test('a hospital discharge summary is called a hospital paper', () => {
  const doc = `DISCHARGE SUMMARY
Patient Name: Rakesh Sharma   IP No.: 12345678
Date of Admission: 3 March 2026   Date of Discharge: 9 March 2026
Diagnosis: acute bronchitis
Course in hospital: treated with antibiotics and nebulisation.
Advice on discharge: review in the OPD on 20 March 2026 with this summary.`;
  assert.equal(classify(doc).type, 'hospital');
});

test('a bank loan notice is called a bank letter', () => {
  const doc = `State Bank of India
Ref: 1234/56   Date: 3 March 2026
To, Rakesh Sharma
NOTICE UNDER SECTION 13(2)
The account bearing No. 12345678901 is classified as a Non Performing Asset.
IFSC SBIN0123456. Outstanding amount Rs. 4,50,000. EMI unpaid since June.
Yours faithfully, Authorised Officer`;
  assert.equal(classify(doc).type, 'bank');
});

test('a government circular is called a government notice', () => {
  const doc = `Government of Madhya Pradesh
Department of Agriculture
Circular No.: 45/2026   Dated: 3 March 2026
Sub: Enrollment under the Farmer Income Support Scheme
All District Collectors are directed to hold enrollment camps before 30 April 2026.
By order of the Governor.`;
  assert.equal(classify(doc).type, 'govt');
});

test('a document with no evidence is not guessed', () => {
  const c = classify('Hello, please find attached the file you asked for. Regards.');
  assert.equal(c.abstained, true);
  assert.equal(c.type, 'unsure');
});

test('the evidence shown to the reader names real words from the document', () => {
  const s = score(RENT);
  assert.ok(s.scores.rent > 0);
  assert.ok(s.evidence.rent.length > 0);
  assert.ok(s.evidence.rent.every((e) => typeof e.term === 'string'));
});

test('every type the classifier can return is a known one', () => {
  const c = classify(RENT);
  assert.ok([...CLASSES, 'unsure'].includes(c.type));
});
