/* The only place that talks to a model. Gemini, free tier, no OpenAI.
   It returns claims, each with the exact line it came from; nothing here is
   trusted until engine.verifyClaims has checked it against the document. */
'use strict';

var MODELS = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite'];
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
   rather than shown to the reader as a failure. */
async function callModel(apiKey, prompt) {
  var lastErr = null;
  for (var m = 0; m < MODELS.length; m += 1) {
    for (var attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await callOnce(apiKey, MODELS[m], prompt);
      } catch (e) {
        lastErr = e;
        var busy = /http (429|500|503)/.test(String(e.message));
        if (!busy) { throw e; }
        await sleep(600 + attempt * 900);
      }
    }
  }
  throw lastErr || new Error('model unavailable');
}

async function callOnce(apiKey, modelName, prompt) {
  var r = await fetch(ENDPOINT + modelName + ':generateContent?key=' + encodeURIComponent(apiKey), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
    })
  });
  var body = await r.text();
  if (!r.ok) { throw new Error('model http ' + r.status + ': ' + body.slice(0, 200)); }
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

module.exports = { promptFor: promptFor, callModel: callModel, transcribe: transcribe, parseJson: parseJson, LANGS: LANGS };
