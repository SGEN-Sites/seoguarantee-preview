// /services/web-design
import { FX, $, $$, clamp, near, loop } from './site.js?v=a742bd60';

// ---- the camera moves into the screen while you scroll, until the client's site fills the window
const hero = $('[data-zoom]'), wide = matchMedia('(min-width:1000px) and (min-aspect-ratio:1/1)');
if (hero && FX) {
  const cam = $('[data-cam]', hero), pin = $('.wb-pin', hero), t = $('.wb-hero__t', hero), cap = $('[data-cap]', hero), scr = $('.wb-scr', hero); let g = null, x = 0, last = -1;
  const size = () => { hero.classList.toggle('on', wide.matches); cam.style.transform = ''; t.style.cssText = ''; last = -1; if (!wide.matches) { g = null; return; } const w = cam.offsetWidth, h = cam.offsetHeight, W = pin.clientWidth, HH = pin.clientHeight; g = { s: Math.max(W / (w * .541), HH / (h * .506)) * 1.004, dx: W / 2 - (cam.offsetLeft + w * .5229), dy: HH / 2 - (cam.offsetTop + h * .3526) }; };
  size(); new ResizeObserver(size).observe(pin); wide.addEventListener('change', size);
  loop(hero, () => {
    if (!g) return; const r = hero.getBoundingClientRect(), hd = parseFloat(getComputedStyle(pin).top) || 76, p = clamp((hd - r.top) / Math.max(1, r.height - pin.clientHeight) * 1.18);
    x += (p - x) * .2; if (Math.abs(p - x) < .0004) x = p; if (x === last) return; last = x; const e = x * x * (3 - 2 * x), s = Math.exp(Math.log(g.s) * e), k = g.s > 1 ? (s - 1) / (g.s - 1) : e;
    cam.style.transform = `translate(${g.dx * k}px,${g.dy * k}px) scale(${s})`; t.style.opacity = clamp(1 - x * 3.4); t.style.transform = `translateY(${-x * 130}px)`; t.style.pointerEvents = x > .25 ? 'none' : ''; scr.style.setProperty('--gl', 1 - x); cap.classList.toggle('on', x > .93);
  });
  t.addEventListener('focusin', () => { if (last > .2) scrollTo({ top: 0, behavior: 'instant' }); });
}

// ---- a hundred pages: the dark ones go out in a wave
const hu = $('[data-hundred]'); if (hu) near(hu, (on) => on && hu.classList.add('in'), '0px 0px -28% 0px');

// ---- one page, six layers
const lay = $('[data-layers]');
if (lay) {
  const box = $('.wb-pgs', lay), rng = $('[data-cut]', lay), cut = $('.wb-cut', lay), fr = $('[data-frame]', lay), bs = $$('[data-l]', $('[data-pick]', lay)), side = $$('[data-to]', lay); let used = false, tm = 0;
  const put = (v, glide) => { v = clamp(v, 0, 100); clearTimeout(tm); box.classList.toggle('go', !!glide && FX); if (glide) tm = setTimeout(() => box.classList.remove('go'), 760); box.style.setProperty('--x', v + '%'); rng.value = v; rng.setAttribute('aria-valuetext', `${Math.round(v)}% as your customer sees it, ${100 - Math.round(v)}% as Google reads it`); cut.classList.toggle('end', v < 5 || v > 95); fr.classList.toggle('mid', v > 12); cut.classList.toggle('r', v > 95); side[0].classList.toggle('on', v > 84); side[1].classList.toggle('on', v < 16); };
  rng.addEventListener('input', () => { used = true; put(+rng.value); });
  side.forEach((b) => b.addEventListener('click', () => { used = true; put(+b.dataset.to, true); }));
  const pick = (b) => { bs.forEach((x) => { x.setAttribute('aria-pressed', x === b); x.closest('.wb-l').classList.toggle('on', x === b); }); fr.dataset.l = b.dataset.l; };
  bs.forEach((b, i) => { b.addEventListener('click', () => { used = true; pick(b); if (+rng.value > 14) put(0, true); }); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click(); } }); });
  put(FX ? 100 : 46); if (FX) { const o = near(box, (on) => { if (on && !used) { o.disconnect(); setTimeout(() => !used && put(46, true), 350); } }, '0px 0px -40% 0px'); }
}

// ---- how long is a second?
const ld = $('[data-load]');
if (ld) {
  const rng = $('[data-sec]', ld), clock = $('[data-clock]', ld), say = $('[data-say]', ld), go = $('[data-go-load]', ld), bl = $$('.wb-blank', ld), f = (v) => v.toFixed(1); let id = 0;
  const word = (v) => (v <= 2.5 ? "2.5 seconds or less: good by Google's own threshold." : `${f(v)} seconds: slower than the 2.5 seconds Google rates as good.`);
  const set = () => { cancelAnimationFrame(id); bl.forEach((b) => b.classList.remove('go')); const v = +rng.value; clock.textContent = f(v); rng.style.setProperty('--f', (v - 1) / 7); rng.setAttribute('aria-valuetext', f(v) + ' seconds'); say.textContent = word(v); };
  const run = () => { const v = +rng.value; cancelAnimationFrame(id); bl.forEach((b) => { b.classList.remove('go'); b.style.setProperty('--s', v + 's'); void b.offsetWidth; b.classList.add('go'); }); say.textContent = 'Loading. Your customer is waiting.'; const t0 = performance.now(), step = (t) => { const s = Math.max(0, Math.min(v, (t - t0) / 1000)); clock.textContent = f(s); if (s < v) id = requestAnimationFrame(step); else { bl.forEach((b) => b.classList.remove('go')); say.textContent = word(v); } }; id = requestAnimationFrame(step); const ph = $('.wb-phones', ld).getBoundingClientRect(); if (ph.top > innerHeight * .75) $('.wb-phones', ld).scrollIntoView({ block: 'center', behavior: FX ? 'smooth' : 'auto' }); };
  rng.addEventListener('input', set); go.addEventListener('click', run); set();
}

// ---- one booking, three systems
const au = $('[data-auto]');
if (au) {
  const sl = $$('.wb-slots button', au), out = $$('[data-t]', au); let t = 0;
  const send = () => { clearTimeout(t); const w = sl.find((b) => b.getAttribute('aria-pressed') === 'true').textContent; au.classList.remove('sent'); void au.offsetWidth; t = setTimeout(() => { out.forEach((o) => (o.textContent = w)); au.classList.add('sent'); }, FX ? 60 : 0); };
  sl.forEach((b) => b.addEventListener('click', () => { sl.forEach((x) => x.setAttribute('aria-pressed', x === b)); au.classList.remove('sent'); })); $('[data-book]', au).addEventListener('click', send);
}
