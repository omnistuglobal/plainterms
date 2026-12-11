/* PlainTerms engine - pure functions, no network, no model.
   It turns a document into numbered lines, pulls out the facts that carry
   obligations (dates, amounts, who must act), and checks every sentence the
   model writes against the document. If a sentence cannot be traced to a line,
   it does not reach the reader. */
'use strict';

function toLines(text) {
  return String(text || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(function (l) { return l.replace(/\s+$/, ''); })
    .filter(function (l) { return l.trim().length > 0; });
}

/* A line id is L1, L2 ... and the reader sees it next to every quote. */
function indexLines(text) {
  return toLines(text).map(function (body, i) { return { id: 'L' + (i + 1), n: i + 1, body: body }; });
}

var MONTHS = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)';

/* Dates, amounts and durations, found in the document itself, never invented. */
function extractFacts(text) {
  var src = String(text || '');
  var facts = [];
  var seen = {};

  function push(kind, value, index) {
    var k = kind + '|' + value.toLowerCase();
    if (seen[k]) { return; }
    seen[k] = true;
    facts.push({ kind: kind, value: value, index: index });
  }

  var re;
  // 12/03/2027, 12-03-2027
  re = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g;
  var m;
  while ((m = re.exec(src)) !== null) { push('date', m[0], m.index); }

  // 3 March 2027, March 3, 2027
  re = new RegExp('\\b(\\d{1,2})\\s+' + MONTHS + '\\s+(\\d{4})\\b', 'gi');
  while ((m = re.exec(src)) !== null) { push('date', m[0], m.index); }
  re = new RegExp('\\b' + MONTHS + '\\s+(\\d{1,2}),?\\s+(\\d{4})\\b', 'gi');
  while ((m = re.exec(src)) !== null) { push('date', m[0], m.index); }

  // amounts with a currency word or symbol
  re = /(?:₹|rs\.?|inr|\$|usd|eur|€|£)\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:rupees|rs|inr|dollars|usd|euros?)\b/gi;
  while ((m = re.exec(src)) !== null) { push('amount', m[0].trim(), m.index); }

  // durations and windows: 30 days, 3 months, 48 hours
  re = /\b\d{1,3}\s+(?:calendar\s+)?(day|days|week|weeks|month|months|year|years|hour|hours)\b/gi;
  while ((m = re.exec(src)) !== null) { push('period', m[0], m.index); }

  return facts.sort(function (a, b) { return a.index - b.index; });
}

/* Which line does this snippet come from? Used to attach a line id to a quote. */
function lineForQuote(lines, quote) {
  var q = String(quote || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (q.length < 8) { return null; }
  for (var i = 0; i < lines.length; i += 1) {
    var body = lines[i].body.replace(/\s+/g, ' ').toLowerCase();
    if (body.indexOf(q) > -1) { return lines[i].id; }
  }
  return null;
}

/* The gate. A claim survives only when its quote is really in the document and
   the claim does not introduce a number the document does not contain. */
function verifyClaims(lines, claims, fullText) {
  var kept = [], dropped = [];
  var src = String(fullText || '').replace(/\s+/g, ' ').toLowerCase();
  (claims || []).forEach(function (c) {
    var text = String(c.text || '').trim();
    var quote = String(c.quote || '').trim();
    var line = lineForQuote(lines, quote);
    var reason = null;
    if (!text) { reason = 'empty claim'; }
    else if (!quote) { reason = 'no quote given'; }
    else if (!line) { reason = 'quote is not in the document'; }
    else {
      var numbers = text.match(/\d[\d,]*(?:\.\d{1,2})?/g) || [];
      for (var i = 0; i < numbers.length; i += 1) {
        if (src.indexOf(numbers[i].toLowerCase()) === -1) { reason = 'number not in the document: ' + numbers[i]; break; }
      }
    }
    if (reason) { dropped.push({ text: text, quote: quote, reason: reason }); }
    else { kept.push({ text: text, quote: quote, line: line }); }
  });
  return { kept: kept, dropped: dropped };
}

/* What the reader must do, in the order the document sets it. Built from the
   document's own imperative lines, so nothing is invented. */
function buildChecklist(lines) {
  var out = [];
  var cue = /\b(must|shall|required to|need to|needs to|should|has to|have to|submit|pay|provide|attach|sign|return|complete|apply|renew|inform|notify|carry|produce|within|before|on or before|by)\b/i;
  lines.forEach(function (l) {
    if (cue.test(l.body) && l.body.length > 25) {
      out.push({ line: l.id, text: l.body.trim() });
    }
  });
  return out.slice(0, 12);
}

module.exports = { toLines: toLines, indexLines: indexLines, extractFacts: extractFacts, lineForQuote: lineForQuote, verifyClaims: verifyClaims, buildChecklist: buildChecklist };
