/* The opening, from the closed silk cover to the first view, and back again for a replay */
(function (R) {
  'use strict';
  const HINT_GAP = 12, HINT_EDGE = 8;   // pixels between the hanging pearls and the pull hint, and under the hint
  const root = document.documentElement, OPEN_AT = .5, TAP = 9;
  const PICS = { silk: 'img/silk.webp', bow: 'img/bow.webp', drop: 'img/drop.webp', satin: 'img/satin.webp', border: 'img/border.webp' };
  const cover = R.$('#cover'), page = R.$('#page'), ribbonCanvas = R.$('#ribbon'), curtainCanvas = R.$('#curtain');
  let pics, ribbon, curtain, petals, behind, idle, pull = 0, target = 0, held = null, state = 'loading';

  const loadAll = async () => {
    const names = Object.keys(PICS), list = await Promise.all(names.map(n => R.image(PICS[n])));
    return Object.fromEntries(names.map((n, i) => [n, list[i]]));
  };
  const fonts = () => (document.fonts ? Promise.race([document.fonts.load('500 60px Cinzel'), R.wait(2500)]) : Promise.resolve());

  function finish(quiet) {
    state = 'open';
    root.classList.remove('locked', 'opening', 'untied', 'ready');
    root.classList.add('opened', 'lifting');
    cover.classList.remove('fading');
    cover.classList.add('gone');
    page.inert = false;
    if (idle) idle.stop();
    if (!quiet) { petals.start(); behind.start(); }
    R.$$('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });   // fetch the rest now, so nothing arrives late
  }

  // One clock runs the whole opening, so every movement flows into the next one. Times in seconds.
  const PLAN = { untie: [0, 1.35], apart: [1.3, 2.4], cover: [2.0, 3.9], veil: [3.15, 6.1], words: 5.0 };
  const part = ([a, b], t) => R.clamp((t - a) / (b - a), 0, 1);
  const glide = k => k * k * k * (k * (k * 6 - 15) + 10);   // starts and stops very softly

  function frame(t, from, last) {
    const u = part(PLAN.untie, t), s = part(PLAN.apart, t);
    ribbon.draw({ p: R.lerp(from, 1, R.ease.sine(Math.min(1, u * 1.25))), u: R.ease.sine(u), s: s * s * (1.7 - .7 * s), t });
    curtain.draw(glide(part(PLAN.cover, t)), glide(part(PLAN.veil, t)), t);
    const passed = at => t >= at && last < at;
    if (passed(PLAN.apart[0])) { const k = ribbon.knot({ p: 1, u: 1 }); root.classList.add('untied'); petals.burst(k.x, k.y, 20, .8); }
    if (passed(PLAN.veil[0])) root.classList.add('lifting');
    if (passed(PLAN.words)) root.classList.add('opened');
  }

  async function open() {
    if (state !== 'closed') return;
    state = 'opening';
    R.music.open();
    root.classList.add('opening');
    idle.stop();
    if (R.calm) { cover.style.opacity = 0; await R.wait(450); cover.style.opacity = ''; finish(); return; }
    const from = pull;
    let t = 0;
    await new Promise(done => {
      R.loop(dt => {
        const last = t;
        t += dt;
        ribbon.swing(dt);
        if (state !== 'opening' || t >= PLAN.veil[1]) { done(); return false; }
        frame(t, from, last);
        return true;
      }).start();
    });
    if (state === 'opening') finish();
  }

  async function skip() {
    if (state !== 'closed' && state !== 'opening') return;
    if (state === 'closed') R.music.open();
    state = 'skipping';
    idle.stop();
    root.classList.add('opening', 'untied', 'lifting', 'opened');
    cover.classList.add('fading');
    await R.wait(R.calm ? 0 : 600);
    finish();
  }

  function close() {   // replay: back to the closed cover
    window.scrollTo({ top: 0, behavior: 'instant' });
    root.classList.remove('opened', 'lifting', 'scrolled');
    root.classList.add('locked');
    cover.classList.remove('gone');
    petals.clear(); behind.clear();
    if (R.patrika) R.patrika.reset();
    page.inert = true;
    pull = target = 0;
    ribbon.resize(); curtain.resize();
    curtain.draw(0, 0, 0);
    placeHint();
    ready();
  }
  // The "Pull the pearls" hint sits just under the hanging pearls (never on them), and always on the screen.
  // On a short screen it becomes one line (the arrow beside the words) so that it still fits under them.
  function placeHint() {
    if (!ribbon) return;
    const hint = R.$('.pull-hint'), box = R.$('#pull');
    const room = cover.clientHeight - HINT_EDGE - (parseFloat(getComputedStyle(box).paddingBottom) || 0);
    const under = ribbonCanvas.offsetTop + ribbon.dropEnd() + HINT_GAP;
    hint.classList.remove('tight');
    if (under + hint.offsetHeight > room) hint.classList.add('tight');
    const top = Math.min(under, room - hint.offsetHeight);
    hint.style.top = `${Math.round(top - box.offsetTop)}px`;
    hint.style.bottom = 'auto';
  }
  function ready() {
    state = 'closed';
    R.music.warm();
    cover.classList.remove('waiting');
    root.classList.add('ready');
    if (R.calm) { ribbon.draw({}); return; }
    idle.start();
  }

  // Pulling: the finger anywhere on the cover. A short tap opens it too.
  function listen() {
    const reach = () => Math.min(200, cover.clientHeight * .28);
    cover.addEventListener('pointerdown', e => {
      if (state !== 'closed' || e.target.closest('#skip')) return;
      held = { id: e.pointerId, y: e.clientY, x: e.clientX, far: 0 };
      try { cover.setPointerCapture(e.pointerId); } catch (err) { /* the finger already left */ }
    });
    cover.addEventListener('pointermove', e => {
      if (!held || e.pointerId !== held.id) return;
      const dy = e.clientY - held.y, dx = e.clientX - held.x, far = Math.max(held.far, Math.hypot(dx, dy));
      ribbon.nudge(R.clamp(-(e.movementX || 0) * .05, -.5, .5));
      const k = Math.max(0, dy) / reach();
      target = k < 1 ? k : 1 + (k - 1) * .2;
      held = Object.assign({}, held, { far });
    });
    const letGo = e => {
      if (!held || e.pointerId !== held.id) return;
      const tap = held.far < TAP && e.type === 'pointerup', strong = target > OPEN_AT && e.type === 'pointerup';
      held = null;
      if (tap || strong) { open(); return; }
      target = 0;
    };
    cover.addEventListener('pointerup', letGo);
    cover.addEventListener('pointercancel', letGo);
    R.$('#pull').addEventListener('click', e => { if (e.detail === 0) open(); });   // keyboard and screen readers
    R.$('#skip').addEventListener('click', skip);
    R.$('#replay').addEventListener('click', close);
    let timer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (state === 'closed') { ribbon.resize(); curtain.resize(); curtain.draw(0, 0, 0); ribbon.draw({ p: pull }); placeHint(); } }, 120);
    });
  }

  async function start() {
    cover.classList.add('waiting');
    R.music.init();
    R.sections();
    R.menu({ replay: close });
    R.applyWords();
    petals = R.Petals(R.$('#petals'));
    R.usePetals(petals);
    behind = R.Petals(R.$('#behind'), { drift: 9, small: .12, large: .26 });
    R.watch(R.$('.hero'), on => { if (state === 'open') behind.play(on); });
    document.addEventListener('visibilitychange', () => { if (state === 'open') petals.play(!document.hidden); });
    try {
      const [loaded] = await Promise.all([loadAll(), fonts()]);
      pics = loaded;
    } catch (e) {   // a picture is missing: show the invitation without the opening
      console.error(e);
      R.$('#replay').hidden = true;
      finish();
      return;
    }
    ribbon = R.Ribbon(ribbonCanvas, pics);
    curtain = R.Curtain(curtainCanvas, pics);
    placeHint();
    R.onWords(() => requestAnimationFrame(placeHint));   // the Marathi hint is a little shorter
    R.tieAgain(pics);
    curtain.draw(0, 0, 0);
    idle = R.loop((dt, t) => {
      pull += (target - pull) * Math.min(1, dt * (held ? 22 : 9));
      ribbon.swing(dt);
      ribbon.draw({ p: pull, t });
    });
    listen();
    ready();
  }
  R.opening = { start, close, open, state: () => state };
  document.addEventListener('DOMContentLoaded', start);
})(window.RI);
