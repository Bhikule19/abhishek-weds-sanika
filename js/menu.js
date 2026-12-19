/* The section menu and the language button */
(function (R) {
  'use strict';
  R.menu = ({ replay }) => {
    const box = R.$('#menu'), list = R.$('ul', box), openBtn = R.$('#menuBtn'), closeBtn = R.$('#menuClose'), root = document.documentElement;
    const inside = () => R.$$('a, .menu-sheet button', box);
    function show(on) {
      box.hidden = !on;
      openBtn.setAttribute('aria-expanded', String(on));
      if (on) inside()[0].focus({ preventScroll: true }); else openBtn.focus({ preventScroll: true });
    }
    function go(id) {
      show(false);
      R.$('#' + id).scrollIntoView({ behavior: R.calm ? 'auto' : 'smooth' });
    }
    openBtn.addEventListener('click', () => show(true));
    closeBtn.addEventListener('click', () => show(false));
    R.$('.menu-back', box).addEventListener('click', () => show(false));
    R.$('#menuReplay').addEventListener('click', () => { box.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); replay(); });
    R.$('#down').addEventListener('click', e => { e.preventDefault(); R.$('#invite').scrollIntoView({ behavior: R.calm ? 'auto' : 'smooth' }); });
    box.addEventListener('keydown', e => {
      if (e.key === 'Escape') { show(false); return; }
      if (e.key !== 'Tab') return;
      const all = inside(), first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    R.$('#lang').addEventListener('click', () => R.setLang(R.lang === 'en' ? 'mr' : 'en'));
    // The page counts as scrolled once a third of a screen has gone by. A marker at the top is watched for that,
    // so nothing is measured while the page scrolls (a measurement there makes the browser lay the page out again).
    const pin = R.el('i', 'scroll-pin');
    pin.setAttribute('aria-hidden', 'true');
    document.body.prepend(pin);
    R.watch(pin, on => root.classList.toggle('scrolled', !on));

    R.onWords(w => {
      R.$('#menuTitle').textContent = w.menu.title;
      openBtn.setAttribute('aria-label', w.menu.open);
      closeBtn.setAttribute('aria-label', w.menu.close);
      list.textContent = '';
      Object.entries(w.menu.items).filter(([id]) => { const sec = R.$('#' + id); return sec && !sec.hidden; }).forEach(([id, text]) => {
        const a = R.el('a', '', text), li = R.el('li');
        a.href = '#' + id;
        a.addEventListener('click', e => { e.preventDefault(); go(id); });
        li.append(a); list.append(li);
      });
    });
  };
})(window.RI);
