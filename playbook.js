/* Activity playbook and "What is working" (asked by Raeven, Dec 20, 2026).
   Classes & Events: ideas to teach AI, plus a private log of what was done where and how it went (activity_log, owner only).
   Marketing Channels: which posts and posting times are working, from the numbers saved on each post. Public file: no student names. */
(function () {
  var E = function (t) { return exEsc(t == null ? '' : String(t)); };
  var IN = 'w-full rounded-xl bg-dark-700 border border-dark-600 p-2.5 text-sm text-slate-200';
  var B1 = 'px-4 py-2.5 rounded-xl bg-amber-500 text-dark-900 font-bold text-xs', B2 = 'px-3 py-2 rounded-xl bg-dark-700 border border-dark-600 text-slate-200 font-semibold text-xs';
  var BOX = 'bg-dark-800 border border-dark-600 p-5 rounded-2xl space-y-3';
  var PB = { rows: null, err: '', edit: null, pre: null };
  function day(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function avg(a) { a = a.filter(function (x) { return x != null; }).map(Number); return a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length * 10) / 10 : null; }

  /* name, what it teaches, how it goes, minutes, best for, ai: 'No AI needed' works where schools block AI */
  var IDEAS = [
    ['Dream Build', 'A clear idea gets a better result', 'Each student builds anything they can imagine: a world, a game, a story. They answer six questions, test it, and fix it twice.', '45 to 60', 'Saturday, small groups', 'Live AI'],
    ['Build a Town', 'AI combines what people give it', 'Every student designs one building and describes it. You add each one to the same town on the big screen until the whole room is in it.', '30 to 45', 'Events, Girl Scouts', 'Live AI'],
    ['Prompt Relay', 'Details change the result', 'Teams line up. Each person adds one detail to the prompt. Build after every turn so they watch it change.', '20', 'Events, big groups', 'Live AI'],
    ['Mystery Prompt', 'What a prompt controls', 'Show something AI made. Students write the prompt they think made it. Closest guess wins.', '15', 'Any group', 'No AI needed'],
    ['Robot Mrs. Brown', 'AI only knows what you tell it', 'You are the robot. Students give you steps to make a sandwich or draw a house, and you do exactly what they say.', '10 to 15', 'Opener, grades 3 to 8', 'No AI needed'],
    ['Finish My Sentence', 'AI predicts the next word', 'Read half a sentence. Everyone writes the next word. Count the answers to show how a guess becomes likely.', '10', 'Opener, any age', 'No AI needed'],
    ['Catch the Fib', 'AI can be wrong, so check it', 'Show three answers from AI. One is made up. Teams find it and prove it.', '15', 'Any group', 'No AI needed'],
    ['AI or Not Showdown', 'What is AI and what is not', 'Call out a speaker, a fan, a calculator, a music app. Students move to a side of the room and defend it.', '10', 'Opener, big groups', 'No AI needed'],
    ['Train the Robot', 'AI learns from examples', 'Give a team only red apples to sort as "apple", then hand them a green one. Talk about what happens when examples are missing.', '15 to 20', 'Grades 3 to 8', 'No AI needed'],
    ['Fix the Broken Game', 'Spot it, say it, fix it', 'Open a small game with three mistakes. Students find each one and say exactly what to tell AI to fix it.', '25', 'Grades 5 to 12', 'Live AI'],
    ['Pitch It', 'You are the boss of the idea', 'Teams invent a business, use AI for one part, then pitch. They must say what AI did and what they decided.', '30 to 45', 'Grades 6 to 12, career days', 'Live AI'],
    ['Teach My Grown-Up', 'You know it when you can teach it', 'The student explains AI in their own words, then coaches their grown-up through one real prompt.', '20', 'Family events', 'Live AI']
  ];
  var KINDS = ['Event', 'Saturday class', 'School', 'Online', 'Adult workshop'];
  function tried(n) { return (PB.rows || []).filter(function (r) { return r.activity === n && r.status === 'done'; }); }
  function stars(v) { return v == null ? '' : '<b class="text-slate-100">' + v + '</b> of 5'; }

  function form(x) {
    var f = function (k, t, el, wide) { return '<label class="text-xs font-semibold text-slate-400' + (wide ? ' col-span-2' : '') + '">' + t + el + '</label>'; };
    var inp = function (k, type, more) { return '<input id="pb_' + k + '" type="' + type + '" ' + (more || '') + ' value="' + E(x[k]) + '" class="' + IN + ' mt-1">'; };
    var sel = function (k, a) { return '<select id="pb_' + k + '" class="' + IN + ' mt-1">' + a.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(x[k] == null ? '' : x[k]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var five = [['', 'Not scored'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']];
    return '<form onsubmit="return pbSave(event)" class="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-dark-600 bg-dark-700 p-4">' +
      f('activity', 'Activity', '<input id="pb_activity" list="pbIdeas" required maxlength="120" value="' + E(x.activity) + '" class="' + IN + ' mt-1"><datalist id="pbIdeas">' + IDEAS.map(function (i) { return '<option value="' + E(i[0]) + '">'; }).join('') + '</datalist>', 1) +
      f('place', 'Event or group', inp('place', 'text', 'required maxlength="120"'), 1) +
      f('done_on', 'Date', inp('done_on', 'date', 'required')) + f('kind', 'Type', sel('kind', KINDS.map(function (k) { return [k, k]; }))) +
      f('who', 'Ages or grades', inp('who', 'text', 'maxlength="60"')) + f('status', 'Status', sel('status', [['planned', 'Planned'], ['done', 'Done']])) +
      f('headcount', 'How many people', inp('headcount', 'number', 'min="0"')) + f('fun', 'How fun was it?', sel('fun', five)) + f('got_it', 'Could they explain it?', sel('got_it', five)) + f('signups', 'Sign-ups after', inp('signups', 'number', 'min="0"')) +
      f('worked', 'What worked', '<textarea id="pb_worked" rows="3" class="' + IN + ' mt-1">' + E(x.worked) + '</textarea>', 1) + f('change_next', 'What to change next time', '<textarea id="pb_change_next" rows="3" class="' + IN + ' mt-1">' + E(x.change_next) + '</textarea>', 1) +
      '<div class="col-span-2 sm:col-span-4 flex flex-wrap gap-2 items-center"><button class="' + B1 + '">Save</button><button type="button" class="' + B2 + '" onclick="pbEdit(null)">Cancel</button><span id="pbMsg" role="alert" class="text-xs text-rose-400"></span></div></form>';
  }
  function row(r) {
    if (PB.edit === r.id) return form(r);
    var n = [r.headcount != null ? '<b class="text-slate-100">' + r.headcount + '</b> ' + (r.headcount === 1 ? 'person' : 'people') : '', r.fun != null ? 'Fun ' + stars(+r.fun) : '', r.got_it != null ? 'Could explain it ' + stars(+r.got_it) : '', r.signups != null ? '<b class="text-slate-100">' + r.signups + '</b> sign-ups' : ''].filter(Boolean).join(' &middot; ');
    return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-1"><div class="flex flex-wrap justify-between gap-2"><div><b class="text-sm text-slate-100">' + E(r.activity) + '</b><p class="text-xs text-slate-400">' + E(r.place) + ' &middot; ' + E(day(r.done_on)) + (r.who ? ' &middot; ' + E(r.who) : '') + '</p></div><button type="button" class="' + B2 + '" onclick="pbEdit(' + r.id + ')">' + (r.status === 'planned' ? 'Add how it went' : 'Edit') + '</button></div>' +
      (n ? '<p class="text-xs text-slate-300">' + n + '</p>' : '') + (r.worked ? '<p class="text-xs text-slate-300"><b class="text-slate-100">What worked:</b> ' + E(r.worked) + '</p>' : '') + (r.change_next ? '<p class="text-xs text-slate-300"><b class="text-slate-100">Next time:</b> ' + E(r.change_next) + '</p>' : '') + '</div>';
  }
  function idea(i, k) {
    var T = tried(i[0]), fun = avg(T.map(function (r) { return r.fun; }));
    return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4 space-y-2"><div class="flex flex-wrap justify-between gap-2"><b class="text-sm text-slate-100">' + i[0] + '</b><span class="text-xs font-bold" style="color:#9C4A5B">' + i[5] + '</span></div><p class="text-xs text-slate-300"><b class="text-slate-100">Teaches:</b> ' + i[1] + '</p><p class="text-xs text-slate-300">' + i[2] + '</p><p class="text-xs text-slate-400">' + i[3] + ' min &middot; ' + i[4] + '</p>' +
      '<div class="flex flex-wrap items-center gap-2"><button type="button" class="' + B2 + '" onclick="pbUse(' + k + ')">Plan it for an event</button><span class="text-xs text-slate-400">' + (T.length ? 'Done ' + T.length + (T.length === 1 ? ' time' : ' times') + (fun != null ? ', fun ' + fun + ' of 5' : '') : 'Not tried yet') + '</span></div></div>';
  }
  window.pbRender = function () {
    var el = document.getElementById('pbBox'); if (!el) return;
    if (PB.err) { el.innerHTML = '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">Activities</h3><p class="text-sm text-slate-300">' + (PB.err === 'signin' ? 'Open the <a href="#view=grants" onclick="switchMainView(\'grants\')" class="underline font-bold">Grants tab</a> and sign in once. Your activity log loads here after that.' : 'Could not load your activity log: ' + E(PB.err)) + '</p></div>'; return; }
    if (!PB.rows) { el.innerHTML = '<div class="' + BOX + '"><p class="text-sm text-slate-400">Loading your activities...</p></div>'; return; }
    var plan = PB.rows.filter(function (r) { return r.status === 'planned'; }).sort(function (a, b) { return a.done_on < b.done_on ? -1 : 1; }), done = PB.rows.filter(function (r) { return r.status === 'done'; }).sort(function (a, b) { return a.done_on > b.done_on ? -1 : 1; });
    el.innerHTML = '<div class="' + BOX + '"><div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="font-bold text-slate-100">What we did, and how it went</h3><p class="text-xs text-slate-400">One line for every activity at every class and event.</p></div><button type="button" class="' + B1 + '" onclick="pbEdit(0)">+ Log an activity</button></div>' +
      (PB.edit === 0 ? form(PB.pre || { done_on: today(), status: 'done', kind: 'Event' }) : '') +
      (plan.length ? '<h4 class="text-xs font-bold text-slate-100">Planned (' + plan.length + ')</h4>' + plan.map(row).join('') : '') +
      '<h4 class="text-xs font-bold text-slate-100">Done (' + done.length + ')</h4>' + (done.length ? done.map(row).join('') : '<p class="text-sm text-slate-400">Nothing logged yet.</p>') + '</div>' +
      '<details class="' + BOX + '"' + (PB.open ? ' open' : '') + ' ontoggle="pbOpen(this.open)"><summary class="cursor-pointer font-bold text-slate-100">Activity ideas (' + IDEAS.length + ')</summary><div class="grid sm:grid-cols-2 gap-3 mt-3">' + IDEAS.map(idea).join('') + '</div></details>';
  };
  window.pbOpen = function (o) { PB.open = o; };
  window.pbLoad = async function () {
    if (PB.edit != null) return; window.pbRender();
    try { PB.rows = await galFetch('activity_log?select=*&order=done_on.desc,id.desc') || []; PB.err = ''; } catch (e) { PB.err = e && e.signin ? 'signin' : (e.message || 'try again'); }
    if (PB.edit == null) window.pbRender();
  };
  window.pbEdit = function (id) { PB.pre = null; PB.edit = id; window.pbRender(); if (id != null) { var t = document.getElementById(id ? 'pb_worked' : 'pb_activity'); if (t) t.focus(); } };
  window.pbUse = function (k) { PB.pre = { activity: IDEAS[k][0], done_on: '', status: 'planned', kind: 'Event' }; PB.edit = 0; window.pbRender(); var t = document.getElementById('pb_place'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } };
  window.pbSave = function (ev) {
    ev.preventDefault(); var b = {}, id = PB.edit;
    ['activity', 'place', 'done_on', 'kind', 'who', 'status', 'headcount', 'fun', 'got_it', 'signups', 'worked', 'change_next'].forEach(function (k) { var v = document.getElementById('pb_' + k).value.trim(); b[k] = v === '' ? null : /headcount|fun|got_it|signups/.test(k) ? +v : v; });
    galFetch('activity_log' + (id ? '?id=eq.' + id : ''), { method: id ? 'PATCH' : 'POST', body: b, headers: { Prefer: 'return=minimal' } }).then(function () { PB.edit = null; PB.pre = null; return window.pbLoad(); }).catch(function (e) { var m = document.getElementById('pbMsg'); if (m) m.textContent = e.signin ? 'Please sign in on the Grants tab first.' : 'Could not save: ' + e.message; });
    return false;
  };

  /* ---------- What is working ---------- */
  var SLOTS = [['Early morning', 5, 9], ['Mid-morning', 9, 12], ['Afternoon', 12, 17], ['Evening', 17, 21], ['Late night', 21, 29]];
  var MIN = 3; /* posts needed before a time or a comparison means anything */
  function when(x) { return x.posted_on ? new Date(x.posted_on + 'T' + (x.post_time || '12:00')) : null; }
  function slot(x) { if (!x.post_time || !x.posted_on) return null; var h = +x.post_time.slice(0, 2); if (h < 5) h += 24; return SLOTS.filter(function (s) { return h >= s[1] && h < s[2]; })[0][0]; }
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function group(x) { return (x.account || 'Studio') + ' ' + x.platform + (x.is_trial ? ' trial reels' : ''); }
  function acts(x) { return x.views ? Math.round(((x.saves || 0) + (x.shares || 0)) / x.views * 1000) / 10 : null; }
  function verdict(x, all) {
    var w = when(x), age = (Date.now() - w) / 36e5;
    if (age < 72) return ['Too early to judge', 'Check it again ' + new Date(+w + 72 * 36e5).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + '.'];
    if (x.views == null) return ['Needs its numbers', 'Send Claude a screenshot of its Insights.'];
    var o = all.filter(function (y) { return y.id !== x.id && y.views != null && group(y) === group(x) && (Date.now() - when(y)) / 36e5 >= 72; });
    if (o.length < MIN) return ['Not enough to compare', 'Needs ' + (MIN - o.length) + ' more ' + group(x) + (x.is_trial ? '' : ' posts') + ' with numbers.'];
    var m = med(o.map(function (y) { return y.views; })), r = m ? x.views / m : 1;
    return r >= 1.5 ? ['Working', 'Got ' + Math.round(r * 10) / 10 + ' times your usual views. Make another like it.'] : r <= 0.6 ? ['Not working', 'Below your usual views. Change the first 3 seconds and try again.'] : ['About your usual', 'Close to your usual views.'];
  }
  window.pbWorks = function (posts) {
    if (!posts) return '';
    var P = posts.filter(function (x) { return x.status === 'posted' && x.posted_on && x.audience !== 'parents'; }).sort(function (a, b) { return when(b) - when(a); }), B = {};
    P.forEach(function (x) { var s = slot(x); if (!s || x.views == null || x.is_trial || (Date.now() - when(x)) / 36e5 < 72) return; var k = new Date(x.posted_on + 'T12:00').toLocaleDateString('en-US', { weekday: 'long' }) + ', ' + s.toLowerCase(), g = group(x) + '|' + k; (B[g] = B[g] || []).push(x.views); });
    var T = Object.keys(B).map(function (g) { var p = g.split('|'); return { g: p[0], k: p[1], n: B[g].length, m: Math.round(med(B[g])) }; }).sort(function (a, b) { return (b.n >= MIN) - (a.n >= MIN) || b.m - a.m; });
    var col = { 'Working': '#2F6B4F', 'Not working': '#9C4A5B' };
    return '<div class="' + BOX + '"><h3 class="font-bold text-slate-100">What is working</h3><p class="text-xs text-slate-400">Every post gets 72 hours before it is judged. Trial reels are only compared with other trial reels, and your personal page stays separate from the studio.</p>' +
      (P.length ? P.slice(0, 12).map(function (x) { var v = verdict(x, P), a = acts(x); return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-3 flex flex-wrap items-start justify-between gap-2"><div style="flex:1 1 220px"><b class="text-sm text-slate-100">' + E(x.title) + '</b><p class="text-xs text-slate-400">' + E(group(x)) + ' &middot; ' + when(x).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + (x.post_time ? ', ' + when(x).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '') + '</p>' + (x.views != null ? '<p class="text-xs text-slate-300"><b class="text-slate-100">' + x.views.toLocaleString() + '</b> views' + (x.watch_secs != null ? ' &middot; watched <b class="text-slate-100">' + x.watch_secs + '</b> sec on average' : '') + (a != null ? ' &middot; <b class="text-slate-100">' + a + '%</b> saved or shared' : '') + (x.follows != null ? ' &middot; <b class="text-slate-100">' + x.follows + '</b> new followers' : '') + '</p>' : '') + '</div><div style="flex:0 1 210px"><b class="text-sm" style="color:' + (col[v[0]] || '#402E2A') + '">' + v[0] + '</b><p class="text-xs text-slate-300">' + v[1] + '</p></div></div>'; }).join('') : '<p class="text-sm text-slate-300">No posts are marked as posted yet, so there is nothing to compare. Tap Mark as posted on the calendar when a post goes up, and the day and time save by themselves.</p>') +
      '<h4 class="text-xs font-bold text-slate-100 pt-1">Your best times to post</h4>' +
      (T.length ? T.slice(0, 8).map(function (t) { return '<div class="flex flex-wrap justify-between gap-2 text-xs text-slate-300 py-1 border-b border-dark-600"><span>' + E(t.k) + ' <span class="text-slate-400">' + E(t.g) + '</span></span><span>' + (t.n >= MIN ? '<b class="text-slate-100">' + t.m.toLocaleString() + '</b> usual views' : t.n + ' of ' + MIN + ' posts needed') + '</span></div>'; }).join('') : '<p class="text-sm text-slate-300">This fills in from your own posts. A time needs ' + MIN + ' posts before it counts.</p>') + '</div>';
  };
})();
