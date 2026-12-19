/* Small helpers shared by every part of the page */
window.RI = {};
(function (R) {
  'use strict';
  R.$ = (sel, root) => (root || document).querySelector(sel);
  R.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  R.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  R.lerp = (a, b, t) => a + (b - a) * t;
  R.smooth = (a, b, v) => { const t = R.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  R.ease = {
    out: t => 1 - Math.pow(1 - t, 3),
    inOut: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    sine: t => .5 - Math.cos(Math.PI * t) / 2
  };
  R.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  R.wait = ms => new Promise(ok => setTimeout(ok, ms));
  R.rng = seed => { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

  // Runs draw(k) with k from 0 to 1 over ms. Resolves at the end, also when the tab was hidden.
  R.animate = (ms, draw, ease) => new Promise(ok => {
    const e = ease || R.ease.out, t0 = performance.now();
    const step = now => {
      const t = R.clamp((now - t0) / ms, 0, 1);
      draw(e(t));
      if (t < 1) requestAnimationFrame(step); else ok();
    };
    requestAnimationFrame(step);
  });

  // A frame loop that can be paused. tick(dt, now) returns false to stop.
  R.loop = tick => {
    let id = 0, last = 0;
    const frame = now => {
      const dt = Math.min(.04, (now - last) / 1000 || .016);
      last = now;
      id = requestAnimationFrame(frame);
      if (tick(dt, now / 1000) === false) stop();
    };
    const stop = () => { cancelAnimationFrame(id); id = 0; };
    const start = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(frame); } };
    return { start, stop, get on() { return id !== 0; } };
  };

  R.image = src => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('Picture did not load: ' + src));
    i.src = src;
  });

  // Size a canvas to its box, at most 2 device pixels per pixel, and return the drawing context
  R.fit = canvas => {
    const b = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(b.width * d);
    canvas.height = Math.round(b.height * d);
    const x = canvas.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);
    return { x, d, w: b.width, h: b.height };
  };
  R.offscreen = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  // Calls fn(true/false) as the element enters and leaves the screen
  R.watch = (el, fn, margin) => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { rootMargin: margin || '0px' }).observe(el);
  };
  // Calls fn once, when enough of the element is on the screen
  R.once = (el, share, fn) => {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: share });
    o.observe(el);
  };
})(window.RI);
