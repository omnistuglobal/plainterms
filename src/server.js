/* PlainTerms server: static files plus two JSON endpoints.
   Every sentence that reaches the page has passed engine.verifyClaims first. */
'use strict';
var http = require('http');
var fs = require('fs');
var path = require('path');
var engine = require('./engine.js');
var model = require('./model.js');

var ROOT = path.join(__dirname, '..');
var KEY = process.env.GEMINI_API_KEY || '';
var PORT = process.env.PORT || 8080;

function json(res, code, obj) {
  var b = JSON.stringify(obj);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(b);
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    var chunks = [], size = 0;
    req.on('data', function (c) {
      size += c.length;
      if (size > 400000) { reject(new Error('document too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () { resolve(Buffer.concat(chunks).toString('utf8')); });
    req.on('error', reject);
  });
}

function verifySection(lines, claims, fullText) {
  return engine.verifyClaims(lines, claims || [], fullText);
}

async function handleExplain(body) {
  var text = String(body.text || '');
  var lang = String(body.lang || 'en');
  if (text.trim().length < 40) { return { error: 'Paste at least a short document, 40 characters or more.' }; }
  var lines = engine.indexLines(text);
  var facts = engine.extractFacts(text);

  if (!KEY) {
    return {
      mode: 'extract-only',
      lines: lines.length,
      facts: facts,
      checklist: engine.buildChecklist(lines),
      sections: {},
      withheld: 0,
      note: 'No model key set on this server, so only the document itself was read: facts and steps are pulled straight from its lines.'
    };
  }

  var raw = await model.callModel(KEY, model.promptFor('explain', text, lang));
  var parsed = model.parseJson(raw);
  if (!parsed) { return { error: 'The model did not return usable JSON. Nothing is shown rather than something unchecked.' }; }

  var sections = {}, withheld = 0;
  ['summary', 'obligations', 'deadlines', 'consequences', 'checklist'].forEach(function (k) {
    var v = verifySection(lines, parsed[k], text);
    sections[k] = v.kept;
    withheld += v.dropped.length;
  });

  return {
    mode: 'model',
    lang: lang,
    lines: lines.length,
    facts: facts,
    checklist: engine.buildChecklist(lines),
    sections: sections,
    withheld: withheld
  };
}

async function handleAsk(body) {
  var text = String(body.text || '');
  var q = String(body.question || '').trim();
  var lang = String(body.lang || 'en');
  if (!q) { return { error: 'Ask a question first.' }; }
  if (!KEY) { return { error: 'No model key on this server.' }; }
  var lines = engine.indexLines(text);
  var raw = await model.callModel(KEY, model.promptFor('ask', text, lang, q));
  var parsed = model.parseJson(raw);
  if (!parsed) { return { error: 'The model did not return usable JSON.' }; }
  var v = engine.verifyClaims(lines, parsed.answer || [], text);
  return { mode: 'model', answer: v.kept, withheld: v.dropped.length, question: q };
}

var MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.md': 'text/plain; charset=utf-8' };

http.createServer(async function (req, res) {
  try {
    if (req.method === 'POST' && req.url === '/api/explain') {
      var b = JSON.parse(await readBody(req));
      return json(res, 200, await handleExplain(b));
    }
    if (req.method === 'POST' && req.url === '/api/ask') {
      var b2 = JSON.parse(await readBody(req));
      return json(res, 200, await handleAsk(b2));
    }
    if (req.method === 'POST' && req.url === '/api/transcribe') {
      if (!KEY) { return json(res, 200, { error: 'No model key on this server, so a photo cannot be read here.' }); }
      var b3 = JSON.parse(await readBody(req));
      var data = String(b3.image || '').replace(/^data:[^;]+;base64,/, '');
      var mime = String(b3.mimeType || 'image/jpeg');
      if (!data) { return json(res, 200, { error: 'No image received.' }); }
      if (Buffer.byteLength(data, 'base64') > 3500000) { return json(res, 200, { error: 'That image is over 3.5 MB. Photograph it smaller or paste the text.' }); }
      var t = await model.transcribe(KEY, data, mime);
      if (!t || !t.text) { return json(res, 200, { error: 'The photo could not be read. Paste the text instead.' }); }
      return json(res, 200, {
        text: t.text,
        unreadable_count: t.unreadable_count || 0,
        note: 'This text was typed out by a model from the photograph. It can be wrong. Check it against the paper before you trust the summary.'
      });
    }
    if (req.url === '/health') { return json(res, 200, { ok: true, model: !!KEY }); }
    var p = req.url.split('?')[0];
    if (p === '/') { p = '/index.html'; }
    var file = path.join(ROOT, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('not found');
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    json(res, 500, { error: String(e.message || e) });
  }
}).listen(PORT, function () { console.log('plainterms on ' + PORT + (KEY ? ' with model' : ' without model key')); });
