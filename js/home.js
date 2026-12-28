// homepage: the flight, the three exhibits, the facade, the house, the towers, the reviews and the lamp
import { ROOT, FX, PHONE, $, $$, clamp, near, once, loop, loadImg, depth } from './site.js?v=0f19de14';
const ph = () => PHONE.matches, A = ROOT + 'a/', two = (n) => String(n).padStart(2, '0'), idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60));
const ready = (f) => (document.readyState === 'complete' ? setTimeout(f, 60) : addEventListener('load', () => setTimeout(f, 60)));
const ease = (t) => t * t * (3 - 2 * t);
/** frames arrive coarse to fine, a few at a time, so the first swipe already has something to play */
function frames(n, url, first = [], lanes = 5) {
  const im = new Array(n), order = [...first]; for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += st) if (!order.includes(i)) order.push(i); if (!order.includes(n - 1)) order.splice(2, 0, n - 1);
  const o = { im, onadd: null, at(x) { const a = Math.floor(x), b = Math.ceil(x); if (im[a] && im[b]) return [im[a], im[b], x - a]; let best = null, d = 1e9; for (let i = 0; i < n; i++) if (im[i] && Math.abs(i - x) < d) { d = Math.abs(i - x); best = im[i]; } return best ? [best, null, 0] : null; } };
  const next = () => { const i = order.shift(); if (i === undefined) return; loadImg(url(i)).then((m) => { im[i] = m; o.onadd && o.onadd(); }).catch(() => {}).finally(next); }; for (let k = 0; k < lanes; k++) next(); return o;
}
function fit(cv, max = 1.8e6) { const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(max / Math.max(1, r.width * r.height))), w = Math.round(r.width * q), h = Math.round(r.height * q); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; return true; } return false; }
function cover(c, m, px, py, z = 1) { const W = c.canvas.width, H = c.canvas.height, s = Math.max(W / m.naturalWidth, H / m.naturalHeight) * z, w = m.naturalWidth * s, h = m.naturalHeight * s; c.drawImage(m, (W - w) * px, (H - h) * py, w, h); }
const play = (c, f, px, py, z) => { c.globalAlpha = 1; cover(c, f[0], px, py, z); if (f[1] && f[2] > .02) { c.globalAlpha = f[2]; cover(c, f[1], px, py, z); c.globalAlpha = 1; } };

// 1 ---- the flight up the ten results and through the page frame
const fly = $('[data-fly]');
if (fly && FX) {
  const cv = $('canvas', fly), c = cv.getContext('2d', { alpha: false }), txt = $('.fly__x', fly), sh = $('.fly__sh', fly), veil = $('.fly__v', fly), list = $('.fly__c', fly), caps = $$('li', list), num = $('.fly__n b', fly), plate = $('.fly__n', fly), n = ph() ? 44 : 60, dir = ph() ? 'fp' : 'fl', im = $('.fly__pic img', fly);
  const hello = $('.fly__w', fly), hi = $$('span', hello);
  let fr = null, p = -1, q = 0, ff = 0, dirty = true, cap = -2, pos = 0; const [ox, oy] = getComputedStyle(im).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  const goal = () => { const r = fly.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  ready(() => { fr = frames(n, (i) => `${A}hero/${dir}/${two(i)}.webp`, [0]); fr.onadd = () => (dirty = true); });
  new ResizeObserver(() => { if (fit(cv, 2.4e6)) dirty = true; }).observe(cv);
  loop(fly, () => {
    const g = goal(); if (p < 0) p = g; const d = g - p, rest = Math.abs(d) < .0004; p += rest ? d : d * .16;
    const f = clamp(p / .80) * (n - 1), to = rest ? Math.round(f) : f, df = to - ff; if (p === q && !dirty && !df) return; q = p; ff = Math.abs(df) > 1.2 || Math.abs(df) < .03 ? to : ff + df * (rest ? .2 : .6); // at rest the film stops on one whole frame
    const t = clamp((p - .015) / .10), z = ease(clamp((p - .74) / .26));
    if (fr && p > .002) { const a = fr.at(ff); if (a) { play(c, a, ox + (.52 - ox) * z, oy + ((ph() ? .54 : .6) - oy) * z, 1 + z * (ph() ? .95 : .3)); fly.classList.add('live'); } } else if (p <= .002) fly.classList.remove('live');
    txt.style.opacity = 1 - t; txt.style.transform = `translate3d(0,${-t * 60}px,0)`; txt.style.pointerEvents = t > .6 ? 'none' : ''; txt.style.visibility = t >= 1 ? 'hidden' : ''; sh.style.opacity = 1 - clamp((p - .02) / .16) * .9;
    const k = p < .12 ? -1 : p < .3 ? 0 : p < .48 ? 1 : p < .66 ? 2 : -1; plate.classList.toggle('on', p > .09 && p < .66); if (k !== cap) { cap = k; caps.forEach((x, i) => x.classList.toggle('on', i === k)); list.classList.toggle('on', k >= 0); }
    const r = 10 - Math.round(clamp((p - .03) / .42) * 9); if (r !== pos) { pos = r; num.textContent = r; }
    veil.style.opacity = ease(clamp((p - .70) / .30)) * .62; dirty = false;
    const w = clamp((p - .76) / .195), o = ease(clamp(w / .3)) * (1 - ease(clamp((w - .84) / .16))); hello.style.opacity = o; hello.style.visibility = o ? 'visible' : 'hidden'; hello.style.transform = `translateY(-50%) scale(${.8 + w * .3})`; hi.forEach((s, i) => (s.style.transform = `translateX(${(i ? 1 : -1) * (1 - ease(clamp(w / .5))) * 34}%)`)); // through the glass: the two halves of the greeting close up
  });
}

// 2 ---- three exhibits: they turn a little with the page and all the way with a finger or the mouse
for (const el of $$('[data-ex]')) once(el, () => {
  const m = ph(), t = m && innerWidth > 760, n = m ? 13 : 25, k = el.dataset.ex, cv = document.createElement('canvas'), c = cv.getContext('2d'), fr = frames(n, (i) => `${A}ex/${k}/${t ? 't/' : m ? 'm/' : ''}${two(i)}.webp`, [m ? 6 : 12], 3); cv.setAttribute('aria-hidden', 'true'); el.append(cv);
  let drag = null, off = 0, v = 0, x = -1, dirty = true; fr.onadd = () => (dirty = true); new ResizeObserver(() => { if (fit(cv, t ? 1.3e6 : 9e5)) dirty = true; }).observe(cv);
  el.addEventListener('pointerdown', (e) => { drag = [e.clientX, off]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', (e) => { if (drag) off = drag[1] + (e.clientX - drag[0]) / el.offsetWidth * 1.5; else if (e.pointerType === 'mouse') v = ((e.clientX - el.getBoundingClientRect().left) / el.offsetWidth - .5) * .34; }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => (drag = null)); el.addEventListener('pointerleave', () => { v = 0; });
  loop(el, () => { const r = el.getBoundingClientRect(), s = FX ? clamp((innerHeight - r.top) / (innerHeight + r.height)) : .5; if (!drag) off *= .985; const g = clamp(.12 + s * .76 + off + v); if (x < 0) x = g; x += (g - x) * .14; if (Math.abs(g - x) < .0006 && !dirty) return; const a = fr.at(x * (n - 1)); if (!a) return; c.clearRect(0, 0, cv.width, cv.height); const f = a[1] && a[2] > .5 ? a[1] : a[0]; c.drawImage(f, 0, 0, cv.width, cv.height); el.classList.add('live'); dirty = false; });
}, '70% 0px');

// a list that changes by itself while it is on screen, and stops for a while when somebody takes over
function auto(el, n, wait, show) { let i = 0, on = false, t = 0; const go = (k, by) => { i = (k + n) % n; show(i, by); arm(by ? 9000 : 0); }, arm = (extra = 0) => { clearTimeout(t); if (on && FX) t = setTimeout(() => go(i + 1), wait(i) + extra); }; near(el, (v) => { on = v; el.classList.toggle('run', v && FX); arm(); }, '-25% 0px'); el.addEventListener('focusin', () => clearTimeout(t)); el.addEventListener('focusout', () => arm(2000)); return { go: (k) => go(k, true), step: (d) => go(i + d, true) }; }
const swipe = (el, f) => { let s = null; el.addEventListener('pointerdown', (e) => { s = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', (e) => { if (!s) return; const x = e.clientX - s[0], y = e.clientY - s[1]; s = null; if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.4) f(x < 0 ? 1 : -1); }); el.style.touchAction = 'pan-y'; };

// 3 ---- the facade: the next client drops down the screen behind a bright edge, the search types itself
const fa = $('[data-fa]');
if (fa) {
  const im = $$('.fa__s img', fa), ds = $$('.fa__d', fa), tk = $$('.fa__t a', fa), edge = $('.fa__e', fa), low = $('.fa__m img', fa); let cur = 0, tid = 0;
  const get = (i) => { const x = im[(i + im.length) % im.length]; if (x.dataset.src) { x.src = x.dataset.src; x.removeAttribute('data-src'); } return x.complete && x.naturalWidth ? Promise.resolve() : new Promise((r) => { x.addEventListener('load', r, { once: true }); x.addEventListener('error', r, { once: true }); setTimeout(r, 1200); }); };
  const type = (d) => { const s = $('.fa__q span', d), t = s.dataset.t || (s.dataset.t = s.textContent); clearInterval(tid); if (!FX) return; s.setAttribute('aria-label', t); let n = 0; const put = () => { s.innerHTML = ''; const a = document.createElement('span'), b = document.createElement('span'); a.textContent = t.slice(0, n); b.textContent = t.slice(n); b.style.visibility = 'hidden'; s.append(a, b); if (n++ >= t.length) clearInterval(tid); }; put(); tid = setInterval(put, Math.min(38, 900 / t.length)); };
  const show = async (i) => { if (i === cur) return; const was = cur; cur = i; ds.forEach((d, k) => { d.classList.toggle('on', k === i); d.inert = k !== i; }); tk.forEach((d, k) => d.classList.toggle('on', k === i)); $('.fa__n b', fa).textContent = i + 1; type(ds[i]); await get(i); if (cur !== i) return; im.forEach((x, k) => { x.classList.toggle('was', k === was); x.classList.toggle('on', k === i); }); if (low) low.src = im[i].src.replace('-1360', '-720');
    if (FX) { const o = { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)' }, h = edge.parentNode.offsetHeight; im[i].animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], o); edge.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${h}px)`, opacity: 1 }], o); } get(i + 1); };
  const run = auto(fa, im.length, () => 4600, show); $$('[data-go]', fa).forEach((b) => b.addEventListener('click', () => run.step(+b.dataset.go))); tk.forEach((a, i) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); run.go(i); })); swipe($('.fa__b', fa), (d) => run.step(d)); swipe($('.fa__i', fa), (d) => run.step(d)); once(fa, () => { get(0); get(1); type(ds[0]); }, '-10% 0px');
}

// 4 ---- the house: rooms light up one after another
const hs = $('[data-hs]'); if (hs && FX) near(hs, (v) => { if (v && !hs.classList.contains('in')) hs.classList.add('in', 'go'); }, '-22% 0px');

// 5 ---- the towers: 100 windows each, lit on the render's own windows
const tw = $('[data-tw]');
if (tw) {
  const G = { l: [[5.05, 19.19, 26.52, 21.95, 26.52, 69.85, 5.05, 70.48], [38.95, 18.4, 61.05, 18.4, 61.05, 70.65, 38.95, 70.65], [73.48, 21.95, 94.95, 19.19, 94.95, 70.48, 73.48, 69.85]], p: [[7.54, 36.12, 30.9, 36.77, 30.9, 69.49, 7.54, 69.7], [38.11, 35.68, 61.89, 35.68, 61.89, 69.85, 38.11, 69.85], [69.1, 36.77, 92.46, 36.12, 92.46, 69.7, 69.1, 69.49]] };
  const quad = (q) => { const [x0, y0, x1, y1, x2, y2, x3, y3] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D; return (u, v) => { const w = g * u + h * v + 1; return [((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / w, ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / w]; }; };
  const cv = $('.tw__w canvas', tw), c = cv.getContext('2d'), bs = $$('.tw__m button', tw), W = .0706, HH = .0686, gx = (1 - 10 * W) / 9, gy = (1 - 10 * HH) / 9;
  const win = []; let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let t = 0; t < 3; t++) { const o = [...Array(100).keys()]; for (let i = 99; i; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } o.forEach((k, r) => win.push({ t, r: r % 100, k, a: 0, d: 0 })); }
  let lit = null, goalN = 0, t0 = 0, busy = false;
  const path = (w, P) => { const x = (w.k % 10) * (W + gx), y = Math.floor(w.k / 10) * (HH + gy), e = .004; for (const [i, [a, b]] of [[x - e, y - e], [x + W + e, y - e], [x + W + e, y + HH + e], [x - e, y + HH + e]].entries()) { const [px, py] = P[w.t](a, b); c[i ? 'lineTo' : 'moveTo'](px / 100 * cv.width, py / 100 * cv.height); } c.closePath(); };
  const draw = (now) => { const P = G[ph() ? 'p' : 'l'].map(quad); let more = false; c.clearRect(0, 0, cv.width, cv.height); const full = [], part = []; let sum = 0; for (const w of win) { const g = w.r < goalN ? 1 : 0, k = clamp((now - t0 - w.d) / 260); w.a = FX ? w.from + (g - w.from) * k : g; if (FX && k < 1) more = true; sum += w.a; if (w.a > .99) full.push(w); else if (w.a > .01) part.push(w); }
    const go = (l, a) => { if (!l.length) return; c.save(); c.globalAlpha = a; c.beginPath(); l.forEach((w) => path(w, P)); c.clip(); c.drawImage(lit, 0, 0, cv.width, cv.height); c.restore(); }; go(full, 1); part.forEach((w) => go([w], w.a)); const y = ph() ? .775 : .825; c.save(); c.globalAlpha = Math.min(1, sum / 300 * 1.25); c.beginPath(); c.rect(0, cv.height * y, cv.width, cv.height * (1 - y)); c.clip(); c.drawImage(lit, 0, 0, cv.width, cv.height); c.restore(); if (more) requestAnimationFrame(draw); else busy = false; };
  const paint = () => { if (!lit || busy) return; busy = true; requestAnimationFrame(draw); };
  const set = (n) => { bs.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === n)); for (const w of win) { w.from = w.a; w.d = (w.r % 25) * 22 + w.t * 60; } goalN = n; t0 = performance.now(); paint(); };
  win.forEach((w) => (w.from = 0)); let seq = []; bs.forEach((b) => b.addEventListener('click', () => { seq.forEach(clearTimeout); set(+b.dataset.n); })); new ResizeObserver(() => { if (fit(cv, 2.2e6)) paint(); }).observe(cv);
  once(tw, async () => { const o = $('.tw__w img', tw); o.loading = 'eager'; const u = ph() ? 'towers/p1' : 'towers/l1', w = o.offsetWidth * Math.min(devicePixelRatio, 1.5); const src = (ph() ? [720, 1080] : [1280, 1920, 2400]).find((x) => x >= w * .85) || (ph() ? 1080 : 2400); lit = await loadImg(`${A}${u}-${src}.avif`).catch(() => loadImg(`${A}${u}-${ph() ? 720 : 1280}.webp`)); fit(cv, 2.2e6); if (!FX) { set(50); return; } let done = false; near($('.tw__b', tw), (v) => { if (!v || done) return; done = true; set(20); seq = [setTimeout(() => set(40), 1300), setTimeout(() => set(50), 2600)]; }, '-24% 0px'); }, '90% 0px');
}

// 6 ---- reviews on their steps
const rv = $('[data-rv]');
if (rv) { const q = $$('.rv__q blockquote', rv), b = $$('.rv__s button', rv), run = auto(rv, q.length, (i) => 3200 + q[i].textContent.length * 26, (i) => { q.forEach((x, k) => { x.classList.toggle('on', k === i); x.inert = k !== i; }); b.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', k === i); }); }); b.forEach((x, i) => x.addEventListener('click', () => run.go(i))); swipe($('.rv__q', rv), (d) => run.step(d)); }

// 7 ---- page two: a lamp that swings by itself and follows the pointer
const p2 = $('[data-p2]');
if (p2 && FX) once(p2, () => { const m = ph(), cv = $('canvas', p2), c = cv.getContext('2d', { alpha: false }), fr = frames(13, (i) => `${A}lamp/${m ? 'p' : 'l'}/${two(i)}.webp`, [6], 4), [ox, oy] = m ? [.5, .82] : [.7, 0]; let a = 0, v = 0, aim = null, last = 0, f0 = -1; new ResizeObserver(() => { if (fit(cv, 1.6e6)) f0 = -1; }).observe(cv); p2.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') aim = Math.round((clamp((e.clientX / innerWidth - .25) / .75) * 2 - 1) * 6) / 6; }); p2.addEventListener('pointerleave', () => (aim = null));
  loop(p2, (t) => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; const g = aim === null ? Math.sin(t / 1000 * 1.25) * .82 : aim; v += ((g - a) * 9 - v * 3.1) * dt; a = clamp(a + v * dt, -1, 1); const f = 6 + a * 6; if (Math.abs(f - f0) < .03) return; const x = fr.at(f); if (!x) return; f0 = f; play(c, x, ox, oy); p2.classList.add('live'); }); }, '60% 0px');

// 8 ---- the founder hall: real depth behind, the magazine closer to the eye
const fo = $('.fo__s'); if (fo && FX) ready(() => once(fo, () => depth(fo), '30% 0px'));
const mg = $('.fo__m'); if (mg && FX) loop(mg.parentNode, () => { const r = mg.parentNode.getBoundingClientRect(); mg.style.setProperty('--py', `${clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * 46}px`); });
idle(() => {});
