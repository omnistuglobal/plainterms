/* PlainTerms on Cloudflare Workers.

   One Worker: it serves the page, classifies the document, builds the action
   checklist, and — when a key is configured — asks Gemini for the plain-language
   sentences, which are then checked against the document before they reach the
   reader. The key never reaches the browser.

   Everything except the prose is deterministic and works with no key at all:
   the document type, the facts, the checklist, the due dates and the calendar
   export. That is deliberate. A tool someone relies on for a deadline should not
   stop working because a model quota ran out. */

import page from './public/index.html';
import sampleNotice from './data/sample-rent-notice.txt';
import sampleBank from './data/sample-bank-notice.txt';
import { indexLines, extractFacts, verifyClaims, buildChecklist } from './src/engine.js';
import { classify } from './src/classify.js';
import { buildActionPlan, toICS, toMarkdown } from './src/checklist.js';
import { callModel, promptFor, parseJson, transcribe, BUDGET_MS, HINGLISH_MS } from './src/model.js';

function json(obj, code = 200) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

/* Deterministic answer: type, evidence, facts, checklist, calendar. No model. */
function plan(text) {
  const type = classify(text);
  const actionPlan = buildActionPlan(text);
  return {
    mode: 'deterministic',
    type,
    lines: indexLines(text).length,
    facts: extractFacts(text),
    checklist: buildChecklist(indexLines(text)),
    plan: actionPlan,
    ics: toICS(actionPlan),
    markdown: toMarkdown(actionPlan)
  };
}

async function explain(body, env) {
  const text = String(body.text || '');
  const lang = String(body.lang || 'en');
  if (text.trim().length < 40) return { error: 'Paste at least a short document, 40 characters or more.' };

  const base = plan(text);
  const lines = indexLines(text);

  /* No key: hand back everything that can be established without a model, and
     say plainly that the plain-language part is what is missing. */
  if (!env.GEMINI_API_KEY) {
    return {
      ...base,
      note: 'No model key is configured on this deployment, so the plain-language summary is not available. Everything else on this page was read straight off the document.'
    };
  }

  const started = Date.now();
  let usedLang = lang;
  let note = '';
  let parsed = null;

  /* Hinglish gets a short leash: if it is slow the reader gets Hindi and is told
     so, rather than being left on a spinner. */
  if (lang === 'hinglish') {
    try {
      parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor('explain', text, 'hinglish'), HINGLISH_MS));
    } catch (e) { parsed = null; }
    if (!parsed) {
      usedLang = 'hi';
      note = 'The Hinglish version was slow, so these sentences are in Hindi.';
    }
  }

  if (!parsed) {
    const left = BUDGET_MS - (Date.now() - started);
    if (left < 6000) return { ...base, error: 'The model took too long to answer, so nothing is shown rather than something unchecked.', retry: true };
    try {
      parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor('explain', text, usedLang), left));
    } catch (e) {
      return { ...base, error: 'The model did not answer in time, so nothing is shown rather than something unchecked.', retry: true, detail: String(e.message).slice(0, 120) };
    }
  }
  if (!parsed) return { ...base, error: 'The model did not return usable JSON, so nothing is shown rather than something unchecked.', retry: true };

  const sections = {};
  let withheld = 0;
  for (const k of ['summary', 'obligations', 'deadlines', 'consequences', 'checklist']) {
    const v = verifyClaims(lines, parsed[k], text);
    sections[k] = v.kept;
    withheld += v.dropped.length;
  }
  return { ...base, mode: 'model', lang: usedLang, sections, withheld, took_ms: Date.now() - started, note };
}

async function ask(body, env) {
  const text = String(body.text || '');
  const q = String(body.question || '').trim();
  if (!q) return { error: 'Ask a question first.' };
  if (!env.GEMINI_API_KEY) return { error: 'The model key is not set on this deployment.' };
  const lines = indexLines(text);
  const parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor('ask', text, String(body.lang || 'en'), q), BUDGET_MS));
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
  return {
    text: t.text,
    unreadable_count: t.unreadable_count || 0,
    note: 'This text was typed out by a model from the photograph. It can be wrong. Check it against the paper before you trust the summary.'
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === 'POST') {
        const body = await request.json();
        if (url.pathname === '/api/plan') return json(plan(String(body.text || '')));
        if (url.pathname === '/api/explain') return json(await explain(body, env));
        if (url.pathname === '/api/ask') return json(await ask(body, env));
        if (url.pathname === '/api/transcribe') return json(await readPhoto(body, env));
        return json({ error: 'unknown endpoint' }, 404);
      }
      if (url.pathname === '/health') return json({ ok: true, model: !!env.GEMINI_API_KEY });
      if (url.pathname === '/data/sample-rent-notice.txt') {
        return new Response(sampleNotice, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      if (url.pathname === '/data/sample-bank-notice.txt') {
        return new Response(sampleBank, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    } catch (e) {
      return json({ error: String((e && e.message) || e) }, 500);
    }
  }
};
