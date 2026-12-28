// conversion rate optimization: visitors roll towards the door, gaps lose them, plates close the gaps
import { FX, PHONE, ROOT, $, $$, clamp, near, loop, loadImg } from './site.js?v=0f19de14';
const mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), ease = (t) => t * t * (3 - 2 * t);
const r = .5, W = 1.75, N = 1.05, DT = 1 / 120;                 // ball radius, half the path, depth of a gap. One unit is one ball
const RY = (p) => 132 + 262 * p + 8 * p * p;                    // the road of the six parts, same line as in cro.mjs

/** the world: u runs along the path, v across it (plus is the near side), y is height above the floor */
function world({ L, g, gl, leak, from }) {
  const top = (u) => .45 + (L - u) * .05, side = (i) => (i % 2 ? -1 : 1), shut = [0, 0, 0, 0], want = [0, 0, 0, 0], balls = [], log = []; let wait = 0;
  const hole = (u, v) => g.findIndex((a, i) => shut[i] < .7 && u > a && u < a + gl && v * side(i) > W - N);
  const rail = (u, s) => u < L - leak && !g.some((a, i) => side(i) === s && shut[i] < .7 && u > a && u < a + gl);
  const end = (b, ok) => { log.push(ok); if (log.length > 20) log.shift(); b.done = 1; };
  const add = () => { const q = rnd(-1.15, 1.15); if (balls.some((b) => !b.s && b.u < from + 1.3 && Math.abs(b.v - q) < 1)) return; balls.push({ u: from, v: q, y: top(from), du: rnd(3.6, 4.6), dv: rnd(-2.6, 2.6), bi: rnd(-1.4, 1.4), dy: 0, vt: rnd(3.9, 4.7), s: 0, k: Math.random() * 4 | 0, dark: 0, gold: 0, a: 1, t: 0 }); };
  const step = () => {
    for (let i = 0; i < 4; i++) shut[i] = clamp(shut[i] + (want[i] - shut[i] > 0 ? DT * 3 : want[i] < shut[i] ? -DT * 3 : 0));
    if ((wait -= DT) < 0) { add(); wait = rnd(.3, .56); }
    for (const b of balls) {
      if (!b.s) {                                                                    // rolling: slope against drag, walls where there are rails
        b.du += (b.vt - b.du) * 1.5 * DT; b.dv += (b.bi - b.dv * .25) * DT; b.u += b.du * DT; b.v += b.dv * DT; b.y = top(b.u);
        const s = Math.sign(b.v) || 1; if (Math.abs(b.v) > W - r && b.dv * s > 0 && rail(b.u, s)) { b.v = s * (W - r); b.dv *= -.9; }
        const h = hole(b.u, b.v);
        if (h >= 0) { b.s = 1; b.h = h; b.dv = s * Math.max(.9, Math.abs(b.dv)); b.du *= .7; end(b, 0); } else if (Math.abs(b.v) > W + .05) { b.s = 1; b.h = -1; b.dv = s * Math.max(.8, Math.abs(b.dv)); b.du *= .75; end(b, 0); }
        else if (b.u > L - 2.4) { b.gold = clamp(b.gold + DT * 2.6); if (b.u > L - .1) { if (!b.done) end(b, 1); b.a -= DT * 3.4; } }
      } else {                                                                       // tipped over the edge: falls, bounces, rolls out, fades
        b.t += DT; b.dy -= 13 * DT; b.y += b.dy * DT; b.u += b.du * DT; b.v += b.dv * DT; b.dark = clamp(b.dark + DT * 2.4);
        b.gold = clamp(b.gold - DT * 4); if (b.y < 0) { b.y = 0; b.dy = b.dy < -1.2 ? b.dy * -.36 : 0; b.du *= .8; b.dv *= .9; }
        if (!b.y) { const f = 1 - 1.5 * DT; b.du *= f; b.dv *= f; }
        if (b.h >= 0 && Math.abs(b.v) < W + .2) { const a = g[b.h] + r, z = g[b.h] + gl - r; if (b.u > z) { b.u = z; b.du *= -.4; } if (b.u < a) { b.u = a; b.du *= -.4; } if (b.y < top(b.u) - .3) b.dv += Math.sign(b.v) * 2 * DT; }
        if (b.t > 2.8) b.a -= DT * 1.6;
      }
    }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { // equal glass balls: swap the speed along the line between them
      const a = balls[i], b = balls[j]; if (a.s !== b.s || (a.s && Math.abs(a.y - b.y) > .8)) continue; const x = b.u - a.u, z = b.v - a.v, d = Math.hypot(x, z); if (d >= 1 || !d) continue;
      const nx = x / d, nz = z / d, p = (1 - d) / 2, q = (a.du - b.du) * nx + (a.dv - b.dv) * nz; a.u -= nx * p; a.v -= nz * p; b.u += nx * p; b.v += nz * p; if (q > 0) { const e = q * .92; a.du -= e * nx; a.dv -= e * nz; b.du += e * nx; b.dv += e * nz; }
    }
    for (let i = balls.length; i--;) if (balls[i].a <= 0) balls.splice(i, 1);
  };
  return { L, g, gl, leak, top, side, shut, want, balls, log, step };
}

const box = $('[data-run]');
if (box && FX) {
  const stage = $('[data-stage]', box), list = $('[data-gaps]', box), count = $('[data-count]', box), num = $('[data-n]', box), say = $('[data-say]', box), cv = [0, 1, 2].map(() => document.createElement('canvas')), [bg, live, fg] = cv.map((c) => c.getContext('2d'));
  let w, P, mode, cw, ch, sheet = null, last = 0, acc = 0, top2d, mask, lit = -1, shown = -1, timer = 0; const on = [0, 0, 0, 0];
  const soft = document.createElement('canvas'); soft.width = soft.height = 64; { const c = soft.getContext('2d'), a = c.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(96,38,0,.72)'); a.addColorStop(.5, 'rgba(110,46,0,.4)'); a.addColorStop(1, 'rgba(120,50,0,0)'); c.fillStyle = a; c.fillRect(0, 0, 64, 64); }
  // ---- the switches: the four lines become buttons
  const sw = $$('.cr-gap', list).map((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = d.className; b.innerHTML = d.innerHTML; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', 'false'); d.replaceWith(b); b.addEventListener('click', () => flip(i)); for (const [e, v] of [['pointerenter', i], ['focus', i], ['pointerleave', -1], ['blur', -1]]) b.addEventListener(e, () => { lit = v; }); return b; });
  function flip(i) { on[i] ^= 1; w.want[i] = on[i]; sw[i].setAttribute('aria-checked', !!on[i]); clearTimeout(timer); timer = setTimeout(() => { const c = on.map((v, k) => (v ? k + 1 : 0)).filter(Boolean); say.textContent = `${c.length ? `With ${c.length === 4 ? 'all four gaps' : (c.length > 1 ? 'gaps ' : 'gap ') + c.join(' and ')} closed` : 'With every gap open'}, ${tally()} of the last 20 reached the door. Illustration, not client data.`; }, 11000); }
  const tally = () => w.log.reduce((a, b) => a + b, 0);
  // ---- the camera: a pinhole on the near side, looking down the path
  function camera() {
    const m = PHONE.matches, [phi, el, dist] = m ? [38, 34, 22] : [64, 21, 36], a = phi * Math.PI / 180, e = el * Math.PI / 180, F = [Math.cos(a) * Math.cos(e), -Math.sin(e), -Math.sin(a) * Math.cos(e)], U = [Math.cos(a) * Math.sin(e), Math.cos(e), -Math.sin(a) * Math.sin(e)], X = [Math.sin(a), 0, Math.cos(a)], T = [w.L * .5, 0, 0], C = T.map((t, i) => t - F[i] * dist), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const raw = (u, y, v) => { const p = [u - C[0], y - C[1], v - C[2]], z = dot(p, F); return [dot(p, X) / z, -dot(p, U) / z, 1 / z]; };
    const A = raw(1.4, w.top(1.4), 0), B = raw(w.L, w.top(w.L), 0), hi = raw(w.L, w.top(w.L) + 5.8, -W), lo = m ? raw(3.5, 0, 4.2) : raw(6, 0, W + 1.6), S = m ? (ch - 184) * (cw > 560 ? .9 : 1) / (lo[1] - hi[1]) : Math.min(cw * .82 / (B[0] - A[0]), (list.offsetTop - stage.offsetTop - 48) / (lo[1] - hi[1])), ox = m ? cw * .93 - S * raw(w.L, 3, W + .7)[0] : cw * .82 - S * B[0], oy = (m ? 126 : 26) - S * hi[1];
    P = (u, y, v) => { const q = raw(u, y, v); return [ox + S * q[0], oy + S * q[1], S * q[2]]; };
  }
  const path = (pts, p = new Path2D()) => { pts.forEach((q, i) => { const [x, y] = P(...q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); return p; };
  const onTop = (u, v, h = 0) => [u, w.top(u) + h, v], wall = (a, b, v, h0, h1) => path([[a, w.top(a) + h1, v], [b, w.top(b) + h1, v], [b, h0 === null ? 0 : w.top(b) + h0, v], [a, h0 === null ? 0 : w.top(a) + h0, v]]);
  const grad = (c, a, b, ...s) => { const g = c.createLinearGradient(a[0], a[1], b[0], b[1]); s.forEach(([t, k]) => g.addColorStop(t, k)); return g; };
  const pane = (c, a, b, v, h = 1, al = 1) => { if (b - a < .05) return; const p = wall(a, b, v, 0, h), k = P(a, 0, v)[2], nearSide = v > 0; c.globalAlpha = al; c.fillStyle = nearSide ? 'rgba(108,52,92,.30)' : 'rgba(150,72,44,.42)'; c.fill(p); c.strokeStyle = 'rgba(70,28,50,.8)'; c.lineWidth = Math.max(1, k * .035); c.stroke(p); const [x, y] = P(a, w.top(a) + h, v), [x2, y2] = P(b, w.top(b) + h, v); c.strokeStyle = '#FFC906'; c.lineWidth = Math.max(1.6, k * .075); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.globalAlpha = 1; };
  const spans = (s) => { const o = []; let a = -9; w.g.forEach((q, i) => { if (w.side(i) === s) { o.push([a, q]); a = q + w.gl; } }); o.push([a, w.L - w.leak]); return o; };
  // ---- everything that stands still, painted once per size
  function paint(d) {
    const { L, g, gl, top } = w, u0 = -9, ne = [0, 2], fa = [1, 3], D = 5.2, q = .62;
    const pts = [onTop(u0, W)]; ne.forEach((i) => pts.push(onTop(g[i], W), onTop(g[i], W - N), onTop(g[i] + gl, W - N), onTop(g[i] + gl, W))); pts.push(onTop(L, W), onTop(L, -W)); [...fa].reverse().forEach((i) => pts.push(onTop(g[i] + gl, -W), onTop(g[i] + gl, N - W), onTop(g[i], N - W), onTop(g[i], -W))); pts.push(onTop(u0, -W));
    top2d = path(pts); mask = path(pts); const faces = []; { let a = u0; ne.forEach((i) => { faces.push([a, g[i]]); a = g[i] + gl; }); faces.push([a, L]); } faces.forEach(([a, b]) => mask.addPath(wall(a, b, W, null, 0)));
    const c = bg, [dx, dy, dk] = P(L, top(L) + 2.4, 0); c.clearRect(0, 0, cw, ch);
    // shadow of the whole slab: the shape itself is drawn far off the canvas, only its soft shadow lands here
    c.save(); c.shadowColor = 'rgba(126,56,0,.6)'; c.shadowBlur = dk * d; c.shadowOffsetX = 9e3 * d; c.translate(-9e3, 0); c.fill(path([[u0, 0, -W], [L + .8, 0, -W - .4], [L + 1.1, 0, W + 1.4], [u0, 0, W + 1.05]])); c.restore();
    // light behind and around the door
    let gr = c.createRadialGradient(dx, dy, 0, dx, dy, dk * 8.5); gr.addColorStop(0, 'rgba(255,246,190,.95)'); gr.addColorStop(.35, 'rgba(255,226,110,.5)'); gr.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    // inside the gaps
    g.forEach((a, i) => { const s = w.side(i), v1 = s * W, v0 = s * (W - N); c.fillStyle = 'rgba(116,48,0,.5)'; c.fill(path([[a, 0, v0], [a + gl, 0, v0], [a + gl, 0, v1], [a, 0, v1]])); const e = path([[a + gl, top(a + gl), v0], [a + gl, top(a + gl), v1], [a + gl, 0, v1], [a + gl, 0, v0]]); c.fillStyle = '#7A4468'; if (s < 0) c.fill(e); });
    // the top: dark gloss, warmer towards the light
    const A = P(1, top(1), 0), B = P(L, top(L), 0); c.fillStyle = grad(c, A, B, [0, '#2B1036'], [.45, '#43204A'], [.8, '#6B3A5C'], [1, '#C99A8C']); c.fill(top2d);
    c.save(); c.clip(top2d);
    for (const [a, b] of spans(-1)) { c.globalAlpha = .3; c.fillStyle = '#C46A34'; c.fill(wall(a, b, -W, 0, -1)); } c.globalAlpha = 1;
    { const m = path([[L, top(L), -W], [L, top(L), W], [L, top(L) - 5.4, W], [L, top(L) - 5.4, -W]]), e = P(L, top(L) - 5, 0); c.fillStyle = grad(c, B, e, [0, 'rgba(255,253,240,.98)'], [.5, 'rgba(255,238,200,.5)'], [1, 'rgba(255,226,170,0)']); c.fill(m); }
    c.strokeStyle = '#FFC906'; c.lineWidth = Math.max(1.4, A[2] * .06); c.beginPath(); { const a = P(u0, top(u0), -.1), b = P(L - .6, top(L - .6), -.1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
    // numbers painted on the path, just before each gap
    g.forEach((a, i) => { const m = PHONE.matches, u = a - (m ? .75 : 1.05), v = w.side(i) * (W - N / 2), o = P(u, top(u), v), e = P(u + .1, top(u + .1), v), f = P(u, top(u), v + .1), ex = [(e[0] - o[0]) * 10, (e[1] - o[1]) * 10], ev = [(f[0] - o[0]) * 10, (f[1] - o[1]) * 10], z = 1.45 / 100; c.save(); c.transform(...(m ? [ev[0] * z, ev[1] * z, -ex[0] * z, -ex[1] * z] : [ex[0] * z, ex[1] * z, ev[0] * z, ev[1] * z]), o[0], o[1]); c.font = "600 100px 'Mona X',Arial,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFD23C'; c.fillText(i + 1, 0, 6); c.restore(); });
    c.restore();
    // near gaps: their back wall and the lit end, then the front face
    ne.forEach((i) => { const a = g[i], b = a + gl; c.fillStyle = grad(c, P(a, top(a), W - N), P(a, 0, W - N), [0, '#351541'], [1, '#6E3214']); c.fill(wall(a, b, W - N, null, 0)); c.fillStyle = '#7A4468'; c.fill(path([onTop(b, W - N), onTop(b, W), [b, 0, W], [b, 0, W - N]])); });
    faces.forEach(([a, b]) => { const m = (Math.max(a, 1) + b) / 2, p = P(m, top(m), W), e = P(m + .5, top(m + .5), W), o = P(m, 0, W), x = e[0] - p[0], y = e[1] - p[1], k = ((o[0] - p[0]) * -y + (o[1] - p[1]) * x) / (x * x + y * y); c.fillStyle = grad(c, p, [p[0] - y * k, p[1] + x * k], [0, '#451F45'], [.3, '#28112A'], [1, '#5A2A10']); c.fill(wall(a, b, W, null, 0)); });
    for (const [a, b] of spans(-1)) pane(c, a, b, -W);
    // the door
    const f = (v0, v1, y0, y1, u = L) => path([[u, y0, v0], [u, y1, v0], [u, y1, v1], [u, y0, v1]]), t = top(L), Z = .85;
    c.fillStyle = '#231028'; c.fill(path([[L, 0, W + q], [L, t + D + q, W + q], [L + Z, t + D + q, W + q], [L + Z, 0, W + q]])); c.fillStyle = '#6A3E58'; c.fill(path([[L, t + D + q, -W - q], [L, t + D + q, W + q], [L + Z, t + D + q, W + q], [L + Z, t + D + q, -W - q]]));
    c.fillStyle = grad(c, P(L, t + D, 0), P(L, 0, 0), [0, '#4A2444'], [1, '#2C1230']); c.fill(f(-W - q, W + q, 0, t + D + q)); c.save(); c.shadowColor = 'rgba(255,240,170,.95)'; c.shadowBlur = dk * 1.3; c.fillStyle = grad(c, P(L, t + D, 0), P(L, t, 0), [0, '#FFFBE6'], [.6, '#FFFFFB'], [1, '#FFFDF0']); c.fill(f(-W, W, t, t + D)); c.restore();
    c.fillStyle = '#BFA3AE'; c.fill(path([[L, t, -W], [L, t + D, -W], [L + Z, t + D - .1, -W], [L + Z, t, -W]])); c.strokeStyle = '#FFC906'; c.lineWidth = Math.max(2, dk * .09); c.beginPath(); [[t, -W], [t + D, -W], [t + D, W], [t, W]].forEach(([y, v], i) => { const [x, z] = P(L, y, v); i ? c.lineTo(x, z) : c.moveTo(x, z); }); c.stroke();
    if (PHONE.matches) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = grad(c, [0, ch - 70], [0, ch - 3], [0, 'rgba(0,0,0,0)'], [1, '#000']); c.fillRect(0, ch - 70, cw + 2, 74); c.globalCompositeOperation = 'source-over'; }
    fg.clearRect(0, 0, cw, ch); for (const [a, b] of spans(1)) pane(fg, a, b, W);
  }
  // ---- everything that moves
  const spr = (k, x, y, d, a, flip) => { if (a <= 0) return; live.globalAlpha = a; if (flip) { live.save(); live.translate(x, y); live.scale(1, -1); live.drawImage(sheet, k * 132, 0, 132, 132, -d / 2, -d / 2, d, d); live.restore(); } else live.drawImage(sheet, k * 132, 0, 132, 132, x - d / 2, y - d / 2, d, d); };
  const ball = (b) => { const [x, y, k] = P(b.u, b.y + r, b.v), d = k * 1.04; if (b.dark < 1) spr(b.k, x, y, d, b.a * (b.gold ? 1 - b.gold * .999 : 1)); if (b.dark) spr(4, x, y, d, b.a * b.dark); if (b.gold) spr(5, x, y, d, b.a * b.gold); };
  const shade = (b) => { const [x, y, k] = P(b.u + .3, 0, b.v + .12), a = b.a * clamp(1 - b.y / 2.6); live.globalAlpha = a; live.drawImage(soft, x - k * .95, y - k * .42, k * 1.9, k * .84); };
  function draw() {
    const c = live, { balls, shut, g, gl, top, side } = w, back = [], road = [], front = []; c.clearRect(0, 0, cw, ch);
    for (const b of balls) (b.s ? (b.v > 0 ? front : b.y > top(b.u) - .32 && Math.abs(b.v) < W + .1 ? road : back) : road).push(b);
    back.forEach(shade); back.sort((a, b) => a.v - b.v).forEach(ball); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.fill(mask); c.globalCompositeOperation = 'source-over';
    g.forEach((a, i) => { const t = ease(shut[i]), s = side(i); if (lit === i) { c.strokeStyle = '#FFF3BF'; c.lineWidth = 4; c.stroke(path([onTop(a, s * (W - N)), onTop(a + gl, s * (W - N)), onTop(a + gl, s * W), onTop(a, s * W)])); } if (!t) return; const o = s * (1 - t) * 2.2, v0 = s * (W - N) + o, v1 = s * W + o, h = (1 - t) * .5, A = P(a, top(a), v0), B = P(a + gl, top(a + gl), v1); c.globalAlpha = clamp(t * 2.4);
      const e = s > 0 ? v1 : v0; c.fillStyle = '#8A5600'; c.fill(path([onTop(a, e, h), onTop(a + gl, e, h), onTop(a + gl, e, h - .2), onTop(a, e, h - .2)])); c.fillStyle = grad(c, A, B, [0, '#FFE98F'], [.4, '#FFC906'], [1, '#D08A00']); c.fill(path([onTop(a, v0, h), onTop(a + gl, v0, h), onTop(a + gl, v1, h), onTop(a, v1, h)])); c.globalAlpha = 1; if (s < 0 && t > .5) pane(c, a, a + gl, -W, (t - .5) * 2, (t - .5) * 2); });
    c.save(); c.clip(top2d); for (const b of road) if (!b.s) { const [x, y, k] = P(b.u, b.y - r, b.v); spr(b.gold > .5 ? 5 : b.k, x, y, k * 1.04, .34 * b.a, 1); } c.restore();
    road.sort((a, b) => b.u - a.u || a.v - b.v).forEach(ball); front.forEach(shade); front.sort((a, b) => a.v - b.v).forEach(ball); c.globalAlpha = 1;
    g.forEach((a, i) => { const t = (ease(shut[i]) - .5) * 2; if (side(i) > 0 && t > 0) pane(c, a, a + gl, W, t, t); });
  }
  function size(force) {
    const b = stage.getBoundingClientRect(), m = PHONE.matches ? 'p' : 'd', d = Math.min(1.5, devicePixelRatio || 1); if (!force && b.width === cw && b.height === ch) return; cw = b.width; ch = b.height;
    if (m !== mode) { mode = m; w = world(m === 'p' ? { L: 16.4, g: [2.4, 5.6, 8.8, 11.6], gl: 2.2, leak: 2.4, from: -4.5 } : { L: 25.5, g: [4.2, 9, 13.8, 18.4], gl: 3, leak: 2.7, from: -4.5 }); on.forEach((v, i) => { w.want[i] = w.shut[i] = v; }); for (let i = 0; i < 8e3 && (w.log.length < 20 || i < 3e3); i++) w.step(); }
    cv.forEach((c, i) => { c.width = Math.round(cw * d); c.height = Math.round(ch * d); [bg, live, fg][i].setTransform(d, 0, 0, d, 0, 0); }); camera(); paint(d);
  }
  loadImg(ROOT + 'a/cr/balls.webp').then((im) => {
    sheet = im; stage.classList.add('live'); cv.forEach((c) => { c.setAttribute('aria-hidden', 'true'); stage.append(c); }); count.hidden = false; size(1); draw(); document.fonts.ready.then(() => setTimeout(() => { size(1); }, 400)); new ResizeObserver(() => size()).observe(stage);
    loop(stage, (t) => { acc = Math.min(acc + (t - (last || t)) / 1000, .05); if (t - last > 300) acc = 0; last = t; while (acc >= DT) { w.step(); acc -= DT; } draw(); const n = tally(); if (n !== shown) { shown = n; num.textContent = n; } });
    // a gap can also be closed where it is
    const at = (e) => { const q = stage.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; let best = -1, d = 1e9; w.g.forEach((a, i) => { const p = P(a + w.gl / 2, w.top(a), w.side(i) * (W - N / 2)), k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; best = i; if (k > Math.max(44, p[2] * 1.7)) best = -1; } }); return best; };
    stage.addEventListener('click', (e) => { const i = at(e); if (i >= 0) flip(i); }); stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { lit = at(e); stage.style.cursor = lit < 0 ? '' : 'pointer'; } }); stage.addEventListener('pointerleave', () => { lit = -1; });
  }).catch(() => {});
}

// ---- six parts: the ball keeps to the middle of the screen and lights each gate it passes
{ const rd = $('[data-road]'), b = rd && $('.cr-roll', rd);
  if (rd) { const gates = $$('.cr-gate', rd), inv = (y) => (-262 + Math.sqrt(262 * 262 + 32 * (y - 132))) / 16, H = +rd.style.getPropertyValue('--h'); let p = null;
    const put = () => { const q = rd.getBoundingClientRect(), ph = PHONE.matches; if (ph) { const y = clamp((innerHeight * .5 - q.top) / q.height, .01, .985), t = y; p = p === null || !FX ? t : mix(p, t, .14); b.style.transform = `translate(${30 + 9 * Math.sin(p * Math.PI * 11)}px,${(p * q.height).toFixed(1)}px) scale(.62)`; return; }
      const f = q.height / H, t = clamp(inv(Math.max(20, (innerHeight * .56 - q.top) / f)), -.28, 6.2); p = p === null || !FX || Math.abs(p - t) > 3 ? t : mix(p, t, .12); b.style.transform = `translate(${((720 + 335 * Math.sin(Math.PI * p)) / 1440 * q.width).toFixed(1)}px,${(RY(p) * f).toFixed(1)}px) scale(${(.72 + .13 * p).toFixed(3)})`; gates.forEach((g, i) => g.classList.toggle('on', p > i + .5)); };
    if (FX) loop(rd, put); else { put(); gates.forEach((g) => g.classList.add('on')); } } }

// ---- A and B: the traffic is split, then the winner gets all of it
{ const s = $('[data-ab]'); if (s) { const tabs = $$('.cr-tabs button', s), tx = $$('.cr-tx p', s), balls = $$('.cr-traffic .cr-b', s); let st = 0, turn = 0, live = false; const run = [];
    const go = (b, i) => { if (!live) return; const q = s.firstElementChild.getBoundingClientRect(), h = q.height, d = b.offsetWidth, half = q.width / 2, off = half * (PHONE.matches ? .5 : .66), dir = st === 2 ? 1 : turn++ % 2 ? 1 : -1, x0 = half + rnd(-.08, .08) * half, x1 = half + dir * (off + rnd(-.03, .03) * h), f = (t) => `translate(${(mix(x0, x1, Math.pow(t, 1.5))).toFixed(1)}px,${(h * mix(1, .845, 1 - Math.pow(1 - t, 1.9))).toFixed(1)}px) scale(${mix(1.25, .5, t).toFixed(3)})`;
      const a = b.animate(Array.from({ length: 9 }, (_, k) => ({ transform: f(k / 8), opacity: k % 8 ? 1 : 0 })), { duration: rnd(2300, 2900), easing: 'linear' }); run[i] = a; a.onfinish = () => go(b, i); };
    const set = (i) => { st = i; s.dataset.s = i; tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i)); tx.forEach((t, k) => t.classList.toggle('on', k === i)); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => set(i)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (i + d + 3) % 3; tabs[n].focus(); set(n); }); });
    if (FX) { balls.forEach((b) => { b.style.left = b.style.top = '0'; b.style.opacity = 0; }); near(s, (on) => { if (on && !live) { live = true; balls.forEach((b, i) => { run[i] ? run[i].play() : setTimeout(() => go(b, i), i * 330); }); } else if (!on) { live = false; run.forEach((a) => a && a.pause()); } }, '0px'); } } }

// ---- the curtain opens as you scroll to the stage
{ const s = $('.cr-proof__s'); if (s && FX) { let o = 0; loop(s, () => { const q = s.getBoundingClientRect(), t = clamp((innerHeight * .92 - q.top) / (innerHeight * .5)); if (Math.abs(t - o) < .001) return; o = mix(o, t, .12); if (Math.abs(t - o) < .002) o = t; s.style.setProperty('--o', ease(o).toFixed(4)); }); s.style.setProperty('--o', 0); } }
