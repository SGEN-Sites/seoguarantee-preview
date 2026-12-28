// /about: walking past the three walls, and the pillars that rise as you scroll
import { FX, PHONE, $, $$, clamp, near } from './site.js?v=0f19de14';
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), span = (v, a, b) => clamp((v - a) / (b - a));
if (FX) {
  // each wall holds still long enough to be read, the walk between two walls is short
  const sec = $('.ab-w'), tr = $('.ab-w__tr', sec), walls = $$('.ab-w__w', sec).map((w) => [$('.ab-w__p', w), $('.ab-w__t', w), $('.ab-w__g', w)]), blades = $$('.ab-w__b', sec);
  const stops = [.08, .5, .94], goal = () => { const r = sec.getBoundingClientRect(), hd = 72, m = r.height - innerHeight + hd; return clamp((hd - r.top) / m); };
  const at = (t) => ease(span(t, .16, .42)) + ease(span(t, .58, .84));
  let on = false, id = 0, p = -1, wide = !PHONE.matches;
  const paint = (v) => {
    tr.style.transform = `translate3d(${(-v * 100 / 3).toFixed(3)}%,0,0)`;
    walls.forEach(([a, b, c], i) => { const d = i - v; if (Math.abs(d) > 1.05) return; a.style.transform = `translate3d(${(-d * 7).toFixed(3)}%,0,0)`; b.style.transform = `translate3d(${(d * 9).toFixed(3)}vw,0,0)`; if (c) c.style.transform = `translate3d(${(d * 26).toFixed(3)}vw,0,0)`; });
    blades.forEach((b, k) => { const x = k + 1 - v; b.style.transform = `translate3d(${(50 + (x - .5) * 172).toFixed(3)}vw,0,0)`; });
  };
  const edge = (v) => tr.style.setProperty('--e', clamp(Math.abs(v - Math.round(v)) * 14).toFixed(2));
  const clear = () => { for (const e of [tr, ...walls.flat(), ...blades]) if (e) e.style.transform = ''; p = -1; };
  const run = () => { if (!on) return; const g = at(goal()); p = p < 0 ? g : Math.abs(g - p) < .0006 ? g : p + (g - p) * .16; paint(p); edge(p); id = requestAnimationFrame(run); };
  const start = (v) => { cancelAnimationFrame(id); on = v && wide; if (on) run(); };
  let seen = false; near(sec, (v) => { seen = v; start(v); }, '20% 0px');
  PHONE.addEventListener('change', () => { wide = !PHONE.matches; if (!wide) { on = false; clear(); } start(seen); });
  // reaching a link with the keyboard walks to its wall
  sec.addEventListener('focusin', (e) => { const w = e.target.closest('.ab-w__w'); if (!wide || !w || !e.target.matches(':focus-visible')) return; $('.ab-w__st', sec).scrollLeft = 0; const i = [...tr.children].indexOf(w), r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - 72 + (r.height - innerHeight + 72) * stops[i], behavior: 'smooth' }); });

  // steps slide in once
  const st = $('.ab-g__s'); const o = near(st, (v) => { if (v) { st.classList.add('on'); o.disconnect(); } }, '0px 0px -16% 0px');

  // pillars: ours starts low, meets the other one, then stands above it
  const pil = $$('[data-pil]').map((e) => ({ img: $('img', e), e, k: -1 })), box = $('.ab-p'); let po = false, pid = 0;
  const from = [.62, .72, .8];
  const prun = () => { if (!po) return; const vh = innerHeight, r = box.getBoundingClientRect(), ph = PHONE.matches; pil.forEach((q, i) => { let t; if (ph) { const b = q.e.closest('.ab-p__v').getBoundingClientRect(); t = span(vh - b.top, b.height * .62, b.height * .62 + vh * .34); } else t = span((vh - r.top) / (r.height + vh * .12), .34 + i * .11, .62 + i * .12); const g = 1 - (1 - t) ** 2.2; q.k = q.k < 0 ? g : Math.abs(g - q.k) < .0008 ? g : q.k + (g - q.k) * .14; q.img.style.transform = `translate3d(0,${((1 - q.k) * from[i] * 100).toFixed(2)}%,0)`; }); pid = requestAnimationFrame(prun); };
  near(box, (v) => { cancelAnimationFrame(pid); po = v; if (v) prun(); }, '10% 0px');
}
