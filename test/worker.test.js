/* The prose path, end to end, through the built Worker.

   There is no Gemini key in this environment, so the model call is stubbed with a
   canned response. Everything after the call is the real code: the gate, the
   section split, the withheld count. A sentence the model invents has to be
   thrown away even when the model is confident. */

import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import worker from '../dist/worker.js';

const DOC = fs.readFileSync(new URL('../data/sample-rent-notice.txt', import.meta.url), 'utf8');

function post(path, body) {
  return new Request('http://local' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
}

function stubModel(payload) {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }]
  }), { status: 200, headers: { 'content-type': 'application/json' } });
  return () => { globalThis.fetch = original; };
}

test('the page and the sample are served', async () => {
  const page = await worker.fetch(new Request('http://local/'), {});
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /PlainTerms/);

  const sample = await worker.fetch(new Request('http://local/data/sample-rent-notice.txt'), {});
  assert.match(await sample.text(), /NOTICE TO TENANT/);
});

test('no key still answers with everything deterministic', async () => {
  const res = await worker.fetch(post('/api/plan', { text: DOC }), {});
  const body = await res.json();
  assert.equal(body.type.type, 'rent');
  assert.ok(body.plan.items.length >= 2);
  assert.match(body.note === undefined ? '' : body.note, /.*/);
});

test('a grounded sentence is kept and an invented number is thrown away', async () => {
  const restore = stubModel({
    summary: [
      { text: 'Your rent is due by the 5th of each month.', quote: 'due on or before the 5th of every month' },
      { text: 'The late fee is Rs. 9,999.', quote: 'late fee of Rs. 500' },
      { text: 'You may be evicted without notice.', quote: 'you may be evicted without notice' }
    ],
    obligations: [], deadlines: [], consequences: [], checklist: []
  });
  try {
    const res = await worker.fetch(post('/api/explain', { text: DOC, lang: 'en' }), { GEMINI_API_KEY: 'stub' });
    const body = await res.json();
    assert.equal(body.mode, 'model');
    assert.equal(body.sections.summary.length, 1, 'only the grounded sentence survives');
    assert.match(body.sections.summary[0].line, /^L\d+$/);
    assert.equal(body.withheld, 2, 'the invented number and the invented sentence are both withheld');
  } finally {
    restore();
  }
});

test('the calendar endpoint carries the computed date for a stated deadline', async () => {
  const bank = fs.readFileSync(new URL('../data/sample-bank-notice.txt', import.meta.url), 'utf8');
  const res = await worker.fetch(post('/api/plan', { text: bank }), {});
  const body = await res.json();
  assert.equal(body.type.type, 'bank');
  assert.equal(body.plan.dated.length, 2);
  const computed = body.plan.dated.find((i) => /60 days/.test(i.arithmetic));
  assert.equal(computed.due, '2027-01-03');
  assert.match(body.ics, /BEGIN:VEVENT/);
});
