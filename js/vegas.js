// City page: the skyline of trades. One box per trade, ten lit windows per floor, ten businesses per window. Everything is worked out per pixel: towers, sky, and the wet floor that mirrors both.
import { FX, $, $$, clamp, loop, once } from './site.js?v=0f19de14';
const s = $('.lv-sky'), WIDE = matchMedia('(min-width:900px) and (min-height:600px)');
const FS = `precision highp float;varying vec2 v;uniform vec2 N;uniform float O,A;uniform vec3 E;uniform vec4 T[5],Q[5],G,B;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(vec3(i,1.)),h2(vec3(i+vec2(1.,0.),1.)),f.x),mix(h2(vec3(i+vec2(0.,1.),1.)),h2(vec3(i+1.,1.)),f.x),f.y);}
vec3 sky(vec3 d){float y=max(d.y,0.),a=atan(d.x,-d.z);vec3 c=mix(vec3(.058,.028,.112),vec3(.345,.150,.352),exp(-y*6.5));c+=vec3(.62,.27,.13)*.55*exp(-y*30.-a*a*3.);
float r=.030+.030*n1(a*9.+4.)+.012*n1(a*27.),m=smoothstep(r+.0016,r-.0016,y);c=mix(c,mix(vec3(.150,.066,.185),vec3(.085,.038,.125),smoothstep(0.,r,y)),m);
vec2 g=vec2(a*150.,y*560.),i=floor(g),f=fract(g)-.5;float k=h2(vec3(i,3.));return c+mix(vec3(1.,.72,.36),vec3(.78,.7,1.),step(.86,k))*step(.62,k)*step(i.y,5.-k*3.)*smoothstep(.42,.12,length(f))*.62;}
vec4 city(vec3 o,vec3 d,float s){float z=1e5;vec4 c=vec4(0.,0.,0.,-1.);vec2 H=vec2(3.,2.)*G.x+G.x*.22;for(int i=0;i<5;i++){vec4 t=T[i],q=Q[i];vec3 p=o-vec3(t.x,0.,t.y),a=vec3(q.x*p.x+q.y*p.z,p.y,q.x*p.z-q.y*p.x),b=vec3(q.x*d.x+q.y*d.z,d.y,q.x*d.z-q.y*d.x)+1e-5,l=vec3(-H.x,0.,-H.y),h=vec3(H.x,t.z,H.y),e=(l-a)/b,f=(h-a)/b,m=min(e,f),x=max(e,f);float n=max(m.x,m.z),w=min(min(x.x,x.y),x.z);if(max(n,m.y)<w&&n>.01&&n<z&&n>=m.y){z=n;vec3 u=a+b*n;float side=step(m.z,m.x),along=mix(u.x+H.x,H.y-u.z,side)-G.x*.22,cs=max(mix(abs(b.z),abs(b.x),side),.06),cells=mix(6.,4.,side),px=n*G.z*s;
vec2 g=vec2(along/G.x,(u.y-.05)/G.y),id=floor(g),f2=fract(g),ew=vec2(px/(G.x*cs),px/G.y);float in1=step(0.,id.x)*step(id.x,cells-1.)*step(0.,id.y)*step(id.y,t.w-1.),k=h2(vec3(id,float(i)+side*7.+2.));
vec2 w2=smoothstep(vec2(.19,.20)-ew,vec2(.19,.20)+ew,f2)*smoothstep(vec2(.19,.30)-ew,vec2(.19,.30)+ew,1.-f2);float win=mix(w2.x*w2.y,.30,clamp(max(ew.x,ew.y)*1.3-.5,0.,1.))*in1*step((id.y+k*5.)/(t.w+5.),G.w);
vec3 lit=mix(vec3(.74,.69,1.),vec3(1.,.78,.42),step(.66,k))*(.60+.5*fract(k*23.));lit=mix(lit,vec3(1.,.74,.17)*(.95+.35*fract(k*23.)),q.z)*mix(1.,.62,A*(1.-q.z));
vec3 wall=mix(vec3(.034,.018,.070),vec3(.020,.010,.045),side)+vec3(.10,.045,.14)*(1.-cs)*.35+vec3(.20,.12,.02)*q.z*.45;float rim=smoothstep(.022+px,.012,t.z-u.y)+smoothstep(.014+px*.7,.004,abs(mix(H.x-u.x,H.y-u.z,side)));
c=vec4(wall+lit*win+mix(vec3(.17,.11,.30),vec3(1.,.72,.16),q.z)*min(rim,1.)*mix(1.,.5,A*(1.-q.z)),n);}}return c;}
void main(){vec3 d=normalize(vec3(v.x*N.x,(v.y-O)*N.y,-1.));vec4 c=city(E,d,.7);float tf=d.y<0.?-E.y/d.y:1e6;vec3 k;if(c.a>0.&&c.a<tf)k=c.rgb;else if(d.y<0.){vec3 p=E+d*tf,a=vec3(0.);float w=n2(p.xz*vec2(3.,11.))-.5;
for(int j=0;j<4;j++){float q=(float(j)-1.5)*.13+(n2(p.xz*vec2(6.,1.6)+float(j)*9.)-.5)*.22;vec3 r=normalize(vec3(d.x+w*.012,-d.y*(1.+q),d.z));vec4 e=city(p,r,2.2);a+=e.a>0.?e.rgb:sky(r);}
float fr=.07+.72*pow(1.-min(-d.y*3.4,1.),3.);k=vec3(.030,.016,.058)+a*.25*fr*(.72+.28*n2(p.xz*.8));for(int i=0;i<5;i++){vec2 q=p.xz-T[i].xy;k+=vec3(.95,.60,.10)*Q[i].z*.20*exp(-dot(q,q)*.9)+vec3(.20,.10,.32)*.16*G.w*exp(-dot(q,q)*1.1);}}
else k=sky(d);
vec2 q=max(abs((v-B.xy)*N)-B.zw,0.);k+=vec3(.85,.46,.08)*.17*A*exp(-length(q)*13.);
float yb=O-.0385/N.y,g=smoothstep(yb-.34,yb-.04,v.y);k=mix(vec3(.031,.020,.059),k,mix(.10,1.,g*step(d.y,0.)+step(0.,d.y)));gl_FragColor=vec4(k+(h2(vec3(gl_FragCoord.xy,1.))-.5)*.008,1.);}`;
function skyline() {
  const box = $('.lv-cv', s), li = $$('.lv-tr>li', s), head = $('.lv-sky__h', s), cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl || li.length !== 5) return;
  const sh = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); return o; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return;
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries('N O A E T Q G B'.split(' ').map((n) => [n, gl.getUniformLocation(P, n)]));
  const floors = li.map((e) => Math.round(e.dataset.n / 100)), max = Math.max(...floors), D = 13, FH = .105;
  const bt = li.map((e, i) => { const h = $('h3', e), b = document.createElement('button'); b.type = 'button'; b.innerHTML = h.innerHTML; b.setAttribute('aria-pressed', 'false'); h.replaceChildren(b); const r = document.createElement('span'); r.className = 'lv-rf'; r.setAttribute('aria-hidden', 'true'); r.textContent = $('b', b).lastChild.textContent; box.append(r); b.addEventListener('click', () => pick(i)); return { b, h, r }; });
  s.classList.add('on'); box.append(cv);
  let W = 0, H = 0, ppu = 1, cw = .15, X = [], off = 0, nx = 1, ny = 1, on = -1, hov = -1, lit = FX ? 0 : 1, seen = !FX, slow = 1, A = 0, px = 0, ex = 0, dirty = true, last = 0; const g = [0, 0, 0, 0, 0], wide = () => WIDE.matches;
  const top = (i) => floors[i] * FH + .07, pr = (x, y, z) => [(.5 + .5 * (x - ex) / (D - z) / nx) * W, (.5 - .5 * (off + (y - .5) / (D - z) / ny)) * H];
  function size() {
    const r = box.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; const big = wide(), q = slow * Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (W * H))); cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl.viewport(0, 0, cv.width, cv.height);
    const cs = getComputedStyle(head), in0 = head.getBoundingClientRect(), L = big ? in0.left : 14, w = big ? in0.width : W - 28, col = w / 5, ty = big ? r.top : 0, base = big ? $('.lv-how', li[0]).getBoundingClientRect().top - ty - 52 : H - 66;
    let f = (base - (big ? 104 : 44)) / max; if (big) { const hr = Math.max(...[...head.children].map((e) => e.getBoundingClientRect().right)), hb = in0.bottom - ty; floors.forEach((n, i) => { if (L + col * (i + .06) < hr) f = Math.min(f, (base - hb - bt[i].h.offsetHeight - 34) / n); }); }
    f = clamp(f, 4, 19); ppu = f / FH; cw = Math.min(.158, .74 * col / 7.03 / ppu); nx = W / (2 * D * ppu); ny = H / (2 * D * ppu); off = 1 - 2 * base / H + .5 / D / ny; X = floors.map((_, i) => (L + col * (i + .5) - W / 2) / ppu); dirty = true; if (!FX) draw();
  }
  function pick(i, quiet) { on = i; bt.forEach((o, k) => { o.b.setAttribute('aria-pressed', String(k === i)); li[k].classList.toggle('is', k === i); o.r.classList.toggle('is', k === i); }); dirty = true; if (!FX) { g.fill(0); g[i] = 1; A = 1; draw(); } if (!wide() && !quiet) size(); }
  function draw() {
    const yaw = X.map((x) => .5 + .05 * x), Hx = 3.22 * cw; gl.uniform2f(u.N, nx, ny); gl.uniform1f(u.O, off); gl.uniform1f(u.A, A); gl.uniform3f(u.E, ex, .5, D); gl.uniform4fv(u.T, X.flatMap((x, i) => [x, 0, top(i), floors[i]])); gl.uniform4fv(u.Q, yaw.flatMap((a, i) => [Math.cos(a), Math.sin(a), g[i], 0])); gl.uniform4f(u.G, cw, FH, 2 * nx / cv.width, lit);
    const k = Math.max(0, on), a = pr(X[k], 0, 0), b = pr(X[k], top(k), 0); gl.uniform4f(u.B, a[0] / W * 2 - 1, 1 - (a[1] + b[1]) / H, Hx / D, (a[1] - b[1]) / ppu / D / 2); gl.drawArrays(gl.TRIANGLES, 0, 3); s.classList.add('live');
    bt.forEach((o, i) => { const [x, y] = pr(X[i], top(i), .5), m = `translate(${x.toFixed(1)}px,${(y - 10).toFixed(1)}px) translate(-50%,-100%)`; if (wide()) o.h.style.transform = m; else { o.h.style.transform = ''; o.r.style.transform = m; } });
  }
  const hit = (e) => { const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return X.findIndex((_, i) => { const [cx, cy] = pr(X[i], top(i), .5); return Math.abs(x - cx) < Math.max(30, 4.2 * cw * ppu) && y > cy - 8 && y < pr(X[i], 0, .5)[1] + 40; }); };
  cv.addEventListener('click', (e) => { const i = hit(e); if (i >= 0) pick(i); }); cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { hov = hit(e); cv.style.cursor = hov >= 0 ? 'pointer' : ''; } }); if (matchMedia('(hover:hover)').matches) s.addEventListener('pointermove', (e) => { px = (e.clientX / innerWidth - .5) * .9; }, { passive: true });
  $('.lv-tr', s).addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = bt.findIndex((o) => o.b === document.activeElement); if (!d || i < 0) return; e.preventDefault(); const n = (i + d + 5) % 5; bt[n].b.focus({ preventScroll: true }); pick(n); });
  pick(floors.indexOf(max), true); size();
  // a machine without a graphics card gets fewer pixels and no slow light-up
  { const t = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); const ms = performance.now() - t; if (ms > 45) { slow = Math.max(.34, Math.sqrt(22 / ms)); lit = 1; size(); } } new ResizeObserver(size).observe(box); document.fonts?.ready.then(size); WIDE.addEventListener('change', size);
  if (!FX) return; once(box, () => { seen = true; }, '-22% 0px');
  loop(box, (t) => { const dt = Math.min(50, t - last || 16); last = t; if (seen && lit < 1) { lit = Math.min(1, lit + dt / 1250); dirty = true; } const mv = wide() ? px : 0; if (Math.abs(mv - ex) > .002) { ex += (mv - ex) * .07; dirty = true; }
    g.forEach((q, i) => { const to = lit > .55 && (i === on || (i === hov && i !== on)) ? (i === on ? 1 : .35) : 0; if (Math.abs(to - q) > .004) { g[i] = q + (to - q) * Math.min(1, dt / 110); dirty = true; } }); const a = lit > .55 ? 1 : 0; if (Math.abs(a - A) > .004) { A += (a - A) * Math.min(1, dt / 160); dirty = true; } if (dirty) { dirty = false; draw(); } });
}
if (s) skyline();
