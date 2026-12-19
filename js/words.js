/* Puts the words from settings.js on the page, in English or Marathi */
(function (R) {
  'use strict';
  const S = window.INVITE, KEY = 'ribbon-invite-lang', listeners = [];
  const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode: the choice lasts for this visit only */ } };
  R.lang = saved() === 'mr' ? 'mr' : 'en';
  R.words = () => S[R.lang];
  R.digits = n => (R.lang === 'mr' ? String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]) : String(n));
  R.onWords = fn => { listeners.push(fn); };

  // On the English page, a line in Marathi letters is marked as Marathi, so it gets the Marathi font
  const DEVANAGARI = /[\u0900-\u097F]/;
  function fill(el, text) {
    el.textContent = '';
    if (R.lang === 'en' && DEVANAGARI.test(text)) el.lang = 'mr'; else el.removeAttribute('lang');
    String(text).split('\n').forEach((line, i) => { if (i) el.append(document.createElement('br')); el.append(line); });
    el.classList.toggle('empty', !text);
  }
  R.fill = fill;
  R.el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) fill(e, text); return e; };

  // English names arrive letter by letter. Marathi letters must stay joined, so they arrive as one word.
  function letters(el, text) {
    el.textContent = '';
    if (R.lang !== 'en') { el.append(R.el('span', 'ch', text)); return; }
    const box = R.el('span');
    box.setAttribute('aria-hidden', 'true');
    Array.from(text).forEach((c, i) => { const s = R.el('span', 'ch', c); s.style.setProperty('--n', i); box.append(s); });
    el.append(R.el('span', 'sr', text), box);
  }
  // Headings have two parts. Each part slides up from behind its own line.
  function heading(el, [a, b]) {
    const line = (cls, text) => { const o = R.el('span', cls); o.append(R.el('span', 'up', text)); return o; };
    el.textContent = '';
    el.append(line('a', a), ' ', line('b', b));
  }

  function apply() {
    const w = R.words();
    document.documentElement.lang = R.lang;
    R.$$('[data-t]').forEach(el => fill(el, w[el.dataset.t]));
    R.$$('[data-letters]').forEach(el => letters(el, w[el.dataset.letters]));
    R.$$('[data-label]').forEach(el => el.setAttribute('aria-label', w[el.dataset.label]));
    R.$$('[data-h]').forEach(el => heading(el, w[el.dataset.h]));
    R.$('#lang').lang = R.lang === 'mr' ? 'en' : 'mr';
    listeners.forEach(fn => fn(w));
  }
  R.setLang = v => { R.lang = v; save(v); apply(); };
  R.applyWords = apply;
})(window.RI);
