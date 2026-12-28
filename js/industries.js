// /industries: five rooms. Each holds still while the next one arrives: from the left, from above, through a doorway, by a turn of the house, and in two halves that meet. Without this file the rooms simply follow each other.
import { FX, ROOT, $, $$, clamp, once, loop, loadImg } from './site.js?v=0f19de14';
const box = $('.in-rooms'), ix = $('.in-ix', box), links = $$('a', ix), pinned = matchMedia('(min-width:1000px) and (min-height:600px) and (min-aspect-ratio:5/4)');
const R = $$('.in-r', box).map((el) => ({ el, way: el.dataset.way, st: $('.in-st', el), pic: $('.in-pic', el), tx: $('.in-tx', el), kids: [...$('.in-tx', el).children], half: $$('.in-half', el), lip: [] }));
const ease = (t) => t * t * (3 - 2 * t), P = R.map(() => 0); let on = false, vh = 1, hd = 72, E = 1, D = 1, w = 1, y0 = [], cur = -1, seen = -1;
for (const r of R) { const n = { above: 1, push: 2, split: 1 }[r.way] || 0; for (let i = 0; FX && i < n; i++) { const s = document.createElement('i'); s.className = 'in-lip'; s.setAttribute('aria-hidden', 'true'); r.st.append(s); r.lip.push(s); } }
const T = (e, t) => { if (e && e._t !== t) { e._t = t; e.style.transform = t; } }, O = (e, o) => { o = o > .995 ? '' : o.toFixed(3); if (e._o !== o) { e._o = o; e.style.opacity = o; e.classList.toggle('mute', o !== '' && +o < .02); } };
function fit() {
  const was = on; on = FX && pinned.matches; box.classList.toggle('on', on); vh = innerHeight; w = box.clientWidth; hd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hd')) || 72; E = vh * .72; D = vh * .46; y0 = R.map((r) => r.el.offsetTop + box.offsetTop); seen = -1;
  if (was && !on) for (const r of R) { r.vis = null; r.el.classList.remove('off'); r.st.style.background = ''; for (const e of [r.st, r.pic, r.tx, ...r.kids, ...r.half, ...r.lip]) { e._t = e._o = null; e.style.transform = e.style.opacity = ''; e.classList.remove('mute'); } }
}
/** words arrive after their room and leave as soon as the next one moves */
const words = (r, a, n, nx) => { const o = clamp((a - .62) / .3) * (1 - clamp(n * (nx === 'push' ? 8 : 3))); O(r.tx, o); r.kids.forEach((k, i) => T(k, a < 1 ? `translate3d(0,${((1 - clamp((a - .55 - i * .06) / .33)) * 34).toFixed(1)}px,0)` : '')); };
function draw(r, i, e, n) {   // e: how far this room has arrived, n: how far the next one has
  const u = 1 - e, m = ease(n), next = R[i + 1]?.way; let st = '', pic = '';
  if (r.way === 'left') pic = `translate3d(${-17 * u}%,0,0) scale(${1 + .34 * u})`;
  if (r.way === 'above') { st = `translate3d(0,${-100 * u}%,0)`; pic = `translate3d(0,${64 * u}%,0)`; O(r.lip[0], clamp(u * 6)); }
  if (r.way === 'push') { const a = .09 + .91 * e, b = .46 + .54 * e, k = .66 + .34 * e; st = u ? `scale(${a},${b})` : ''; pic = u ? `scale(${k / a},${k / b})` : ''; for (const l of r.lip) { T(l, `scaleX(${1 / a})`); O(l, clamp(u * 7)); } }
  if (r.way === 'turn') st = u ? `perspective(${w * 1.5}px) translateZ(${-w * (.5 + .16 * Math.sin(e * Math.PI))}px) rotateY(${90 * u}deg) translateZ(${w / 2}px)` : '';
  if (r.way === 'split') { T(r.half[0], u ? `translate3d(${-101 * u}%,0,0)` : ''); T(r.half[1], u ? `translate3d(${101 * u}%,0,0)` : ''); O(r.lip[0], clamp((e - .9) * 10) * clamp(1 - (P[i] - .96) * 25)); r.st.style.background = u ? 'none' : ''; }
  if (n) { if (next === 'above') pic = `translate3d(0,${9 * m}%,0)`; if (next === 'push') pic = `scale(${1 + .42 * m})`; if (next === 'turn') st = `perspective(${w * 1.5}px) translateZ(${-w * (.5 + .16 * Math.sin(m * Math.PI))}px) rotateY(${-90 * m}deg) translateZ(${w / 2}px)`; if (next === 'split') pic = `scale(${1 + .08 * m})`; }
  T(r.st, st); T(r.pic, pic); words(r, e, n, next);
}
function index(i) { if (i === cur) return; cur = i; links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); const ul = $('ul', ix), a = links[i]; if (a && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.parentNode.offsetLeft - ul.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: FX ? 'smooth' : 'auto' }); }
// ---- the ribbon turns as you scroll: 24 rendered views on a canvas laid over the still picture
const tr = R.find((r) => r.way === 'turn'), port = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'); let fr = [], cv, cx, last = -1;
if (FX && tr) once(tr.el, async () => { const v = port.matches ? 'p' : 'l'; fr = (await Promise.all(Array.from({ length: 24 }, (_, i) => loadImg(`${ROOT}a/in/turn/${v}${String(i).padStart(2, '0')}.webp`).catch(() => null)))).filter(Boolean); if (fr.length < 24) { fr = []; return; } cv = document.createElement('canvas'); cv.width = fr[0].naturalWidth; cv.height = fr[0].naturalHeight; cv.setAttribute('aria-hidden', 'true'); cx = cv.getContext('2d'); }, '160% 0px');
function turn(t) { if (!cx) return; const f = clamp(t) * 23, a = Math.floor(f), k = Math.round((f - a) * 8) / 8, id = a + k; if (id === last) return; last = id; cx.globalAlpha = 1; cx.drawImage(fr[a], 0, 0); if (k && fr[a + 1]) { cx.globalAlpha = k; cx.drawImage(fr[a + 1], 0, 0); } if (!cv.isConnected) tr.pic.append(cv); }
function frame() {
  const s = scrollY + hd; let i = 0;
  if (on) {
    R.forEach((r, k) => { const goal = k ? clamp((s - y0[k]) / E) : clamp((s + vh - hd - y0[0]) / (vh - hd)); P[k] += (goal - P[k]) * .2; if (Math.abs(goal - P[k]) < .0008) P[k] = goal; if (k && P[k] > .5) i = k; });
    R.forEach((r, k) => { const n = k < 4 ? P[k + 1] : 0, p = r.way === 'push' ? clamp((P[k] - .14) / .86) : P[k], vis = (!k || p > .001) && n < .999; if (r.vis !== vis) { r.vis = vis; r.el.classList.toggle('off', !vis); } if (vis) draw(r, k, ease(p), n); });
    links.forEach((a, k) => { const f = clamp(k < i ? 1 : k > i ? 0 : (s - y0[k] - (k ? E * .5 : 0)) / (D + E * (k && k < 4 ? 1 : .5))).toFixed(3); if (a._f !== f) { a._f = f; a.style.setProperty('--f', f); } });
    if (tr.vis) { const k = R.indexOf(tr); turn((s - y0[k]) / (E + D)); }
  } else {
    const line = scrollY + vh * .45; R.forEach((r, k) => { if (line >= y0[k]) i = k; });
    for (const r of R) { const b = r.pic.getBoundingClientRect(); if (b.bottom < -40 || b.top > vh + 40) continue; const e = ease(clamp((vh - b.top) / (vh * .62))), u = 1 - e, im = r.pic.firstElementChild; way(r, im, u); if (r === tr) turn((vh - b.top) / (vh + b.height * .55)); }
    links.forEach((a, k) => a.style.setProperty('--f', k === i ? 1 : 0));
  }
  index(i);
}
/** the same five ways in, for one picture at a time on a small screen */
function way(r, im, u) {
  if (r.way === 'left') T(im, `translate3d(${-22 * u}%,0,0) scale(${1 + .44 * u})`);
  if (r.way === 'above') T(im, `translate3d(0,${-38 * u}%,0) scale(${1 + .1 * u})`);
  if (r.way === 'push') T(im, `scale(${1.55 - .55 * (1 - u)})`);
  if (r.way === 'split') { T(r.half[0], `translate3d(${-60 * u}%,0,0)`); T(r.half[1], `translate3d(${60 * u}%,0,0)`); }
}
// rooms that are not on show stay readable for screen readers and reachable with Tab; the room then comes to rest by itself
if (FX) { R.forEach((r, k) => r.el.addEventListener('focusin', (e) => { if (on && e.target.matches(':focus-visible') && (P[k] < .98 || (k < 4 && P[k + 1] > .02))) scrollTo({ top: y0[k] - hd + (k ? E : 0), behavior: 'instant' }); }));
  fit(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); }); addEventListener('load', fit); new ResizeObserver(() => { y0 = R.map((r) => r.el.offsetTop + box.offsetTop); }).observe(document.body); loop(box, frame); }
else { const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) index(R.findIndex((r) => r.el === e.target)); }, { rootMargin: '-45% 0px -50% 0px' }); R.forEach((r) => o.observe(r.el)); }
