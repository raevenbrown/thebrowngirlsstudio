/* AI Lab tab (Raeven, Dec 17, 2026): one tab in the menu with smaller tabs inside: School simulation, Parents, Saturday classes.
   This file draws the Parents guide and groups class codes by school. Plan details checked Dec 17, 2026 on claude.com/pricing. */
(function () {
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var BOX = 'bg-dark-800 border border-dark-600 p-5 sm:p-6 rounded-2xl', BTN = 'px-4 py-2.5 rounded-xl text-sm font-bold ';

  /* ---------- sessions grouped by school ---------- */
  var NAMES = { 'inspiher-2026': 'InspiHER 2026' };
  window.labEventName = function (s) { return NAMES[s] || String(s || 'No group').split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); };
  window.labSlug = function (n) {
    var s = String(n || '').trim().toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!s) return '';
    if (!/-20\d\d$/.test(s)) s = s.slice(0, 35).replace(/-+$/, '') + '-' + new Date().getFullYear();
    return s.slice(0, 40);
  };
  window.labSame = function (slug) { var n = document.getElementById('galNewEvent'); if (!n) return; n.value = labEventName(slug); n.dataset.slug = slug; n.scrollIntoView({ block: 'center' }); n.focus(); };
  window.labShow = function (v) { var s = document.getElementById('galClass'); s.value = v; GAL.picked = true; galRender(); document.getElementById('galBox').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  var OPEN = {};
  window.labFold = function (el) { OPEN[el.dataset.ev] = el.open; };
  window.labGroups = function (codes, rows, card) {
    var G = {}, order = [];
    codes.forEach(function (c) { var k = c.showcase_event || ''; if (!G[k]) { G[k] = []; order.push(k); } G[k].push(c); });
    order.sort(function (a, b) { var f = function (k) { return G[k].some(function (c) { return c.active; }) ? 1 : 0; }; return f(b) - f(a); });
    return order.map(function (k) {
      var list = G[k].slice().sort(function (a, b) { return a.code.localeCompare(b.code, undefined, { numeric: true }); }), live = list.filter(function (c) { return c.active; }).length,
        n = rows.filter(function (r) { return list.some(function (c) { return c.code === r.class_code; }); }).length, op = k in OPEN ? OPEN[k] : live > 0;
      return '<details data-ev="' + E(k) + '" ontoggle="labFold(this)" class="rounded-2xl border border-dark-600 bg-dark-800 p-4"' + (op ? ' open' : '') + '><summary class="cursor-pointer"><b class="text-base text-slate-100">' + E(labEventName(k)) + '</b> <span class="inline-block text-xs font-bold rounded-full px-2.5 py-1 ml-1" style="' + (live ? 'background:#2F6B4F;color:#FFFDF8' : 'background:#402E2A;color:#F5EADC') + '">' + (live ? live + ' open' : 'Closed') + '</span><span class="block text-sm text-slate-300 mt-1">' + list.length + ' class' + (list.length === 1 ? '' : 'es') + ', ' + n + ' saved site' + (n === 1 ? '' : 's') + '</span></summary>' +
        '<div class="flex flex-wrap gap-2 mt-3"><button type="button" data-v="ev:' + E(k) + '" onclick="labShow(this.dataset.v)" class="' + BTN + 'bg-amber-500 text-dark-900">See their sites</button><button type="button" data-v="' + E(k) + '" onclick="labSame(this.dataset.v)" class="' + BTN + 'border border-dark-600 text-slate-100">Add a class</button></div><div class="flex flex-wrap gap-2 mt-3">' + list.map(card).join('') + '</div></details>';
    }).join('');
  };

  /* ---------- Parents guide ---------- */
  var HOME = 'Build me a daily dashboard I can use on my phone. Make it an artifact.\n\nMy day:\n- Kids (first names or nicknames only): [type here]\n- Morning drop-off and afternoon pickup times: [type here]\n- My work hours: [type here]\n- Appointments this week: [type here]\n- Dinner ideas we like: [type here]\n- Chores and who does them: [type here]\n\nShow me:\n1. Today, in time order\n2. This week at a glance\n3. A to-do list I can check off\n4. Meals and a grocery list\n5. Chores\n\nMake it calm and easy to read, with big text. Use cream, blush pink and brown.\nAsk me up to three questions first, then build it. If I left something blank, leave it blank. Do not make it up.';
  var BIZ = 'Build me a business dashboard I can use on my phone. Make it an artifact.\n\nMy business:\n- What I sell: [type here]\n- My prices: [type here]\n- Clients or leads (first names only): [type here]\n- Who still owes me, and how much: [type here]\n- What I want to post this week: [type here]\n\nShow me:\n1. Who to follow up with today\n2. Leads, from new to paid\n3. Money in, and money still owed\n4. This week\'s posts\n5. My top three tasks\n\nMake it clean and easy to read, with big text. Use cream, blush pink and brown.\nAsk me up to three questions first, then build it. If I left something blank, leave it blank. Do not make it up.';
  var P = { home: HOME, biz: BIZ,
    fix: 'Keep everything the same. Only change this: [type here]',
    add: 'Add a section for [type here]. Put it under Today.',
    sun: 'It is a new week. Keep my dashboard the same and update it with this: [type or say what changed]. Then tell me the three things I should not forget.',
    check: 'Check the dashboard against what I told you. List anything you guessed, changed or left out.' };
  window.labCopy = function (k, b) {
    var done = function (ok) { var t = b.textContent; b.textContent = ok ? 'Copied' : 'Press and hold the text to copy'; setTimeout(function () { b.textContent = t; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(P[k]).then(function () { done(true); }, function () { done(false); }); else done(false);
  };
  window.labBig = function (on) { var e = document.getElementById('labParents'); e.classList.toggle('lab-big', on); document.body.style.overflow = on ? 'hidden' : ''; e.scrollTop = 0; };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var x = document.getElementById('labParents'); if (x && x.classList.contains('lab-big')) labBig(false); } });
  addEventListener('hashchange', function () { var x = document.getElementById('labParents'); if (x && x.classList.contains('lab-big')) labBig(false); });
  function step(n, h, body, open) { return '<details class="' + BOX + '"' + (open ? ' open' : '') + '><summary class="cursor-pointer text-lg font-bold text-slate-100">' + n + '. ' + h + '</summary><div class="mt-3 space-y-3 text-slate-200 lab-txt">' + body + '</div></details>'; }
  function ol(a) { return '<ol class="list-decimal pl-5 space-y-2">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function pr(k, h) { return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4"><div class="flex flex-wrap items-center justify-between gap-2"><b class="text-slate-100">' + h + '</b><button type="button" onclick="labCopy(\'' + k + '\',this)" class="' + BTN + 'bg-amber-500 text-dark-900">Copy</button></div><p class="mt-2 text-slate-200" style="white-space:pre-wrap;overflow-wrap:anywhere">' + E(P[k]) + '</p></div>'; }
  function cell(h, p, l) { return '<div class="rounded-xl border border-dark-600 bg-dark-700 p-4"><b class="text-slate-100 text-base">' + h + '</b>' + (p ? '<p class="font-bold" style="color:#9C4A5B">' + p + '</p>' : '') + '<p class="mt-1">' + l + '</p></div>'; }
  window.labParents = function () {
    var el = document.getElementById('labParents'); if (!el || el.dataset.on) return; el.dataset.on = 1;
    el.innerHTML = '<div class="' + BOX + '"><div class="flex flex-wrap items-start justify-between gap-3"><div><h2 class="text-xl font-bold text-slate-100">Build a dashboard you use every day</h2><p class="lab-txt text-slate-300 mt-1">Your teaching guide for the parent session. Open one step at a time.</p></div><div class="flex gap-2"><button type="button" onclick="labBig(true)" class="lab-on ' + BTN + 'bg-amber-500 text-dark-900">Show on big screen</button><button type="button" onclick="labBig(false)" class="lab-off ' + BTN + 'border border-dark-600 text-slate-100">Close big screen</button></div></div></div>' +
      step(1, 'Get set up', ol(['Go to <b>claude.ai</b> or download the Claude app.', 'Sign up with your own email. You must be 18 or older, so this is for adults only.', 'Start with the <b>Free</b> plan. Keep your phone close in case it asks for a code.', 'Open a new chat and say hello, so you know it works.']) + '<p><b>Do this before the event</b> if you can. Waiting on sign-up emails uses up class time.</p>', true) +
      step(2, 'Pick a plan', '<div class="grid sm:grid-cols-3 gap-3">' + cell('Free', '$0', 'Build your dashboard and make changes. Usage is limited, so you may have to wait before you can send more.') + cell('Pro', '$20 a month', 'Or $200 for the year. More usage, and it can do tasks on a schedule.') + cell('Max', '$100 a month', 'Five times the usage of Pro. Most parents do not need this.') + '</div><p>Stay on Free until you keep hitting the limit. Prices checked December 17, 2026. They can change, and phone app prices can differ, so check <a class="underline font-bold" href="https://claude.com/pricing" target="_blank" rel="noopener">claude.com/pricing</a>.</p>') +
      step(3, 'Chat, project or artifact?', '<div class="grid sm:grid-cols-3 gap-3">' + cell('Chat', '', 'One conversation. Use it for a quick question, like "What can I cook with chicken and rice?"') + cell('Project', '', 'A folder for one part of your life. It keeps your chats and files together. Free accounts can have up to five.') + cell('Artifact', '', 'The thing Claude makes for you, like your dashboard. You can open it again and change it.') + '</div><p><b>For today:</b> make a project called My Dashboard, then start a chat inside it. Projects may look a little different on some paid accounts.</p>') +
      step(4, 'Paste your starter', '<p>Pick one. Copy it, paste it into Claude, and fill in the parts in brackets before you send.</p>' + pr('home', 'Home dashboard') + pr('biz', 'Business dashboard') + '<p><b>Keep it private.</b> No last names, addresses, passwords, account numbers or medical details.</p>') +
      step(5, 'Make it yours', '<p>Change one thing at a time, so you can see what each request does.</p>' + pr('fix', 'Change one thing') + pr('add', 'Add a section') + pr('check', 'Check its work') + '<p>AI can get things wrong. Check every time and date before you trust it.</p>') +
      step(6, 'Use it every day', ol(['<b>Morning:</b> open your dashboard and look at Today.', '<b>During the day:</b> check things off.', '<b>Sunday:</b> paste the prompt below and tell Claude what changed.']) + pr('sun', 'Sunday reset') + '<p>Your calendar will not update the dashboard by itself. The Sunday reset is what keeps it right.</p>') +
      step(7, 'Show it', '<p>Parents share three things with the room:</p>' + ol(['What I built.', 'What I changed from the starter.', 'What it will save me this week.']));
  };
  var v = document.getElementById('mainView-labparents'); if (v && !v.classList.contains('hidden')) labParents();
  if (typeof GAL !== 'undefined' && GAL.codes.length) { try { galRenderCodes(); } catch (e) {} }
})();
