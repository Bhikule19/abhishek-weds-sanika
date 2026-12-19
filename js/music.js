/* The song. It starts only after the guest opens the invitation, and the button can always stop it.
   With no song set in settings.js, the music button is hidden but keeps its place in the bar. */
(function (R) {
  'use strict';
  const S = window.INVITE;
  let audio, button, wanted = false, refused = false, fade = 0;   // refused: the guest turned it off

  function show() {
    const on = !audio.paused, m = R.words().menu;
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
    if (!audio.paused) return;
    try { audio.volume = 0; await audio.play(); rise(); } catch (e) { retryOnTouch(); }
    show();
  }
  // Some phones refuse the first try: the next touch starts it, unless the guest has turned it off
  function retryOnTouch() {
    const again = e => { if (e.target.closest && e.target.closest('#music')) return; if (wanted && audio.paused) play(); };
    document.addEventListener('click', again, { once: true });
  }
  R.music = {
    open() { if (S.song && !refused) play(); },
    init() {
      audio = R.$('#song'); button = R.$('#music');
      if (!S.song) { button.style.visibility = 'hidden'; button.setAttribute('aria-hidden', 'true'); audio.remove(); return; }
      button.addEventListener('click', () => { if (audio.paused) { refused = false; play(); } else { refused = true; wanted = false; audio.pause(); } });
      ['play', 'pause', 'error'].forEach(n => audio.addEventListener(n, show));
      document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!audio.paused) audio.pause(); } else if (wanted) play(); });
      R.onWords(show);
    }
  };
})(window.RI);
