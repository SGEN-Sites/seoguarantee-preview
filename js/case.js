// case studies: the climb, the dividers on the reports, the large view
import { FX, $, $$, clamp, loop } from './site.js?v=0f19de14';
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
const root = $('[data-climb]');
if (root) {
  const stage = $('.cs-stage', root), cv = $('.cs-cv', root), g = cv.getContext('2d'), pls = $$('.cs-pl', root), pit = $('.cs-pit', root), hd = $('.hd'), head = $('.cs-ch', root), top3 = root.classList.contains('cs-climb--t'), tall = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
  const R = pls.map((e) => +e.dataset.r), COLS = +root.dataset.cols, ROWS = +root.dataset.rows, PHI = Math.PI / 4, LEN = top3 ? 2400 : 3800; let W = 0, S = 0, q = 1, A, B, P = [], hw, slim, port, cx, hb, hr, cur = 0, last = -1, play = 0, t0 = 0, hold = null;
  // V: how far below the eye line a point lies and how large it looks; D is camera to glass
  const V = (y, yc, th, D, z = 0) => { const Y = y - yc, d = D + z, c = Math.cos(th), s = Math.sin(th), Z = Y * s + d * c; return Z < .12 ? null : [(Y * c - d * s) / Z, 1 / Z]; };
  // a pose is fixed by where a near storey and the far end lie on the screen
  const pose = (yc, th, D, y1, s1, y2, s2) => { const a = V(y1, yc, th, D)[0], b = V(y2, yc, th, D)[0], F = (s2 - s1) / (a - b); return { yc, th, D, F, cy: s1 + F * a }; };
  const px = (K, y) => V(y, K.yc, K.th, K.D)[1] * K.F;
  function size() {
    W = stage.clientWidth; S = stage.clientHeight; port = tall.matches; slim = port || W < 1180; q = Math.min(devicePixelRatio, 1.5); cv.width = W * q; cv.height = S * q; root.classList.toggle('slim', slim);
    root.classList.toggle('tight', port && S < 690); const u = clamp(S / 748, .84, 1.4), n1 = R.filter((r) => r === 1).length, n = slim ? 2 : COLS; hb = head.offsetTop + head.offsetHeight; hr = $('h2', head).offsetWidth + head.offsetLeft;
    // phones: two columns, the right one a little wider for the longest phrase
    const full = port ? Math.min(W - 40, 470) : W * .5, uneven = slim && !top3 && ROWS === 1 ? .085 : 0, pw = slim ? full / 2 - 4 : COLS > 5 ? Math.min(166 * u, (W * .715) / 6 - 10) : Math.min((ROWS > 1 ? 160 : 190) * u, (W * .6) / COLS - 12), ph = slim ? (top3 ? 78 : ROWS > 1 ? 43 : 50) : top3 ? 158 * u : ROWS > 1 ? 118 * u : 132 * u, gap = slim ? 7 : 18, slot = pw + (slim ? 8 : 12);
    stage.style.setProperty('--ph', ph.toFixed(1) + 'px'); stage.style.setProperty('--u', slim ? 1 : u.toFixed(3)); cx = port ? W / 2 : slim ? W * .71 : W - slot * COLS / 2 - W * .026;
    const up = top3 ? (slim ? 2 : 1) : slim ? Math.ceil(n1 / 2) : ROWS, floor = port ? S - 150 : S * .925, a0 = top3 ? 97 : 99, line = port ? hb + 20 + up * (ph + gap) : top3 ? S * (slim ? .56 : .53) : Math.max(S * .3 + (up - 1) * (ph + gap), S * .475);
    B = slim && !top3 ? pose(99 + .35, -PHI, .45, 99, line, 0, floor) : pose(99 + 1.95, -PHI, 2.5, a0, line, 0, floor); A = pose(-1.35, PHI, 2.5, 0, port ? Math.max(S * .45, hb + 80) : S * (ROWS > 1 ? .5 : .62), 100, port ? hb + 10 : S * .06); hw = (port ? W * .56 : slim ? W * .32 : slot * COLS / 2 + (COLS > 5 ? 230 : 190)) / px(B, 99);
    const used = {}, col = [0, 0]; P = pls.map((el, i) => { const r = R[i] || 3, k = (used[r] = (used[r] ?? -1) + 1), odd = k === n1 - 1 && n1 % 2, c = !slim || top3 ? i % n : r === 1 ? (odd ? 1 : k % 2) : r === 2 ? 0 : 1, r0 = slim ? col[c]++ : Math.floor(i / n), row = top3 ? 0 : slim ? (r === 1 ? (odd ? Math.ceil(k / 2) : Math.floor(k / 2)) : r === 2 ? k : 0) : ROWS - 1 - r0;
      const w = pw * (1 + (c ? uneven : -uneven)), x1 = slim ? (c ? full / 2 - w / 2 : w / 2 - full / 2) : (c - (n - 1) / 2) * slot; el.style.setProperty('--pw', w.toFixed(1) + 'px'); return { r, r0, row, x1, x0: port ? x1 : x1 * 1.04 + (W / 2 - cx) * .6, y1: 100 - r, race: [.5, -.62, .34, -.4, .66, -.3, .45, -.55, .28, -.36][i % 10] * (slim ? .12 : ROWS > 1 ? .22 : 1) }; });
    if (slim) for (const side of [-1, 1]) P.filter((o) => Math.sign(o.x1) === side).sort((a, b) => a.r - b.r || b.row - a.row).forEach((o, i) => { o.r0 = i; }); const rows = Math.max(...P.map((o) => o.r0)); P.forEach((o) => { o.ride = rows - o.r0; o.ph = ph; o.gap = gap; if (slim) o.race = (rows / 2 - o.r0) * .05; }); last = -1;
  }
  function draw(p0) {
    const p = top3 ? mix(.71, 1, p0) : p0, E = smooth(.05, .84, p), T = smooth(.12, .8, p), K = { yc: mix(A.yc, B.yc, E), th: mix(A.th, B.th, T), D: mix(A.D, B.D, T), F: mix(A.F, B.F, T), cy: mix(A.cy, B.cy, T) }, hi = smooth(.5, .95, p), down = K.th < 0;
    const pr = (X, y, z) => { const v = V(y, K.yc, K.th, K.D, z); return v && [cx + X * v[1] * K.F, K.cy - v[0] * K.F, v[1] * K.F]; }, quad = (a, b, c, d) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); }, seg = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }, ramp = (a, b, ...c) => { const G = g.createLinearGradient(a[0], a[1], b[0], b[1]); c.forEach((x, i) => G.addColorStop(i / (c.length - 1), x)); return G; };
    g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = ramp([0, 0], [0, S], down ? '#1A0C32' : '#24103F', '#160A2C', '#07040E'); g.fillRect(0, 0, W, S);
    // the light at the top
    const roof = pr(0, 99.4, 0); if (roof) { const r = clamp(roof[2] * 6, port ? 90 : 150, W * .6), G = g.createRadialGradient(roof[0], roof[1], 0, roof[0], roof[1], r); G.addColorStop(0, `rgba(255,200,70,${mix(.62, .3, hi)})`); G.addColorStop(.3, `rgba(190,92,180,${mix(.26, .16, hi)})`); G.addColorStop(1, 'rgba(123,47,247,0)'); g.fillStyle = G; g.fillRect(0, 0, W, S); }
    const L = []; for (let n = 0; n <= 100; n++) { const f = pr(0, n, 0), b = pr(0, n, 1.4); if (f && b && f[1] > -500 && f[1] < S + 600) L.push([n, f, b]); }
    if (L.length > 1) {
      const lo = L[0][0], hn = L.at(-1)[0], l0 = pr(-hw, lo, 0), l1 = pr(-hw, hn, 0), r0 = pr(hw, lo, 0), r1 = pr(hw, hn, 0), nr = down ? l1 : l0, fr = down ? l0 : l1;
      quad(l0, r0, r1, l1); g.fillStyle = ramp([0, nr[1]], [0, fr[1]], 'rgba(120,58,214,.34)', 'rgba(80,32,156,.44)', 'rgba(26,10,54,.8)'); g.fill();
      // storeys, far ones first: top three gold, page one warm, the rest violet
      L.sort((a, b) => a[1][2] - b[1][2]);
      for (const [n, f, b] of L) { const w = hw * f[2], wb = hw * b[2], a = clamp(f[2] / 74) ** .7, gold = n >= 97, page = n >= 90;
        if (Math.abs(f[1] - b[1]) > 1.2) { quad([cx - w, f[1]], [cx + w, f[1]], [cx + wb, b[1]], [cx - wb, b[1]]); g.fillStyle = gold ? `rgba(255,176,60,${.15 * a})` : `rgba(150,96,240,${(page ? .18 : .1) * a})`; g.fill(); g.strokeStyle = `rgba(196,160,255,${.22 * a})`; g.lineWidth = 1; seg([cx - wb, b[1]], [cx + wb, b[1]]); }
        if (!n) continue; g.strokeStyle = gold ? `rgba(255,201,6,${.4 + .6 * a})` : page ? `rgba(255,216,130,${.18 + .5 * a})` : `rgba(178,140,246,${.1 + .5 * a})`; g.lineWidth = clamp(f[2] * (gold ? .034 : .02), .6, gold ? 4 : 2.4); seg([cx - w, f[1]], [cx + w, f[1]]); }
      for (let i = 0; i <= 12; i++) { const X = -hw + hw * i / 6, a = pr(X, lo, 0), b = pr(X, hn, 0), e = i % 12 === 0; g.strokeStyle = ramp(down ? b : a, down ? a : b, e ? 'rgba(255,220,130,.9)' : 'rgba(206,176,255,.34)', e ? 'rgba(200,160,255,.15)' : 'rgba(200,168,255,.03)'); g.lineWidth = e ? 2.4 : 1.3; seg(a, b); }
    }
    // the words of the section keep a calm ground of their own
    if (port) { const b = (a) => `rgba(27,12,52,${a})`; g.fillStyle = ramp([0, 0], [0, hb + 50], b(.97), b(.97), b(.96), b(.95), b(.9), b(0)); g.fillRect(0, 0, W, hb + 50); } else { const ry = hb + 130, k = (hr + 230) / ry, G = g.createRadialGradient(0, 0, 0, 0, 0, ry); G.addColorStop(0, 'rgba(27,12,52,.97)'); G.addColorStop(.62, 'rgba(27,12,52,.9)'); G.addColorStop(1, 'rgba(27,12,52,0)'); g.save(); g.scale(k, 1); g.fillStyle = G; g.fillRect(0, 0, W, S); g.restore(); }
    // the ground: whatever lies under it is not in the top 100
    const z = pr(0, 0, 0), gy = z ? z[1] : S + 400; if (gy < S + 40) { g.fillStyle = '#08040F'; g.fillRect(0, gy, W, S - gy + 2); g.fillStyle = ramp([0, gy], [0, gy + 150], 'rgba(120,70,190,.34)', 'rgba(120,70,190,0)'); g.fillRect(0, gy, W, 150); g.fillStyle = '#EDE5FB'; g.fillRect(0, gy - 1.5, W, 3); }
    if (!slim && !top3 && p > .8) { g.textAlign = 'right'; g.textBaseline = 'middle'; g.globalAlpha = smooth(.82, .94, p); for (const [st, t] of [[1, '1'], [2, '2'], [3, '3'], [10, '10, the end of page one']]) { const f = pr(-hw, 100 - st, 0); if (!f || P.some((o) => o.r === st && cx + o.x1 - 100 < f[0])) continue; g.fillStyle = st < 4 ? '#FFD84A' : '#E2D6F8'; g.font = `600 ${(st < 4 ? 20 : 17) * clamp(S / 748, 1, 1.3)}px Mona,Arial,sans-serif`; g.fillText(t, f[0] - 14, f[1]); } g.globalAlpha = 1; }
    // each phrase: a rail of light from the ground, and its plate
    let lit = 0; const s0 = px(B, 99), X = smooth(.05, .42, p), go = smooth(.03, .15, p), dock = smooth(.3, .82, p);
    const at = P.map((o) => { const y = top3 ? 97 : mix(-1.18, o.y1, E) + o.race * Math.sin(Math.PI * E), v = pr(0, y, 0), sc = !v || slim ? 1 : clamp(v[2] / s0, .9, 1.06), step = (o.ph + o.gap) * sc; if (!v) return null; const base = v[1] - (top3 ? (slim ? (1 - o.r0) * step : 0) : mix(o.ride, o.row, dock) * step); return { x: cx + mix(o.x0, o.x1, X), y: top3 ? base : mix(gy + (slim ? 34 : 44) + (o.r0 + 1) * step, base, go), k: v[2], g: v[1], sc }; });
    // on a phone the whole group stays under the words
    const lift = port ? Math.max(0, hb + 14 - Math.min(...at.map((a, i) => (a ? a.y - P[i].ph : 1e9)))) : 0;
    P.forEach((o, i) => {
      const el = pls[i], a = at[i], on = top3 ? p0 > .3 + i * .16 : p > .885 + i * (.09 / pls.length); el.style.visibility = a ? '' : 'hidden'; if (!a) return; const y = a.y + lift;
      if (!top3 && E > .003 && L.length) { const lo = Math.min(...L.map((l) => l[0])), f = pr((a.x - cx) / a.k, lo, 0), v = [a.x, Math.max(a.g, y - 4)]; if (f) for (const [w, c0, c1] of [[.15, 'rgba(255,190,70,0)', 'rgba(255,200,90,.22)'], [.032, 'rgba(255,214,120,.1)', 'rgba(255,240,190,1)']]) { const k = Math.min(w * a.k, slim ? 9 * w / .15 : 99); const kf = k * f[2] / a.k; g.fillStyle = ramp(f, v, c0, c1); quad([f[0] - kf, f[1]], [f[0] + kf, f[1]], [v[0] + k, v[1]], [v[0] - k, v[1]]); g.fill(); } }
      el.style.transform = `translate3d(${(a.x - el.offsetWidth / 2).toFixed(1)}px,${(y - el.offsetHeight).toFixed(1)}px,0) scale(${a.sc.toFixed(3)})`; el.classList.toggle('lit', on); lit += on;
    });
    if (pit) pit.style.transform = gy < S + 60 ? `translate3d(${(port ? head.offsetLeft : mix(head.offsetLeft, cx - pit.offsetWidth / 2, smooth(.5, .8, p))).toFixed(1)}px,${(gy + 11).toFixed(1)}px,0)` : 'translate3d(0,-200px,0)';
    root.classList.toggle('done', lit === pls.length);
  }
  const prog = () => { const r = root.getBoundingClientRect(); return clamp((hd.offsetHeight - r.top) / Math.max(1, r.height - S - innerHeight * .22)); }, again = () => { size(); draw(cur); };
  root.classList.add('on'); cur = FX ? prog() : 1; again(); new ResizeObserver(() => { if (stage.clientWidth !== W || Math.abs(stage.clientHeight - S) > 1) again(); }).observe(stage); document.fonts.ready.then(again); new MutationObserver(() => setTimeout(again, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  // the page scroll is the lift; the button rides it once more without scrolling
  loop(root, (t) => { if (!FX) return; if (play) { t0 ||= t; cur = clamp((t - t0) / LEN); if (cur === 1) { play = 0; hold = scrollY; } } else { const to = prog(); if (hold !== null && Math.abs(scrollY - hold) > 40) hold = null; if (hold === null) { cur += (to - cur) * .16; if (Math.abs(to - cur) < .0004) cur = to; } } if (Math.abs(cur - last) > .00004) { last = cur; draw(cur); } });
  const btn = $('[data-replay]', root); if (!FX) btn.hidden = true; btn.addEventListener('click', () => { t0 = 0; play = 1; hold = null; }); for (const e of ['wheel', 'touchmove']) addEventListener(e, () => { play = 0; }, { passive: true });
}

// the divider follows the range input: mouse, touch and arrow keys
for (const f of $$('[data-ba]')) {
  const v = $('.cs-ba__v', f), r = $('input', f), end = +r.value; let own = false; const set = (x) => v.style.setProperty('--x', x); r.addEventListener('input', () => { own = true; set(r.value); });
  if (FX) { set(96); new IntersectionObserver((es, o) => { if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); let t0; const go = (t) => { t0 ||= t; const k = clamp((t - t0 - 250) / 900); if (own) return; const x = mix(96, end, 1 - (1 - k) ** 3); set(x.toFixed(2)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: .45 }).observe(v); }
  $('[data-zoom]', f).addEventListener('click', (e) => zoom(f, e.currentTarget));
}
let dz; function zoom(f, from) {
  if (!dz) { dz = document.createElement('dialog'); dz.className = 'cs-z'; dz.innerHTML = '<div class="cs-z__b"><h2 id="cs-zt"></h2><button type="button" aria-label="Close the large report"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="cs-z__g"></div>'; dz.setAttribute('aria-labelledby', 'cs-zt'); document.body.append(dz); $('button', dz).onclick = () => dz.close(); dz.addEventListener('click', (e) => e.target === dz && dz.close()); dz.addEventListener('close', () => { document.documentElement.style.overflow = ''; dz._f.focus({ preventScroll: true }); }); }
  dz._f = from; $('h2', dz).textContent = $('h3', f).textContent; const box = $('.cs-z__g', dz); box.replaceChildren(...['b', 'a'].map((k) => { const fig = document.createElement('figure'), p = document.createElement('p'), pic = $(`.cs-ba__${k} picture`, f).cloneNode(true); p.textContent = k === 'b' ? 'Before' : 'After'; $$('source', pic).forEach((s) => (s.sizes = '1172px')); fig.append(p, pic); return fig; })); document.documentElement.style.overflow = 'hidden'; dz.showModal(); dz.scrollTo(0, 0);
}
