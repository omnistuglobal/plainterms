/* What the reader has to do, and by when.

   Two rules, both inherited from the quote gate:
   - an obligation is a line of the document, never a paraphrase;
   - a date is arithmetic on the document's own dates. If the document does not
     give the anchor date, the item is shown as unanchored instead of being
     dated from today, because a wrong deadline is worse than no deadline.

   Pure functions, no network, no model. Exports an .ics calendar and a printable
   checklist so the reader can carry the result out of the browser. */

import { indexLines, extractFacts } from './engine.js';

const MONTHS = {
  january: 0, jan: 0, february: 1, feb: 1, march: 2, mar: 2, april: 3, apr: 3,
  may: 4, june: 5, jun: 5, july: 6, jul: 6, august: 7, aug: 7, september: 8, sep: 8, sept: 8,
  october: 9, oct: 9, november: 10, nov: 10, december: 11, dec: 11
};

/* Every date written in the document, as a real date object. */
export function findDates(text) {
  const out = [];
  const src = String(text || '');
  let m;

  const re1 = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g;
  while ((m = re1.exec(src)) !== null) {
    const d = Number(m[1]), mo = Number(m[2]) - 1;
    let y = Number(m[3]);
    if (y < 100) y += 2000;
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(y, mo, d)) });
  }

  const re2 = /\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{4})\b/gi;
  while ((m = re2.exec(src)) !== null) {
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(Number(m[3]), MONTHS[m[2].toLowerCase()], Number(m[1]))) });
  }

  const re3 = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{1,2}),?\s+(\d{4})\b/gi;
  while ((m = re3.exec(src)) !== null) {
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]))) });
  }

  return out.filter((d) => !isNaN(d.date.getTime())).sort((a, b) => a.index - b.index);
}

const CUE = /\b(must|shall|required to|need to|needs to|should|has to|have to|submit|pay|paid|due|provide|attach|sign|return|complete|apply|renew|inform|notify|carry|produce|appear|clear|settle|vacate|review|report|attracts|require|liable)\b/i;

/* Lines that ask something of the reader, with the document's own words. */
export function findObligations(text) {
  const lines = indexLines(text);
  return lines
    .filter((l) => CUE.test(l.body) && l.body.trim().length > 20)
    .map((l) => ({ line: l.id, text: l.body.trim() }));
}

/* The date an obligation is due, computed from the document.
   Supported shapes, in the order they are tried:
     "within 30 days of 12 March 2026"   -> anchor + 30 days
     "on or before 12 March 2026"        -> that date
     "within 15 days" with one date in the document -> that date + 15 days
   Anything else stays unanchored with a reason. */
export function resolveDue(obligationText, docText) {
  const t = obligationText;
  const dates = findDates(docText);
  const within = /\bwithin\s+(\d{1,3})\s+(day|days|week|weeks|month|months)\b/i.exec(t);
  const absolute = /\b(?:on or before|before|by|not later than|latest by|upto|up to)\s+([^.,;]{4,40})/i.exec(t);

  const dateIn = (snippet) => {
    const found = findDates(snippet);
    return found.length ? found[0].date : null;
  };

  if (within) {
    const n = Number(within[1]);
    const unit = within[2].toLowerCase();
    const anchorInText = dateIn(t.replace(within[0], ''));
    const anchor = anchorInText || (dates.length ? dates[0].date : null);
    if (!anchor) {
      return { due: null, unanchored: true, reason: 'the document gives a period but no date to count it from' };
    }
    const due = new Date(anchor.getTime());
    if (unit.startsWith('day')) due.setUTCDate(due.getUTCDate() + n);
    else if (unit.startsWith('week')) due.setUTCDate(due.getUTCDate() + n * 7);
    else due.setUTCMonth(due.getUTCMonth() + n);
    return {
      due,
      unanchored: false,
      arithmetic: `${n} ${unit} after ${fmt(anchor)}${anchorInText ? '' : ' (the first date in the document)'}`
    };
  }

  if (absolute) {
    const d = dateIn(absolute[1]);
    if (d) return { due: d, unanchored: false, arithmetic: `on or before ${fmt(d)} as the document states` };
  }

  /* "on or before the 5th of every month" is a real deadline with no single
     date. It is reported as what it is, monthly, instead of being turned into
     an invented date. */
  const monthly = /\b(\d{1,2})(?:st|nd|rd|th)\s+of\s+(?:every|each)\s+month/i.exec(t);
  if (monthly) {
    return { due: null, unanchored: true, recurring: `every month, on the ${monthly[1]}${ordinal(monthly[1])}` };
  }

  return { due: null, unanchored: true, reason: 'no due date stated in this line' };
}

function ordinal(n) {
  const v = Number(n);
  if (v % 100 >= 11 && v % 100 <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][v % 10] || 'th';
}

export function fmt(d) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function ymd(d) {
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
}

/* The whole checklist, in the order the document sets it. */
export function buildActionPlan(text, opts = {}) {
  const obligations = findObligations(text);
  const items = obligations.map((o, i) => {
    const r = resolveDue(o.text, text);
    return {
      n: i + 1,
      line: o.line,
      text: o.text,
      due: r.due ? r.due.toISOString().slice(0, 10) : null,
      dueLabel: r.due ? fmt(r.due) : null,
      unanchored: r.unanchored,
      recurring: r.recurring || null,
      arithmetic: r.arithmetic || r.recurring || r.reason || null
    };
  });
  const dated = items.filter((i) => i.due).sort((a, b) => (a.due < b.due ? -1 : 1));
  return {
    items,
    dated,
    undated: items.filter((i) => !i.due),
    facts: extractFacts(text),
    summary: {
      total: items.length,
      withDates: dated.length,
      withoutDates: items.length - dated.length
    }
  };
}

/* RFC 5545. Line folding at 73 characters so strict calendar clients accept it. */
function fold(line) {
  if (line.length <= 73) return line;
  const parts = [];
  let rest = line;
  parts.push(rest.slice(0, 73));
  rest = rest.slice(73);
  while (rest.length) { parts.push(' ' + rest.slice(0, 72)); rest = rest.slice(72); }
  return parts.join('\r\n');
}

function esc(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function toICS(plan, opts = {}) {
  const stamp = (opts.now || new Date()).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const uidBase = opts.uidBase || 'plainterms';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PlainTerms//Action checklist//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];
  plan.dated.forEach((item, i) => {
    lines.push('BEGIN:VEVENT');
    lines.push(fold(`UID:${uidBase}-${i + 1}@plainterms`));
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${ymd(new Date(item.due + 'T00:00:00Z'))}`);
    lines.push(fold(`SUMMARY:${esc('Due: ' + firstClause(item.text))}`));
    lines.push(fold(`DESCRIPTION:${esc(`${item.text}\n\nFrom the document, ${item.line}: "${item.text}"\nCalculated: ${item.arithmetic || ''}`)}`));
    lines.push('TRANSP:TRANSPARENT');
    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-P7D');
    lines.push('ACTION:DISPLAY');
    lines.push(fold(`DESCRIPTION:${esc('One week to: ' + firstClause(item.text))}`));
    lines.push('END:VALARM');
    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-P1D');
    lines.push('ACTION:DISPLAY');
    lines.push(fold(`DESCRIPTION:${esc('Tomorrow: ' + firstClause(item.text))}`));
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

function firstClause(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  return t.length > 70 ? t.slice(0, 67).trim() + '...' : t;
}

/* A printable page for a legal-aid desk: what to do, by when, and the line it
   came from, so the person can be shown the paper. */
export function toMarkdown(plan, opts = {}) {
  const out = [];
  out.push('# Action checklist');
  if (opts.documentType) out.push('');
  out.push('');
  out.push(`From the document: ${plan.summary.total} things to do, ${plan.summary.withDates} with a date.`);
  out.push('');
  if (plan.dated.length) {
    out.push('## By date');
    out.push('');
    for (const i of plan.dated) {
      out.push(`- [ ] **${i.dueLabel}** — ${i.text}`);
      out.push(`      ${i.line} · calculated: ${i.arithmetic}`);
    }
    out.push('');
  }
  if (plan.undated.length) {
    out.push('## No date in the document');
    out.push('');
    for (const i of plan.undated) {
      out.push(`- [ ] ${i.text}`);
      out.push(`      ${i.line} · ${i.arithmetic}`);
    }
    out.push('');
  }
  out.push('Every line above is quoted from the document. A date marked as calculated was worked out from a period and a date the document gives.');
  return out.join('\n');
}
