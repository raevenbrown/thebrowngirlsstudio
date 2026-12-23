/* Meeting Notes, Marketing Channels, pending deals and Coach ideas (asked by Raeven, Dec 16, 2026).
   Loaded by pipeline.html after its main scripts. Meeting and deal facts come from account-log.json, coach ideas from coach-brief.json,
   posts from Supabase (marketing_posts, owner only). Notes and lead sources save on the prospect card, so they sync with the pipeline. */
(function () {
  var E = function (t) { return exEsc(t); };
  var IN = 'w-full rounded-xl bg-dark-700 border border-dark-600 p-2.5 text-sm text-slate-200';
  var B1 = 'px-4 py-2.5 rounded-xl bg-amber-500 text-dark-900 font-bold text-xs', B2 = 'px-3 py-2 rounded-xl bg-dark-700 border border-dark-600 text-slate-200 font-semibold text-xs';
  var BOX = 'bg-dark-800 border border-dark-600 p-5 rounded-2xl space-y-3';
  function day(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function pill(t, ok) { return '<span style="display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:3px 10px;' + (ok ? 'background:#2F6B4F;color:#fff' : 'border:1.5px dashed #9C4A5B;color:#9C4A5B') + '">' + t + '</span>'; }
  function getP(id) { return financialProspects.find(function (p) { return String(p.id) === String(id); }); }
  function accounts() { try { return JSON.parse(localStorage.getItem('bgcs_trail_cache') || '{}').accounts || {}; } catch (e) { return {}; }  }
  function stale(u) { return /^Closed/.test(u || ''); }
  function saveP() { saveFinancialProspects(); try { refreshAllViews(); } catch (e) {} }
  /* account-log.json is normally loaded by the home page; load it here too so a tab opened first still works. */
  function withTrail(fn) { fn(); fetch('account-log.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { var s = JSON.stringify(j); if (s !== localStorage.getItem('bgcs_trail_cache')) { localStorage.setItem('bgcs_trail_cache', s); if (!busy()) fn(); } } }).catch(function () {}); }
  function busy() { var a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }

  /* ---------- Meeting Notes ---------- */
  function meetings() {
    var A = accounts(), t = todayStr(), out = [];
    Object.keys(A).forEach(function (id) {
      var p = getP(id); if (!p || p.stage === 'Closed Lost') return;
      (A[id].schedule || []).forEach(function (s, i) { if (s.status === 'confirmed' || s.status === 'pending') out.push({ id: id, i: i, p: p, s: s, a: A[id], past: s.d < t && !s.approx }); });
    });
    return out.sort(function (a, b) { return a.s.d < b.s.d ? -1 : a.s.d > b.s.d ? 1 : 0; });
  }
  function noteRows(p) {
    var n = (p.activities || []).filter(function (a) { return a.type === 'Meeting' && !/^Calendar invite/i.test(a.message || ''); });
    return n.length ? '<div class="space-y-2">' + n.map(function (a) { return '<div class="rounded-xl bg-dark-700 border border-dark-600 p-3 text-xs text-slate-300"><b class="text-slate-100">' + E(day(String(a.date).slice(0, 10))) + '</b><p class="mt-1 whitespace-pre-line">' + E(a.message) + '</p>' + (a.nextSteps ? '<p class="mt-1"><b class="text-slate-100">Next:</b> ' + E(a.nextSteps) + '</p>' : '') + '</div>'; }).join('') + '</div>' : '';
  }
  function meetCard(m) {
    var s = m.s, ok = s.status === 'confirmed', k = m.id + '_' + m.i;
    return '<div class="' + BOX + '"' + (ok ? ' style="border-left:4px solid #2F6B4F"' : '') + '><div class="flex flex-wrap items-center gap-2">' + pill(ok ? 'Set' : 'Pending', ok) + '<b class="text-sm" style="color:#9C4A5B">' + E(s.approx ? s.t : day(s.d)) + '</b>' + (s.approx ? '' : '<span class="text-xs text-slate-400">' + E(s.t) + '</span>') + '</div>' +
      '<div><h3 class="font-bold text-slate-100">' + E(s.title) + '</h3><p class="text-xs text-slate-400">' + E(m.p.org) + '</p><p class="text-xs text-slate-300 mt-1">' + E(s.detail || '') + '</p>' + (!ok && s.wait ? '<p class="text-xs font-bold mt-1" style="color:#9C4A5B">' + E(s.wait) + '</p>' : '') + '</div>' +
      ((m.a.todo || []).length ? '<details class="text-xs text-slate-300"><summary class="cursor-pointer font-bold text-slate-100 py-1">Before the meeting (' + m.a.todo.length + ')</summary><ul class="list-disc pl-5 mt-1 space-y-1">' + m.a.todo.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul></details>' : '') +
      (m.a.ask ? '<details class="text-xs text-slate-300" open><summary class="cursor-pointer font-bold text-slate-100 py-1">Questions to ask them (' + m.a.ask.length + ')</summary><ol class="list-decimal pl-5 mt-1 space-y-1">' + m.a.ask.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ol></details>' : '') +
      (m.a.ready ? '<details class="text-xs text-slate-300"><summary class="cursor-pointer font-bold text-slate-100 py-1">Answers to have ready (' + m.a.ready.length + ')</summary><div class="space-y-2 mt-1">' + m.a.ready.map(function (x) { return '<div><b class="text-slate-100">' + E(x.q) + '</b><br>' + (x.a ? E(x.a) : '<span class="font-bold" style="color:#9C4A5B">You still need to decide this one.</span>') + '</div>'; }).join('') + '</div></details>' : '') +
      noteRows(m.p) +
      '<label class="block text-xs font-semibold text-slate-400">Notes<textarea id="mn_' + k + '" rows="3" class="' + IN + ' mt-1" placeholder="What was said, what they need, what you agreed to"></textarea></label>' +
      '<div class="grid sm:grid-cols-3 gap-2"><label class="sm:col-span-2 text-xs font-semibold text-slate-400">Next step<input id="mx_' + k + '" class="' + IN + ' mt-1" placeholder="e.g. Send the sign-up page"></label><label class="text-xs font-semibold text-slate-400">Due<input id="md_' + k + '" type="date" class="' + IN + ' mt-1"></label></div>' +
      '<div class="flex flex-wrap gap-2"><button type="button" class="' + B1 + '" onclick="stMeetSave(\'' + m.id + '\',' + m.i + ')">Save to their card</button><button type="button" class="' + B2 + '" onclick="homeOpen(' + m.id + ',\'trail\')">Open card</button></div></div>';
  }
  window.stMeetings = function () {
    withTrail(function () {
      var el = document.getElementById('mtgBoard'); if (!el) return;
      var all = meetings(), ev = all.filter(function (m) { return !m.past && m.s.kind === 'event'; }), M = all.filter(function (m) { return m.past || m.s.kind !== 'event'; }), set = M.filter(function (m) { return !m.past && m.s.status === 'confirmed'; }), pen = M.filter(function (m) { return !m.past && m.s.status === 'pending'; }), past = M.filter(function (m) { return m.past; });
      var sec = function (t, a, none) { return '<h2 class="text-sm font-bold uppercase tracking-wider text-slate-400 pt-2">' + t + ' (' + a.length + ')</h2>' + (a.length ? '<div class="grid lg:grid-cols-2 gap-4">' + a.map(meetCard).join('') + '</div>' : '<p class="text-sm text-slate-500">' + none + '</p>'); };
      el.innerHTML = sec('Meetings set', set, 'No meetings set yet.') + sec('Pending meetings', pen, 'Nothing waiting on a reply.') + (ev.length ? sec('Events to plan', ev, '') : '') + (past.length ? sec('Past meetings', past, '') : '');
    });
  };
  window.stMeetSave = function (id, i) {
    var k = id + '_' + i, v = function (x) { return (document.getElementById(x + k) || {}).value || ''; }, notes = v('mn_').trim(), next = v('mx_').trim(), due = v('md_');
    if (!notes && !next) { alert('Type a note or a next step first.'); return; }
    var p = getP(id), m = meetings().filter(function (x) { return x.id === String(id) && x.i === i; })[0]; if (!p) return;
    askWho(true).then(function () {
      (p.activities = p.activities || []).unshift({ type: 'Meeting', date: todayStr(), person: '', title: 'Meeting notes: ' + (m ? m.s.title : p.org), phone: '', email: '', message: notes || 'Next step added.', nextSteps: next, followUpDone: false });
      if (next) { if (!due) { var d = new Date(); d.setDate(d.getDate() + 3); due = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
        (p.clientTasks = p.clientTasks || []).push({ title: next, desc: 'From meeting notes' + (m ? ': ' + m.s.title : ''), date: due, assignee: 'Raeven Brown', urgency: 'Medium', done: false, active: true }); }
      logActivity(p.id, 'meeting', 'Meeting notes saved' + (next ? '. Next: ' + next : ''));
      saveP(); stMeetings();
    }).catch(function () {});
  };

  /* ---------- Pending deals (Classes & Events) ---------- */
  window.stDeals = function () {
    var el = document.getElementById('evDeals'); if (!el) return;
    withTrail(function () {
      var A = accounts(), L = Object.keys(A).filter(function (id) { var p = getP(id); return A[id].deal && p && !stale(p.stage); }).map(function (id) { return { id: id, p: getP(id), d: A[id].deal }; });
      L.sort(function (a, b) { return (a.d.sort || '9') < (b.d.sort || '9') ? -1 : 1; });
      el.innerHTML = '<h2 class="text-sm font-bold uppercase tracking-wider text-slate-400">Pending deals (' + L.length + ')</h2><p class="text-xs text-slate-400">From your conversations with leads. Nothing here is booked or counted as money yet.</p><div class="grid lg:grid-cols-2 gap-3">' + L.map(function (x) {
        return '<div class="' + BOX + '" style="border-style:dashed"><div class="flex flex-wrap items-center gap-2">' + pill('Pending') + '<b class="text-sm" style="color:#9C4A5B">' + E(x.d.when) + '</b></div><div><h3 class="font-bold text-slate-100">' + E(x.d.what) + '</h3><p class="text-xs text-slate-400">' + E(x.p.org) + '</p></div>' +
          '<p class="text-xs text-slate-300"><b class="text-slate-100">What they said:</b> ' + E(x.d.said) + '</p><p class="text-xs text-slate-300"><b class="text-slate-100">Worth:</b> ' + E(x.d.worth) + '</p><p class="text-xs text-slate-300"><b class="text-slate-100">Next:</b> ' + E(x.d.next) + '</p><button type="button" class="' + B2 + '" onclick="homeOpen(' + x.id + ',\'trail\')">Open card</button></div>';
      }).join('') + '</div>';
    });
  };

  /* ---------- Coach ideas ---------- */
  window.stCoach = function () {
    var el = document.getElementById('coBrief'); if (!el) return;
    fetch('coach-brief.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (b) {
      if (!b) { el.innerHTML = ''; return; }
      var old = (new Date(todayStr()) - new Date(b.generated)) / 864e5;
      el.innerHTML = '<div class="' + BOX + '"><div class="text-xs uppercase tracking-widest text-amber-400 font-bold">Grow revenue with what you have</div><h3 class="text-lg font-bold text-slate-100">' + E(b.headline) + '</h3><p class="text-xs text-slate-400">Updated ' + E(day(b.generated)) + (old > 7 ? '. This is over a week old.' : '') + '</p>' +
        (b.ideas || []).map(function (x, i) { return '<div class="rounded-xl bg-dark-700 border border-dark-600 p-3 space-y-1"><p class="text-sm font-bold text-slate-100">' + (i + 1) + '. ' + E(x.title) + '</p><p class="text-xs text-slate-300">' + E(x.why) + '</p><p class="text-xs text-slate-300"><b class="text-slate-100">Do this:</b> ' + E(x.do) + '</p><p class="text-xs font-bold" style="color:#9C4A5B">' + E(x.money) + '</p></div>'; }).join('') +
        (b.pause ? '<p class="text-xs text-slate-300"><b class="text-slate-100">Pause for now:</b> ' + E(b.pause) + '</p>' : '') + (b.note ? '<p class="text-xs text-slate-400">' + E(b.note) + '</p>' : '') + '</div>';
    }).catch(function () { el.innerHTML = ''; });
  };

  /* ---------- Marketing Channels ---------- */
  var CH = ['Email', 'Instagram', 'TikTok', 'Word of mouth', 'Event', 'Website or Google', 'Other'];
  var KNOWN = { 201: 'Event', 314: 'Word of mouth', 404: 'Instagram', 407: 'Instagram' };
  window.stSource = function (p) { if (p.source) return p.source; if (KNOWN[p.id]) return KNOWN[p.id]; if (/Cohort 1 family/i.test(p.org || '')) return 'Event'; return p.emailSentDate || (p.activities || []).some(function (a) { return a.type === 'Email'; }) ? 'Email' : ''; };
  window.stSetSource = function (id, v) { var p = getP(id); if (!p) return; p.source = v; logActivity(p.id, 'ticket', 'Lead source set to ' + v); saveFinancialProspects(); stMarketing(); };
  var MK = { posts: null, books: [], visits: {}, err: '', edit: null, studs: null, open: {}, urls: {}, ch: 1 };
  function num(x) { return x == null || x === '' ? '' : Number(x).toLocaleString(); }
  function igEmbed(u) { var m = /instagram\.com\/(?:[^\/]+\/)?(reel|p|tv)\/([\w-]+)/.exec(u || ''); return m ? 'https://www.instagram.com/' + (m[1] === 'tv' ? 'p' : m[1]) + '/' + m[2] + '/embed' : ''; }
  function scoreboard() {
    var R = {}; CH.forEach(function (c) { R[c] = { n: 0, r: 0, w: 0, m: 0 }; });
    financialProspects.forEach(function (p) {
      if (p.stage === 'Prospect' || p.stage === 'Email Drafted' || /Cohort 1 family/i.test(p.org || '')) return;
      var s = stSource(p); if (!s) return; var r = R[s] || R.Other, rep = FP_REPLIED[p.stage] || !!(accounts()[p.id] || {}).lastReply;
      r.n++; if (rep) r.r++; if (p.stage === 'Closed Won') { r.w++; r.m += fpBase(p); }
    });
    MK.books.forEach(function (b) { if (b.status === 'cancelled') return; var r = R[b.heard_from] || R.Other; r.n++; r.r++; if (b.status === 'paid') r.w++; });
    var max = Math.max.apply(null, CH.map(function (c) { return R[c].n; }).concat([1]));
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Which channel brings people in</h3><p class="text-xs text-slate-400">Counts organizations you contacted or that found you, plus Saturday families.</p>' + CH.map(function (c) { var r = R[c], v = MK.visits[c];
      return '<div class="py-2 border-b border-dark-600"><div class="flex flex-wrap justify-between gap-2 text-sm"><b class="text-slate-100">' + c + '</b><span class="text-xs text-slate-300">' + r.n + ' contact' + (r.n === 1 ? '' : 's') + ' &middot; ' + r.r + ' replied &middot; ' + r.w + ' paid' + (r.m ? ' (' + fpMoney(r.m) + ')' : '') + (v ? ' &middot; ' + v + ' site visit' + (v === 1 ? '' : 's') : '') + '</span></div><div style="height:7px;border-radius:7px;background:rgba(225,132,152,0.18);margin-top:6px"><div style="height:7px;border-radius:7px;background:#E18498;width:' + Math.round(r.n / max * 100) + '%"></div></div></div>'; }).join('') + '</div>';
  }
  function leadList() {
    var P = financialProspects.filter(function (p) { return p.stage !== 'Prospect' && p.stage !== 'Email Drafted'; });
    return '<details class="' + BOX + '"><summary class="cursor-pointer font-bold text-slate-100">How each lead found you (' + P.length + '). Tap to fix any of them</summary><p class="text-xs text-slate-400 mt-2">Email was filled in for anyone you emailed first.</p><div class="mt-2">' + P.map(function (p) { var s = stSource(p);
      return '<div class="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-dark-600"><span class="text-xs text-slate-200" style="flex:1 1 180px">' + E(p.org) + '</span><select aria-label="Lead source for ' + E(p.org) + '" onchange="stSetSource(' + p.id + ',this.value)" class="rounded-lg bg-dark-700 border border-dark-600 p-2 text-xs text-slate-200"><option value="">Not set</option>' + CH.map(function (c) { return '<option' + (c === s ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>'; }).join('') + '</div></details>';
  }
  /* The order a story gets told in. Every clip and post can take one of these parts. */
  var STORY = [['hook', 'The question', 'Makes people stop and guess.'], ['lesson', 'The lesson', 'How AI works, in plain words.'], ['proof', 'The proof', 'She learned it. Now she teaches it.'], ['heart', 'The heart', 'What we stand for.']];
  var F = [['platform', 'Platform'], ['title', 'What the post is'], ['url', 'Post link'], ['caption', 'Caption'], ['hashtags', 'Hashtags'], ['plan_on', 'Goes out on'], ['kind', 'Photo or video'], ['posted_on', 'Date posted'], ['post_time', 'Time posted'], ['account', 'Which page'], ['is_trial', 'Trial reel?'], ['status', 'Status'], ['story', 'Part of the story'], ['views', 'Views'], ['likes', 'Likes'], ['comments', 'Comments'], ['saves', 'Saves'], ['shares', 'Shares'], ['watch_secs', 'Average seconds watched'], ['follows', 'New followers'], ['leads', 'Leads it brought'], ['notes', 'What to change next time']];
  var NUMS = ['views', 'likes', 'comments', 'saves', 'shares', 'watch_secs', 'follows', 'leads'];
  function form(x) {
    var opt = function (a, v) { return a.map(function (o) { return '<option value="' + o + '"' + (o === v ? ' selected' : '') + '>' + o.charAt(0).toUpperCase() + o.slice(1) + '</option>'; }).join(''); };
    return '<form onsubmit="return stPostSave(event)" class="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-dark-600 bg-dark-700 p-4">' + F.map(function (f) { var k = f[0], v = x[k] == null ? '' : x[k], wide = /title|url|caption|notes|hashtags/.test(k) ? ' col-span-2' : '', el;
      if (k === 'platform') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1">' + opt(['Instagram', 'TikTok', 'YouTube', 'Facebook'], v || 'Instagram') + '</select>';
      else if (k === 'status') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1">' + opt(['idea', 'editing', 'scheduled', 'posted'], v || 'posted') + '</select>';
      else if (k === 'account') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1">' + opt(['Studio', 'Personal'], v || 'Studio') + '</select>';
      else if (k === 'is_trial') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1"><option value="false">No</option><option value="true"' + (v === true ? ' selected' : '') + '>Yes</option></select>';
      else if (k === 'story') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1"><option value="">Not picked yet</option>' + STORY.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
      else if (k === 'kind') el = '<select id="mk_' + k + '" class="' + IN + ' mt-1"><option value="">Not picked yet</option>' + opt(['photo', 'video', 'carousel'], v) + '</select>';
      else if (k === 'caption' || k === 'notes') el = '<textarea id="mk_' + k + '" rows="3" class="' + IN + ' mt-1">' + E(v) + '</textarea>';
      else el = '<input id="mk_' + k + '" type="' + (k === 'posted_on' || k === 'plan_on' ? 'date' : NUMS.indexOf(k) >= 0 ? 'number" min="0' : k === 'url' ? 'url' : k === 'post_time' ? 'time' : 'text') + '"' + (k === 'title' ? ' required maxlength="160"' : '') + ' value="' + E(v) + '" class="' + IN + ' mt-1">';
      return '<label class="text-xs font-semibold text-slate-400' + wide + '">' + f[1] + el + '</label>'; }).join('') +
      '<div class="col-span-2 sm:col-span-4 flex flex-wrap gap-2 items-center"><button class="' + B1 + '">Save post</button><button type="button" class="' + B2 + '" onclick="stPostEdit(null)">Cancel</button><span id="mkMsg" class="text-xs text-rose-400"></span></div></form>';
  }
  function postCard(x) {
    var emb = igEmbed(x.url), safe = /^https:\/\//i.test(x.url || '') ? x.url : '', eng = x.views ? Math.round(((x.likes || 0) + (x.comments || 0) + (x.saves || 0) + (x.shares || 0)) / x.views * 1000) / 10 : null;
    return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><div class="flex flex-wrap justify-between gap-2"><div><b class="text-sm text-slate-100">' + E(x.title) + '</b><p class="text-xs text-slate-400">' + E(x.platform) + (x.posted_on ? ' &middot; ' + day(x.posted_on) : '') + ' &middot; ' + E(x.status) + '</p></div>' + (eng != null ? '<span class="text-xs font-bold" style="color:#9C4A5B">' + eng + '% engaged</span>' : '') + '</div>' +
      '<p class="text-xs text-slate-300">' + ['views', 'likes', 'comments', 'saves', 'shares', 'leads'].filter(function (k) { return x[k] != null; }).map(function (k) { return '<b class="text-slate-100">' + num(x[k]) + '</b> ' + (x[k] === 1 ? k.replace(/s$/, '') : k); }).join(' &middot; ') + '</p>' + (x.caption ? '<p class="text-xs text-slate-300 whitespace-pre-line">' + E(x.caption) + '</p>' : '') + (x.notes ? '<p class="text-xs text-slate-400"><b class="text-slate-100">Next time:</b> ' + E(x.notes) + '</p>' : '') +
      (emb ? '<details ontoggle="if(this.open&&!this.querySelector(\'iframe\')){var f=document.createElement(\'iframe\');f.src=this.dataset.u;f.title=\'Instagram post\';f.style.cssText=\'width:100%;max-width:400px;height:560px;border:0;border-radius:12px;margin-top:8px\';this.appendChild(f)}" data-u="' + emb + '"><summary class="cursor-pointer text-xs font-bold text-slate-100 py-1">Watch it here</summary></details>' : '') +
      '<div class="flex flex-wrap gap-2">' + (safe ? '<a class="' + B2 + '" href="' + E(safe) + '" target="_blank" rel="noopener">Open on ' + E(x.platform) + '</a>' : '') + '<button type="button" class="' + B2 + '" onclick="stPostEdit(' + x.id + ')">Edit</button><button type="button" class="' + B2 + '" onclick="stPostDel(' + x.id + ')">Delete</button></div></div>';
  }
  /* Saturday class media: all clips wait in one private section; a student's folder holds ONLY what Raeven approved and sent (Dec 19, 2026).
     Student names come from the private database, never from this public file. */
  function isClip(x) { return !!(x.student_id && x.audience); }
  var AUD = [['parents', 'For parents', 'Private. You email these to this family yourself.'], ['social', 'For social media', 'Face blurred and no name. Post only after the parent says yes.']];
  function first(id) { var s = (MK.studs || []).filter(function (y) { return y.id === id; })[0]; return s ? E(String(s.student_name).split(' ')[0]) : 'student'; }
  var FAM = function (x) { return x.on_profile_at ? pill('Sent to ' + first(x.student_id) + (x.reviewed_at ? '. Family reviewed it ' + day(x.reviewed_at.slice(0, 10)) : ''), true) : pill('Only you can see this', false); };
  function clipCard(x) {
    var other = x.audience === 'parents' ? 'social' : 'parents', b = function (f, t, c) { return '<button type="button" class="' + (c || B2) + '" onclick="' + f + '">' + t + '</button>'; };
    return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><b class="text-sm text-slate-100">' + E(x.title) + '</b><p class="text-xs text-slate-400">' + E(x.status) + (x.audience === 'social' ? ' &middot; ' + E(x.platform) : '') + (x.posted_on ? ' &middot; ' + day(x.posted_on) : '') + '</p><p>' + (x.media_path ? FAM(x) : pill('Needs its video. Tap Add videos.', false)) + '</p>' + (x.caption ? '<p class="text-xs text-slate-300 whitespace-pre-line">' + E(x.caption) + '</p>' : '') + (x.notes ? '<p class="text-xs text-slate-400" style="overflow-wrap:anywhere">' + E(x.notes) + '</p>' : '') +
      '<div class="flex flex-wrap gap-2">' + (x.media_path ? b('stClipWatch(' + x.id + ')', '&#9654; Watch', B1) + b('stClipGet(' + x.id + ')', 'Download to email') + b('stClipShow(' + x.id + ')', x.on_profile_at ? 'Take it back' : 'Approve and send to ' + first(x.student_id)) : '') + b('stPostEdit(' + x.id + ')', 'Edit') + (x.status === 'posted' ? '' : b('stClipMove(' + x.id + ",'" + other + "')", 'Move to ' + (other === 'parents' ? 'parents' : 'social media'))) + b('stPostDel(' + x.id + ')', 'Delete') + '</div></div>';
  }
  function tile(x) { var u = MK.urls[x.media_path], v = !!x.media_path;
    return '<button type="button"' + (v ? ' onclick="stClipWatch(' + x.id + ')" aria-label="Watch ' + E(x.title) + '"' : ' disabled') + ' style="text-align:left;display:flex;flex-direction:column;gap:6px;width:100%"><span style="position:relative;display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:#FFD7DB;color:#402E2A;text-align:center;padding:' + (v ? 0 : 12) + 'px">' + (v ? (u ? '<video src="' + E(u) + '#t=1" preload="metadata" muted playsinline tabindex="-1" style="width:100%;height:100%;object-fit:cover;pointer-events:none"></video>' : '') + '<span aria-hidden="true" style="position:absolute;inset:0;margin:auto;width:44px;height:44px;border-radius:50%;background:rgba(64,46,42,.8);color:#fff;display:flex;align-items:center;justify-content:center">&#9654;</span>' : '<span class="text-xs font-bold">Video not added yet</span>') + '</span><b class="text-xs text-slate-100">' + E(x.title) + '</b><span>' + (x.on_profile_at ? pill('Sent to ' + first(x.student_id), true) : pill('Only you', false)) + '</span></button>';
  }
  function board(C) {
    var rest = C.filter(function (x) { return !x.story; }), col = function (t, d, L) { return '<div class="space-y-3"><div style="border-top:4px solid #E18498;padding-top:8px"><b class="text-sm text-slate-100">' + t + '</b><p class="text-xs text-slate-400">' + d + '</p></div>' + (L.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px">' + L.map(tile).join('') + '</div>' : '<p class="text-xs text-slate-400">Nothing here yet. Film this one next.</p>') + '</div>'; };
    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:20px">' + STORY.map(function (o, i) { return col((i + 1) + '. ' + o[1], o[2], C.filter(function (x) { return x.story === o[0]; })); }).join('') + '</div>' + (rest.length ? col('Not in the story yet', 'Tap Edit on the clip to pick its part.', rest) : '');
  }
  /* Sign in right here, so nobody has to visit another tab first. Same account and same saved session as the rest of the pipeline. */
  function gate(what) {
    if (MK.err !== 'signin') return '<div class="' + BOX + '" id="mkMedia"><p class="text-sm text-slate-300">' + (MK.err ? 'Could not load ' + what + ': ' + E(MK.err) : 'Loading ' + what + '...') + '</p></div>';
    return '<div class="' + BOX + '" id="mkMedia"><h3 class="font-bold text-slate-100">Sign in once to see ' + what + '</h3><p class="text-xs text-slate-400">This keeps strangers out. No password needed.</p><button type="button" class="' + B1 + '" onclick="location.hash=\'view=clipping\';sbGithubStart()">Sign in with GitHub</button><details><summary class="cursor-pointer text-xs font-bold text-slate-100 py-1">Use a password instead</summary>' + '<form class="space-y-3 mt-3" onsubmit="return stSignIn(event)"><div class="grid sm:grid-cols-2 gap-3"><label class="text-xs font-semibold text-slate-400">Email<input id="mkEmail" type="email" required autocomplete="username" class="' + IN + ' mt-1"></label><label class="text-xs font-semibold text-slate-400">Password<input id="mkPass" type="password" required autocomplete="current-password" class="' + IN + ' mt-1"></label></div><button class="' + B1 + '">Sign in</button> <span id="mkSign" role="alert" class="text-sm text-rose-400"></span></form>' + '</details></div>';
  }
  window.stSignIn = function (ev) {
    ev.preventDefault(); var v = function (i) { return document.getElementById(i).value; }, m = document.getElementById('mkSign'); m.textContent = '';
    fetch(SB_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v('mkEmail').trim(), password: v('mkPass') }) }).then(function (r) { if (!r.ok) { m.textContent = 'Wrong email or password.'; return; } return r.json().then(function (j) { sbSave(j); if (document.activeElement) document.activeElement.blur(); MK.err = ''; load(); }); }).catch(function () { m.textContent = 'Could not connect. Check your Wi-Fi.'; });
    return false;
  };
  function classMedia() {
    if (MK.err || !MK.posts || !MK.studs) return gate('your class videos');
    var fold = function (key, label, n, inner, deep) { return '<details' + (MK.open[key] ? ' open' : '') + ' ontoggle="stFold(\'' + key + '\',this.open)" class="rounded-xl border border-dark-600 p-3"' + (deep ? ' style="background:rgba(225,132,152,0.08)"' : '') + '><summary class="cursor-pointer text-sm font-bold text-slate-100 py-1">' + (deep ? '' : '&#128193; ') + label + ' <span class="text-xs font-normal text-slate-400">' + n + ' clip' + (n === 1 ? '' : 's') + '</span></summary><div class="mt-3 space-y-3">' + inner + '</div></details>'; };
    var C = MK.posts.filter(isClip), S = MK.studs;
    var who = S.length > 1 ? '<label class="text-xs font-semibold text-slate-400">Student<select id="mkWho" class="' + IN + ' mt-1">' + S.map(function (s) { return '<option value="' + s.id + '">' + E(s.student_name) + '</option>'; }).join('') + '</select></label>' : '';
    return '<div class="' + BOX + '" id="mkMedia"><h3 class="font-bold text-slate-100">Saturday AI Lab classes</h3><p class="text-xs text-slate-400">Only you can see this. Tap a video to watch it and decide where it goes.</p>' +
      (S.length ? '<div class="flex flex-wrap items-end gap-3"><label class="text-xs font-semibold text-slate-400">New videos are for<select id="mkFor" class="' + IN + ' mt-1"><option value="social">Social media</option><option value="parents">Parents</option></select></label>' + who + '<label class="' + B1 + '" style="display:inline-block;cursor:pointer">+ Add videos<input type="file" multiple accept="video/mp4,video/webm,video/quicktime,.mov" style="position:absolute;width:1px;height:1px;opacity:0" onchange="stClipAdd(+((document.getElementById(\'mkWho\')||{}).value||' + S[0].id + '),document.getElementById(\'mkFor\').value,this.files)"></label></div>' : '') +
      fresh() + '<p id="mkUp" role="status" class="text-sm font-bold text-slate-100"></p>' + board(C) + '</div>' +
      '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Captions and details</h3>' + AUD.map(function (a) { var c = C.filter(function (x) { return x.audience === a[0]; });
        return fold('a' + a[0], a[1], c.length, '<p class="text-xs text-slate-400">' + a[2] + '</p>' + (c.map(function (x) { return MK.edit === x.id ? form(x) : clipCard(x); }).join('') || '<p class="text-sm text-slate-400">No clips yet.</p>'), true); }).join('') + '</div>' +
      '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Student folders</h3><p class="text-xs text-slate-400">Only what you sent. This is exactly what the student and parent can see.</p>' +
      (S.map(function (s) { var m = C.filter(function (x) { return x.student_id === s.id && x.on_profile_at; });
        return fold('s' + s.id, E(s.student_name), m.length, '<p class="text-xs text-slate-300"><b class="text-slate-100">Photo and video release:</b> ' + E(s.photo_release || 'Not on file. Do not post.') + '</p>' + (m.map(function (x) { return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><b class="text-sm text-slate-100">' + E(x.title) + '</b><p>' + FAM(x) + '</p><div class="flex flex-wrap gap-2"><button type="button" class="' + B1 + '" onclick="stClipWatch(' + x.id + ')">&#9654; Watch</button><button type="button" class="' + B2 + '" onclick="stClipShow(' + x.id + ')">Take it back</button></div></div>'; }).join('') || '<p class="text-sm text-slate-400">Empty. You have not sent anything.</p>')); }).join('') || '<p class="text-sm text-slate-400">No Saturday students yet.</p>') + '</div>';
  }
  /* Shows students record in their notebook land here by themselves (Dec 19, 2026). Originals: faces are NOT blurred. */
  function fresh() {
    var L = MK.shows || []; if (!L.length) return '';
    return '<div class="rounded-xl border border-dark-600 p-4 space-y-3" style="background:rgba(225,132,152,0.08)"><b class="text-sm text-slate-100">Just recorded by your students (' + L.length + ')</b><p class="text-xs text-slate-400">Straight from the iPad. Private, and faces are NOT blurred yet.</p>' + L.map(function (v, i) { var st = (MK.studs || []).filter(function (y) { return y.id === v.student_id; })[0];
      return '<div class="flex flex-wrap items-center gap-2"><span class="text-sm text-slate-200" style="flex:1 1 180px">' + (st ? first(v.student_id) : 'Sample student') + ', ' + day(v.created_at.slice(0, 10)) + ' (' + v.secs + 's)<br><span class="text-xs text-slate-400">' + (v.promo_ok ? 'Parent said yes to sharing, face blurred' : 'Private. Do not post.') + '</span></span><button type="button" class="' + B1 + '" onclick="stShowWatch(' + i + ')">&#9654; Watch</button><button type="button" class="' + B2 + '" onclick="stShowWatch(' + i + ',1)">Download</button></div>'; }).join('') + '</div>';
  }
  window.stShowWatch = async function (i, dl) {
    var v = MK.shows[i], g; try { g = await store('sign/student-shows/' + v.path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600 }) }); } catch (e) { alert('Could not open it: ' + e.message); return; }
    var u = SB_URL + '/storage/v1' + (g.signedURL || g.signedUrl); if (dl) { location.href = u + '&download=' + encodeURIComponent('AI Lab show ' + v.created_at.slice(0, 10) + ' NOT BLURRED' + v.path.slice(v.path.lastIndexOf('.'))); return; }
    player({ title: 'Student show' }, u);
  };
  function clip(id) { return (MK.posts || []).filter(function (x) { return x.id === id; })[0]; }
  function patch(id, b) { b.updated_at = new Date().toISOString(); return galFetch('marketing_posts?id=eq.' + id, { method: 'PATCH', body: JSON.stringify(b), headers: { Prefer: 'return=minimal' } }); }
  async function store(path, opt) { var t = await sbToken(); if (!t) throw new Error('please sign in on the Grants tab.'); var r = await fetch(SB_URL + '/storage/v1/object/' + path, Object.assign({}, opt, { headers: Object.assign({ apikey: SB_KEY, Authorization: 'Bearer ' + t }, opt.headers) })); if (!r.ok) throw new Error('the video storage said ' + r.status); return r.json(); }
  async function links() {
    var P = (MK.posts || []).reduce(function (a, x) { return a.concat(x.media_path || [], x.pics || []); }, []), need = P.some(function (p) { return !MK.urls[p]; }) || Date.now() - (MK.urlAt || 0) > 3e6; if (!P.length || !need) return;
    var r = await store('sign/class-media', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600, paths: P }) }); MK.urls = {}; MK.urlAt = Date.now();
    r.forEach(function (x) { var u = x.signedURL || x.signedUrl; if (u) MK.urls[x.path] = SB_URL + '/storage/v1' + u; });
  }
  function player(x, u) {
    var back = document.activeElement, o = document.createElement('div'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', x.title); o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,12,10,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px';
    o.innerHTML = '<video controls playsinline autoplay style="max-width:100%;max-height:72vh;border-radius:12px;background:#000"></video><div class="flex flex-wrap gap-2 justify-center">' + (isClip(x) ? '<button type="button" class="' + B1 + '" data-a="show">' + (x.on_profile_at ? 'Take it back' : 'Approve and send to ' + first(x.student_id)) + '</button><button type="button" class="' + B2 + '" style="background:#FFFDF8 !important;color:#402E2A !important" data-a="get">Download to email</button><button type="button" class="' + B2 + '" style="background:#FFFDF8 !important;color:#402E2A !important" data-a="edit">Edit</button>' : '') + '<button type="button" class="' + B2 + '" style="background:#FFFDF8 !important;color:#402E2A !important" data-a="close">Close</button></div>';
    var close = function () { document.removeEventListener('keydown', key); o.remove(); if (back && back.focus) back.focus(); }, key = function (e) { if (e.key === 'Escape') close(); };
    o.onclick = function (e) { if (e.target === o) close(); }; [].forEach.call(o.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'get') return stClipGet(x.id); close(); if (a === 'show') stClipShow(x.id); if (a === 'edit') { MK.open['a' + x.audience] = true; stPostEdit(x.id); } }; }); document.addEventListener('keydown', key); document.body.appendChild(o); o.querySelector('video').src = u; o.querySelector('[data-a=close]').focus();
  }
  window.stClipWatch = async function (id) {
    var x = clip(id); if (!x) return; try { await links(); } catch (e) { alert('Could not open it: ' + e.message); return; }
player(x, MK.urls[x.media_path] || '');
  };
  window.stClipGet = async function (id) { var x = clip(id); try { await links(); location.href = MK.urls[x.media_path] + '&download=' + encodeURIComponent(x.title.replace(/[^\w ()-]/g, '') + x.media_path.slice(x.media_path.lastIndexOf('.'))); } catch (e) { alert('Could not download it: ' + e.message); } };
  window.stClipShow = function (id) {
    var x = clip(id), on = !x.on_profile_at;
    if (!confirm(on ? 'Send "' + x.title + '"? The student and parent will see it under the Media tab on the profile.' : 'Take it back? The family stops seeing it.')) return;
    patch(id, { on_profile_at: on ? new Date().toISOString() : null, reviewed_at: null }).then(load).catch(function (e) { alert('Could not change it: ' + e.message); });
  };
  window.stClipAdd = async function (sid, a, files) {
    files = [].slice.call(files); var say = function (t) { var m = document.getElementById('mkUp'); if (m) m.textContent = t; }, bad = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i], ext = (/\.(mp4|webm|mov)$/i.exec(f.name) || [])[1]; say('Adding ' + (i + 1) + ' of ' + files.length + ': ' + f.name + '. Keep this page open.');
      if (!ext) { bad.push(f.name + ' is not a video this page can use.'); continue; } if (f.size > 52428800) { bad.push(f.name + ' is over 50 MB.'); continue; }
      ext = ext.toLowerCase(); var mime = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }[ext], path = sid + '/' + crypto.randomUUID() + '.' + ext, up = false;
      try {
        await store('class-media/' + path, { method: 'POST', headers: { 'Content-Type': mime }, body: f }); up = true;
        /* A card whose note names this file gets the video. Anything else becomes a new card in this folder. */
        var x = MK.posts.filter(function (p) { return p.student_id === sid && !p.media_path && (p.notes || '').split('/').pop().trim() === f.name; })[0];
        if (x) { await patch(x.id, { media_path: path, media_mime: mime }); x.media_path = path; }
        else await galFetch('marketing_posts', { method: 'POST', body: JSON.stringify({ student_id: sid, audience: a, platform: a === 'social' ? 'Instagram' : 'Email', title: f.name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').slice(0, 160), status: 'editing', media_path: path, media_mime: mime }), headers: { Prefer: 'return=minimal' } });
      } catch (e) { bad.push(f.name + ' did not save: ' + e.message); if (up) try { await store('class-media/' + path, { method: 'DELETE' }); } catch (_) {} }
    }
    if (document.activeElement) document.activeElement.blur(); await load(); say(bad.length ? bad.join(' ') : files.length + (files.length === 1 ? ' video added.' : ' videos added.') + ' Only you can see ' + (files.length === 1 ? 'it.' : 'them.'));
  };
  window.stFold = function (k, o) { MK.open[k] = o; };
  window.stClipMove = function (id, a) {
    if (a === 'social' && !confirm('Move this to social media? Check that the face is blurred and no name is seen or heard.')) return;
    patch(id, { audience: a }).then(load).catch(function (e) { alert('Could not move it: ' + e.message); });
  };
  function newPost(status) { return MK.edit === 0 ? form(MK.pre || { status: status }) : '<button type="button" class="' + B1 + '" onclick="stPostNew(\'' + status + '\')">' + (status === 'idea' ? '+ Add an idea' : '+ Add a post') + '</button>'; }
  window.stPostNew = function (st) { MK.pre = { status: st, platform: 'Instagram' }; MK.edit = 0; draw(); var t = document.getElementById('mk_title'); if (t) t.focus(); };
  function shaping() {
    if (MK.err || !MK.posts) return gate('what is coming next');
    var L = MK.posts.filter(function (x) { return x.status !== 'posted' && x.audience !== 'parents'; }), ord = function (x) { var i = STORY.map(function (o) { return o[0]; }).indexOf(x.story); return i < 0 ? 9 : i; }, top = MK.ig && MK.ig.grid[0];
    var row = function (x) { if (MK.edit === x.id) return form(x); var part = STORY.filter(function (o) { return o[0] === x.story; })[0];
      return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><p class="text-xs font-bold" style="color:#9C4A5B">' + (x.plan_on ? 'Goes out ' + day(x.plan_on) : 'Not on the calendar yet') + '</p><div class="flex flex-wrap justify-between gap-2"><b class="text-sm text-slate-100">' + E(x.title) + '</b>' + (part ? '<span class="text-xs font-bold" style="color:#9C4A5B">' + part[1] + '</span>' : '') + '</div>' + (x.caption ? '<p class="text-xs text-slate-300 whitespace-pre-line">' + E(x.caption) + '</p>' : '') + (isClip(x) ? '<p class="text-xs text-slate-400">' + (released(x) ? 'The parent said yes in writing. Face blurred, no name.' : 'Get the parent\'s yes before you post this one.') + '</p>' : '') + '<div class="flex flex-wrap gap-2">' + (x.media_path ? '<button type="button" class="' + B1 + '" onclick="stClipWatch(' + x.id + ')">&#9654; Watch</button>' : '') + '<button type="button" class="' + B2 + '" onclick="stPostEdit(' + x.id + ')">Edit</button></div></div>'; };
    var g = [['idea', 'Ideas'], ['editing', 'Being edited'], ['scheduled', 'Ready to go']].map(function (k) { var a = L.filter(function (x) { return x.status === k[0]; }).sort(function (p, q) { return String(p.plan_on || '9').localeCompare(String(q.plan_on || '9')) || ord(p) - ord(q); }); return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">' + k[1] + ' (' + a.length + ')</h3>' + (a.map(row).join('') || '<p class="text-sm text-slate-400">Nothing here yet.</p>') + '</div>'; }).join('');
    return '<div class="' + BOX + '">' + (top ? '<p class="text-sm text-slate-300"><b class="text-slate-100">Next up: a ' + (/reel/i.test(top.type) ? 'still post' : 'reel') + '.</b> Your last one was a ' + (/reel/i.test(top.type) ? 'reel' : 'still post') + '.</p>' : '') + newPost('idea') + '</div>' + g;
  }
  function posts() {
    if (MK.err || !MK.posts) return gate('your posts');
    var L = MK.posts.filter(function (x) { return x.status === 'posted' && x.audience !== 'parents'; });
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Posts and their numbers</h3><p class="text-xs text-slate-400">Check the numbers 48 hours and 7 days after you post.</p>' + newPost('posted') + (L.length ? L.map(function (x) { return MK.edit === x.id ? form(x) : postCard(x); }).join('') : '<p class="text-sm text-slate-400">No posts logged yet.</p>') + '</div>';
  }
  function sources() {
    var row = function (n, ok, d) { return '<div class="py-2 border-b border-dark-600"><div class="flex flex-wrap items-center justify-between gap-2"><b class="text-sm text-slate-100">' + n + '</b>' + pill(ok, ok === 'Automatic') + '</div><p class="text-xs text-slate-300 mt-1">' + d + '</p></div>'; };
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Where these numbers come from</h3>' +
      row('Website visits', 'Automatic', 'Your own site counts visits: page, city and device. No names.') + row('Email', 'Automatic', 'Emails and replies on your prospect cards, read from your business Gmail. There is no newsletter tool yet.') +
      row('How families heard about you', 'Automatic', 'From the question on your booking form.') + row('Business Instagram', 'Typed in by you', 'Not connected. The phone above is a copy that gets updated by hand.') + row('TikTok', 'Typed in by you', 'Not connected.') + row('Personal Instagram', 'Not used', 'Kept private on purpose.') + '</div>';
  }
  var PN = { 'index.html': 'Main site', 'season2.html': 'Booking page', 'labs.html': 'The AI Lab page', 'class-projects.html': 'Class projects', 'showcase.html': 'Student work' };
  function traffic() {
    if (MK.err || !MK.vis) return gate('your visitors');
    var V = MK.vis, ppl = function (a) { var o = {}; a.forEach(function (x) { o[x.vid] = 1; }); return Object.keys(o).length; }, all = ppl(V), bk = ppl(V.filter(function (x) { return x.page === 'season2.html'; })), b = MK.books.filter(function (x) { return x.status !== 'cancelled'; }), paid = b.filter(function (x) { return x.status === 'paid'; }).length;
    var step = [['People who visited your site', all], ['Opened the booking page', bk], ['Booked (all time)', b.length], ['Paid (all time)', paid]], P = {}; V.forEach(function (x) { (P[x.page] = P[x.page] || []).push(x); });
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Is anyone coming in? Last 30 days</h3><div class="grid grid-cols-2 lg:grid-cols-4 gap-3">' + step.map(function (s) { return '<div class="rounded-xl bg-dark-700 border border-dark-600 p-3"><p class="text-2xl font-extrabold text-slate-100">' + s[1] + '</p><p class="text-xs text-slate-300">' + s[0] + '</p></div>'; }).join('') + '</div>' +
      '<p class="text-xs font-bold text-slate-100 pt-1">Pages they opened</p>' + Object.keys(P).sort(function (a, c) { return ppl(P[c]) - ppl(P[a]); }).slice(0, 6).map(function (k) { return '<div class="flex justify-between gap-3 text-xs text-slate-300 py-1 border-b border-dark-600"><span>' + E(PN[k] || k) + '</span><b class="text-slate-100">' + ppl(P[k]) + ' ' + (ppl(P[k]) === 1 ? 'person' : 'people') + '</b></div>'; }).join('') + '<p class="text-xs text-slate-400">People are counted by device, so one person on a phone and a laptop counts twice.</p></div>';
  }
  /* Phone copy of the studio Instagram (asked by Raeven, Dec 17, 2026). Covers and profile numbers come from ig-feed.json; nothing is connected to Instagram. */
  function igPost(g) { return (MK.posts || []).filter(function (x) { return x.title === g.title; })[0]; }
  function phone() {
    var G = MK.ig; if (!G) return '';
    var n = function (v, t) { return '<span style="text-align:center;font-size:11px;color:#f5f5f5"><b style="display:block;font-size:15px;color:#fff">' + num(v) + '</b>' + t + '</span>'; };
    var cells = G.grid.map(function (g, i) { var x = igPost(g);
      return '<button type="button" onclick="stIgPick(' + i + ')" aria-label="' + E(g.title) + '" aria-pressed="' + (MK.pick === i) + '" style="position:relative;display:block;padding:0;border:0;background:#222;aspect-ratio:3/4;overflow:hidden;cursor:pointer' + (MK.pick === i ? ';outline:3px solid #E8A0B4;outline-offset:-3px' : '') + '"><img src="' + E(g.img) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block">' +
        (x && x.views != null ? '<span style="position:absolute;left:5px;bottom:5px;background:rgba(0,0,0,.7);color:#fff;font-size:11px;font-weight:700;border-radius:6px;padding:1px 6px">' + num(x.views) + ' views</span>' : '') + '</button>'; }).join('');
    var g = G.grid[MK.pick], x = g && igPost(g), side;
    if (!g) side = '<p class="text-sm text-slate-300">Tap a post to see its numbers or add them.</p>';
    else side = '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><b class="text-sm text-slate-100">' + E(g.title) + '</b><p class="text-xs text-slate-400">' + E(g.type) + '</p><p class="text-sm text-slate-300">' +
      (x ? ['views', 'likes', 'comments', 'saves', 'shares'].filter(function (k) { return x[k] != null; }).map(function (k) { return '<b class="text-slate-100">' + num(x[k]) + '</b> ' + k; }).join(' &middot; ') || 'No numbers typed in yet.' : 'No numbers typed in yet.') + '</p><button type="button" class="' + B1 + '" onclick="stIgLog(' + MK.pick + ')">' + (x ? 'Update its numbers' : 'Add its numbers') + '</button></div>';
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Your Instagram right now</h3><p class="text-xs text-slate-400">Your seven newest posts, as of ' + day(G.asOf) + '. This is a copy, not a live connection. Send Claude your new posts and numbers to update it.</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start"><div style="width:100%;max-width:320px;margin:0 auto;background:#000;border:9px solid #1c1c1e;border-radius:42px;overflow:hidden;color:#fff;font-family:-apple-system,system-ui,sans-serif">' +
      '<div style="width:84px;height:22px;border-radius:99px;background:#1c1c1e;margin:8px auto 4px"></div><div style="text-align:center;font-weight:700;font-size:13px;padding:6px 10px;color:#fff">' + E(G.handle) + '</div>' +
      '<div style="display:flex;gap:14px;align-items:center;padding:8px 14px"><img src="assets/ig/av.jpg" alt="The Brown Girls logo" style="width:70px;height:70px;border-radius:50%;flex:none"><div style="flex:1;display:flex;justify-content:space-between">' + n(G.posts, 'posts') + n(G.followers, 'followers') + n(G.following, 'following') + '</div></div>' +
      '<div style="padding:2px 14px 12px;font-size:12px;line-height:1.45;color:#f5f5f5"><b style="color:#fff">The Brown Girls Creative Studio</b><br><span style="color:#a4a8b0">Digital creator</span><br>Home of The AI Lab, K-12 &#129294;<br>Your child builds something real with AI<br>AI + systems for small business</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding-bottom:26px">' + cells + '</div></div>' +
      '<div style="flex:1 1 240px;min-width:0" class="space-y-3">' + side + '<div class="flex flex-wrap gap-2"><a class="' + B2 + '" href="https://www.instagram.com/' + E(G.handle) + '" target="_blank" rel="noopener">Open my Instagram</a><a class="' + B2 + '" href="' + E(G.preview) + '" target="_blank" rel="noopener">Try out an upcoming post</a></div></div></div></div>';
  }
  window.stIgPick = function (i) { MK.pick = MK.pick === i ? null : i; draw(); };
  window.stIgLog = function (i) { var g = MK.ig.grid[i], x = igPost(g); MK.ch = 4; MK.pre = { title: g.title, platform: 'Instagram', status: 'posted' }; MK.edit = x ? x.id : 0; draw(); var v = document.getElementById('mk_views') || document.getElementById('mkPosts'); if (v) { v.scrollIntoView({ block: 'center' }); if (v.focus) v.focus(); } };
  /* Post calendar (asked by Raeven, Dec 19, 2026): the phone and a calendar side by side. Tap a day and the phone shows that post, its caption and hashtags.
     Plans, pictures and videos are private in the database. Nothing here posts to Instagram by itself. */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function released(x) { var s = (MK.studs || []).filter(function (y) { return y.id === x.student_id; })[0]; return !!(s && /^A\b/.test(s.photo_release || '')); }
  function plans() { return (MK.posts || []).filter(function (x) { return x.audience !== 'parents' && x.plan_on; }).sort(function (a, b) { return a.plan_on < b.plan_on ? -1 : a.plan_on > b.plan_on ? 1 : a.id - b.id; }); }
  function kindOf(x) { return x.kind || (x.media_path ? 'video' : 'photo'); }
  var KIND = { photo: 'Photo', video: 'Video', carousel: 'Slides' };
  function thumb(x, css) { var u = x.pics && MK.urls[x.pics[0]], v = !u && x.media_path && MK.urls[x.media_path]; css += ';width:100%;height:100%;object-fit:cover;display:block;pointer-events:none'; return u ? '<img src="' + E(u) + '" alt="" style="' + css + '">' : v ? '<video src="' + E(v) + '#t=1" muted playsinline preload="metadata" tabindex="-1" style="' + css + '"></video>' : ''; }
  function nextUp() { var t = iso(new Date()), L = plans().filter(function (x) { return x.status !== 'posted'; }); return L.filter(function (x) { return x.plan_on >= t; })[0] || L[L.length - 1] || plans().pop() || null; }
  /* My feed (asked by Raeven, Dec 19, 2026): add photos, move posts around and see the grid before posting.
     Order is saved as one private row (marketing_grid). Keys: p12 = a planned post, g:path = a post already on Instagram. */
  function gridAll() {
    var G = (MK.ig && MK.ig.grid) || [], sv = (MK.grid && MK.grid.order) || [], off = (MK.grid && MK.grid.off) || [], up = G.map(function (g) { return g.title; });
    var A = (MK.posts || []).filter(function (p) { return p.audience !== 'parents' && (p.plan_on || sv.indexOf('p' + p.id) >= 0) && up.indexOf(p.title) < 0; });
    A.sort(function (a, b) { var x = a.plan_on || '9999', y = b.plan_on || '9999'; return x < y ? 1 : x > y ? -1 : b.id - a.id; });
    var L = A.map(function (p) { return { k: 'p' + p.id, p: p }; }).concat(G.map(function (g) { return { k: 'g:' + g.img, g: g }; })).filter(function (c) { return off.indexOf(c.k) < 0; });
    if (!sv.length) return L;
    var fresh = L.filter(function (c) { return sv.indexOf(c.k) < 0; }), kept = L.filter(function (c) { return sv.indexOf(c.k) >= 0; }).sort(function (a, b) { return sv.indexOf(a.k) - sv.indexOf(b.k); });
    return fresh.concat(kept);
  }
  function gridSave(order, off) {
    var old = MK.grid, g = { order: order, off: off || (old && old.off) || [] }; MK.grid = g; draw();
    return galFetch('marketing_grid?on_conflict=id', { method: 'POST', body: JSON.stringify({ id: 1, grid: g, updated_at: new Date().toISOString() }), headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } }).catch(function (e) { MK.grid = old; draw(); alert('Could not save the grid: ' + (e.signin ? 'please sign in on the Grants tab.' : e.message)); });
  }
  function feedGrid(x) {
    var mv = !!MK.mv, all = !!MK.plan || mv, L = gridAll().filter(function (c) { return all || !c.p || c.p.status === 'posted'; });
    var b = function (f, w, on) { return '<button type="button" onclick="' + f + '" aria-pressed="' + !!on + '" style="flex:1 1 auto;min-height:40px;padding:8px 10px;font-size:12px;font-weight:700;border-radius:10px;border:0;cursor:pointer;' + (on ? 'background:#E18498;color:#402E2A' : 'background:#2c2c2e;color:#fff') + '">' + w + '</button>'; };
    var hint = mv ? (MK.mvk ? 'Now tap the spot where it should go.' : 'Tap the post you want to move.') : all ? 'Posts with a date are planned. The rest are already up.' : 'This is what is on your Instagram now, last checked ' + (MK.ig && MK.ig.asOf ? short(MK.ig.asOf) : 'by hand') + '.';
    return '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:10px 10px 4px"><label style="flex:1 1 auto;min-height:40px;padding:8px 10px;font-size:12px;font-weight:700;border-radius:10px;background:#FFD7DB;color:#402E2A;text-align:center;cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative">+ Add photos<input type="file" accept="image/*" multiple aria-label="Add photos to the grid" onchange="stGridAdd(this.files)" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>' + b('stGridMode()', mv ? 'Done' : 'Move posts', mv) + b('stGridNow()', all ? 'Hide planned' : 'Show planned', all) + '</div>' +
      '<p id="gridMsg" aria-live="polite" style="font-size:12px;color:#f5f5f5;padding:4px 14px 8px;margin:0">' + hint + '</p>' +
      (mv && MK.mvk ? '<div style="display:flex;gap:6px;padding:0 10px 8px">' + b('stGridOff()', 'Take it off the grid') + b('stGridPut(null)', 'Never mind') + '</div>' : '') +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">' + L.map(function (c) {
        var p = c.p, on = mv ? MK.mvk === c.k : p && x && p.id === x.id, name = p ? p.title : c.g.title, f = mv ? 'stGridPut(\'' + c.k.replace(/[^\w:.\/-]/g, '') + '\')' : p ? 'stPlanPick(' + p.id + ')' : '';
        return '<button type="button"' + (f ? ' onclick="' + f + '"' : ' disabled') + ' aria-pressed="' + !!on + '" aria-label="' + E(name) + (p ? p.plan_on ? ', planned for ' + day(p.plan_on) : ', no date yet' : ', already up') + '" style="position:relative;padding:0;border:0;background:' + (p ? '#FFD7DB' : '#222') + ';aspect-ratio:3/4;overflow:hidden;' + (f ? 'cursor:pointer' : '') + (on ? ';outline:4px solid #E18498;outline-offset:-4px' : '') + '">' + (p ? thumb(p, '') : '<img src="' + E(c.g.img) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none">') +
          (p ? '<span style="position:absolute;left:4px;bottom:4px;background:#402E2A;color:#fff;font-size:10px;font-weight:700;border-radius:6px;padding:1px 6px">' + (p.plan_on ? short(p.plan_on) : 'No date') + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      (MK.grid && ((MK.grid.order || []).length || (MK.grid.off || []).length) ? '<div style="padding:10px;display:flex">' + b('stGridReset()', 'Start over in date order') + '</div>' : '');
  }
  window.stGridMode = function () { MK.mv = !MK.mv; MK.mvk = null; draw(); };
  window.stGridNow = function () { if (MK.mv) MK.mv = MK.plan = false; else MK.plan = !MK.plan; MK.mvk = null; draw(); };
  window.stGridPut = function (k) {
    var a = MK.mvk; if (!k || k === a) { MK.mvk = null; return draw(); } if (!a) { MK.mvk = k; return draw(); }
    var O = gridAll().map(function (c) { return c.k; }), i = O.indexOf(a), n = O.indexOf(k); MK.mvk = null; if (i < 0 || n < 0) return draw(); O.splice(i, 1); O.splice(n, 0, a); gridSave(O);
  };
  window.stGridOff = function () { var a = MK.mvk; MK.mvk = null; gridSave(gridAll().map(function (c) { return c.k; }).filter(function (k) { return k !== a; }), ((MK.grid && MK.grid.off) || []).concat(a)); };
  window.stGridReset = function () { if (confirm('Put everything back in date order? Photos you added without a date move to Extras, and anything you took off comes back.')) { MK.mv = false; MK.mvk = null; gridSave([], []); } };
  /* Any phone photo becomes a JPG no wider than 1080, so it is small and Instagram ready. */
  async function shrink(f) {
    var u = URL.createObjectURL(f), im = new Image();
    try {
      await new Promise(function (ok, no) { im.onload = ok; im.onerror = function () { no(new Error('this browser cannot open that photo.')); }; im.src = u; });
      var w = Math.min(1080, im.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = Math.round(im.naturalHeight * w / im.naturalWidth); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      return await new Promise(function (ok, no) { c.toBlob(function (z) { z ? ok(z) : no(new Error('the photo could not be saved.')); }, 'image/jpeg', 0.9); });
    } finally { URL.revokeObjectURL(u); }
  }
  async function putPic(f) { var z = await shrink(f), path = 'art/' + crypto.randomUUID() + '.jpg'; await store('class-media/' + path, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: z }); return path; }
  window.stGridAdd = async function (files) {
    files = [].slice.call(files); if (!files.length) return; if (document.activeElement) document.activeElement.blur();
    var bad = [], ids = [], had = gridAll().map(function (c) { return c.k; }), say = function (t) { var m = document.getElementById('gridMsg'); if (m) m.textContent = t; };
    for (var i = 0; i < files.length; i++) { var path = null; say('Adding photo ' + (i + 1) + ' of ' + files.length + '...');
      try { path = await putPic(files[i]); var R = await galFetch('marketing_posts', { method: 'POST', body: JSON.stringify({ platform: 'Instagram', kind: 'photo', status: 'scheduled', title: 'New photo, ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), pics: [path] }), headers: { Prefer: 'return=representation' } }); ids.push('p' + R[0].id); }
      catch (e) { bad.push(files[i].name + ': ' + (e.signin ? 'please sign in on the Grants tab.' : e.message)); if (path) store('class-media/' + path, { method: 'DELETE' }).catch(function () {}); } }
    if (ids.length) { await gridSave(ids.concat(had)); await load(); }
    if (bad.length) alert('Could not add ' + bad.join(' '));
  };
  window.stPlanCover = async function (id, files) {
    var f = files[0], x = clip(id); if (!f) return; if (document.activeElement) document.activeElement.blur();
    try { var path = await putPic(f), P = (x.pics || []).slice(); P[0] = path; await patch(id, { pics: P }); await load(); } catch (e) { alert('Could not change the cover: ' + (e.signin ? 'please sign in on the Grants tab.' : e.message)); }
  };
  function planPhone(x) {
    var G = MK.ig || { handle: 'thebrowngirlscreativestudio', grid: [] }, feed = MK.pv === 'feed', tab = function (k, t) { var on = feed === (k === 'feed'); return '<button type="button" aria-pressed="' + on + '" onclick="stPlanView(\'' + k + '\')" style="flex:1;padding:9px 4px;font-size:12px;font-weight:700;color:#fff;background:none;border:0;border-bottom:2px solid ' + (on ? '#E18498' : '#2c2c2e') + ';cursor:pointer">' + t + '</button>'; }, body;
    if (feed) body = feedGrid(x);
    else if (!x) body = '<p style="font-size:13px;color:#f5f5f5;padding:60px 24px;text-align:center">Nothing on this day. Pick a post below the calendar and give it a date.</p>';
    else {
      var k = kindOf(x), P = x.pics || [], med;
      if (k === 'video' && MK.play === x.id && MK.urls[x.media_path]) med = '<video src="' + E(MK.urls[x.media_path]) + '" controls autoplay playsinline style="width:100%;aspect-ratio:9/16;display:block;background:#000"></video>';
      else if (k === 'video') med = '<button type="button" onclick="stPlanPlay(' + x.id + ')" aria-label="Play ' + E(x.title) + '" style="position:relative;display:block;width:100%;aspect-ratio:3/4;padding:0;border:0;background:#222;cursor:pointer">' + thumb(x, '') + '<span aria-hidden="true" style="position:absolute;inset:0;margin:auto;width:58px;height:58px;border-radius:50%;background:rgba(64,46,42,.85);color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center">&#9654;</span></button>';
      else med = '<div ' + (P.length > 1 ? 'tabindex="0" role="group" aria-label="' + P.length + ' slides, swipe sideways" ' : '') + 'style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory">' + (P.length ? P.map(function (p, i) { return '<img src="' + E(MK.urls[p] || '') + '" alt="Slide ' + (i + 1) + '" style="flex:0 0 100%;width:100%;aspect-ratio:4/5;object-fit:cover;scroll-snap-align:start;display:block">'; }).join('') : '<div style="width:100%;aspect-ratio:4/5;background:#FFD7DB;color:#402E2A;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">Picture not added yet</div>') + '</div>' + (P.length > 1 ? '<p style="text-align:center;font-size:11px;color:#a4a8b0;margin:6px 0 0">' + P.length + ' slides. Swipe.</p>' : '');
      var ic = function (d) { return '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
      body = '<div style="display:flex;align-items:center;gap:9px;padding:9px 12px"><img src="assets/ig/av.jpg" alt="" style="width:30px;height:30px;border-radius:50%"><span style="font-size:12px;line-height:1.3;color:#fff"><b>' + E(G.handle) + '</b><br><span style="color:#a4a8b0">' + (x.status === 'posted' ? 'Posted' : x.plan_on ? day(x.plan_on) : 'No date yet') + '</span></span></div>' + med +
        '<div style="display:flex;gap:14px;padding:11px 12px 4px">' + ic('M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4C20.5 15.4 12 20.5 12 20.5z') + ic('M20.500 12a8.500 8.500 0 1 0-3.600 6.900l3.100.900-.800-3A8.400 8.400 0 0 0 20.500 12z') + ic('M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z') + '</div>' +
        '<div style="padding:4px 14px 24px;font-size:13px;line-height:1.5;color:#f5f5f5;white-space:pre-line;overflow-wrap:anywhere"><b style="color:#fff">' + E(G.handle) + '</b> ' + (x.caption ? E(x.caption) : '<span style="color:#a4a8b0">No caption yet.</span>') + (x.hashtags ? '\n\n<span style="color:#a9c4ff">' + E(x.hashtags) + '</span>' : '') + '</div>';
    }
    return '<div style="width:100%;max-width:330px;margin:0 auto;background:#000;border:9px solid #1c1c1e;border-radius:42px;overflow:hidden;color:#fff;font-family:-apple-system,system-ui,sans-serif"><div style="width:84px;height:22px;border-radius:99px;background:#1c1c1e;margin:8px auto 4px"></div><div style="display:flex">' + tab('post', 'This post') + tab('feed', 'My feed') + '</div><div id="planScreen" tabindex="0" role="region" aria-label="Phone preview" style="height:600px;overflow-y:auto">' + body + '</div></div>';
  }
  function short(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function planMonth(x) {
    var t = iso(new Date()), M = MK.mon || (x && x.plan_on ? x.plan_on : t).slice(0, 7), y = +M.slice(0, 4), m = +M.slice(5) - 1, pad = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), by = {}, out = '';
    plans().forEach(function (p) { (by[p.plan_on] = by[p.plan_on] || []).push(p); });
    for (var i = 0; i < pad; i++) out += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var k = M + '-' + ('0' + d).slice(-2), L = by[k] || [], p = L[0], on = x && L.indexOf(x) >= 0, now = k === t, num = '<span style="position:absolute;left:4px;top:4px;min-width:20px;text-align:center;font-size:11px;font-weight:800;border-radius:99px;padding:1px 5px;' + (now ? 'background:#9C4A5B;color:#fff' : p ? 'background:#FFFDF8;color:#402E2A' : 'color:#402E2A') + '">' + d + '</span>';
      out += p ? '<button type="button" onclick="stPlanPick(' + (on && L.length > 1 ? L[(L.indexOf(x) + 1) % L.length].id : p.id) + ')" aria-pressed="' + on + '" aria-label="' + day(k) + ', ' + KIND[kindOf(p)] + ': ' + E(p.title) + (p.status === 'posted' ? ', posted' : '') + '" style="position:relative;padding:0;border:0;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#FFD7DB;cursor:pointer;' + (on ? 'box-shadow:0 0 0 3px #FFFDF8,0 0 0 6px #E18498' : now ? 'box-shadow:0 0 0 3px #9C4A5B' : '') + '">' + thumb(p, p.status === 'posted' ? 'opacity:.45' : '') + num + '<span style="position:absolute;left:0;right:0;bottom:0;background:rgba(64,46,42,.9);color:#fff;font-size:10px;font-weight:700;padding:2px 0;text-align:center">' + (p.status === 'posted' ? 'Posted' : KIND[kindOf(p)]) + (L.length > 1 ? ' +' + (L.length - 1) : '') + '</span></button>'
        : '<span style="position:relative;aspect-ratio:3/4;border-radius:10px;border:1px solid rgba(64,46,42,.14);' + (now ? 'box-shadow:0 0 0 3px #9C4A5B' : '') + '">' + num + '</span>';
    }
    var nav = function (s, l, c) { return '<button type="button" class="' + B2 + '" aria-label="' + l + '" onclick="stPlanMonth(\'' + iso(new Date(y, m + s, 1)).slice(0, 7) + '\')">' + c + '</button>'; };
    return '<div class="flex items-center justify-between gap-2">' + nav(-1, 'Month before', '&larr;') + '<b class="text-slate-100" aria-live="polite">' + new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</b>' + nav(1, 'Next month', '&rarr;') + '</div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px">' +
      ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (w) { return '<span class="text-xs font-bold text-slate-400" style="text-align:center">' + w + '</span>'; }).join('') + out + '</div>';
  }
  function planDo(x) {
    if (!x) return '';
    var k = kindOf(x), b = function (f, t, c) { return '<button type="button" class="' + (c || B2) + '" onclick="' + f + '">' + t + '</button>'; }, P = x.pics || [], get = [];
    if (k === 'video') { if (x.media_path) get.push(b('stPlanGet(' + x.id + ',-1)', 'Get the video', B1)); if (P.length) get.push(b('stPlanGet(' + x.id + ',0)', 'Get the thumbnail')); }
    else if (P.length > 1) get = P.map(function (_, i) { return b('stPlanGet(' + x.id + ',' + i + ')', 'Slide ' + (i + 1)); });
    else if (P.length) get.push(b('stPlanGet(' + x.id + ',0)', 'Get the photo', B1));
    var step = function (n, t, h) { return '<div class="flex items-start gap-3"><span style="flex:none;width:26px;height:26px;border-radius:50%;background:#402E2A;color:#F5EADC;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center">' + n + '</span><div class="space-y-2" style="flex:1;min-width:0"><b class="text-sm text-slate-100">' + t + '</b><div class="flex flex-wrap gap-2">' + h + '</div></div></div>'; };
    return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-3"><div><p class="text-xs font-bold" style="color:#9C4A5B">' + (x.plan_on ? day(x.plan_on) : 'No date yet') + ' &middot; ' + KIND[k] + '</p><b class="text-slate-100">' + E(x.title) + '</b>' + (x.notes ? '<p class="text-xs text-slate-300">' + E(x.notes) + '</p>' : '') + '</div>' +
      (x.status === 'posted' ? '<p>' + pill('Posted' + (x.posted_on ? ' ' + short(x.posted_on) : ''), true) + '</p>' : step(1, k === 'video' ? 'Save the video and thumbnail' : P.length > 1 ? 'Save the slides in order' : 'Save the photo', get.join('') || '<span class="text-xs text-slate-400">Not added yet.</span>') + step(2, 'Copy the caption and hashtags', b('stPlanCopy(' + x.id + ',this)', 'Copy it')) + step(3, 'Put it on Instagram, then tell the board', b('stPlanDone(' + x.id + ')', 'Mark as posted'))) +
      '<div class="flex flex-wrap items-end gap-2"><label class="text-xs font-semibold text-slate-400">Move it to<input type="date" value="' + E(x.plan_on || '') + '" class="' + IN + ' mt-1" onchange="stPlanMove(' + x.id + ',this.value)"></label>' + b('stPostEdit(' + x.id + ')', 'Edit the words') + '<label class="' + B2 + '" style="position:relative;cursor:pointer">' + (k === 'video' ? 'Change the cover' : P.length > 1 ? 'Change slide 1' : P.length ? 'Change the photo' : 'Add the photo') + '<input type="file" accept="image/*" aria-label="Choose a new picture" onchange="stPlanCover(' + x.id + ',this.files)" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>';
  }
  function planner() {
    if (MK.err || !MK.posts || !MK.studs) return gate('your post calendar');
    var t = iso(new Date()), up = nextUp(), x = MK.sel ? clip(MK.sel) : up, rest = (MK.posts || []).filter(function (p) { return p.audience !== 'parents' && !p.plan_on && p.status !== 'posted' && p.status !== 'idea'; });
    if (MK.edit != null) return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Edit this post</h3>' + form(clip(MK.edit) || MK.pre || {}) + '</div>';
    return '<div class="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3" style="background:#FFD7DB;color:#402E2A">' + (up ? '<div><p style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin:0;color:#402E2A">' + (up.plan_on === t ? 'Today\'s post' : up.plan_on < t ? 'Still waiting' : 'Nothing today. Next up ' + day(up.plan_on)) + '</p><b style="font-size:18px;color:#402E2A">' + E(up.title) + '</b></div>' + (x === up ? '' : '<button type="button" class="' + B1 + '" onclick="stPlanPick(' + up.id + ')">Show it</button>') : '<b style="color:#402E2A">Nothing planned yet.</b>') + '</div>' +
      '<div class="' + BOX + '"><div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start"><div style="flex:1 1 300px;max-width:100%">' + planPhone(x) + '</div><div style="flex:1.600 1 380px;min-width:min(100%,300px)" class="space-y-4">' + planMonth(x) + planDo(x) + '</div></div></div>' +
      (rest.length ? '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Extras, not on the calendar (' + rest.length + ')</h3><p class="text-xs text-slate-400">Swap one in any time. Tap it, then pick a date.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px;align-items:start">' + rest.map(function (p) { return '<button type="button" onclick="stPlanPick(' + p.id + ')" aria-pressed="' + (x === p) + '" style="text-align:left;padding:0;border:0;background:none;cursor:pointer"><span style="display:block;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#FFD7DB;' + (x === p ? 'box-shadow:0 0 0 3px #E18498' : '') + '">' + thumb(p, '') + '</span><span class="block text-xs text-slate-300 mt-1">' + E(p.title) + '</span></button>'; }).join('') + '</div></div>' : '');
  }
  window.stPlanPick = function (id) { var x = clip(id), top = document.getElementById('planScreen'); MK.sel = id; MK.play = null; MK.pv = 'post'; MK.mon = x.plan_on ? x.plan_on.slice(0, 7) : MK.mon; draw(); var s = document.getElementById('planScreen'); if (s && top && s.getBoundingClientRect().top < 0 || s && s.getBoundingClientRect().top > innerHeight - 160) s.parentNode.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  window.stPlanView = function (v) { MK.pv = v; draw(); };
  window.stPlanMonth = function (m) { MK.mon = m; draw(); };
  window.stPlanPlay = async function (id) { try { await links(); } catch (e) { alert('Could not open it: ' + e.message); return; } MK.play = id; draw(); };
  window.stPlanMove = function (id, d) { if (document.activeElement) document.activeElement.blur(); MK.sel = id; MK.mon = d ? d.slice(0, 7) : MK.mon; patch(id, { plan_on: d || null }).then(load).catch(function (e) { alert('Could not move it: ' + e.message); }); };
  window.stPlanDone = function (id) { var x = clip(id); if (!confirm('Mark "' + x.title + '" as posted today?')) return; MK.sel = null; MK.mon = null; patch(id, { status: 'posted', posted_on: iso(new Date()), post_time: new Date().toTimeString().slice(0, 5) }).then(load).catch(function (e) { alert('Could not save: ' + e.message); }); };
  window.stPlanCopy = function (id, btn) {
    var x = clip(id), t = [x.caption, x.hashtags].filter(Boolean).join('\n\n'), ok = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy it'; }, 2500); };
    var old = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var y = document.execCommand('copy'); a.remove(); if (y) ok(); else alert('Could not copy. Press and hold the caption on the phone to copy it.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, old); else old();
  };
  window.stPlanGet = async function (id, i) { var x = clip(id), p = i < 0 ? x.media_path : x.pics[i]; try { await links(); location.href = MK.urls[p] + '&download=' + encodeURIComponent((x.plan_on ? short(x.plan_on) + ' ' : '') + x.title.replace(/[^\w ()-]/g, '') + (i < 0 ? '' : kindOf(x) === 'video' ? ' thumbnail' : x.pics.length > 1 ? ' slide ' + (i + 1) : '') + p.slice(p.lastIndexOf('.'))); } catch (e) { alert('Could not download it: ' + e.message); } };
  /* Five chapters, one on screen at a time (asked by Raeven, Dec 19, 2026): the page tells the story of our content from class to new families. */
  var CHAP = [['Post calendar', 'Tap a day. The phone shows that post and everything you need to put it up.'], ['In the classroom', 'Where every story starts. Watch what you filmed and pick what matters.'], ['Getting it ready', 'Shape it. Captions, the order, and what posts next.'], ['Out in the world', 'What people see when they find us.'], ['Who it reached', 'Who came, where they came from, and what it brought in.']];
  window.stChap = function (n) { MK.ch = n; MK.edit = null; MK.pre = null; draw(); var h = document.getElementById('mkChap'); if (h) h.focus({ preventScroll: true }); };
  function draw() {
    var el = document.getElementById('mkPage'); if (!el) return; var n = MK.ch, c = CHAP[n - 1];
    el.innerHTML = '<div class="' + BOX + '"><div class="text-xs uppercase tracking-widest text-amber-400 font-bold">Marketing Channels</div><h2 class="text-lg font-bold text-slate-100">Our story, from the classroom to the world</h2><nav aria-label="Chapters" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">' +
      CHAP.map(function (x, i) { var on = n === i + 1; return '<button type="button" onclick="stChap(' + (i + 1) + ')"' + (on ? ' aria-current="step"' : '') + ' class="rounded-xl border border-dark-600 p-3" style="text-align:left;' + (on ? 'background:#FFD7DB;border:2px solid #402E2A' : '') + '"><span class="block text-xs text-slate-400">Chapter ' + (i + 1) + '</span><b class="text-sm text-slate-100">' + x[0] + '</b></button>'; }).join('') + '</nav></div>' +
      '<div id="mkChap" tabindex="-1" style="outline:none"><h2 class="text-lg font-bold text-slate-100">' + c[0] + '</h2><p class="text-sm text-slate-300">' + c[1] + '</p></div>' +
      (n === 1 ? planner() : n === 2 ? classMedia() : n === 3 ? shaping() : n === 4 ? phone() + '<div id="mkPosts" tabindex="-1">' + posts() + '</div>' : (MK.err ? '' : window.pbWorks ? pbWorks(MK.posts) : '') + traffic() + scoreboard() + leadList() + sources()) +
      (n < 5 ? '<button type="button" class="' + B2 + '" onclick="stChap(' + (n + 1) + ')">Next: ' + CHAP[n][0] + ' &rarr;</button>' : '');
  }
  window.stMarketing = function () { draw(); load(); if (!MK.ig) fetch('ig-feed.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { MK.ig = j; if (!busy() && MK.edit == null) draw(); }).catch(function () {}); };
  async function load() {
    try {
      MK.posts = await galFetch('marketing_posts?select=*&order=posted_on.desc.nullsfirst,id.desc') || []; MK.err = ''; var gr = await galFetch('marketing_grid?select=grid&id=eq.1').catch(function () { return null; }); if (gr) MK.grid = gr[0] ? gr[0].grid : null;
      MK.studs = await galFetch('student_profiles?select=id,student_name,photo_release&is_demo=is.false&order=student_name') || [];
      MK.books = await galFetch('class_bookings?select=status,heard_from&archived_at=is.null') || [];
      var v = await galFetch('site_visits?select=ref,page,vid&t=gte.' + (Date.now() - 30 * 864e5) + '&limit=5000') || [], o = {};
      v.forEach(function (x) { var r = String(x.ref || '').toLowerCase(), c = /instagram/.test(r) ? 'Instagram' : /tiktok/.test(r) ? 'TikTok' : /google|bing|yahoo|duckduckgo/.test(r) ? 'Website or Google' : /mail|outlook/.test(r) ? 'Email' : ''; if (c) o[c] = (o[c] || 0) + 1; }); MK.visits = o; MK.vis = v; await links().catch(function () {}); MK.shows = await galFetch('student_shows?select=id,student_id,path,secs,promo_ok,created_at&status=eq.saved&order=created_at.desc&limit=20').catch(function () { return []; }) || [];
    } catch (e) { MK.err = e && e.signin ? 'signin' : (e.message || 'try again'); }
    if (!busy() && MK.edit == null) draw();
  }
  window.stPostEdit = function (id) { MK.pre = null; MK.edit = id; draw(); if (id != null) { var t = document.getElementById('mk_title'); if (t) t.focus(); } };
  window.stPostSave = function (ev) {
    ev.preventDefault(); var b = { updated_at: new Date().toISOString() };
    F.forEach(function (f) { var v = document.getElementById('mk_' + f[0]).value.trim(); b[f[0]] = v === '' ? null : NUMS.indexOf(f[0]) >= 0 ? Math.round(+v) : v; });
    if (b.url && !/^https:\/\//i.test(b.url)) { document.getElementById('mkMsg').textContent = 'The link should start with https://'; return false; }
    var id = MK.edit;
    galFetch('marketing_posts' + (id ? '?id=eq.' + id : ''), { method: id ? 'PATCH' : 'POST', body: JSON.stringify(b), headers: { Prefer: 'return=minimal' } }).then(function () { MK.edit = null; if (document.activeElement) document.activeElement.blur(); load(); }).catch(function (e) { document.getElementById('mkMsg').textContent = 'Could not save: ' + (e.signin ? 'please sign in on the Grants tab.' : e.message); });
    return false;
  };
  window.stPostDel = function (id) { var x = clip(id), v = x && x.media_path; if (!confirm(v ? 'Delete this clip and its video from the pipeline? The file on your Desktop and anything already posted stay.' : 'Delete this post from your list? It stays on Instagram.')) return; (v ? store('class-media/' + v, { method: 'DELETE' }) : Promise.resolve()).then(function () { return galFetch('marketing_posts?id=eq.' + id, { method: 'DELETE' }); }).then(load).catch(function (e) { alert('Could not delete: ' + e.message); }); };

  /* If one of these tabs is already open when this file loads, draw it now. */
  [['mainView-agenda', stMeetings], ['mainView-events', stDeals], ['mainView-clipping', stMarketing], ['mainView-advisor', stCoach]].forEach(function (x) { var e = document.getElementById(x[0]); if (e && !e.classList.contains('hidden')) x[1](); });
})();
