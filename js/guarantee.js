// /first-page-seo-guarantee: the hundred plates, the two machines and the index of clients
import { FX, PHONE, ROOT, $, $$, clamp, near, once, loop, loadImg } from './site.js?v=0f19de14';

// ---- a hundred plates, one for each key phrase. They stand up as the date moves; the numbers are the thresholds of the promise
const F = $('[data-plates]');
if (F) {
  const N = 100, inp = $('input', F), num = $('[data-num]', F), pre = $('[data-pre]', F), say = $('[data-say]', F), places = $$('[data-p]', F), dates = $$('[data-d]', F);
  let day = 365, place = 0, dirty = true, touched = false, run = 0;
  const count = (d) => Math.floor((d < 90 ? (d - 1) / 89 * 20 : d < 180 ? 20 + (d - 90) / 9 * 2 : 40 + (d - 180) / 18.5) + 1e-6);
  // which phrases arrive first is different in each place: scattered, but never two neighbours in a row
  const rank = [5, 19, 58].map((s) => { const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const left = [...Array(N).keys()], out = []; while (left.length) { let best = 0, far = -1; for (let t = 0; t < 7; t++) { const k = Math.floor(r() * left.length), a = left[k]; let d = 99; for (const b of out.slice(-14)) d = Math.min(d, Math.hypot(a % 10 - b % 10, (a - a % 10 - b + b % 10) / 10)); if (d > far) { far = d; best = k; } } out.push(left.splice(best, 1)[0]); } const q = []; out.forEach((p, i) => (q[p] = i)); return q; });
  const WHAT = ['of the 100 show your Business Profile in the map results', 'of the 100 are among the first ten organic results', 'of 100 searches with an AI answer name or link you there'], WHEN = ['', 'by day 90', 'by day 180', 'by the end of the first year'], NEXT = ['', ' Next date: day 180, at least 40.', ' Next date: the end of the first year, 50 or more.', ''];
  const show = () => {
    const m = day >= 365 ? 3 : day >= 180 ? 2 : day >= 90 ? 1 : 0; pre.textContent = m ? 'at least' : 'day'; num.textContent = m ? [0, 20, 40, 50][m] : day;
    say.textContent = m ? `${WHAT[place]} ${WHEN[m]}.${NEXT[m]}` : 'The work is under way. The first date is day 90, with at least 20 of the 100 on the first page.';
    inp.value = day; inp.style.setProperty('--k', (day - 1) / 364); inp.setAttribute('aria-valuetext', m ? `Day ${day}: at least ${num.textContent} of 100 ${WHEN[m]}` : `Day ${day}, before the first date`); dirty = true;
  };
  const glide = (to, ms, then) => { cancelAnimationFrame(run); if (!FX) { day = to; show(); return; } const from = day, t0 = performance.now(), f = (t) => { const x = clamp((t - t0) / ms); day = Math.round(from + (to - from) * (1 - (1 - x) ** 2)); show(); if (x < 1) run = requestAnimationFrame(f); else then?.(); }; run = requestAnimationFrame(f); };
  const take = () => { touched = true; cancelAnimationFrame(run); };
  inp.addEventListener('input', () => { take(); day = +inp.value; show(); }); inp.addEventListener('pointerdown', take);
  dates.forEach((b) => b.addEventListener('click', () => { take(); glide(+b.dataset.d, 700); }));
  places.forEach((b, i) => b.addEventListener('click', () => { place = i; places.forEach((x) => x.setAttribute('aria-pressed', x === b)); show(); }));

  once(F, () => {
    const cv = $('canvas', F), gl = cv.getContext('webgl2', { antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!gl) return;
    const VS = `#version 300 es
in vec3 p;in vec2 u;in vec4 b;uniform mat4 M;uniform vec4 S[25];uniform float R;uniform vec3 O;out vec2 U;out float L,Y,D;flat out float K;
void main(){int i=int(b.z);float s=S[i/4][i%4],a=(1.-s)*1.5708;L=smoothstep(.5,1.,s);K=b.w;vec3 q=p;if(K<3.5){q=vec3(p.x,p.y*cos(a)+p.z*sin(a)+.04,p.z*cos(a)-p.y*sin(a));}
q.x+=b.x;q.z+=b.y;Y=q.y;q.y*=R;gl_Position=M*vec4(q,1.);D=gl_Position.w;gl_Position.xy=gl_Position.xy*O.z+O.xy*D;U=u;}`, FS = `#version 300 es
precision highp float;in vec2 U;in float L,Y,D;flat in float K;uniform float R;uniform vec2 G;out vec4 o;
float bx(vec2 a,vec2 b){vec2 w=fwidth(U),s=smoothstep(a-w,a+w,U)*(1.-smoothstep(b-w,b+w,U));return s.x*s.y;}
void main(){float f=clamp((D-G.x)/G.y,0.,1.);if(K>3.5){float r=length(U*2.-1.),g=pow(max(0.,1.-r),2.)*L*(1.-.5*f);o=vec4((K>4.5?vec3(.50,.20,.92)*.62:vec3(1.,.58,.12)*.62)*g,0.);return;}
vec3 c;float A=.96;if(K<1.5){vec2 e=min(U,1.-U)*vec2(1.,1.3);float d=min(e.x,e.y),w=fwidth(d),k=1.-smoothstep(.024-w,.024+w,d);
vec3 n=mix(vec3(.62,.24,.86),vec3(.34,.13,.76),smoothstep(.3,1.,U.y));n=mix(vec3(1.,.55,.26),n,smoothstep(0.,.46,U.y));n+=.10*smoothstep(.12,.0,abs(U.x+U.y*.5-.9));c=mix(mix(vec3(.115,.07,.23),vec3(.19,.11,.36),U.y),n,L);
if(K<.5){float t=bx(vec2(.36,.70),vec2(.86,.79))+bx(vec2(.36,.54),vec2(.66,.60));c=mix(c,mix(vec3(.42,.33,.62),vec3(1.),L),t);c=mix(c,mix(vec3(.40,.30,.44),vec3(1.,.79,.03),L),bx(vec2(.13,.54),vec2(.27,.79)));}
c=mix(c,mix(vec3(.36,.25,.60),vec3(1.,.83,.32),L),k);}else c=mix(K>2.5?vec3(.40,.29,.66):vec3(.13,.08,.26),K>2.5?vec3(1.,.90,.55):vec3(.86,.50,.14),L);
c=mix(c,vec3(.10,.045,.19),f*(.72-.38*L));if(R<0.)A*=.50*L*exp(-Y*1.7);o=vec4(c*A,A);}`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; gl.useProgram(P);
    // geometry: slabs from the far row to the near one, then the light they throw on the floor and behind them
    const V = [], quad = (a, b, c, d, w) => { const c4 = [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]; for (const [q, s, t] of c4) V.push(...q, s, t, ...w); }, w = .5, h = 1.3, t = .04, at = (i) => [(i % 10 - 4.5) * 1.42, (Math.floor(i / 10) - 4.5) * 1.62 + .6, i];
    for (let i = 0; i < N; i++) { const b = at(i), k = (n) => [...b, n]; quad([-w, 0, -t], [-w, 0, t], [-w, h, t], [-w, h, -t], k(2)); quad([w, 0, t], [w, 0, -t], [w, h, -t], [w, h, t], k(2)); quad([w, 0, -t], [-w, 0, -t], [-w, h, -t], [w, h, -t], k(1)); quad([-w, h, t], [w, h, t], [w, h, -t], [-w, h, -t], k(3)); quad([-w, 0, t], [w, 0, t], [w, h, t], [-w, h, t], k(0)); }
    const n0 = V.length / 9; for (let i = 0; i < N; i++) { const b = at(i); quad([-1.7, .01, 1.9], [1.7, .01, 1.9], [1.7, .01, -1.1], [-1.7, .01, -1.1], [...b, 4]); quad([-1.25, -.7, -.2], [1.25, -.7, -.2], [1.25, 2.3, -.2], [-1.25, 2.3, -.2], [...b, 5]); } const n1 = V.length / 9;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [['p', 3, 0], ['u', 2, 12], ['b', 4, 20]].forEach(([n, s, o]) => { const l = gl.getAttribLocation(P, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 36, o); });
    const U = Object.fromEntries(['M', 'S', 'R', 'O', 'G'].map((n) => [n, gl.getUniformLocation(P, n)])), S = new Float32Array(N), T = new Float32Array(N), sp = [...Array(N)].map((_, i) => .7 + ((i * 37) % 100) / 160);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
    const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]); return o; }, nrm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const view = (e, c) => { const z = nrm(e.map((v, i) => v - c[i])), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; };
    let W = 0, Hh = 0, cam = 1, last = 0; const size = () => { const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio, 1.5); W = Math.round(r.width * q); Hh = Math.round(r.height * q); cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh); dirty = true; }; new ResizeObserver(size).observe(cv); size();
    if (FX) { day = 1; show(); } else for (let i = 0; i < N; i++) S[i] = rank[place][i] < count(day) ? 1 : 0;
    const draw = (now) => {
      const dt = clamp((now - last) / 1000, 0, .05); last = now; const n = count(day); let mv = 0;
      for (let i = 0; i < N; i++) { const g = rank[place][i] < n ? 1 : 0; if (!FX) { S[i] = g; continue; } T[i] += ((g - S[i]) * 95 * sp[i] - T[i] * 13) * dt; S[i] = Math.max(0, S[i] + T[i] * dt); mv = Math.max(mv, Math.abs(g - S[i]), Math.abs(T[i])); }
      const c1 = (day - 1) / 364, dc = c1 - cam; cam += FX ? dc * Math.min(1, dt * 2.4) : dc; if (!dirty && mv < .002 && Math.abs(dc) < .001) return; dirty = false;
      const wide = W / Hh > 1.4, asp = W / Hh, fv = 1 / Math.tan((wide ? 30 : 34) * Math.PI / 360), e = wide ? [-10.5 + cam * 4.5, 8.2 - cam * .6, 21] : [-6 + cam * 4, 11.4, 22], c = [0, 0, .4], a = 1, z = 70;
      const Q = mul([fv / asp, 0, 0, 0, 0, fv, 0, 0, 0, 0, (z + a) / (a - z), -1, 0, 0, 2 * z * a / (a - z), 0], view(e, c));
      // the field always fills the calm part of the room: right of the words, above the controls
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const x of [-6.9, 6.9]) for (const zz of [-6.7, 7.9]) for (const y of [0, 1.35]) { const q = [0, 1, 3].map((r) => Q[r] * x + Q[r + 4] * y + Q[r + 8] * zz + Q[r + 12]), u = q[0] / q[2], v = q[1] / q[2]; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
      const [l, r, bt, tp] = wide ? [-.2, 1.04, -.5, .9] : [-1.02, 1.02, -.9, .92], k = Math.min((r - l) / (x1 - x0), (tp - bt) / (y1 - y0));
      gl.uniformMatrix4fv(U.M, false, Q); gl.uniform3f(U.O, (r - k * (x1 - x0) / 2) - k * (x0 + x1) / 2, (tp + bt) / 2 - k * (y0 + y1) / 2, k); gl.uniform2f(U.G, wide ? 17 : 19, 16); gl.uniform4fv(U.S, S);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.uniform1f(U.R, -1); gl.drawArrays(gl.TRIANGLES, 0, n0); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.uniform1f(U.R, 1); gl.drawArrays(gl.TRIANGLES, n0, n1 - n0); gl.enable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, n0); F.classList.add('live');
    };
    loop(F, draw); cv.addEventListener('webglcontextlost', () => F.classList.remove('live'));
    // the year plays once, and stops as soon as somebody takes the handle
    if (FX) { const o = near(F, (on) => { if (!on || touched) return; o.disconnect(); const go = (d, ms, w, next) => glide(d, ms, () => setTimeout(() => !touched && next?.(), w)); setTimeout(() => !touched && go(90, 1100, 800, () => go(180, 900, 800, () => go(365, 1100, 0))), 250); }, '-38% 0px'); }
  }, '70% 0px');
}

// ---- work and billing: rendered frames. On a miss the last invoice runs out, the shutter comes down, and the work keeps turning
const M = $('[data-machines]');
if (M) {
  const B = $$('[data-m]', M), C = Object.fromEntries($$('canvas', M).map((c) => [c.dataset.k, c])); let miss = false, paint = () => {}, tick = null;
  B.forEach((b) => b.addEventListener('click', () => { miss = b.dataset.m === 'miss'; B.forEach((x) => x.setAttribute('aria-pressed', x === b)); paint(); }));
  const put = (c, im) => { if (!im || c.im === im) return; c.im = im; if (c.width !== im.naturalWidth || c.height !== im.naturalHeight) { c.width = im.naturalWidth; c.height = im.naturalHeight; } c.getContext('2d').drawImage(im, 0, 0); };
  const load = async () => {
    const v = PHONE.matches ? 'p' : 'l', get = (k, n) => Promise.all(Array.from({ length: n }, (_, i) => loadImg(`${ROOT}a/gu/${v}/${k}-${String(i).padStart(2, '0')}.webp`)));
    const [w, b, s] = await Promise.all([get('work', FX ? 24 : 1), get('bill', FX ? 24 : 1), get('shut', 10)]); let tw = 0, tb = 0, sh = miss ? 10 : 0, last = 0;
    paint = () => { put(C.work, w[0]); put(C.bill, miss ? s[9] : b[0]); }; if (!FX) { paint(); M.classList.add('live'); return; } paint = () => {};
    tick = (t) => { const dt = clamp((t - last) / 1000, 0, .06); last = t; tw += dt * 19; put(C.work, w[Math.floor(tw) % 24]);
      if (miss) { if (tb > 0) { tb += dt * 40; if (tb >= 24) tb = 0; } else sh = Math.min(10, sh + dt * 24); } else if (sh > 0) sh = Math.max(0, sh - dt * 24); else tb = (tb + dt * 13) % 24;
      put(C.bill, sh > 0 ? s[Math.min(9, Math.floor(sh))] : b[Math.floor(tb)]); M.classList.add('live'); };
  };
  once(M, () => { load().catch(() => {}); PHONE.addEventListener('change', () => { M.classList.remove('live'); load().catch(() => {}); }); if (FX) loop(M, (t) => tick?.(t)); }, '90% 0px');
}

// ---- fifteen names: the row you are on shows that client's own homepage
const Z = $('[data-biz]');
if (Z) {
  const li = $$('.gu-b__l li', Z), p = $$('.gu-b__p', Z), k = $$('.gu-b__k span', Z), box = $('.gu-b__v', Z); let cur = 0, raf = 0, mouse = false;
  const pre = (i) => { const im = p[i] && $('img[data-src]', p[i]); if (im) { im.src = im.dataset.src; im.hidden = false; im.removeAttribute('data-src'); } };
  const go = (i) => { if (i === cur) return; for (const a of [li, p, k]) { a[cur].classList.remove('on'); a[i].classList.add('on'); } cur = i; pre(i); pre(i + 1); pre(i - 1); };
  once(Z, () => { pre(1); pre(2); }, '60% 0px');
  li.forEach((l, i) => { l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouse = true; pre(i); go(i); } }); l.addEventListener('focusin', () => go(i)); l.addEventListener('click', () => go(i)); });
  // while nobody points at a row, the one beside the picture is shown
  $('.gu-b__l', Z).addEventListener('pointerleave', () => (mouse = false));
  const pick = () => { raf = 0; if (mouse) return; const b = box.getBoundingClientRect(), line = b.width > innerWidth * .9 ? b.bottom + 60 : b.top + b.height * .42; let best = 0, d = 1e9; li.forEach((l, i) => { const r = l.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - line); if (q < d) { d = q; best = i; } }); go(best); };
  near(Z, (on) => { removeEventListener('scroll', onS); if (on) addEventListener('scroll', onS, { passive: true }); }, '0px'); function onS() { raf ||= requestAnimationFrame(pick); }
}
