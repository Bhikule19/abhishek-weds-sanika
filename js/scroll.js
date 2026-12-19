/* Scroll scenes: pictures that move with the finger, forwards and back again.
   A scene gets a number from 0 to 1 that says how far the page has scrolled through it. */
(function (R) {
  'use strict';
  const scenes = [];
  let asked = false;

  // A tall "hold" section, whose stage stays on the screen: 0 when the stage reaches the top, 1 when it starts to leave
  R.held = el => {
    const r = el.getBoundingClientRect(), run = r.height - window.innerHeight;
    if (run <= 0) return r.top < 0 ? 1 : 0;
    return R.clamp(-r.top / run, 0, 1);
  };
  // Any other element: 0 when its top comes in at the bottom of the screen, 1 when its bottom leaves at the top
  R.passing = el => {
    const r = el.getBoundingClientRect(), h = window.innerHeight;
    return R.clamp((h - r.top) / (h + r.height), 0, 1);
  };

  function frame() {
    asked = false;
    const h = window.innerHeight;
    scenes.forEach(s => {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -h * .5 || r.top > h * 1.5) return;   // far from the screen: it keeps its last look
      const p = s.how(s.el);
      if (Math.abs(p - s.last) < .0004) return;
      s.last = p;
      s.draw(p);
    });
  }
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(frame); } };

  // draw(p) runs whenever p changes. how = R.passing (the default) or R.held.
  R.scene = (el, draw, how) => { scenes.push({ el, draw, how: how || R.passing, last: -1 }); ask(); };
  // Draw every scene again, for example after the words or the screen size changed
  R.redraw = () => { scenes.forEach(s => { s.last = -1; }); ask(); };
  // Scroll the window so that a hold section shows progress p
  R.scrollToHeld = (el, p) => {
    const top = el.getBoundingClientRect().top + window.scrollY, run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(top + Math.max(0, run) * p), behavior: R.calm ? 'auto' : 'smooth' });
  };

  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', R.redraw);
})(window.RI);
