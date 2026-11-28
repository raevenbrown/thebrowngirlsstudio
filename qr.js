/* qr.js — tiny QR code maker for the "Show to class" screen.
   Runs fully in the page: the link never leaves the browser (no QR website).
   Byte mode, error-correction level M, versions 1–10 (up to ~213 characters),
   best mask picked by the standard penalty rules. Follows ISO/IEC 18004.
   Use: BGQR.svg('https://...', { quiet: 4 }) -> '<svg ...>' string. */
(function (root) {
  'use strict';
  // Level M block layout per version: [ec codewords per block, [[blocks, data codewords], ...]]
  var EC_M = [null,
    [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]],
    [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var REMAINDER = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];

  function utf8(s) {
    if (root.TextEncoder) return Array.prototype.slice.call(new TextEncoder().encode(s));
    return unescape(encodeURIComponent(s)).split('').map(function (c) { return c.charCodeAt(0); });
  }
  function dataCap(v) { var n = 0; EC_M[v][1].forEach(function (g) { n += g[0] * g[1]; }); return n; }

  // GF(256) multiply, polynomial 0x11D
  function gmul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = ((z << 1) ^ ((z >>> 7) * 0x11D)) & 0xFF; z ^= ((y >>> i) & 1) * x; } return z; }
  function rsDivisor(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var rt = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = gmul(r[j], rt); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      rt = gmul(rt, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var res = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ res.shift(); res.push(0);
      div.forEach(function (c, i) { res[i] ^= gmul(c, f); });
    });
    return res;
  }

  function encode(text) {
    var bytes = utf8(text), v;
    for (v = 1; v <= 10; v++) { var cb = v < 10 ? 8 : 16; if (4 + cb + bytes.length * 8 <= dataCap(v) * 8) break; }
    if (v > 10) throw new Error('Link is too long for the QR code');
    var cap = dataCap(v) * 8, bits = [];
    var put = function (val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }

    // split into blocks, add error correction, interleave
    var ecLen = EC_M[v][0], div = rsDivisor(ecLen), blocks = [], pos = 0;
    EC_M[v][1].forEach(function (g) { for (var n = 0; n < g[0]; n++) { var d = data.slice(pos, pos + g[1]); pos += g[1]; blocks.push({ d: d, e: rsRemainder(d, div) }); } });
    var out = [], maxD = blocks[blocks.length - 1].d.length;
    for (i = 0; i < maxD; i++) blocks.forEach(function (bl) { if (i < bl.d.length) out.push(bl.d[i]); });
    for (i = 0; i < ecLen; i++) blocks.forEach(function (bl) { out.push(bl.e[i]); });
    return { v: v, cw: out };
  }

  function build(text) {
    var enc = encode(text), v = enc.v, size = v * 4 + 17, m = [], fn = [], x, y, i;
    for (y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    var set = function (x, y, d) { m[y][x] = d; fn[y][x] = true; };

    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var xx = c[0] + dx, yy = c[1] + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, dist !== 2 && dist !== 4);
      }
    });
    var al = ALIGN[v], last = al.length - 1;
    al.forEach(function (ay, a) { al.forEach(function (ax, b) {
      if ((a === 0 && b === 0) || (a === 0 && b === last) || (a === last && b === 0)) return;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }); });

    var drawFormat = function (mask) {
      var d = mask, r = d; // level M = 00
      for (var k = 0; k < 10; k++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var f = ((d << 10) | r) ^ 0x5412, bit = function (n) { return ((f >>> n) & 1) !== 0; };
      for (k = 0; k <= 5; k++) set(8, k, bit(k));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (k = 9; k < 15; k++) set(14 - k, 8, bit(k));
      for (k = 0; k < 8; k++) set(size - 1 - k, 8, bit(k));
      for (k = 8; k < 15; k++) set(8, size - 15 + k, bit(k));
      set(8, size - 8, true);
    };
    drawFormat(0); // reserve the format areas
    if (v >= 7) {
      var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vb = (v << 12) | r;
      for (i = 0; i < 18; i++) { var bt = ((vb >>> i) & 1) !== 0, a2 = size - 11 + i % 3, b2 = Math.floor(i / 3); set(a2, b2, bt); set(b2, a2, bt); }
    }

    // place data in the zigzag
    var cw = enc.cw, total = cw.length * 8, n = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (var j = 0; j < 2; j++) {
        x = right - j; var up = ((right + 1) & 2) === 0; y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && n < total) { m[y][x] = ((cw[n >>> 3] >>> (7 - (n & 7))) & 1) !== 0; n++; }
      }
    }
    void REMAINDER; // leftover modules stay light (remainder bits are 0)

    var maskFn = [
      function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; },
      function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
      function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
      function (x, y) { return x * y % 2 + x * y % 3 === 0; },
      function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
      function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
    var applyMask = function (k) { for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) if (!fn[yy][xx] && maskFn[k](xx, yy)) m[yy][xx] = !m[yy][xx]; };

    var penalty = function () {
      var p = 0, dark = 0, line, run, prev, s, xx, yy;
      for (var pass = 0; pass < 2; pass++) for (var a = 0; a < size; a++) {
        line = ''; run = 0; prev = null;
        for (var b = 0; b < size; b++) {
          var c = pass ? m[b][a] : m[a][b]; line += c ? '1' : '0';
          if (c === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { run = 1; prev = c; }
        }
        s = '0000' + line + '0000';
        var re = /(?=(10111010000|00001011101))/g; while (re.exec(s)) { p += 40; re.lastIndex++; }
      }
      for (yy = 0; yy < size - 1; yy++) for (xx = 0; xx < size - 1; xx++) {
        var c0 = m[yy][xx]; if (c0 === m[yy][xx + 1] && c0 === m[yy + 1][xx] && c0 === m[yy + 1][xx + 1]) p += 3;
      }
      for (yy = 0; yy < size; yy++) for (xx = 0; xx < size; xx++) if (m[yy][xx]) dark++;
      p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return p;
    };
    var best = 0, bestP = Infinity;
    for (var k = 0; k < 8; k++) { applyMask(k); drawFormat(k); var pk = penalty(); if (pk < bestP) { bestP = pk; best = k; } applyMask(k); }
    applyMask(best); drawFormat(best);
    return m;
  }

  function svg(text, o) {
    o = o || {}; var q = o.quiet == null ? 4 : o.quiet, m = build(text), size = m.length, d = '';
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (m[y][x]) d += 'M' + (x + q) + ',' + (y + q) + 'h1v1h-1z';
    var w = size + q * 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + w + '" shape-rendering="crispEdges" role="img" aria-label="' + (o.label || 'QR code') + '">' +
      '<rect width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  root.BGQR = { matrix: build, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BGQR;
})(typeof window !== 'undefined' ? window : globalThis);
