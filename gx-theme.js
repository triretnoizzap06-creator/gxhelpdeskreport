/* Seasonal themes + birthday greeting for every dashboard page (one engine — season.js now just loads this file).
   Each holiday: its own colour strip, light particles, a short English greeting chip and ONE animated mascot (original inline SVG + CSS).
   Auto by date (WITA):
     Natal 16–28 Des · New Year 29 Des–1 Jan · Merdeka 10–17 Agu · Lebaran H-7…H+7 · other holidays on the day itself.
     Moving dates = SKB 3 Menteri 2027 (add the next year's list when it is published). Galungan/Kuningan follow the 210-day Pawukon cycle.
   Birthdays: /api/employees?bday=1 (names only of people whose birthday is today) → greeting chip + dancing cake + short confetti.
   Override per browser: ?theme=<key>|auto|off (also from ⊞ All Dashboards → 🎨 Theme). Preview without saving: ?theme-preview=<key>, ?bday-preview=Name.
   Pure decoration: never blocks clicks (pointer-events:none except the mascot itself), respects "reduce motion", hidden when printing. */
(function () {
  if (window.__gxTheme) return; window.__gxTheme = 1;
  const KEY = 'gx-season-theme';   /* NOT 'gx-theme' — that key is the dashboard's light/dark setting */
  const today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10), y = +today.slice(0, 4), md = today.slice(5);
  const NY = md >= '12-01' ? y + 1 : y;
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- holiday catalogue ---------- */
  const TH = {
    xmas:      { n: '🎄 Christmas',        g: 'Merry Christmas! 🎄',                 say: 'Ho ho ho! 🎄', m: 'santa',   fx: ['snow'],
                 strip: 'repeating-linear-gradient(90deg,#C8102E 0 22px,#F5C518 22px 30px,#0B7A3B 30px 52px,#F5C518 52px 60px)', chip: 'linear-gradient(135deg,#8E0E22,#C8102E)', fg: '#fff' },
    newyear:   { n: '🎆 New Year',         g: md === '12-31' ? `Countdown to ${NY}! 🎆` : `Happy New Year ${NY}! 🎆`,           say: 'Cheers! 🥂',     m: 'popper',  fx: ['firework'],
                 strip: 'linear-gradient(90deg,#1E1B4B,#4338CA 40%,#D4AF37 60%,#1E1B4B)', chip: 'linear-gradient(135deg,#1E1B4B,#4338CA)', fg: '#FDE68A' },
    imlek:     { n: '🧧 Chinese New Year', g: 'Happy Chinese New Year! 🧧',          say: 'Gong Xi Fa Cai! 🧧', m: 'lion', fx: ['spark', '#F5C518'],
                 strip: 'repeating-linear-gradient(90deg,#B91C1C 0 26px,#F5C518 26px 32px)', chip: 'linear-gradient(135deg,#991B1B,#DC2626)', fg: '#FEF3C7' },
    nyepi:     { n: '🙏 Nyepi',            g: 'Happy Nyepi · Day of Silence 🙏',      say: 'Shhh… 🤫',       m: 'candle',  fx: ['star', '#FDE68A'],
                 strip: 'linear-gradient(90deg,#0F172A,#334155 50%,#0F172A)', chip: 'linear-gradient(135deg,#0F172A,#1E293B)', fg: '#E2E8F0' },
    lebaran:   { n: '🌙 Eid al-Fitr',      g: 'Eid Mubarak! 🌙',                     say: 'Eid Mubarak! 🌙', m: 'ketupat', fx: ['spark', '#D4AF37'],
                 strip: 'linear-gradient(90deg,#0B5D3B,#0F7A4C 50%,#0B5D3B)', chip: 'linear-gradient(135deg,#0B5D3B,#127A4E)', fg: '#FDF6DC' },
    adha:      { n: '🐐 Eid al-Adha',      g: 'Happy Eid al-Adha! 🐐',               say: 'Eid Mubarak! 🌙', m: 'goat',    fx: ['spark', '#D4AF37'],
                 strip: 'linear-gradient(90deg,#065F46,#0F766E 50%,#065F46)', chip: 'linear-gradient(135deg,#065F46,#0F766E)', fg: '#FFFFFF' },
    waisak:    { n: '🪷 Vesak',            g: 'Happy Vesak Day 🪷',                   say: 'Peace & joy 🪷',  m: 'lotus',   fx: ['petal', '#F9A8D4', '#FBCFE8', '#FDE68A'],
                 strip: 'linear-gradient(90deg,#B45309,#F59E0B 50%,#B45309)', chip: 'linear-gradient(135deg,#B45309,#D97706)', fg: '#FFFBEB' },
    easter:    { n: '🐣 Easter',           g: 'Happy Easter! 🐣',                    say: 'Happy Easter! 🥚', m: 'bunny',  fx: ['confetti', '#C4B5FD', '#F9A8D4', '#FDE68A', '#A7F3D0'],
                 strip: 'linear-gradient(90deg,#A78BFA,#F472B6 50%,#FCD34D)', chip: 'linear-gradient(135deg,#7C3AED,#DB2777)', fg: '#FFFFFF' },
    hijri:     { n: '🌙 Islamic New Year', g: 'Happy Islamic New Year 🌙',            say: 'Happy New Year! 🌙', m: 'moon',  fx: ['star', '#FCD34D'],
                 strip: 'linear-gradient(90deg,#064E3B,#0F766E 50%,#064E3B)', chip: 'linear-gradient(135deg,#064E3B,#0F766E)', fg: '#FEF3C7' },
    maulid:    { n: '🌙 Mawlid',           g: 'Happy Mawlid 🌙',                      say: 'Blessed day ✨',  m: 'mosque',    fx: ['star', '#FCD34D'],
                 strip: 'linear-gradient(90deg,#064E3B,#0F766E 50%,#064E3B)', chip: 'linear-gradient(135deg,#064E3B,#0F766E)', fg: '#FEF3C7' },
    isra:      { n: '✨ Isra Mi’raj',      g: 'Blessed Isra Mi’raj ✨',               say: 'Blessed night ✨', m: 'shoot',   fx: ['star', '#FCD34D'],
                 strip: 'linear-gradient(90deg,#1E1B4B,#0F766E 50%,#1E1B4B)', chip: 'linear-gradient(135deg,#1E1B4B,#0F766E)', fg: '#FEF3C7' },
    galungan:  { n: '🎋 Galungan',         g: 'Happy Galungan 🎋',                    say: 'Rahajeng Galungan! 🎋', m: 'penjor', fx: ['petal', '#FFFFFF', '#FDE68A', '#FBBF24'],
                 strip: 'linear-gradient(90deg,#854D0E,#CA8A04 50%,#15803D)', chip: 'linear-gradient(135deg,#854D0E,#CA8A04)', fg: '#FFFFFF' },
    kuningan:  { n: '🌼 Kuningan',         g: 'Happy Kuningan 🌼',                    say: 'Rahajeng Kuningan! 🌼', m: 'penjor2', fx: ['petal', '#FDE68A', '#FACC15', '#FFFFFF'],
                 strip: 'linear-gradient(90deg,#A16207,#EAB308 50%,#A16207)', chip: 'linear-gradient(135deg,#A16207,#EAB308)', fg: '#1C1917' },
    merdeka:   { n: '🇮🇩 Independence Day', g: 'Happy Independence Day! 🇮🇩', say: 'Merdeka! 🇮🇩', m: 'flag',  fx: ['confetti', '#DC2626', '#FFFFFF', '#F87171'],
                 strip: 'linear-gradient(180deg,#DC2626 0 50%,#FFFFFF 50%)', chip: 'linear-gradient(135deg,#B91C1C,#DC2626)', fg: '#FFFFFF' },
    ibu:       { n: '💐 Mother’s Day',     g: 'Happy Mother’s Day! 💐',               say: 'Love you, Mom! 💗', m: 'mom',  fx: ['petal', '#FBCFE8', '#F9A8D4', '#FDA4AF'],
                 strip: 'linear-gradient(90deg,#BE123C,#F472B6 50%,#BE123C)', chip: 'linear-gradient(135deg,#BE123C,#E11D74)', fg: '#FFFFFF' },
    halloween: { n: '🎃 Halloween',        g: 'Happy Halloween! 🎃',                  say: 'Boo! 👻',         m: 'pumpkin', fx: ['spark', '#FB923C'],
                 strip: 'repeating-linear-gradient(90deg,#1F1235 0 24px,#EA580C 24px 30px)', chip: 'linear-gradient(135deg,#1F1235,#5B21B6)', fg: '#FFEDD5' }
  };
  const BD = { strip: '', chip: 'linear-gradient(135deg,#FDE68A,#FBCFE8 55%,#BFDBFE)', fg: '#3F2A00', m: 'cake', say: 'Happy Birthday! 🎉' };

  /* ---------- dates ---------- */
  const FIXED = { '01-01': 'newyear', '08-17': 'merdeka', '10-31': 'halloween', '12-22': 'ibu', '12-25': 'xmas' };   // 22 Des = Hari Ibu (menggantikan tema Natal khusus hari itu)
  const DATED = {   // SKB 3 Menteri 2027
    '2027-01-05': 'isra', '2027-02-06': 'imlek', '2027-03-08': 'nyepi', '2027-03-10': 'lebaran', '2027-03-11': 'lebaran', '2027-03-28': 'easter',
    '2027-05-17': 'adha', '2027-05-20': 'waisak', '2027-06-06': 'hijri', '2027-08-15': 'maulid', '2027-12-26': 'isra'
  };
  const LEBARAN = { 2027: '2027-03-10', 2028: '2028-02-27' /* 2028 = perkiraan, cek SKB saat terbit */ };
  const pawukon = () => { const d = Math.round((Date.parse(today) - Date.parse('2026-06-17')) / 864e5), m = ((d % 210) + 210) % 210;   // Galungan 17 Jun 2026
    return m === 0 ? 'galungan' : m === 10 ? 'kuningan' : ''; };
  const auto = () => {
    const day = DATED[today] || pawukon() || FIXED[md]; if (day) return day;            // the holiday itself always wins
    if (md >= '12-16' && md <= '12-30') return 'xmas';   // Happy New Year baru muncul 31 Des (malam tahun baru) & 1 Jan
    if (md >= '12-31') return 'newyear';
    if (md >= '08-10' && md <= '08-16') return 'merdeka';
    const L = LEBARAN[y]; if (L) { const d = (Date.parse(today) - Date.parse(L)) / 864e5; if (d >= -7 && d <= 7) return 'lebaran'; }
    return '';
  };
  const okKey = v => v === 'auto' || v === 'off' || !!TH[v];
  const ls = (v) => { try { if (v === undefined) { const x = localStorage.getItem(KEY) || ''; return x === 'xmas' || x === 'off' || TH[x] ? x : 'auto'; }
    if (v === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) { return 'auto'; } };
  const Q = new URLSearchParams(location.search);
  const qp = Q.get('theme'); if (qp && okKey(qp)) ls(qp);
  const once = Q.get('theme-preview'), PV = once === 'christmas' ? 'xmas' : once === 'fitri' ? 'lebaran' : once;
  const pick = () => { if (PV && TH[PV]) return PV; const v = ls(); return v === 'off' ? '' : v === 'auto' ? auto() : v; };

  /* ---------- styles ---------- */
  const css = `
.gxt-strip{position:fixed;left:0;right:0;top:0;height:5px;z-index:2147483600;pointer-events:none}
.gxt-fx{position:fixed;inset:0;z-index:2147483500;pointer-events:none}
.gxt-chip{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:2147483560;display:flex;align-items:center;gap:10px;border-radius:999px;padding:9px 9px 9px 16px;font:700 13.5px/1.3 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.22);max-width:calc(100vw - 32px);animation:gxtIn .5s cubic-bezier(.2,1.3,.4,1)}
.gxt-chip button{border:0;background:rgba(255,255,255,.2);color:inherit;width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:12px;flex:none}
.gxt-chip.bd button{background:rgba(0,0,0,.08)}
@keyframes gxtIn{from{opacity:0;margin-top:-10px}}
.gxt-m{position:fixed;right:18px;bottom:14px;width:112px;z-index:2147483555;pointer-events:none}
.gxt-m svg{display:block;width:100%;height:auto;pointer-events:auto;cursor:grab;overflow:visible;user-select:none;-webkit-user-select:none}.gxt-chip{cursor:grab;user-select:none;-webkit-user-select:none}
.gxt-m [class^="k-"],.gxt-m [class*=" k-"]{transform-box:view-box}
.gxt-m .k-blink,.gxt-m .k-tw,.gxt-m .k-flap{transform-box:fill-box;transform-origin:center}
.gxt-m.jump svg{animation:gxkJump .5s ease-out 2}
.gxt-ho{position:absolute;right:56px;bottom:calc(100% - 6px);background:#fff;color:#1D1D1F;border:2px solid currentColor;border-radius:14px;padding:7px 12px;font:800 13.5px/1.2 Inter,-apple-system,sans-serif;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.15)}
.gxt-sx{position:absolute;top:-4px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(29,29,31,.75);color:#fff;font-size:11px;cursor:pointer;pointer-events:auto;opacity:0;transition:opacity .2s}.gxt-m:hover .gxt-sx,.gxt-sx:focus{opacity:1}
.gxt-note{position:absolute;font:700 18px/1 serif;opacity:0;animation:gxsNote 2.4s ease-out infinite}.gxt-note.n1{left:4px;top:18px;color:#C8102E}.gxt-note.n2{right:6px;top:8px;color:#0B7A3B;animation-delay:1.2s}
.k-bob{animation:gxkBob .9s ease-in-out infinite}
.k-armL{animation:gxkAL .45s ease-in-out infinite alternate}.k-armR{animation:gxkAR .45s ease-in-out infinite alternate}
.k-legL{animation:gxkLeg .9s ease-in-out infinite}.k-legR{animation:gxkLeg .9s ease-in-out infinite reverse}
.k-head{animation:gxkHead .9s ease-in-out infinite}
.k-hop{animation:gxkHop .8s cubic-bezier(.3,.6,.4,1) infinite}
.k-nod{animation:gxkNod .8s ease-in-out infinite}
.k-rock{animation:gxkRock 2.6s ease-in-out infinite}
.k-sway{animation:gxkSway 3.2s ease-in-out infinite}
.k-swing{animation:gxkSwing 1.6s ease-in-out infinite}
.k-flick{animation:gxkFl 1.1s ease-in-out infinite}
.k-glow{animation:gxkGlow 2.2s ease-in-out infinite}
.k-blink{animation:gxkBlink 4s infinite}
.k-jaw{animation:gxkJaw .45s ease-in-out infinite alternate}
.k-look{animation:gxkLook 3s ease-in-out infinite}
.k-earL{animation:gxkEarL .6s ease-in-out infinite alternate}.k-earR{animation:gxkEarR .6s ease-in-out infinite alternate}
.k-fl{animation:gxkFlag .8s ease-in-out infinite alternate}
.k-float{animation:gxkFloat 3s ease-in-out infinite}
.k-breath{animation:gxkBr 3s ease-in-out infinite}
.k-tw{animation:gxkTw 1.6s ease-in-out infinite}
.k-pop{animation:gxkPop 1.8s ease-out infinite}
.k-flap{animation:gxkFlap .28s ease-in-out infinite alternate}
@keyframes gxkBob{0%,100%{transform:translateY(0) rotate(-5deg)}25%{transform:translateY(-6px) rotate(0)}50%{transform:translateY(0) rotate(5deg)}75%{transform:translateY(-6px) rotate(0)}}
@keyframes gxkAL{from{transform:rotate(-10deg)}to{transform:rotate(28deg)}}@keyframes gxkAR{from{transform:rotate(10deg)}to{transform:rotate(-28deg)}}
@keyframes gxkLeg{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg)}75%{transform:rotate(10deg)}}
@keyframes gxkHead{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-6deg)}}
@keyframes gxkHop{0%{transform:translateY(0) scale(1.06,.93)}18%{transform:translateY(-4px) scale(.97,1.04)}50%{transform:translateY(-18px) scale(1,1)}82%{transform:translateY(0) scale(1,1)}100%{transform:translateY(0) scale(1.06,.93)}}
@keyframes gxkNod{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}}
@keyframes gxkRock{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes gxkSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes gxkSwing{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes gxkFl{0%,100%{transform:scale(1,1) skewX(0)}25%{transform:scale(.9,1.1) skewX(4deg)}50%{transform:scale(1.06,.94) skewX(-3deg)}75%{transform:scale(.94,1.07) skewX(2deg)}}
@keyframes gxkGlow{0%,100%{opacity:.35}50%{opacity:.8}}
@keyframes gxkBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes gxkJaw{from{transform:translateY(0)}to{transform:translateY(7px)}}
@keyframes gxkLook{0%,100%{transform:translateX(-2.5px)}50%{transform:translateX(2.5px)}}
@keyframes gxkEarL{from{transform:rotate(-10deg)}to{transform:rotate(6deg)}}@keyframes gxkEarR{from{transform:rotate(10deg)}to{transform:rotate(-6deg)}}
@keyframes gxkFlag{from{transform:translateY(-3px)}to{transform:translateY(3px)}}
@keyframes gxkFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-9px) rotate(3deg)}}
@keyframes gxkBr{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes gxkTw{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1.15);opacity:1}}
@keyframes gxkPop{0%{transform:translate(0,0) rotate(0);opacity:0}12%{opacity:1}100%{transform:translate(var(--tx),var(--ty)) rotate(var(--r));opacity:0}}
@keyframes gxkFlap{from{transform:scaleY(1)}to{transform:scaleY(.25)}}
@keyframes gxkJump{0%,100%{transform:translateY(0)}40%{transform:translateY(-26px) rotate(-6deg)}}
@keyframes gxsNote{0%{opacity:0;transform:translateY(10px)}20%{opacity:1}100%{opacity:0;transform:translate(-8px,-34px) rotate(-12deg)}}
@media (max-width:640px){.gxt-m{width:84px;bottom:70px}.gxt-chip{font-size:12.5px}}
@media (prefers-reduced-motion:reduce){.gxt-m *,.gxt-chip{animation:none!important}}
html.gxt-quiet .gxt-strip,html.gxt-quiet .gxt-fx,html.gxt-quiet .gxt-chip,html.gxt-quiet .gxt-m{display:none!important}
@media print{.gxt-strip,.gxt-fx,.gxt-chip,.gxt-m{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- mascots (original inline SVG, viewBox 0 0 120 150) ---------- */
  const O = (x, y) => `style="transform-origin:${x}px ${y}px"`;
  const SH = (rx = 30) => `<ellipse cx="60" cy="146" rx="${rx}" ry="4" fill="rgba(0,0,0,.15)"/>`;
  const EYES = (a, b, yy, r = 2.4) => `<g class="k-blink"><circle cx="${a}" cy="${yy}" r="${r}" fill="#1D1D1F"/><circle cx="${b}" cy="${yy}" r="${r}" fill="#1D1D1F"/></g>`;
  const CHEEK = (a, b, yy) => `<circle cx="${a}" cy="${yy}" r="3" fill="#F472B6" opacity=".45"/><circle cx="${b}" cy="${yy}" r="3" fill="#F472B6" opacity=".45"/>`;
  const FLAME = (x, yb, s = 1) => `<g class="k-flick" style="transform-origin:${x}px ${yb}px;animation-delay:-${(x % 7) / 10}s"><path d="M${x} ${yb - 16 * s}c${5 * s} ${6 * s} ${5 * s} ${12 * s} 0 ${16 * s}c${-5 * s} ${-4 * s} ${-5 * s} ${-10 * s} 0 ${-16 * s}z" fill="#FFB020"/><path d="M${x} ${yb - 9 * s}c${2.4 * s} ${3 * s} ${2.4 * s} ${6 * s} 0 ${9 * s}c${-2.4 * s} ${-3 * s} ${-2.4 * s} ${-6 * s} 0 ${-9 * s}z" fill="#FFF3B0"/></g>`;
  const M = {
    santa: `${SH(34)}
      <g class="k-legL" ${O(50, 104)}><rect x="44" y="104" width="13" height="28" rx="5" fill="#B5121B"/><path d="M40 130h20v8H36c0-5 2-8 4-8z" fill="#1D1D1F"/></g>
      <g class="k-legR" ${O(70, 104)}><rect x="63" y="104" width="13" height="28" rx="5" fill="#B5121B"/><path d="M60 130h20c2 0 4 3 4 8H60z" fill="#1D1D1F"/></g>
      <g class="k-bob" ${O(60, 110)}>
        <g class="k-armL" ${O(38, 66)}><path d="M38 70c-10-4-18-14-20-26" stroke="#C8102E" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="18" cy="42" r="6.5" fill="#F4F4F5"/><circle cx="17" cy="36" r="6" fill="#1D1D1F"/></g>
        <g class="k-armR" ${O(82, 66)}><path d="M82 70c10-4 18-14 20-26" stroke="#C8102E" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="102" cy="42" r="6.5" fill="#F4F4F5"/><circle cx="103" cy="36" r="6" fill="#1D1D1F"/></g>
        <path d="M34 72c0-14 12-22 26-22s26 8 26 22v26c0 6-5 10-11 10H45c-6 0-11-4-11-10z" fill="#C8102E"/><path d="M60 52v56" stroke="#F4F4F5" stroke-width="6"/>
        <rect x="34" y="86" width="52" height="9" fill="#1D1D1F"/><rect x="53" y="84" width="14" height="13" rx="2" fill="none" stroke="#F5C518" stroke-width="3"/>
        <g class="k-head" ${O(60, 48)}>
          <path d="M60 50c-14 0-20-8-20-16 0-4 2-6 4-6h32c2 0 4 2 4 6 0 8-6 16-20 16z" fill="#F4F4F5"/><circle cx="60" cy="24" r="14" fill="#F8C9A4"/>
          <path d="M44 30c4 14 28 14 32 0-3 12-8 20-16 20s-13-8-16-20z" fill="#FFFFFF"/><path d="M51 31c3-3 6-3 9 0 3-3 6-3 9 0" stroke="#E9E9EC" stroke-width="4" stroke-linecap="round" fill="none"/>
          ${EYES(54, 66, 21, 1.8)}<circle cx="60" cy="26" r="3" fill="#E8907A"/>${CHEEK(49, 71, 26)}
          <path d="M45 14c2-12 12-16 22-12 6 2 12 8 14 16l-8-2c-2-4-4-6-6-6z" fill="#C8102E"/><rect x="43" y="10" width="34" height="8" rx="4" fill="#F4F4F5"/><circle cx="82" cy="20" r="5" fill="#F4F4F5"/>
        </g>
      </g>`,
    ketupat: `${SH(28)}
      <g class="k-legL" ${O(52, 110)}><rect x="48" y="108" width="8" height="26" rx="4" fill="#1F6B45"/><ellipse cx="49" cy="136" rx="8" ry="4" fill="#7A4A1E"/></g>
      <g class="k-legR" ${O(68, 110)}><rect x="64" y="108" width="8" height="26" rx="4" fill="#1F6B45"/><ellipse cx="71" cy="136" rx="8" ry="4" fill="#7A4A1E"/></g>
      <g class="k-bob" ${O(60, 116)}>
        <g class="k-armL" ${O(36, 76)}><path d="M36 76c-10-4-15-13-16-23" stroke="#2E8B57" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="20" cy="51" r="5" fill="#F2D29B"/></g>
        <g class="k-armR" ${O(84, 76)}><path d="M84 76c10-4 15-13 16-23" stroke="#2E8B57" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="100" cy="51" r="5" fill="#F2D29B"/></g>
        <path d="M60 32c-4-10-9-15-15-19M60 32c4-10 9-15 15-19" stroke="#2E8B57" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M60 30L96 74 60 116 24 74z" fill="#3DA56A" stroke="#D4AF37" stroke-width="3" stroke-linejoin="round"/>
        <path d="M42 52l36 44M78 52L42 96M51 41l36 44M69 41L33 85" stroke="#BFE3A6" stroke-width="2" opacity=".8"/>
        <ellipse cx="60" cy="76" rx="17" ry="13" fill="#FFF6DA"/>${EYES(54, 66, 73)}<path d="M54 80q6 6 12 0" stroke="#1D1D1F" stroke-width="2" fill="none" stroke-linecap="round"/>${CHEEK(49, 71, 79)}
      </g>`,
    goat: `${SH(34)}
      <g class="k-hop" ${O(60, 140)}>
        <rect x="38" y="104" width="7" height="30" rx="3" fill="#EDE6D6"/><rect x="48" y="104" width="7" height="30" rx="3" fill="#E4DCCB"/><rect x="72" y="104" width="7" height="30" rx="3" fill="#EDE6D6"/><rect x="82" y="104" width="7" height="30" rx="3" fill="#E4DCCB"/>
        <rect x="37" y="132" width="9" height="5" rx="2" fill="#4B3621"/><rect x="47" y="132" width="9" height="5" rx="2" fill="#4B3621"/><rect x="71" y="132" width="9" height="5" rx="2" fill="#4B3621"/><rect x="81" y="132" width="9" height="5" rx="2" fill="#4B3621"/>
        <path d="M92 86c6-4 8-10 6-14" stroke="#E4DCCB" stroke-width="5" stroke-linecap="round" fill="none"/>
        <ellipse cx="64" cy="96" rx="31" ry="18" fill="#FAF7F0" stroke="#D9D2C3" stroke-width="2"/>
        <circle cx="50" cy="80" r="7" fill="#FAF7F0"/><circle cx="62" cy="78" r="7" fill="#FAF7F0"/><circle cx="74" cy="79" r="7" fill="#FAF7F0"/><circle cx="85" cy="83" r="6" fill="#FAF7F0"/>
        <path d="M44 92c2 6 8 8 12 6" stroke="#C8102E" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="56" cy="99" r="3" fill="#F5C518"/>
        <g class="k-nod" ${O(44, 86)}>
          <path d="M38 62c2-12 14-14 16-6" stroke="#B08A5A" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M32 62c-2-12 8-16 12-10" stroke="#9C7748" stroke-width="5" stroke-linecap="round" fill="none"/>
          <ellipse cx="34" cy="74" rx="14" ry="12" fill="#FAF7F0" stroke="#D9D2C3" stroke-width="2"/><ellipse cx="48" cy="70" rx="8" ry="3.5" fill="#EDE6D6" transform="rotate(20 48 70)"/>
          <ellipse cx="23" cy="80" rx="9" ry="7" fill="#F3E6D8"/><circle cx="19" cy="79" r="1.3" fill="#4B3621"/><path d="M24 86l-2 10 6-8z" fill="#E6DCCB"/>
          <g class="k-blink"><circle cx="31" cy="70" r="2.3" fill="#1D1D1F"/></g><circle cx="36" cy="77" r="2.6" fill="#F472B6" opacity=".45"/>
        </g>
      </g>`,
    lion: `${SH(34)}
      <g class="k-legL" ${O(44, 128)}><ellipse cx="42" cy="138" rx="10" ry="6" fill="#F5C518"/></g>
      <g class="k-legR" ${O(76, 128)}><ellipse cx="78" cy="138" rx="10" ry="6" fill="#F5C518"/></g>
      <g class="k-bob" ${O(60, 132)}>
        <path d="M24 108q36-14 72 0l6 28q-42-8-84 0z" fill="#C8102E"/><path d="M22 120q38-10 76 0" stroke="#F5C518" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
        <g class="k-head" ${O(60, 96)}>
          <circle cx="60" cy="68" r="42" fill="#F5C518"/><circle cx="60" cy="68" r="36" fill="none" stroke="#FFF7D6" stroke-width="3" stroke-dasharray="4 5"/>
          <circle cx="60" cy="68" r="32" fill="#E11D2A"/><circle cx="60" cy="30" r="6" fill="#F5C518" stroke="#C8102E" stroke-width="2"/>
          <path d="M38 52q9-10 18 0M64 52q9-10 18 0" stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="48" cy="62" r="9" fill="#fff"/><circle cx="72" cy="62" r="9" fill="#fff"/>
          <g class="k-look"><circle cx="48" cy="63" r="4.5" fill="#1D1D1F"/><circle cx="72" cy="63" r="4.5" fill="#1D1D1F"/></g>
          <ellipse cx="60" cy="76" rx="9" ry="6" fill="#F5C518"/><ellipse cx="60" cy="92" rx="18" ry="8" fill="#5B0A10"/>
          <g class="k-jaw" ${O(60, 86)}><path d="M40 88q20 22 40 0v4q-20 14-40 0z" fill="#F5C518"/><path d="M48 92l3 4 3-4 3 4 3-4 3 4 3-4" stroke="#fff" stroke-width="2" fill="none"/></g>
          <path d="M30 86q-6 10 0 16M90 86q6 10 0 16" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>
        </g>
      </g>`,
    candle: `${SH(32)}
      <path d="M28 128h64l-7 13H35z" fill="#6B8E23"/><path d="M28 128h64" stroke="#9ACD32" stroke-width="2"/>
      <circle cx="36" cy="125" r="4" fill="#EF4444"/><circle cx="46" cy="124" r="4" fill="#FFFFFF"/><circle cx="74" cy="124" r="4" fill="#FACC15"/><circle cx="84" cy="125" r="4" fill="#3B82F6"/>
      <circle class="k-glow" cx="60" cy="72" r="26" fill="#FFD76A" opacity=".4"/>
      <g class="k-sway" ${O(60, 128)}>
        <rect x="50" y="86" width="20" height="42" rx="4" fill="#FFF7E0" stroke="#E8D9B0" stroke-width="2"/><path d="M54 86v8q2 3 4 0v-8" fill="#FFF1C9"/>
        <path d="M54 104q2.5 2.5 5 0M61 104q2.5 2.5 5 0" stroke="#7C6A46" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="60" cy="111" r="1.8" fill="#7C6A46"/>
        <circle cx="53" cy="109" r="2.4" fill="#F472B6" opacity=".4"/><circle cx="67" cy="109" r="2.4" fill="#F472B6" opacity=".4"/>
        <path d="M60 86v-5" stroke="#3F3F46" stroke-width="2"/>${FLAME(60, 82, 1.6)}
      </g>`,
    lotus: `${SH(36)}
      <ellipse cx="60" cy="138" rx="44" ry="6" fill="#BFE3F5" opacity=".7"/>
      <g class="k-breath" ${O(60, 128)}>
        ${[-72, -36, 36, 72].map(a => `<ellipse cx="60" cy="106" rx="9" ry="22" fill="#FBCFE8" transform="rotate(${a} 60 128)"/>`).join('')}
        ${[-18, 18, 0].map(a => `<ellipse cx="60" cy="104" rx="10" ry="24" fill="${a ? '#F9A8D4' : '#F472B6'}" transform="rotate(${a} 60 128)"/>`).join('')}
        <circle cx="60" cy="122" r="6" fill="#FCD34D"/>
      </g>
      <g class="k-float" ${O(60, 48)}>
        <circle class="k-glow" cx="60" cy="46" r="24" fill="#FDE68A" opacity=".45"/>
        <rect x="45" y="28" width="30" height="36" rx="11" fill="#FDE68A" stroke="#F59E0B" stroke-width="2"/><ellipse cx="60" cy="46" rx="8" ry="11" fill="#FFF7D6"/>
        <rect x="50" y="24" width="20" height="6" rx="2" fill="#B45309"/><rect x="50" y="62" width="20" height="6" rx="2" fill="#B45309"/><path d="M60 68v8" stroke="#B45309" stroke-width="2"/>
        ${FLAME(60, 52, .9)}
      </g>`,
    bunny: `${SH(30)}
      <g class="k-hop" ${O(60, 140)}>
        <ellipse cx="47" cy="138" rx="10" ry="5" fill="#fff" stroke="#E5E5EA" stroke-width="2"/><ellipse cx="73" cy="138" rx="10" ry="5" fill="#fff" stroke="#E5E5EA" stroke-width="2"/>
        <ellipse cx="60" cy="112" rx="23" ry="26" fill="#fff" stroke="#E5E5EA" stroke-width="2"/><ellipse cx="60" cy="116" rx="14" ry="17" fill="#FDF2F8"/>
        <ellipse cx="60" cy="118" rx="10" ry="13" fill="#A78BFA"/><path d="M50 116l4-4 4 4 4-4 4 4 4-4" stroke="#FDE68A" stroke-width="2.5" fill="none"/><circle cx="60" cy="126" r="2" fill="#FDE68A"/>
        <circle cx="49" cy="112" r="5.5" fill="#fff" stroke="#E5E5EA" stroke-width="1.5"/><circle cx="71" cy="112" r="5.5" fill="#fff" stroke="#E5E5EA" stroke-width="1.5"/>
        <g class="k-head" ${O(60, 86)}>
          <g class="k-earL" ${O(50, 50)}><ellipse cx="49" cy="30" rx="7" ry="22" fill="#fff" stroke="#E5E5EA" stroke-width="2"/><ellipse cx="49" cy="32" rx="3.5" ry="15" fill="#FBCFE8"/></g>
          <g class="k-earR" ${O(70, 50)}><ellipse cx="71" cy="30" rx="7" ry="22" fill="#fff" stroke="#E5E5EA" stroke-width="2"/><ellipse cx="71" cy="32" rx="3.5" ry="15" fill="#FBCFE8"/></g>
          <circle cx="60" cy="66" r="22" fill="#fff" stroke="#E5E5EA" stroke-width="2"/>${EYES(52, 68, 63)}<ellipse cx="60" cy="70" rx="3" ry="2.2" fill="#F472B6"/>
          <path d="M56 75q4 3 4-1q0 4 4 1" stroke="#1D1D1F" stroke-width="1.6" fill="none" stroke-linecap="round"/>${CHEEK(48, 72, 71)}
          <path d="M44 70h-8M44 74l-7 2M76 70h8M76 74l7 2" stroke="#D4D4D8" stroke-width="1.2"/>
        </g>
      </g>`,
    moon: `${SH(26)}
      <path class="k-tw" d="M92 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FCD34D"/>
      <path class="k-tw" style="animation-delay:-.8s" d="M104 70l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#FDE68A"/>
      <g class="k-rock" ${O(64, 138)}>
        <path d="M64 32A52 52 0 0 0 64 136 60 60 0 0 1 64 32z" fill="#FCD34D" stroke="#F59E0B" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M20 76q4 4 8 0" stroke="#7C5A10" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M22 90q4 4 8 1" stroke="#7C5A10" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="20" cy="84" r="3" fill="#F472B6" opacity=".45"/>
        <path d="M44 34c-2-8 2-14 8-16 2 6 0 12-8 16z" fill="#0F766E"/>
      </g>`,
    penjor: `${SH(20)}
      <rect x="62" y="130" width="16" height="10" rx="2" fill="#8B5A2B"/>
      <g class="k-sway" ${O(70, 138)}>
        <path d="M70 136C70 92 66 52 38 22" stroke="#C8A165" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M70 118l-11 5M70 104l11 4M69 90l-11 4M68 76l11 2M64 62l-10 3M59 50l10 0" stroke="#E8D27A" stroke-width="3" stroke-linecap="round"/>
        <path d="M70 120l-6 10M70 106l7 9" stroke="#86A93F" stroke-width="2.5" stroke-linecap="round"/>
        <g class="k-swing" ${O(38, 24)}><path d="M38 24v14" stroke="#C9A227" stroke-width="2"/><path d="M38 38l-10 16h20z" fill="#F1E3A0" stroke="#C9A227" stroke-width="2" stroke-linejoin="round"/><path d="M31 56v8M38 56v10M45 56v8" stroke="#E8D27A" stroke-width="2" stroke-linecap="round"/></g>
      </g>`,
    flag: `${SH(26)}
      <rect x="22" y="136" width="26" height="8" rx="2" fill="#6B7280"/><rect x="32" y="16" width="5" height="122" rx="2" fill="#9CA3AF"/><circle cx="34.5" cy="13" r="5" fill="#F5C518"/>
      <g>${[0, 1, 2, 3, 4, 5, 6].map(i => `<g class="k-fl" style="animation-delay:-${(i * .12).toFixed(2)}s"><rect x="${37 + i * 10}" y="24" width="10.6" height="20" fill="#DC2626"/><rect x="${37 + i * 10}" y="44" width="10.6" height="20" fill="#FFFFFF" stroke="#E5E7EB" stroke-width=".6"/></g>`).join('')}</g>`,
    popper: `${SH(26)}
      ${[['#F472B6', -40, -60, 200], ['#60A5FA', 30, -70, -160], ['#FCD34D', -10, -80, 260], ['#34D399', 45, -40, 180], ['#A78BFA', -48, -30, -220], ['#FB923C', 12, -64, 140], ['#F87171', -28, -76, -120], ['#FDE68A', 36, -82, 300]]
        .map(([c, tx, ty, r], i) => `<rect class="k-pop" x="57" y="66" width="6" height="9" rx="1.5" fill="${c}" style="--tx:${tx}px;--ty:${ty}px;--r:${r}deg;animation-delay:-${(i * .22).toFixed(2)}s;transform-box:fill-box"/>`).join('')}
      <g class="k-hop" ${O(60, 140)}>
        <path d="M53 140h14l20-68H33z" fill="#F5C518" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/>
        <path d="M37 86h46M41 100h38M45 114h30M49 128h22" stroke="#7C3AED" stroke-width="5"/>
        <ellipse cx="60" cy="72" rx="27" ry="6" fill="#7C3AED"/><ellipse cx="60" cy="71" rx="22" ry="3.5" fill="#4C1D95"/>
        <rect x="46" y="88" width="28" height="22" rx="10" fill="#FFF7D6"/>${EYES(54, 66, 96, 2.2)}<path d="M55 102q5 5 10 0" stroke="#1D1D1F" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>`,
    pumpkin: `${SH(32)}
      <g class="k-float" ${O(96, 28)}><path class="k-flap" d="M84 28q6-8 12 0q6-8 12 0q-6 2-12 6q-6-4-12-6z" fill="#1F1235"/><circle cx="96" cy="29" r="3.5" fill="#1F1235"/></g>
      <g class="k-hop" ${O(60, 140)}>
        <rect x="56" y="58" width="8" height="14" rx="3" fill="#4D7C0F" transform="rotate(8 60 66)"/><path d="M63 62q10-8 14 0" stroke="#65A30D" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="42" cy="106" rx="22" ry="34" fill="#EA580C"/><ellipse cx="78" cy="106" rx="22" ry="34" fill="#EA580C"/><ellipse cx="60" cy="106" rx="24" ry="36" fill="#F97316" stroke="#C2410C" stroke-width="2"/>
        <g class="k-glow"><path d="M40 94l8-12 8 12z" fill="#FDE047"/><path d="M64 94l8-12 8 12z" fill="#FDE047"/>
        <path d="M36 112q24 20 48 0l-6 4-4-6-6 7-6-7-6 7-6-7-4 6z" fill="#FDE047"/></g>
      </g>`,
    cake: `${SH(38)}
      <g class="k-float" ${O(102, 30)}><path d="M101 46q-4 14 2 26t-2 30" stroke="#94A3B8" stroke-width="1.4" fill="none"/><ellipse cx="102" cy="30" rx="12" ry="15" fill="#60A5FA"/><path d="M99 45l3 4 3-4z" fill="#3B82F6"/><ellipse cx="97" cy="24" rx="3" ry="5" fill="#fff" opacity=".5"/></g>
      <g class="k-bob" ${O(56, 138)}>
        <ellipse cx="56" cy="138" rx="40" ry="5" fill="#E5E7EB"/>
        <rect x="22" y="104" width="68" height="32" rx="7" fill="#F9A8D4"/><rect x="22" y="102" width="68" height="9" rx="4.5" fill="#FFFFFF"/><circle cx="30" cy="111" r="3.5" fill="#FFFFFF"/><circle cx="42" cy="111" r="2.6" fill="#FFFFFF"/><circle cx="56" cy="111" r="3.8" fill="#FFFFFF"/><circle cx="70" cy="111" r="2.8" fill="#FFFFFF"/><circle cx="82" cy="111" r="3.4" fill="#FFFFFF"/><rect x="32" y="80" width="48" height="25" rx="7" fill="#FDE68A"/><rect x="32" y="78" width="48" height="8" rx="4" fill="#FFFFFF"/><circle cx="39" cy="86" r="2.8" fill="#FFFFFF"/><circle cx="50" cy="86" r="2.2" fill="#FFFFFF"/><circle cx="62" cy="86" r="3" fill="#FFFFFF"/><circle cx="73" cy="86" r="2.4" fill="#FFFFFF"/>
        <circle cx="40" cy="96" r="1.6" fill="#EF4444"/><circle cx="52" cy="99" r="1.6" fill="#3B82F6"/><circle cx="66" cy="95" r="1.6" fill="#10B981"/><circle cx="74" cy="99" r="1.6" fill="#A855F7"/>
        ${EYES(48, 64, 120)}<path d="M50 126q6 6 12 0" stroke="#1D1D1F" stroke-width="2" fill="none" stroke-linecap="round"/>${CHEEK(42, 70, 125)}
        ${[44, 56, 68].map(x => `<rect x="${x - 2.5}" y="64" width="5" height="16" rx="1.5" fill="#fff" stroke="#93C5FD" stroke-width="1.2"/><path d="M${x} 64v-4" stroke="#3F3F46" stroke-width="1.4"/>${FLAME(x, 61, .75)}`).join('')}
      </g>`
  };
  M.mom = `${SH(32)}
      <g class="k-legL" ${O(53, 124)}><path d="M53 124v12" stroke="#BE123C" stroke-width="5" stroke-linecap="round"/><ellipse cx="51" cy="138" rx="6" ry="3.5" fill="#881337"/></g>
      <g class="k-legR" ${O(67, 124)}><path d="M67 124v12" stroke="#BE123C" stroke-width="5" stroke-linecap="round"/><ellipse cx="69" cy="138" rx="6" ry="3.5" fill="#881337"/></g>
      <g class="k-bob" ${O(60, 132)}>
        <g class="k-armL" ${O(24, 82)}><path d="M24 82c-8-4-12-12-12-20" stroke="#E11D48" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="12" cy="60" r="4.5" fill="#FDA4AF"/></g>
        <g ${O(96, 82)}><path d="M96 82c7-3 10-10 10-18" stroke="#E11D48" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M104 64l-6-20M106 64l2-22M108 64l8-18" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>
          <g class="k-tw"><circle cx="97" cy="42" r="6" fill="#F9A8D4"/><circle cx="97" cy="42" r="2.4" fill="#FDE68A"/></g>
          <g class="k-tw" style="animation-delay:-.5s"><circle cx="108" cy="38" r="6.5" fill="#FB7185"/><circle cx="108" cy="38" r="2.6" fill="#FDE68A"/></g>
          <g class="k-tw" style="animation-delay:-1s"><circle cx="117" cy="45" r="5.5" fill="#FBCFE8"/><circle cx="117" cy="45" r="2.2" fill="#FDE68A"/></g>
          <path d="M100 60l8 6 8-6-3 8h-10z" fill="#FDE68A" stroke="#CA8A04" stroke-width="1"/><circle cx="106" cy="65" r="4.5" fill="#FDA4AF"/></g>
        <path d="M60 130C30 109 18 92 18 74c0-15 11-26 25-26 8 0 14 4 17 10 3-6 9-10 17-10 14 0 25 11 25 26 0 18-12 35-42 56z" fill="#F43F5E" stroke="#BE123C" stroke-width="2"/>
        <path d="M32 64c2-6 7-9 12-9" stroke="#FFE4E6" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>
        ${EYES(50, 70, 78, 2.6)}<path d="M52 88q8 7 16 0" stroke="#4C0519" stroke-width="2.2" fill="none" stroke-linecap="round"/>${CHEEK(43, 77, 86)}
      </g>`;
  M.mosque = M.moon.replace('<g class="k-rock"', '<g fill="#0F766E"><rect x="76" y="112" width="34" height="26" rx="2"/><path d="M78 112q15-22 30 0z"/><rect x="104" y="96" width="5" height="42"/><path d="M106.5 88l3 8h-6z"/></g><path d="M89 138v-10q4-5 8 0v10" fill="#FDE68A"/><g class="k-rock"');
  M.shoot = M.moon + '<path class="k-pop" d="M96 18h18" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round" style="--tx:-40px;--ty:30px;--r:0deg;transform-box:fill-box"/>';
  M.penjor2 = M.penjor.replace('<g class="k-swing"', '<circle cx="66" cy="92" r="11" fill="#FDE68A" stroke="#CA8A04" stroke-width="2"/><path d="M66 81v22M55 92h22M58 84l16 16M74 84L58 100" stroke="#CA8A04" stroke-width="1.2"/><g class="k-swing"');

  /* ---------- particles (one canvas; snow · spark · star · petal · confetti · firework) ---------- */
  function particles(spec, burst) {
    if (RM || !spec) return null; const [kind, ...cols] = spec;
    const c = document.createElement('canvas'); c.className = 'gxt-fx'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    const x = c.getContext('2d'); let W = 0, H = 0, P = [], raf = 0, t0 = performance.now();
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; x.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const col = () => cols[Math.floor(Math.random() * cols.length)] || '#D4AF37';
    const hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    const N = { snow: Math.min(70, W / 22), spark: Math.min(36, W / 40), star: Math.min(40, W / 36), petal: Math.min(26, W / 55), confetti: Math.min(40, W / 34), firework: 0 }[kind] | 0;
    const mk = (init) => ({ x: Math.random() * W, y: init ? Math.random() * H : (kind === 'spark' ? H + 6 : -10), r: 1 + Math.random() * (kind === 'snow' ? 2.6 : kind === 'petal' ? 4 : 2),
      s: kind === 'snow' ? .25 + Math.random() * .7 : kind === 'spark' ? .1 + Math.random() * .25 : kind === 'petal' ? .3 + Math.random() * .5 : .5 + Math.random() * 1.1,
      w: Math.random() * 6.28, t: Math.random() * 6.28, a: Math.random() * 6.28, c: col() });
    if (burst) for (let i = 0; i < 90; i++) P.push({ ...mk(false), y: -10 - Math.random() * H * .4, s: 2 + Math.random() * 2.5 });
    else for (let i = 0; i < N; i++) P.push(mk(true));
    const pieces = []; let nextFw = 0;
    const step = (now) => { x.clearRect(0, 0, W, H);
      if (document.documentElement.classList.contains('gxt-quiet')) { raf = requestAnimationFrame(step); return; }
      if (kind === 'firework' && !burst) {
        if (now > nextFw) { nextFw = now + 900 + Math.random() * 900; const bx = W * (.1 + Math.random() * .8), by = H * (.08 + Math.random() * .3), cc = ['#FDE68A', '#F472B6', '#60A5FA', '#A78BFA', '#34D399'][Math.floor(Math.random() * 5)];
          for (let i = 0; i < 34; i++) { const an = i / 34 * 6.283, sp = 1.2 + Math.random() * 1.6; pieces.push({ x: bx, y: by, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 1, c: cc }); } }
        for (let i = pieces.length - 1; i >= 0; i--) { const p = pieces[i]; p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .985; p.l -= .012; if (p.l <= 0) { pieces.splice(i, 1); continue; }
          x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 6.283); x.fillStyle = hex(p.c, p.l * .75); x.fill(); }
      }
      for (const p of P) { p.w += .01; p.t += .03; p.a += .02;
        if (kind === 'snow') { p.y += p.s; p.x += Math.sin(p.w) * .35; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
          x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fillStyle = 'rgba(160,190,220,' + (.35 + p.r / 8) + ')'; x.fill(); }
        else if (kind === 'spark') { p.y -= p.s; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } const a = .25 + .35 * (1 + Math.sin(p.t)) / 2;
          x.save(); x.translate(p.x, p.y); x.fillStyle = hex(p.c, a); x.beginPath(); for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.lineTo(0, p.r * 3); x.lineTo(p.r * .7, p.r * .7); } x.closePath(); x.fill(); x.restore(); }
        else if (kind === 'star') { const a = .12 + .4 * (1 + Math.sin(p.t * .6)) / 2; x.beginPath(); x.arc(p.x, p.y * .7, p.r * .8, 0, 6.283); x.fillStyle = hex(p.c, a); x.fill(); }
        else { p.y += p.s; p.x += Math.sin(p.w) * (kind === 'petal' ? .6 : .4); if (p.y > H + 10) { if (burst) continue; p.y = -10; p.x = Math.random() * W; }
          x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = hex(p.c, kind === 'petal' ? .7 : .8); x.strokeStyle = 'rgba(0,0,0,.08)';
          if (kind === 'petal') { x.beginPath(); x.ellipse(0, 0, p.r * 1.6, p.r * .8, 0, 0, 6.283); x.fill(); x.stroke(); }
          else { x.scale(1, Math.cos(p.t)); x.fillRect(-3, -4.5, 6, 9); x.strokeRect(-3, -4.5, 6, 9); } x.restore(); } }
      if (burst && now - t0 > 3200) { c.remove(); return; }
      raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && c.isConnected) raf = requestAnimationFrame(step); };
    document.addEventListener('visibilitychange', vis);
    return { el: c, stop: () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); c.remove(); } };
  }

  /* ---------- drag (mascot & greeting can be moved anywhere; position kept in this browser) ---------- */
  const POS = 'gx-theme-pos', getPos = () => { try { return JSON.parse(localStorage.getItem(POS) || '{}') || {}; } catch (e) { return {}; } };
  const putAt = (el, p) => { if (!el || !p) return; const w = el.offsetWidth || 110, h = el.offsetHeight || 40, x = Math.max(4, Math.min(innerWidth - w - 4, p.x * innerWidth)), yy = Math.max(4, Math.min(innerHeight - h - 4, p.y * innerHeight));
    el.style.left = x + 'px'; el.style.top = yy + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; if (el.classList.contains('gxt-chip')) el.style.transform = 'none'; el.dataset.moved = '1'; };
  function draggable(el, handle, key) {
    const p0 = getPos()[key]; if (p0) requestAnimationFrame(() => putAt(el, p0));
    handle.style.touchAction = 'none'; handle.style.cursor = 'grab';
    handle.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button')) return; const r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY; let moved = false;
      const mv = ev => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; handle.style.cursor = 'grabbing';
        putAt(el, { x: (r.left + dx) / innerWidth, y: (r.top + dy) / innerHeight }); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); handle.style.cursor = 'grab';
        if (moved) { const b = el.getBoundingClientRect(), P = getPos(); P[key] = { x: b.left / innerWidth, y: b.top / innerHeight }; try { localStorage.setItem(POS, JSON.stringify(P)); } catch (er) {}
          el._dragged = Date.now(); } };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); });
  }
  addEventListener('resize', () => { const P = getPos(); document.querySelectorAll('[data-gxdrag]').forEach(el => { if (P[el.dataset.gxdrag]) putAt(el, P[el.dataset.gxdrag]); }); });

  /* ---------- building blocks ---------- */
  const ss = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  function mascot(id, svg, say, label, notes) {
    if (ss.get('gx-mascot-off-' + id)) return null;
    const w = document.createElement('div'); w.className = 'gxt-m'; w.setAttribute('role', 'img'); w.setAttribute('aria-label', label);
    w.innerHTML = `<div class="gxt-ho" hidden>${esc(say)}</div>${notes ? '<span class="gxt-note n1">♪</span><span class="gxt-note n2">♫</span>' : ''}<svg viewBox="0 0 120 150" aria-hidden="true">${svg}</svg><button type="button" class="gxt-sx" title="Hide" aria-label="Hide">✕</button>`;
    const ho = w.querySelector('.gxt-ho');
    const dk = id === 'bday' ? 'm-bday' : 'm-holiday'; w.dataset.gxdrag = dk; draggable(w, w.querySelector('svg'), dk);
    w.querySelector('svg').addEventListener('click', () => { if (w._dragged && Date.now() - w._dragged < 400) return; ho.hidden = false; w.classList.add('jump'); clearTimeout(w._t); w._t = setTimeout(() => { ho.hidden = true; w.classList.remove('jump'); }, 2200); });
    w.querySelector('.gxt-sx').onclick = () => { w.remove(); ss.set('gx-mascot-off-' + id, '1'); layout(); };
    document.body.appendChild(w); return w;
  }
  function chipEl(cls, txt, bg, fg, onX) {
    const e = document.createElement('div'); e.className = 'gxt-chip ' + cls; e.setAttribute('role', 'status'); e.style.background = bg; e.style.color = fg;
    e.innerHTML = `<span>${txt}</span><button type="button" title="Close" aria-label="Close">✕</button>`;
    e.querySelector('button').onclick = () => { e.remove(); onX && onX(); layout(); };
    document.body.appendChild(e); const dk = cls === 'bd' ? 'c-bday' : 'c-holiday'; e.dataset.gxdrag = dk; e.title = 'Drag to move'; draggable(e, e, dk); return e;
  }

  /* ---------- holiday theme ---------- */
  let cur = '', H = { nodes: [], fx: null }, B = { chip: null, m: null };
  const clear = () => { if (H.fx) H.fx.stop(); H.nodes.forEach(n => n && n.remove()); H = { nodes: [], fx: null }; document.documentElement.removeAttribute('data-gxtheme'); };
  function layout() {   // birthday chip sits above the holiday chip; birthday cake sits left of the holiday mascot
    const hc = H.nodes.find(n => n && n.isConnected && n.classList.contains('gxt-chip')), hm = H.nodes.find(n => n && n.isConnected && n.classList.contains('gxt-m'));
    if (B.chip && !B.chip.dataset.moved) B.chip.style.top = hc && !hc.dataset.moved ? (64 + hc.offsetHeight + 8) + 'px' : '';   // greetings stack at the top centre
    if (B.m && !B.m.dataset.moved) B.m.style.right = hm && !hm.dataset.moved ? (hm.offsetWidth + 30) + 'px' : '';
  }
  function apply() {
    const t = pick(); if (t === cur && H.nodes.length) return; clear(); cur = t; if (!t || !document.body) { layout(); return; }
    const d = TH[t]; document.documentElement.setAttribute('data-gxtheme', t);
    const s = document.createElement('div'); s.className = 'gxt-strip'; s.setAttribute('aria-hidden', 'true'); s.style.background = d.strip; document.body.appendChild(s); H.nodes.push(s);
    H.fx = particles(d.fx);
    if (ss.get('gx-theme-chip') !== t + today) H.nodes.push(chipEl('h', esc(d.g), d.chip, d.fg, () => ss.set('gx-theme-chip', t + today)));
    H.nodes.push(mascot(t, M[d.m], d.say, d.n.replace(/^\S+\s/, '') + ' mascot', t === 'xmas'));
    layout();
  }

  /* ---------- birthdays ---------- */
  const first = n => String(n || '').trim().split(/\s+/)[0];
  const label = p => p.nickname || first(p.full_name);
  function birthdays(L) {
    if (!L.length) return; let hid = ''; try { hid = localStorage.getItem('gx-bday-hide') || ''; } catch (e) {}
    const names = L.map(p => esc(label(p))), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1] : names[0];
    if (hid !== today) B.chip = chipEl('bd', `Happy Birthday, <b>${list}</b>! 🎂`, BD.chip, BD.fg, () => { B.chip = null; try { localStorage.setItem('gx-bday-hide', today); } catch (e) {} });
    B.m = mascot('bday', M.cake, BD.say, 'Birthday cake');
    if (!ss.get('gx-bday-cf')) { ss.set('gx-bday-cf', '1'); setTimeout(() => particles(['confetti', '#F5C518', '#FF6B6B', '#4DABF7', '#51CF66', '#CC5DE8', '#FF922B'], true), 250); }
    layout();
  }
  function start() {
    apply();
    const demo = Q.get('bday-preview');   // preview only: ?bday-preview=Name
    if (demo) { birthdays(demo.split(',').slice(0, 4).map(n => ({ full_name: n.trim().slice(0, 40) }))); return; }
    if (location.protocol.startsWith('http')) fetch('/api/employees?bday=1', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && Array.isArray(j.items)) birthdays(j.items); }).catch(() => {});
  }
  /* Present / fullscreen: theme fully hidden (slides stay clean) */
  const quiet = () => { const pr = document.getElementById('pres');
    return !!(document.fullscreenElement || document.webkitFullscreenElement || (pr && !pr.classList.contains('hidden')) || document.querySelector('.presenting, body > .present')); };
  const syncQuiet = () => document.documentElement.classList.toggle('gxt-quiet', quiet());
  document.addEventListener('fullscreenchange', syncQuiet); document.addEventListener('webkitfullscreenchange', syncQuiet);
  setInterval(syncQuiet, 700);
  window.GXTHEME = { get: () => ls(), set: v => { if (okKey(v)) { ls(v); apply(); } }, active: () => cur,
    list: () => Object.keys(TH).map(k => [k, TH[k].n]),
    info: k => k === 'bday' ? { n: '🎂 Birthday', g: 'Happy Birthday, <name>! 🎂', ...BD, svg: M.cake } : TH[k] ? { ...TH[k], svg: M[TH[k].m] } : null };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
