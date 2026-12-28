// /seo-audit: a line of light reads a real page. Scrolling moves it from part to part; a title in the list takes it there. Without motion the titles alone do it
import { FX, $, $$, clamp, loop, near } from './site.js?v=a742bd60';
const S = $('[data-scan]');
if (S) {
  const L = $$('.au-l li', S), R = L.map((l) => l.dataset.r.split(' ').map(Number)), Z = $('.au-z', S), im = $('.au-z__i', S), fr = $('.au-z__f', S), ln = $('.au-ln', Z), O = $('.au-o', S), of = $('.au-o__f', S), ol = $('.au-ln', O), PW = 864, PH = 2246.4, n = L.length;
  let k = -1, box = [0, 0, 0, 0];
  const set = (i) => { if (i === k) return; k = i; L.forEach((l, j) => { l.classList.toggle('on', j === i); $('button', l).setAttribute('aria-expanded', j === i); }); place(); };
  // the camera: the part fills most of the window and never leaves the page
  const place = () => { const [x, y, w, h] = R[k], vw = Z.clientWidth, vh = Z.clientHeight, u = vw / PW, s = clamp(Math.min(.86 * vw / (w * u), .6 * vh / (h * u)), Math.max(1, vh / (PH * u)), 2.5), tx = clamp(vw / 2 - (x + w / 2) * u * s, vw - PW * u * s, 0), ty = clamp(vh / 2 - (y + h / 2) * u * s, vh - PH * u * s, 0); im.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; const p = 5; box = [x * u * s + tx - p, y * u * s + ty - p, w * u * s + p * 2, h * u * s + p * 2]; fr.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`;
    const o = O.clientWidth / PW; of.style.cssText = `left:${x * o}px;top:${y * o}px;width:${w * o}px;height:${Math.max(6, h * o)}px`; };
  const line = (q) => { const [, y, , h] = R[k], o = O.clientWidth / PW; ln.style.transform = `translateY(${box[1] + box[3] * q}px)`; ol.style.transform = `translateY(${(y + h * q) * o}px)`; };
  const top = () => S.getBoundingClientRect().top + scrollY, hd = () => $('.hd').offsetHeight, len = () => S.offsetHeight - innerHeight;
  L.forEach((l, i) => { const b = $('button', l); b.addEventListener('click', () => { if (FX) scrollTo({ top: top() + len() * (i + .5) / n, behavior: 'smooth' }); else { set(i); line(.5); } }); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key], m = L[i + d]; if (d && m) { e.preventDefault(); const t = $('button', m); t.focus({ preventScroll: true }); t.click(); } }); });
  set(0); line(.5); new ResizeObserver(() => { place(); line(.5); }).observe(Z);
  if (FX) { let c = 0; loop(S, () => { const p = clamp((hd() - S.getBoundingClientRect().top) / Math.max(1, S.offsetHeight - innerHeight)) * n, i = Math.min(n - 1, Math.floor(p)); set(i); const q = clamp((p - i) * 1.25 - .1); c += (q - c) * .2; line(c); }); }
}
// the four stages light up one after another
const r = $('[data-route]');
if (r && FX) { const li = $$('li', r); near($('ol', r), (v) => { if (v) li.forEach((l, i) => setTimeout(() => l.classList.add('on'), 150 + i * 260)); }, '0px 0px -28% 0px'); }
