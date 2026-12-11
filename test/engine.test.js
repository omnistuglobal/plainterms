'use strict';
var test = require('node:test');
var assert = require('node:assert');
var e = require('../src/engine.js');

var DOC = [
  'NOTICE TO TENANT',
  'Your monthly rent of Rs. 12,000 is due on or before the 5th of every month.',
  'Payment received after the 10th attracts a late fee of Rs. 500.',
  'If you wish to vacate, you must give 30 days written notice.'
].join('\n');

test('lines are numbered so a quote can be traced', function () {
  var L = e.indexLines(DOC);
  assert.equal(L.length, 4);
  assert.equal(L[1].id, 'L2');
});

test('facts come from the document only', function () {
  var f = e.extractFacts(DOC);
  var values = f.map(function (x) { return x.value; });
  assert.ok(values.indexOf('Rs. 12,000') > -1);
  assert.ok(values.indexOf('Rs. 500') > -1);
  assert.ok(values.indexOf('30 days') > -1);
  assert.equal(values.indexOf('Rs. 99,000'), -1);
});

test('a claim whose quote is in the document is kept', function () {
  var L = e.indexLines(DOC);
  var r = e.verifyClaims(L, [{ text: 'Rent is due by the 5th.', quote: 'due on or before the 5th of every month' }], DOC);
  assert.equal(r.kept.length, 1);
  assert.equal(r.kept[0].line, 'L2');
  assert.equal(r.dropped.length, 0);
});

test('a claim with a quote that is not in the document is dropped', function () {
  var L = e.indexLines(DOC);
  var r = e.verifyClaims(L, [{ text: 'Rent is due by the 5th.', quote: 'rent is payable weekly' }], DOC);
  assert.equal(r.kept.length, 0);
  assert.equal(r.dropped[0].reason, 'quote is not in the document');
});

test('a claim that invents a number is dropped even with a good quote', function () {
  var L = e.indexLines(DOC);
  var r = e.verifyClaims(L, [{ text: 'The late fee is Rs. 9,999.', quote: 'late fee of Rs. 500' }], DOC);
  assert.equal(r.kept.length, 0);
  assert.match(r.dropped[0].reason, /number not in the document/);
});

test('a claim with no quote at all is dropped', function () {
  var L = e.indexLines(DOC);
  var r = e.verifyClaims(L, [{ text: 'You may be evicted.' }], DOC);
  assert.equal(r.kept.length, 0);
  assert.equal(r.dropped[0].reason, 'no quote given');
});

test('the checklist only picks lines that ask something of the reader', function () {
  var L = e.indexLines(DOC);
  var c = e.buildChecklist(L);
  assert.ok(c.length >= 2);
  c.forEach(function (row) { assert.ok(/must|due|give/.test(row.text)); });
});

test('a short quote cannot be matched, which keeps the gate strict', function () {
  var L = e.indexLines(DOC);
  assert.equal(e.lineForQuote(L, 'rent'), null);
});
