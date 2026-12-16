/* Seasonal theme for every dashboard page — 🎄 Natal & Tahun Baru and 🌙 Lebaran (Idul Fitri).
   Auto by date (WITA): Natal 16–28 Dec (with a dancing Santa) · Lebaran H-7 … H+7 (Idul Fitri 1448 H = 10–11 Mar 2027, SKB 3 Menteri).
   Preview / override per browser: ?theme=xmas | lebaran | off | auto   (also from the ⊞ All Dashboards menu).
   Pure decoration: never blocks clicks (pointer-events:none), respects "reduce motion", hidden when printing. */
(function () {
  if (window.__gxTheme) return; window.__gxTheme = 1;
  const LEBARAN = { 2027: '2027-03-10', 2028: '2028-02-27' /* 2028 = perkiraan, cek SKB saat terbit */ };
  const KEY = 'gx-season-theme';   /* NOT 'gx-theme' — that key is the dashboard's light/dark setting */
  const ls = (v) => { try { if (v === undefined) { const x = localStorage.getItem(KEY); return /^(xmas|lebaran|off)$/.test(x || '') ? x : 'auto'; } if (v === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) { return 'auto'; } };
  const qp = new URLSearchParams(location.search).get('theme'); if (qp && /^(xmas|lebaran|off|auto)$/.test(qp)) ls(qp);
  const today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10), y = +today.slice(0, 4), md = today.slice(5);
  const auto = () => { if (md >= '12-16' && md <= '12-28') return 'xmas';
    const L = LEBARAN[y]; if (L) { const d = (Date.parse(today) - Date.parse(L)) / 864e5; if (d >= -7 && d <= 7) return 'lebaran'; } return ''; };
  const pick = () => { const v = ls(); return v === 'off' ? '' : v === 'auto' ? auto() : v; };
  let cur = '', raf = 0, nodes = [];
  const clear = () => { cancelAnimationFrame(raf); nodes.forEach(n => n.remove()); nodes = []; document.documentElement.removeAttribute('data-gxtheme'); };
  const add = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); nodes.push(e); return e; };
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `
html[data-gxtheme] .gxt-strip{position:fixed;left:0;right:0;top:0;height:5px;z-index:2147483600;pointer-events:none}
html[data-gxtheme="xmas"] .gxt-strip{background:repeating-linear-gradient(90deg,#C8102E 0 22px,#F5C518 22px 30px,#0B7A3B 30px 52px,#F5C518 52px 60px);box-shadow:0 2px 10px rgba(200,16,46,.35)}
html[data-gxtheme="lebaran"] .gxt-strip{height:6px;background:linear-gradient(90deg,#0B5D3B,#0F7A4C 50%,#0B5D3B);}
html[data-gxtheme="lebaran"] .gxt-strip::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 6px,rgba(212,175,55,.85) 6px 8px,transparent 8px 14px),repeating-linear-gradient(-45deg,transparent 0 6px,rgba(212,175,55,.85) 6px 8px,transparent 8px 14px)}
.gxt-fx{position:fixed;inset:0;z-index:2147483500;pointer-events:none}
.gxt-hang{position:fixed;top:5px;z-index:2147483550;pointer-events:none;width:46px;opacity:.95}
.gxt-hang.l{left:14px}.gxt-hang.r{right:14px;transform:scaleX(-1)}
.gxt-hang svg{display:block;width:100%;height:auto;transform-origin:50% 0;animation:gxtsw 5s ease-in-out infinite}
@keyframes gxtsw{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.gxt-chip{position:fixed;left:16px;bottom:16px;z-index:2147483560;display:flex;align-items:center;gap:10px;border-radius:999px;padding:9px 10px 9px 14px;font:600 13px/1.3 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.22);max-width:calc(100vw - 32px)}
.gxt-orn{display:block;width:18px;flex:none;margin:-14px 0 -4px}.gxt-orn svg{display:block;width:100%;height:auto}
.gxt-chip button{border:0;background:rgba(255,255,255,.18);color:inherit;width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:12px;flex:none}
html[data-gxtheme="xmas"] .gxt-chip{background:linear-gradient(135deg,#8E0E22,#C8102E);color:#fff}
html[data-gxtheme="lebaran"] .gxt-chip{background:linear-gradient(135deg,#0B5D3B,#127A4E);color:#FDF6DC;border:1px solid rgba(212,175,55,.6)}
html[data-gxtheme="xmas"] .btn.pri,html[data-gxtheme="xmas"] .btn.y{box-shadow:0 0 0 2px rgba(200,16,46,.18)}
html[data-gxtheme="lebaran"] .btn.pri,html[data-gxtheme="lebaran"] .btn.y{box-shadow:0 0 0 2px rgba(212,175,55,.35)}
.gxt-santa{position:fixed;right:18px;bottom:14px;width:118px;z-index:2147483555;pointer-events:none}
.gxt-santa svg{display:block;width:100%;height:auto;pointer-events:auto;cursor:pointer;overflow:visible}
.gxt-santa .bd{transform-box:view-box;transform-origin:60px 110px;animation:gxsBody .9s ease-in-out infinite}
.gxt-santa .ar{transform-box:view-box}.gxt-santa .ar.l{transform-origin:38px 66px;animation:gxsArmL .45s ease-in-out infinite alternate}.gxt-santa .ar.r{transform-origin:82px 66px;animation:gxsArmR .45s ease-in-out infinite alternate}
.gxt-santa .lg{transform-box:view-box}.gxt-santa .lg.l{transform-origin:50px 104px;animation:gxsLeg .9s ease-in-out infinite}.gxt-santa .lg.r{transform-origin:70px 104px;animation:gxsLeg .9s ease-in-out infinite reverse}
.gxt-santa .hd{transform-box:view-box;transform-origin:60px 48px;animation:gxsHead .9s ease-in-out infinite}
.gxt-santa .pm{transform-box:fill-box;transform-origin:center;animation:gxsPom .45s ease-in-out infinite alternate}
.gxt-santa .sh{transform-box:fill-box;transform-origin:center;animation:gxsSh .45s ease-in-out infinite alternate}
.gxt-santa.jump svg{animation:gxsJump .5s ease-out 2}
.gxt-note{position:absolute;font:700 18px/1 serif;color:#C8102E;opacity:0;animation:gxsNote 2.4s ease-out infinite}.gxt-note.n1{left:4px;top:18px}.gxt-note.n2{right:6px;top:8px;color:#0B7A3B;animation-delay:1.2s}
.gxt-ho{position:absolute;right:70px;bottom:118px;background:#fff;color:#C8102E;border:2px solid #C8102E;border-radius:14px;padding:8px 12px;font:800 14px/1.2 Inter,-apple-system,sans-serif;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.15)}.gxt-ho small{font-weight:600;color:#3A3A3C}
.gxt-sx{position:absolute;top:-4px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(29,29,31,.75);color:#fff;font-size:11px;cursor:pointer;pointer-events:auto;opacity:0;transition:opacity .2s}.gxt-santa:hover .gxt-sx,.gxt-sx:focus{opacity:1}
@keyframes gxsBody{0%,100%{transform:translateY(0) rotate(-5deg)}25%{transform:translateY(-6px) rotate(0)}50%{transform:translateY(0) rotate(5deg)}75%{transform:translateY(-6px) rotate(0)}}
@keyframes gxsArmL{from{transform:rotate(-10deg)}to{transform:rotate(28deg)}}@keyframes gxsArmR{from{transform:rotate(10deg)}to{transform:rotate(-28deg)}}
@keyframes gxsLeg{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg)}75%{transform:rotate(10deg)}}
@keyframes gxsHead{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-6deg)}}
@keyframes gxsPom{from{transform:translate(0,0)}to{transform:translate(3px,4px)}}
@keyframes gxsSh{from{transform:scaleX(1)}to{transform:scaleX(.82)}}
@keyframes gxsJump{0%,100%{transform:translateY(0)}40%{transform:translateY(-26px) rotate(-6deg)}}
@keyframes gxsNote{0%{opacity:0;transform:translateY(10px)}20%{opacity:1}100%{opacity:0;transform:translate(-8px,-34px) rotate(-12deg)}}
@media (max-width:640px){.gxt-santa{width:84px;right:10px;bottom:70px}}
@media (prefers-reduced-motion:reduce){.gxt-santa *{animation:none!important}}
@media (prefers-reduced-motion:reduce){.gxt-hang svg{animation:none}}
@media print{.gxt-strip,.gxt-fx,.gxt-hang,.gxt-chip,.gxt-santa{display:none!important}}
@media (max-width:640px){.gxt-hang{width:34px}.gxt-chip{font-size:12px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ornaments (inline SVG, no external files) */
  const BAUBLE = (c) => `<svg viewBox="0 0 46 96"><line x1="23" y1="0" x2="23" y2="52" stroke="#B9B9C0" stroke-width="1.4"/><rect x="18" y="50" width="10" height="7" rx="2" fill="#D4AF37"/><circle cx="23" cy="72" r="17" fill="${c}"/><path d="M11 69c6-4 18-4 24 0" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/><circle cx="17" cy="66" r="3.4" fill="#fff" fill-opacity=".5"/></svg>`;
  const LANTERN = `<svg viewBox="0 0 46 110"><line x1="23" y1="0" x2="23" y2="30" stroke="#C9A227" stroke-width="1.4"/><path d="M15 30h16l3 8H12z" fill="#C9A227"/><path d="M12 38h22c3 10 3 30 0 40H12c-3-10-3-30 0-40z" fill="#0F7A4C" stroke="#D4AF37" stroke-width="2"/><path d="M23 40v36M16 40c-2 10-2 26 0 36M30 40c2 10 2 26 0 36" stroke="#D4AF37" stroke-width="1.2" fill="none"/><ellipse cx="23" cy="58" rx="6" ry="10" fill="#FFE08A" fill-opacity=".55"/><path d="M12 78h22l-3 8H15z" fill="#C9A227"/><line x1="23" y1="86" x2="23" y2="100" stroke="#C9A227" stroke-width="1.4"/><circle cx="23" cy="103" r="3" fill="#D4AF37"/></svg>`;
  const KETUPAT = `<svg viewBox="0 0 46 100"><line x1="23" y1="0" x2="23" y2="40" stroke="#C9A227" stroke-width="1.4"/><path d="M23 40l17 22-17 22-17-22z" fill="#2E8B57" stroke="#D4AF37" stroke-width="2"/><path d="M14.5 51l17 22M31.5 51l-17 22M23 40v44M6 62h34" stroke="#BFE3A6" stroke-width="1.3"/><path d="M23 84l-4 12M23 84l4 12" stroke="#2E8B57" stroke-width="2"/></svg>`;

  /* particles: snow (Natal) · gold sparkles (Lebaran) */
  function particles(kind) {
    if (RM) return; const c = add('canvas', 'gxt-fx'), x = c.getContext('2d'); let W = 0, H = 0, P = [];
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; x.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const N = kind === 'snow' ? Math.min(70, Math.round(W / 22)) : Math.min(36, Math.round(W / 40));
    for (let i = 0; i < N; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: kind === 'snow' ? 1 + Math.random() * 2.6 : 1 + Math.random() * 1.8, s: kind === 'snow' ? .25 + Math.random() * .7 : .1 + Math.random() * .25, w: Math.random() * 6.28, t: Math.random() * 6.28 });
    const step = () => { x.clearRect(0, 0, W, H);
      for (const p of P) { p.w += .01; p.t += .03;
        if (kind === 'snow') { p.y += p.s; p.x += Math.sin(p.w) * .35; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
          x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fillStyle = 'rgba(160,190,220,' + (.35 + p.r / 8) + ')'; x.fill(); }
        else { p.y -= p.s; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } const a = .25 + .35 * (1 + Math.sin(p.t)) / 2;
          x.save(); x.translate(p.x, p.y); x.fillStyle = 'rgba(212,175,55,' + a + ')'; x.beginPath(); for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.lineTo(0, p.r * 3); x.lineTo(p.r * .7, p.r * .7); } x.closePath(); x.fill(); x.restore(); } }
      raf = requestAnimationFrame(step); };
    step();
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && cur === (kind === 'snow' ? 'xmas' : 'lebaran')) step(); });
  }
  /* ornaments sit in the greeting chip (hanging ones would cover the logo / header buttons) */
  /* 🎅 Santa joget (original SVG, CSS animation) — klik = "Ho ho ho!", ✕ = sembunyikan untuk sesi ini */
  const SANTA = `<svg viewBox="0 0 120 150" aria-hidden="true">
    <ellipse cx="60" cy="146" rx="34" ry="4" fill="rgba(0,0,0,.15)" class="sh"/>
    <g class="lg l"><rect x="44" y="104" width="13" height="28" rx="5" fill="#B5121B"/><path d="M40 130h20v8H36c0-5 2-8 4-8z" fill="#1D1D1F"/></g>
    <g class="lg r"><rect x="63" y="104" width="13" height="28" rx="5" fill="#B5121B"/><path d="M60 130h20c2 0 4 3 4 8H60z" fill="#1D1D1F"/></g>
    <g class="bd">
      <g class="ar l"><path d="M38 70c-10-4-18-14-20-26" stroke="#C8102E" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="18" cy="42" r="6.5" fill="#F4F4F5"/><circle cx="17" cy="36" r="6" fill="#1D1D1F"/></g>
      <g class="ar r"><path d="M82 70c10-4 18-14 20-26" stroke="#C8102E" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="102" cy="42" r="6.5" fill="#F4F4F5"/><circle cx="103" cy="36" r="6" fill="#1D1D1F"/></g>
      <path d="M34 72c0-14 12-22 26-22s26 8 26 22v26c0 6-5 10-11 10H45c-6 0-11-4-11-10z" fill="#C8102E"/>
      <path d="M60 52v56" stroke="#F4F4F5" stroke-width="6"/>
      <rect x="34" y="86" width="52" height="9" fill="#1D1D1F"/><rect x="53" y="84" width="14" height="13" rx="2" fill="none" stroke="#F5C518" stroke-width="3"/>
      <g class="hd">
        <path d="M60 50c-14 0-20-8-20-16 0-4 2-6 4-6h32c2 0 4 2 4 6 0 8-6 16-20 16z" fill="#F4F4F5"/>
        <circle cx="60" cy="24" r="14" fill="#F8C9A4"/>
        <path d="M44 30c4 14 28 14 32 0-3 12-8 20-16 20s-13-8-16-20z" fill="#FFFFFF"/>
        <path d="M51 31c3-3 6-3 9 0 3-3 6-3 9 0" stroke="#E9E9EC" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="54" cy="21" r="1.8" fill="#1D1D1F"/><circle cx="66" cy="21" r="1.8" fill="#1D1D1F"/><circle cx="60" cy="26" r="3" fill="#E8907A"/>
        <circle cx="49" cy="26" r="2.6" fill="#F4A4A4" opacity=".6"/><circle cx="71" cy="26" r="2.6" fill="#F4A4A4" opacity=".6"/>
        <g class="ht"><path d="M45 14c2-12 12-16 22-12 6 2 12 8 14 16l-8-2c-2-4-4-6-6-6z" fill="#C8102E"/><rect x="43" y="10" width="34" height="8" rx="4" fill="#F4F4F5"/><circle class="pm" cx="82" cy="20" r="5" fill="#F4F4F5"/></g>
      </g>
    </g>
  </svg>`;
  function santa() {
    let off = ''; try { off = sessionStorage.getItem('gx-santa-off') || ''; } catch (e) {} if (off) return;
    const w = add('div', 'gxt-santa', `<div class="gxt-ho" hidden>Ho ho ho! 🎄<br><small>Selamat Natal!</small></div><span class="gxt-note n1">♪</span><span class="gxt-note n2">♫</span>${SANTA}<button type="button" class="gxt-sx" title="Sembunyikan Santa" aria-label="Sembunyikan Santa">✕</button>`);
    w.removeAttribute('aria-hidden'); w.setAttribute('role', 'img'); w.setAttribute('aria-label', 'Santa sedang berjoget');
    const ho = w.querySelector('.gxt-ho');
    w.querySelector('svg').addEventListener('click', () => { ho.hidden = false; w.classList.add('jump'); clearTimeout(w._t); w._t = setTimeout(() => { ho.hidden = true; w.classList.remove('jump'); }, 2200); });
    w.querySelector('.gxt-sx').onclick = () => { w.remove(); try { sessionStorage.setItem('gx-santa-off', '1'); } catch (e) {} };
  }
  function chip(txt, k) { const orn = k === 'xmas' ? BAUBLE('#F5C518') : LANTERN;
    let gone = ''; try { gone = sessionStorage.getItem('gx-theme-chip') || ''; } catch (e) {} if (gone === k) return;
    const e = add('div', 'gxt-chip', `<i class="gxt-orn">${orn}</i><span>${txt}</span><button type="button" title="Tutup" aria-label="Tutup">✕</button>`); e.removeAttribute('aria-hidden'); e.setAttribute('role', 'status');
    e.querySelector('button').onclick = () => { e.remove(); try { sessionStorage.setItem('gx-theme-chip', k); } catch (er) {} };
  }
  function apply() {
    const t = pick(); if (t === cur && nodes.length) return; clear(); cur = t; if (!t || !document.body) return;
    document.documentElement.setAttribute('data-gxtheme', t); add('div', 'gxt-strip');
    if (t === 'xmas') { particles('snow'); santa();
      chip('Selamat Natal & Tahun Baru ' + (md >= '12-01' ? y + 1 : y) + ' — dari tim Customer Service GlobalXtreme', 'xmas'); }
    if (t === 'lebaran') { particles('spark');
      chip('Selamat Hari Raya Idul Fitri 1448 H · Mohon Maaf Lahir & Batin', 'lebaran'); }
  }
  window.GXTHEME = { get: () => ls(), set: v => { ls(v); apply(); }, active: () => cur };
  if (document.body) apply(); else document.addEventListener('DOMContentLoaded', apply);
})();
