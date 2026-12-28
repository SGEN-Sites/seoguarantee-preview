// /services/local-seo: the searcher on the map, the street that stays, the profile taken apart. Without this file everything is a plain, complete page.
import { FX, PHONE, $, $$, clamp, near, loop } from './site.js?v=0f19de14';
const seen = (el, c, th) => { if (!el) return; const o = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); el.classList.add(c); } }, { threshold: th }); o.observe(el); };

// ---- search from anywhere. Points are pixels of the 1920x1200 picture; the weights are invented and only show the idea
{
  const box = $('[data-map]'), pl = $('[data-plane]'), me = $('.lo-me'), lines = $$('.lo-line', pl), dots = $$('.lo-g', pl).map((el) => [el, +el.dataset.x, +el.dataset.y]), names = $$('[data-n]', box), sws = $$('[data-sw]', box), live = $('[data-live]', box);
  const M = [[565, 557], [1355, 640], [981, 998]], NAME = ['Competitor A', 'Competitor B', 'Your business'], BASE = [.62, .52, .1], on = [0, 0];
  const Y0 = PHONE.matches ? 790 : 700; let x = 930, y = Y0, k = 1, took = false, last = '', say = 0, glide = 0;
  const rank = (a, b) => { const s = M.map(([p, q], i) => BASE[i] + (i === 2 ? on[0] * .36 + on[1] * .4 : 0) - Math.hypot(a - p, b - q) / 1000); return [0, 1, 2].sort((p, q) => s[q] - s[p]); };
  const draw = (tell) => {
    const r = rank(x, y), X = x * k, Y = y * k; me.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0)`;
    lines.forEach((l, i) => { const [a, b] = M[i]; l.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${Math.atan2(b - y, a - x).toFixed(4)}rad) scaleX(${((Math.hypot(a - x, b - y) * k) / 100).toFixed(4)})`; });
    if (r.join() !== last) { last = r.join(); names.forEach((n) => n.style.setProperty('--y', r.indexOf(+n.dataset.n))); lines.forEach((l, i) => { l.dataset.k = r.indexOf(i) + 1; }); }
    if (tell) { clearTimeout(say); say = setTimeout(() => { live.textContent = `From here: first ${NAME[r[0]]}, second ${NAME[r[1]]}, third ${NAME[r[2]]}.`; }, 450); }
  };
  const paint = (wave) => dots.forEach(([el, a, b]) => { const v = String(rank(a, b).indexOf(2) + 1); if (el.dataset.k === v) return; const set = () => { el.dataset.k = v; if (FX) el.animate([{ transform: 'scale(.1)' }, { transform: 'scale(1.7)', offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; wave && FX ? setTimeout(set, Math.hypot(a - M[2][0], b - M[2][1]) * .5) : set(); });
  const size = () => { k = pl.offsetWidth / 1920; draw(); }, take = () => { took = true; cancelAnimationFrame(glide); box.classList.add('took'); };
  const put = (a, b, tell = true) => { const p = PHONE.matches; x = clamp(a, p ? 500 : 330, p ? 1420 : 1640); y = clamp(b, p ? 150 : 240, p ? 1120 : 985); draw(tell); };
  const to = (a, b) => { if (!FX) return put(a, b); const x0 = x, y0 = y, t0 = performance.now(); const f = (t) => { const e = 1 - (1 - clamp((t - t0) / 420)) ** 3; put(x0 + (a - x0) * e, y0 + (b - y0) * e, e === 1); if (e < 1) glide = requestAnimationFrame(f); }; glide = requestAnimationFrame(f); };
  me.style.left = me.style.top = '0'; box.classList.add('live'); new ResizeObserver(size).observe(pl); size(); paint();
  let off = null;
  me.addEventListener('pointerdown', (e) => { if (e.button) return; take(); const r = pl.getBoundingClientRect(); off = [e.clientX - r.left - x * k, e.clientY - r.top - y * k]; me.setPointerCapture(e.pointerId); });
  me.addEventListener('pointermove', (e) => { if (!off) return; const r = pl.getBoundingClientRect(); put((e.clientX - r.left - off[0]) / k, (e.clientY - r.top - off[1]) / k); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) me.addEventListener(t, () => { off = null; });
  pl.addEventListener('click', (e) => { if (e.target.closest('.lo-me')) return; take(); const r = pl.getBoundingClientRect(); to((e.clientX - r.left) / k, (e.clientY - r.top) / k); });
  me.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); take(); const s = e.shiftKey ? 140 : 45; put(x + d[0] * s, y + d[1] * s); });
  sws.forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.sw; on[i] ^= 1; b.setAttribute('aria-checked', !!on[i]); take(); paint(true); draw(true); }));
  // until someone takes over, the searcher walks between the three lamps
  if (FX) { let t0 = 0; loop(pl, (t) => { if (took) return; t0 ||= t; const s = (t - t0) / 1000, a = Math.min(1, s / 3); const p = PHONE.matches; put(930 + a * (p ? 90 : 150) * Math.sin(s * .52), Y0 + a * (p ? 110 : 150) * Math.sin(s * .83), false); }); }
}

// ---- phones: the seven parts fold to their titles, the first one open; on larger screens they stand open beside the street
{
  const rows = $$('.lo-pr'), set = (r, o) => { r.classList.toggle('op', o); $('button', r).setAttribute('aria-expanded', o); };
  const fold = () => rows.forEach((r, i) => {
    const h = $('h3', r), x = $('.lo-x', r), b = $('button', h);
    if (PHONE.matches && !b) { x.id = 'lo-x' + i; h.innerHTML = `<button type="button" aria-controls="lo-x${i}"><span>${h.innerHTML}</span><i aria-hidden="true"></i></button>`; r.classList.add('fold'); set(r, !i); h.firstChild.addEventListener('click', () => set(r, !r.classList.contains('op'))); }
    if (!PHONE.matches && b) { h.innerHTML = $('span', b).innerHTML; r.classList.remove('fold', 'op'); }
  });
  fold(); PHONE.addEventListener('change', fold);
}

if (FX) {
  $$('[data-rise]').forEach((el) => seen(el, 'in', PHONE.matches ? .12 : .3)); seen($('[data-open]'), 'open', .5);
  // the street: the camera moves along it while the seven rows pass, and the row you read is lit
  const sec = $('.lo-plan'), pic = $('[data-street] picture'), rows = $$('.lo-pr'); let raf = 0, vis = false;
  const read = () => { raf = 0; const r = sec.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight)); if (!PHONE.matches) { const w = pic.offsetWidth, v = pic.parentElement.offsetWidth; pic.style.transform = `translate3d(${(-(w - v * 1.12) * p * .62).toFixed(1)}px,0,0)`; } const m = innerHeight * .5; rows.forEach((x) => { const b = x.getBoundingClientRect(); x.classList.toggle('on', b.top <= m && b.bottom > m); }); };
  near(sec, (v) => { vis = v; if (v) read(); }, '10% 0px'); addEventListener('scroll', () => { if (vis) raf ||= requestAnimationFrame(read); }, { passive: true });
}
