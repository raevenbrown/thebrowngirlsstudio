/* Founder Notebook · teacher panel (pipeline.html#view=progress). Dec 9, 2026.
   Uses the pipeline's owner sign-in (galFetch / sbToken). Every action goes through an owner-only nb_t_* function. */
(function () {
'use strict';
var R = window.NB_ROADMAP;
var NB_URL = 'https://raevenbrown.github.io/thebrowngirlsstudio/notebook.html';
var rows = [], openIds = {}, shownCode = {}, flash = {}, openHand = {}, loading = false;
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function el(id) { return document.getElementById(id); }
function first(r) { return (r.roadmap && r.roadmap.details && r.roadmap.details.founder) || String(r.student_name || '').split(' ')[0]; }
function biz(r) { return (r.roadmap && r.roadmap.details && r.roadmap.details.name) || 'Business not set'; }
function ago(s) { if (!s) return ''; var m = Math.round((Date.now() - new Date(s).getTime()) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function tm(s) { return new Date(s).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
async function call(fn, body) { return galFetch('rpc/' + fn, { method: 'POST', body: body || {} }); }
var BTN = 'px-3 py-2 rounded-xl text-xs font-bold';
var B1 = BTN + ' text-dark-900" style="background:#E18498', B2 = BTN + ' border border-dark-600 text-slate-200';
var INP = 'bg-dark-700 border border-dark-600 rounded-lg px-3 py-2 text-sm text-slate-100 w-full';

window.nbtRender = async function (quiet) {
  var box = el('nbTeacher'); if (!box || loading) return;
  loading = true;
  try { rows = await call('nb_t_overview') || []; }
  catch (e) {
    loading = false; if (quiet) return;
    box.innerHTML = card('<p class="text-sm text-slate-200">' + (e && e.signin ? 'Sign in (in the box below) to see Founder Notebooks, then tap ↻ Refresh.' : 'Could not load notebooks: ' + esc(e.message)) + '</p><button class="' + B2 + ' mt-2" onclick="nbtRender()">↻ Refresh</button>');
    return;
  }
  loading = false; nbtDot();
  var cur = rows.filter(function (r) { return !r.past; }), past = rows.filter(function (r) { return r.past; });
  var help = cur.filter(function (r) { return r.needs_help; }).length;
  var h = '<div class="rounded-2xl p-5 space-y-4" style="border:1px solid rgba(225,132,152,0.6);background:rgba(225,132,152,0.06)">' +
    '<div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="text-xl font-bold text-slate-100">Founder Notebooks ' + (help ? '<span class="ml-2 align-middle text-xs font-bold px-2 py-1 rounded-full" style="background:#C62828;color:#fff">' + help + ' need help</span>' : '') + '</h2>' +
    '<p class="text-xs text-slate-400 mt-1">Students sign in with their 6-letter code. Updates every 10 sec. The sample (Jordan) never counts in revenue or seats.</p></div>' +
    '<div class="flex flex-wrap gap-2"><a class="' + B2 + '" target="_blank" rel="noopener" href="' + NB_URL + '">Open student notebook page</a><button class="' + B2 + '" onclick="nbtRender()">↻ Refresh</button><button class="' + B2 + '" onclick="nbtResetDemo()">↺ Reset Jordan to blank</button></div></div>' +
    (cur.length ? cur.map(student).join('') : '<p class="text-sm text-slate-400">No current students.</p>') +
    (past.length ? '<details class="rounded-xl p-4 border border-dark-600"' + (past.some(function (r) { return openIds[r.id]; }) ? ' open' : '') + '><summary class="cursor-pointer text-sm font-bold text-slate-200">Past students (' + past.length + ') · their work stays here</summary><div class="mt-3 space-y-3">' + past.map(student).join('') + '</div></details>' : '') + '</div>';
  var keep = box.querySelector(':focus') ? null : 1;
  if (keep || !quiet) box.innerHTML = h;
};
window.nbtOpenId = function (id) { openIds[id] = true; setTimeout(function () { var b = document.querySelector('[onclick="nbtToggle(' + id + ')"]'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 1500); };
function card(inner) { return '<div class="rounded-2xl p-5" style="border:1px solid rgba(225,132,152,0.45)">' + inner + '</div>'; }

function student(r) {
  var rm = r.roadmap || {}, pr = R.progress(rm), cur = R.currentDivider(rm, r.is_demo), open = !!openIds[r.id];
  var reqs = (r.notes || []).filter(function (n) { return n.kind === 'request' && n.status === 'open'; });
  var lastAct = [r.last_student_help].concat((r.notes || []).map(function (n) { return n.updated_at; })).concat(Object.keys(r.lessons || {}).map(function (k) { return r.lessons[k].updated_at; })).filter(Boolean).sort().pop();
  var head = '<button type="button" class="w-full flex flex-wrap items-center justify-between gap-3 text-left" onclick="nbtToggle(' + r.id + ')" aria-expanded="' + open + '">' +
    '<span class="flex items-center gap-3">' + (r.needs_help ? '<span title="Help waiting" style="width:12px;height:12px;border-radius:50%;background:#C62828;display:inline-block"></span>' : '<span style="width:12px;display:inline-block"></span>') +
    '<span><span class="text-base font-bold text-slate-100">' + esc(r.student_name) + '</span> ' + (r.is_demo ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full" style="background:#FFD7DB;color:#402E2A">SAMPLE</span>' : '') +
    '<span class="block text-xs text-slate-400">' + esc(biz(r)) + ' · ' + esc(r.grade || '') + ' · Divider ' + cur + ' · ' + R.dividers[cur - 1].name + (lastAct ? ' · active ' + ago(lastAct) : '') + '</span></span></span>' +
    '<span class="flex items-center gap-3"><span class="text-xs text-slate-300">' + pr.pct + '%</span><span style="width:110px;height:8px;border-radius:4px;background:rgba(148,163,184,0.2);overflow:hidden;display:inline-block"><span style="display:block;height:100%;width:' + pr.pct + '%;background:#E18498"></span></span>' +
    dayBadge(r) + reviewBadge(r) + (asks(r).length ? '<span class="text-xs font-bold text-amber-300">' + asks(r).length + ' to approve</span>' : '') + (r.help && r.help.messages && r.needs_help ? '<span class="text-xs font-bold" style="color:#C62828">needs help</span>' : '') + (reqs.length ? '<span class="text-xs font-bold" style="color:#FFD7DB">' + reqs.length + ' request' + (reqs.length > 1 ? 's' : '') + '</span>' : '') +
    '<span class="text-slate-400">' + (open ? '▲' : '▼') + '</span></span></button>';
  head += '<div class="mt-3"><button type="button" class="' + B1 + '" onclick="nbtOpen(' + r.id + ')">Open live session</button></div>';
  if (!open) return '<div class="rounded-xl p-4 bg-dark-800 border border-dark-600">' + head + '</div>';
  return '<div class="rounded-xl p-4 bg-dark-800 border border-dark-600 space-y-4">' + head + (flash[r.id] ? '<p class="text-xs font-bold" style="color:#3fbf9b">' + esc(flash[r.id]) + '</p>' : '') +
    '<div class="grid lg:grid-cols-2 gap-4">' + secCode(r) + secHelp(r) + '</div>' +
    secHandoff(r) + '<div class="grid lg:grid-cols-2 gap-4">' + secUnlock(r) + secChecklist(r) + '</div>' +
    '<div class="grid lg:grid-cols-2 gap-4">' + secDetails(r, reqs) + secSops(r) + '</div>' +
    secShows(r) + secFounder(r) + secBrain(r) +
    '<div class="grid lg:grid-cols-2 gap-4">' + secNotes(r) + secTimeline(r) + '</div></div>';
}
/* Dec 11, 2026: her Day 1 check-in (3 taps saved in lesson state.review). */
function reviewBadge(r) {
  var l = r.lessons && r.lessons.day1, rv = l && l.state && l.state.review;
  if (!rv || !rv.back) return '';
  var face = { 1: '😞', 2: '😕', 3: '🙂', 4: '😀', 5: '🤩' }[rv.vibe] || '';
  var exp = { better: 'better than expected', same: 'about as expected', not: 'NOT what she expected' }[rv.expect] || '';
  var back = { yes: 'coming back', maybe: 'MAYBE back', no: 'NOT coming back' }[rv.back] || '';
  var col = rv.back === 'yes' && rv.expect !== 'not' ? '#3fbf9b' : rv.back === 'no' || rv.expect === 'not' ? '#f87171' : '#fbbf24';
  return '<span class="text-xs font-bold" style="color:' + col + '">Check-in: ' + face + ' · ' + esc(exp) + ' · ' + esc(back) + '</span>' +
    (rv.surprise ? '<span class="block text-xs text-slate-300">"' + esc(rv.surprise) + '"</span>' : '');
}
/* Day 1 status (gate B): complete = she finished (quiz all right) + you marked every founder note right. */
function dayBadge(r) {
  if (!r.lessons || !r.lessons.day1) return '';
  var s = R.sessionStatus(r.roadmap || {}, r.lessons, 'day1');
  var col = s.key === 'complete' ? '#3fbf9b' : s.key === 'waiting' ? '#fbbf24' : '#94a3b8';
  var txt = 'Day 1: ' + (s.key === 'complete' ? 'complete ✓' : s.key === 'waiting' ? s.waiting + ' note' + (s.waiting === 1 ? '' : 's') + ' to ✓' : 'in progress') + (s.quizFirst != null ? ' · quiz ' + s.quizFirst + '/5 first try' : '');
  return '<span class="text-xs font-bold" style="color:' + col + '">' + esc(txt) + '</span>';
}
function sec(title, inner) { return '<div class="rounded-xl p-4 space-y-2" style="background:rgba(245,234,220,0.04);border:1px solid rgba(148,163,184,0.2)"><p class="text-sm font-bold text-slate-100">' + title + '</p>' + inner + '</div>'; }

function secCode(r) {
  var c = shownCode[r.id] || (r.is_demo && r.roadmap && r.roadmap.demo_code);
  return sec('Student code', (c ? '<p class="font-mono font-bold text-2xl" style="color:#FFD7DB;letter-spacing:.25em">' + esc(c) + '</p>' + (shownCode[r.id] && !r.is_demo ? '<p class="text-xs text-amber-300">Shown once. Write it on ' + esc(first(r)) + '\'s card now. The old code stopped working.</p>' : '') : '<p class="text-xs text-slate-400">' + (r.has_code ? 'Code is set (stored scrambled, so it can\'t be shown again). Reset it if the card is lost.' : 'No code yet.') + '</p>') +
    '<div class="flex flex-wrap gap-2"><button class="' + B2 + '" onclick="nbtResetCode(' + r.id + ',' + (r.has_code ? 1 : 0) + ')">' + (r.has_code ? 'Reset code' : 'Make code') + '</button><a class="' + B2 + '" target="_blank" rel="noopener" href="' + NB_URL + '">Open notebook page</a><a class="' + B2 + '" target="_blank" rel="noopener" href="' + NB_URL + '#parent" title="Sign in with her code to land on the For Grown-ups page">👀 Parent view</a></div>');
}
function secHelp(r) {
  var msgs = (r.help && r.help.messages) || [];
  var log = msgs.slice(-8).map(function (m) {
    if (m.sender === 'system') return '<p class="text-xs font-bold" style="color:#3fbf9b">' + esc(m.message) + ' · ' + esc(tm(m.at)) + '</p>';
    return '<p class="text-xs ' + (m.sender === 'teacher' ? 'text-slate-400' : 'text-slate-100') + '"><b>' + (m.sender === 'teacher' ? 'You' : esc(first(r))) + '</b> · ' + esc(tm(m.at)) + '<br>' + esc(m.message) + '</p>';
  }).join('') || '<p class="text-xs text-slate-500">No help messages yet.</p>';
  return sec('Help ' + (r.needs_help ? '<span class="text-xs font-bold px-2 py-0.5 rounded-full" style="background:#C62828;color:#fff">hand raised</span>' : ''),
    '<div class="space-y-2 max-h-48 overflow-auto">' + log + '</div>' +
    '<div class="flex gap-2"><input id="nbtReply' + r.id + '" class="' + INP + '" maxlength="600" placeholder="Reply to ' + esc(first(r)) + '…" onkeydown="if(event.key===\'Enter\')nbtReply(' + r.id + ')"><button class="' + B1 + '" onclick="nbtReply(' + r.id + ')">Send</button></div>' +
    (r.needs_help ? '<button class="' + B2 + '" onclick="nbtHelped(' + r.id + ')">✓ Mark helped</button>' : '') +
    '<p class="text-[11px] text-slate-500">Her button stays red until you tap Mark helped. A reply shows her a badge.</p>');
}
function secUnlock(r) {
  var rm = r.roadmap || {};
  if (r.is_demo) return sec('Unlock', '<p class="text-xs text-slate-400">Sample account: everything is always unlocked.</p>');
  var h = R.dividers.map(function (d) {
    var on = R.isDividerOpen(rm, d.n, false);
    var pages = d.pages.filter(function (p) { return p.type !== 'lesson' || p.gated; }).map(function (p) {
      var po = ((rm.unlocked && rm.unlocked.pages) || []).indexOf(p.id) >= 0;
      return '<label class="flex items-center gap-2 text-xs text-slate-300 pl-6"><input type="checkbox" class="accent-pink-400" ' + (po ? 'checked' : '') + (on ? '' : ' disabled') + ' onchange="nbtToggleKey(' + r.id + ',\'page\',\'' + p.id + '\',this.checked)"> ' + esc(p.title) + '</label>';
    }).join('');
    return '<div class="space-y-1"><label class="flex items-center gap-2 text-sm font-bold text-slate-100"><input type="checkbox" class="accent-pink-400" ' + (on ? 'checked' : '') + ' onchange="nbtToggleKey(' + r.id + ',\'divider\',\'' + d.n + '\',this.checked)"> Divider ' + d.n + ' · ' + esc(d.name) + '</label>' + pages + '</div>';
  }).join('');
  return sec('Unlock dividers + pages', '<div class="space-y-3">' + h + '</div><p class="text-[11px] text-slate-500">Lessons open with their divider. Class pages, home missions and SOP pages open when you check them.</p>');
}
/* What a student checked off that Mrs. Brown hasn't approved yet (Dec 18, 2026) */
function asks(r) { var q = r.roadmap || {}, ck = q.checklist || {}, a = q.check_ask || {}; return R.allChecks().filter(function (c) { return a[c.key] && !ck[c.key]; }); }
function secChecklist(r) {
  var ck = (r.roadmap && r.roadmap.checklist) || {}, ask = (r.roadmap && r.roadmap.check_ask) || {}, wait = asks(r);
  return sec('Business checklist', (wait.length ? '<div class="rounded-lg p-3 space-y-2 mb-2" style="border:1px solid rgba(225,132,152,0.6)"><p class="text-sm font-bold text-slate-100">Pending: waiting for your review (' + wait.length + ')</p>' + wait.map(function (c) { return '<div class="flex flex-wrap items-center gap-2 text-xs text-slate-300"><span><b class="text-slate-100">' + esc(c.label) + '</b> · checked off ' + esc(tm(ask[c.key])) + '</span><button class="' + B1 + '" onclick="nbtToggleKey(' + r.id + ',\'check\',\'' + c.key + '\',true)">✓ Approve</button><button class="' + B2 + '" onclick="nbtToggleKey(' + r.id + ',\'check\',\'' + c.key + '\',false)">Not yet</button></div>'; }).join('') + '</div>' : '') + '<label class="flex items-center gap-2 text-sm font-bold text-slate-100 pb-2 mb-1" style="border-bottom:1px solid rgba(148,163,184,0.2)"><input type="checkbox" class="accent-pink-400" ' + (ck.enrolled ? 'checked' : '') + ' onchange="nbtToggleKey(' + r.id + ',\'check\',\'enrolled\',this.checked)"> Enrolled in Saturday classes <span class="text-xs font-normal text-slate-400">(hides the Book Saturday classes box for her family)</span></label>' + (function () { var d = new Date(), k = 'paid_' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2), mn = d.toLocaleDateString('en-US', { month: 'long' }); return '<label class="flex items-center gap-2 text-sm font-bold text-slate-100 pb-2 mb-1" style="border-bottom:1px solid rgba(148,163,184,0.2)"><input type="checkbox" class="accent-pink-400" ' + (ck[k] ? 'checked' : '') + ' onchange="nbtToggleKey(' + r.id + ',\'check\',\'' + k + '\',this.checked)"> Paid for ' + mn + ' <span class="text-xs font-normal text-slate-400">(Parent Portal shows caught up and hides the pay box)</span></label>'; })() + R.dividers.map(function (d) {
    return '<p class="text-[11px] uppercase tracking-wider text-slate-500 mt-2">' + d.n + ' · ' + esc(d.name) + '</p>' + d.checklist.map(function (c) {
      return '<label class="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" class="accent-pink-400" ' + (ck[c[0]] ? 'checked' : '') + ' onchange="nbtToggleKey(' + r.id + ',\'check\',\'' + c[0] + '\',this.checked)"> ' + esc(c[1]) + ' <span class="text-slate-500">· ' + esc(c[2]) + '</span>' + (ask[c[0]] && !ck[c[0]] ? ' <span class="text-amber-300 font-bold">Pending review</span>' : '') + '</label>';
    }).join('');
  }).join(''));
}
function secDetails(r, reqs) {
  var d = (r.roadmap && r.roadmap.details) || {}, F = R.fields;
  var f = function (k, type) {
    var v = k === 'affirmations' ? (d.affirmations || []).join(' | ') : (d[k] || '');
    return '<label class="block text-xs text-slate-400">' + esc(F[k]) + (k === 'affirmations' ? ' (put | between)' : '') +
      (type === 'color' ? '<input type="color" id="nbtF' + r.id + k + '" value="' + esc(/^#[0-9A-Fa-f]{6}$/.test(v) ? v : '#E18498') + '" class="block mt-1 h-9 w-20 rounded">' : '<input id="nbtF' + r.id + k + '" class="' + INP + ' mt-1" maxlength="400" value="' + esc(v) + '">') + '</label>';
  };
  var rq = reqs.map(function (n) { return '<div class="flex flex-wrap items-center justify-between gap-2 text-xs rounded-lg p-2" style="background:rgba(225,132,152,0.12)"><span class="text-slate-200"><b>' + esc(first(r)) + ' asks:</b> ' + esc(F[n.field] || n.field) + ' → “' + esc(n.body) + '”</span><span class="flex gap-2"><button class="' + B1 + '" onclick="nbtDecide(' + n.id + ',true)">Approve</button><button class="' + B2 + '" onclick="nbtDecide(' + n.id + ',false)">Decline</button></span></div>'; }).join('');
  return sec('Business details', rq + '<div class="grid sm:grid-cols-2 gap-2">' + f('name') + f('founder') + f('sells') + f('audience') + '</div>' + f('for_who') + f('affirmations') + f('accent', 'color') +
    '<button class="' + B1 + '" onclick="nbtSaveDetails(' + r.id + ')">Save details</button><p class="text-[11px] text-slate-500">Shows on her notebook right away. Every change is logged on her timeline (old → new). First name only.</p>');
}
function secSops(r) {
  var s = r.sops || [];
  return sec('SOPs (' + s.filter(function (x) { return x.status === 'final'; }).length + ' finished)', s.map(function (x) {
    return '<details class="text-xs text-slate-300"><summary class="cursor-pointer"><b class="text-slate-100">' + esc(x.title || x.sop_key) + '</b> · ' + (x.status === 'final' ? 'finished ✓' : 'draft') + ' · ' + esc(ago(x.updated_at)) + '</summary>' +
      '<div class="mt-2 space-y-1"><p><b>Why:</b> ' + esc(x.why) + '</p><ol class="list-decimal pl-5">' + (x.steps || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol><p><b>Done when:</b> ' + esc(x.done_when) + '</p><p><b>Who:</b> ' + esc(x.owner) + '</p>' +
      '<div class="flex gap-2 mt-1"><input id="nbtC' + x.id + '" class="' + INP + '" maxlength="1000" placeholder="Comment for her" value="' + esc(x.teacher_comment || '') + '"><button class="' + B2 + '" onclick="nbtComment(' + x.id + ')">Save</button></div></div></details>';
  }).join('') || '<p class="text-xs text-slate-500">No SOPs yet. The last page of each divider is “Write the SOP.”</p>');
}
/* Dec 11, 2026: her comic "Get your brain rolling" notes (Day 1 panels 1-6). */
function brainNotes(r) { var l = r.lessons && r.lessons.day1, st = (l && l.state) || {}, b = st.brain || {}, q = (st.answers && st.answers.comic_q) || {}; return Object.keys(b).filter(function (k) { return (b[k] || '').trim(); }).sort().map(function (k) { return { k: k, q: q[k] || '', t: String(b[k]).trim() }; }); }
function spotOf(r) { var l = r.lessons && r.lessons.day1; return (l && l.state && l.state.spot) || {}; }
function secBrain(r) {
  var bn = brainNotes(r), sp = spotOf(r), spH = (sp.defend || sp.bonus) ? '<p class="text-sm text-slate-100"><span class="text-xs text-slate-400">Card 1 · Spot the AI' + (sp.tries ? ' · ' + (sp.streak ? '🔥 4/4 first try' : sp.tries + ' tries') : '') + '</span>' + (sp.defend ? '<br>Her why: ' + esc(sp.defend) : '') + (sp.bonus ? '<br>Bonus: AI = ' + esc(sp.ai || '') + ' · Not AI = ' + esc(sp.notai || '') : '') + '</p>' : '';
  if (!bn.length && !spH) return '';
  return sec('Her brain-rolling ideas (Day 1)', '<div class="space-y-2">' + spH + bn.map(function (x) { return '<p class="text-sm text-slate-100"><span class="text-xs text-slate-400">Panel ' + esc(x.k) + (x.q ? ' · ' + esc(x.q) : '') + '</span><br>' + esc(x.t) + '</p>'; }).join('') + '</div>');
}
function secFounder(r) {
  var qs = R.noteQ || {}, rv = (r.roadmap && r.roadmap.reviews) || {}, out = '', waiting = 0;
  Object.keys(qs).forEach(function (lid) {
    var l = r.lessons && r.lessons[lid], ns = (l && l.state && l.state.notes) || {}; if (l && l.state && l.state.helper) out += '<p class="text-xs text-slate-400">' + esc(lid.toUpperCase()) + ' · her AI helper is named <b class="text-slate-100">' + esc(l.state.helper) + '</b></p>';
    Object.keys(qs[lid]).forEach(function (k) {
      if (!(ns[k] || '').trim()) return;
      var rr = rv[lid] && rv[lid][k]; if (!rr) waiting++;
      out += '<div class="rounded-lg p-3 bg-dark-800 border border-dark-600 space-y-1"><p class="text-xs text-slate-400">' + esc(lid.toUpperCase()) + ' · card ' + k + ' · ' + esc(qs[lid][k]) + '</p>' +
        '<p class="text-sm text-slate-100">' + esc(ns[k]) + '</p>' +
        '<div class="flex flex-wrap items-center gap-2 pt-1">' +
        (rr ? '<span class="text-xs font-bold" style="color:' + (rr.ok ? '#3fbf9b' : '#ff8a80') + '">' + (rr.ok ? '✓ Marked right' : '✎ Fix it: ' + esc(rr.tip || '')) + '</span>' : '<span class="text-xs text-amber-300">Waiting for you</span>') +
        '<button class="' + B2 + '" onclick="nbtReviewNote(' + r.id + ',\'' + lid + '\',\'' + k + '\',true)">✓ Right</button>' +
        '<button class="' + B2 + '" onclick="nbtReviewNote(' + r.id + ',\'' + lid + '\',\'' + k + '\',false)">✎ Fix it</button></div></div>';
    });
  });
  if (!out) return '';
  return sec('Founder notes to check' + (waiting ? ' <span class="text-xs font-bold px-2 py-0.5 rounded-full" style="background:#C62828;color:#fff">' + waiting + ' waiting</span>' : ''), '<div class="space-y-2">' + out + '</div>');
}
window.nbtReviewNote = async function (id, lid, k, ok) {
  var tip = '';
  if (!ok) { tip = window.prompt('Tip for her (she sees this in My Notes):', 'Close! Add one more detail.'); if (tip == null) return; }
  try { await call('nb_t_review_note', { p_id: id, p_lesson: lid, p_card: k, p_ok: ok, p_tip: tip }); flash[id] = ok ? 'Marked right ✓' : 'Sent "fix it" tip'; nbtRender(); }
  catch (e) { window.alert('Could not save: ' + (e.signin ? 'please sign in again.' : e.message)); }
};
function secNotes(r) {
  var n = (r.notes || []).filter(function (x) { return x.kind === 'note' && (x.body || '').trim(); });
  return sec('Her notes (you can read, parents can\'t)', '<div class="space-y-2 max-h-64 overflow-auto">' + (n.map(function (x) {
    var p = R.allPages().filter(function (q) { return q.id === x.page; })[0];
    return '<p class="text-xs text-slate-300"><span class="text-slate-500">' + esc(p ? p.title : x.page) + ' · ' + esc(ago(x.updated_at)) + '</span><br>' + esc(x.body).replace(/\n/g, '<br>') + '</p>';
  }).join('') || '<p class="text-xs text-slate-500">No notes yet.</p>') + '</div>');
}
function secTimeline(r) {
  var t = (r.timeline || []).slice().reverse().slice(0, 12);
  return sec('Version timeline', '<div class="space-y-2 max-h-64 overflow-auto">' + (t.map(function (x) {
    if (x.kind === 'edit') { var f = (x.change && x.change.fields) || {}; return '<p class="text-xs text-slate-400">' + esc(tm(x.created_at)) + ' · details changed: ' + Object.keys(f).map(function (k) { return esc(R.fields[k] || k) + ' “' + esc(String(f[k].old == null ? '' : f[k].old)) + '” → “' + esc(String(f[k].new)) + '”'; }).join(', ') + '</p>'; }
    if (x.kind === 'lesson') return '<p class="text-xs text-slate-400">' + esc(tm(x.created_at)) + ' · finished lesson ' + esc(x.version) + '</p>';
    return '<p class="text-xs text-slate-300"><b class="text-slate-100">' + esc(x.version) + '</b> · ' + esc(x.session_date || '') + ' · ' + esc(x.where_at) + '<br>Built: ' + esc(x.built) + '<br>Tested: ' + esc(x.tested) + '<br>Next: ' + esc(x.next_step) + '</p>';
  }).join('') || '<p class="text-xs text-slate-500">Nothing yet. Use End-of-day hand-off after class.</p>') + '</div>');
}
/* Show recordings (Dec 18, 2026): private videos from the Big Stage. Owner sign-in only. show-blur.js makes the blurred, stacked copy. */
var shows = {}, showsBusy = {};
async function loadShows(id) {
  if (showsBusy[id]) return; showsBusy[id] = true;
  try { shows[id] = await galFetch('student_shows?student_id=eq.' + id + '&status=eq.saved&order=created_at.desc&select=id,path,mime,bytes,secs,promo_ok,consent_name,consent_text,consent_at,created_at,blur_path,blur_mime') || []; } catch (e) { shows[id] = { err: e.message }; }
  showsBusy[id] = false; var b = el('nbtShows' + id); if (b) b.innerHTML = showList(id);
}
function showBtn(id, v, cls, a, label) { return '<button class="' + cls + '" onclick="nbtShow(' + id + ',\'' + v.id + '\',\'' + a + '\')">' + label + '</button>'; }
function showList(id) {
  var l = shows[id]; if (!l) return '<p class="text-xs text-slate-400">Loading…</p>'; if (l.err) return '<p class="text-xs text-slate-300">Could not load the recordings: ' + esc(l.err) + '</p>';
  if (!l.length) return '<p class="text-xs text-slate-400">No shows yet. When a student saves one at the Big Stage, it shows up here.</p>';
  return l.map(function (v) {
    return '<div class="rounded-lg p-3 space-y-2" style="border:1px solid rgba(148,163,184,0.25)"><div class="flex flex-wrap items-center gap-2"><b class="text-sm text-slate-100">' + esc(tm(v.created_at)) + '</b><span class="text-xs text-slate-400">' + Math.floor(v.secs / 60) + ':' + ('0' + v.secs % 60).slice(-2) + ' · ' + (v.bytes / 1048576).toFixed(1) + ' MB</span>' +
      (v.promo_ok ? '<span class="text-[11px] font-bold px-2 py-1 rounded-full" style="background:#E7F4EC;color:#1E5435">' + (v.blur_path ? 'Post is ready. Watch it all the way first.' : 'Okay to promote. Make the post first.') + '</span>' : '<span class="text-[11px] font-bold px-2 py-1 rounded-full" style="background:#C62828;color:#fff">Private. Do not post.</span>') + '</div>' +
      '<p class="text-xs text-slate-300">Permission from ' + esc(v.consent_name) + ', ' + esc(tm(v.consent_at)) + '</p><details class="text-xs text-slate-400"><summary class="cursor-pointer">What they agreed to</summary><p class="mt-1">' + esc(v.consent_text) + '</p></details>' +
      '<div class="flex flex-wrap gap-2">' + (!v.promo_ok ? '' : v.blur_path ? showBtn(id, v, B1, 'playb', '▶ Watch the post') + showBtn(id, v, B1, 'downb', '⬇ Download the post') : showBtn(id, v, B1, 'blur', '✨ Make it ready to post')) + showBtn(id, v, B2, 'play', v.promo_ok ? '▶ Watch original' : '▶ Watch') + showBtn(id, v, B2, 'down', v.promo_ok ? '⬇ Original (NOT blurred)' : '⬇ Download') + (v.blur_path && v.promo_ok ? showBtn(id, v, B2, 'blur', '↺ Make it again') : '') + (v.promo_ok ? '<button class="' + B2 + '" onclick="nbtShow(' + id + ',\'' + v.id + '\',\'private\')">Parent changed their mind</button>' : '') + '<button class="' + B2 + '" onclick="nbtShow(' + id + ',\'' + v.id + '\',\'del\')">Delete</button></div></div>';
  }).join('');
}
function secShows(r) { setTimeout(function () { loadShows(r.id); }, 0); return sec('🎥 Show recordings', '<p class="text-[11px] text-slate-400">Private. Only you can watch these.</p><div id="nbtShows' + r.id + '" class="space-y-2">' + showList(r.id) + '</div>'); }
async function showApi(path, opt) { var tok = await sbToken(); if (!tok) throw new Error('Sign in again.'); var q = await fetch(SB_URL + '/storage/v1/object/' + path, Object.assign({}, opt, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' } })); if (!q.ok) throw new Error('Storage said ' + q.status); return q.json(); }
/* Blurs every face and keeps the copy next to the original. Runs on this computer, about as long as the video is. */
var blurring = false;
async function makeBlur(sid, v) {
  if (blurring) return; blurring = true;
  var o = document.createElement('div'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Blurring faces'); o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,12,10,.92);display:flex;align-items:center;justify-content:center;padding:20px;text-align:center';
  var opt = await new Promise(function (go) {
    var f = 'display:block;width:100%;margin-top:6px;padding:10px;border-radius:8px;background:#fff;color:#402E2A;font-size:16px';
    o.innerHTML = '<form style="max-width:440px;color:#FFF8F0;text-align:left"><p style="font-size:22px;font-weight:800">Make it ready to post</p><p style="margin:8px 0 14px;font-size:14px">A tall video for Reels and TikTok. Top half: you. Bottom half: the student, face blurred. Long pauses get cut.</p>' +
      '<label style="display:block;font-size:14px;font-weight:700">Your video for the top (optional)<input name="top" type="file" accept="video/*" style="' + f + '"></label><p style="font-size:12px;margin:4px 0 12px">Faces in this one are NOT blurred, so use a clip with only you in it. Its sound is off. No video? A picture of the Big Stage goes on top.</p>' +
      '<label style="display:block;font-size:14px;font-weight:700">Words in the middle<input name="title" maxlength="40" value="Live from The AI Lab" style="' + f + '"></label>' +
      '<label style="display:block;font-size:14px;font-weight:700;margin-top:12px">Longest it can be<select name="max" style="' + f + '"><option value="30">30 seconds</option><option value="45" selected>45 seconds</option><option value="60">1 minute</option><option value="120">The whole show</option></select></label>' +
      '<div class="flex flex-wrap gap-2" style="margin-top:16px"><button type="submit" class="' + B1 + '">Make my post</button><button type="button" class="' + B2 + '" data-x>Cancel</button></div></form>';
    document.body.appendChild(o); var fm = o.querySelector('form'); o.querySelector('[data-x]').onclick = function () { go(null); };
    fm.onsubmit = function (e) { e.preventDefault(); var q = fm.elements; go({ top: q.top.files[0] || null, title: q.title.value, max: +q.max.value }); };
  });
  if (!opt) { o.remove(); blurring = false; return; }
  o.innerHTML = '<div style="max-width:420px;color:#FFF8F0"><p style="font-size:22px;font-weight:800">Getting it ready to post</p><p role="status" style="margin:12px 0;font-size:16px">Starting…</p><div style="height:10px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden"><div style="height:100%;width:0;background:#E18498"></div></div><p style="margin-top:12px;font-size:13px">This takes about as long as the video. Keep this tab open and in front.</p></div>';
  var msg = o.querySelector('[role=status]'), bar = o.querySelector('div div div');
  var step = function (n, t) { msg.textContent = t + (n ? ' ' + n + '%' : ''); bar.style.width = n + '%'; };
  try {
    if (!window.blurShow) throw new Error('Refresh the pipeline page and try again.');
    step(0, 'Opening the video…'); var g = await showApi('sign/student-shows/' + v.path, { method: 'POST', body: JSON.stringify({ expiresIn: 600 }) }), q = await fetch(SB_URL + '/storage/v1' + (g.signedURL || g.signedUrl)); if (!q.ok) throw new Error('The video did not open.');
    var r = await window.blurShow(await q.blob(), step, opt); step(100, 'Saving your post…');
    if (r.blob.size > 52428800) throw new Error('The post is too big to save. Pick a shorter length.');
    var np = sid + '/' + v.id + '-blurred-' + Date.now() + (r.blob.type === 'video/mp4' ? '.mp4' : '.webm'), up = await fetch(SB_URL + '/storage/v1/object/student-shows/' + np, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + await sbToken(), 'Content-Type': r.blob.type }, body: r.blob }); if (!up.ok) throw new Error('The copy did not save (' + up.status + ').');
    var old = v.blur_path; await galFetch('student_shows?id=eq.' + v.id, { method: 'PATCH', body: { blur_path: np, blur_mime: r.blob.type, blur_at: new Date().toISOString() } });
    if (old) try { await showApi('student-shows/' + old, { method: 'DELETE' }); } catch (e) {}
    await loadShows(sid); o.remove(); blurring = false; return window.nbtShow(sid, v.id, 'playb');
  } catch (e) { blurring = false; o.remove(); window.alert('It didn\'t finish: ' + e.message); }
}
window.nbtShow = async function (sid, id, act) {
  var v = (shows[sid] || []).filter(function (x) { return x.id === id; })[0]; if (!v) return;
  try {
    if (act === 'private') { if (!window.confirm('Mark this show private? It can\'t be used for promotion after this.')) return; await galFetch('student_shows?id=eq.' + id, { method: 'PATCH', body: { promo_ok: false } }); return loadShows(sid); }
    if (act === 'del') { if (!window.confirm('Delete this video forever? This can\'t be undone.')) return; if (v.blur_path) await showApi('student-shows/' + v.blur_path, { method: 'DELETE' }); await showApi('student-shows/' + v.path, { method: 'DELETE' }); await galFetch('student_shows?id=eq.' + id, { method: 'DELETE' }); return loadShows(sid); }
    if (act === 'blur') return makeBlur(sid, v);
    var bl = /b$/.test(act), pa = bl ? v.blur_path : v.path, mi = bl ? v.blur_mime : v.mime; if (bl) act = act.slice(0, -1);
    var tab = act === 'down' && window.open('', '_blank'), g = await showApi('sign/student-shows/' + pa, { method: 'POST', body: JSON.stringify({ expiresIn: 3600 }) }), url = SB_URL + '/storage/v1' + (g.signedURL || g.signedUrl);
    if (act === 'down') { url += '&download=' + encodeURIComponent('AI Lab show ' + v.created_at.slice(0, 10) + (bl ? ' POST' : v.promo_ok ? ' ORIGINAL not blurred' : ' PRIVATE') + (/mp4/.test(mi) ? '.mp4' : '.webm')); if (tab) tab.location = url; else location.href = url; return; }
    var o = document.createElement('div'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Show recording'); o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,12,10,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px';
    var m = document.createElement('video'); m.controls = true; m.playsInline = true; m.src = url; m.style.cssText = 'max-width:100%;max-height:80vh;border-radius:12px'; var c = document.createElement('button'); c.textContent = 'Close'; c.style.cssText = 'background:#E18498;color:#402E2A;font-weight:700;border-radius:12px;padding:10px 24px';
    var shut = function () { m.pause(); o.remove(); document.removeEventListener('keydown', ek); }, ek = function (e) { if (e.key === 'Escape') shut(); }; c.onclick = shut; document.addEventListener('keydown', ek); o.appendChild(m); o.appendChild(c); document.body.appendChild(o); c.focus(); m.play().catch(function () {});
  } catch (e) { window.alert('That didn\'t work: ' + e.message); }
};
function secHandoff(r) {
  var n = ((r.timeline || []).filter(function (x) { return x.kind === 'session'; }).length) + 1;
  var homes = []; R.dividers.forEach(function (d) { d.pages.forEach(function (p) { if (p.type === 'home') homes.push(p); }); });
  var today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  var i = function (k, ph) { return '<input id="nbtH' + r.id + k + '" class="' + INP + '" maxlength="1000" placeholder="' + esc(ph) + '">'; };
  return '<details class="rounded-xl p-4" style="background:rgba(225,132,152,0.10);border:1px solid rgba(225,132,152,0.5)" ontoggle="nbtHo(' + r.id + ',this.open)"' + (openHand[r.id] ? ' open' : '') + '><summary class="cursor-pointer text-sm font-bold text-slate-100">End-of-day hand-off · saves as V' + n + '</summary>' +
    '<div class="space-y-2 mt-3"><div class="grid sm:grid-cols-3 gap-2"><label class="text-xs text-slate-400">Class date<input type="date" id="nbtH' + r.id + 'date" value="' + today + '" class="' + INP + ' mt-1"></label></div>' +
    '<p class="text-xs text-slate-400">Paste or write the 3-line summary:</p>' + i('built', '1. What she built') + i('tested', '2. What she tested') + i('next', '3. What\'s next') +
    '<p class="text-xs text-slate-400">Up to 3 teacher notes (for Mom\'s report):</p><div class="grid sm:grid-cols-3 gap-2">' + i('quote', 'Quote (something she said)') + i('strength', 'Strength') + i('grow', 'Grow') + '</div>' +
    '<div class="grid sm:grid-cols-3 gap-2"><label class="text-xs text-slate-400 sm:col-span-2">Home mission (optional, opens her Home mission page)<textarea id="nbtH' + r.id + 'home" class="' + INP + ' mt-1" rows="2" maxlength="2000" placeholder="e.g. Show your grown-up your brand words…"></textarea></label>' +
    '<label class="text-xs text-slate-400">Which home page<select id="nbtH' + r.id + 'page" class="' + INP + ' mt-1">' + homes.map(function (p) { return '<option value="' + p.id + '">Divider ' + p.id.charAt(1) + ' · ' + esc(p.title) + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="flex flex-wrap gap-2"><button class="' + B1 + '" onclick="nbtHandoff(' + r.id + ')">Save V' + n + '</button><button class="' + B2 + '" onclick="nbtCopyHome(' + r.id + ')">Copy for home project</button><button class="' + B2 + '" onclick="nbtCopyReport(' + r.id + ')">Copy Saturday Report (latest)</button>' +
    (r.parent_email && !r.is_demo ? '<a class="' + B2 + '" href="mailto:' + esc(r.parent_email) + '?subject=' + encodeURIComponent(first(r) + '\'s AI Lab Saturday Report') + '">Start email to parent</a>' : '') + '</div>' +
    '<p class="text-[11px] text-slate-500">Save adds the version to her notebook timeline. The report copies with “Founder Notebook” as a linked word: paste it into the email draft. Nothing is ever sent for you.</p></div></details>';
}

/* ---------- actions ---------- */
async function act(id, fn, body, msg) {
  try { var r = await call(fn, body); if (msg) flash[id] = msg; setTimeout(function () { delete flash[id]; }, 8000); await nbtRender(); return r; }
  catch (e) { window.alert('Could not save: ' + (e.signin ? 'please sign in again.' : e.message)); }
}
window.nbtHo = function (id, o) { openHand[id] = o; };
window.nbtToggle = function (id) { openIds[id] = !openIds[id]; nbtRender(); };
window.nbtResetCode = async function (id, had) {
  if (had && !window.confirm('Make a new code? The old code stops working right away, on every device.')) return;
  try { var c = await call('nb_t_reset_code', { p_id: id }); shownCode[id] = c; openIds[id] = true; nbtRender(); }
  catch (e) { window.alert('Could not make a code: ' + e.message); }
};
/* One click into a student's live notebook, Teacher view, no code. The tab opens first so the browser doesn't block it. */
window.nbtOpen = async function (id) {
  var w = window.open('', '_blank'); if (w) { try { w.opener = null; w.document.body.textContent = 'Opening the notebook…'; } catch (e) {} }
  try { var t = await call('nb_t_open', { p_id: id }), u = NB_URL + '?teach=1#t=' + t; if (w) w.location.replace(u); else window.location.href = u; }
  catch (e) { if (w) w.close(); window.alert(e.signin ? 'Please sign in to your pipeline again, then tap the button.' : 'Could not open it: ' + e.message); }
};
window.nbtToggleKey = function (id, what, key, on) { act(id, 'nb_t_toggle', { p_id: id, p_what: what, p_key: key, p_on: on }, 'Saved. Her notebook updates within 20 seconds.'); };
window.nbtReply = function (id) { var i = el('nbtReply' + id), t = i && i.value.trim(); if (!t) return; act(id, 'nb_t_help_reply', { p_id: id, p_message: t }, 'Reply sent.'); };
window.nbtHelped = function (id) { act(id, 'nb_t_mark_helped', { p_id: id }, '✓ Marked helped.'); };
window.nbtComment = function (sid) { var i = el('nbtC' + sid); var r = rows.filter(function (x) { return (x.sops || []).some(function (s) { return s.id === sid; }); })[0]; act(r ? r.id : 0, 'nb_t_sop_comment', { p_sop_id: sid, p_comment: i ? i.value : '' }, 'Comment saved.'); };
window.nbtDecide = function (nid, yes) { var r = rows.filter(function (x) { return (x.notes || []).some(function (n) { return n.id === nid; }); })[0]; act(r ? r.id : 0, 'nb_t_decide_request', { p_note_id: nid, p_approve: yes }, yes ? 'Approved and logged on her timeline.' : 'Declined.'); };
window.nbtSaveDetails = function (id) {
  var g = function (k) { var x = el('nbtF' + id + k); return x ? x.value.trim() : ''; };
  var d = { name: g('name'), founder: g('founder').split(' ')[0], sells: g('sells'), audience: g('audience'), for_who: g('for_who'), accent: g('accent'), affirmations: g('affirmations').split('|').map(function (x) { return x.trim(); }).filter(Boolean) };
  act(id, 'nb_t_set_details', { p_id: id, p_details: d }, 'Details saved and logged.');
};
window.nbtHandoff = async function (id) {
  var g = function (k) { var x = el('nbtH' + id + k); return x ? x.value.trim() : ''; };
  if (!g('built') || !g('tested') || !g('next')) { window.alert('Fill in all 3 summary lines first.'); return; }
  var notes = {}; ['quote', 'strength', 'grow'].forEach(function (k) { if (g(k)) notes[k] = g(k); });
  var r = await act(id, 'nb_t_handoff', { p_id: id, p_date: g('date') || null, p_built: g('built'), p_tested: g('tested'), p_next: g('next'), p_notes: notes, p_home: g('home'), p_home_page: g('page') }, '');
  if (r && r.version) { flash[id] = 'Saved ' + r.version + '. Now copy the Saturday Report and the home-project block.'; nbtRender(); }
};
window.nbtResetDemo = async function () {
  if (!window.confirm('Reset Jordan (the sample) to a blank notebook? Everything typed during the demo is erased: lessons, notes, SOPs, help messages, checklist and timeline. His code stays AZDRUP.')) return;
  try { await call('nb_t_reset_demo'); nbtRender(); } catch (e) { window.alert('Could not reset: ' + e.message); }
};

/* ---------- copy blocks ---------- */
function latest(r) { return (r.timeline || []).filter(function (x) { return x.kind === 'session'; }).pop(); }
function brandWords(r) { var l = r.lessons && r.lessons.day1, a = l && l.state && l.state.answers; return a && a.words || ''; }
window.nbtCopyHome = function (id) {
  var r = rows.filter(function (x) { return x.id === id; })[0]; if (!r) return;
  var d = (r.roadmap && r.roadmap.details) || {}, f = first(r), L = latest(r), homeTxt = '';
  var hm = (r.roadmap && r.roadmap.home) || {}; Object.keys(hm).forEach(function (k) { homeTxt = hm[k].text + ' (' + hm[k].version + ')'; });
  var log = (r.timeline || []).filter(function (x) { return x.kind === 'session' || x.kind === 'home'; }).map(function (x) { return '- ' + x.version + ' (' + (x.session_date || '') + ', ' + x.where_at + '): built ' + (x.built || '') + '; tested ' + (x.tested || '') + '; next ' + (x.next_step || ''); }).join('\n');
  var t = 'AI Lab - ' + f + ' (' + (d.name || '') + ') · Progress update ' + new Date().toLocaleDateString('en-US') + '\n\n' +
    'BUSINESS BASICS\nBusiness: ' + (d.name || '') + '\nSells: ' + (d.sells || '') + '\nWho it\'s for: ' + (d.for_who || '(not written yet)') + '\nBrand words: ' + (brandWords(r) || '(not yet)') + '\n\n' +
    'VERSION LOG\n' + (log || '(none yet)') + '\n\nLATEST CLASS SUMMARY\n' + (L ? 'Built: ' + L.built + '\nTested: ' + L.tested + '\nNext: ' + L.next_step : '(none yet)') + '\n\n' +
    (brainNotes(r).length ? 'HER BRAIN-ROLLING IDEAS (DAY 1 COMIC)\n' + brainNotes(r).map(function (x) { return '- Q: ' + (x.q || 'Panel ' + x.k) + '\n  A: ' + x.t; }).join('\n') + '\n\n' : '') +
    'HOME MISSION\n' + (homeTxt || '(none yet)') + '\n\n' +
    'RULES FOR HOME PRACTICE\n' + f + ' practices with a grown-up on the grown-up\'s Claude account. No private info (full name, school, address, phone, email). ' + f + ' is the boss: Claude gives ideas, she chooses. After practice, write a 3-line home summary (built / tested / next) and send it to Mrs. Brown.';
  copy(t, null, 'Home-project block copied. Paste it into the parent\'s Claude project doc.');
};
window.nbtCopyReport = function (id) {
  var r = rows.filter(function (x) { return x.id === id; })[0]; if (!r) return;
  var f = first(r), L = latest(r);
  if (!L) { window.alert('Save the end-of-day hand-off first.'); return; }
  var tn = L.teacher_notes || {};
  var lines = [['Hi! Here\'s ' + f + '\'s AI Lab Saturday Report for ' + (L.session_date || '') + ' (' + L.version + ').'], [''], ['What she built: ' + L.built], ['What she tested: ' + L.tested], ['What\'s next: ' + L.next_step]];
  if (tn.quote) lines.push(['In her words: “' + tn.quote + '”']);
  if (tn.strength) lines.push(['Strength: ' + tn.strength]);
  if (tn.grow) lines.push(['Next skill to grow: ' + tn.grow]);
  var bnr = brainNotes(r); if (bnr.length) { lines.push([''], ['Her ideas from today\'s comic:']); bnr.forEach(function (x) { lines.push(['• ' + (x.q ? x.q + ' → ' : '') + x.t]); }); }
  if (L.home_mission) lines.push([''], ['Home mission: ' + L.home_mission]);
  lines.push([''], ['She can open her ', 'Founder Notebook', ' at home with the code on her card.'], [''], ['Warmly,'], ['Mrs. Brown']);
  var txt = lines.map(function (l) { return l.length === 3 ? l[0] + l[1] + ' (' + NB_URL + ')' + l[2] : l[0]; }).join('\n');
  var html = lines.map(function (l) { return l.length === 3 ? esc(l[0]) + '<a href="' + NB_URL + '">' + esc(l[1]) + '</a>' + esc(l[2]) : esc(l[0]); }).join('<br>');
  copy(txt, html, 'Saturday Report copied with a linked “Founder Notebook”. Paste it into a Gmail draft and send it yourself.');
};
function copy(text, html, msg) {
  var done = function () { window.alert(msg); };
  if (html && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]).then(done, function () { fallback(text, done); });
  } else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
  else fallback(text, done);
}
function fallback(t, done) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { window.prompt('Copy this:', t); } a.remove(); }

/* ---------- nav dot + live refresh ---------- */
function nbtDot() {
  var n = rows.filter(function (r) { return r.needs_help && !r.past; }).length, a = el('nav-ailab'); if (!a) return;
  var d = el('nbtNavDot'); if (!d) { d = document.createElement('span'); d.id = 'nbtNavDot'; d.className = 'ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full'; d.style.cssText = 'background:#C62828;color:#fff'; a.appendChild(d); }
  d.textContent = n + ' help'; d.style.display = n ? '' : 'none';
}
setInterval(function () {
  if (document.hidden) return;
  var v = el('mainView-progress'), box = el('nbTeacher');
  var visible = v && !v.classList.contains('hidden');
  if (visible && box && box.contains(document.activeElement)) return; // don't wipe what she's typing
  if (visible) nbtRender(true);
  else call('nb_t_overview').then(function (x) { rows = x || []; nbtDot(); }).catch(function () {});
}, 10000);
})();
