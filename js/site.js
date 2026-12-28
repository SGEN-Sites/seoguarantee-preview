// First Page SEO Guarantee: shared behaviour. Everything here is an addition: without it every page still reads, links and submits to nothing.
const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
export const ROOT = H.dataset.root || './', FX = H.classList.contains('fx'), PHONE = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
export { $, $$ }; window.__ok = 1;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** run fn(on) when an element comes near / leaves the screen */
export function near(el, fn, margin = '60% 0px') { const o = new IntersectionObserver((e) => fn(e[e.length - 1].isIntersecting), { rootMargin: margin }); o.observe(el); return o; }
export function once(el, fn, margin = '120% 0px') { const o = near(el, (on) => { if (on) { o.disconnect(); fn(); } }, margin); }
/** one shared frame loop: fn(time) runs only while its element is on screen */
export function loop(el, fn) { let on = false, id = 0; const go = (t) => { if (!on) return; fn(t); id = requestAnimationFrame(go); }; near(el, (v) => { if (v && !on) { on = true; id = requestAnimationFrame(go); } else if (!v) { on = false; cancelAnimationFrame(id); } }, '10% 0px'); }
export const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

// ---- fonts after the first paint (cached afterwards, so they are there from the start on the next page)
if (!H.classList.contains('wf')) requestAnimationFrame(() => setTimeout(() => { Promise.all(["600 40px 'Mona X'", "400 18px 'Mona'"].map((f) => D.fonts.load(f))).then(() => { H.classList.add('wf'); try { sessionStorage.wf = 1; } catch {} lines(); }); }, 30));

// ---- headlines: split into words once, then let the section's own motion bring them in
const heads = FX ? $$('[data-fx]') : [];
for (const h of heads) {
  let i = 0; const label = h.textContent.replace(/\s+/g, ' ').trim();
  const walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const f = D.createDocumentFragment(); for (const p of c.data.split(/(\s+)/)) { if (!p) continue; if (/^\s+$/.test(p)) { f.append(' '); continue; } const w = D.createElement('span'), s = D.createElement('span'); w.className = 'w'; s.textContent = p; s.style.setProperty('--i', Math.min(i++, 7)); w.append(s); f.append(w); } c.replaceWith(f); } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c); } };
  walk(h); const sp = $$('.w>span', h); sp.forEach((s, k) => s.style.setProperty('--s', k < sp.length / 2 ? -1 : 1)); if (/^H\d$/.test(h.tagName)) h.setAttribute('aria-label', label);
}
function lines() { for (const h of heads) { if (h.dataset.fx !== 'rows') continue; let y = null, l = -1; for (const w of $$('.w', h)) { if (y === null || Math.abs(w.offsetTop - y) > 6) { y = w.offsetTop; l++; } w.firstChild.style.setProperty('--l', l); } } }
lines();
const later = FX ? $$('[data-fx],[data-in],.wipe') : [];
if (FX) {
  for (const w of $$('.wipe')) { const c = D.createElement('span'); c.className = 'cols'; c.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 10; i++) { const x = D.createElement('i'); x.style.setProperty('--i', i); c.append(x); } w.append(c); }
  const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) show(e.target); }, { rootMargin: '0px 0px -9% 0px', threshold: 0 });
  const show = (el) => { seen.unobserve(el); const im = el.matches('.wipe') && $('img', el); if (im && !im.complete) { const go = () => el.classList.add('in'); im.addEventListener('load', go, { once: true }); im.addEventListener('error', go, { once: true }); setTimeout(go, 300); } else el.classList.add('in'); };
  later.forEach((e) => seen.observe(e)); let t; const sweep = () => { const b = innerHeight; for (const e of later) if (!e.classList.contains('in') && e.getBoundingClientRect().top < b * .96) show(e); };
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(sweep, 140); }, { passive: true }); addEventListener('load', sweep); addEventListener('hashchange', () => setTimeout(sweep, 300)); D.addEventListener('focusin', (e) => { const r = e.target.closest('[data-in]'); if (r) show(r); });
}
// pictures are fetched about a screen and a half before they are needed
{ const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { const i = e.target; o.unobserve(i); i.decoding = 'sync'; i.loading = 'eager'; if (!i.complete) i.addEventListener('load', () => i.decode?.().catch(() => {}), { once: true }); } }, { rootMargin: '150% 0px' }); addEventListener('load', () => $$('img[loading=lazy]').forEach((i) => o.observe(i))); }

// ---- header: reading line, menus, phone menu, action bar
const hd = $('.hd'), scrim = $('.scrim'), mm = $('.mm'), mb = $('.hd__mb'), bar = $('.bar'); let openM = null, tmr = 0;
const btnOf = (m) => $(`[aria-controls="${m.id}"]`);
function menu(m, on) { if (openM && openM !== m) { openM.classList.remove('on'); btnOf(openM).setAttribute('aria-expanded', 'false'); } if (!m) return; m.classList.toggle('on', on); btnOf(m).setAttribute('aria-expanded', on); openM = on ? m : null; scrim.classList.toggle('on', !!openM); if (on) $$('img[data-src]', m).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); tone(); }
for (const b of $$('.hd__nav button')) {
  const m = D.getElementById(b.getAttribute('aria-controls')); let by = '';
  b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') === 'true'; if (on && by === 'hover') { by = 'click'; return; } menu(m, !on); by = 'click'; });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const enter = () => { clearTimeout(tmr); if (!m.classList.contains('on')) tmr = setTimeout(() => { by = 'hover'; menu(m, true); }, openM ? 60 : 110); }; const out = () => { clearTimeout(tmr); tmr = setTimeout(() => m.classList.contains('on') && menu(m, false), 240); }; b.addEventListener('pointerenter', enter); b.addEventListener('pointerleave', out); m.addEventListener('pointerenter', () => clearTimeout(tmr)); m.addEventListener('pointerleave', out); }
  m.addEventListener('focusout', (e) => { if (e.relatedTarget && !m.contains(e.relatedTarget) && e.relatedTarget !== b) menu(m, false); });
}
let lockY = 0;
function phoneMenu(on) { mm.classList.toggle('on', on); mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); H.style.overflow = on ? 'hidden' : ''; $('main').inert = on; $('.ft').inert = on; if (on) $$('img[data-src]', mm).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); else mb.focus({ preventScroll: true }); tone(); place(); }
mb.addEventListener('click', () => phoneMenu(!mm.classList.contains('on'))); mm.addEventListener('click', (e) => { if (e.target.closest('a')) phoneMenu(false); });
scrim.addEventListener('click', () => openM && menu(openM, false));
D.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (openM) { const b = btnOf(openM); menu(openM, false); b.focus(); } else if (mm.classList.contains('on')) phoneMenu(false); });
matchMedia('(min-width:1180px)').addEventListener('change', (e) => { if (e.matches && mm.classList.contains('on')) phoneMenu(false); if (!e.matches && openM) menu(openM, false); });
const clearHd = hd.hasAttribute('data-clear'), tone = () => hd.classList.toggle('clear', clearHd && !openM && !mm.classList.contains('on') && scrollY < innerHeight * .5);
const hides = $$('[data-hidebar],.ft'), first = $('.hero,main section,main header'); let hid = new Set(), topOn = true;
const place = () => bar && bar.classList.toggle('on', !topOn && !hid.size && !mm.classList.contains('on'));
if (bar) { const o = new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? hid.add(e.target) : hid.delete(e.target); place(); }, { rootMargin: '0px 0px -12% 0px' }); hides.forEach((e) => o.observe(e)); if (first) new IntersectionObserver((es) => { topOn = es[es.length - 1].isIntersecting; place(); }, { rootMargin: '-35% 0px 0px 0px' }).observe(first); }
let raf = 0; const onS = () => { raf = 0; const m = H.scrollHeight - innerHeight; hd.style.setProperty('--p', m > 0 ? clamp(scrollY / m).toFixed(4) : 0); tone(); }; addEventListener('scroll', () => { raf ||= requestAnimationFrame(onS); }, { passive: true }); onS();

// ---- the qualification form and the audit form. Demonstration only: nothing leaves this page.
const msg = { name: 'Please enter your name.', email: 'Please enter a valid email address.', website: 'Please enter your website address.', best_time: 'Please choose a time.' };
const okMail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), okSite = (v) => /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+/i.test(v);
function bad(f, inp, on) { const w = inp.closest('.fld'); w.classList.toggle('bad', on); let e = $('.err', w); if (on && !e) { e = D.createElement('span'); e.className = 'err'; e.id = inp.id + '-e'; w.append(e); } if (e) e.textContent = on ? msg[inp.name] : ''; if (on) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', e.id); } else { inp.removeAttribute('aria-invalid'); if (e) e.remove(); inp.removeAttribute('aria-describedby'); } return on; }
for (const f of $$('form[data-form]')) {
  const start = f.dataset.form === 'start', site = $('[data-site]', f), need = () => $$('input[required],select[required]', f).filter((i) => i.type !== 'radio' && !i.closest('[hidden]'));
  if (start) { const sync = () => { const v = f.elements.has_website.value; if (!v) return; f.classList.add('open'); site.hidden = v === 'no'; $('input', site).required = v === 'yes'; }; f.addEventListener('change', (e) => { if (e.target.name === 'has_website') { const was = f.classList.contains('open'); sync(); if (!was) setTimeout(() => $('[name=name]', f).focus({ preventScroll: true }), 420); } }); sync(); }
  const test = (i) => bad(f, i, i.name === 'email' ? !okMail(i.value.trim()) : i.name === 'website' ? !okSite(i.value.trim()) : !i.value.trim());
  f.addEventListener('focusout', (e) => { if (e.target.required && e.target.type !== 'radio' && e.target.value) test(e.target); }); f.addEventListener('input', (e) => { if (e.target.type !== 'radio' && e.target.getAttribute('aria-invalid')) test(e.target); });
  f.addEventListener('submit', (e) => { e.preventDefault(); const no = need().filter(test); if (no.length) { no[0].focus(); return; } const ok = $('[data-ok]', f); [...f.children].forEach((c) => { if (c !== ok) c.hidden = true; }); ok.hidden = false; ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: 'center', behavior: FX ? 'smooth' : 'auto' }); });
}
// "Do you have a website?" answered elsewhere on the page opens the same form
for (const a of $$('[data-has]')) a.addEventListener('click', () => { const r = $(`#start input[value=${a.dataset.has}]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } });

// ---- videos: one window for all of them. <a data-video="slug" data-title="..." href="file.mp4">
let vm; function video(slug, title, from) {
  if (!vm) { vm = D.createElement('dialog'); vm.className = 'vm'; vm.innerHTML = '<div class="vm__b"><h2></h2><button class="vm__x" type="button" aria-label="Close video"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><video controls playsinline preload="metadata"></video>'; D.body.append(vm); $('.vm__x', vm).onclick = () => vm.close(); vm.addEventListener('click', (e) => { if (e.target === vm) vm.close(); }); vm.addEventListener('close', () => { const v = $('video', vm); v.pause(); v.removeAttribute('src'); v.load(); H.style.overflow = ''; vm._from?.focus({ preventScroll: true }); }); }
  vm._from = from; $('h2', vm).textContent = title; const v = $('video', vm); v.src = `${ROOT}a/v/${slug}.mp4`; v.setAttribute('aria-label', title); H.style.overflow = 'hidden'; vm.showModal(); v.play().catch(() => {});
}
D.addEventListener('click', (e) => { const a = e.target.closest('[data-video]'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); video(a.dataset.video, a.dataset.title, a); });

// ---- rooms with depth: the still is shifted through its own depth map, so near things move against far things
export function depth(el) {
  const im = $('img', el), v = PHONE.matches ? 'p' : 'l'; let gl, cv, u, tx = 0, ty = 0, x = 0, y = 0, dirty = true, ow = 0;
  const run = async () => {
    if (!im.complete || !im.naturalWidth) await new Promise((r) => im.addEventListener('load', r, { once: true })); const dm = await loadImg(el.dataset.depth + `-${v}-d.webp`), pic = await loadImg(im.currentSrc);
    cv = D.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t,d;uniform vec2 o,k,c;uniform float f;void main(){vec2 p=(vec2(v.x,1.-v.y)-.5)*k*.965+c;float h=1.,z=0.,pz=0.,ph=1.;vec2 q=p;for(int i=0;i<30;i++){h=1.-float(i)/29.;q=p+o*(h-f);z=texture2D(d,q).r;if(z>=h)break;ph=h;pz=z;}float a=z-h,b=ph-pz;float w=clamp(b/max(a+b,.0001),0.,1.);h=mix(ph,h,w);q=clamp(p+o*(h-f),.001,.999);gl_FragColor=vec4(texture2D(t,q).rgb,1.);}`));
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    [pic, dm].forEach((m, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); for (const [p, q] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, q); });
    u = Object.fromEntries(['t', 'd', 'o', 'k', 'c', 'f'].map((n) => [n, gl.getUniformLocation(P, n)])); gl.uniform1i(u.t, 0); gl.uniform1i(u.d, 1); gl.uniform1f(u.f, parseFloat(getComputedStyle(el).getPropertyValue('--df')) || .5);
    const size = () => { const r = el.getBoundingClientRect(); if (!r.width) return; ow = r.width; const q = Math.min(devicePixelRatio, 1.6, Math.sqrt(2.6e6 / (r.width * r.height))); cv.width = r.width * q; cv.height = r.height * q; gl.viewport(0, 0, cv.width, cv.height); const ca = r.width / r.height, ia = pic.naturalWidth / pic.naturalHeight, kx = ca < ia ? ca / ia : 1, ky = ca > ia ? ia / ca : 1, s = getComputedStyle(im).objectPosition.split(' ').map((n) => parseFloat(n) / 100); gl.uniform2f(u.k, kx, ky); gl.uniform2f(u.c, kx / 2 + (1 - kx) * s[0], ky / 2 + (1 - ky) * s[1]); dirty = true; };
    size(); new ResizeObserver(size).observe(el); el.append(cv);
    const amp = v === 'p' ? .030 : .020;
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - .5) * -2; ty = (e.clientY / innerHeight - .5) * -1.2; }, { passive: true });
    let shown = false; loop(el, () => { const r = el.getBoundingClientRect(), s = clamp(-r.top / r.height, -.4, 1), gx = v === 'p' ? Math.sin(s * 3.4) : tx, gy = (v === 'p' ? 0 : ty * .6) + s * 1.25; const dx = gx - x, dy = gy - y; if (!dirty && Math.abs(dx) + Math.abs(dy) < .002) return; x += dx * .085; y += dy * .11; dirty = false; gl.uniform2f(u.o, x * amp, y * amp); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!shown) { shown = true; el.classList.add('live'); } });
  };
  run().catch(() => {});
}
if (FX) addEventListener('load', () => setTimeout(() => $$('.scene[data-depth]').forEach((e) => once(e, () => depth(e), '30% 0px')), 250));

// ---- a room in the house opens into its page
addEventListener('click', (e) => { const a = e.target.closest('a[data-room]'); if (a && FX) { $$('[data-vt]').forEach((x) => (x.style.viewTransitionName = '')); const p = $('.tile__p', a) || a; p.style.viewTransitionName = 'room'; p.dataset.vt = 1; } });
addEventListener('pageshow', () => $$('[data-vt]').forEach((x) => (x.style.viewTransitionName = '')));
