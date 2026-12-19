/* Petals: a few drift down all the time, a burst when the ribbon opens, and a shower of real rose petals when the scroll opens */
(function (R) {
  'use strict';
  const SIZE = 56;
  const KINDS = [
    { fill: ['#FFFDF6', '#F2DFC0'], vein: 'rgba(190,150,90,.35)', path: 'rose' },
    { fill: ['#FBE6DA', '#E9B3A2'], vein: 'rgba(190,110,90,.30)', path: 'rose' },
    { fill: ['#FFFFFF', '#EFE8CF'], vein: 'rgba(160,150,90,.30)', path: 'slim' },
    { fill: ['#4E9A72', '#17694F'], vein: 'rgba(220,240,200,.35)', path: 'leaf' }
  ];
  const SHAPES = {
    rose: x => { x.moveTo(0, 22); x.bezierCurveTo(-24, 12, -24, -16, -7, -22); x.quadraticCurveTo(0, -16, 7, -22); x.bezierCurveTo(24, -16, 24, 12, 0, 22); },
    slim: x => { x.moveTo(0, 23); x.bezierCurveTo(-15, 8, -12, -14, 0, -23); x.bezierCurveTo(12, -14, 15, 8, 0, 23); },
    leaf: x => { x.moveTo(0, 24); x.bezierCurveTo(-13, 8, -11, -10, 0, -24); x.bezierCurveTo(11, -10, 13, 8, 0, 24); }
  };
  function sprite(kind, sharp) {
    const k = sharp || 1, c = R.offscreen(SIZE * k, SIZE * k), x = c.getContext('2d');
    x.scale(k, k);
    x.translate(SIZE / 2, SIZE / 2);
    const g = x.createRadialGradient(-5, -8, 2, 0, 0, 27);
    g.addColorStop(0, kind.fill[0]); g.addColorStop(1, kind.fill[1]);
    x.fillStyle = g; x.beginPath(); SHAPES[kind.path](x); x.fill();
    x.strokeStyle = kind.vein; x.lineWidth = 1;
    x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(2, 0, 0, -15); x.stroke();
    return c;
  }
  let sprites = null, looks = null;
  // The drifting petals' pictures: the same sprites, drawn three times sharper for phone screens
  const look = k => { looks = looks || KINDS.map(kind => sprite(kind, 3).toDataURL()); return looks[k]; };
  // Real rose petals, cut from one photo by art-src/cut-scroll.mjs: [x, y, width, height] on img/rose-petals.webp
  const ROSES = [[394, 6, 172, 160], [30, 26, 168, 164], [206, 142, 164, 160], [506, 178, 184, 160], [14, 270, 152, 160], [274, 314, 160, 160], [498, 374, 176, 140], [42, 494, 168, 152], [522, 538, 184, 144], [238, 546, 168, 164]];
  const ROSE = 34 / 170;   // a rose petal of size 1 is about 34 pixels across
  let roses = null;
  const loadRoses = () => { if (!roses) roses = R.image('img/rose-petals.webp').catch(err => { console.error(err); return null; }); return roses; };
  let rosePic = null;

  R.Petals = (canvas, options) => {
    const o = Object.assign({ drift: 6, small: .2, large: .4 }, options);
    sprites = sprites || KINDS.map(sprite);
    loadRoses().then(pic => { rosePic = pic; });
    let S = R.fit(canvas), list = [], sparks = [], floaters = [];
    // The few petals that drift all the time are small elements that the browser moves by itself (Web Animations on
    // transform), not canvas drawings: they stay smooth while the page scrolls and need no script between frames.
    // The canvas only draws the short bursts and showers, and rests when they are over.
    const layer = R.el('div', canvas.classList.contains('fix') ? 'drift fix' : 'drift');
    layer.setAttribute('aria-hidden', 'true');
    canvas.after(layer);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const tint = () => (Math.random() < .78 ? 1 : 3);   // drifting petals are blush or green, so they never hide the words
    const fresh = y => ({ k: tint(), x: rnd(-20, S.w + 20), y, vx: rnd(-8, 8), vy: rnd(20, 42), s: rnd(o.small, o.large), a: rnd(0, 6.3), va: rnd(-1, 1), f: rnd(0, 6.3), vf: rnd(1, 2.6), w: rnd(0, 6.3), g: 0, stay: true, life: 99 });

    function step(p, dt, now) {
      const vx = p.vx * Math.pow(p.g ? .35 : 1, dt), vy = p.g ? Math.min(p.vy + p.g * dt, 74) : p.vy;
      return Object.assign({}, p, { vx, vy, x: p.x + (vx + Math.sin(now * .9 + p.w) * 14) * dt, y: p.y + vy * dt, a: p.a + p.va * dt, f: p.f + p.vf * dt, life: p.life - dt, grow: p.grow === undefined ? 1 : p.grow + dt * 3 });
    }
    function drawPetal(p) {
      const fade = R.clamp(p.life, 0, 1), flip = Math.cos(p.f), k = p.s * S.d * R.smooth(-.1, 1, p.grow === undefined ? 1 : p.grow);
      S.x.setTransform(Math.cos(p.a) * k, Math.sin(p.a) * k, -Math.sin(p.a) * k * flip, Math.cos(p.a) * k * flip, p.x * S.d, p.y * S.d);
      S.x.globalAlpha = fade * (.78 + .22 * Math.abs(flip));
      if (p.rose !== undefined && rosePic) { const [sx, sy, sw, sh] = ROSES[p.rose]; S.x.drawImage(rosePic, sx, sy, sw, sh, -sw * ROSE / 2, -sh * ROSE / 2, sw * ROSE, sh * ROSE); return; }
      S.x.drawImage(sprites[p.k], -SIZE / 2, -SIZE / 2);
    }
    function drawSpark(p) {
      const r = p.s * R.clamp(p.life / p.max, 0, 1) * (.6 + .4 * Math.sin(p.f));
      S.x.setTransform(S.d, 0, 0, S.d, p.x * S.d, p.y * S.d);
      S.x.globalAlpha = R.clamp(p.life / p.max * 1.6, 0, 1);
      S.x.beginPath();
      S.x.moveTo(0, -r); S.x.quadraticCurveTo(0, 0, r, 0); S.x.quadraticCurveTo(0, 0, 0, r); S.x.quadraticCurveTo(0, 0, -r, 0); S.x.quadraticCurveTo(0, 0, 0, -r);
      S.x.fill();
    }
    function driftIn(n) {
      const h = layer.clientHeight || window.innerHeight;
      for (let i = 0; i < n; i++) {
        const p = fresh(rnd(-h * .9, h * .5)), size = (SIZE * p.s).toFixed(1);
        const fall = R.el('b'), sway = R.el('i'), pic = R.el('span');
        fall.style.left = `${rnd(-3, 103).toFixed(1)}%`;
        pic.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px;background-image:url(${look(p.k)})`;
        sway.append(pic); fall.append(sway); layer.append(fall);
        const t = (h + 80) / p.vy * 1000, dx = R.clamp(p.vx * t / 1000, -120, 120), turn = 2 * Math.PI / p.vf * 1000;
        const a = p.a * 180 / Math.PI, spin = p.va * 180 / Math.PI * turn / 1000;
        floaters.push(
          fall.animate([{ transform: 'translate3d(0, -40px, 0)' }, { transform: `translate3d(${dx.toFixed(1)}px, calc(100% + 40px), 0)` }],
            { duration: t, delay: -((p.y + 40) / (h + 80)) * t, iterations: Infinity, easing: 'linear', fill: 'backwards' }),   // a negative delay: already on its way
          sway.animate([{ transform: 'translateX(-14px)' }, { transform: 'translateX(14px)' }],
            { duration: 3490, delay: -rnd(0, 3490), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }),
          pic.animate([{ transform: `rotate(${a.toFixed(1)}deg) rotateX(0deg)` }, { transform: `rotate(${(a + spin).toFixed(1)}deg) rotateX(360deg)` }],
            { duration: turn, iterations: Infinity, easing: 'linear' })
        );
      }
    }

    const loop = R.loop((dt, now) => {
      list = list.map(p => step(p, dt, now)).filter(p => p.life > 0 && p.y <= S.h + 30);
      sparks = sparks.map(p => Object.assign({}, p, { x: p.x + p.vx * dt, y: p.y + p.vy * dt, vx: p.vx * .95, vy: p.vy * .95 + 26 * dt, f: p.f + 9 * dt, life: p.life - dt })).filter(p => p.life > 0);
      S.x.setTransform(1, 0, 0, 1, 0, 0);
      S.x.clearRect(0, 0, canvas.width, canvas.height);
      list.forEach(drawPetal);
      S.x.fillStyle = '#E2B24C';
      sparks.forEach(drawSpark);
      S.x.globalAlpha = 1;
      if (!list.length && !sparks.length) return false;
      return true;
    });
    window.addEventListener('resize', () => { S = R.fit(canvas); });

    return {
      start() { if (R.calm || floaters.length) return; driftIn(o.drift); },
      play(on) {
        if (R.calm) return;
        layer.style.display = on ? '' : 'none';   // hidden petals keep no layers
        floaters.forEach(f => (on ? f.play() : f.pause()));
        if (on && (list.length || sparks.length)) loop.start(); else if (!on) loop.stop();
      },
      clear() { floaters.forEach(f => f.cancel()); floaters = []; layer.textContent = ''; list = []; sparks = []; },
      burst(x, y, n, power, rose) {
        if (R.calm) return;
        const pw = power || 1;
        list = list.concat(Array.from({ length: n }, () => {
          const a = rnd(-Math.PI, 0) + rnd(-.3, .3), v = rnd(90, 430) * pw;
          const look = rose && rosePic ? { rose: Math.floor(rnd(0, ROSES.length)), s: rnd(.45, .75) } : { s: rnd(o.small, o.large * 1.25) };
          return Object.assign(fresh(y), { k: Math.random() < .72 ? Math.floor(rnd(0, 3)) : 3, x: x + Math.cos(a) * rnd(6, 40), y: y + Math.sin(a) * rnd(6, 40), grow: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, va: rnd(-4, 4), vf: rnd(3, 8), g: 420, stay: false, life: rnd(3, 6.5) }, look);
        }));
        sparks = sparks.concat(Array.from({ length: Math.round(n * .8) }, () => {
          const a = rnd(0, 6.3), v = rnd(40, 340) * pw, life = rnd(.6, 1.6);
          return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rnd(3, 8), f: rnd(0, 6), life, max: life };
        }));
        loop.start();
      },
      // Rose petals fall from the top of the screen, a few at a time, across its whole width
      shower(n) {
        if (R.calm || !rosePic) return;
        list = list.concat(Array.from({ length: n }, (_, i) => Object.assign(fresh(-40 - rnd(0, S.h * .55)), {
          rose: i % ROSES.length, x: rnd(S.w * .03, S.w * .97), vx: rnd(-16, 16), vy: rnd(105, 175), va: rnd(-1.8, 1.8), vf: rnd(1.5, 3.8), s: rnd(.6, 1), g: 0, stay: false, life: 16
        })));
        loop.start();
      }
    };
  };
})(window.RI);
