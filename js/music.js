/* The song. It is on by default: it starts when the guest opens the invitation (the pull or a tap: phones only allow
   sound from a touch), and the button can always stop it. It starts loading once the cover is ready, so it plays at once.
   With no song set in settings.js, the music button is hidden but keeps its place in the bar. */
(function (R) {
  'use strict';
  const S = window.INVITE;
  let audio, button, wanted = false, refused = false, fade = 0;   // refused: the guest turned it off

  // The button shows what the guest wants (on, unless they turned it off), not whether the song has started yet:
  // on a slow network the first notes can take a moment
  function show() {
    const on = wanted, m = R.words().menu;
    button.classList.toggle('is-off', !on);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? m.mute : m.unmute);
  }
  function rise() {
    cancelAnimationFrame(fade);
    const t0 = performance.now();
    const step = now => { const k = R.clamp((now - t0) / 1800, 0, 1); audio.volume = S.songVolume * k; if (k < 1) fade = requestAnimationFrame(step); };
    fade = requestAnimationFrame(step);
  }
  async function play() {
    wanted = true;
    if (!audio.getAttribute('src')) audio.src = S.song;
    else if (audio.error) audio.load();   // an earlier download failed: try again
    if (!audio.paused) return;
    try { audio.volume = 0; await audio.play(); rise(); } catch (e) { retryOnTouch(); }
    show();
  }
  // Some phones refuse the first try: the next touch or key starts it, unless the guest has turned it off
  const KINDS = ['pointerup', 'touchend', 'click', 'keydown'];
  function retryOnTouch() {
    const again = e => {
      if (e.target.closest && e.target.closest('#music')) return;   // the music button does its own thing
      KINDS.forEach(k => document.removeEventListener(k, again, true));
      if (wanted && audio.paused) play();
    };
    KINDS.forEach(k => document.addEventListener(k, again, true));
  }
  R.music = {
    open() { if (S.song && !refused) play(); },
    // Called when the cover is ready: the song starts downloading, so the pull plays it straight away
    warm() { if (S.song && audio && !audio.getAttribute('src')) { audio.preload = 'auto'; audio.src = S.song; } },
    init() {
      audio = R.$('#song'); button = R.$('#music');
      if (!S.song) { button.style.visibility = 'hidden'; button.setAttribute('aria-hidden', 'true'); audio.remove(); return; }
      button.addEventListener('click', () => { if (!wanted) { refused = false; play(); } else { refused = true; wanted = false; audio.pause(); show(); } });
      ['play', 'pause'].forEach(n => audio.addEventListener(n, show));
      audio.addEventListener('error', () => { console.error('The song did not load:', S.song); wanted = false; show(); });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!audio.paused) audio.pause(); } else if (wanted) play(); });
      R.onWords(show);
    }
  };
})(window.RI);
