// /locations: the camera over the country. The pictures were rendered with known cameras, so the page can stand anywhere in between:
// every pixel looks for the glass states (a small height map), then takes its colour from the picture that saw that spot best.
import { FX, ROOT, $, $$, clamp, loop, loadImg } from './site.js?v=0f19de14';
const w = $('.ln-fly'), WIDE = matchMedia('(min-width:900px) and (min-height:600px)');
// eye, aim, lens, shift, aspect of the country picture and the five close-ups; m = the middle of what to look at; z = zoom on wide and small stages; at = where it lands on a wide stage
const V = [
  { e: [0, -13, 11.6], a: [0, .55, 0], l: 32.5, s: .055, r: 16 / 9, m: [0, -.75, .2], z: [.88, 1.16], at: [.635, .46] },
  { id: 'nevada', e: [-4, -4.6, 4.6], a: [-5.05, 1.05, .2], l: 44, r: 1.6, m: [-5.05, .62, .6], z: [1.04, 1.12], at: [.71, .42], c: [-5.008, -.347], t: 'Las Vegas', b: 'up' },
  { id: 'california', e: [-4.6, -5.6, 5.2], a: [-5.9, .35, .2], l: 33, r: 1.6, m: [-5.95, .35, .6], z: [1.3, 1.42], at: [.7, .44], c: [-5.927, -.964], t: 'Anaheim' },
  { id: 'arizona', e: [-3.1, -6.4, 4.4], a: [-4.2, -.95, .2], l: 44, r: 1.6, m: [-4.25, -1.15, .6], z: [1.1, 1.14], at: [.7, .46], c: [-4.346, -1.419], t: 'Phoenix' },
  { id: 'texas', e: [.7, -8.2, 5], a: [-.35, -2.1, .2], l: 36, r: 1.6, m: [-.55, -2.4, .5], z: [1.12, 1.2], at: [.7, .46], c: [.343, -3.058], t: 'Houston', b: 'lf' },
  { id: 'florida', e: [3.6, -8.4, 4.6], a: [4.4, -2.7, .2], l: 42, r: 1.6, m: [3.9, -3.05, .5], z: [1.14, 1.2], at: [.655, .47], c: [4.96, -3.96], t: 'Miami', b: 'out' },
  { id: 'elsewhere', from: 0, m: [.2, -.35, .2], z: [.83, 1.2], at: [.68, .45] }
];
// the fourteen other cities of the live copy, in map units; side = where the label goes
const FAR = [['Atlanta', 3.406, -1.499], ['Baltimore', 5.173, .715, 'lf'], ['Chicago', 2.257, 1.181, 'lf'], ['Cleveland', 3.756, 1.23], ['Denver', -2.166, .466], ['Kansas City', .529, .139], ['Louisville', 2.858, -.008], ['Manhattan', 5.727, 1.362, 'hi'], ['Minneapolis', .814, 2.156], ['Myrtle Beach', 4.935, -1.287], ['New Orleans', 1.9, -2.94], ['Philadelphia', 5.492, 1.016, 'lo'], ['Portland', -6.111, 3.215, 'lo'], ['Seattle', -5.838, 3.874]];
const mix = (a, b, t) => a + (b - a) * t, mx = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), nor = (a) => { const l = len(a); return a.map((v) => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const axes = (e, a) => { const f = nor(sub(a, e)), r = nor(cr(f, [0, 0, 1])); return [r, cr(r, f), f]; };
const FS = `precision highp float;varying vec2 v;uniform vec3 E,E0,E1,E2,W;uniform mat3 B,M0,M1,M2;uniform sampler2D S,T0,T1,T2;uniform vec3 C[15];uniform float K;
float h(vec2 p){return(texture2D(S,(p-vec2(-7.7,2.8))/vec2(15.4,-7.7)).r-.5)*.8;}
vec4 g(sampler2D T,mat3 M,vec3 e,vec3 p){vec3 q=M*(p-e);vec2 u=q.xy/q.z,m=smoothstep(vec2(0.),vec2(.07),min(u,1.-u));return vec4(texture2D(T,clamp(u,.002,.998)).rgb,m.x*m.y);}
float o(vec3 p,vec3 e){if(p.z>.3)return 1.;vec3 d=(e-p)*(.46/(e.z-p.z));float m=-1.;for(int i=1;i<8;i++)m=max(m,h((p+d*float(i)/7.).xy));return 1.-smoothstep(-.016,.006,m);}
void main(){vec3 r=B*vec3(v,1.);float a=(.626-E.z)/r.z,b=(.166-E.z)/r.z,t=a,l=length(r.xy);for(int i=0;i<20;i++){float d=-h((E+r*t).xy);if(d<.003||t>b)break;t+=max(d,.01)/l;}vec3 p=E+r*min(t,b);
vec4 x=g(T1,M1,E1,p),y=g(T2,M2,E2,p);float f=W.z*W.x*x.a,k=W.z*W.y*y.a,n=max(1.-f-k,0.);f*=o(p,E1);k*=o(p,E2);n=n*mix(.015,1.,o(p,E0))+1e-4;vec3 c=(g(T0,M0,E0,p).rgb*n+x.rgb*f+y.rgb*k)/(n+f+k);
for(int i=0;i<15;i++){vec3 q=C[i];if(q.z>.002){float d=distance(p.xy,q.xy)*K;c=mix(c,vec3(1.,.7,.16),q.z*min(.85,.00006/(d*d+.00007)));c=mix(c,vec3(1.,.96,.82),q.z*smoothstep(.0054,.004,d));}}gl_FragColor=vec4(c,1.);}`;
function fly() {
  const cam = $('.ln-cam', w), cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return;
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(P, n), u = Object.fromEntries('E B K W C S T0 T1 T2 M0 M1 M2 E0 E1 E2'.split(' ').map((n) => [n, U(n)]));
  ['S', 'T0', 'T1', 'T2'].forEach((n, i) => gl.uniform1i(u[n], i));
  const tex = (im) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [p, q] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, q); return t; };
  // the camera behind each picture, as "world to picture"
  for (const s of V) { if (s.from !== undefined) { const b = V[s.from]; s.e = b.e; s.a = b.a; s.l = b.l; s.r = b.r; continue; } const [r, up, f] = axes(s.e, s.a), k = s.l / 36, A = f.map((q, i) => .5 * q + k * r[i]), N = f.map((q, i) => (.5 + (s.s || 0) * s.r) * q - s.r * k * up[i]); s.M = [0, 1, 2].flatMap((i) => [A[i], N[i], f[i]]); }
  w.classList.add('on'); cam.append(cv);
  const secs = V.slice(1).map((s) => $('#' + s.id, w)), links = $$('.ln-rail a', w), tags = [], tag = (t, x, y, z, far, side) => { const e = document.createElement('span'); e.className = 'ln-tag' + (far ? ' far' : '') + (side ? ' ' + side : ''); e.innerHTML = `<span>${t}</span>`; cam.append(e); tags.push({ e, p: [x, y, z], far, s: 0 }); };
  V.slice(1, 6).forEach((s) => tag(s.t, s.c[0], s.c[1], .626, 0, s.b)); FAR.forEach((c) => tag(c[0], c[1], c[2], .166, 1, c[3]));
  // on a wide screen the states sit one after the other in the scroll, so #texas is a real place on the page
  const marks = V.slice(1).map((s, i) => { const m = document.createElement('i'); m.className = 'ln-mark'; m.style.setProperty('--i', i); w.append(m); return m; });
  const wide = () => WIDE.matches; let cur = 0, W = 0, H = 0, now, A, Z, t0 = -1, D = 0, arc = 0, dirty = true, px = 0, py = 0, sx = 0, sy = 0, seen = false, shown = 0;
  const ids = () => secs.forEach((s, i) => { const on = wide(); s.id = on ? '' : V[i + 1].id; if (on) s.removeAttribute('id'); marks[i].id = on ? V[i + 1].id : ''; if (!on) marks[i].removeAttribute('id'); });
  function pose(i) { const s = V[i], big = wide(), r = W / H, z = s.z[big ? 0 : 1], L = s.l * (s.id && s.r < 1.7 ? Math.max(1, s.r / r) ** (big ? .6 : 1) : 1) * z, [R, Up, F] = axes(s.e, s.a), d = sub(s.m, s.e), q = dot(d, F), [ax, ay] = big ? [s.at[0] + Math.max(0, .14 * (1 - W / 1440)), s.at[1]] : [.5, i && i < 6 ? .5 : .52]; return { e: s.e, a: s.a, L, x: dot(d, R) / q * L / 36 - (ax - .5), y: dot(d, Up) / q * L / 36 - (.5 - ay) / r }; }
  function to(i, snap) { if (i === cur && now && !snap) return; cur = i; Z = pose(i); A = now || pose(0); const d = len(sub(A.e, Z.e)); if (snap || d < .001) { now = Z; t0 = -1; } else { t0 = 0; D = Math.min(2300, 1150 + d * 130); arc = i === 6 || len(sub(A.e, V[0].e)) < 1 ? 0 : Math.min(2.6, d * .42); } dirty = true; ui(); }
  function ui() { const k = Math.max(0, cur - 1); links.forEach((a, i) => (i === cur - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); secs.forEach((s, i) => { s.classList.toggle('is', i === k); s.inert = i !== k; }); w.dataset.at = V[cur].id || ''; }
  const size = () => { const r = cam.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; const q = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (W * H))); cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height); if (t0 < 0) now = pose(cur); else Z = pose(cur); dirty = true; };
  // pictures: the country first, then the state asked for, then the rest
  const small = innerWidth < 760, av = () => /\.avif/.test($('.ln-poster img', cam).currentSrc), file = (i) => (i ? `a/d/st-${V[i].id}-${av() && !small ? '1920.avif' : av() ? '960.avif' : '960.webp'}` : av() ? `a/s/country-l-${small ? 1280 : 2400}.avif` : 'a/s/country-l-1280.webp');
  const T = [], F = []; let H0; const get = (i) => (F[i] ||= loadImg(ROOT + file(i)).then((im) => { T[i] = { t: tex(im), k: i ? 0 : 1 }; dirty = true; }));
  const start = async () => { if (seen) return; seen = true; const p = $('.ln-poster img', cam); if (!p.currentSrc) await new Promise((r) => { p.addEventListener('load', r, { once: true }); setTimeout(r, 2500); }); H0 = tex(await loadImg(ROOT + 'a/ln/h.webp')); await get(0); size(); };
  const rest = async () => { for (const i of [cur || 1, 1, 2, 3, 4, 5]) if (i && i < 6) await get(i).catch(() => {}); }; let asked = 0;
  const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  let last = 0; loop(w, (t) => {
    const dt = Math.min(60, t - last || 16); last = t; if (!T[0]) { start(); return; } if (!asked && (wide() || cur || scrollY > 8)) { asked = 1; rest(); }
    if (!cur && shown && !wide() && scrollY > 48 && cam.getBoundingClientRect().top < innerHeight * .4) to(1);
    if (t0 >= 0) { t0 += dt; const q = clamp(t0 / D), e = q < .5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2, up = Math.sin(Math.PI * q) * arc; now = { e: mx(A.e, Z.e, e), a: mx(A.a, Z.a, e), L: mix(A.L, Z.L, e) * (1 - Math.sin(Math.PI * q) * Math.min(.22, arc * .1)), x: mix(A.x, Z.x, e), y: mix(A.y, Z.y, e) }; now.e = [now.e[0], now.e[1] - up * .55, now.e[2] + up]; if (q === 1) { t0 = -1; now = Z; } dirty = true; }
    const mv = wide() ? 1 : 0; sx += (px * mv - sx) * .06; sy += (py * mv - sy) * .06; if (Math.abs(px * mv - sx) + Math.abs(py * mv - sy) > .002) dirty = true;
    for (let i = 1; i < 6; i++) if (T[i] && T[i].k < 1) { T[i].k = Math.min(1, T[i].k + dt / 450); dirty = true; } for (const g of tags) { const on = t0 < 0 && (g.far ? cur === 6 : tags.indexOf(g) === cur - 1) ? 1 : 0; if (g.s !== on) { g.s = clamp(g.s + (on ? dt / 420 : -dt / 160)); dirty = true; } }
    if (!dirty) return; dirty = false;
    const far = cur === 0 || cur === 6 ? 1.5 : 1, e = [now.e[0] + sx * .26 * far, now.e[1], now.e[2] + sy * .16 * far], [R, Up, f] = axes(e, now.a), k = 18 / now.L, r = W / H;
    const col = [R.map((q) => q * k), Up.map((q) => q * k / r), f.map((q, i) => q + R[i] * now.x * 2 * k + Up[i] * now.y * 2 * k)].flat();
    // which pictures know this view best
    const n = V.slice(0, 6).map((s, i) => { const d = i && T[i] ? len(sub(e, s.e)) : 9, p = clamp(1 - d / 2.1) * (T[i]?.k ?? 0); return { i, p, s: p / (d + .03) ** 2.4 }; }).sort((x, y) => y.s - x.s), [a, b] = n, sum = a.s + b.s || 1;
    gl.uniform3fv(u.E, e); gl.uniformMatrix3fv(u.B, false, col); gl.uniform3f(u.W, a.s / sum, b.s / sum, (() => { const m = clamp(Math.max(a.p, b.p) / .62); return m * m * (3 - 2 * m); })()); bind(0, H0); bind(1, T[0].t); bind(2, (T[a.i] || T[0]).t); bind(3, (T[b.i] || T[0]).t);
    [[0, V[0]], [1, V[a.i || 0]], [2, V[b.i || 0]]].forEach(([j, s]) => { gl.uniformMatrix3fv(u['M' + j], false, s.M); gl.uniform3fv(u['E' + j], s.e); });
    const pr = (p) => { const d = sub(p, e), z = dot(d, f); return [(.5 + dot(d, R) / z / k / 2 - now.x) * W, (.5 - r * (dot(d, Up) / z / k / 2 - now.y)) * H]; };
    const C = new Float32Array(45); if (V[cur].c) C.set([...V[cur].c, tags[cur - 1].s]); FAR.forEach((c, i) => C.set([c[1], c[2], tags[5 + i].s], 3 + i * 3)); gl.uniform3fv(u.C, C); gl.uniform1f(u.K, 1 / k / 2 / len(sub(now.a, e)) * Math.max(.5, W / 1440));
    for (const g of tags) { g.e.style.opacity = g.s; if (g.s) { const [x, y] = pr(g.p); g.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (!shown) { shown = 1; w.classList.add('live'); }
  });
  // choosing: the scroll on a wide screen, the buttons everywhere
  const top = () => w.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hd'));
  const where = () => { if (!wide()) return; const r = w.getBoundingClientRect(), st = marks[1].offsetTop, p = top(); if (r.top > innerHeight * .42) { if (cur) to(0); return; } to(clamp(Math.round((scrollY - p) / st), 0, 5) + 1); };
  const go = (i, smooth) => { if (wide()) { scrollTo({ top: top() + marks[i - 1].offsetTop + 2, behavior: 'instant' }); to(i); } else { to(i); if (!smooth) w.scrollIntoView({ behavior: 'instant' }); } };
  links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i + 1, true); history.replaceState(null, '', a.getAttribute('href')); }));
  $('.ln-rail', w).addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = links.indexOf(document.activeElement); if (!k || i < 0) return; e.preventDefault(); const n = (i + k + links.length) % links.length; links[n].focus({ preventScroll: true }); links[n].click(); });
  const hash = () => { const i = V.findIndex((s) => s.id && '#' + s.id === location.hash); if (i > 0) go(i); return i > 0; };
  ids(); ui(); size(); new ResizeObserver(size).observe(cam); WIDE.addEventListener('change', () => { ids(); size(); wide() ? where() : to(cur || 1, true); });
  addEventListener('scroll', where, { passive: true }); addEventListener('hashchange', hash); if (matchMedia('(hover:hover)').matches) w.addEventListener('pointermove', (e) => { px = (e.clientX / innerWidth - .5) * 2; py = (.5 - e.clientY / innerHeight) * 2; }, { passive: true });
  if (!hash()) where(); addEventListener('load', () => setTimeout(hash, 60));
}
if (w && FX) fly();
