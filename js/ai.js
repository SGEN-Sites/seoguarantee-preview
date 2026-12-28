// The liquid answer. Drops of glass wait beside the rules; a source that meets one flows through the tail into the answer and its line writes itself. What Google ignores bounces off.
import { FX, PHONE, $, $$, clamp, loop } from './site.js?v=0f19de14';
const S = $('[data-ai]');
if (S) {
  const rows = $$('.ai-r', S), lines = $$('.ai-an li', S), box = $('.ai-an', S), say = $('.ai-say', S), again = $('.ai-again', S), good = rows.filter((b) => !('no' in b.dataset));
  const D = rows.map((b, i) => ({ b, i, no: 'no' in b.dataset, on: !('no' in b.dataset), p: 0, hit: 9, x: 0, y: 0, hx: 0, hy: 0, r: 20, k: 5 }));
  let live = false, auto = true, wait = 1.1, kick = 0;
  // each line of the answer becomes words, so it can be written
  for (const l of lines) { let n = 0; const walk = (e) => { for (const c of [...e.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const w of c.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = w; f.append(s); } c.replaceWith(f); } else walk(c); } }; walk(l.firstElementChild); $('sup', l).style.setProperty('--i', n); }
  // the status speaks only once the visitor has taken over
  const mine = () => { auto = false; say.setAttribute('aria-live', 'polite'); };
  const count = () => D.filter((d) => d.on && !d.no).length;
  const tell = () => { const n = count(); say.textContent = n === 4 ? 'Four sources, four lines, and your business named.' : n ? `${n} of 4 sources in the answer.` : 'An empty answer. Which source goes in first?'; again.style.visibility = n ? '' : 'hidden'; };
  const set = (d, on) => { d.on = on; d.b.setAttribute('aria-pressed', on); if (!live) lines[d.i].classList.toggle('on', on); else if (!on) lines[d.i].classList.remove('on'); tell(); };
  const press = (d) => { if (d.no) { if (live) d.hit = 0; say.textContent = d.i === 4 ? 'It bounces off. Google Search ignores llms.txt files.' : 'It bounces off. Google asks for no special schema.'; } else set(d, !d.on); };
  D.forEach((d) => { if (!d.no) d.b.querySelector('.ai-rd').dataset.n = d.i + 1; d.b.addEventListener('click', () => { mine(); press(d); }); });
  again.addEventListener('click', () => { mine(); D.forEach((d) => !d.no && set(d, false)); rows[0].focus({ preventScroll: true }); });
  again.hidden = false; tell();

  const FS = `precision highp float;uniform vec2 R;uniform float P,T,K;uniform vec4 B;uniform vec4 q[8];
vec2 un(vec2 a,float d,float w,float k){float h=clamp(.5+.5*(a.x-d)/k,0.,1.);return vec2(mix(a.x,d,h)-k*h*(1.-h),mix(a.y,w,h));}
vec2 body(vec2 p){p-=B.xy;p=mat2(.9976,.0698,-.0698,.9976)*p;p.y+=sin(p.x*.0105+T*.8)*(4.+K)+sin(p.x*.004-T*.5)*5.;p.x+=sin(p.y*.016-T*.7)*(3.+K);float e=1.+p.x/B.z*.07;vec2 h=vec2(B.z,B.w*e);float r=min(h.x*.5,h.y*.9);vec2 a=abs(p)-h+r;return vec2(length(max(a,0.))+min(max(a.x,a.y),0.)-r,min(74.,B.w*.36));}
vec2 good(vec2 p){vec2 d=body(p);for(int i=0;i<6;i++)if(q[i].z>.5)d=un(d,length(p-q[i].xy)-q[i].z,q[i].z,q[i].w);return d;}
vec2 no(vec2 p){vec2 d=vec2(1e4,1.);for(int i=6;i<8;i++){float l=length(p-q[i].xy)-q[i].z;if(l<d.x)d=vec2(l,q[i].z);}return d;}
vec3 bg(vec2 p){vec2 u=p/R;vec3 c=mix(vec3(.815,.745,.99),vec3(.925,.875,.995),smoothstep(.1,.95,u.y));float b=u.x+u.y*.42;c=mix(c,vec3(.985,.86,1.),smoothstep(.62,.8,b)*(1.-smoothstep(1.02,1.3,b))*.8);return c+.05*smoothstep(.86,.9,u.y);}
float sb(vec2 a,vec2 c,vec2 h,float e){a=abs(a-c)-h;return smoothstep(e,-e,max(a.x,a.y));}
vec3 glass(vec2 p,float d,vec2 g,float w,float no){float t=clamp(-d/w,0.,1.),x=pow(1.-t,1.55),z=sqrt(max(0.,1.-x*x));vec2 n=g*x,u=(p-B.xy)/B.zw;float lr=dot(g,vec2(.72,.69));
vec3 a=mix(vec3(.45,.20,.90),vec3(.51,.25,.95),smoothstep(-1.,1.,u.y+u.x*.5));float k=smoothstep(66.,74.,w);a=mix(a,vec3(.80,.46,.98),smoothstep(.9,1.7,u.x+u.y)*.7);a=mix(vec3(.522,.278,.965),a,k);
vec3 th=bg(p-n*90.);vec3 c=mix(a,th*vec3(.66,.40,1.),.26);c=mix(c,mix(th,vec3(.60,.54,.72),.38),no);
float bd=smoothstep(.10,.5,x)*(1.-smoothstep(.74,1.,x));c=mix(c,mix(vec3(.25,.08,.74),vec3(.42,.36,.55),no),bd*(.62-.42*lr));
c=mix(c,vec3(1.,.55,.95),smoothstep(.42,.86,x)*smoothstep(.35,1.,lr)*.72*(1.-no));c=mix(c,vec3(.83,.74,1.),smoothstep(.84,1.,x)*.6);c+=k*k*vec3(.10,.07,.12)*sb(vec2(x,0.),vec2(.2,0.),vec2(.035,1.),.05);
vec2 r=2.*z*n;r=mat2(.94,.34,-.34,.94)*r;float s=smoothstep(.40,.68,x+step(w,45.))*(sb(r,vec2(-.36,-.66),vec2(.27,.13),.03)*step(x,.72)*.82+sb(r,vec2(.80,-.12),vec2(.05,.30),.02)*step(x,.7)*.9)+sb(r,vec2(.2,.9),vec2(.34,.03),.03)*.45;return mix(c,vec3(1.,.98,1.),s);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*P-gl_FragCoord.y)/P;vec3 c=bg(p);vec2 e=vec2(1.2,0.);
float s=good(p-vec2(14.,40.)).x;c=mix(c,c*vec3(.70,.60,.90),smoothstep(58.,-34.,s)*.62);c=mix(c,vec3(.86,.66,1.),smoothstep(0.,-120.,s)*.30);
float s2=no(p-vec2(4.,14.)).x;c*=mix(vec3(1.),vec3(.80,.76,.88),smoothstep(18.,-12.,s2));
vec2 n=no(p);if(n.x<2.){vec2 g=vec2(no(p+e).x-no(p-e).x,no(p+e.yx).x-no(p-e.yx).x);c=mix(c,glass(p,n.x,normalize(g+1e-5),n.y,1.),smoothstep(.7,-.7,n.x*P));}
vec2 d=good(p);if(d.x<2.){vec2 g=vec2(good(p+e).x-good(p-e).x,good(p+e.yx).x-good(p-e.yx).x);c=mix(c,glass(p,d.x,normalize(g+1e-5),d.y,0.),smoothstep(.7,-.7,d.x*P));}
gl_FragColor=vec4(c,1.);}`;

  // the look of the living version travels with it: without it, the plain version stands
  const CSS = '.ai-cv{position:absolute;inset:0;width:100%;height:100%}.ai-rd::after{content:attr(data-n);position:absolute;inset:0;display:grid;place-items:center;font:600 24px/1 var(--fx);color:#5A1FC0;opacity:0;transition:opacity .3s}.ai-an .w{display:inline-block}.live [aria-pressed=true] .ai-rd::after{opacity:1;transition-delay:.5s}.live .ai-an .w{transition:opacity .16s calc(var(--i)*var(--k,0ms)),transform .3s var(--ease) calc(var(--i)*var(--k,0ms))}.live .ai-an .on{--k:52ms}.live li:not(.on) .w{transform:translateY(7px);opacity:0}.live .ai-an .on::before{transform:scaleX(.02)}.live .ai-qp{position:absolute;visibility:hidden}.live .ai-rd::before{opacity:0}.live .ai-an{background:none;margin:0;padding:clamp(50px,5vw,80px) clamp(40px,4.6vw,80px) clamp(44px,4.4vw,72px) clamp(66px,8.6vw,146px)}.live .ai-qf{padding:22px 0 0 clamp(100px,11vw,190px)}@media (max-width:1023px){.live .ai-an{padding:66px 90px 60px 100px}.live .ai-qf{padding-left:190px}.live .ai-say{flex-basis:100%}}@media (max-width:359px){.live .ai-say{min-height:4.7em}}@media (max-width:760px){.live .ai-an{padding:64px 42px 50px 46px;font-size:17px}.live .ai-qf{padding:14px 0 0 118px}}';

  const start = () => {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['R', 'P', 'T', 'K', 'B', 'q'].map((n) => [n, gl.getUniformLocation(pr, n)])), Q = new Float32Array(32);
    cv.className = 'ai-cv'; cv.setAttribute('aria-hidden', 'true'); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); S.prepend(cv); S.classList.add('live'); live = true;
    D.forEach((d) => { if (!d.no) { d.on = false; d.b.setAttribute('aria-pressed', 'false'); } }); lines.forEach((l) => l.classList.remove('on')); tell(); say.textContent = 'Watch the sources flow in, or tap one yourself.';
    let W = 0, Hh = 0, b = { x: 0, y: 0, w: 1, h: 1 }, tail = [], last = 0, T = 0, grow = 0, pulse = [0, 0];
    const size = () => {
      const r = S.getBoundingClientRect(), a = box.getBoundingClientRect(), q = Math.min(devicePixelRatio, 1.5, Math.sqrt(2.8e6 / (r.width * r.height))); if (!r.width) return; W = r.width; Hh = r.height; cv.width = Math.round(W * q); cv.height = Math.round(Hh * q); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.R, W, Hh); gl.uniform1f(u.P, q);
      b = { x: a.left - r.left + a.width / 2, y: a.top - r.top + a.height / 2, w: a.width / 2, h: a.height / 2 }; const ph = innerWidth < 1024;
      tail = ph ? [{ x: b.x - b.w * .62, y: b.y + b.h + 20, r: 27 }, { x: b.x - b.w * .80, y: b.y + b.h + 58, r: 15 }] : [{ x: b.x - b.w * .95, y: b.y + b.h * .80, r: b.h * .235 }, { x: b.x - b.w * 1.05, y: b.y + b.h * 1.13, r: b.h * .115 }];
      for (const d of D) { const c = d.b.querySelector('.ai-rd').getBoundingClientRect(); d.hx = c.left - r.left + c.width / 2; d.hy = c.top - r.top + c.height / 2; d.R = c.width * .43; }
    };
    size(); new ResizeObserver(size).observe(S); new ResizeObserver(size).observe(box);
    const L = (a, c, t) => a + (c - a) * t, E = (t) => t * t * (3 - 2 * t);
    const path = (d, t, o) => { // home, a rise towards the tail, small ball, large ball, the answer itself
      const [t1, t2] = tail; if (t < .62) { const k = E(t / .62), mx = L(d.hx, t2.x, .45), my = L(d.hy, t2.y, .3) - 46, i = 1 - k; o.x = i * i * d.hx + 2 * i * k * mx + k * k * t2.x; o.y = i * i * d.hy + 2 * i * k * my + k * k * t2.y; }
      else if (t < .78) { const k = (t - .62) / .16; o.x = L(t2.x, t1.x, k); o.y = L(t2.y, t1.y, k); } else { const k = (t - .78) / .22; o.x = L(t1.x, b.x - b.w * .35, k); o.y = L(t1.y, b.y, k); }
    };
    loop(S, (now) => {
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; T += dt; const seen = S.getBoundingClientRect(), mid = seen.top < innerHeight * .55 && seen.bottom > innerHeight * .35;
      if (auto && mid) { wait -= dt; if (wait <= 0) { const n = D.find((d) => !d.no && !d.on); if (n) { set(n, true); wait = 2.3; } else auto = false; } }
      kick *= Math.exp(-dt * 2.2); let sum = 0; pulse = pulse.map((v) => v * Math.exp(-dt * 5));
      for (const d of D) {
        const wob = { x: Math.sin(T * .9 + d.i * 1.7) * 2.6, y: Math.cos(T * 1.15 + d.i * 2.3) * 2.6 };
        if (d.no) { d.hit += dt; const h = d.hit, t = h < .55 ? E(h / .55) : h < 1.5 ? 1 - E((h - .55) / .95) : 0, tx = b.x - b.w * 1.02 - d.R, ty = b.y + b.h * .15; if (h >= .53 && h - dt < .53) kick = 7; const sq = h > .5 && h < .75 ? 1 - Math.sin((h - .5) / .25 * Math.PI) * .14 : 1; d.x = L(d.hx, innerWidth < 1024 ? b.x - b.w * .3 : tx, t) + wob.x; d.y = L(d.hy, innerWidth < 1024 ? b.y + b.h + 12 + d.R : ty, t) - Math.sin(t * Math.PI) * 34 + wob.y; d.r = d.R * sq; continue; }
        const was = d.p; d.p = clamp(d.p + (d.on ? dt : -dt * 1.25) / 1.25); path(d, d.p, d); const away = 1 - clamp(d.p * 5); d.x += wob.x * away; d.y += wob.y * away;
        d.r = d.R * (d.p > .8 ? 1 - (d.p - .8) / .2 : 1); d.k = d.p < .03 ? 5 : 12 + 46 * clamp(d.p * 2);
        if (was < .62 && d.p >= .62) pulse[1] = 1; if (was < .76 && d.p >= .76) { pulse[0] = 1; kick = 9; } if (d.on && was < .84 && d.p >= .84) lines[d.i].classList.add('on'); sum += clamp((d.p - .7) / .3);
      }
      grow = sum / 4; const m = .93 + grow * .07;
      gl.uniform4f(u.B, b.x, b.y, b.w * m, b.h * m); gl.uniform1f(u.T, T); gl.uniform1f(u.K, kick);
      const put = (i, x, y, r, k) => Q.set([x, y, Math.max(r, 0), k], i * 4); tail.forEach((t, i) => put(i, t.x + Math.sin(T * .8 + i) * 2, t.y + Math.cos(T + i) * 2, t.r * (1 + .16 * pulse[i]), i ? t.r * 1.1 : t.r * 1.05));
      let g = 2; for (const d of D) if (!d.no) put(g++, d.x, d.y, d.r, d.k); g = 6; for (const d of D) if (d.no) put(g++, d.x, d.y, d.r, 1); gl.uniform4fv(u.q, Q); gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    cv.addEventListener('webglcontextlost', () => { S.classList.remove('live'); live = false; cv.remove(); lines.forEach((l) => l.classList.add('on')); });
  };
  if (FX) addEventListener('load', () => setTimeout(start, 200));
}
