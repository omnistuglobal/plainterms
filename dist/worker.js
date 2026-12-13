// public/index.html
var public_default = `<!doctype html>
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
        <option value="hi">\u0939\u093F\u0902\u0926\u0940</option>
        <option value="hinglish">Hinglish</option>
      </select>
      <button class="primary" id="explain">Explain it</button>
      <button class="ghost" id="sample">Load a rent notice</button>
      <button class="ghost" id="sample2">Load a bank letter with a deadline</button>
    </div>
    <p class="sub" id="status" style="font-size:13.5px"></p>
  </section>
  <section class="card">
    <div id="kind"></div>
    <h2>What it says</h2>
    <div id="out"><p class="empty">Nothing read yet. Paste a document and press Explain it.</p></div>
    <div id="plan"></div>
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
  var kindBox = document.getElementById('kind');
  var planBox = document.getElementById('plan');
  var TITLES = { summary: 'In short', obligations: 'What you must do', deadlines: 'Dates and time limits', consequences: 'If you do nothing', checklist: 'Next steps' };
  var lastPlan = null;

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function renderClaims(list) {
    if (!list || !list.length) { return '<p class="empty">Nothing in the document supports a sentence here.</p>'; }
    return list.map(function (c) {
      return '<p class="claim">' + esc(c.text) + '<span class="quote"><span class="tag">' + esc(c.line) + '</span>' + esc(c.quote) + '</span></p>';
    }).join('');
  }

  function renderKind(t) {
    if (!t) { kindBox.innerHTML = ''; return; }
    var pct = Math.round((1 - t.margin) * 100);
    var head = t.abstained
      ? '<span class="tag" style="background:#fffaeb;color:#b54708">not sure</span>'
      : '<span class="tag" style="background:#e7f6ec;color:#116329">' + esc(t.label) + '</span>';
    var why = (t.evidence || []).slice(0, 5).map(function (e) { return esc(e.term); }).join(', ');
    var html = '<div class="sec"><h3>What kind of document this is</h3><p class="claim">' + head;
    if (t.abstained) {
      html += ' The wording is not clearly one kind, so the checklist below is not specialised. Nearest guess: <strong>' + esc(t.nearestLabel) + '</strong>.';
    }
    html += '</p>';
    if (why) html += '<p class="sub" style="font-size:13px;margin:6px 0 0">Read from: ' + why + '</p>';
    html += '</div>';
    kindBox.innerHTML = html;
  }

  function renderPlan(p) {
    if (!p || !p.plan) { planBox.innerHTML = ''; return; }
    lastPlan = p;
    var items = p.plan.items || [];
    if (!items.length) { planBox.innerHTML = ''; return; }
    var html = '<div class="sec"><h3>What to do, and by when</h3>';
    var dated = p.plan.dated || [], undated = p.plan.undated || [];
    dated.forEach(function (i) {
      html += '<p class="claim"><strong>' + esc(i.dueLabel) + '</strong> &mdash; ' + esc(i.text) +
        '<span class="quote"><span class="tag">' + esc(i.line) + '</span>' + esc(i.arithmetic || '') + '</span></p>';
    });
    undated.forEach(function (i) {
      var note = i.recurring ? esc(i.recurring) : 'no date in this line';
      html += '<p class="claim">' + esc(i.text) +
        '<span class="quote"><span class="tag">' + esc(i.line) + '</span>' + note + '</span></p>';
    });
    html += '<div class="row">';
    if (dated.length) html += '<button class="ghost" id="ics">Download calendar (.ics)</button>';
    html += '<button class="ghost" id="print">Print this checklist</button>';
    html += '<button class="ghost" id="speak">Sunao / read it aloud</button>';
    html += '</div></div>';
    planBox.innerHTML = html;

    if (document.getElementById('ics')) {
      document.getElementById('ics').onclick = function () {
        var blob = new Blob([p.ics], { type: 'text/calendar;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'plainterms-checklist.ics';
        a.click();
        URL.revokeObjectURL(a.href);
      };
    }
    document.getElementById('print').onclick = function () {
      var w = window.open('', '_blank');
      if (!w) { status.textContent = 'The print window was blocked by the browser.'; return; }
      w.document.write('<pre style="font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;white-space:pre-wrap;padding:24px">' + esc(p.markdown) + '</pre>');
      w.document.close();
      w.print();
    };
    document.getElementById('speak').onclick = function () { speak(); };
  }

  /* Read aloud with the phone's own voice. No account, no key, nothing uploaded.
     Hinglish is read by the Hindi voice, which mispronounces English words; the
     page says so rather than pretending otherwise. */
  function speak() {
    if (!('speechSynthesis' in window)) { status.textContent = 'This browser has no speech synthesis, so it cannot read aloud.'; return; }
    window.speechSynthesis.cancel();
    var langSel = document.getElementById('lang').value;
    var lang = langSel === 'en' ? 'en-IN' : 'hi-IN';
    var hasVoice = window.speechSynthesis.getVoices().some(function (v) { return v.lang && v.lang.indexOf(lang.slice(0, 2)) === 0; });
    if (!hasVoice) { status.textContent = 'This phone has no ' + (lang === 'hi-IN' ? 'Hindi' : 'English') + ' voice installed, so read-aloud is unavailable.'; return; }
    var parts = [];
    if (lastPlan && lastPlan.plan) {
      (lastPlan.plan.dated || []).forEach(function (i) { parts.push(i.dueLabel + '. ' + i.text); });
      (lastPlan.plan.undated || []).forEach(function (i) { parts.push(i.text); });
    }
    var prose = [];
    Array.prototype.forEach.call(out.querySelectorAll('.claim'), function (el) {
      var t = el.childNodes[0];
      if (t && t.textContent) prose.push(t.textContent.trim());
    });
    parts = prose.concat(parts);
    if (!parts.length) { status.textContent = 'Nothing to read yet.'; return; }
    parts.forEach(function (text) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    });
    status.textContent = 'Reading aloud' + (lang === 'hi-IN' ? ' with the Hindi voice. English words may sound wrong.' : '.');
  }

  function renderProse(r) {
    if (!r) { return; }
    if (!r.sections) {
      out.innerHTML = '<p class="empty">' + esc(r.note || r.error || 'No plain-language summary was produced.') + '</p>';
      return;
    }
    var html = '';
    if (r.withheld) {
      html += '<p class="withheld">' + r.withheld + ' sentence(s) were written and then thrown away, because the quoted line was not found in the document or a number in them was not in it. They are not shown.</p>';
    }
    var s = r.sections || {};
    Object.keys(TITLES).forEach(function (k) {
      if (s[k] && s[k].length) { html += '<div class="sec"><h3>' + TITLES[k] + '</h3>' + renderClaims(s[k]) + '</div>'; }
    });
    if (html) { out.innerHTML = html; chatwrap.hidden = false; }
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

  function loadSample(path) {
    fetch(path).then(function (r) { return r.text(); }).then(function (t) {
      doc.value = t;
      status.textContent = 'Sample loaded: ' + t.length + ' characters. Press Explain it.';
    });
  }
  document.getElementById('sample').onclick = function () { loadSample('./data/sample-rent-notice.txt'); };
  document.getElementById('sample2').onclick = function () { loadSample('./data/sample-bank-notice.txt'); };

  document.getElementById('explain').onclick = function () {
    var text = doc.value.trim();
    if (!text) { status.textContent = 'Paste a document first.'; return; }
    var btn = document.getElementById('explain');
    var started = Date.now();
    btn.disabled = true;
    status.textContent = 'Reading the document...';
    out.innerHTML = '<p class="empty">Reading.</p>';
    planBox.innerHTML = '';
    kindBox.innerHTML = '';

    /* The deterministic half first: type, facts, checklist, dates. It needs no
       model, so it appears immediately even if the model is slow or absent. */
    fetch('/api/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text }) })
      .then(function (r) { return r.json(); })
      .then(function (p) {
        renderKind(p.type);
        renderPlan(p);
        status.textContent = p.lines + ' lines read. ';
      })
      .catch(function () { /* the model call below still runs */ });

    var ctl = new AbortController();
    var to = setTimeout(function () { ctl.abort(); }, 55000);
    function failed(msg) {
      btn.disabled = false;
      out.innerHTML = '<p class="empty">' + esc(msg) + '</p>';
    }
    fetch('/api/explain', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text, lang: document.getElementById('lang').value }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        clearTimeout(to);
        btn.disabled = false;
        if (r.error) { failed(r.error); return; }
        renderProse(r);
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

  /* ?demo=1 loads the sample notice and reads it, so a reviewer can see the
     whole page working without pasting anything. */
  var demoParam = new URLSearchParams(location.search).get('demo');
  if (demoParam) {
    var demoPath = demoParam === 'bank' ? './data/sample-bank-notice.txt' : './data/sample-rent-notice.txt';
    fetch(demoPath).then(function (r) { return r.text(); }).then(function (t) {
      doc.value = t;
      document.getElementById('explain').onclick();
    });
  }

  document.getElementById('ask').onclick = function () {
    var q = document.getElementById('q').value.trim();
    if (!q) { return; }
    status.textContent = 'Asking...';
    fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: doc.value, question: q, lang: document.getElementById('lang').value }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r.error) { status.textContent = r.error; return; }
        var html = '<div class="sec"><h3>Answer</h3>' + renderClaims(r.answer) + '</div>';
        out.insertAdjacentHTML('afterbegin', html);
        status.textContent = r.withheld ? (r.withheld + ' sentence(s) withheld by the check.') : '';
      })
      .catch(function (e) { status.textContent = 'Request failed: ' + e.message; });
  };
})();
<\/script>
</body>
</html>
`;

// data/sample-rent-notice.txt
var sample_rent_notice_default = "NOTICE TO TENANT\nDear Mr. Sharma,\nThis notice is issued under clause 7 of your rent agreement dated 12 March 2026 for the premises at Flat 4B, Ashoka Residency.\nYour monthly rent of Rs. 12,000 is due on or before the 5th of every month. Payment received after the 10th of the month attracts a late fee of Rs. 500.\nThe security deposit of Rs. 24,000 will be refunded within 30 days of you handing over vacant possession, after deduction of any unpaid rent or damage.\nIf you wish to vacate, you must give 30 days written notice to the office. Notice given less than 30 days before the intended date will require payment of rent for the full notice period.\nIf the rent remains unpaid for 60 days, the agreement may be terminated and legal proceedings for eviction may be started.\nPlease carry this notice and your identity proof when you visit the office to collect the receipt.\n";

// data/sample-bank-notice.txt
var sample_bank_notice_default = "STATE BANK OF INDIA\nCivil Lines Branch, Kanpur\nIFSC SBIN0412345\n\nRef: 4471/26                                    Date: 4 November 2026\n\nTo,\nMrs. Sunita Devi\nB-7 Gandhi Nagar, Kanpur\n\nNOTICE OF DEFAULT IN LOAN ACCOUNT\n\nDear Madam,\n\nThe home loan account No. 31185339684 availed by you has been classified as a Non Performing Asset on 4 November 2026 in accordance with the directions of the Reserve Bank of India.\n\nThe total amount outstanding as on 4 November 2026 is Rs. 6,42,000, comprising principal of Rs. 5,80,000 and interest of Rs. 62,000.\n\nYou are hereby called upon to repay the entire outstanding amount within 60 days from the date of this notice. If the amount is not paid within that period, the Bank shall be entitled to take possession of the secured assets.\n\nYou must submit a written representation to the Authorised Officer at the branch on or before 19 December 2026 if you wish to dispute the amount stated above.\n\nPlease note that credit information relating to this default has been reported to the credit information companies, and a late payment charge of Rs. 750 has been debited to the account.\n\nAuthorised Officer\nState Bank of India\n+91 9876543210\n";

// src/engine.js
function toLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").map(function(l) {
    return l.replace(/\s+$/, "");
  }).filter(function(l) {
    return l.trim().length > 0;
  });
}
function indexLines(text) {
  return toLines(text).map(function(body, i) {
    return { id: "L" + (i + 1), n: i + 1, body };
  });
}
var MONTHS = "(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)";
function extractFacts(text) {
  var src = String(text || "");
  var facts = [];
  var seen = {};
  function push(kind, value, index) {
    var k = kind + "|" + value.toLowerCase();
    if (seen[k]) {
      return;
    }
    seen[k] = true;
    facts.push({ kind, value, index });
  }
  var re;
  re = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g;
  var m;
  while ((m = re.exec(src)) !== null) {
    push("date", m[0], m.index);
  }
  re = new RegExp("\\b(\\d{1,2})\\s+" + MONTHS + "\\s+(\\d{4})\\b", "gi");
  while ((m = re.exec(src)) !== null) {
    push("date", m[0], m.index);
  }
  re = new RegExp("\\b" + MONTHS + "\\s+(\\d{1,2}),?\\s+(\\d{4})\\b", "gi");
  while ((m = re.exec(src)) !== null) {
    push("date", m[0], m.index);
  }
  re = /(?:₹|rs\.?|inr|\$|usd|eur|€|£)\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:rupees|rs|inr|dollars|usd|euros?)\b/gi;
  while ((m = re.exec(src)) !== null) {
    push("amount", m[0].trim(), m.index);
  }
  re = /\b\d{1,3}\s+(?:calendar\s+)?(day|days|week|weeks|month|months|year|years|hour|hours)\b/gi;
  while ((m = re.exec(src)) !== null) {
    push("period", m[0], m.index);
  }
  return facts.sort(function(a, b) {
    return a.index - b.index;
  });
}
function lineForQuote(lines, quote) {
  var q = String(quote || "").trim().replace(/\s+/g, " ").toLowerCase();
  if (q.length < 8) {
    return null;
  }
  for (var i = 0; i < lines.length; i += 1) {
    var body = lines[i].body.replace(/\s+/g, " ").toLowerCase();
    if (body.indexOf(q) > -1) {
      return lines[i].id;
    }
  }
  return null;
}
function verifyClaims(lines, claims, fullText) {
  var kept = [], dropped = [];
  var src = String(fullText || "").replace(/\s+/g, " ").toLowerCase();
  (claims || []).forEach(function(c) {
    var text = String(c.text || "").trim();
    var quote = String(c.quote || "").trim();
    var line = lineForQuote(lines, quote);
    var reason = null;
    if (!text) {
      reason = "empty claim";
    } else if (!quote) {
      reason = "no quote given";
    } else if (!line) {
      reason = "quote is not in the document";
    } else {
      var numbers = text.match(/\d[\d,]*(?:\.\d{1,2})?/g) || [];
      for (var i = 0; i < numbers.length; i += 1) {
        if (src.indexOf(numbers[i].toLowerCase()) === -1) {
          reason = "number not in the document: " + numbers[i];
          break;
        }
      }
    }
    if (reason) {
      dropped.push({ text, quote, reason });
    } else {
      kept.push({ text, quote, line });
    }
  });
  return { kept, dropped };
}
function buildChecklist(lines) {
  var out = [];
  var cue = /\b(must|shall|required to|need to|needs to|should|has to|have to|submit|pay|provide|attach|sign|return|complete|apply|renew|inform|notify|carry|produce|within|before|on or before|by)\b/i;
  lines.forEach(function(l) {
    if (cue.test(l.body) && l.body.length > 25) {
      out.push({ line: l.id, text: l.body.trim() });
    }
  });
  return out.slice(0, 12);
}

// src/lexicon.js
var LEXICON = {
  rent: [
    "tenant",
    "landlord",
    "rent",
    "lease",
    "licence",
    "license",
    "premises",
    "vacate",
    "security deposit",
    "tenancy",
    "lessor",
    "lessee",
    "eviction",
    "kiraya",
    "possession",
    "monthly rent",
    "notice period",
    "rent control",
    "vacant possession",
    "licensor",
    "licensee",
    "flat no",
    "monthly rent of",
    "renewal of rent"
  ],
  bank: [
    "bank",
    "account",
    "ifsc",
    "loan",
    "emi",
    "cheque",
    "branch",
    "deposit",
    "interest",
    "credit card",
    "kyc",
    "npa",
    "mortgage",
    "statement",
    "remittance",
    "borrower",
    "dues",
    "sanction",
    "disbursement",
    "non performing asset",
    "secured assets",
    "drawee",
    "negotiable instruments",
    "repayment",
    "outstanding amount",
    "minimum amount due",
    "fixed deposit",
    "savings bank",
    "account holder"
  ],
  govt: [
    "government",
    "municipal",
    "department",
    "office of",
    "circular",
    "act",
    "section",
    "tehsil",
    "collector",
    "gst",
    "income tax",
    "pan",
    "scheme",
    "ration",
    "notice",
    "assessee",
    "authority",
    "commissioner",
    "public distribution",
    "mutation",
    "khasra",
    "assessment year",
    "goods and services tax",
    "provident fund",
    "beneficiary",
    "entitlement",
    "by order"
  ],
  hospital: [
    "patient",
    "hospital",
    "doctor",
    "diagnosis",
    "discharge",
    "treatment",
    "ward",
    "consultant",
    "medicine",
    "tablet",
    "ip no",
    "admission",
    "investigation",
    "surgery",
    "prescription",
    "dosage",
    "clinical",
    "discharge summary",
    "follow up",
    "opd",
    "uhid",
    "investigations advised",
    "course in hospital",
    "advice on discharge",
    "ipd"
  ],
  other: [
    "menu",
    "invitation",
    "warranty",
    "timetable",
    "membership",
    "tracking",
    "coupon",
    "serial no",
    "venue",
    "rsvp",
    "awb no",
    "booking date",
    "model",
    "invoice no",
    "semester",
    "mid semester",
    "starters",
    "main course",
    "desserts",
    "beverages"
  ]
};
var SIGNALS = [
  ["IFSC code", /\bIFSC\b/i, "bank", 3],
  ["PAN pattern", /\b[A-Z]{5}\d{4}[A-Z]\b/, "bank", 1],
  ["GSTIN pattern", /\b\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]\b/, "govt", 2],
  ["account number", /\b(?:a\/c|account)\s*(?:no|number)?\s*[:.]?\s*\d{6,}/i, "bank", 2],
  ["branch line", /\b[A-Z][a-z]+\s+BRANCH\b/, "bank", 2],
  ["Government of", /\bgovernment of (?:india|[a-z]+)\b/i, "govt", 3],
  ["Ministry of", /\bministry of [a-z]/, "govt", 3],
  ["named doctor", /\bdr\.\s?[A-Z]/, "hospital", 2],
  ["patient line", /\bpatient\s*(?:name)?\s*:/i, "hospital", 2],
  ["discharge line", /\b(?:date of discharge|discharge summary)\b/i, "hospital", 3],
  ["tenant/landlord pair", /\btenant\b[\s\S]{0,400}\blandlord\b/i, "rent", 3],
  ["rent agreement", /\brent agreement\b|\blease agreement\b|\bleave and licen[cs]e\b/i, "rent", 3],
  ["order of eviction", /\b(?:eviction|vacant possession)\b/i, "rent", 2],
  ["statutory reference", /\bsection\s+\d+/i, "govt", 1],
  ["assessing authority", /\b(?:assessing officer|assistant commissioner|tehsildar|supply officer)\b/i, "govt", 3],
  ["opd/uhid", /\b(?:opd|uhid)\b/i, "hospital", 2]
];

// src/classify.js
var CLASSES = ["rent", "bank", "govt", "hospital", "other"];
var TYPE_LABELS = {
  rent: "Rent agreement or tenancy notice",
  bank: "Bank or lender letter",
  govt: "Government notice",
  hospital: "Hospital or medical paper",
  other: "Not one of the four",
  unsure: "Not sure what this is"
};
var MAX_OCCURRENCES = 3;
function countPhrase(haystack, phrase) {
  let n = 0, i = 0;
  while ((i = haystack.indexOf(phrase, i)) !== -1) {
    n += 1;
    i += phrase.length;
    if (n >= MAX_OCCURRENCES) break;
  }
  return n;
}
function score(text, opts = {}) {
  const weightMultiword = opts.weightMultiword ?? false;
  const signals = opts.signals ?? "tiebreak";
  const s = String(text || "").toLowerCase();
  const evidence = {};
  const scores = {};
  for (const cls of CLASSES) {
    scores[cls] = 0;
    evidence[cls] = [];
  }
  for (const cls of CLASSES) {
    for (const phrase of LEXICON[cls]) {
      const n = countPhrase(s, phrase);
      if (!n) continue;
      const w = weightMultiword && phrase.includes(" ") ? n * 2 : n;
      scores[cls] += w;
      evidence[cls].push({ term: phrase, weight: w });
    }
  }
  const ranked = CLASSES.slice().sort((a, b) => scores[b] - scores[a]);
  const tied = scores[ranked[0]] === scores[ranked[1]];
  if (signals !== "off" && (signals === "points" || tied)) {
    for (const [name, re, cls] of SIGNALS) {
      if (scores[cls] > 0 && re.test(text)) {
        scores[cls] += 1;
        evidence[cls].push({ term: name, weight: 1, signal: true, tiebreak: !tied });
      }
    }
  }
  for (const cls of CLASSES) {
    evidence[cls].sort((a, b) => b.weight - a.weight);
    evidence[cls] = evidence[cls].slice(0, 6);
  }
  return { scores, evidence };
}
function classify(text, opts = {}) {
  const minScore = opts.minScore ?? 3;
  const minMargin = opts.minMargin ?? 0.4;
  const { scores, evidence } = score(text, opts);
  const order = CLASSES.slice().sort((a, b) => scores[b] - scores[a]);
  const top = order[0], second = order[1];
  const s1 = scores[top], s2 = scores[second];
  const margin = s1 > 0 ? (s1 - s2) / s1 : 0;
  const abstained = s1 < minScore || margin < minMargin;
  return {
    type: abstained ? "unsure" : top,
    label: TYPE_LABELS[abstained ? "unsure" : top],
    nearest: top,
    nearestLabel: TYPE_LABELS[top],
    score: s1,
    runnerUp: { type: second, score: s2 },
    margin: Number(margin.toFixed(4)),
    abstained,
    threshold: { minScore, minMargin },
    scores,
    evidence: evidence[top],
    runnerUpEvidence: evidence[second]
  };
}

// src/checklist.js
var MONTHS2 = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11
};
function findDates(text) {
  const out = [];
  const src = String(text || "");
  let m;
  const re1 = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g;
  while ((m = re1.exec(src)) !== null) {
    const d = Number(m[1]), mo = Number(m[2]) - 1;
    let y = Number(m[3]);
    if (y < 100) y += 2e3;
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(y, mo, d)) });
  }
  const re2 = /\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{4})\b/gi;
  while ((m = re2.exec(src)) !== null) {
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(Number(m[3]), MONTHS2[m[2].toLowerCase()], Number(m[1]))) });
  }
  const re3 = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{1,2}),?\s+(\d{4})\b/gi;
  while ((m = re3.exec(src)) !== null) {
    out.push({ raw: m[0], index: m.index, date: new Date(Date.UTC(Number(m[3]), MONTHS2[m[1].toLowerCase()], Number(m[2]))) });
  }
  return out.filter((d) => !isNaN(d.date.getTime())).sort((a, b) => a.index - b.index);
}
var CUE = /\b(must|shall|required to|need to|needs to|should|has to|have to|submit|pay|paid|due|provide|attach|sign|return|complete|apply|renew|inform|notify|carry|produce|appear|clear|settle|vacate|review|report|attracts|require|liable)\b/i;
function findObligations(text) {
  const lines = indexLines(text);
  return lines.filter((l) => CUE.test(l.body) && l.body.trim().length > 20).map((l) => ({ line: l.id, text: l.body.trim() }));
}
function resolveDue(obligationText, docText) {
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
    const anchorInText = dateIn(t.replace(within[0], ""));
    const anchor = anchorInText || (dates.length ? dates[0].date : null);
    if (!anchor) {
      return { due: null, unanchored: true, reason: "the document gives a period but no date to count it from" };
    }
    const due = new Date(anchor.getTime());
    if (unit.startsWith("day")) due.setUTCDate(due.getUTCDate() + n);
    else if (unit.startsWith("week")) due.setUTCDate(due.getUTCDate() + n * 7);
    else due.setUTCMonth(due.getUTCMonth() + n);
    return {
      due,
      unanchored: false,
      arithmetic: `${n} ${unit} after ${fmt(anchor)}${anchorInText ? "" : " (the first date in the document)"}`
    };
  }
  if (absolute) {
    const d = dateIn(absolute[1]);
    if (d) return { due: d, unanchored: false, arithmetic: `on or before ${fmt(d)} as the document states` };
  }
  const monthly = /\b(\d{1,2})(?:st|nd|rd|th)\s+of\s+(?:every|each)\s+month/i.exec(t);
  if (monthly) {
    return { due: null, unanchored: true, recurring: `every month, on the ${monthly[1]}${ordinal(monthly[1])}` };
  }
  return { due: null, unanchored: true, reason: "no due date stated in this line" };
}
function ordinal(n) {
  const v = Number(n);
  if (v % 100 >= 11 && v % 100 <= 13) return "th";
  return ["th", "st", "nd", "rd"][v % 10] || "th";
}
function fmt(d) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
function ymd(d) {
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
}
function buildActionPlan(text, opts = {}) {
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
  const dated = items.filter((i) => i.due).sort((a, b) => a.due < b.due ? -1 : 1);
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
function fold(line) {
  if (line.length <= 73) return line;
  const parts = [];
  let rest = line;
  parts.push(rest.slice(0, 73));
  rest = rest.slice(73);
  while (rest.length) {
    parts.push(" " + rest.slice(0, 72));
    rest = rest.slice(72);
  }
  return parts.join("\r\n");
}
function esc(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
function toICS(plan2, opts = {}) {
  const stamp = (opts.now || /* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const uidBase = opts.uidBase || "plainterms";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PlainTerms//Action checklist//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];
  plan2.dated.forEach((item, i) => {
    lines.push("BEGIN:VEVENT");
    lines.push(fold(`UID:${uidBase}-${i + 1}@plainterms`));
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${ymd(/* @__PURE__ */ new Date(item.due + "T00:00:00Z"))}`);
    lines.push(fold(`SUMMARY:${esc("Due: " + firstClause(item.text))}`));
    lines.push(fold(`DESCRIPTION:${esc(`${item.text}

From the document, ${item.line}: "${item.text}"
Calculated: ${item.arithmetic || ""}`)}`));
    lines.push("TRANSP:TRANSPARENT");
    lines.push("BEGIN:VALARM");
    lines.push("TRIGGER:-P7D");
    lines.push("ACTION:DISPLAY");
    lines.push(fold(`DESCRIPTION:${esc("One week to: " + firstClause(item.text))}`));
    lines.push("END:VALARM");
    lines.push("BEGIN:VALARM");
    lines.push("TRIGGER:-P1D");
    lines.push("ACTION:DISPLAY");
    lines.push(fold(`DESCRIPTION:${esc("Tomorrow: " + firstClause(item.text))}`));
    lines.push("END:VALARM");
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
function firstClause(text) {
  const t = String(text).replace(/\s+/g, " ").trim();
  return t.length > 70 ? t.slice(0, 67).trim() + "..." : t;
}
function toMarkdown(plan2, opts = {}) {
  const out = [];
  out.push("# Action checklist");
  if (opts.documentType) out.push("");
  out.push("");
  out.push(`From the document: ${plan2.summary.total} things to do, ${plan2.summary.withDates} with a date.`);
  out.push("");
  if (plan2.dated.length) {
    out.push("## By date");
    out.push("");
    for (const i of plan2.dated) {
      out.push(`- [ ] **${i.dueLabel}** \u2014 ${i.text}`);
      out.push(`      ${i.line} \xB7 calculated: ${i.arithmetic}`);
    }
    out.push("");
  }
  if (plan2.undated.length) {
    out.push("## No date in the document");
    out.push("");
    for (const i of plan2.undated) {
      out.push(`- [ ] ${i.text}`);
      out.push(`      ${i.line} \xB7 ${i.arithmetic}`);
    }
    out.push("");
  }
  out.push("Every line above is quoted from the document. A date marked as calculated was worked out from a period and a date the document gives.");
  return out.join("\n");
}

// src/model.js
var MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash"];
var ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/";
var LANGS = {
  en: "English",
  hi: "Hindi (Devanagari script)",
  hinglish: "Hinglish (Hindi written in Latin script, the way people text)"
};
function promptFor(kind, docText, lang, question) {
  var outLang = LANGS[lang] || LANGS.en;
  var base = [
    "You explain official documents to people who find them hard to read.",
    "You may only use what is written in the document below. Never add a fact, a number, a date or a deadline that is not in it.",
    "Write every sentence in " + outLang + ".",
    'For each sentence you write, give the exact words copied from the document that support it, as "quote".',
    "The quote must be a verbatim substring of the document, at least 8 characters, copied character for character.",
    'If the document does not answer something, say so in one sentence with the quote "NOT IN DOCUMENT" and do not guess.',
    "Return JSON only, no prose around it."
  ].join("\n");
  var shape;
  if (kind === "ask") {
    shape = '{"answer":[{"text":"...","quote":"..."}]}';
    return base + "\n\nReturn exactly this shape: " + shape + "\n\nQuestion from the reader: " + question + "\n\nDOCUMENT:\n" + docText;
  }
  shape = '{"summary":[{"text":"...","quote":"..."}],"obligations":[{"text":"...","quote":"..."}],"deadlines":[{"text":"...","quote":"..."}],"consequences":[{"text":"...","quote":"..."}],"checklist":[{"text":"...","quote":"..."}]}';
  return base + "\n\nReturn exactly this shape: " + shape + "\n\nUse these keys: summary (3 to 5 sentences on what this document is and what it does), obligations (what the reader must do), deadlines (every date or time limit, with what it is for), consequences (what happens if the reader does not act), checklist (ordered next steps).\n\nDOCUMENT:\n" + docText;
}
function parseJson(text) {
  var t = String(text || "").trim();
  var i = t.indexOf("{"), j = t.lastIndexOf("}");
  if (i < 0 || j < i) {
    return null;
  }
  try {
    return JSON.parse(t.slice(i, j + 1));
  } catch (e) {
    return null;
  }
}
function sleep(ms) {
  return new Promise(function(r) {
    setTimeout(r, ms);
  });
}
var BUDGET_MS = 4e4;
var HINGLISH_MS = 16e3;
async function callModel(apiKey, prompt, budgetMs) {
  var deadline = Date.now() + (budgetMs || BUDGET_MS);
  var lastErr = null;
  for (var m = 0; m < MODELS.length; m += 1) {
    for (var attempt = 0; attempt < 2; attempt += 1) {
      var left = deadline - Date.now();
      if (left < 4e3) {
        throw lastErr || new Error("model timeout");
      }
      try {
        return await callOnce(apiKey, MODELS[m], prompt, Math.min(left, 3e4));
      } catch (e) {
        lastErr = e;
        var busy = /http (429|500|503)|timeout|abort/i.test(String(e.message));
        if (!busy) {
          throw e;
        }
        if (deadline - Date.now() < 5e3) {
          throw lastErr;
        }
        await sleep(400);
      }
    }
  }
  throw lastErr || new Error("model unavailable");
}
async function callOnce(apiKey, modelName, prompt, timeoutMs) {
  var ctl = new AbortController();
  var timer = setTimeout(function() {
    ctl.abort();
  }, timeoutMs || 3e4);
  var body;
  try {
    var r = await fetch(ENDPOINT + modelName + ":generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      signal: ctl.signal,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
      })
    });
    body = await r.text();
    if (!r.ok) {
      throw new Error("model http " + r.status + ": " + body.slice(0, 200));
    }
  } catch (e) {
    if (ctl.signal.aborted) {
      throw new Error("model timeout after " + Math.round((timeoutMs || 3e4) / 1e3) + "s");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
  var d = JSON.parse(body);
  var parts = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts || [];
  return parts.map(function(p) {
    return p.text || "";
  }).join("");
}
var TRANSCRIBE_PROMPT = [
  "Copy out every word of this document image exactly as it appears.",
  "Keep the line breaks. Do not summarise, translate, correct spelling, fix grammar or add anything.",
  "If a word is unreadable, write [unreadable] in its place.",
  'Return JSON only: {"text":"...","unreadable_count":0}'
].join("\n");
async function transcribe(apiKey, base64, mimeType) {
  var lastErr = null;
  for (var m = 0; m < MODELS.length; m += 1) {
    for (var attempt = 0; attempt < 2; attempt += 1) {
      try {
        var r = await fetch(ENDPOINT + MODELS[m] + ":generateContent?key=" + encodeURIComponent(apiKey), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [
              { inline_data: { mime_type: mimeType, data: base64 } },
              { text: TRANSCRIBE_PROMPT }
            ] }],
            generationConfig: { temperature: 0, responseMimeType: "application/json" }
          })
        });
        var body = await r.text();
        if (!r.ok) {
          throw new Error("model http " + r.status + ": " + body.slice(0, 160));
        }
        var d = JSON.parse(body);
        var parts = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts || [];
        var txt = parts.map(function(p) {
          return p.text || "";
        }).join("");
        return parseJson(txt);
      } catch (e) {
        lastErr = e;
        if (!/http (429|500|503)/.test(String(e.message))) {
          throw e;
        }
        await sleep(600 + attempt * 900);
      }
    }
  }
  throw lastErr || new Error("model unavailable");
}

// worker.js
function json(obj, code = 200) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
function plan(text) {
  const type = classify(text);
  const actionPlan = buildActionPlan(text);
  return {
    mode: "deterministic",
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
  const text = String(body.text || "");
  const lang = String(body.lang || "en");
  if (text.trim().length < 40) return { error: "Paste at least a short document, 40 characters or more." };
  const base = plan(text);
  const lines = indexLines(text);
  if (!env.GEMINI_API_KEY) {
    return {
      ...base,
      note: "No model key is configured on this deployment, so the plain-language summary is not available. Everything else on this page was read straight off the document."
    };
  }
  const started = Date.now();
  let usedLang = lang;
  let note = "";
  let parsed = null;
  if (lang === "hinglish") {
    try {
      parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor("explain", text, "hinglish"), HINGLISH_MS));
    } catch (e) {
      parsed = null;
    }
    if (!parsed) {
      usedLang = "hi";
      note = "The Hinglish version was slow, so these sentences are in Hindi.";
    }
  }
  if (!parsed) {
    const left = BUDGET_MS - (Date.now() - started);
    if (left < 6e3) return { ...base, error: "The model took too long to answer, so nothing is shown rather than something unchecked.", retry: true };
    try {
      parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor("explain", text, usedLang), left));
    } catch (e) {
      return { ...base, error: "The model did not answer in time, so nothing is shown rather than something unchecked.", retry: true, detail: String(e.message).slice(0, 120) };
    }
  }
  if (!parsed) return { ...base, error: "The model did not return usable JSON, so nothing is shown rather than something unchecked.", retry: true };
  const sections = {};
  let withheld = 0;
  for (const k of ["summary", "obligations", "deadlines", "consequences", "checklist"]) {
    const v = verifyClaims(lines, parsed[k], text);
    sections[k] = v.kept;
    withheld += v.dropped.length;
  }
  return { ...base, mode: "model", lang: usedLang, sections, withheld, took_ms: Date.now() - started, note };
}
async function ask(body, env) {
  const text = String(body.text || "");
  const q = String(body.question || "").trim();
  if (!q) return { error: "Ask a question first." };
  if (!env.GEMINI_API_KEY) return { error: "The model key is not set on this deployment." };
  const lines = indexLines(text);
  const parsed = parseJson(await callModel(env.GEMINI_API_KEY, promptFor("ask", text, String(body.lang || "en"), q), BUDGET_MS));
  if (!parsed) return { error: "The model did not return usable JSON." };
  const v = verifyClaims(lines, parsed.answer || [], text);
  return { answer: v.kept, withheld: v.dropped.length, question: q };
}
async function readPhoto(body, env) {
  if (!env.GEMINI_API_KEY) return { error: "The model key is not set on this deployment." };
  const data = String(body.image || "").replace(/^data:[^;]+;base64,/, "");
  if (!data) return { error: "No image received." };
  if (data.length * 0.75 > 35e5) return { error: "That image is over 3.5 MB. Photograph it smaller or paste the text." };
  const t = await transcribe(env.GEMINI_API_KEY, data, String(body.mimeType || "image/jpeg"));
  if (!t || !t.text) return { error: "The photo could not be read. Paste the text instead." };
  return {
    text: t.text,
    unreadable_count: t.unreadable_count || 0,
    note: "This text was typed out by a model from the photograph. It can be wrong. Check it against the paper before you trust the summary."
  };
}
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === "POST") {
        const body = await request.json();
        if (url.pathname === "/api/plan") return json(plan(String(body.text || "")));
        if (url.pathname === "/api/explain") return json(await explain(body, env));
        if (url.pathname === "/api/ask") return json(await ask(body, env));
        if (url.pathname === "/api/transcribe") return json(await readPhoto(body, env));
        return json({ error: "unknown endpoint" }, 404);
      }
      if (url.pathname === "/health") return json({ ok: true, model: !!env.GEMINI_API_KEY });
      if (url.pathname === "/data/sample-rent-notice.txt") {
        return new Response(sample_rent_notice_default, { headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      if (url.pathname === "/data/sample-bank-notice.txt") {
        return new Response(sample_bank_notice_default, { headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      return new Response(public_default, { headers: { "content-type": "text/html; charset=utf-8" } });
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  }
};
export {
  worker_default as default
};
