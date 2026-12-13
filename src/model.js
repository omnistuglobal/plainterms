/* The only place that talks to a model.

   Gemini on the free tier, key held server-side. It returns sentences with the
   exact line each one came from; nothing here is trusted until the gate in
   engine.js has checked it against the document. If no key is configured the
   app still works: the classifier, the facts, the checklist and the calendar
   export are all deterministic and need no model. */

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




export { MODELS, LANGS, promptFor, parseJson, callModel, callOnce, transcribe, BUDGET_MS, HINGLISH_MS };
