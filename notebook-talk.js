/* Talk instead of type (asked by Raeven, Dec 18, 2026). Tap into any writing box in the notebook and a "Talk" button appears.
   Uses the browser's own speech-to-text (free). The browser may send the sound to Apple or Google to turn it into words; we never save the sound.
   If the browser can't do it, the button doesn't show and typing works like always. The box gets a little space under it while the button is showing. Nothing else changes. */
(function () {
'use strict';
var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
var wrap = document.createElement('div'), b = document.createElement('button'), note = document.createElement('span');
wrap.id = 'nbTalk'; wrap.hidden = true; b.type = 'button'; b.className = 'btn pink';
wrap.style.cssText = 'position:absolute;z-index:60;display:flex;gap:8px;align-items:center'; b.style.cssText = 'min-height:44px;padding:6px 16px;font-size:15px';
note.setAttribute('role', 'status'); note.style.cssText = 'background:#FFFDF8;border-radius:10px;padding:4px 10px;font-size:14px;max-width:240px';
wrap.appendChild(b); wrap.appendChild(note); document.body.appendChild(wrap);
var f = null, rec = null, base = '', hide = null;
function okField(e) { return e && !e.disabled && !e.readOnly && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && /^(text|search|)$/.test(e.getAttribute('type') || ''))) && !e.closest('#gate,.gatebox,.teachbox') && e.id !== 'd2yes' && !/code|email|phone|pass/i.test((e.id || '') + (e.name || '') + (e.autocomplete || '')); }
function live() { if (f && !f.isConnected) { var n = f.id ? document.getElementById(f.id) : f.dataset.k ? document.querySelector('[data-k="' + f.dataset.k + '"]') : null; if (n) f = n; } return f && f.isConnected ? f : null; }
function off() { wrap.hidden = true; wrap.style.display = 'none'; if (f) f.style.marginBottom = ''; }
function place() { var e = live(); if (!e) { stop(); off(); return; } e.style.marginBottom = '56px'; var r = e.getBoundingClientRect(); wrap.hidden = false; wrap.style.display = 'flex'; wrap.style.left = Math.max(8, r.left + scrollX) + 'px'; wrap.style.top = r.bottom + scrollY + 6 + 'px'; }
function face(on) { b.textContent = on ? '⏹ Stop talking' : '🎤 Talk instead'; b.setAttribute('aria-pressed', !!on); note.style.display = note.textContent ? '' : 'none'; }
function say(t) { note.textContent = t; face(!!rec); }
function stop() { if (rec) { var r = rec; rec = null; try { r.stop(); } catch (e) {} face(false); } }
function put(t) { var e = live(); if (!e) return stop(); var v = (base + (base && !/\s$/.test(base) ? ' ' : '') + t.replace(/^\s+/, '')); if (e.maxLength > 0) v = v.slice(0, e.maxLength); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); place(); }
function start() {
  var e = live(); if (!e) return; try { speechSynthesis.cancel(); } catch (x) {}
  base = e.value; var r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = true;
  r.onresult = function (ev) { if (rec !== r) return; var t = ''; for (var k = 0; k < ev.results.length; k++) t += ev.results[k][0].transcript; put(t); };
  r.onerror = function (ev) { if (rec !== r) return; rec = null; say({ 'not-allowed': 'The microphone is off for this page. Ask a grown-up.', 'audio-capture': 'Another app is using the microphone.', 'no-speech': 'I didn\'t hear anything. Try again.', network: 'No internet. Try again.' }[ev.error] || 'That didn\'t work. Try again, or type it.'); };
  r.onend = function () { if (rec !== r) return; rec = null; var x = live(); if (x) x.dispatchEvent(new Event('change', { bubbles: true })); say('Read it. Fix anything it heard wrong.'); };
  try { r.start(); rec = r; say('Listening…'); } catch (x) { say('That didn\'t work. Try again, or type it.'); }
}
wrap.addEventListener('pointerdown', function (e) { e.preventDefault(); });
b.addEventListener('click', function () { clearTimeout(hide); if (rec) { var r = rec; try { r.stop(); } catch (e) {} } else start(); });
document.addEventListener('focusin', function (e) { if (wrap.contains(e.target)) return; if (!okField(e.target)) return; clearTimeout(hide); if (e.target !== f) { stop(); note.textContent = ''; if (f) f.style.marginBottom = ''; } f = e.target; face(!!rec); place(); });
document.addEventListener('focusout', function () { clearTimeout(hide); hide = setTimeout(function () { if (rec || document.activeElement === f || wrap.contains(document.activeElement)) return; off(); }, 250); });
window.addEventListener('resize', function () { if (!wrap.hidden) place(); });
setInterval(function () { if (!wrap.hidden) place(); }, 500);
})();
