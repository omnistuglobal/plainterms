/* PlainTerms on Cloudflare Workers: one file, no dependencies.
   The page is served from here, and the model call happens here so the key
   never reaches the browser. The verification logic is the same code as
   src/engine.js in the repository. */

/* engine (shared with src/engine.js)
   It turns a document into numbered lines, pulls out the facts that carry
   obligations (dates, amounts, who must act), and checks every sentence the
   model writes against the document. If a sentence cannot be traced to a line,
   it does not reach the reader. */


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



/* The only place that talks to a model. Gemini, free tier, no OpenAI.
   It returns claims, each with the exact line it came from; nothing here is
   trusted until engine.verifyClaims has checked it against the document. */


var MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.5-flash'];
var ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';

var LANGS = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  hinglish: 'Hinglish (Hindi written in Latin script, the way people text)'
};

function promptFor(kind, docText, lang, question) {
  var outLang = LANGS[lang] || LANGS.en;
  var base = [
    'You explain official documents to people who find them hard to read.',
    'You may only use what is written in the document below. Never add a fact, a number, a date or a deadline that is not in it.',
    'Write every sentence in ' + outLang + '.',
    'For each sentence you write, give the exact words copied from the document that support it, as "quote".',
    'The quote must be a verbatim substring of the document, at least 8 characters, copied character for character.',
    'If the document does not answer something, say so in one sentence with the quote "NOT IN DOCUMENT" and do not guess.',
    'Return JSON only, no prose around it.'
  ].join('\n');

  var shape;
  if (kind === 'ask') {
    shape = '{"answer":[{"text":"...","quote":"..."}]}';
    return base + '\n\nReturn exactly this shape: ' + shape +
      '\n\nQuestion from the reader: ' + question +
      '\n\nDOCUMENT:\n' + docText;
  }
  shape = '{"summary":[{"text":"...","quote":"..."}],"obligations":[{"text":"...","quote":"..."}],' +
    '"deadlines":[{"text":"...","quote":"..."}],"consequences":[{"text":"...","quote":"..."}],' +
    '"checklist":[{"text":"...","quote":"..."}]}';
  return base + '\n\nReturn exactly this shape: ' + shape +
    '\n\nUse these keys: summary (3 to 5 sentences on what this document is and what it does), ' +
    'obligations (what the reader must do), deadlines (every date or time limit, with what it is for), ' +
    'consequences (what happens if the reader does not act), checklist (ordered next steps).\n\nDOCUMENT:\n' + docText;
}

function parseJson(text) {
  var t = String(text || '').trim();
  var i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j < i) { return null; }
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; }
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* Free-tier capacity comes and goes, so a busy model is retried on the next one
   rather than shown to the reader as a failure. Every call runs against a
   budget, so a reader never waits on a model that is not answering. */
var BUDGET_MS = 40000;
var HINGLISH_MS = 16000;

async function callModel(apiKey, prompt, budgetMs) {
  var deadline = Date.now() + (budgetMs || BUDGET_MS);
  var lastErr = null;
  for (var m = 0; m < MODELS.length; m += 1) {
    for (var attempt = 0; attempt < 2; attempt += 1) {
      var left = deadline - Date.now();
      if (left < 4000) { throw lastErr || new Error('model timeout'); }
      try {
        return await callOnce(apiKey, MODELS[m], prompt, Math.min(left, 30000));
      } catch (e) {
        lastErr = e;
        var busy = /http (429|500|503)|timeout|abort/i.test(String(e.message));
        if (!busy) { throw e; }
        if (deadline - Date.now() < 5000) { throw lastErr; }
        await sleep(400);
      }
    }
  }
  throw lastErr || new Error('model unavailable');
}

async function callOnce(apiKey, modelName, prompt, timeoutMs) {
  var ctl = new AbortController();
  var timer = setTimeout(function () { ctl.abort(); }, timeoutMs || 30000);
  var body;
  try {
    var r = await fetch(ENDPOINT + modelName + ':generateContent?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
      })
    });
    body = await r.text();
    if (!r.ok) { throw new Error('model http ' + r.status + ': ' + body.slice(0, 200)); }
  } catch (e) {
    if (ctl.signal.aborted) { throw new Error('model timeout after ' + Math.round((timeoutMs || 30000) / 1000) + 's'); }
    throw e;
  } finally {
    clearTimeout(timer);
  }
  var d = JSON.parse(body);
  var parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
  return parts.map(function (p) { return p.text || ''; }).join('');
}

var TRANSCRIBE_PROMPT = [
  'Copy out every word of this document image exactly as it appears.',
  'Keep the line breaks. Do not summarise, translate, correct spelling, fix grammar or add anything.',
  'If a word is unreadable, write [unreadable] in its place.',
  'Return JSON only: {"text":"...","unreadable_count":0}'
].join('\n');

async function transcribe(apiKey, base64, mimeType) {
  var lastErr = null;
  for (var m = 0; m < MODELS.length; m += 1) {
    for (var attempt = 0; attempt < 2; attempt += 1) {
      try {
        var r = await fetch(ENDPOINT + MODELS[m] + ':generateContent?key=' + encodeURIComponent(apiKey), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [
              { inline_data: { mime_type: mimeType, data: base64 } },
              { text: TRANSCRIBE_PROMPT }
            ] }],
            generationConfig: { temperature: 0, responseMimeType: 'application/json' }
          })
        });
        var body = await r.text();
        if (!r.ok) { throw new Error('model http ' + r.status + ': ' + body.slice(0, 160)); }
        var d = JSON.parse(body);
        var parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
        var txt = parts.map(function (p) { return p.text || ''; }).join('');
        return parseJson(txt);
      } catch (e) {
        lastErr = e;
        if (!/http (429|500|503)/.test(String(e.message))) { throw e; }
        await sleep(600 + attempt * 900);
      }
    }
  }
  throw lastErr || new Error('model unavailable');
}



const SAMPLE = `NOTICE TO TENANT
Dear Mr. Sharma,
This notice is issued under clause 7 of your rent agreement dated 12 March 2026 for the premises at Flat 4B, Ashoka Residency.
Your monthly rent of Rs. 12,000 is due on or before the 5th of every month. Payment received after the 10th of the month attracts a late fee of Rs. 500.
The security deposit of Rs. 24,000 will be refunded within 30 days of you handing over vacant possession, after deduction of any unpaid rent or damage.
If you wish to vacate, you must give 30 days written notice to the office. Notice given less than 30 days before the intended date will require payment of rent for the full notice period.
If the rent remains unpaid for 60 days, the agreement may be terminated and legal proceedings for eviction may be started.
Please carry this notice and your identity proof when you visit the office to collect the receipt.
`;

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PlainTerms - an official document in your words</title>
<style>
  :root{--ink:#15202b;--muted:#5b6b7c;--line:#dfe6ee;--bg:#f5f7fa;--card:#fff;--accent:#1f4bd8;--warn:#b54708;--warnbg:#fffaeb}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
  header{padding:26px 30px 16px;background:var(--card);border-bottom:1px solid var(--line)}
  h1{margin:0;font-size:25px;letter-spacing:-.02em}
  .sub{margin:7px 0 0;color:var(--muted);max-width:75ch}
  main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:20px;padding:20px 30px 36px;max-width:1400px}
  @media (max-width:940px){main{grid-template-columns:1fr;padding:14px 14px 26px}}
  .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}
  h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 10px}
  textarea{width:100%;min-height:240px;border:1px solid var(--line);border-radius:10px;padding:12px;font:14.5px/1.55 inherit;background:#fcfdfe}
  select,button{font:inherit}
  select{border:1px solid var(--line);border-radius:9px;padding:9px 10px;background:#fff}
  button{border:0;border-radius:10px;padding:11px 16px;font-weight:600;cursor:pointer}
  .primary{background:var(--accent);color:#fff}
  .ghost{background:#eef2f7;color:#31435a}
  .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}
  .sec{border-top:1px solid var(--line);padding:12px 0}
  .sec:first-child{border-top:0}
  .sec h3{margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
  .claim{margin:0 0 10px}
  .quote{margin:6px 0 0;padding:7px 10px;border-left:3px solid #c6d4e6;background:#f6f9fc;border-radius:0 6px 6px 0;
    font:13.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:#2a3b50;white-space:pre-wrap}
  .tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.05em;padding:1px 7px;border-radius:99px;background:#eef2f7;color:#41556d;margin-right:6px}
  .withheld{background:var(--warnbg);color:var(--warn);border-radius:10px;padding:10px 12px;font-size:14px;margin-bottom:12px}
  .facts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}
  .fact{background:#eef2f7;border-radius:99px;padding:3px 9px;font-size:13px;color:#31435a}
  .chat{margin-top:14px;display:flex;gap:8px}
  .chat input{flex:1;border:1px solid var(--line);border-radius:9px;padding:10px;font:inherit}
  .empty{color:var(--muted)}
  footer{padding:0 30px 30px;color:var(--muted);font-size:13.5px;max-width:1000px}
</style>
</head>
<body>
<header>
  <h1>PlainTerms</h1>
  <p class="sub">Paste an official document: a rent agreement, a bank letter, a government notice, a hospital discharge paper. You get what it says in plain words, in the language you pick, and every sentence shows the line of the document it came from. If the document does not say something, the page says so instead of guessing.</p>
</header>
<main>
  <section class="card">
    <h2>The document</h2>
    <textarea id="doc" placeholder="Paste the document text here."></textarea>
    <div class="row">
      <label class="ghost" style="border-radius:10px;padding:10px 14px;font-weight:600;cursor:pointer;background:#eef2f7;color:#31435a">
        Read a photo of it
        <input type="file" id="photo" accept="image/*" style="display:none">
      </label>
      <select id="lang" aria-label="Language">
        <option value="en">English</option>
        <option value="hi">हिंदी</option>
        <option value="hinglish">Hinglish</option>
      </select>
      <button class="primary" id="explain">Explain it</button>
      <button class="ghost" id="sample">Load a sample notice</button>
    </div>
    <p class="sub" id="status" style="font-size:13.5px"></p>
  </section>
  <section class="card">
    <h2>What it says</h2>
    <div id="out"><p class="empty">Nothing read yet. Paste a document and press Explain it.</p></div>
    <div class="chat" id="chatwrap" hidden>
      <input id="q" placeholder="Ask something about this document">
      <button class="ghost" id="ask">Ask</button>
    </div>
  </section>
</main>
<footer>
  <p><strong>How it decides:</strong> a model writes the plain-language sentences, and then every sentence is checked against the document: the quoted line must appear in the document character for character, and any number in the sentence must already exist in the document. Sentences that fail the check are thrown away and the page tells you how many.</p>
  <p><strong>What it is not:</strong> legal or medical advice. It reads one document and nothing else.</p>
</footer>
<script>
(function () {
  var doc = document.getElementById('doc');
  var out = document.getElementById('out');
  var status = document.getElementById('status');
  var chatwrap = document.getElementById('chatwrap');
  var TITLES = { summary: 'In short', obligations: 'What you must do', deadlines: 'Dates and time limits', consequences: 'If you do nothing', checklist: 'Next steps' };

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function renderClaims(list) {
    if (!list || !list.length) { return '<p class="empty">Nothing in the document supports a sentence here.</p>'; }
    return list.map(function (c) {
      return '<p class="claim">' + esc(c.text) + '<span class="quote"><span class="tag">' + esc(c.line) + '</span>' + esc(c.quote) + '</span></p>';
    }).join('');
  }

  function render(r) {
    if (r.error) { out.innerHTML = '<p class="empty">' + esc(r.error) + '</p>'; return; }
    var html = '';
    if (r.withheld) {
      html += '<p class="withheld">' + r.withheld + ' sentence(s) were written and then thrown away, because the quoted line was not found in the document or a number in them was not in it. They are not shown.</p>';
    }
    if (r.facts && r.facts.length) {
      html += '<div class="sec"><h3>Found in the document</h3><div class="facts">' +
        r.facts.map(function (f) { return '<span class="fact">' + esc(f.kind) + ': ' + esc(f.value) + '</span>'; }).join('') +
        '</div></div>';
    }
    var s = r.sections || {};
    Object.keys(TITLES).forEach(function (k) {
      if (s[k] && s[k].length) { html += '<div class="sec"><h3>' + TITLES[k] + '</h3>' + renderClaims(s[k]) + '</div>'; }
    });
    if (!html && r.checklist) {
      html += '<div class="sec"><h3>Lines that ask something of you</h3>' +
        r.checklist.map(function (c) { return '<p class="claim"><span class="tag">' + esc(c.line) + '</span>' + esc(c.text) + '</p>'; }).join('') + '</div>';
    }
    out.innerHTML = html;
    chatwrap.hidden = false;
    if (r.note) { status.textContent = r.note; }
  }

  document.getElementById('photo').onchange = function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) { return; }
    if (f.size > 3500000) { status.textContent = 'That photo is over 3.5 MB. Take a smaller one or paste the text.'; return; }
    status.textContent = 'Reading the photo...';
    var fr = new FileReader();
    fr.onload = function () {
      fetch('/api/transcribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: fr.result, mimeType: f.type }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (r.error) { status.textContent = r.error; return; }
          doc.value = r.text;
          status.innerHTML = '<strong>Check this text against the paper.</strong> ' + esc(r.note) +
            (r.unreadable_count ? ' ' + r.unreadable_count + ' word(s) were unreadable and are marked [unreadable].' : '') +
            ' Then press Explain it.';
        })
        .catch(function (e) { status.textContent = 'Photo read failed: ' + e.message; });
    };
    fr.readAsDataURL(f);
  };

  document.getElementById('sample').onclick = function () {
    fetch('./data/sample-rent-notice.txt').then(function (r) { return r.text(); }).then(function (t) { doc.value = t; status.textContent = 'Sample loaded: ' + t.length + ' characters.'; });
  };

  document.getElementById('explain').onclick = function () {
    var text = doc.value.trim();
    if (!text) { status.textContent = 'Paste a document first.'; return; }
    var btn = document.getElementById('explain');
    var started = Date.now();
    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 55000);
    btn.disabled = true;
    status.textContent = 'Reading...';
    function failed(msg) {
      status.innerHTML = esc(msg) + ' <button type="button" id="retry">Try again</button>';
      var rb = document.getElementById('retry');
      if (rb) { rb.onclick = function () { document.getElementById('explain').onclick(); }; }
    }
    fetch('/api/explain', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text, lang: document.getElementById('lang').value }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        clearTimeout(to);
        btn.disabled = false;
        if (r.error) { failed(r.error); return; }
        render(r);
        var took = Math.max(1, Math.round((Date.now() - started) / 1000));
        status.textContent = (r.note ? r.note + ' ' : '') + 'Read ' + r.lines + ' lines in ' + took + 's.';
      })
      .catch(function (e) {
        clearTimeout(to);
        btn.disabled = false;
        var aborted = ctl.signal.aborted || /abort/i.test(String(e && (e.name || e.message)));
        failed(aborted ? 'That took longer than a minute, so it was stopped. Nothing is shown rather than something unchecked.' : 'Request failed: ' + (e && e.message ? e.message : 'unknown'));
      });
  };

  document.getElementById('ask').onclick = function () {
    var q = document.getElementById('q').value.trim();
    if (!q) { return; }
    status.textContent = 'Asking...';
    fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: doc.value, question: q, lang: document.getElementById('lang').value }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        var html = '<div class="sec"><h3>Answer</h3>' + renderClaims(r.answer) + '</div>';
        out.insertAdjacentHTML('afterbegin', html);
        status.textContent = r.withheld ? (r.withheld + ' sentence(s) withheld by the check.') : '';
      })
      .catch(function (e) { status.textContent = 'Request failed: ' + e.message; });
  };
})();
</script>
</body>
</html>
`;

function json(obj, code = 200) {
  return new Response(JSON.stringify(obj), { status: code, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

async function explain(body, env) {
  const text = String(body.text || '');
  const lang = String(body.lang || 'en');
  if (text.trim().length < 40) return { error: 'Paste at least a short document, 40 characters or more.' };
  const lines = indexLines(text);
  const facts = extractFacts(text);
  if (!env.GEMINI_API_KEY) return { error: 'The model key is not set on this deployment.' };
  const started = Date.now();
  let usedLang = lang;
  let note = '';
  let parsed = null;

  /* Hinglish gets a short leash: if it is slow, the reader gets Hindi and is
     told so, rather than being left on a spinner. */
  if (lang === 'hinglish') {
    try {
      const rawHi = await callModel(env.GEMINI_API_KEY, promptFor('explain', text, 'hinglish'), HINGLISH_MS);
      parsed = parseJson(rawHi);
    } catch (e) { parsed = null; }
    if (!parsed) {
      usedLang = 'hi';
      note = 'The Hinglish version was slow, so these sentences are in Hindi.';
    }
  }

  if (!parsed) {
    const left = BUDGET_MS - (Date.now() - started);
    if (left < 6000) return { error: 'The model took too long to answer, so nothing is shown rather than something unchecked.', retry: true };
    try {
      const raw = await callModel(env.GEMINI_API_KEY, promptFor('explain', text, usedLang), left);
      parsed = parseJson(raw);
    } catch (e) {
      return { error: 'The model did not answer in time, so nothing is shown rather than something unchecked.', retry: true, detail: String(e.message).slice(0, 120) };
    }
  }
  if (!parsed) return { error: 'The model did not return usable JSON, so nothing is shown rather than something unchecked.', retry: true };

  const sections = {};
  let withheld = 0;
  ['summary', 'obligations', 'deadlines', 'consequences', 'checklist'].forEach(function (k) {
    const v = verifyClaims(lines, parsed[k], text);
    sections[k] = v.kept;
    withheld += v.dropped.length;
  });
  const out = { mode: 'model', lang: usedLang, lines: lines.length, facts: facts, checklist: buildChecklist(lines), sections: sections, withheld: withheld, took_ms: Date.now() - started };
  if (note) { out.note = note; out.fallback_from = 'hinglish'; }
  return out;
}

async function ask(body, env) {
  const text = String(body.text || '');
  const q = String(body.question || '').trim();
  if (!q) return { error: 'Ask a question first.' };
  if (!env.GEMINI_API_KEY) return { error: 'The model key is not set on this deployment.' };
  const lines = indexLines(text);
  const raw = await callModel(env.GEMINI_API_KEY, promptFor('ask', text, String(body.lang || 'en'), q), BUDGET_MS);
  const parsed = parseJson(raw);
  if (!parsed) return { error: 'The model did not return usable JSON.' };
  const v = verifyClaims(lines, parsed.answer || [], text);
  return { answer: v.kept, withheld: v.dropped.length, question: q };
}

async function readPhoto(body, env) {
  if (!env.GEMINI_API_KEY) return { error: 'The model key is not set on this deployment.' };
  const data = String(body.image || '').replace(/^data:[^;]+;base64,/, '');
  if (!data) return { error: 'No image received.' };
  if (data.length * 0.75 > 3500000) return { error: 'That image is over 3.5 MB. Photograph it smaller or paste the text.' };
  const t = await transcribe(env.GEMINI_API_KEY, data, String(body.mimeType || 'image/jpeg'));
  if (!t || !t.text) return { error: 'The photo could not be read. Paste the text instead.' };
  return { text: t.text, unreadable_count: t.unreadable_count || 0,
    note: 'This text was typed out by a model from the photograph. It can be wrong. Check it against the paper before you trust the summary.' };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === 'POST') {
        const body = await request.json();
        if (url.pathname === '/api/explain') return json(await explain(body, env));
        if (url.pathname === '/api/ask') return json(await ask(body, env));
        if (url.pathname === '/api/transcribe') return json(await readPhoto(body, env));
        return json({ error: 'unknown endpoint' }, 404);
      }
      if (url.pathname === '/health') return json({ ok: true, model: !!env.GEMINI_API_KEY });
      if (url.pathname === '/data/sample-rent-notice.txt') {
        return new Response(SAMPLE, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  }
};
