/* Makes a show recording ready to post (asked by Raeven, Dec 18, 2026). Used only in the pipeline, on Mrs. Brown's computer.
   One pass: finds every face, covers it with a small soft blur, cuts long pauses, and stacks the video for a vertical post
   (Mrs. Brown or a stage picture on top, the student on the bottom), then adds an end card.
   SAFE SIDE: a face it loses stays covered, and if it sees no face for half a second the student's whole panel is blurred.
   A person must still watch the copy before posting. opt = { top: File or null, title: text, max: seconds } */
window.blurShow = async function (blob, onStep, opt) {
  'use strict';
  opt = opt || {}; var say = onStep || function () {}, root = document.baseURI, base = new URL('assets/facefinder/', root).href, W9 = 1080, H9 = 1920, PH = 960;
  say(0, 'Getting the face finder ready…');
  if (!window.FaceDetection) await new Promise(function (y, n) { var s = document.createElement('script'); s.src = base + 'face_detection.js'; s.onload = y; s.onerror = function () { n(new Error('The face finder did not load.')); }; document.head.appendChild(s); });
  var AC = new (window.AudioContext || window.webkitAudioContext)(); await AC.resume();
  var fd = new window.FaceDetection({ locateFile: function (f) { return base + f; } }), found = [], urls = [];
  fd.setOptions({ model: 'short', minDetectionConfidence: 0.35 }); fd.onResults(function (r) { found = r.detections || []; }); await fd.initialize();
  function vid(b, mute) { var v = document.createElement('video'), u = URL.createObjectURL(b); urls.push(u); v.playsInline = true; v.preload = 'auto'; v.muted = !!mute; v.src = u; return new Promise(function (y, n) { v.onloadeddata = function () { y(v); }; v.onerror = function () { n(new Error(mute ? 'Your top video did not open. Try an MP4 or MOV.' : 'This browser can\'t open the video.')); }; }); }
  function pic(p) { return new Promise(function (y) { var i = new Image(); i.onload = function () { y(i); }; i.onerror = function () { y(null); }; i.src = new URL(p, root).href; }); }
  var v = await vid(blob), top = opt.top ? await vid(opt.top, true) : null, stage = await pic('assets/day2/10-big-stage.jpg'), logo = await pic('assets/logo-cream.png');
  try { await Promise.all([document.fonts.load('700 60px Fraunces'), document.fonts.load('700 40px "Public Sans"')]); } catch (e) {}

  /* 1. where the talking is: long pauses get cut */
  var dur = isFinite(v.duration) && v.duration > 0 ? v.duration : 0, segs = [], max = opt.max || 45;
  try {
    var au = await AC.decodeAudioData(await blob.arrayBuffer()), ch = au.getChannelData(0), n = Math.round(au.sampleRate * 0.05), lv = []; if (!dur) dur = au.duration;
    for (var i = 0; i + n <= ch.length; i += n) { var q = 0; for (var j = i; j < i + n; j += 4) q += ch[j] * ch[j]; lv.push(Math.sqrt(q / (n / 4))); }
    var lim = Math.max(0.006, lv.slice().sort(function (a, b) { return a - b; })[Math.floor(lv.length * 0.95)] * 0.12);
    lv.forEach(function (x, k) { if (x < lim) return; var a = k * 0.05, s = segs[segs.length - 1]; if (s && a - s[1] < 0.9) s[1] = a + 0.05; else segs.push([a, a + 0.05]); });
    segs = segs.filter(function (s) { return s[1] - s[0] > 0.25; }).map(function (s) { return [Math.max(0, s[0] - 0.25), Math.min(dur, s[1] + 0.35)]; });
  } catch (e) { segs = []; }
  if (!dur) dur = 120;
  if (segs.reduce(function (a, s) { return a + s[1] - s[0]; }, 0) < 3) segs = [[0, dur]];
  var left = max, keep = []; segs.forEach(function (s) { if (left < 0.5) return; var e = Math.min(s[1], s[0] + left); keep.push([s[0], e]); left -= e - s[0]; });
  var total = keep.reduce(function (a, s) { return a + s[1] - s[0]; }, 0), before = 0;

  /* 2. the faces */
  var k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2;
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var src = cv(W, H), sx = src.getContext('2d', { willReadFrequently: true }), face = cv(W, H), ox = face.getContext('2d'), S = Math.min(W, H), zoom = cv(S, S), zx = zoom.getContext('2d', { willReadFrequently: true });
  var tiny = cv(Math.max(8, Math.round(W / 34)), Math.max(8, Math.round(H / 34))), tx = tiny.getContext('2d'), soft = cv(W, H), fx = soft.getContext('2d');
  var tracks = [], lastFace = -9, look = null, stats = { frames: 0, full: 0, most: 0, secs: 0, cuts: keep.length };
  async function seek() { /* whole picture first; if no face, look closer at square pieces */
    found = []; await fd.send({ image: src });
    if (found.length) return found.map(function (d) { var b = d.boundingBox; return { x: b.xCenter * W, y: b.yCenter * H, w: b.width * W, h: b.height * H }; });
    var spots = W === H ? [] : W > H ? [0, (W - S) / 2, W - S].map(function (x) { return [x, 0]; }) : [0, (H - S) / 2, H - S].map(function (y) { return [0, y]; });
    if (look) spots.unshift([Math.max(0, Math.min(W - S, look.x - S / 2)), Math.max(0, Math.min(H - S, look.y - S / 2))]);
    for (var i = 0; i < spots.length; i++) { var p = spots[i]; zx.drawImage(src, p[0], p[1], S, S, 0, 0, S, S); found = []; await fd.send({ image: zoom }); if (found.length) return found.map(function (d) { var b = d.boundingBox; return { x: p[0] + b.xCenter * S, y: p[1] + b.yCenter * S, w: b.width * S, h: b.height * S }; }); }
    return [];
  }
  async function blurFrame(t) {
    sx.drawImage(v, 0, 0, W, H); var got = await seek();
    tracks.forEach(function (q) { q.hit = false; });
    got.forEach(function (b) {
      var n = { x: b.x, y: b.y - b.h * 0.1, rx: b.w * 0.6, ry: b.h * 0.76, t: t, hit: true }; /* hairline to chin, cheek to cheek */
      var m = tracks.filter(function (q) { return !q.hit && Math.hypot(q.x - n.x, q.y - n.y) < Math.max(q.ry, n.ry) * 2; })[0];
      if (m) { m.rx = Math.max(n.rx, m.rx * 0.93); m.ry = Math.max(n.ry, m.ry * 0.93); m.x = n.x; m.y = n.y; m.t = t; m.hit = true; } else tracks.push(n);
    });
    tracks = tracks.filter(function (q) { return t - q.t < 1.5 && t >= q.t - 0.5; });
    if (got.length) lastFace = t;
    ox.drawImage(src, 0, 0); tx.imageSmoothingEnabled = true; tx.drawImage(src, 0, 0, tiny.width, tiny.height);
    stats.frames++; stats.most = Math.max(stats.most, got.length);
    var big = tracks.slice().sort(function (a, b) { return b.rx - a.rx; })[0];
    if (big) look = look ? { x: look.x + (big.x - look.x) * 0.12, y: look.y + (big.y - look.y) * 0.12 } : { x: big.x, y: big.y };
    if (!got.length && (t - lastFace > 0.5 || t < lastFace)) { stats.full++; ox.drawImage(tiny, 0, 0, W, H); return; }
    fx.globalCompositeOperation = 'source-over'; fx.clearRect(0, 0, W, H);
    tracks.forEach(function (q) { var g, e = 1 + Math.max(0, t - q.t) * 1.2; fx.save(); fx.translate(q.x, q.y); fx.scale(q.rx * e, q.ry * e); g = fx.createRadialGradient(0, 0, 0.9, 0, 0, 1.08); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(0, 0, 1.08, 0, 7); fx.fill(); fx.restore(); });
    fx.globalCompositeOperation = 'source-in'; fx.imageSmoothingEnabled = true; fx.drawImage(tiny, 0, 0, W, H); ox.drawImage(soft, 0, 0);
  }

  /* 3. the stacked post */
  var out = cv(W9, H9), g = out.getContext('2d');
  function cover(im, w, h, y, cx, cy) { var s = Math.max(W9 / w, PH / h), sw = W9 / s, sh = PH / s, x0 = Math.max(0, Math.min(w - sw, cx - sw / 2)), y0 = Math.max(0, Math.min(h - sh, cy - sh / 2)); g.drawImage(im, x0, y0, sw, sh, 0, y, W9, PH); }
  function title() {
    var s = String(opt.title || '').trim(); if (!s) return; var z = 62; g.font = '700 ' + z + 'px Fraunces, Georgia, serif'; while (z > 34 && g.measureText(s).width > W9 - 200) { z -= 2; g.font = '700 ' + z + 'px Fraunces, Georgia, serif'; }
    var w = Math.min(W9 - 60, g.measureText(s).width + 90), h = z + 56; g.fillStyle = '#402E2A'; g.beginPath(); if (g.roundRect) g.roundRect((W9 - w) / 2, PH - h / 2, w, h, h / 2); else g.rect((W9 - w) / 2, PH - h / 2, w, h); g.fill(); g.fillStyle = '#F5EADC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, W9 / 2, PH + 3, W9 - 120);
  }
  function post() {
    g.fillStyle = '#402E2A'; g.fillRect(0, 0, W9, H9);
    if (top) cover(top, top.videoWidth, top.videoHeight, 0, top.videoWidth / 2, top.videoHeight * 0.4); else if (stage) cover(stage, stage.width, stage.height, 0, stage.width / 2, stage.height / 2);
    var c = look || { x: W / 2, y: H / 2 }; cover(face, W, H, PH, c.x, c.y + H * 0.06); title();
  }
  function end() {
    g.fillStyle = '#402E2A'; g.fillRect(0, 0, W9, H9); if (logo) { var lw = 560, lh = lw * logo.height / logo.width; g.drawImage(logo, (W9 - lw) / 2, 700 - lh / 2, lw, lh); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F5EADC'; g.font = '700 110px Fraunces, Georgia, serif'; g.fillText('The AI Lab', W9 / 2, 1120); g.font = '600 40px "Public Sans", sans-serif'; g.fillText('Faces blurred to protect our students', W9 / 2, 1230);
  }
  function wait(ms) { return new Promise(function (y) { setTimeout(y, ms); }); }
  function next() { return new Promise(function (y) { if (document.hidden) setTimeout(y, 60); else requestAnimationFrame(y); }); }
  async function jump(t) { if (Math.abs(v.currentTime - t) < 0.05) return; await new Promise(function (y) { v.onseeked = y; v.currentTime = t; }); }
  var dst = AC.createMediaStreamDestination(); AC.createMediaElementSource(v).connect(dst); /* heard in the post, silent in the room */
  await jump(keep[0][0]); await blurFrame(keep[0][0]); post();
  var st = out.captureStream(30); dst.stream.getAudioTracks().forEach(function (a) { st.addTrack(a); });
  var ty = ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0], rec = new MediaRecorder(st, { mimeType: ty, videoBitsPerSecond: Math.min(6000000, Math.floor(42 * 8e6 / (total + 4))), audioBitsPerSecond: 128000 }), parts = [];
  rec.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
  var done = new Promise(function (y) { rec.onstop = y; }), hid = 0;
  try {
    if (top) { top.loop = true; await top.play(); }
    for (var z = 0; z < keep.length; z++) {
      var a = keep[z][0], b = keep[z][1];
      if (z) { rec.pause(); if (top) top.pause(); v.pause(); await jump(a); tracks = []; lastFace = -9; await blurFrame(a); post(); if (top) await top.play(); rec.resume(); } else rec.start(1000);
      await v.play();
      while (!v.ended && v.currentTime < b) { if (document.hidden) hid++; await blurFrame(v.currentTime); post(); say(Math.min(98, Math.round((before + v.currentTime - a) / total * 100)), 'Blurring faces and building your post…'); await next(); }
      before += b - a;
    }
    v.pause(); if (top) top.pause(); for (var f = 0; f < 18; f++) { end(); await wait(100); }
  } finally { if (rec.state !== 'inactive') rec.stop(); await done; st.getTracks().forEach(function (x) { x.stop(); }); urls.forEach(function (u) { URL.revokeObjectURL(u); }); AC.close(); try { fd.close(); } catch (e) {} }
  if (hid > 5) throw new Error('The tab was hidden while it worked. Keep it open and try again.');
  if (!stats.most) throw new Error('It couldn\'t find a face, so the whole video came out blurry. Send the original to Claude to fix.');
  stats.secs = total + 1.8;
  return { blob: new Blob(parts, { type: /webm/.test(ty) ? 'video/webm' : 'video/mp4' }), stats: stats };
};
