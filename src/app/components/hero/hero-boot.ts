/** Starts the first film as soon as the browser can, instead of waiting for React. */
export const PLAY_FIRST_FILM = `(function(){
  var v = document.querySelector('[data-first-film]');
  if (v && !matchMedia('(prefers-reduced-motion: reduce)').matches) { v.muted = true; v.play().catch(function(){}) }
})()`

const MIN = 500 // long enough for the name to arrive
const MAX = 3500 // never hold the page longer than this, whatever the network does

/**
 * The loader lives in the HTML and is driven from here, so it is up on the first
 * paint. It shows only while <html> carries data-load: with no JavaScript, with
 * reduced motion, when arriving by an in-site link, or a second time in the same
 * tab, it never appears. It leaves when the film can play, the fonts are in and
 * the page is interactive.
 */
export const BOOT_LOADER = `(function(){
  var root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) return;
  try { if (sessionStorage.getItem('hero-seen')) return; sessionStorage.setItem('hero-seen', '1') } catch (e) { return }
  root.dataset.load = 'wait';
  var t0 = performance.now(), ease = 'cubic-bezier(.76, 0, .18, 1)', fonts = false;
  document.fonts.ready.then(function(){ fonts = true });
  function $(s) { return document.querySelector(s) }
  function anim(el, to, ms, delay) {
    return el.animate(to, { duration: ms, delay: delay || 0, easing: ease, fill: 'forwards' }).finished
  }

  function tick() {
    var v = $('[data-first-film]'), age = performance.now() - t0;
    var ready = fonts && window.__heroLive && v && (v.readyState > 2 || v.error);
    if (age > MAX || (ready && age > MIN)) leave(); else requestAnimationFrame(tick)
  }

  function leave() {
    var box = $('[data-loader]'), v = $('[data-first-film]'), panel = $('[data-hero-panel]');
    if (!box || !panel) { delete root.dataset.load; return }
    var r = panel.getBoundingClientRect(), W = innerWidth, H = innerHeight, pour = box.firstElementChild, jobs;
    root.dataset.load = 'go'; // the hero copy starts its own entrance here
    // the film waits on its first frame until it is uncovered, so its opening is not lost
    if (v && !v.paused) {
      v.pause(); v.currentTime = 0;
      setTimeout(function(){ v.play().catch(function(){}) }, 450);
    }
    if (r.bottom < 0 || r.top > H) jobs = [anim(box, { opacity: 0 }, 300)]; // reloaded part way down the page
    else jobs = [
      anim(box.querySelector('[data-word]'), { opacity: 0, transform: 'scale(.94)' }, 320),
      anim(pour, { clipPath: ['inset(0px 0px 0px 0px round 0px)', 'inset(' + r.top + 'px ' + (W - r.right) + 'px ' + (H - r.bottom) + 'px ' + r.left + 'px round 30px)'] }, 820),
      anim(pour, { opacity: 0 }, 420, 480)
    ];
    Promise.all(jobs).catch(function(){}).then(function(){ delete root.dataset.load });
  }
  requestAnimationFrame(tick);
})()`.replace(/\bMAX\b/g, `${MAX}`).replace(/\bMIN\b/g, `${MIN}`)
