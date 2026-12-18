/* Founder Notebook roadmap (Level 1). Shared by notebook.html (student) and the pipeline teacher panel.
   Page types: lesson (opens with its divider), class / home / sop (Mrs. Brown unlocks each one; demo = all open).
   Checklist keys must match what the database sets (day1 -> brand_words + who_for; a finished SOP -> sop_<key>). */
window.NB_ROADMAP = {
  dividers: [
    { n: 1, name: 'Foundation', sub: 'My Brand + What Is AI', color: '#E18498', ink: '#402E2A',
      skill: 'AI skill: how AI learns from words and predicts what comes next.',
      goal: 'Business goal: know who you are, who you serve, and why.',
      peek: 'Brand words · who it\'s for · your mission · your first SOP',
      sessions: [{"date": "Sat Dec 12", "lesson": "day1", "opens": "Comic: meet my AI helper", "learn": "What AI is, where it started, training, language models, and why it can be wrong", "claude": "Start your business's Claude project and ask it real business questions", "build": "Blueprint V1"}, {"date": "Sat Dec 19", "lesson": "day2", "online": true, "opens": "Glitch turns off Gadget City, live on Google Meet", "learn": "What AI is, how it learns and guesses, and how to tell what is not AI", "claude": "Claude explains AI, then you catch its fib and check it", "build": "Your own “AI or not AI” guide"}],
      pages: [
        { id: 'd1-day1', type: 'lesson', lesson: 'day1', tag: 'SAT DEC 12 · CLASS · BLUEPRINT V1', title: 'Day 1: What is AI + my brand', blurb: 'Comic + 8 hands-on cards + quiz' },
        { id: 'd1-home1', type: 'home', tag: 'HOME · WITH YOUR GROWN-UP', title: 'Home mission', blurb: 'Opens after class' },
        { id: 'd1-day2', type: 'lesson', lesson: 'day2', gated: true, tag: 'SAT DEC 19 · ONLINE CLASS', title: 'Day 2: Save Gadget City', blurb: 'A game that teaches you what AI is' },
        { id: 'd1-mission', type: 'class', tag: 'COMING UP · CLASS', title: 'My mission + my first SOP', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd1-sop', type: 'sop', sop: 'd1-brand', tag: 'LAST PAGE · SOP', title: 'Write the SOP: How we describe our brand', hint: 'Use your brand words, who it\'s for, and your mission.' }
      ],
      checklist: [
        ['llc', 'LLC', 'Done before class'], ['ein', 'EIN', 'Grown-up · IRS.gov · free · never typed into AI'], ['email', 'Business email', 'Grown-up sets up'],
        ['brand_words', 'Brand words', 'You · Day 1'], ['who_for', 'Who it\'s for', 'You · Day 1'], ['mission', 'Mission', 'You + Mrs. Brown'],
        ['sop_d1-brand', 'SOP: How we describe our brand', 'You · last page']
      ] },
    { n: 2, name: 'Brand', sub: 'My Look + Prompting', color: '#FFD7DB', ink: '#402E2A',
      skill: 'AI skill: writing prompts and making images with AI.',
      goal: 'Business goal: a look people remember.',
      peek: 'Slogan · colors + fonts · your first product design · a photo shoot (Mrs. Brown brings 3 options, your grown-up picks)',
      sessions: [{"date": "Sat Jan 9", "opens": "Comic: the worst slogan ever", "learn": "What a prompt is and how to write a great one", "claude": "Get 10 slogan ideas, keep the best one, and make it yours", "build": "Slogan"}, {"date": "Sat Jan 16", "opens": "Sort it: colors and feelings", "learn": "How to describe a look so AI can help", "claude": "Color and font ideas from your brand words", "build": "Colors + fonts"}, {"date": "Sat Jan 23", "opens": "Choose your path: someone copies your design", "learn": "Being original and fair", "claude": "Write your product description and design plan", "build": "First product design"}, {"date": "Sat Jan 30", "opens": "Detective: real photo or AI-edited?", "learn": "Real vs. fake photos", "claude": "Plan your photo shoot shot list", "build": "Photo shoot look + SOPs"}],
      pages: [
        { id: 'd2-day1', type: 'class', tag: 'CLASS', title: 'Colors, fonts + first product design', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd2-slogan', type: 'class', tag: 'CLASS', title: 'Write my slogan with AI', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd2-photo', type: 'class', tag: 'CLASS', title: 'Photo shoot day', blurb: 'Pick 1 of 3 looks with your grown-up' },
        { id: 'd2-home1', type: 'home', tag: 'HOME · WITH YOUR GROWN-UP', title: 'Home mission', blurb: 'Opens after class' },
        { id: 'd2-sop-design', type: 'sop', sop: 'd2-design', tag: 'SOP', title: 'Write the SOP: How we design a new product', hint: 'What did you do first, next, and last when you designed it?' },
        { id: 'd2-sop-photos', type: 'sop', sop: 'd2-photos', tag: 'SOP', title: 'Write the SOP: How we take product photos', hint: 'Light, background, angles, and who checks the photos.' }
      ],
      checklist: [
        ['slogan', 'Slogan', 'You + AI'], ['colors', 'Colors + fonts', 'You'], ['first_product', 'First product design', 'You + AI'],
        ['photo_shoot', 'Photo shoot look', 'Grown-up picks 1 of 3'], ['sop_d2-design', 'SOP: How we design a new product', 'You'], ['sop_d2-photos', 'SOP: How we take product photos', 'You']
      ] },
    { n: 3, name: 'Online', sub: 'My Website + Socials', color: '#402E2A', ink: '#F5EADC',
      skill: 'AI skill: using AI to plan and check a website.',
      goal: 'Business goal: people can find you and buy.',
      peek: 'Social handles · your website + hosting (3 options) · product photos · watch your site go LIVE',
      sessions: [{"date": "Sat Feb 6", "opens": "Sort it: safe or share?", "learn": "What never goes online or into AI", "claude": "Write your About page and product descriptions", "build": "Social handles"}, {"date": "Sat Feb 13", "opens": "Comic: lost on a messy website", "learn": "How to plan a website people can use", "claude": "Words for your home page", "build": "Website + hosting"}, {"date": "Sat Feb 20", "opens": "Detective: spot the scam", "learn": "Checking AI's work and staying safe online", "claude": "Ask Claude to find mistakes on your site", "build": "Product photos on your site"}, {"date": "Sat Feb 27", "opens": "Show me: give a tour of your site", "learn": "Testing before you go live", "claude": "Make a launch checklist", "build": "Your site goes LIVE + SOPs"}],
      pages: [
        { id: 'd3-handles', type: 'class', tag: 'CLASS', title: 'Pick my social handles', blurb: 'Your grown-up says OK first' },
        { id: 'd3-site', type: 'class', tag: 'CLASS', title: 'Build my website (3 hosting options)', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd3-photos', type: 'class', tag: 'CLASS', title: 'Add my product photos', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd3-live', type: 'class', tag: 'CLASS', title: 'Go LIVE!', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd3-sop-product', type: 'sop', sop: 'd3-add-product', tag: 'SOP', title: 'Write the SOP: How we add a product to our website', hint: 'Photo, name, price, description, check, publish.' },
        { id: 'd3-sop-social', type: 'sop', sop: 'd3-social', tag: 'SOP', title: 'Write the SOP: How we post on social media', hint: 'Who writes it, who checks it, when it goes up.' }
      ],
      checklist: [
        ['handles', 'Social handles', 'Grown-up OK first'], ['website', 'Website + hosting', 'Grown-up picks 1 of 3'], ['product_photos', 'Product photos on the site', 'You'],
        ['live', 'Site is LIVE', 'You + Mrs. Brown'], ['sop_d3-add-product', 'SOP: How we add a product', 'You'], ['sop_d3-social', 'SOP: How we post on social media', 'You']
      ] },
    { n: 4, name: 'Launch', sub: 'My First Drop', color: '#F5EADC', ink: '#402E2A',
      skill: 'AI skill: planning content and checking AI\'s ideas.',
      goal: 'Business goal: your first product drop.',
      peek: 'Content calendar · first posts · your product drop · your book plan (3 publishing options)',
      sessions: [{"date": "Sat Mar 6", "opens": "Simulator: plan a month of posts", "learn": "Planning content with AI", "claude": "A 4-week content calendar", "build": "Content calendar"}, {"date": "Sat Mar 13", "opens": "Caption clash", "learn": "Checking AI's ideas and sounding like YOU", "claude": "3 post captions you rewrite in your voice", "build": "Your first posts"}, {"date": "Sat Mar 20", "opens": "Simulator: drop day", "learn": "AI and money: prices and sales", "claude": "Your drop plan and book outline", "build": "Product drop + book plan + certificate"}],
      pages: [
        { id: 'd4-calendar', type: 'class', tag: 'CLASS', title: 'Make my content calendar', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd4-posts', type: 'class', tag: 'CLASS', title: 'My first posts', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd4-drop', type: 'class', tag: 'CLASS', title: 'Product drop day', blurb: 'Mrs. Brown opens this in class' },
        { id: 'd4-book', type: 'class', tag: 'CLASS', title: 'My book plan (3 options)', blurb: 'The March goal' },
        { id: 'd4-sop-drop', type: 'sop', sop: 'd4-drop', tag: 'SOP', title: 'Write the SOP: How we do a product drop', hint: 'Before, during, and after the drop.' },
        { id: 'd4-sop-pack', type: 'sop', sop: 'd4-pack', tag: 'SOP', title: 'Write the SOP: How we pack an order', hint: 'What goes in the box, in what order, and the final check.' }
      ],
      checklist: [
        ['content_calendar', 'Content calendar', 'You + AI'], ['posts', 'First posts', 'Grown-up OK first'], ['product_drop', 'Product drop', 'You'],
        ['book_plan', 'Book plan', 'Grown-up picks 1 of 3'], ['sop_d4-drop', 'SOP: How we do a product drop', 'You'], ['sop_d4-pack', 'SOP: How we pack an order', 'You']
      ] }
  ],
  noteQ: { day1: {
    1: 'In your own words: what is AI? How can you tell if something is AI?',
    2: 'What is a corpus? Say it your way.',
    /* Dec 11, 2026: cards 3 + 4 hidden in Day 1 (comic Panels 5 + 6 teach them), so their founder notes are off too. */
    5: 'One thing you learned about how Claude works.'
  } },
  fields: { name: 'Business name', founder: 'Founder first name', sells: 'What you sell', audience: 'Who buys (one word, like girls or kids)', for_who: 'Who it\'s for (one sentence)', accent: 'Notebook color', affirmations: 'Affirmations' }
};
(function (R) {
  R.allPages = function () { var a = []; R.dividers.forEach(function (d) { d.pages.forEach(function (p) { a.push(Object.assign({ divider: d.n }, p)); }); }); return a; };
  R.allChecks = function () { var a = []; R.dividers.forEach(function (d) { d.checklist.forEach(function (c) { a.push({ key: c[0], label: c[1], who: c[2], divider: d.n }); }); }); return a; };
  R.isDividerOpen = function (rm, n, demo) { return !!demo || ((rm && rm.unlocked && rm.unlocked.dividers) || []).map(Number).indexOf(n) >= 0; };
  R.isPageOpen = function (rm, page, demo) {
    if (demo) return true;
    if (!R.isDividerOpen(rm, page.divider, false)) return false;
    if (page.type === 'lesson' && !page.gated) return true; /* gated lessons open when Mrs. Brown unlocks the page */
    return ((rm && rm.unlocked && rm.unlocked.pages) || []).indexOf(page.id) >= 0;
  };
  R.progress = function (rm) {
    var c = R.allChecks(), ck = (rm && rm.checklist) || {}, done = c.filter(function (x) { return ck[x.key]; }).length;
    return { done: done, total: c.length, pct: Math.round(done / c.length * 100) };
  };
  R.currentDivider = function (rm, demo) {
    var ck = (rm && rm.checklist) || {};
    for (var i = 0; i < R.dividers.length; i++) { var d = R.dividers[i]; if (d.checklist.some(function (c) { return !ck[c[0]]; })) return Math.max(1, Math.min(d.n, R.lastOpen(rm, demo))); }
    return R.lastOpen(rm, demo);
  };
  /* A session is COMPLETE only after the student finishes it (quiz all right) AND Mrs. Brown marks every founder note right (gate B, Dec 10). */
  R.sessionStatus = function (rm, lessons, lid) {
    var l = lessons && lessons[lid], st = (l && l.state) || {}, qs = (R.noteQ && R.noteQ[lid]) || {}, rv = ((rm && rm.reviews) || {})[lid] || {};
    var keys = Object.keys(qs), ok = keys.filter(function (k) { return rv[k] && rv[k].ok; }).length, fix = keys.filter(function (k) { return rv[k] && !rv[k].ok; }).length;
    var base = { notes: keys.length, ok: ok, fix: fix, waiting: keys.length - ok, quizFirst: st.quizFirst, quizScore: st.quizScore };
    if (!l) return Object.assign(base, { key: 'new', label: 'Not started' });
    if (!l.completed_at) return Object.assign(base, { key: 'started', label: 'In progress' });
    if (ok < keys.length) return Object.assign(base, { key: 'waiting', label: 'Waiting for Mrs. Brown ✓' });
    return Object.assign(base, { key: 'complete', label: 'Complete ✓' });
  };
  R.lastOpen = function (rm, demo) { var n = 1; R.dividers.forEach(function (d) { if (R.isDividerOpen(rm, d.n, demo)) n = d.n; }); return n; };
})(window.NB_ROADMAP);
