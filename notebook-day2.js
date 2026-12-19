/* Session 2 game: "Save Gadget City" (Dec 19, 2026, online). Built Dec 17, 2026.
   For a 5th grader who has never heard of AI. Her Day 1 helper teaches each idea first, she plays it, then the city lights back up.
   RULES FROM MRS. BROWN: teach before any question; every teaching stop puts real AI next to not AI and says what she learned;
   Mrs. Brown can always press Next; games, not forms.
   LOOK: this lives INSIDE the Day 1 page (#lessonBox) and uses notebook.html's own classes, fonts and colors. Pictures are Raeven's, in assets/day2.
   Never give it its own background, font or helper (Raeven, Dec 17, 2026).
   Saves with nb_save_lesson as lesson "day2" (no database change). On a real student Mrs. Brown (notebook.html?teach=1) WATCHES:
   she can play ahead on her own screen and nothing saves unless she turns on "Play for student". */
window.NB_DAY2 = function (X) {
'use strict';
var root = document.createElement('div'); root.id = 'd2root'; /* sits inside the lesson box, like Day 1 */
var $ = X.$, esc = X.esc, s = null, mine = null, play4 = false, dirty = false, timer = null, sync = null, clock = null, left = 0, sel = '', fx = '', lastSaid = '', lastScr = '', showNotes = true, snd = true, ac = null, think = null, justDragged = false;
var STOPS = [
  ['🎬', 'Movie House', 'What is AI?'], ['🤳', 'Selfie Booth', 'How AI learns'], ['💬', 'Chat Café', 'How AI talks'], ['🤖', 'Robot Diner', 'Feed the AIs'],
  ['🚚', 'Sorting Station', 'AI or not AI?'], ['🏠', 'Your House', 'Real-life hunt'], ['👾', 'Glitch Tower', 'Beat Glitch'], ['🎤', 'Big Stage', 'Teach it']];

/* ---------- game content ---------- */
var CALC = '<svg class="calc" viewBox="0 0 60 76" aria-hidden="true"><rect x="3" y="3" width="54" height="70" rx="10" fill="#CFC6BC" stroke="#402E2A" stroke-width="4"/><rect x="11" y="11" width="38" height="15" rx="4" fill="#E7F4EC" stroke="#402E2A" stroke-width="2.5"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<rect x="' + (11 + n % 3 * 13.5) + '" y="' + (32 + Math.floor(n / 3) * 12) + '" width="11" height="9" rx="3" fill="' + (n === 8 ? '#E18498' : '#fff') + '"/>'; }).join('') + '</svg>';
var SHOWS = [['🏐', 'Spike Squad', 'sports'], ['🐶', 'Pups on the Go', 'animal'], ['🧁', 'Cupcake Clash', 'baking'], ['🚀', 'Rocket Girls', 'space'], ['🏀', 'Slam Queens', 'sports'], ['🐱', 'Kitten School', 'animal'], ['🍪', 'Cookie Kings', 'baking'], ['🪐', 'Planet Quest', 'space']];
var PICKS = { sports: ['⚽', 'Goal Getters'], animal: ['🐴', 'Pony Camp'], baking: ['🍕', 'Pizza Party'], space: ['🌙', 'Moon Base'] };
var TRAY = [['f0', 1], ['🍕', 0], ['f1', 1], ['f2', 1], ['👟', 0], ['f3', 1], ['f4', 1], ['🏐', 0], ['f5', 1]];
var ASKS = [['What is 2 + 2?', '4', 'That\'s 4! Want a harder one?'], ['Tell me a puppy joke', 'ERROR', 'Why did the puppy sit in the shade? It didn\'t want to be a hot dog! 🌭'], ['Now tell me a kitten joke', 'ERROR', 'What\'s a kitten\'s favorite color? Purr-ple! 💜']];
var POPS = [['Peanut butter and', ['jelly', 'homework', 'lava'], 0], ['Ready, set,', ['broccoli', 'go', 'sleep'], 1], ['Once upon a', ['pizza', 'sock', 'time'], 2]];
var FOOD = [['people', '🧑🏾‍🦱👧🏽👦🏻', 'Lots of faces'], ['trips', '🚗🚌🛣️', 'Lots of car trips'], ['voices', '🗣️👂🏾🎙️', 'Lots of voices'], ['words', '📚📰✉️', 'Lots of writing'], ['watch', '🍿📺❤️', 'What people watch']];
var EATERS = [['🔓', 'Face unlock', 'people', 'Now it can tell if a face is yours.'], [CALC, 'Calculator', '', ''], ['🗺️', 'Maps', 'trips', 'Now it can guess when you\'ll get there.'], ['🔊', 'Voice helper', 'voices', 'Now it can guess what you said.'], ['💬', 'Chatbot', 'words', 'Now it can guess the next word.'], ['🎬', 'Movie picks', 'watch', 'Now it can guess what you\'ll like.']];
var GADG = [['🔓', 'Phone that unlocks with your face', 1, 'It learned from lots of faces. Then it guesses if this one is you.'], ['💡', 'Light switch', 0, 'Up is on. Down is off. It never learns a thing.'], ['🏐', 'Volleyball scoreboard where a person types the score', 0, 'A person presses a button. It shows the number.'], ['🗺️', 'Map app that guesses what time you\'ll get there', 1, 'It learned from lots of car trips. Then it guesses yours.'],
  ['🩻', 'X-ray machine that takes a picture of your bones', 0, 'The machine just takes the picture. It doesn\'t learn or guess.'], ['💻', 'Computer program that looks at the X-ray and guesses if a bone is broken', 1, 'The program learned from lots of X-ray pictures. A doctor still checks!'], ['🛒', 'Shopping cart on a website that adds up the prices', 0, 'It\'s the same math every time.'], ['🐶', 'Camera filter that puts puppy ears on your face', 1, 'You trained one! It learned what faces look like.']];
var HOME = [['✏️', 'Pen or pencil', 0, 'It only writes what your hand writes.'], ['💬', 'Phone guessing your next word when you text', 1, 'It learned from lots of writing.'], ['📺', 'Buttons on a TV remote', 0, 'You press it, it does it. That\'s all.'], ['🗣️', 'Siri or another voice helper', 1, 'It learned from lots of voices.'], ['⌚', 'Watch or clock that tells time', 0, 'It just counts the time. No guessing.'], ['🔓', 'Phone that opens when it sees a face', 1, 'It learned from lots of faces.'], ['💡', 'Lamp', 0, 'On or off. That\'s it.'], ['🎬', 'App that picks videos for you', 1, 'It learned what people like to watch.']];
var FIBS = [['AI learns from lots of examples.', 1, 'Yes! You did that at the Selfie Booth.'], ['AI is magic!', 0, 'Nope. People built it, and it learned from examples.'], ['AI is ALWAYS right!', 0, 'Nope. It guesses, so it can be wrong. That\'s why we check.'], ['Chatbots guess the next word.', 1, 'Yes! Just like you popping bubbles.'], ['A light switch is AI!', 0, 'Nope. It just goes on and off. It never learns.'], ['AI is a real person hiding in your phone!', 0, 'Nope. It\'s a computer program, not a person.']];
var LOVES = [['🏐', 'volleyball'], ['👟', 'sneakers'], ['🔬', 'science'], ['🐶', 'puppies']];
var TILES = [['sleeps', 0], ['examples', 1], ['sandwich', 0], ['guess', 2], ['rules', 3]];
var STICK = ['⭐', '👟', '👜', '🏐', '💎', '🎀'], COL = ['#FFD7DB', '#FFF1C9', '#E8F4FB', '#E7F4EC', '#FFE9D6'], CONF = ['#E18498', '#FFD54A', '#8EC5E8', '#9BD37A', '#FFD7DB'];

/* ---------- who is playing ---------- */
function data() { return X.data(); }
function first() { return data().student.first_name; }
function pal() { var l = data().lessons && data().lessons.day1, n = l && l.state && String(l.state.helper || '').trim(); return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : 'Spark'; }
function teach() { return X.teach(); }
function locked() { return teach() && !X.demo() && !play4; }
function cur() { return locked() && mine ? mine : s; }
function fresh() { return { v: 4, rev: 0, i: 0, gems: {}, d: {}, done: false }; }
function norm(x) { return x && x.v === 4 ? Object.assign(fresh(), JSON.parse(JSON.stringify(x))) : fresh(); }
function saved() { var l = data() && data().lessons && data().lessons.day2; return l && l.state; }
function on() { return !!(s && X.code() && X.here() && $('d2')); }
function D(k, v) { var d = cur().d; return d[k] || (d[k] = v || {}); }
function size(o) { return Object.keys(o || {}).length; }

/* ---------- drawing ---------- */
/* Raeven's Brownie pictures (Dec 18, 2026), assets/day2. One for each place. */
var PICS = { start: ['1-welcome', 'Brownie the robot waving hello in Gadget City'], gems: ['2-gems', 'Brownie the robot with eight sparkling gems'], movie: ['3-movie-house', 'Brownie the robot at a movie theater with popcorn'], booth: ['4-selfie-booth', 'Brownie the robot posing in a photo booth'], cafe: ['5-chat-cafe', 'Brownie the robot sitting at a cafe'], diner: ['6-robot-diner', 'Brownie the robot serving food to hungry robots'], sort: ['7-sorting-station', 'Brownie the robot next to a conveyor belt and two trucks'], house: ['8-your-house', 'Brownie the robot searching a living room with a magnifying glass'], tower: ['9-glitch-tower', 'Brownie the robot looking up at a silly, spooky tower'], stage: ['10-big-stage', 'Brownie the robot on a stage with a microphone'], end: ['11-the-end', 'Brownie the robot holding up a gold trophy'] };
var PLACE = ['movie', 'booth', 'cafe', 'diner', 'sort', 'house', 'tower', 'stage'];
function pic(k, cls) { return '<img class="panelvid ' + (cls || '') + '" src="assets/day2/' + PICS[k][0] + '.jpg" alt="' + PICS[k][1] + '">'; }
function glitch(mood, cls) {
  var sad = mood === 'sad';
  return '<svg class="g2glitch ' + (cls || '') + '" viewBox="-110 -110 220 220" aria-hidden="true"><g class="bob"><path d="M0-92L18-62 50-80 52-46 88-42 68-12 96 14 64 28 70 62 36 56 22 90 0 64-22 90-36 56-70 62-64 28-96 14-68-12-88-42-52-46-50-80-18-62Z" fill="#8EC5E8" stroke="#402E2A" stroke-width="7" stroke-linejoin="round"/><circle cx="-24" cy="-12" r="21" fill="#FFF1C9" stroke="#402E2A" stroke-width="5"/><circle cx="27" cy="-14" r="14" fill="#FFF1C9" stroke="#402E2A" stroke-width="5"/><circle cx="-20" cy="' + (sad ? -4 : -12) + '" r="8" fill="#402E2A"/><circle cx="29" cy="' + (sad ? -8 : -14) + '" r="6" fill="#402E2A"/>' +
    (sad ? '<path d="M-30 40Q0 14 30 40" fill="none" stroke="#402E2A" stroke-width="7" stroke-linecap="round"/><path d="M-40 10q-6 14 0 18q6-4 0-18" fill="#FFFDF8"/>' : '<path d="M-38 22L-24 36-12 22 0 38 12 22 24 36 38 20" fill="none" stroke="#402E2A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M-48-42L-8-30M14-34L44-40" stroke="#402E2A" stroke-width="7" stroke-linecap="round"/>') + '</g></svg>';
}
var SK = ['#8D5524', '#F1C9A5', '#C68642', '#5C3A21', '#E0AC69', '#A86B3C'], HC = ['#1E1412', '#8A4B20', '#1E1412', '#120C0A', '#3A2317', '#2A1A14'];
function face(n, extra) {
  var k = SK[n], h = HC[n], hair = ['<circle cx="-34" cy="-34" r="20"/><circle cx="34" cy="-34" r="20"/><path d="M-42 0Q-44-48 0-50Q44-48 42 0Q30-28 0-28Q-30-28-42 0"/>', '<path d="M-44 44Q-56-54 0-54Q56-54 44 44L34 40Q40-20 10-28Q-30-20-36 0L-34 42Z"/>', '<path d="M-42-4Q-46-54 0-54Q46-54 42-4Q34-32 0-32Q-34-32-42-4"/>', '<circle cx="-30" cy="-30" r="22"/><circle cy="-42" r="24"/><circle cx="30" cy="-30" r="22"/><circle cx="-42" cy="-6" r="16"/><circle cx="42" cy="-6" r="16"/>', '<path d="M-42 0Q-44-52 0-52Q44-52 42 0Q36-26 0-30Q-36-26-42 0"/><path d="M-44-6L-56 44M44-6L56 44" stroke="' + h + '" stroke-width="13" stroke-linecap="round"/>', '<path d="M-42-8L-38-44-20-54 0-58 22-54 40-42 42-8Q30-34 0-34Q-30-34-42-8"/>'][n];
  return '<g><g fill="' + h + '">' + hair + '</g><ellipse cy="4" rx="38" ry="42" fill="' + k + '"/><g fill="' + h + '"><path d="M-39-6Q-34-40 0-39Q34-40 39-6Q26-27 0-27Q-26-27-39-6"/></g><ellipse cx="-14" cy="2" rx="5" ry="7" fill="#1E1412"/><ellipse cx="14" cy="2" rx="5" ry="7" fill="#1E1412"/><circle cx="-12" cy="0" r="2" fill="#fff"/><circle cx="16" cy="0" r="2" fill="#fff"/><path d="M-13 20Q0 34 13 20Z" fill="#fff" stroke="#1E1412" stroke-width="2.5"/><circle cx="-25" cy="16" r="5" fill="#E1605F" opacity=".35"/><circle cx="25" cy="16" r="5" fill="#E1605F" opacity=".35"/>' + (extra || '') + '</g>';
}
function faceSvg(n) { return '<svg viewBox="-60 -64 120 118" aria-hidden="true">' + face(n) + '</svg>'; }
var EARS = '<g stroke="#402E2A" stroke-width="4"><path d="M-30-44Q-64-52-58-4Q-40-2-26-26Z" fill="#B5773F"/><path d="M30-44Q64-52 58-4Q40-2 26-26Z" fill="#B5773F"/><ellipse cy="14" rx="10" ry="7" fill="#1E1412" stroke="none"/><path d="M-6 30Q0 52 8 30Z" fill="#FF7C93" stroke-width="3"/></g>';
function btn(act, t, cls, x) { return '<button type="button" class="btn ' + ({ lite: 'light', good: 'pink' }[cls] || '') + '" data-d2="' + act + '"' + (x || '') + '>' + t + '</button>'; }
function tag(ai) { return '<span class="g2tag ' + (ai ? 'ai' : 'no') + '">' + (ai ? 'AI' : 'NOT AI') + '</span>'; }
function learned(title, big, no, yes) { return '<div class="g2learn"><div class="hand">You learned it! 💎</div><h3>' + title + '</h3><p>' + big + '</p><div class="vs"><div class="no"><i>' + no[0] + '</i><b>' + no[1] + '</b><span>' + no[2] + '</span>' + tag(0) + '</div><div class="yes"><i>' + yes[0] + '</i><b>' + yes[1] + '</b><span>' + yes[2] + '</span>' + tag(1) + '</div></div></div>'; }
function pickOf(l) { var c = {}; l.forEach(function (n) { var g = SHOWS[n][2]; c[g] = (c[g] || 0) + 1; }); var best = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; return [best, c[best]]; }

/* ---------- screens, in order. say = what the helper says; art = the game; ok = can go on; t = teacher notes ---------- */
var SC = [
{ z: -1, time: '2:30', go: 'Wow! Show me!', say: function () { return 'Hey ' + first() + '! It\'s me, ' + pal() + '! Welcome to <b>Gadget City</b>. Every machine here works just right.'; }, art: function () { return pic('start'); },
  t: ['Say hello. Test sound and screen.', 'Don\'t quiz her on AI. Tell her: "You don\'t have to know anything yet. The game teaches you."'] },
{ z: -1, go: 'Oh no!', who: 'glitch', say: function () { return 'Hee hee hee! I\'m <b>Glitch</b>! I mixed up ALL the machines. Now nobody knows which ones are AI. <b>Lights out!</b>'; }, art: function () { return '<div class="g2zap">' + pic('start', 'off') + '<div class="gl">' + glitch('', 'big') + '</div></div>'; }, t: ['Do a Glitch voice. Get silly.', 'Her whole notebook goes black and gray here. The color comes back on the next screen.'] },
{ z: -1, go: 'I\'m ready!', say: function () { return 'Don\'t know what AI is yet? <b>Perfect. Nobody is born knowing!</b> I\'ll show you. Then we\'ll play. Each place we save gives you a gem 💎'; }, art: function () { return '<div class="g2hero">' + pic('gems') + '<div class="g2gemrow">' + STOPS.map(function () { return '<span>💎</span>'; }).join('') + '</div></div>'; }, t: ['Say: "Eight places, eight gems. Let\'s go get them."'] },

{ map: 0, z: 0, time: '2:33', say: function () { return 'First stop: the <b>Movie House</b>. This is where you find out <b>what AI is</b>.'; }, t: ['Let her tap. You just cheer.'] },
{ z: 0, say: function () { var d = D('tv'), n = size(d.seen); return n < 1 ? 'This is a plain old remote. <b>Press some buttons!</b>' : n < 3 ? 'You pressed ' + d.ch + ', so you got ' + d.ch + '. Press another one!' : 'See? It only does what the button says. It never learns what YOU like. A remote is <b>not AI</b>.'; },
  art: function () { var d = D('tv'), ch = { 1: ['🏐', 'Sports'], 2: ['🎵', 'Music'], 3: ['🌧️', 'Weather'], 4: ['🎨', 'Art'], 5: ['🐠', 'Ocean'], 6: ['📰', 'News'] }, c = ch[d.ch]; return '<div class="g2tvrow"><div class="g2tv"><div class="scr ' + fx + '">' + (c ? '<i>' + c[0] + '</i><b>Channel ' + d.ch + ': ' + c[1] + '</b>' : '<b>Press a button</b>') + '</div></div><div class="g2remote">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<button type="button" data-d2="ch:' + n + '" aria-label="Channel ' + n + '">' + n + '</button>'; }).join('') + '</div></div>' + (size(d.seen) > 2 ? '<div class="g2stamp">' + tag(0) + '</div>' : ''); },
  ok: function () { return size(D('tv').seen) > 2; }, t: ['Ask: "Did the remote ever pick something for you?" (No.)', 'Say: "It just follows the button."'] },
{ z: 0, say: function () { var l = D('rec', { l: [] }).l, r = cur().d.rec; if (!l.length) return 'This one is different. It\'s a movie app, and it has never met you. <b>Show it what you like. Tap 3 shows!</b>'; if (l.length < 3) return 'Ooh, good one! ' + (3 - l.length) + ' more.'; if (!r.out) return 'Hmm, it\'s thinking… it\'s looking for what your picks have in common.'; var p = pickOf(l); return p[1] > 1 ? 'Whoa! You never asked for ' + PICKS[p[0]][1] + '. It saw <b>' + p[1] + ' ' + p[0] + ' shows</b> in your picks, so it made a <b>guess</b>. That\'s AI!' : 'You liked 3 different kinds, so it had to take a wild <b>guess</b>. Try again with 2 that are alike and watch it get smarter!'; },
  art: function () { var r = D('rec', { l: [] }), l = r.l; if (r.out) { var p = pickOf(l), q = PICKS[p[0]]; return '<div class="g2rec"><div class="from">' + l.map(function (n) { return '<span class="' + (SHOWS[n][2] === p[0] ? 'hit' : '') + '">' + SHOWS[n][0] + '</span>'; }).join('') + '</div><div class="arr">➜</div><div class="g2poster win ' + fx + '"><i>' + q[0] + '</i><b>' + q[1] + '</b><em>Picked for ' + esc(first()) + '</em></div></div>' + '<div class="g2stamp">' + tag(1) + btn('recagain', '↺ Try 3 new ones', 'lite') + '</div>'; }
    return '<div class="g2posters' + (l.length > 2 ? ' think' : '') + '">' + SHOWS.map(function (x, n) { var o = l.indexOf(n) >= 0; return '<button type="button" class="g2poster c' + (n % 4) + (o ? ' on' : '') + '" data-d2="like:' + n + '" aria-pressed="' + o + '"><i>' + x[0] + '</i><b>' + x[1] + '</b>' + (o ? '<em>❤️</em>' : '') + '</button>'; }).join('') + '</div>'; },
  ok: function () { return !!D('rec', { l: [] }).out; }, t: ['Ask: "How did it know?" Let her try before you help.', 'This really counts her picks. Two animal shows gets an animal pick.', 'Let her run it twice with different picks.'] },
{ z: 0, gem: 1, say: function () { return 'AI is short for <b>Artificial Intelligence</b>. Big words, easy idea: <b>a computer that learns from examples, then makes a guess.</b>'; }, art: function () { return learned('AI learns, then guesses', 'That\'s the big secret of the whole city.', ['📺', 'The remote', 'Just follows the button'], ['🎬', 'The movie app', 'Learned what you like, then guessed']); }, t: ['Have her say it back: "AI learns from examples, then makes a guess."', 'Artificial means people made it. Intelligence means learning and figuring things out.'] },

{ map: 1, z: 1, time: '2:39', say: function () { return 'Next: the <b>Selfie Booth</b>! Let\'s find out <b>how AI learns</b>. You get to train one.'; }, t: ['Ask: "Have you ever used a puppy filter?"'] },
{ z: 1, say: function () { return D('snap').n ? 'HA! It put puppy ears on the <b>pizza</b>! 🤣 This AI is brand new. Nobody has shown it what a face looks like yet.' : 'This puppy filter is AI, but it\'s brand new. Take a picture and see what happens!'; },
  art: function () { var n = D('snap').n; return booth(n ? 0 : -1) + (n ? '' : '<div class="g2stamp">' + btn('snap', '📸 Snap!', 'hot') + '</div>'); }, ok: function () { return !!D('snap').n; }, t: ['Laugh with her. Then ask: "Why did it think the pizza was a face?"'] },
{ z: 1, say: function () { var d = D('train'), n = size(d.got); if (d.no) return 'Oops, that\'s not a face! We want it to learn <b>faces</b>.'; return n === 0 ? 'Let\'s teach it! <b>Drag the faces into its brain.</b> Watch the puppy ears.' : n < 3 ? 'It\'s learning! The ears moved. Feed it more!' : n < 6 ? 'So close! More examples, better guess. <b>Keep going!</b>' : 'YOU DID IT! You trained an AI! More good examples made its guess better.'; },
  art: function () { var d = D('train'), n = size(d.got); return '<div class="g2train">' + booth(n) + '<div class="g2brain ' + (fx || '') + '" data-drop="brain"><span>🧠</span><b>' + n + ' of 6 faces</b><div class="bar"><i style="width:' + n / 6 * 100 + '%"></i></div><small>' + (n > 5 ? 'I know faces now!' : 'Drop faces here') + '</small></div></div><div class="g2tray">' + TRAY.map(function (x, k) { return d.got && d.got[k] ? '<span class="gone"></span>' : '<button type="button" class="g2pic" data-drag="' + k + '" aria-label="' + (x[1] ? 'A face' : 'Not a face') + '">' + (x[1] ? faceSvg(+x[0].charAt(1)) : x[0]) + '</button>'; }).join('') + '</div>'; },
  ok: function () { return size(D('train').got) > 5; }, t: ['She drags with her finger, or taps a picture and then the brain.', 'Ask after 3: "What\'s changing?" (The ears get closer.)', 'Say: "Nobody told it the rule for a face. It learned from examples."'] },
{ z: 1, say: function () { var n = D('torch').n || 0; return n < 3 ? 'Now try the phone\'s <b>flashlight</b>. Press it a bunch. Is it learning?' : 'On. Off. On. Off. You could press it a million times and it would <b>never get smarter</b>. Not AI!'; },
  art: function () { var n = D('torch').n || 0, o = n % 2; return '<div class="g2torch' + (o ? ' lit' : '') + '"><div class="ph"><div class="beam"></div><button type="button" data-d2="torch" aria-pressed="' + !!o + '"><i>🔦</i>' + (o ? 'ON' : 'OFF') + '</button></div></div>' + (n > 2 ? '<div class="g2stamp">' + tag(0) + '</div>' : ''); }, ok: function () { return (D('torch').n || 0) > 2; }, t: ['Same phone, two things: the filter is AI, the flashlight isn\'t.'] },
{ z: 1, gem: 1, say: function () { return 'Remember this one: <b>more good examples, better guesses.</b> You trained it, so you\'re the boss of it!'; }, art: function () { return learned('AI learns from LOTS of examples', 'Six faces helped ours. Real ones see thousands and thousands!', ['🔦', 'Flashlight', 'On and off forever'], ['🐶', 'Puppy filter', 'Got better with every face']); }, t: ['Ask: "What would happen if we only fed it pizza?"'] },

{ map: 2, z: 2, time: '2:45', say: function () { return 'I\'m hungry! Let\'s go to the <b>Chat Café</b> and meet an AI that <b>talks</b>.'; }, t: [] },
{ z: 2, say: function () { var d = D('ask'), n = size(d.seen); return d.q == null ? 'Meet two workers. One is a <b>calculator</b>. One is a <b>chatbot</b>, like Claude. Ask them both the same thing!' : d.q === 0 ? 'They both got it! The calculator followed a math rule.' : n < 3 ? 'The calculator is stuck! Nobody gave it a rule for jokes. The chatbot made one up!' : 'Calculators only do what their rules say. A chatbot can <b>make something new</b>.'; },
  art: function () { var d = D('ask'), q = d.q == null ? null : ASKS[d.q]; return '<div class="g2duo"><div class="wk' + (q && q[1] === 'ERROR' ? ' bad ' + fx : '') + '"><div class="hd">' + CALC + '</div><div class="lcd">' + (q ? q[1] : 'READY') + '</div><b>Calculator</b>' + tag(0) + '</div><div class="wk"><div class="hd">💬</div><div class="sp ' + fx + '">' + (q ? q[2] : 'Hi! Ask me anything!') + '</div><b>Chatbot</b>' + tag(1) + '</div></div><div class="g2asks">' + ASKS.map(function (x, n) { var open = !n || (d.seen || {})[n - 1]; return btn('ask:' + n, ((d.seen || {})[n] ? '✓ ' : '🍔 ') + x[0], 'lite', open ? '' : ' disabled'); }).join('') + '</div>'; },
  ok: function () { return size(D('ask').seen) > 2; }, t: ['Read the jokes in a funny voice.', 'Those answers are written into the game. She meets the real Claude later.'] },
{ z: 2, say: function () { var d = D('pop'), n = d.n || 0; if (d.no) return '“' + POPS[n][0] + ' <b>' + d.no + '</b>”? 😂 That almost never comes next. Try again!'; return n === 0 ? 'Want to know its secret? It read TONS of writing. Now it <b>guesses the next word</b>. You try! <b>Pop the word that comes next.</b>' : n < 3 ? 'You guessed it! Nobody told you the answer. You\'ve just heard it lots of times.' : 'That\'s what a chatbot does! It guesses one word, then the next, then the next, super fast.'; },
  art: function () { var d = D('pop'), n = d.n || 0; if (n > 2) return '<div class="g2done"><i>🎈💥🎈</i><b>3 for 3! You think like a chatbot!</b>' + POPS.map(function (p) { return '<span>' + p[0] + ' <u>' + p[1][p[2]] + '</u></span>'; }).join('') + '</div>'; var p = POPS[n]; return '<div class="g2sent">' + p[0] + ' <u>?</u></div><div class="g2bubs">' + p[1].map(function (w, k) { return '<button type="button" class="b' + k + '" data-d2="pop:' + k + '">' + w + '</button>'; }).join('') + '</div>'; },
  ok: function () { return (D('pop').n || 0) > 2; }, t: ['Say: "You didn\'t look that up. You guessed from what you\'ve heard before. So does AI."'] },
{ z: 2, say: function () { var d = D('snack'); return !d.a ? 'One more thing. Ask it something only YOU know.' : !d.b ? 'Wait a minute. <b>Did you ever tell it your favorite snack?</b>' : d.b === 'n' ? 'Right! It had no idea. It just <b>guessed</b>, and it sounded so sure. AI can be wrong, so we always check!' : 'Hmm, not in this game! It had no idea. It just <b>guessed</b>, and it sounded so sure. So we always check!'; },
  art: function () { var d = D('snack'); return '<div class="g2chat"><div class="me">What\'s my favorite snack?</div>' + (d.a ? '<div class="ai ' + (d.b ? '' : fx) + '">Your favorite snack is pickles with whipped cream! I\'m 100% sure! 🥒</div>' : '') + '</div><div class="g2stamp">' + (!d.a ? btn('snacka', 'Ask the chatbot', 'hot') : !d.b ? btn('snackb:n', 'Nope, I never told it!', 'hot') + btn('snackb:y', 'Yes, I told it', 'lite') : '<b class="g2note">You\'re the boss. You check! 👑</b>') + '</div>'; },
  ok: function () { return !!D('snack').b; }, t: ['Ask: "Who really knows your favorite snack?"', 'Say: "It can sound sure and still be wrong."'] },
{ z: 2, gem: 1, say: function () { return 'Now you know how AI talks: it <b>guesses the next word</b>. And a guess can be <b>wrong</b>.'; }, art: function () { return learned('Chatbots guess the next word', 'They can sound sure and still be wrong. Always check!', [CALC, 'Calculator', 'Follows math rules'], ['💬', 'Chatbot', 'Read a lot, then guesses']); }, t: ['That\'s all the teaching. Everything after this is playing with what she knows.'] },

{ map: 3, z: 3, time: '2:52', say: function () { return 'The <b>Robot Diner</b>! These machines are starving. And AI only eats one thing: <b>examples!</b>'; }, t: [] },
{ z: 3, say: function () { var d = D('feed'), n = size(d.ate); if (d.no === 'calc') return 'The calculator says no thanks! <b>It doesn\'t eat examples. It just follows rules.</b> Not AI!'; if (d.no) return 'Yuck! That\'s not what it learned from. What does it need to know about?'; if (n > 4) return 'Everybody\'s full! Did you see who never ate? The <b>calculator</b>. It doesn\'t learn, so it isn\'t AI.'; if (d.last) { var e = EATERS.filter(function (x) { return x[2] === d.last; })[0]; return 'Yum! ' + e[3]; } return '<b>Drag each plate to the machine that learned from it.</b> Careful: one of them isn\'t AI!'; },
  art: function () { var d = D('feed'), ate = d.ate || {}; return '<div class="g2eat">' + EATERS.map(function (e, k) { var f = e[2] && ate[e[2]], end = size(ate) > 4 && !e[2]; return '<div class="mon c' + (k % 5) + (f ? ' full' : '') + (f && d.last === e[2] ? ' ' + fx : '') + '" data-drop="' + (e[2] || 'calc') + '"><div class="ey"><u></u><u></u></div><div class="mo">' + (f ? '😋' : e[0]) + '</div><b>' + e[1] + '</b>' + (f ? tag(1) : end ? tag(0) : '') + '</div>'; }).join('') + '</div><div class="g2plates">' + FOOD.filter(function (f) { return !ate[f[0]]; }).map(function (f) { return '<button type="button" class="g2plate" data-drag="' + f[0] + '"><i>' + f[1] + '</i><b>' + f[2] + '</b></button>'; }).join('') + '</div>'; },
  ok: function () { return size(D('feed').ate) > 4; }, gemEnd: 1, t: ['Pairs: faces + face unlock, trips + maps, voices + voice helper, writing + chatbot, what people watch + movie picks.', 'Ask: "Why isn\'t the calculator hungry?"'] },

{ map: 4, z: 4, time: '2:56', say: function () { return 'Now you\'re ready for the <b>Sorting Station</b>. Glitch threw everything on one belt!'; }, t: [] },
{ z: 4, say: function () { var d = D('sort'), n = d.n || 0, g = GADG[n]; if (n > 7) return 'All sorted! Great detective work. <b>' + (d.first || 0) + ' of 8</b> on the first try!'; if (d.fb === 'ok') return ['Yes!', 'Boom!', 'You got it!', 'So smart!'][n % 4] + ' ' + g[3]; if (d.fb === 'no') return 'Not that truck! Ask yourself: <b>did it learn from examples, or just follow directions?</b>'; return n ? 'Which truck? <b>Did it learn from examples so it can guess?</b>' : '<b>Drag each gadget to the right truck.</b> Ask: did it learn from examples so it can guess? Then it\'s AI!'; },
  art: function () { var d = D('sort'), n = d.n || 0, g = GADG[n]; if (n > 7) return '<div class="g2done"><i>🚚💨</i><b>Both trucks are loaded!</b><span>🤖 ' + GADG.filter(function (x) { return x[2]; }).map(function (x) { return x[0]; }).join(' ') + '</span><span>⚙️ ' + GADG.filter(function (x) { return !x[2]; }).map(function (x) { return x[0]; }).join(' ') + '</span></div>'; var k = d.fb === 'ok';
    return '<div class="g2sort"><div class="trk ai" data-drop="1" role="button" tabindex="0" data-d2="load:1"><i>🤖</i><b>AI</b><small>learns + guesses</small></div><div class="belt"><button type="button" class="gad ' + fx + (k ? ' ok' : '') + '" data-drag="g"' + (k ? ' disabled' : '') + '><i>' + g[0] + '</i><b>' + g[1] + '</b>' + (k ? tag(g[2]) : '') + '</button><div class="cnt">' + (n + 1) + ' of 8' + ((d.st || 0) > 1 ? ' · 🔥 ' + d.st + ' in a row!' : '') + '</div></div><div class="trk no" data-drop="0" role="button" tabindex="0" data-d2="load:0"><i>⚙️</i><b>Not AI</b><small>follows directions</small></div></div>' + (k ? '<div class="g2stamp">' + btn('gnext', n < 7 ? 'Next gadget!' : 'Drive away!', 'hot') + '</div>' : ''); },
  ok: function () { return (D('sort').n || 0) > 7; }, gemEnd: 1, t: ['After each one ask: "How do you know?" Her reason out loud is the real win.', 'Answers: face unlock AI, light switch no, scoreboard no, map app AI, X-ray machine no, program that reads the X-ray AI, cart no, puppy filter AI.', 'The X-ray pair is the big one. Ask: "Same X-ray. Which part learned?" The machine takes the picture. The program learned from lots of pictures.'] },

{ map: 5, z: 5, time: '3:02', say: function () { return 'Time to get up! Glitch mixed up the things in <b>YOUR house</b> too.'; }, t: ['Get her moving. Stand up with her.'] },
{ z: 5, say: function () { var d = D('hunt'), n = size(d.ok); if (d.no != null) return 'Look again! Does it <b>learn and guess</b>, or just do what you press?'; if (d.at != null && !(d.ok || {})[d.at]) return 'You found it! So… is it <b>AI</b> or <b>not AI</b>?'; if (n > 3) return 'You found ' + n + '! There\'s AI hiding in real life, and now you can spot it.'; if (d.last != null) return HOME[d.last][3] + ' Keep hunting! ' + n + ' of 4.'; return '<b>Find 4 of these in your house!</b> Grab it, point to it, or just name it. Start the rocket timer, then tap what you found.'; },
  art: function () { var d = D('hunt'), o = d.ok || {}; return '<div class="g2hunt"><div class="rk"><span class="ship' + (clock ? ' fly' : '') + '">🚀</span><b id="d2clock">' + (clock ? mmss() : '3:00') + '</b>' + btn('clock:180', clock ? 'Stop' : 'Go go go!', 'hot') + '</div>' + (d.at != null && !o[d.at] ? '<div class="g2stamp"><b class="g2note">' + HOME[d.at][0] + ' ' + HOME[d.at][1] + ' is…</b>' + btn('is:1', '🤖 AI', 'hot') + btn('is:0', '⚙️ Not AI', 'lite') + '</div>' : '') + '<div class="its">' + HOME.map(function (x, k) { return '<button type="button" class="it' + (o[k] ? ' ok' : '') + (d.at === k ? ' on' : '') + '" data-d2="found:' + k + '"><i>' + x[0] + '</i><b>' + x[1] + '</b>' + (o[k] ? tag(x[2]) : '') + '</button>'; }).join('') + '</div></div>'; },
  ok: function () { return size(D('hunt').ok) > 3; }, gemEnd: 1, t: ['She can just name things. She doesn\'t have to show rooms on camera.', 'AI: next-word guesses, voice helper, face unlock, video picks. Not AI: pen, remote buttons, watch or clock, lamp.', 'A phone has both inside. The calculator on it isn\'t AI. The part that guesses her next word is.', 'Found something not on the list? Talk it out together. "Let\'s check" is a great answer.'] },

{ map: 6, z: 6, time: '3:08', say: function () { return 'Oh no! Glitch took <b>all the color</b> out of your notebook! Catch his fibs about AI to bring it back.'; }, t: ['Her whole notebook goes black and gray here. It comes back when she beats Glitch.', 'Act shocked: "Wait, where did all your color go?!"'] },
{ z: 6, who: function () { var d = D('boss'); return d.fb || boss().length === 0 ? '' : 'glitch'; }, say: function () { var d = D('boss'), q = boss(); if (!q.length) return 'YOU BEAT GLITCH! The truth wins! <b>Look! Your color came back!</b>'; var f = FIBS[q[0]]; return d.fb ? (d.fb === 'ok' ? 'DIRECT HIT! ' : 'Glitch tricked us! ') + f[2] : '“' + f[0] + '”'; },
  art: function () { var d = D('boss'), q = boss(), hp = q.length - (d.fb === 'ok' ? 1 : 0); if (!q.length) return '<div class="g2zap lit">' + pic('start') + '<div class="gl">' + glitch('sad', 'big shrink') + '</div></div>'; return '<div class="g2boss"><div class="hp" aria-label="Glitch power">' + FIBS.map(function (x, k) { return '<u class="' + (k < hp ? '' : 'x') + '"></u>'; }).join('') + '</div><div class="arena ' + (d.fb === 'ok' ? 'hit' : '') + '">' + glitch(d.fb === 'ok' || !q.length ? 'sad' : '', 'big' + (q.length ? '' : ' shrink')) + (d.fb === 'ok' && fx ? '<span class="pow">💥</span>' : '') + '</div>' + (!q.length ? '' : d.fb ? btn('bnext', hp ? 'Next round!' : 'Finish him off!', 'hot') : '<div class="g2stamp">' + btn('hit:1', '🛡️ That\'s TRUE', 'good') + btn('hit:0', '⚡ That\'s a FIB!', 'hot') + '</div>') + '</div>'; },
  ok: function () { return !boss().length; }, t: ['Read Glitch\'s lines in the Glitch voice.', 'True: learns from examples, guesses the next word. Everything else is a fib.', 'Missed ones come back around.'] },
{ z: 6, gem: 1, time: '3:13', say: function () { var d = D('real'); return d.won ? (d.won === 2 ? 'It tricked us! That\'s okay. <b>Checking is how we found out.</b> That\'s what smart people do with AI.' : '<b>You caught it!</b> You listened, you thought about it, and you checked. That\'s how you use AI.') : !d.love ? 'Bonus round! Meet the <b>real Claude</b>. Pick something you love, and Claude will use it to talk about AI.' : !d.heard ? '<b>Part 1: Listen.</b> Mrs. Brown is asking Claude to explain AI using <b>' + d.love + '</b>. Listen for the words “examples” and “guess.”' : !d.guess ? '<b>Part 2: Find the fib.</b> We asked Claude to say 3 things. <b>Two are true. One is a fib.</b> Which one is the fib?' : '<b>Part 3: Check it!</b> You said number ' + d.guess + '. Tell Mrs. Brown why. Then we\'ll ask Claude for the answer.'; },
  art: function () { var d = D('real'); if (!d.love) return '<div class="g2asks big">' + LOVES.map(function (x) { return '<button type="button" class="it" data-d2="love:' + x[1] + '"><i>' + x[0] + '</i><b>' + x[1] + '</b></button>'; }).join('') + '</div>';
    var st = d.won ? 4 : d.guess ? 3 : d.heard ? 2 : 1; return '<div class="g2steps">' + ['👂🏾 Listen', '🕵🏾‍♀️ Find the fib', '✅ Check it'].map(function (x, k) { return '<span class="' + (k + 1 < st ? 'did' : k + 1 === st ? 'now' : '') + '">' + x + '</span>'; }).join('') + '</div><div class="g2stamp">' + (d.won ? '<b class="g2note">' + (d.won === 2 ? '🔎 Super checker!' : '🕵🏾‍♀️ Fib catcher!') + '</b>' : !d.heard ? btn('heard', 'I heard it!', 'hot') : !d.guess ? [1, 2, 3].map(function (n) { return btn('guess:' + n, 'Number ' + n, 'lite'); }).join('') : btn('won:1', '🎉 We caught it!', 'hot') + btn('won:2', '😮 It tricked us!', 'lite')) + '</div>' + (d.won ? '' : '<button type="button" class="btn light g2sm" style="align-self:center" data-d2="relove">Pick something else</button>'); },
  ok: function () { return !!D('real').won; }, t: ['Share your Claude window. Part 1: copy prompt 1, paste it, and read the answer together.', 'Part 2: copy prompt 2 and paste it in the same chat. Claude gives 3 sentences and hides one fib. Read them out loud. She picks.', 'Part 3: ask "Why that one?" first. Then copy prompt 3, and Claude tells the answer.', 'If Claude gets something wrong on its own, stop and point it out. That\'s the best lesson there is.', 'Leave out her name and school. Running late? Skip this one. Press Next.'], copy: 1 },

{ map: 7, z: 7, time: '3:17', say: function () { return 'One gem left! The <b>Big Stage</b>. Now YOU become the teacher.'; }, t: ['Ask her grown-up to come over by 3:20.'] },
{ z: 7, say: function () { var d = D('say'), n = size(d.in); return d.no ? 'Ha! “' + esc(d.no) + '” doesn\'t fit there. Try another word!' : n < 3 ? '<b>Drag the words to finish your sign.</b> You know this!' : 'That\'s the whole secret of AI, and it\'s your sign. Pick a color and a sticker!'; },
  art: function () { var d = D('say'), n = size(d.in), slot = function (k) { var v = (d.in || {})[k]; return '<u class="sl' + (v ? ' in' : '') + '" data-drop="s' + k + '">' + (v || '&nbsp;') + '</u>'; }; return '<div class="g2sign" style="background:' + COL[d.c || 0] + '"><span class="stk">' + STICK[d.s || 0] + '</span><h3>AI or Not AI?</h3><p>AI learns from ' + slot(1) + '. Then it makes a ' + slot(2) + '.</p><p>Not AI just follows ' + slot(3) + '.</p><small>by ' + esc(first()) + ', founder of ' + esc(X.biz()) + '</small></div>' + (n < 3 ? '<div class="g2plates">' + TILES.filter(function (t) { return !(d.in || {})[t[1]] || !t[1]; }).map(function (t) { return '<button type="button" class="g2word" data-drag="' + t[0] + '">' + t[0] + '</button>'; }).join('') + '</div>' : '<div class="g2pick">' + COL.map(function (c, k) { return '<button type="button" style="background:' + c + '" data-d2="col:' + k + '" aria-label="Color ' + (k + 1) + '" aria-pressed="' + ((d.c || 0) === k) + '"></button>'; }).join('') + STICK.map(function (c, k) { return '<button type="button" data-d2="stk:' + k + '" aria-pressed="' + ((d.s || 0) === k) + '">' + c + '</button>'; }).join('') + '</div>'); },
  ok: function () { return size(D('say').in) > 2; }, t: ['Ask: "How would YOU say it to a friend?" Her own words beat the sign.'] },
{ z: 7, gem: 1, time: '3:20', go: 'Take a bow!', say: function () { var d = D('air'); return d.n && cam.phase !== 'live' ? 'What a show! The crowd goes wild! 👏🏾👏🏾👏🏾' : !d.here ? 'It\'s <b>showtime</b>, and YOU are the host! Go get your grown-up. <b>We\'ll wait right here.</b>' : !d.rec || needYes() ? 'Hi, grown-up! ' + esc(first()) + ' is about to teach you what AI is. <b>Is it okay if Mrs. Brown records the show?</b>' : clock || cam.phase === 'rec' ? 'You\'re on! Look at your grown-up and teach.' : 'Look at your grown-up and say: <b>“Hey! Are you ready for my show?”</b> Then press start!'; },
  art: function () { var d = D('air'), cue = '<div class="cue">' + [['What is AI?', '🎬'], ['What is NOT AI?', '🔦'], ['Why do we check it?', '🥒']].map(function (x) { return '<span>' + x[1] + ' ' + x[0] + '</span>'; }).join('') + '</div>';
    var box = function (air, red, inner) { return '<div class="g2stage"><div class="air' + (red ? ' on' : '') + '">' + air + '</div>' + inner + '</div>'; }, P = 'style="text-align:center;font-size:17px;line-height:1.5;max-width:520px"';
    var own = d.n && /^(off|saved)$/.test(cam.phase) ? '<label class="g2own">In my own words, AI is…<textarea data-k="mine" rows="2" maxlength="300" placeholder="Talk, type, or let Mrs. Brown type it"' + (locked() && !mine ? ' disabled' : '') + '>' + esc(cur().mine || '') + '</textarea></label>' : '';
    if (!d.n && !d.here) return box('OFF AIR', 0, '<b>🎤</b>' + btn('here', 'My grown-up is here!', 'hot'));
    if (locked() && d.rec !== 'n') return box('WATCHING', 0, '<p ' + P + '>The camera only turns on for the student, on their own screen. Saved shows land in your pipeline, in this student\'s card.</p>') + own;
    if ((!d.rec && !d.n) || needYes()) return box('GROWN-UPS ONLY', 0, '<p ' + P + '>' + yesText() + '</p><label class="g2own" style="max-width:420px">Grown-up\'s name<input id="d2yes" maxlength="80" autocomplete="off" placeholder="Type your first and last name" value="' + esc(yes.name) + '"></label><p ' + P + '><b>🔒 ' + esc(first()) + '\'s face will be blurred before this video is ever posted or shared.</b></p><div class="g2stamp">' + btn('yes:y', 'Yes, record and share, face blurred', 'hot') + btn('yes:p', 'Record it, but keep it private', 'lite') + btn('yes:n', 'No recording, just the show', 'lite') + '</div><p id="d2yesmsg" role="alert" style="font-weight:700;color:var(--bad)"></p>');
    if (d.rec === 'n') return box(clock ? '● THE SHOW IS ON' : 'NOT RECORDING', clock, '<b id="d2clock">' + (clock ? mmss() : d.n ? '🏆' : '1:00') + '</b>' + cue + btn('clock:60', clock ? 'I\'m done!' : d.n ? '↺ Do it again' : '🎬 Start my show!', 'hot')) + own;
    var C = '<div id="d2cam"></div>', ph = cam.phase;
    if (ph === 'ask') return box('CAMERA', 0, '<p ' + P + '>Turning on your camera… If your screen asks, tap <b>Allow</b>.</p>');
    if (ph === 'ready') return box('YOU LOOK GREAT!', 0, C + cue + btn('roll', '🎬 Start my show!', 'hot') + btn('camoff', 'Turn the camera off', 'lite'));
    if (ph === 'count') return box('GET READY', 0, C + cue);
    if (ph === 'rec') return box('● RECORDING <span id="d2clock">' + mmss() + '</span>', 1, C + cue + btn('cut', '⏹ I\'m done!', 'hot'));
    if (ph === 'review') return box('WATCH YOUR SHOW', 0, C + (cam.msg ? '<p role="alert" ' + P + '><b>' + cam.msg + '</b></p>' : '') + '<div class="g2stamp">' + btn('keep', '👍 I love it', 'hot') + btn('camon', '↺ Record another one', 'lite') + '</div><small id="d2sent" role="status">' + sentText() + '</small>');
    if (ph === 'saved') return box('SAVED ✓', 0, '<b>🏆</b><p ' + P + '><span id="d2sent" role="status">' + sentText() + '</span>' + (D('air').rec === 'y' ? '<br>Grown-ups: faces get blurred before anything is posted.' : '') + '</p>' + btn('camon', '↺ Record another one', 'lite')) + own;
    if (ph === 'err') return box('CAMERA', 0, '<p role="alert" ' + P + '>' + cam.msg + '</p><div class="g2stamp">' + btn('camon', 'Try again', 'hot') + btn('yes:n', 'Do the show without recording', 'lite') + '</div>');
    return box(d.rec === 'y' ? 'OKAY TO RECORD' : 'PRIVATE RECORDING', 0, '<b>🎥</b>' + cue + btn('camon', '📷 Turn on my camera', 'hot')) + own; },
  ok: function () { return !!D('air').n; }, t: ['Wait for the grown-up. The grown-up types a name and picks yes, private, or no. The camera can\'t turn on without it.', 'The student\'s own camera records the show. Saved shows land in your pipeline, in the student\'s card under Show recordings.', 'If another app is using the camera, like Google Meet on the same iPad, it may not turn on. Put Meet on a different phone or laptop.', 'Let her open it: "Hey! Are you ready for my show?" Then don\'t talk. Count to five before you help.', 'In the pipeline, tap "Make it ready to post" to blur every face. Watch the blurred copy all the way through before you post.', 'After, ask the grown-up: "What did she teach you?"'] },
{ z: 8, time: '3:27', last: 1, say: function () { return 'You saved Gadget City! When we started, you were brand new to this. Now you can <b>teach it</b>. I\'m so proud of you, ' + first() + '!'; },
  art: function () { return pic('end') + '<div class="g2end"><div class="cert"><i>🏆</i><h3>AI Explorer</h3><b>' + esc(first()) + '</b><span>' + size(cur().gems) + ' of 8 gems 💎</span></div></div>' + (cur().mine ? '<div class="g2quote">“AI is ' + esc(String(cur().mine).replace(/^\s*ai is\s*/i, '')) + '”</div>' : '') + '<div class="g2home"><b>🏠 Home mission:</b> Find 3 things in your house and teach someone which ones are AI.</div>'; }, t: ['Name one thing she explained well today.', 'Copy your notes and send them to Claude for the parent report.'] }
];
function boss() { var d = D('boss'); return d.q || (d.q = FIBS.map(function (x, k) { return k; })); }
function booth(n) { /* the ears land closer to the face with every example */
  var off = n < 0 ? 1 : 1 - n / 6, x = 60 + off * 178, y = 112 + off * 76, r = off * 46;
  return '<div class="g2booth"><svg viewBox="-20 0 340 250" role="img" aria-label="Photo booth picture"><rect x="-20" width="340" height="250" rx="16" fill="#E8F4FB"/><path d="M-20 190H320V250H-20Z" fill="#9BD37A"/><g transform="translate(60 250)"><path d="M-62 0Q-56-74 0-74Q56-74 62 0" fill="#E18498" stroke="#402E2A" stroke-width="4"/></g><g transform="translate(60 118) scale(1.25)">' + face(0) + '</g><g transform="translate(238 200)"><ellipse cy="34" rx="62" ry="9" fill="#0002"/><path d="M-52-30Q0-58 52-30L0 46Z" fill="#FFC94D" stroke="#402E2A" stroke-width="4" stroke-linejoin="round"/><path d="M-54-30Q0-60 54-30" fill="none" stroke="#B5652A" stroke-width="13" stroke-linecap="round"/><circle cx="-14" cy="-18" r="9" fill="#E1483B"/><circle cx="18" cy="-16" r="8" fill="#E1483B"/><circle cx="1" cy="10" r="8" fill="#E1483B"/></g>' +
    (n < 0 ? '' : '<g class="ears" style="transform:translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(1.2)">' + EARS + '</g>') + '</svg>' + (n >= 6 ? '<div class="perf">PERFECT!</div>' : '') + '</div>'; }

/* ---------- sound + voice ---------- */
function quietNow() { return !snd || cam.phase === 'rec' || (locked() && !mine); }
function beep(l, type) { if (quietNow()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); l.forEach(function (n, k) { var o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + k * .1; o.type = type || 'triangle'; o.frequency.value = n; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at + .24); o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + .25); }); } catch (e) {} }
function yay() { beep([523, 659, 784, 1046]); } function nope() { beep([220, 165], 'sawtooth'); } function pop() { beep([660, 880]); }
function party(n) { if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return; var w = document.createElement('div'); w.className = 'g2conf'; w.setAttribute('aria-hidden', 'true'); for (var k = 0, h = ''; k < (n || 40); k++) h += '<i style="left:' + Math.random() * 100 + '%;background:' + CONF[k % 5] + ';animation-delay:' + (Math.random() * .4).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720) + 'deg"></i>'; w.innerHTML = h; document.body.appendChild(w); setTimeout(function () { w.remove(); }, 2600); }
function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\bAI\b/g, 'A.I.'); }
/* Brownie's recorded lines: Bolanle, the Day 1 voice. File assets/day2/voice/<name>.mp3. No student's name is ever recorded.
   Change the words on screen and the line may stop matching; then the device's own voice reads it, like before. */
var VOICE = [
  ["hi", /^Hey .*It's me, Brownie!/],
  ["hi2", /^Hey .*It's me, /],
  ["born", /^Don't know what AI is yet/],
  ["movie", /^First stop/],
  ["tv1", /^This is a plain old remote/],
  ["tv2", /^You pressed/],
  ["tv3", /^See\? It only/],
  ["rec1", /^This one is different/],
  ["rec2", /^Ooh, good one! 2/],
  ["rec3", /^Ooh, good one! 1/],
  ["rec4", /^Hmm, it's thinking/],
  ["rec5", /^Whoa! You never asked/],
  ["rec6", /^You liked 3 different/],
  ["what", /^AI is short for/],
  ["booth", /^Next: the Selfie/],
  ["snap1", /^This puppy filter/],
  ["snap2", /^HA! It put/],
  ["tr1", /^Let's teach it/],
  ["tr2", /^It's learning/],
  ["tr3", /^So close/],
  ["tr4", /^YOU DID IT/],
  ["tr5", /^Oops, that's not a face/],
  ["fl1", /^Now try the phone/],
  ["fl2", /^On\. Off\./],
  ["boss", /^Remember this one/],
  ["cafe", /^I'm hungry/],
  ["ask1", /^Meet two workers/],
  ["ask2", /^They both got it/],
  ["ask3", /^The calculator is stuck/],
  ["ask4", /^Calculators only do/],
  ["pop1", /^Want to know its secret/],
  ["pop2", /^You guessed it/],
  ["pop3", /^That's what a chatbot does/],
  ["pop4", /almost never comes next/],
  ["sn1", /^One more thing/],
  ["sn2", /^Wait a minute/],
  ["sn3", /^Right! It had no idea/],
  ["sn4", /^Hmm, not in this game/],
  ["talks", /^Now you know how AI talks/],
  ["diner", /^The Robot Diner/],
  ["eat0", /^Drag each plate/],
  ["eat1", /^Yum! Now it can tell if a face/],
  ["eat2", /^Yum! Now it can guess when/],
  ["eat3", /^Yum! Now it can guess what you said/],
  ["eat4", /^Yum! Now it can guess the next/],
  ["eat5", /^Yum! Now it can guess what you'll/],
  ["eat6", /^The calculator says no/],
  ["eat7", /^Yuck/],
  ["eat8", /^Everybody's full/],
  ["sort", /^Now you're ready for the Sorting/],
  ["so0", /^Drag each gadget/],
  ["so1", /^Which truck/],
  ["so2", /^Not that truck/],
  ["so3", /^All sorted/],
  ["g1", /It learned from lots of faces\. Then it guesses if/],
  ["g2", /Up is on\. Down is off/],
  ["g3", /A person presses a button/],
  ["g4", /It learned from lots of car trips/],
  ["g5", /The machine just takes the picture/],
  ["g6", /The program learned from lots of X-ray/],
  ["g7", /It's the same math every time/],
  ["g8", /You trained one! It learned what faces/],
  ["house", /^Time to get up/],
  ["h0", /^Find 4 of these/],
  ["h1", /^You found it! So/],
  ["h2", /^Look again/],
  ["h3", /^You found \d/],
  ["i1", /^It only writes/],
  ["i2", /^It learned from lots of writing/],
  ["i3", /^You press it, it does it/],
  ["i4", /^It learned from lots of voices/],
  ["i5", /^It just counts the time/],
  ["i6", /^It learned from lots of faces\. Keep/],
  ["i7", /^On or off\. That's it/],
  ["i8", /^It learned what people like/],
  ["tower", /^Oh no! Glitch took/],
  ["f1", /Yes! You did that at the Selfie Booth/],
  ["f2", /Nope\. People built it/],
  ["f3", /Nope\. It guesses, so it can be wrong/],
  ["f4", /Yes! Just like you popping bubbles/],
  ["f5", /Nope\. It just goes on and off/],
  ["f6", /Nope\. It's a computer program/],
  ["beat", /^YOU BEAT GLITCH/],
  ["c0", /^Bonus round/],
  ["c1", /^Part 1: Listen/],
  ["c2", /^Part 2: Find/],
  ["c3", /^Part 3: Check/],
  ["c4", /^You caught it/],
  ["c5", /^It tricked us/],
  ["stage", /^One gem left/],
  ["s1", /^Drag the words/],
  ["s2", /^That's the whole secret/],
  ["s3", /^Ha! .*doesn't fit/],
  ["w1", /^It's showtime/],
  ["w2", /^Hi, grown-up/],
  ["w3", /^Look at your grown-up/],
  ["w4", /^You're on!/],
  ["w5", /^What a show/],
  ["end", /^You saved Gadget City/]];
/* One player for everything: an iPad only lets a player talk by itself after a tap has started it once. */
var talk = null, talkN = 0;
function hush() { talkN++; if (talk) try { talk.onended = talk.onerror = null; talk.pause(); } catch (e) {} if (buf) { try { buf.onended = null; buf.stop(); } catch (e) {} buf = null; } try { speechSynthesis.cancel(); } catch (e) {} }
function clips(t, who) { if (who === 'glitch') return []; var d = document.createElement('div'); d.innerHTML = t; var x = d.textContent.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim(), pre = /^DIRECT HIT/.test(x) ? ['hit'] : /^Glitch tricked us/.test(x) ? ['miss'] : [], v = VOICE.filter(function (r) { return r[1].test(x); })[0]; return v ? pre.concat(v[0]) : []; }
function speak(t, who) {
  hush(); if (quietNow()) return; var l = clips(t, who), me = talkN;
  if (!l.length) return device(t, who);
  talk = talk || new Audio();
  (function go(k) {
    if (me !== talkN || k >= l.length) return; var bad = false;
    /* first the normal player, then the game's sound player, and only then the device's robot voice */
    function oops(why) {
      if (bad || me !== talkN) return; bad = true;
      bytes(l[k]).then(function (b) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return new Promise(function (y, n) { ac.decodeAudioData(b, y, n); }); })
        .then(function (b) { if (me !== talkN) return; var n = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination); n.onended = function () { go(k + 1); }; n.start(); buf = n; })
        .catch(function (e) { if (me !== talkN) return; if (X.demo()) X.toast('Backup voice: ' + why + ' / ' + (e && (e.name || e.message))); if (!k) device(t, who); });
    }
    talk.onended = function () { go(k + 1); }; talk.onerror = function () { oops('file'); }; talk.src = clipUrl(l[k]); var pr = talk.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name !== 'AbortError') oops(e.name); });
  })(0);
}
/* NB_CLIPS is only in the practice preview, where sound files can't load on their own. The real site uses the files. */
var made = {}, buf = null;
function raw(id) { var s = atob(window.NB_CLIPS[id]), a = new Uint8Array(s.length); for (var k = 0; k < s.length; k++) a[k] = s.charCodeAt(k); return a; }
function clipUrl(id) { return !window.NB_CLIPS ? 'assets/day2/voice/' + id + '.mp3' : made[id] || (made[id] = URL.createObjectURL(new Blob([raw(id)], { type: 'audio/mpeg' }))); }
function bytes(id) { return window.NB_CLIPS ? Promise.resolve(raw(id).buffer) : fetch(clipUrl(id)).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }); }
function device(t, who) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(plain(t)), v = speechSynthesis.getVoices().filter(function (x) { return /^en-US/.test(x.lang); }), p = [/(premium|enhanced|natural)/i, /Ava|Zoe|Allison/, /Samantha|Google US English/].reduce(function (a, r) { return a || v.filter(function (x) { return r.test(x.name) && !/\b(Guy|Evan|Nathan|Tom|Andrew|Brian|Christopher|Eric|Roger|Steffan)\b/.test(x.name); })[0]; }, null) || v[0]; if (p) u.voice = p; u.lang = 'en-US'; u.rate = .97; u.pitch = who === 'glitch' ? .5 : 1; speechSynthesis.speak(u); } catch (e) {} }

/* ---------- teacher side ---------- */
function love() { return D('real').love || 'sneakers'; }
function P1() { return 'Explain what AI is to a 5th grader who is brand new to it. Use ' + love() + ' as the example. Say how AI learns from lots of examples and then makes a guess. Keep it under 80 words.'; }
function P2() { return 'Now we\'re playing Catch the Fib. Using ' + love() + ', give us 3 short sentences about how AI works, numbered 1, 2 and 3. Make 2 of them true and 1 of them false. Use easy words for a 5th grader. Don\'t tell us which one is false yet. Wait for our guess.'; }
function P3() { var g = D('real').guess; return (g ? 'We think number ' + g + ' is the fib.' : 'We made our guess.') + ' Which one was it? Tell us why it\'s false and how we could check it ourselves. Keep it under 60 words.'; }
function mk() { return 'nb_d2_marks_' + first(); }
function marks() { try { return JSON.parse(localStorage.getItem(mk())) || {}; } catch (e) { return {}; } }
function notes() { var m = marks(), d = s.d; return 'Session 2 notes, ' + first() + ' (Save Gadget City)\n' + STOPS.map(function (x, n) { return x[1] + ' (' + x[2] + '): ' + (m[n] || 'not marked'); }).join('\n') + '\nSorting, first try: ' + ((d.sort && d.sort.first) || 0) + ' of 8\nGems: ' + size(s.gems) + ' of 8\nGrown-up\'s answer on recording: ' + ({ y: 'yes, okay to share with faces blurred', p: 'record but keep PRIVATE, do not share', n: 'NO recording' }[(d.air || {}).rec] || 'not asked') + '\nIn her own words, AI is: ' + (s.mine || 'not written down'); }
function tBox(q) {
  if (!teach()) return '';
  var z = Math.min(q.z, 7), m = marks(), c = cur(), tm = ''; for (var k = c.i; k >= 0 && !tm; k--) tm = SC[k].time || '';
  if (!showNotes) return '<button type="button" class="btn light g2sm" data-d2="notes">🍎 My notes</button>';
  var h = '<div class="teachbox g2t"><div class="r"><b>🍎 Teacher talking points · ' + tm + '</b><button type="button" class="tchip" data-d2="notes">Hide</button></div>';
  if (X.demo()) h += '<small>Practice copy. Hide these notes before you share your screen.</small><div class="r"><button type="button" class="tchip" data-d2="over">↺ Start this game over</button></div>';
  else h += '<small>' + (play4 ? 'You\'re playing for the student. What you do saves.' : mine ? 'You\'re playing ahead. Their screen doesn\'t move. The student is at: ' + (SC[s.i].z < 0 ? 'the story' : SC[s.i].last ? 'the end' : STOPS[SC[s.i].z][1]) + '.' : 'You\'re watching live. It updates about every 5 seconds. Tap anything to play ahead.') + '</small><div class="r">' + (mine ? '<button type="button" class="tchip" data-d2="backto">Go to the student</button>' : '') + '<button type="button" class="tchip" data-d2="play4">' + (play4 ? '✓ Stop playing for them' : 'Play for student') + '</button></div>';
  h += (q.t || []).length ? '<ul>' + q.t.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
  if (q.copy) h += '<div class="r"><button type="button" class="tchip" data-d2="copy:1">Copy prompt 1</button><button type="button" class="tchip" data-d2="copy:2">Copy prompt 2</button><button type="button" class="tchip" data-d2="copy:4">Copy prompt 3</button></div>' + (D('real').love ? '<small>All 3 prompts match her pick: <b>' + esc(love()) + '</b>.</small>' : '<small>Let her pick first. The prompts fill in with her pick.</small>');
  h += '<label>Jump to <select id="d2jump"><option value="0">The story</option>' + SC.map(function (x, n) { return x.map != null ? '<option value="' + n + '"' + (q.z === x.z ? ' selected' : '') + '>' + STOPS[x.map][1] + '</option>' : x.last ? '<option value="' + n + '"' + (q.last ? ' selected' : '') + '>The end</option>' : ''; }).join('') + '</select></label>';
  if (q.z >= 0) h += q.last ? '<div class="r"><button type="button" class="tchip" data-d2="copy:3">Copy my notes</button></div>' : '<div class="r"><small>How did she do here?</small>' + ['On her own', 'One hint', 'I told her'].map(function (x) { return '<button type="button" class="tchip' + (m[z] === x ? ' on' : '') + '" data-d2="mark:' + x + '">' + x + '</button>'; }).join('') + '</div>';
  return h + '</div>';
}

/* ---------- screen ---------- */
function val(f) { return typeof f === 'function' ? f() : f; }
function ready(q) { return teach() || !q.ok || q.ok(); }
function draw() {
  var box = $('lessonBox'); if (!box || !s) return; if (root.parentNode !== box) { box.innerHTML = ''; box.appendChild(root); } var el = root;
  var c = cur(), q = SC[c.i] || SC[0], who = val(q.who), say = q.say(), fin = !q.ok || q.ok(), scr = c.i + '', key = scr + (who || '');
  var won = (q.gem || q.gemEnd) && fin && !c.gems[q.z]; if (won) c.gems[q.z] = 1; /* a gem the moment the stop is done */
  var n8 = size(c.gems), name = q.z < 0 ? 'Save Gadget City' : q.last ? 'You saved Gadget City!' : q.map != null ? STOPS[q.z][1] : STOPS[q.z][2];
  el.innerHTML = '<style>' + CSS + '</style><div id="d2" class="lesson g2">' + tBox(q) +
    '<div class="lbar"><span style="font-weight:700;font-size:14px;white-space:nowrap">' + (q.z < 0 ? 'Start' : q.last ? 'Done!' : 'Stop ' + (q.z + 1) + ' of 8') + '</span><div class="track" role="progressbar" aria-label="Lesson progress" aria-valuenow="' + n8 + '" aria-valuemin="0" aria-valuemax="8"><div style="width:' + n8 / 8 * 100 + '%"></div></div><span class="coins">' + n8 + ' of 8 💎</span></div>' +
    '<div class="' + (lastScr === scr ? '' : 'rise') + ' g2col"><div class="kicker">' + (q.z < 0 || q.last ? 'Session 2 · AI or Not AI' : 'Stop ' + (q.z + 1) + ' · ' + STOPS[q.z][1]) + '</div><h1>' + name + '</h1>' +
    '<div class="g2row"><button type="button" class="btn light g2sm" data-d2="again">🔊 Read to me</button><button type="button" class="btn light g2sm" data-d2="snd" aria-pressed="' + !snd + '">' + (snd ? 'Turn sound off' : 'Turn sound on') + '</button></div>' +
    '<div class="comic"><div class="say"><div class="av ' + (who === 'glitch' ? 'gl1' : 'hp') + '">' + (who === 'glitch' ? glitch() : '') + '</div><div class="bub' + (who === 'glitch' ? ' bad' : '') + '"><span class="who">' + (who === 'glitch' ? 'Glitch' : esc(pal())) + '</span><span aria-live="polite">' + say + '</span></div></div>' +
    '<div class="g2in">' + (q.map != null ? pic(PLACE[q.map]) : q.art()) + '</div></div>' +
    (q.last && c.done ? '' : btn('next', q.last ? 'Finish! ⭐' : q.map != null ? 'Let\'s go!' : q.go || 'Next', 'go', ready(q) ? '' : ' disabled').replace('class="btn ', 'class="g2next btn ' + (fin && q.ok ? 'pulse ' : ''))) +
    (c.i ? '<button type="button" class="btn light g2sm" data-d2="back">← Back</button>' : '') + '</div><span id="d2save" class="savestate bad" role="status"></span></div>';
  lastScr = scr; fx = ''; lights(c.i === 1 || (q.z === 6 && !q.copy && boss().length > 0));
  camMount();
  if (say !== lastSaid) { lastSaid = say; if (!/^(ask|count|rec|err)$/.test(cam.phase)) speak(say, who); } /* never talk over a recording */
  if (won) { yay(); party(60); touch(); }
  if (D('rec', { l: [] }).l.length > 2 && !c.d.rec.out && !think) think = setTimeout(function () { think = null; var r = cur() && cur().d.rec; if (!r || r.l.length < 3 || !on()) return; r.out = 1; fx = 'pop'; yay(); party(30); draw(); touch(); }, 1600);
}

/* "Lights out!" in the story and Glitch Tower: the WHOLE notebook goes black and gray. In the tower it stays that way until she beats him, then her own color comes back (asked by Raeven, Dec 18, 2026).
   Nothing about her notebook's style is saved or changed. It also clears itself if she leaves the page. */
var dark = null, opening = null;
function lights(off) {
  var h = document.documentElement;
  if (off) { if (dark) return; h.style.transition = 'filter 1.8s ease'; h.style.filter = 'grayscale(1) brightness(.82) contrast(1.08)'; beep([400, 300, 200, 120], 'sawtooth'); dark = setInterval(function () { if (!on()) lights(false); }, 400); }
  else if (dark) { clearInterval(dark); dark = null; h.style.filter = 'grayscale(0) brightness(1) contrast(1)'; setTimeout(function () { if (!dark) { h.style.filter = ''; h.style.transition = ''; } }, 2000); }
}

/* ---------- show camera (asked by Raeven, Dec 18, 2026) ----------
   The grown-up says yes FIRST, every time the page opens. Dec 19, 2026: a show is sent by itself the moment recording stops (nobody has to press
   Save), a copy waits on this device until Mrs. Brown has it, and anything left over is sent the next time any notebook opens here.
   Saved shows go to a private folder (student-shows). Only Mrs. Brown can watch them, in the pipeline. */
var cam = { phase: 'off', msg: '', pct: 0, stream: null, rec: null, parts: [], blob: null, url: '', el: null, secs: 0 }, yes = { name: '', kind: '', at: '' }, SHOWMAX = 120;
function needYes() { var d = D('air'); return !locked() && !yes.kind && (cam.ask || (!d.n && (d.rec === 'y' || d.rec === 'p'))); }
function yesText() { var f = esc(first()); return 'I\'m ' + f + '\'s parent or guardian. Mrs. Brown may record this show and use it to <b>promote The AI Lab</b> on her website, social media and materials for schools. <b>' + f + '\'s face will always be blurred</b>, and so will mine if I\'m in it. Our voices may be heard. ' + f + '\'s full name and school will never be shown. The video goes to Mrs. Brown as soon as recording stops. I can change my mind any time by telling Mrs. Brown.'; }
function privText() { return 'I\'m ' + first() + '\'s parent or guardian. Mrs. Brown may record this show and keep it private for class. It may NOT be shared or used to promote The AI Lab. The video goes to Mrs. Brown as soon as recording stops.'; }
function camStop() { if (cam.timer) { clearInterval(cam.timer); cam.timer = null; } if (cam.rec && cam.rec.state !== 'inactive') { cam.rec.onstop = null; try { cam.rec.stop(); } catch (e) {} } cam.rec = null; if (cam.stream) cam.stream.getTracks().forEach(function (x) { x.stop(); }); cam.stream = null; }
function camClear(ph) {
  if (cam.phase === 'rec' && cam.rec && cam.rec.state !== 'inactive') { /* leaving mid-show: finish the file and send what was filmed */
    var R = cam.rec, P = cam.parts, w = who(), sec = cam.secs, id = cam.sid; cam.rec = null; cam.sid = ''; R.onstop = function () { mail(new Blob(P, { type: /webm/.test(R.mimeType || '') ? 'video/webm' : 'video/mp4' }), sec, w, id); }; try { R.stop(); } catch (e) {}
  }
  camStop(); cam.run = (cam.run || 0) + 1; if (cam.url) URL.revokeObjectURL(cam.url); cam.url = ''; cam.blob = null; cam.parts = []; cam.msg = ''; cam.pct = 0; cam.el = null; cam.phase = ph || 'off'; }
function camBusy() { return cam.phase !== 'off' && cam.phase !== 'saved'; }
function camMount() { var b = $('d2cam'); if (!b || !cam.el) return; if (cam.el.parentNode !== b) b.appendChild(cam.el); if (!cam.el.controls) { var p = cam.el.play(); if (p && p.catch) p.catch(function () {}); } }
function camEl(live) { var v = document.createElement('video'); v.setAttribute('playsinline', ''); v.playsInline = true; v.className = 'g2cam' + (live ? ' mir' : ''); if (live) { v.muted = true; v.autoplay = true; v.srcObject = cam.stream; } else { v.controls = true; v.preload = 'metadata'; v.src = cam.url; } v.setAttribute('aria-label', live ? 'Your camera' : 'Your show'); return v; }
function camFail(m) { camClear('err'); cam.msg = m; draw(); }
async function camOn() {
  if (locked()) return; if (!yes.kind) { camClear('off'); cam.ask = true; return draw(); } hush(); camClear('ask'); var me = cam.run; draw();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return camFail('This browser can\'t record here. Open the notebook in Safari or Chrome.');
  try {
    var st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: true, noiseSuppression: true } });
    if (me !== cam.run || !on()) { st.getTracks().forEach(function (x) { x.stop(); }); return; }
    cam.stream = st; cam.el = camEl(true); cam.phase = 'ready'; draw();
  } catch (e) {
    if (me !== cam.run) return; var n = e && e.name;
    camFail(n === 'NotAllowedError' || n === 'SecurityError' ? 'The camera is blocked. Tap the <b>aA</b> or lock picture by the web address, allow the <b>camera and microphone</b>, then try again.' : n === 'NotReadableError' || n === 'AbortError' ? 'Another app is using the camera, maybe Google Meet. Turn off the camera there, then try again.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'I can\'t find a camera and microphone on this device.' : 'The camera didn\'t turn on. Try again.');
  }
}
function camRoll() {
  if (cam.phase !== 'ready') return; hush(); cam.phase = 'count'; draw(); var n = 3, me = cam.run;
  var show = function () { var b = $('d2cam'); if (!b) return; var o = b.querySelector('.g2three') || b.appendChild(document.createElement('div')); o.className = 'g2three'; o.textContent = n; beep([520]); };
  show(); cam.timer = setInterval(function () { if (me !== cam.run || !on()) return camClear('off'); n--; if (n > 0) return show(); clearInterval(cam.timer); cam.timer = null; camRec(); }, 1000);
}
function camRec() {
  var ty = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (x) { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } })[0], me = cam.run;
  try { cam.rec = new MediaRecorder(cam.stream, Object.assign({ videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 }, ty ? { mimeType: ty } : {})); } catch (e) { return camFail('This browser can\'t record here. Open the notebook in Safari or Chrome.'); }
  var bits = cam.parts = []; cam.rec.ondataavailable = function (e) { if (e.data && e.data.size) { bits.push(e.data); if (cam.parts === bits && cam.phase === 'rec' && cam.parts.length % 4 === 0) keepPart(); } };
  cam.rec.onstop = function () {
    if (me !== cam.run) return; var kind = /webm/.test(cam.rec.mimeType || ty || '') ? 'video/webm' : 'video/mp4', b = new Blob(cam.parts, { type: kind }); cam.rec = null; camStop();
    if (!b.size) return camFail('That one didn\'t record. Let\'s try again.');
    cam.blob = b; cam.url = URL.createObjectURL(b); cam.el = camEl(false); cam.phase = 'review'; cam.msg = ''; D('air').n = 1; mail(b, cam.secs); draw(); touch();
  };
  if (cam.stream.getTracks().some(function (x) { return x.readyState === 'ended'; })) return camFail('The camera turned off. Let\'s try again.');
  cam.stream.getTracks().forEach(function (x) { x.onended = camCut; });
  cam.sid = newId(); left = 0; cam.phase = 'rec'; cam.t0 = Date.now(); cam.rec.start(1000); draw();
  cam.timer = setInterval(function () { if (me !== cam.run) return; if (!on()) return camClear('off'); left = cam.secs = Math.round((Date.now() - cam.t0) / 1000); var x = $('d2clock'); if (x) x.textContent = mmss(); if (left >= SHOWMAX) camCut(); }, 500);
}
function camCut() { if (cam.phase !== 'rec' || !cam.rec) return; cam.secs = Math.max(1, Math.round((Date.now() - cam.t0) / 1000)); clearInterval(cam.timer); cam.timer = null; if (cam.rec.state !== 'inactive') cam.rec.stop(); }
/* The outbox. Each show is written to this device first, then sent, then cleared. No internet, a closed page or a refresh can't lose it. */
var out = { last: '', pct: 0, busy: false, mem: [], t: null };
function sentText() { return out.last === 'ok' ? 'Mrs. Brown has your show ✓' : out.last === 'wait' ? 'Your show is safe on this device. It sends by itself when the Wi-Fi is back.' : 'Sending your show to Mrs. Brown… ' + out.pct + '%'; }
function sentShow() { var e = $('d2sent'); if (e) e.textContent = sentText(); }
function box0(mode, fn) { return new Promise(function (ok, no) { var q; try { q = indexedDB.open('ailab-shows', 1); } catch (e) { return no(e); } q.onupgradeneeded = function () { q.result.createObjectStore('out', { keyPath: 'id' }); }; q.onerror = function () { no(q.error); }; q.onsuccess = function () { var db = q.result, t, g; try { t = db.transaction('out', mode); g = fn(t.objectStore('out')); } catch (e) { db.close(); return no(e); } t.oncomplete = function () { db.close(); ok(g && g.result); }; t.onerror = t.onabort = function () { db.close(); no(t.error); }; }; }); }
function newId() { return Date.now() + '-' + Math.random().toString(36).slice(2, 8); }
/* Every few seconds while the camera rolls, so even a closed page leaves Mrs. Brown what was filmed so far. */
async function keepPart() {
  var id = cam.sid, ty = /webm/.test((cam.rec && cam.rec.mimeType) || '') ? 'video/webm' : 'video/mp4', b = new Blob(cam.parts, { type: ty }), row = { id: id, code: X.code(), type: ty, secs: Math.max(1, cam.secs), promo: yes.kind === 'y', name: yes.name, text: yes.kind === 'y' ? plainText(yesText()) : privText(), at: Date.now() };
  try { row.buf = await b.arrayBuffer(); if (cam.sid === id && cam.phase === 'rec') await box0('readwrite', function (o) { return o.put(row); }); } catch (e) {}
}
function who() { return { code: X.code(), promo: yes.kind === 'y', name: yes.name, text: yes.kind === 'y' ? plainText(yesText()) : privText(), ok: !!yes.kind }; }
async function mail(blob, secs, w, id) {
  w = w || who(); if (!w.ok || !blob || !blob.size) return;
  var it = { id: id || cam.sid || newId(), code: w.code, type: /webm/.test(blob.type) ? 'video/webm' : 'video/mp4', secs: Math.max(1, secs || 1), promo: w.promo, name: w.name, text: w.text, at: Date.now() };
  if (!id) cam.sid = ''; out.last = ''; out.pct = 0; out.now = it.id; it.blob = blob; out.mem.push(it);
  try { var buf = await blob.arrayBuffer(); await box0('readwrite', function (o) { return o.put({ id: it.id, code: it.code, type: it.type, secs: it.secs, promo: it.promo, name: it.name, text: it.text, at: it.at, buf: buf }); }); } catch (e) {}
  post();
}
async function post() {
  if (out.busy) return; out.busy = true; clearTimeout(out.t); var left = 0, seen = {};
  try {
    var L = out.mem.slice(), D1 = []; try { D1 = await box0('readonly', function (o) { return o.getAll(); }) || []; } catch (e) {}
    L.forEach(function (x) { seen[x.id] = 1; }); D1.forEach(function (x) { if (!seen[x.id] && x.id !== cam.sid) { x.blob = new Blob([x.buf], { type: x.type }); L.push(x); } });
    for (var i = 0; i < L.length; i++) {
      var x = L[i], mine1 = x.id === out.now;
      try {
        var r = await X.rpc('nb_show_start', { p_code: x.code, p_lesson: 'day2', p_mime: x.type, p_bytes: x.blob.size, p_secs: x.secs, p_promo: x.promo, p_name: x.name, p_text: x.text });
        if (!r.ok) throw new Error(r.error); await camPut(r.path, x.blob, mine1); r = await X.rpc('nb_show_done', { p_code: x.code, p_id: r.id }); if (!r.ok) throw new Error(r.error);
        out.mem = out.mem.filter(function (m) { return m.id !== x.id; }); try { await box0('readwrite', function (o) { return o.delete(x.id); }); } catch (e) {}
        if (mine1) { out.last = 'ok'; sentShow(); if (on()) { D('air').saved = 1; touch(); } }
      } catch (e) { left++; if (mine1) { out.last = 'wait'; sentShow(); } }
    }
  } finally { out.busy = false; }
  if (left || out.mem.length) out.t = setTimeout(post, left ? 20000 : 100);
}
function camPut(path, blob, show) { return new Promise(function (ok, no) { var q = new XMLHttpRequest(); q.open('POST', X.store.url + '/storage/v1/object/student-shows/' + path); q.setRequestHeader('apikey', X.store.key); q.setRequestHeader('Authorization', 'Bearer ' + X.store.key); q.setRequestHeader('Content-Type', blob.type); q.upload.onprogress = function (e) { if (show && e.lengthComputable) { out.last = ''; out.pct = Math.min(99, Math.round(e.loaded / e.total * 100)); sentShow(); } }; q.onload = function () { q.status < 300 ? ok() : no(new Error('up ' + q.status)); }; q.onerror = function () { no(new Error('net')); }; q.send(blob); }); }
window.addEventListener('online', post); setTimeout(post, 3000);
function camSave() { if (cam.phase !== 'review') return; if (cam.el) try { cam.el.pause(); } catch (e) {} camClear('saved'); yay(); party(60); draw(); touch(); }
function plainText(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent; }

/* ---------- playing ---------- */
function startPlay() { if (locked() && !mine) mine = JSON.parse(JSON.stringify(s)); }
function drop(id, to) {
  startPlay(); var c = cur(), q = SC[c.i], d; sel = '';
  if (q.z === 1) { d = D('train'); d.no = 0; if (TRAY[id][1]) { (d.got = d.got || {})[id] = 1; fx = 'gulp'; pop(); if (size(d.got) > 5) { yay(); party(50); } } else { d.no = 1; nope(); } }
  else if (q.z === 3) { d = D('feed'); d.no = ''; if (to === id) { (d.ate = d.ate || {})[id] = 1; d.last = id; fx = 'gulp'; pop(); if (size(d.ate) > 4) party(40); } else { d.no = to; nope(); } }
  else if (q.z === 4) return load(+to);
  else if (q.z === 7) { d = D('say'); d.no = ''; var t = TILES.filter(function (x) { return x[0] === id; })[0]; if (t[1] && 's' + t[1] === to) { (d.in = d.in || {})[t[1]] = id; pop(); if (size(d.in) > 2) { yay(); party(40); } } else { d.no = id; nope(); } }
  draw(); touch();
}
function load(v) { var d = D('sort'), g = GADG[d.n || 0]; if (!g || d.fb === 'ok') return; if (v === g[2]) { if (d.fb !== 'no') { d.first = (d.first || 0) + 1; d.st = (d.st || 0) + 1; } else d.st = 0; d.fb = 'ok'; fx = 'pop'; yay(); if (d.st > 2) party(24); } else { d.fb = 'no'; d.st = 0; fx = 'shake'; nope(); } draw(); touch(); }
function move(n) { var c = cur(); c.i = Math.max(0, Math.min(SC.length - 1, n)); stopClock(); if (cam.phase !== 'off') camClear('off'); sel = ''; fx = ''; draw(); touch(); var bx = $('lessonBox'); if (bx) bx.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function stopClock() { clearInterval(clock); clock = null; }
function mmss() { return Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); }
function copy(t) { navigator.clipboard.writeText(t).then(function () { X.toast('Copied ✓'); }, function () { X.toast('Copy didn\'t work. Press and hold to copy.'); }); }
function click(e) {
  var dr = e.target.closest('[data-drag]'), dp = e.target.closest('[data-drop]');
  if (!on()) return; if (justDragged) { justDragged = false; return; }
  if (dr && !dr.disabled) { var was = sel; sel = was === dr.dataset.drag ? '' : dr.dataset.drag; document.querySelectorAll('#d2 [data-drag]').forEach(function (x) { x.classList.toggle('sel', sel !== '' && x.dataset.drag === sel); }); document.querySelectorAll('#d2 [data-drop]').forEach(function (x) { x.classList.toggle('want', sel !== ''); }); beep([440]); return; }
  if (dp && sel !== '') return drop(sel, dp.dataset.drop);
  var b = e.target.closest('[data-d2]'); if (!b || b.disabled) return;
  var p = b.dataset.d2.split(':'), k = p[0], v = p[1], n = +v, d;
  if (k === 'snd') { snd = !snd; if (!snd) hush(); draw(); if (snd) speak(lastSaid); return; }
  if (k === 'again') { speak(lastSaid, document.querySelector('#d2 .gl1') ? 'glitch' : ''); return; }
  if (k === 'notes') { showNotes = !showNotes; return draw(); }
  if (k === 'copy') return copy(n === 1 ? P1() : n === 2 ? P2() : n === 4 ? P3() : notes());
  if (k === 'mark') { var m = marks(); m[Math.min(SC[cur().i].z, 7)] = v; try { localStorage.setItem(mk(), JSON.stringify(m)); } catch (x) {} return draw(); }
  if (k === 'over' && X.demo()) { var rv = s.rev; stopClock(); s = fresh(); s.rev = rv; mine = null; sel = ''; camClear('off'); lastSaid = lastScr = ''; draw(); touch(); return; }
  if (k === 'play4') { if (play4 && dirty) save(false); play4 = !play4; mine = null; return draw(); }
  if (k === 'backto') { mine = null; return draw(); }
  startPlay(); var c = cur(), q = SC[c.i];
  if (k === 'next') { if (q.last) { c.done = true; yay(); party(120); draw(); if (!locked()) save(true).then(function (y) { if (y) X.toast('Saved to your notebook ✓'); }); return; } if (!ready(q)) return; pop(); return move(c.i + 1); }
  if (k === 'back') return move(c.i - 1);
  if (k === 'ch') { d = D('tv'); d.ch = n; (d.seen = d.seen || {})[n] = 1; fx = 'pop'; beep([300 + n * 60]); }
  else if (k === 'like') { d = D('rec', { l: [] }); if (d.l.length > 2) return; var at = d.l.indexOf(n); if (at >= 0) d.l.splice(at, 1); else d.l.push(n); pop(); }
  else if (k === 'recagain') c.d.rec = { l: [] };
  else if (k === 'snap') { D('snap').n = 1; fx = 'pop'; beep([1200, 300, 220]); }
  else if (k === 'torch') { d = D('torch'); d.n = (d.n || 0) + 1; beep([d.n % 2 ? 700 : 350]); }
  else if (k === 'ask') { d = D('ask'); d.q = n; (d.seen = d.seen || {})[n] = 1; fx = 'pop'; beep(n ? [180, 523, 784] : [440, 523]); }
  else if (k === 'pop') { d = D('pop'); var P = POPS[d.n || 0]; if (n === P[2]) { d.no = ''; d.n = (d.n || 0) + 1; yay(); party(d.n > 2 ? 50 : 14); } else { d.no = P[1][n]; nope(); } }
  else if (k === 'snacka') { D('snack').a = 1; fx = 'pop'; beep([523, 330]); }
  else if (k === 'snackb') { D('snack').b = v; yay(); }
  else if (k === 'load') return load(n);
  else if (k === 'gnext') { d = D('sort'); d.n = (d.n || 0) + 1; d.fb = ''; fx = 'slide'; pop(); if (d.n > 7) party(60); }
  else if (k === 'found') { d = D('hunt'); d.at = n; d.no = null; if ((d.ok || {})[n]) d.last = n; pop(); }
  else if (k === 'is') { d = D('hunt'); if (HOME[d.at][2] === n) { (d.ok = d.ok || {})[d.at] = 1; d.last = d.at; d.no = null; d.at = null; yay(); party(16); } else { d.no = d.at; nope(); } }
  else if (k === 'hit') { d = D('boss'); d.fb = FIBS[boss()[0]][1] === n ? 'ok' : 'no'; fx = 'pop'; if (d.fb === 'ok') { beep([160, 120, 660, 880], 'square'); party(16); } else nope(); }
  else if (k === 'bnext') { d = D('boss'); var f = boss().shift(); if (d.fb === 'no') d.q.push(f); d.fb = ''; if (!d.q.length) { yay(); party(110); } else pop(); }
  else if (k === 'love') { D('real').love = v; pop(); }
  else if (k === 'heard') { D('real').heard = 1; pop(); }
  else if (k === 'guess') { D('real').guess = n; pop(); }
  else if (k === 'relove') { c.d.real = {}; pop(); }
  else if (k === 'won') { D('real').won = n; yay(); party(50); }
  else if (k === 'col') { D('say').c = n; pop(); }
  else if (k === 'stk') { D('say').s = n; pop(); }
  else if (k === 'here') { D('air').here = 1; yay(); }
  else if (k === 'yes') {
    var nm = $('d2yes') ? $('d2yes').value.trim().replace(/\s+/g, ' ') : '';
    if (v !== 'n' && nm.length < 3) { $('d2yesmsg').textContent = 'Please type the grown-up\'s name first.'; $('d2yes').focus(); return; }
    camClear('off'); cam.ask = false; yes = v === 'n' ? { name: '', kind: '', at: '' } : { name: nm, kind: v, at: Date.now() }; D('air').rec = v; pop(); if (v !== 'n') { draw(); touch(); camOn(); return; }
  }
  else if (k === 'camon') { camOn(); return; }
  else if (k === 'camoff') camClear('off');
  else if (k === 'roll') { camRoll(); return; }
  else if (k === 'cut') { camCut(); return; }
  else if (k === 'keep') { camSave(); return; }
  else if (k === 'clock') {
    if (clock) { stopClock(); if (n === 60) { D('air').n = 1; yay(); party(90); } }
    else { left = n; beep([440, 660]); clock = setInterval(function () { left--; var x = $('d2clock'); if (!x || !on()) return stopClock(); x.textContent = mmss(); if (left < 6 && left > 0) beep([700]); if (left <= 0) { stopClock(); yay(); if (n === 60) { D('air').n = 1; party(90); touch(); } draw(); } }, 1000); }
  } else return;
  draw(); touch();
}
/* drag with a finger or mouse; tapping a piece and then a spot does the same thing */
var dg = null;
function down(e) { if (!on() || e.button) return; var b = e.target.closest('[data-drag]'); justDragged = false; if (!b || b.disabled) return; dg = { b: b, x: e.clientX, y: e.clientY, id: e.pointerId, go: false }; }
function over(x, y) { var t = null; document.querySelectorAll('#d2 [data-drop]').forEach(function (z) { var r = z.getBoundingClientRect(); if (x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14) t = z; }); return t; }
function mv(e) { if (!dg || e.pointerId !== dg.id) return; var dx = e.clientX - dg.x, dy = e.clientY - dg.y; if (!dg.go && Math.hypot(dx, dy) < 8) return; dg.go = true; dg.b.classList.add('drag'); dg.b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.08) rotate(' + Math.max(-12, Math.min(12, dx / 20)) + 'deg)'; var t = over(e.clientX, e.clientY); document.querySelectorAll('#d2 [data-drop]').forEach(function (z) { z.classList.toggle('over', z === t); }); e.preventDefault(); }
function up(e) { if (!dg || e.pointerId !== dg.id) return; var g = dg; dg = null; if (!g.go) return; justDragged = true; setTimeout(function () { justDragged = false; }, 60); g.b.classList.remove('drag'); g.b.style.transform = ''; document.querySelectorAll('#d2 .over').forEach(function (z) { z.classList.remove('over'); }); var t = e.type === 'pointerup' && over(e.clientX, e.clientY); if (t) drop(g.b.dataset.drag, t.dataset.drop); }
document.addEventListener('pointerdown', down); document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
root.addEventListener('click', click);
root.addEventListener('keydown', function (e) { if (on() && (e.key === 'Enter' || e.key === ' ') && e.target.matches('#d2 div[role=button]')) { e.preventDefault(); e.target.click(); } });
root.addEventListener('change', function (e) { if (e.target.id === 'd2jump' && on()) { startPlay(); move(+e.target.value); } });
root.addEventListener('input', function (e) { if (on() && e.target.dataset.k === 'mine') { startPlay(); cur().mine = e.target.value; touch(); } });

/* ---------- saving (same rules as every lesson) ---------- */
function state(t, bad) { var e = $('d2save'); if (e) { e.textContent = bad ? t : ''; } }
function touch() { if (locked()) return; dirty = true; clearTimeout(timer); timer = setTimeout(function () { save(false); }, 900); }
async function save(fin) {
  clearTimeout(timer); if (!s || !X.code() || locked()) return false;
  var bad = X.priv(s.mine || ''); if (bad) { state('Not saved: take out ' + bad + '.', true); return false; }
  s.rev = (+s.rev || 0) + 1; var sent = JSON.stringify(s); dirty = false;
  try {
    var r = await X.rpc('nb_save_lesson', { p_code: X.code(), p_lesson: 'day2', p_state: JSON.parse(sent), p_completed: !!fin });
    if (!r.ok) { dirty = true; state(X.errText(r), true); return false; }
    var D0 = data(); if (!D0) return true; D0.lessons = D0.lessons || {}; var was = D0.lessons.day2 && D0.lessons.day2.completed_at;
    D0.lessons.day2 = { state: JSON.parse(sent), completed_at: was || (fin ? new Date().toISOString() : null) }; state(''); return true;
  } catch (e) { dirty = true; state('No internet. Keep playing! It saves when Wi-Fi is back.', true); clearTimeout(timer); timer = setTimeout(function () { save(fin); }, 5000); return false; }
}
async function pull() {
  if (!on()) { clearInterval(sync); sync = null; return; }
  if (document.hidden || dirty || dg || clock || camBusy()) return; var a = document.activeElement; if (a && /TEXTAREA|SELECT/.test(a.tagName)) return;
  try { var d = await X.rpc('nb_open', { p_code: X.code() }); if (!d.ok || dirty || dg || camBusy() || !on()) return; var l = d.lessons && d.lessons.day2; if (l && l.state && (+l.state.rev || 0) > (+s.rev || 0)) { data().lessons.day2 = l; s = norm(l.state); draw(); } } catch (e) {}
}
function flush() { if (cam.phase === 'rec') camClear('off'); if (s && dirty) save(false); }
window.addEventListener('pagehide', flush); window.addEventListener('online', flush);

/* Only what the games need. Colors are the notebook's own (--brown, --accent, --edge...). */
var CSS = '.g2{max-width:720px;-webkit-user-select:none;user-select:none}.g2 button{touch-action:manipulation}.g2 button:disabled{cursor:default}.g2 i{font-style:normal}.g2 h1{font-size:32px;line-height:1.1}.g2 p{margin:0}.g2 .g2col{display:flex;flex-direction:column;gap:14px}.g2 .g2row{display:flex;flex-wrap:wrap;gap:8px}.g2 .g2sm{align-self:flex-start;min-height:44px;padding:6px 16px;font-size:15px}.g2 .g2next{min-height:52px;font-size:17px}.g2 .bub{flex:1;max-width:none;font-size:18px;-webkit-user-select:text;user-select:text}.g2 .bub.bad{background:#FFF1C9}.g2 .av{flex:0 0 72px;height:72px;overflow:hidden}.g2 .av.hp{background:url(assets/day2/brownie.jpg) center/cover no-repeat}.g2 .av.gl1{background:#FFF1C9}.g2 .gl1 svg{width:62px}.g2 .g2in{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}.g2 .panelvid.off{filter:grayscale(1) brightness(.6)}.g2 .g2zap{position:relative;width:100%;display:grid;place-items:center}.g2 .g2zap .gl{position:absolute;animation:pop .5s ease both}.g2 .g2glitch.big{height:190px;max-width:70vw;display:block}.g2 .g2zap.lit .panelvid{animation:g2lit 1.6s both}@keyframes g2lit{0%,30%{filter:grayscale(1) brightness(.6)}}.g2 .g2hero{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}.g2 .g2gemrow{display:flex;gap:8px;font-size:clamp(22px,4vw,30px)}.g2 .bob{animation:g2bob 2.4s ease-in-out infinite}@keyframes g2bob{50%{transform:translateY(-6px)}}.g2 .g2tag{display:inline-block;border-radius:999px;border:2px solid var(--brown);padding:2px 12px;font-weight:700;font-size:14px;line-height:1.4}.g2 .g2tag.ai{background:#E7F4EC}.g2 .g2tag.no{background:#FFE9D6}.g2 .g2stamp{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.g2 .g2stamp>.g2tag{font-size:20px;padding:5px 20px;animation:pop .35s both}.g2 .g2note{background:#FFF1C9;border:2px dashed var(--brown);border-radius:14px;padding:8px 14px;font-size:17px}.g2 .gulp{animation:pop .4s}.g2 .slide{animation:rise .4s both}.g2 .g2tvrow{display:flex;gap:18px;align-items:center;justify-content:center;width:100%}.g2 .g2tv{flex:1;min-width:0;background:var(--brown);border-radius:18px;padding:12px}.g2 .scr{aspect-ratio:16/9;width:100%;border-radius:10px;background:#E8F4FB;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:18px}.g2 .scr i{font-size:64px;line-height:1.1}.g2 .g2remote{background:#CFC6BC;border:3px solid var(--brown);border-radius:24px;padding:16px 14px;display:grid;grid-template-columns:repeat(2,52px);gap:10px}.g2 .g2remote button{height:52px;border-radius:50%;border:3px solid var(--brown);background:#FFFDF8;font-size:20px;font-weight:700}.g2 .g2remote button:active{background:var(--accent)}.g2 .g2posters{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:100%}.g2 .g2poster{position:relative;border:2px solid var(--edge);border-radius:14px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:15px;line-height:1.2;background:#fff}.g2 .g2poster i{font-size:44px;line-height:1.15}.g2 .g2poster em{position:absolute;top:-8px;right:-4px;font-size:22px;font-style:normal}.g2 .g2poster.c0{background:#FFE9D6}.g2 .g2poster.c1{background:#E7F4EC}.g2 .g2poster.c2{background:#FFF1F3}.g2 .g2poster.c3{background:#E8F4FB}.g2 .g2poster.on{border-color:var(--brown);box-shadow:3px 3px 0 var(--accent)}.g2 .think .g2poster.on{animation:g2bob .6s infinite}.g2 .think .g2poster:not(.on){opacity:.4}.g2 .g2rec{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center}.g2 .from{display:flex;gap:8px}.g2 .from span{font-size:40px;border-radius:14px;padding:4px 8px;border:2px dashed var(--edge)}.g2 .from .hit{border:2px solid var(--brown);background:#FFF1C9}.g2 .arr{font-size:30px}.g2 .g2poster.win{background:#FFF1C9;border:3px solid var(--brown);min-width:160px;box-shadow:4px 4px 0 var(--blush)}.g2 .g2poster.win em{position:static;font-size:13px}.g2 .g2learn{width:100%;text-align:center;display:flex;flex-direction:column;gap:8px}.g2 .g2learn .hand{font-size:28px}.g2 .g2learn h3{font-size:26px;line-height:1.15}.g2 .g2learn p{font-size:17px;line-height:1.5}.g2 .vs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:4px}.g2 .vs>div{border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:16px;line-height:1.35}.g2 .vs i{font-size:46px;line-height:1.15}.g2 .vs .no{background:#FFE9D6}.g2 .vs .yes{background:#E7F4EC}.g2 .vs .g2tag{margin-top:auto}.g2 .g2booth{position:relative;flex:1;min-width:0;width:100%;max-width:400px;border:3px solid var(--brown);border-radius:14px;overflow:hidden}.g2 .g2booth svg{display:block;width:100%;max-height:270px}.g2 .ears{transition:transform .7s cubic-bezier(.3,1.6,.5,1)}.g2 .perf{position:absolute;right:10px;top:10px;background:#E7F4EC;border:2px solid var(--brown);border-radius:999px;padding:4px 14px;font-weight:700;animation:pop .4s}.g2 .g2train{display:flex;gap:14px;align-items:stretch;justify-content:center;width:100%}.g2 .g2brain{width:180px;flex:none;background:#FFF7F2;border:2px dashed var(--accent);border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:16px;padding:12px;text-align:center}.g2 .g2brain span{font-size:56px;line-height:1}.g2 .bar{width:100%;height:12px}.g2 .bar i{display:block;height:100%;background:var(--accent);border-radius:999px;transition:width .4s}.g2 .over{background:#FFF1C9!important;outline:3px solid var(--accent)}.g2 .want{outline:3px dashed var(--accent);outline-offset:2px}.g2 .g2tray,.g2 .g2plates{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.g2 .g2pic,.g2 .gone{width:64px;height:64px;border-radius:14px}.g2 .g2pic{border:2px solid var(--brown);background:#fff;font-size:36px;padding:2px;display:grid;place-items:center;box-shadow:3px 3px 0 var(--blush)}.g2 .g2pic svg{width:100%}.g2 .gone{border:2px dashed var(--edge)}.g2 [data-drag]{touch-action:none;cursor:grab}.g2 [data-drag].sel{outline:3px solid var(--accent);outline-offset:2px}.g2 .drag{z-index:9;position:relative;cursor:grabbing;pointer-events:none;transition:none;box-shadow:0 12px 20px rgba(64,46,42,.3)}.g2 .ph{position:relative;width:150px;height:210px;border-radius:24px;background:var(--brown);display:grid;place-items:center}.g2 .ph button{width:104px;height:104px;border-radius:50%;border:3px solid #fff;background:#CFC6BC;font-size:18px;font-weight:700;z-index:1}.g2 .ph button i{display:block;font-size:38px;line-height:1.1}.g2 .lit .ph button{background:#FFD54A;box-shadow:0 0 0 14px #FFF1C9}.g2 .g2duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%}.g2 .wk{background:#FFFDF8;border:2px solid var(--edge);border-radius:14px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}.g2 .calc{height:1.1em;width:auto;display:inline-block;vertical-align:middle}.g2 .hd{font-size:48px;line-height:1}.g2 .lcd{font:700 26px/1.2 ui-monospace,Menlo,monospace;background:#E7F4EC;border:2px solid var(--brown);border-radius:10px;width:100%;text-align:right;padding:8px 12px}.g2 .wk.bad .lcd{background:var(--badbg);color:var(--bad)}.g2 .sp{background:#FFF7F2;border:2px solid var(--brown);border-radius:14px;padding:10px 12px;width:100%;min-height:56px;line-height:1.4}.g2 .wk .g2tag{margin-top:auto}.g2 .g2asks{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.g2 .g2sent{background:#FFF1C9;border-radius:6px;padding:12px 24px;font-family:Fraunces,Georgia,serif;font-size:clamp(24px,4vw,32px);font-weight:800;text-align:center}.g2 .g2sent u,.g2 .g2done u{text-decoration-color:var(--accent);text-decoration-thickness:4px}.g2 .g2bubs{display:flex;gap:16px;min-height:150px;align-items:center;justify-content:center;flex-wrap:wrap}.g2 .g2bubs button{width:124px;height:124px;border-radius:50%;border:3px solid var(--brown);background:#E8F4FB;font-size:18px;font-weight:700;animation:g2fl 3s ease-in-out infinite}.g2 .g2bubs .b1{background:var(--accent-soft);animation-delay:-1s}.g2 .g2bubs .b2{background:#FFF1C9;animation-delay:-2s}@keyframes g2fl{50%{transform:translateY(-14px)}}.g2 .g2done{background:#F3FAEF;border:2px dashed #9BD37A;border-radius:16px;padding:16px 24px;text-align:center;display:flex;flex-direction:column;gap:6px;font-size:18px;width:100%}.g2 .g2done i{font-size:42px;line-height:1.1}.g2 .g2done b{font-size:21px}.g2 .g2chat{width:100%;display:flex;flex-direction:column;gap:10px;min-height:120px;font-size:17px;line-height:1.5}.g2 .g2chat>div{border:2px solid var(--brown);border-radius:16px;padding:10px 14px;max-width:84%}.g2 .g2chat .me{align-self:flex-end;background:var(--blush)}.g2 .g2chat .ai{align-self:flex-start;background:#FFF7F2}.g2 .g2eat{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}.g2 .mon{border:2px solid var(--brown);border-radius:14px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:15px;line-height:1.2;text-align:center;min-height:126px;background:#FFE9D6}.g2 .mon.c0{background:#FFF1C9}.g2 .mon.c1{background:#F7F1EA}.g2 .mon.c2{background:#E8F4FB}.g2 .mon.c3{background:#FFF1F3}.g2 .mon.full{background:#E7F4EC}.g2 .ey{display:flex;gap:10px}.g2 .ey u{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle,#402E2A 0 36%,#fff 38%);border:2px solid var(--brown)}.g2 .mo{background:#FFFDF8;border:2px solid var(--brown);border-radius:8px 8px 26px 26px;width:72px;height:48px;display:grid;place-items:center;font-size:27px}.g2 .g2plate{border:2px solid var(--brown);border-radius:999px;background:#fff;padding:6px 18px;font-size:15px;display:flex;flex-direction:column;align-items:center;box-shadow:3px 3px 0 var(--blush)}.g2 .g2plate i{font-size:22px;line-height:1.2}.g2 .g2sort{display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:12px;width:100%;align-items:stretch}.g2 .trk{position:relative;border:3px solid var(--brown);border-radius:14px;min-height:170px;padding:8px 8px 22px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:20px;line-height:1.2;cursor:pointer;margin-bottom:16px}.g2 .trk i{font-size:44px;line-height:1.1}.g2 .trk small{font-size:14px}.g2 .trk.ai{background:#E7F4EC}.g2 .trk.no{background:#FFE9D6}.g2 .trk:before,.g2 .trk:after{content:"";box-sizing:border-box;position:absolute;bottom:-18px;width:32px;height:32px;border-radius:50%;background:#CFC6BC;border:8px solid var(--brown)}.g2 .trk:before{left:14%}.g2 .trk:after{right:14%}.g2 .belt{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}.g2 .gad{width:100%;flex:1;min-height:150px;border:2px solid var(--brown);border-radius:14px;background:#fff;box-shadow:4px 4px 0 var(--blush);font-size:18px;line-height:1.25;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}.g2 .gad i{font-size:60px;line-height:1.1}.g2 .cnt{background:var(--blush);border-radius:999px;padding:5px 14px;font-size:14px;font-weight:700}.g2 .g2hunt{display:flex;flex-direction:column;gap:12px;width:100%}.g2 .rk{background:#FFF1C9;border-radius:14px;padding:10px 16px;display:flex;align-items:center;justify-content:center;gap:16px}.g2 .rk>b,.g2 .g2stage>b{font-family:Fraunces,Georgia,serif;font-size:34px;line-height:1;font-weight:800}.g2 .ship{font-size:36px}.g2 .fly{animation:wiggle .4s infinite}.g2 .its{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.g2 .it{border:2px solid var(--edge);border-radius:14px;background:#fff;padding:8px 6px;font-size:15px;line-height:1.2;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:104px}.g2 .it i{font-size:36px;line-height:1.1}.g2 .it.on{border-color:var(--brown);background:#FFF1C9}.g2 .it.ok{background:#E7F4EC;border-color:#2E7D4F}.g2 .it .g2tag{font-size:12px;padding:0 8px}.g2 .big .it{width:132px}.g2 .g2boss{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}.g2 .hp{display:flex}.g2 .g2boss .hp{gap:6px;width:min(380px,90%)}.g2 .hp u{flex:1;height:14px;border-radius:999px;border:2px solid var(--brown);background:var(--accent)}.g2 .hp .x{background:#EADFD2;border-color:var(--edge)}.g2 .arena{position:relative}.g2 .hit svg{animation:shake .3s 2}.g2 .pow{pointer-events:none;position:absolute;inset:0;display:grid;place-items:center;font-size:110px;animation:g2pow .6s both}@keyframes g2pow{from{transform:scale(.2)}70%{opacity:1}to{transform:scale(1.3);opacity:0}}.g2 .shrink{animation:g2shr 1.4s both}@keyframes g2shr{to{transform:translateY(-120px) scale(.1) rotate(720deg);opacity:0}}.g2 .g2sign{position:relative;border:3px solid var(--brown);border-radius:18px;padding:20px 24px;width:100%;text-align:center;font-size:clamp(18px,3vw,22px);line-height:1.8;box-shadow:6px 6px 0 var(--blush)}.g2 .g2sign h3{font-size:clamp(26px,4vw,34px);line-height:1.2}.g2 .g2sign small{font-size:15px}.g2 .stk{position:absolute;right:8px;top:2px;font-size:40px;transform:rotate(12deg)}.g2 .sl{display:inline-block;min-width:110px;border-radius:10px;border:2px dashed var(--brown);background:#FFFDF8;text-decoration:none;padding:0 10px;font-weight:700}.g2 .sl.in{border-style:solid}.g2 .g2word{border:2px solid var(--brown);border-radius:999px;background:#fff;font-size:18px;font-weight:700;min-height:48px;padding:8px 20px;box-shadow:3px 3px 0 var(--blush)}.g2 .g2pick{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.g2 .g2pick button{width:46px;height:46px;border-radius:50%;border:2px solid var(--edge);background:#fff;font-size:22px;padding:0}.g2 .g2pick [aria-pressed=true]{border-color:var(--brown);box-shadow:0 0 0 3px var(--accent)}.g2 .g2stage{width:100%;border-radius:14px;background:#FFF1C9;display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px}.g2 .g2stage .cur{display:none}.g2 .g2stage>b{font-size:52px}.g2 .air{background:#FFFDF8;color:var(--muted);border-radius:999px;padding:4px 16px;font-weight:700;font-size:15px}.g2 .air.on{background:#C62828;color:#fff}.g2 .cue{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.g2 .cue span{background:#fff;border:2px solid var(--brown);border-radius:999px;padding:5px 12px;font-size:15px;font-weight:600}.g2 .g2steps{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.g2 .g2steps span{border:2px solid var(--edge);border-radius:999px;background:#fff;padding:6px 14px;font-weight:700;font-size:15px}.g2 .g2steps .now{border-color:var(--brown);background:#FFF1C9}.g2 .g2steps .did{background:#E7F4EC}.g2 .g2own input{width:100%;border-radius:12px;border:2px solid var(--edge);padding:12px 14px;background:#FFFDF8;font-size:17px;user-select:text;-webkit-user-select:text}.g2 #d2cam{position:relative;width:100%;max-width:560px;border-radius:14px;overflow:hidden;background:var(--brown);line-height:0}.g2 .g2cam{width:100%;max-height:56vh;object-fit:contain;background:var(--brown)}.g2 .g2cam.mir{transform:scaleX(-1)}.g2 .g2three{position:absolute;inset:0;display:grid;place-items:center;font:800 120px/1 Fraunces,Georgia,serif;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.6)}.g2 .g2own{font-weight:700;font-size:15px;width:100%;display:flex;flex-direction:column;gap:8px}.g2 .g2own textarea{width:100%;border-radius:12px;border:2px solid var(--edge);padding:12px 14px;background:#FFFDF8;user-select:text;-webkit-user-select:text}.g2 .g2end{width:100%}.g2 .cert{background:#FFF1C9;border-radius:14px;padding:16px;text-align:center;display:flex;flex-direction:column;gap:2px}.g2 .cert i{font-size:44px;line-height:1.1}.g2 .cert h3{font-size:28px}.g2 .cert b{font-size:20px}.g2 .g2quote{font-family:Fraunces,Georgia,serif;font-weight:800;font-size:20px;text-align:center}.g2 .g2home{width:100%;background:#F3FAEF;border:2px dashed #9BD37A;border-radius:16px;padding:14px 16px;line-height:1.5}.g2conf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:99}.g2conf i{position:absolute;top:-20px;width:11px;height:15px;border-radius:3px;animation:g2fall 1.9s ease-in both}@keyframes g2fall{to{transform:translateY(110vh) rotate(var(--r))}}.g2 .g2t{display:flex;flex-direction:column;gap:8px;margin:0}.g2 .g2t ul{margin:0;padding-left:18px}.g2 .g2t .r{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between}.g2 .g2t select{border:1.5px solid var(--edge);background:#fff;border-radius:999px;padding:4px 10px;min-height:36px;font-size:14px}@media(max-width:700px){.g2 .comic{padding:14px}.g2 .av{flex-basis:56px;height:56px}.g2 .gl1 svg{width:48px}.g2 .bub{font-size:17px}.g2 .g2tvrow{flex-direction:column}.g2 .g2tv{width:100%}.g2 .g2remote{grid-template-columns:repeat(6,1fr);gap:6px;padding:8px;width:100%}.g2 .g2remote button{width:auto;height:44px;padding:0;border-radius:14px}.g2 .g2posters{grid-template-columns:repeat(2,1fr)}.g2 .g2poster i{font-size:34px}.g2 .g2train{flex-direction:column;gap:10px}.g2 .g2brain{width:100%;flex-direction:row;flex-wrap:wrap;padding:8px}.g2 .g2brain span{font-size:34px}.g2 .g2booth svg{max-height:190px}.g2 .g2pic,.g2 .gone{width:54px;height:54px;font-size:30px}.g2 .g2tray{gap:8px}.g2 .hd{font-size:36px}.g2 .wk{font-size:15px;padding:10px}.g2 .lcd{font-size:18px}.g2 .g2bubs{gap:8px;min-height:130px}.g2 .g2bubs button{width:88px;height:88px;font-size:15px;padding:2px}.g2 .g2eat{gap:6px}.g2 .mon{min-height:112px;font-size:13px;padding:6px 2px}.g2 .mo{width:58px;height:40px;font-size:22px}.g2 .g2plate{padding:5px 12px;font-size:14px}.g2 .g2sort{grid-template-columns:1fr 1fr}.g2 .belt{grid-column:1/-1;grid-row:1}.g2 .gad{min-height:120px}.g2 .gad i{font-size:46px}.g2 .trk{min-height:112px}.g2 .trk i{font-size:30px}.g2 .its{grid-template-columns:repeat(2,1fr)}.g2 .it{min-height:84px}.g2 .from span{font-size:30px}}';

return {
  /* Dec 18: ask for the newest saved place BEFORE drawing. It used to draw an old place (like Lights out) and jump 5 seconds later. */
  start: async function () {
    var me = opening = {}, box = $('lessonBox'); clearInterval(sync); if (dark) lights(false);
    if (!(s && dirty)) { if (box) box.innerHTML = '<p class="hand" role="status" style="font-size:26px">Opening your game…</p>';
      try { var r = await Promise.race([X.rpc('nb_open', { p_code: X.code() }), new Promise(function (y) { setTimeout(y, 4000); })]); if (r && r.ok && data()) { data().lessons = data().lessons || {}; if (r.lessons && r.lessons.day2) data().lessons.day2 = r.lessons.day2; else delete data().lessons.day2; } } catch (e) {}
      if (me !== opening || !X.here() || !$('lessonBox')) return; s = norm(saved()); if (s.i < 3 && !locked()) s.i = 0; /* the opening story always plays from the start */ }
    mine = null; lastSaid = lastScr = ''; draw(); sync = setInterval(pull, 5000); },
  draw: draw, flush: flush,
  reset: function () { flush(); lights(false); hush(); camClear('off'); cam.ask = false; yes = { name: '', kind: '', at: '' }; opening = null; root.innerHTML = ''; root.remove(); clearTimeout(think); think = null; s = null; mine = null; play4 = false; sel = ''; clearInterval(sync); stopClock(); },
  steps: function () { var st = saved() || {}, g = st.v === 4 ? st.gems : {}; return STOPS.map(function (x, n) { return [x[1] + ': ' + x[2], !!g[n]]; }); }
};
};
