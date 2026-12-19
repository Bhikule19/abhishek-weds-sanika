/* 2. The invitation scroll. A rolled paper tied with a green and gold silk cord: pull the tassel down (or tap it)
   and the bow comes undone, the cord drops away, the scroll unrolls and rose petals fall over the names.
   Scrolling on without pulling opens it too. The pictures are cut by art-src/cut-scroll.mjs. */
(function (R) {
  'use strict';
  const N = 14;                    // links in the hanging cord
  const TILE = 880, TH = 44;       // img/rope.webp: ten turns of the twist, and the picture's height
  const TASSEL = 419 / 168;        // img/tassel.webp: height / width
  const GRAVITY = 1500, STEP = 1 / 120;

  // A smooth line through the points (Catmull-Rom), so the cord bends without corners
  function smooth(pts, parts) {
    const out = [pts[0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 1; s <= parts; s++) {
        const t = s / parts, t2 = t * t, t3 = t2 * t;
        const f = (p, q, r, u) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - u) * t2 + (3 * q - p - 3 * r + u) * t3);
        out.push({ x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) });
      }
    }
    return out;
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return { x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y };
  });
  const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => ({ x: R.lerp(a.x, b.x, i / n), y: R.lerp(a.y, b.y, i / n) }));

  R.Patrika = getPetals => {
    const sec = R.$('#invite'), fit = R.$('.fit', sec), box = R.$('#patrika'), sheet = R.$('.sheet', box);
    const low = R.$('.roll-low', box), canvas = R.$('.rope', box), knob = R.$('.tassel', box), x = canvas.getContext('2d');
    const pics = {};
    let G = null, pts = [], state = 'closed', grab = null, pay = 0, loose = 0, unwrap = 0, fade = 1, free = false, tug = 0, spare = 0, opened = 0;

    // Sizes, in the scroll's own pixels (before the whole block is scaled down to fit a short screen)
    function measure() {
      fit.style.scale = '';
      const W = box.clientWidth, rh = low.offsetHeight, T = sheet.offsetTop, H = sheet.offsetHeight;
      const thick = Math.max(4.5, W * .018), hang = H * .17, th = W * .3, K = { x: W / 2, y: T + rh * .08 };
      const closedH = K.y + hang + th + 48;   // the roll, the cord, the tassel and the line under it
      G = { W, rh, T, H, thick, hang, th, tw: th / TASSEL, K, pull: Math.max(70, H * .15), shift: Math.max(0, (box.offsetHeight - closedH) / 2) };
      G.d = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * G.d);
      canvas.height = Math.round(canvas.offsetHeight * G.d);
      box.style.setProperty('--hint-y', `${(K.y + hang + th + 14).toFixed(1)}px`);
      const k = Math.min(1, window.innerHeight * .94 / fit.offsetHeight);   // the heading and the open scroll must fit on the screen
      fit.style.scale = k < 1 ? k.toFixed(3) : '';
      if (state === 'closed') build();
      show(state === 'open' ? 1 : state === 'opening' ? opened : 0);
      draw();
      R.redraw();
    }
    const build = () => { pts = Array.from({ length: N + 1 }, (_, i) => ({ x: G.K.x, y: G.K.y + i * G.hang / N, px: G.K.x, py: G.K.y + i * G.hang / N })); };

    // k = how far the scroll has unrolled, 0 to 1: the lower roll goes down, showing the paper, and the block rises to the middle
    function show(k) {
      const drop = k * (G.H - G.rh * .1);
      box.style.setProperty('--shift', `${(G.shift * (1 - k)).toFixed(1)}px`);
      box.style.setProperty('--drop', `${drop.toFixed(1)}px`);
      box.style.setProperty('--thin', (1 - k * .28).toFixed(3));
      box.style.setProperty('--hide', k >= 1 ? '-40px' : `${(G.H - drop).toFixed(1)}px`);
    }

    // The cord: a chain of points that swings under its own weight. Returns new points; the old ones are left as they were.
    function move(list, dt, now) {
      const g = GRAVITY * dt * dt, last = list.length - 1;
      const moved = list.map((p, i) => {
        if (i === 0 && !free) return { x: G.K.x, y: G.K.y, px: G.K.x, py: G.K.y };
        if (i === last && grab) return { x: grab.at.x, y: grab.at.y, px: grab.at.x, py: grab.at.y };
        const vx = (p.x - p.px) * .986, vy = (p.y - p.py) * .986, wind = free ? 0 : Math.sin(now * 1.3 + i * .45) * 40 * (i / last) * dt * dt;
        return { x: p.x + vx + wind, y: p.y + vy + g * (i === last ? 1.8 : 1), px: p.x, py: p.y };
      });
      const seg = (G.hang + pay) / N, w = moved.map((_, i) => ((i === 0 && !free) || (i === last && grab) ? 0 : 1));
      for (let it = 0; it < 12; it++) for (let i = 0; i < last; i++) {
        const a = moved[i], b = moved[i + 1], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || .001, sum = w[i] + w[i + 1];
        if (!sum) continue;
        const diff = (dist - seg) / dist;
        moved[i] = Object.assign({}, a, { x: a.x + dx * diff * w[i] / sum, y: a.y + dy * diff * w[i] / sum });
        moved[i + 1] = Object.assign({}, b, { x: b.x - dx * diff * w[i + 1] / sum, y: b.y - dy * diff * w[i + 1] / sum });
      }
      return moved;
    }

    // Draws a cord along the points with the rope picture, one short piece at a time, turned to follow the line
    function cord(list) {
      const k = TH / G.thick, d = G.d;
      let u = 0;
      for (let i = 0; i + 1 < list.length; i++) {
        const a = list[i], b = list[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y);
        if (len < .05) continue;
        const ang = Math.atan2(b.y - a.y, b.x - a.x), c = Math.cos(ang) * d, s = Math.sin(ang) * d, from = u % TILE;
        x.setTransform(c, s, -s, c, a.x * d, a.y * d);
        x.drawImage(pics.rope, from, 0, Math.max(1, Math.min(TILE - from, len * k)), TH, -.4, -G.thick / 2, len + .8, G.thick);
        u += len * k;
      }
    }

    function draw() {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, canvas.width, canvas.height);
      if (!G || !pts.length) return;
      const { K, rh, T, thick, tw, th } = G, end = pts[N], before = pts[N - 1], ang = Math.atan2(end.y - before.y, end.x - before.x) - Math.PI / 2, c = Math.cos(ang), sn = Math.sin(ang);
      if (!free) knob.style.transform = `translate(${(end.x - sn * th * .45).toFixed(1)}px, ${(end.y + c * th * .45).toFixed(1)}px) translate(-50%, -50%)`;
      if (!pics.rope || fade <= 0) return;
      x.globalAlpha = fade;
      if (!free) {
        // two turns of the cord around the roll, pulled into the knot as the bow comes undone
        const top = T - rh / 2 + thick * .4, bottom = T + rh / 2 - thick * .4;
        [-.62, .62].forEach(side => {
          const bx = K.x + side * thick;
          cord(line({ x: bx, y: R.lerp(top, K.y, unwrap) }, { x: bx, y: R.lerp(bottom, K.y, unwrap) }, 8));
        });
      }
      const s = rh * .34 * (1 - loose);
      if (!free && s > 1) cord(curve(K, { x: K.x + s * .5, y: K.y + s * .6 }, { x: K.x + s * .62, y: K.y + s * 1.2 }, { x: K.x + s * .5, y: K.y + s * 1.75 }, 10));   // the short end
      cord(smooth(pts, 4));
      if (!free && s > 1) {
        [-1, 1].forEach(side => cord(curve(K, { x: K.x + side * s * 1.3, y: K.y - s * 1.1 }, { x: K.x + side * s * 1.55, y: K.y + s * .4 }, K, 18)));   // the two loops of the bow
        cord(line({ x: K.x - thick * .95, y: K.y }, { x: K.x + thick * .95, y: K.y }, 2));   // the knot
      }
      x.setTransform(c * G.d, sn * G.d, -sn * G.d, c * G.d, end.x * G.d, end.y * G.d);
      x.drawImage(pics.tassel, -tw / 2, -tw * .05, tw, th);
      x.globalAlpha = 1;
    }

    const loop = R.loop((dt, now) => {
      if (!G) return true;
      if (!grab && state === 'closed') {
        pay += (0 - pay) * Math.min(1, dt * 7);
        loose += (0 - loose) * Math.min(1, dt * 7);
        tug += dt;
        if (tug > 3.4) { tug = 0; pts = pts.map((p, i) => (i === N ? Object.assign({}, p, { py: p.py - 1.4, px: p.px + .5 }) : p)); }   // a small tug, to show it can be pulled
      }
      spare = Math.min(.1, spare + dt);
      while (spare >= STEP) { pts = move(pts, STEP, now); spare -= STEP; }
      draw();
      return state !== 'open' || fade > 0;
    });

    // Where a finger is, in the scroll's own pixels
    const local = e => { const r = canvas.getBoundingClientRect(), k = r.width / canvas.offsetWidth; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
    function pullTo(at) {
      const { K, hang, pull } = G, dx = at.x - K.x, dy = at.y - K.y, far = Math.hypot(dx, dy), most = hang + pull * 1.3;
      const to = far > most ? { x: K.x + dx * most / far, y: K.y + dy * most / far } : at;
      grab = Object.assign({}, grab, { at: to });
      pay = R.clamp(Math.min(far, most) - hang, 0, pull * 1.3);
      loose = R.clamp(pay / pull, 0, 1);
      if (pay >= pull) untie();
    }

    function untie() {
      if (state !== 'closed') return;
      state = 'untying';
      grab = null;
      sec.classList.add('cord-pulled');
      const r = canvas.getBoundingClientRect(), k = r.width / canvas.offsetWidth, c = R.$('#petals').getBoundingClientRect();
      getPetals().burst(r.left - c.left + G.K.x * k, r.top - c.top + G.K.y * k, 10, .5, true);
      R.animate(380, t => { loose = Math.max(loose, t); unwrap = t; }, R.ease.inOut).then(() => {
        free = true;
        pts = pts.map(p => Object.assign({}, p, { py: p.py - 2, px: p.px + (Math.random() - .5) * 1.5 }));
        R.animate(1000, t => { fade = 1 - t; }, R.ease.sine);
        unroll();
      });
    }
    function unroll() {
      state = 'opening';
      let rained = false;
      R.animate(2100, t => {
        opened = t;
        show(t);
        if (t > .42 && !rained) { rained = true; getPetals().shower(36); }
      }, R.ease.inOut).then(() => {
        state = 'open';
        sec.classList.add('scroll-open');
        knob.hidden = true;
        show(1);
      });
    }
    function autoPull() {
      if (state !== 'closed' || grab || !G) return;
      if (R.calm || !pics.rope) { state = 'open'; fade = 0; knob.hidden = true; sec.classList.add('cord-pulled', 'scroll-open'); show(1); draw(); return; }
      const from = { x: pts[N].x, y: pts[N].y }, to = { x: G.K.x, y: G.K.y + G.hang + G.pull * 1.1 };
      grab = { auto: true, at: from };
      sec.classList.add('cord-pulled');
      R.animate(700, t => { if (grab && grab.auto) pullTo({ x: R.lerp(from.x, to.x, t), y: R.lerp(from.y, to.y, t) }); }, R.ease.inOut);
    }

    // The finger on the tassel. A short tap pulls it by itself.
    knob.addEventListener('pointerdown', e => {
      if (state !== 'closed' || grab || !G) return;
      e.preventDefault();
      const f = local(e), end = pts[N];
      grab = { id: e.pointerId, off: { x: end.x - f.x, y: end.y - f.y }, at: { x: end.x, y: end.y }, from: f, far: 0, t: performance.now() };
      try { knob.setPointerCapture(e.pointerId); } catch (err) { /* the finger already left */ }
      sec.classList.add('cord-pulled');
    });
    knob.addEventListener('pointermove', e => {
      if (!grab || grab.id !== e.pointerId) return;
      const f = local(e);
      grab = Object.assign({}, grab, { far: Math.max(grab.far, Math.hypot(f.x - grab.from.x, f.y - grab.from.y)) });
      pullTo({ x: f.x + grab.off.x, y: f.y + grab.off.y });
    });
    const letGo = e => {
      if (!grab || grab.id !== e.pointerId) return;
      const tap = e.type === 'pointerup' && grab.far < 10 && performance.now() - grab.t < 450;
      grab = null;
      if (state !== 'closed') return;
      sec.classList.remove('cord-pulled');
      if (tap) autoPull();
    };
    knob.addEventListener('pointerup', letGo);
    knob.addEventListener('pointercancel', letGo);
    knob.addEventListener('click', e => { if (e.detail === 0) autoPull(); });   // keyboard and screen readers

    // Scrolling on without pulling opens it as well
    R.scene(sec, p => { if (p > .32) autoPull(); }, R.held);
    R.watch(sec, on => { if (on && !R.calm && (state !== 'open' || fade > 0)) loop.start(); else loop.stop(); });

    Promise.all([R.image('img/rope.webp'), R.image('img/tassel.webp')])
      .then(([rope, tassel]) => { pics.rope = rope; pics.tassel = tassel; draw(); })
      .catch(err => console.error(err));   // without the cord the tassel button and scrolling still open the scroll
    measure();
    R.onWords(() => requestAnimationFrame(measure));
    let timer = 0;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(measure, 120); });
    if (document.fonts) document.fonts.ready.then(measure);

    // Replay: tie it up again
    return {
      reset() {
        state = 'closed'; grab = null; pay = loose = unwrap = 0; fade = 1; free = false; spare = opened = 0;
        sec.classList.remove('cord-pulled', 'scroll-open');
        knob.hidden = false;
        measure();
      }
    };
  };
})(window.RI);
