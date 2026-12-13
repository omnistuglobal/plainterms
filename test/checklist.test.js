import test from 'node:test';
import assert from 'node:assert';
import { buildActionPlan, resolveDue, toICS, toMarkdown, findDates } from '../src/checklist.js';

const DOC = `NOTICE TO TENANT
Date: 12 March 2026
Your monthly rent of Rs. 12,000 is due on or before the 5th of every month.
You must pay the arrears of Rs. 12,000 within 30 days of 12 March 2026.
Please carry this notice and your identity proof when you visit the office.
The security deposit will be refunded within 30 days of 12 March 2026.`;

test('dates in the document are found, not invented', () => {
  const d = findDates(DOC);
  assert.ok(d.length >= 1);
  assert.equal(d[0].raw, '12 March 2026');
});

test('a period counted from a stated date is computed', () => {
  const r = resolveDue('The deposit is refunded within 30 days of 12 March 2026.', DOC);
  assert.equal(r.unanchored, false);
  assert.equal(r.due.toISOString().slice(0, 10), '2026-04-11');
  assert.match(r.arithmetic, /30 day/);
});

test('a period with no anchor date is not given one', () => {
  const r = resolveDue('You must pay the arrears within 30 days.', 'No dates here at all.');
  assert.equal(r.unanchored, true);
  assert.equal(r.due, null);
  assert.match(r.reason, /no due date|no date/);
});

test('the plan quotes the document and keeps undated items separate', () => {
  const p = buildActionPlan(DOC);
  assert.ok(p.summary.total >= 2);
  assert.ok(p.items.every((i) => i.line && i.text));
  assert.ok(p.undated.length >= 1);
});

test('the calendar file is a valid-shaped ics with one event per dated item', () => {
  const p = buildActionPlan(DOC);
  const ics = toICS(p, { now: new Date('2026-03-13T00:00:00Z') });
  assert.match(ics, /^BEGIN:VCALENDAR/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  const events = ics.match(/BEGIN:VEVENT/g) || [];
  assert.equal(events.length, p.dated.length);
  assert.match(ics, /DTSTART;VALUE=DATE:\d{8}/);
  assert.match(ics, /TRIGGER:-P7D/);
  assert.ok(ics.split('\r\n').every((l) => l.length <= 75), 'every ics line is folded under 75 characters');
});

test('the printable checklist carries the line reference', () => {
  const p = buildActionPlan(DOC);
  const md = toMarkdown(p);
  assert.match(md, /L\d+/);
  assert.match(md, /\[ \]/);
});
