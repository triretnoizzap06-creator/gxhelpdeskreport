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
    newyear:   { n: '🎆 New Year',         g: md === '12-31' ? `Countdown to ${NY}! 🎆` : `Happy New Year ${NY}! 🎆`,           say: 'Cheers! 🥂',     m: 'popper',  fx: null,
                 strip: 'linear-gradient(90deg,#1E1B4B,#4338CA 40%,#D4AF37 60%,#1E1B4B)', chip: 'linear-gradient(135deg,#141418,#2A2A31)', fg: '#F6DC8C' },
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
    /* 🌺 hari suci Bali lainnya (siklus Pawukon 210 hari + sekitar Nyepi) — tema tampil di hari H */
    penampahan: { n: '🎋 Penampahan Galungan', g: 'Rahajeng Penampahan Galungan 🎋', say: 'Besok Galungan! 🎋', m: 'penjor', fx: ['petal', '#FFFFFF', '#FDE68A', '#FBBF24'],
                 strip: 'linear-gradient(90deg,#854D0E,#CA8A04 50%,#15803D)', chip: 'linear-gradient(135deg,#854D0E,#CA8A04)', fg: '#FFFFFF' },
    umanis:    { n: '🎋 Umanis Galungan',  g: 'Rahajeng Umanis Galungan 🎋',         say: 'Rahajeng Galungan! 🎋', m: 'penjor', fx: ['petal', '#FFFFFF', '#FDE68A', '#FBBF24'],
                 strip: 'linear-gradient(90deg,#854D0E,#CA8A04 50%,#15803D)', chip: 'linear-gradient(135deg,#854D0E,#CA8A04)', fg: '#FFFFFF' },
    saraswati: { n: '📚 Saraswati',        g: 'Rahajeng Saraswati 📚🪷',              say: 'Om Saraswati ya namah 🪷', m: 'lotus', fx: ['petal', '#FFFFFF', '#FDE68A', '#FBCFE8'],
                 strip: 'linear-gradient(90deg,#F5F5F4,#FDE68A 50%,#F5F5F4)', chip: 'linear-gradient(135deg,#78716C,#A8A29E)', fg: '#FFFFFF' },
    pinaruh:   { n: '💧 Banyu Pinaruh',    g: 'Rahajeng Banyu Pinaruh 💧',            say: 'Rahajeng Banyu Pinaruh 💧', m: 'lotus', fx: ['petal', '#BAE6FD', '#FFFFFF', '#7DD3FC'],
                 strip: 'linear-gradient(90deg,#0369A1,#38BDF8 50%,#0369A1)', chip: 'linear-gradient(135deg,#0369A1,#0EA5E9)', fg: '#FFFFFF' },
    pagerwesi: { n: '🌼 Pagerwesi',        g: 'Rahajeng Pagerwesi 🌼',                say: 'Rahajeng Pagerwesi! 🌼', m: 'penjor2', fx: ['petal', '#FDE68A', '#FACC15', '#FFFFFF'],
                 strip: 'linear-gradient(90deg,#A16207,#EAB308 50%,#A16207)', chip: 'linear-gradient(135deg,#A16207,#EAB308)', fg: '#1C1917' },
    tumpek:    { n: '🌿 Tumpek',           g: 'Rahajeng Tumpek 🌿',                   say: 'Rahajeng Tumpek! 🌿', m: 'penjor2', fx: ['petal', '#BBF7D0', '#FDE68A', '#FFFFFF'],
                 strip: 'linear-gradient(90deg,#166534,#CA8A04 50%,#166534)', chip: 'linear-gradient(135deg,#166534,#15803D)', fg: '#FFFFFF' },
    pengerupukan: { n: '🔥 Pengerupukan',  g: 'Rahajeng Pengerupukan 🔥 · besok Nyepi', say: 'Ogoh-ogoh malam ini! 🔥', m: 'candle', fx: ['spark', '#FB923C'],
                 strip: 'linear-gradient(90deg,#7C2D12,#EA580C 50%,#7C2D12)', chip: 'linear-gradient(135deg,#7C2D12,#C2410C)', fg: '#FFF7ED' },
    ngembak:   { n: '🙏 Ngembak Geni',     g: 'Rahajeng Ngembak Geni 🙏',             say: 'Selamat Tahun Baru Saka 🙏', m: 'candle', fx: ['star', '#FDE68A'],
                 strip: 'linear-gradient(90deg,#0F172A,#CA8A04 50%,#0F172A)', chip: 'linear-gradient(135deg,#1E293B,#334155)', fg: '#FDE68A' },
    merdeka:   { n: '🇮🇩 Independence Day', g: 'Happy Independence Day! 🇮🇩', say: 'Merdeka! 🇮🇩', m: 'flag',  fx: ['confetti', '#DC2626', '#FFFFFF', '#F87171'],
                 strip: 'linear-gradient(180deg,#DC2626 0 50%,#FFFFFF 50%)', chip: 'linear-gradient(135deg,#B91C1C,#DC2626)', fg: '#FFFFFF' },
    ibu:       { n: '💐 Mother’s Day',     g: 'Happy Mother’s Day! 💐',               say: 'Love you, Mom! 💗', m: 'mom',  fx: ['petal', '#FBCFE8', '#F9A8D4', '#FDA4AF'],
                 strip: 'linear-gradient(90deg,#BE123C,#F472B6 50%,#BE123C)', chip: 'linear-gradient(135deg,#BE123C,#E11D74)', fg: '#FFFFFF' },
    halloween: { n: '🎃 Halloween',        g: 'Happy Halloween! 🎃',                  say: 'Boo! 👻',         m: 'pumpkin', fx: ['spark', '#FB923C'],
                 strip: 'repeating-linear-gradient(90deg,#1F1235 0 24px,#EA580C 24px 30px)', chip: 'linear-gradient(135deg,#1F1235,#5B21B6)', fg: '#FFEDD5' }
  };
  const BD = { strip: '', chip: 'linear-gradient(135deg,#FDE68A,#FBCFE8 55%,#BFDBFE)', fg: '#3F2A00', m: 'cake', say: 'Happy Birthday! 🎉' };

  /* ---------- dates ---------- */
  const FIXED = { '01-01': 'newyear', '01-02': 'newyear', '01-03': 'newyear', '08-17': 'merdeka', '10-31': 'halloween', '12-22': 'ibu', '12-25': 'xmas' };   // 22 Des = Hari Ibu (menggantikan tema Natal khusus hari itu)
  const DATED = {   // SKB 3 Menteri 2027
    '2027-01-05': 'isra', '2027-02-06': 'imlek', '2027-03-08': 'nyepi', '2027-03-10': 'lebaran', '2027-03-11': 'lebaran', '2027-03-28': 'easter',
    '2027-05-17': 'adha', '2027-05-20': 'waisak', '2027-06-06': 'hijri', '2027-08-15': 'maulid', '2027-12-26': 'isra'
  };
  const LEBARAN = { 2027: '2027-03-10', 2028: '2028-02-27' /* 2028 = perkiraan, cek SKB saat terbit */ };
  const pawukon = () => { const d = Math.round((Date.parse(today) - Date.parse('2026-06-17')) / 864e5), m = ((d % 210) + 210) % 210;   // Galungan 17 Jun 2026
    const TP = { 0: 'galungan', 10: 'kuningan', 209: 'penampahan', 1: 'umanis', 136: 'saraswati', 137: 'pinaruh', 140: 'pagerwesi', 185: 'tumpek', 45: 'tumpek', 80: 'tumpek', 115: 'tumpek', 150: 'tumpek' };   // Tumpek Wariga −25 = 185, Krulut, Kandang, Wayang, Landep
    if (TP[m]) TUMPEK = { 185: 'Wariga', 45: 'Krulut', 80: 'Kandang', 115: 'Wayang', 150: 'Landep' }[m] || '';
    return TP[m] || ''; };
  let TUMPEK = '';
  const nyepiAdj = () => { const k = Object.keys(DATED).find(d => DATED[d] === 'nyepi'); if (!k) return ''; const n = Math.round((Date.parse(today) - Date.parse(k)) / 864e5); return n === -1 ? 'pengerupukan' : n === 1 ? 'ngembak' : ''; };
  const auto = () => {
    const day = DATED[today] || pawukon() || nyepiAdj() || FIXED[md]; if (day) return day;            // the holiday itself always wins
    if (md >= '12-16' && md <= '12-29') return 'xmas';
    if (md >= '12-30') return 'newyear';   // 30–31 Des: countdown di pojok kanan · 1 Jan: Happy New Year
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
.gxt-spr{position:fixed;left:18px;bottom:10px;width:90px;height:200px;z-index:2147483555;cursor:grab;user-select:none}.gxt-spr canvas{position:absolute;left:-45px;bottom:52px;width:180px;height:220px;pointer-events:none}.gxt-spr svg{position:absolute;left:5px;bottom:0;width:80px;height:80px}.gxt-spr .sb{transform-origin:40px 72px;animation:gxtSprB .5s ease-in-out infinite alternate}.gxt-spr:not(.on) .sb{animation-duration:1.6s}@keyframes gxtSprB{from{transform:scaleY(1)}to{transform:scaleY(.94) scaleX(1.03)}}
html.gxt-quiet .gxt-spr{display:none!important}@media (max-width:640px){.gxt-spr{display:none}}@media (prefers-reduced-motion:reduce){.gxt-spr .sb{animation:none}}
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
/* 🎆 New Year — balon foil 2027 + disco ball + bintang + percikan kembang api di header (tanpa chip & confetti) */
.gxt-bunt{position:fixed;left:0;right:0;top:0;height:40px;z-index:2147483600;pointer-events:none;overflow:hidden}
.gxt-bunt svg{display:block;width:100%;height:40px;overflow:visible}
.gxt-spk{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;pointer-events:none}
.gxt-spk i{position:absolute;left:50%;top:50%;width:1.6px;height:15px;margin-left:-.8px;transform-origin:50% 0;border-radius:2px;background:linear-gradient(#FFE9A8,#E0A82E 60%,transparent);animation:gxtSpk .7s ease-out infinite;opacity:0}
.gxt-spk b{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#FFF6D8;box-shadow:0 0 8px 3px rgba(255,214,120,.85)}
@keyframes gxtSpk{0%{opacity:0;height:2px}25%{opacity:1}100%{opacity:0;height:18px}}
@media (prefers-reduced-motion:reduce){.gxt-spk i{animation:none}.gxt-spk i{opacity:.8;height:14px}}
.gxt-orn{height:64px}.gxt-orn .fwk{width:56px;height:56px;margin:-28px 0 0 -28px;animation:gxtFw 2.4s ease-in-out infinite}.gxt-orn .fwk i{height:20px;animation-name:gxtSpk3}@keyframes gxtSpk3{0%{opacity:0;height:3px}25%{opacity:1}100%{opacity:0;height:24px}}@keyframes gxtFw{0%,100%{transform:scale(.75)}50%{transform:scale(1.05)}}.gxt-orn svg{height:64px}
.gxt-orn .og{transform-box:view-box;animation:gxtSway2 4s ease-in-out infinite}@keyframes gxtSway2{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.gxt-orn .gl{animation:gxtGl 2.2s ease-in-out infinite}.gxt-orn .ob{animation:gxtBob 3.6s ease-in-out infinite}@keyframes gxtBob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-3px) rotate(1.5deg)}}.gxt-orn .ob{transform-box:fill-box;transform-origin:50% 100%}.gxt-orn .shn{animation:gxtShn 3s ease-in-out infinite;opacity:0}@keyframes gxtShn{0%,60%,100%{opacity:0}75%{opacity:1}}@keyframes gxtGl{0%,100%{opacity:0}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.gxt-orn .og,.gxt-orn .gl{animation:none}}
/* 🎆 New Year countdown (pojok kanan, di bawah header) + reveal tengah malam — silver & gold */
.gxt-cd{position:fixed;top:68px;right:16px;z-index:2147483560;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:18px;background:rgba(255,255,255,.78);backdrop-filter:saturate(180%) blur(22px);-webkit-backdrop-filter:saturate(180%) blur(22px);border:1px solid rgba(201,162,74,.35);box-shadow:0 10px 30px rgba(0,0,0,.10);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif;cursor:grab;user-select:none;-webkit-user-select:none;animation:gxtIn .5s cubic-bezier(.2,1.3,.4,1)}
.gxt-cd .lb{display:flex;flex-direction:column;line-height:1.15}.gxt-cd .lb small{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:#8E9099}.gxt-cd .lb b{font-size:14px;font-weight:800;letter-spacing:-.01em;background:linear-gradient(100deg,#8a6a1e,#d6ac4c 50%,#8a6a1e);-webkit-background-clip:text;background-clip:text;color:transparent}
.gxt-cd .nums{display:flex;align-items:flex-start;gap:4px}.gxt-cd .grp{display:flex;flex-direction:column;align-items:center;gap:2px}.gxt-cd .grp i{font-style:normal;font-size:8px;letter-spacing:.12em;font-weight:700;color:#A1A3AC}
.gxt-cd .pair{display:flex;gap:2px}.gxt-cd .dg{position:relative;width:17px;height:26px;overflow:hidden;border-radius:6px;background:linear-gradient(180deg,#F4F5F7,#E4E6EB)}
.gxt-cd .dg span{position:absolute;inset:0;display:grid;place-items:center;font:800 17px/1 -apple-system,"SF Pro Display",Inter,system-ui;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#B8862A,#E9C25A 55%,#9C7322);-webkit-background-clip:text;background-clip:text;color:transparent}
.gxt-cd .dg span.in{animation:gxtRin .55s cubic-bezier(.2,.9,.25,1) both}.gxt-cd .dg span.out{animation:gxtRout .55s cubic-bezier(.2,.9,.25,1) both}
@keyframes gxtRin{from{transform:translateY(-70%);opacity:0;filter:blur(2px)}to{transform:none;opacity:1;filter:none}}@keyframes gxtRout{to{transform:translateY(70%);opacity:0;filter:blur(2px)}}
.gxt-cd .col{font:800 14px/26px -apple-system,system-ui;color:#C7C9D1}
.gxt-cd>button{border:0;background:rgba(0,0,0,.05);color:#6E6E73;width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:11px;align-self:flex-start}
.gxt-cd.ny{padding:9px 8px 9px 16px}.gxt-cd.ny .lb b{font-size:15px}
.gxt-hny{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .6s}.gxt-hny.show{opacity:1}.gxt-hny.hide{opacity:0;transition:opacity .9s}
.gxt-hny .glow{position:absolute;width:560px;height:280px;border-radius:50%;background:radial-gradient(closest-side,rgba(242,210,122,.42),transparent);filter:blur(10px)}
.gxt-hny .box{position:relative;text-align:center;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif}
.gxt-hny .k{font-size:13px;letter-spacing:.32em;text-transform:uppercase;font-weight:700;color:#8E9099;opacity:0;animation:gxtUp .8s .2s cubic-bezier(.2,.8,.2,1) forwards}
.gxt-hny .yr{display:flex;justify-content:center;gap:2px;margin-top:6px}.gxt-hny .yr span{font:800 112px/1 -apple-system,"SF Pro Display",Inter,system-ui;letter-spacing:-.05em;background:linear-gradient(180deg,#fff7d9 0%,#f0cf73 40%,#b8862a 75%,#f6dc8c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 18px rgba(184,134,42,.35));opacity:0;transform:translateY(30px) scale(.9);animation:gxtPop .9s cubic-bezier(.2,1.2,.3,1) forwards}
.gxt-hny .msg{margin-top:10px;font-size:20px;font-weight:700;letter-spacing:-.02em;color:#1D1D1F;opacity:0;animation:gxtUp .8s 1.2s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes gxtPop{to{opacity:1;transform:none}}@keyframes gxtUp{from{opacity:0;transform:translateY(10px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
@media (max-width:640px){.gxt-cd{top:auto;bottom:16px;right:12px}.gxt-hny .yr span{font-size:72px}}
html.gxt-quiet .gxt-cd,html.gxt-quiet .gxt-hny{display:none!important}
html.gxt-quiet .gxt-bunt{display:none!important}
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
      ${[['#E9C25A', -40, -60, 200], ['#C9CBD3', 30, -70, -160], ['#F6DC8C', -10, -80, 260], ['#A8ABB6', 45, -40, 180], ['#D4AF37', -48, -30, -220], ['#E5E7EB', 12, -64, 140], ['#C99A2E', -28, -76, -120], ['#FFF1C9', 36, -82, 300]]
        .map(([c, tx, ty, r], i) => `<rect class="k-pop" x="57" y="66" width="6" height="9" rx="1.5" fill="${c}" style="--tx:${tx}px;--ty:${ty}px;--r:${r}deg;animation-delay:-${(i * .22).toFixed(2)}s;transform-box:fill-box"/>`).join('')}
      <g class="k-hop" ${O(60, 140)}>
        <defs><linearGradient id="gxpg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C99A2E"/><stop offset=".45" stop-color="#F6DC8C"/><stop offset="1" stop-color="#C99A2E"/></linearGradient><linearGradient id="gxps" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9EA1AC"/><stop offset=".5" stop-color="#F1F2F5"/><stop offset="1" stop-color="#9EA1AC"/></linearGradient></defs>
        <path d="M53 140h14l20-68H33z" fill="url(#gxpg)" stroke="#A8842A" stroke-width="2" stroke-linejoin="round"/>
        <path d="M37 86h46M41 100h38M45 114h30M49 128h22" stroke="url(#gxps)" stroke-width="5"/>
        <ellipse cx="60" cy="72" rx="27" ry="6" fill="url(#gxps)"/><ellipse cx="60" cy="71" rx="22" ry="3.5" fill="#7D808C"/>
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
  /* 🎆 animasi ke-2 New Year: maskot air mancur kembang api (pojok kiri bawah) yang nyemprotin percikan warna-warni */
  function sprayer() { const e = document.createElement('div'); e.className = 'gxt-spr'; e.setAttribute('aria-hidden', 'true'); e.title = 'Drag to move';
    e.innerHTML = `<canvas width="360" height="440"></canvas><svg viewBox="0 0 80 80"><g class="sb"><path d="M18 34h44l-5 38H23z" fill="#A78BFA" stroke="#5B4A6B" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 46h40M21.5 58h37" stroke="#FFD166" stroke-width="4"/><rect x="14" y="27" width="52" height="10" rx="5" fill="#FF9CC7" stroke="#5B4A6B" stroke-width="2.2"/><circle cx="32" cy="52" r="2.4" fill="#7A6E66"/><circle cx="48" cy="52" r="2.4" fill="#7A6E66"/><path d="M36 58q4 4 8 0" fill="none" stroke="#5B4A6B" stroke-width="2" stroke-linecap="round"/><ellipse cx="27" cy="57" rx="3" ry="1.8" fill="#FF8A80" opacity=".6"/><ellipse cx="53" cy="57" rx="3" ry="1.8" fill="#FF8A80" opacity=".6"/></g></svg>`;
    document.body.appendChild(e); draggable(e, e, 'm-spray');
    if (RM) return e; const c = e.querySelector('canvas'), x = c.getContext('2d'), d = 2; x.setTransform(d, 0, 0, d, 0, 0); const W = 180, H = 220, P = [], COL = ['#FF6F61', '#FFC233', '#34C38F', '#4DA3FF', '#8B6CF6', '#FF7AB8']; let f = 0;
    const step = () => { if (!e.isConnected) return; requestAnimationFrame(step); if (document.hidden || document.documentElement.classList.contains('gxt-quiet')) return;
      f++; const burst = (f % 240) < 150; if (burst) for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * .55, v = 3.2 + Math.random() * 2.4; P.push({ x: W / 2 + (Math.random() - .5) * 6, y: H - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: COL[(Math.random() * COL.length) | 0], r: 1.5 + Math.random() * 2 }); }
      x.clearRect(0, 0, W, H); for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += .085; p.vx *= .99; p.l -= .011; if (p.l <= 0 || p.y > H) { P.splice(i, 1); continue; }
        x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = p.l * .4; x.fillRect(p.x - p.vx * 2, p.y - p.vy * 2, 1.2, 1.2); }
      x.globalAlpha = 1; e.classList.toggle('on', burst); };
    requestAnimationFrame(step); return e; }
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


  const spark = (n = 14) => `<span class="gxt-spk">${Array.from({ length: n }, (_, k) => `<i style="transform:rotate(${(k * 360 / n).toFixed(1)}deg);animation-delay:-${(Math.random() * .7).toFixed(2)}s"></i>`).join('')}<b></b></span>`;
  /* 🎆 Glitter burst (opsi A): ledakan partikel emas-silver dengan ekor jatuh pelan di kiri-kanan balon 2027 */
  function glitter(e) { let c = e._c; if (!c) { e._c = c = document.createElement('canvas'); c.className = 'gxt-gl'; c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:64px;pointer-events:none'; }
    e.appendChild(c); const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = 64; c.width = W * d; c.height = H * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    if (e._gl) return; e._gl = 1; if (RM) return;
    const G = ['#E6C77A', '#F3DFA6', '#C9A24A', '#E7C9C2'], S = ['#D5D8DE', '#F1F2F4', '#B8BCC4', '#C2CFC4'], P = []; let f = 0, k = 0;
    const burst = () => { const pts = e._pts || []; if (!pts.length) return; const [bx, by] = pts[k++ % pts.length], col = Math.random() < .6 ? G : S, n = 34 + (Math.random() * 14 | 0);
      for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random() * .12, v = 1.3 + Math.random() * 1.7; P.push({ x: bx, y: Math.min(by, 40), vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: col[i % col.length], r: .9 + Math.random() * 1.3 }); } };
    const step = () => { if (!e.isConnected) return; requestAnimationFrame(step); const c = e._c, x = c.getContext('2d');
      if (document.hidden || document.documentElement.classList.contains('gxt-quiet')) return;
      const w = c.width / d; x.clearRect(0, 0, w, H); if (f++ % 48 === 0) burst();
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .03; p.l -= .013; if (p.l <= 0) { P.splice(i, 1); continue; }
        x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = p.l * .35; x.fillRect(p.x - p.vx * 3, p.y - p.vy * 3, 1, 1); }
      x.globalAlpha = 1; };
    requestAnimationFrame(step); }
  /* 🎆 New Year: ornamen di header — balon foil 2027 emas + disco ball + bintang + percikan kembang api, otomatis cari ruang kosong di header */
  function ornEl(year, ST) {
    const e = document.createElement('div'); e.className = 'gxt-bunt gxt-orn'; e.setAttribute('aria-hidden', 'true');
    const gap = () => { const W = innerWidth, occ = [];   // cari ruang kosong terlebar di header supaya ornamen tidak menutupi tombol/tab/tanggal
      document.querySelectorAll('a,button,input,select,img,svg,h1,h2,[role=tab],nav,time,label,.brand,.logo').forEach(el => { if (el.closest('.gxt-bunt,.gxt-m,.gxt-chip,.gxt-fx')) return; const r = el.getBoundingClientRect(); if (r.width && r.height && r.top < 58 && r.bottom > 4 && r.width < W * .7) occ.push([r.left - 14, r.right + 14]); });
      document.querySelectorAll('header *, .top *, .topbar *').forEach(el => { if (el.children.length || !el.textContent.trim()) return; const r = el.getBoundingClientRect(); if (r.width && r.top < 58 && r.bottom > 4 && r.width < W * .7) occ.push([r.left - 14, r.right + 14]); });
      occ.sort((p, q) => p[0] - q[0]); let best = [0, 0], x = 0; for (const [l, r] of occ) { if (l - x > best[1] - best[0]) best = [x, l]; x = Math.max(x, r); } if (W - x > best[1] - best[0]) best = [x, W]; return best; };
    const draw = () => { const W = innerWidth, [a, b] = gap(); if (b - a < 250) { e.innerHTML = ''; return; }
      const hang = (x, len, inner, i) => `<g class="og" style="transform-origin:${x}px 0px;animation-delay:-${(i * .53 % 4).toFixed(2)}s"><line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="${ST === 'disco' ? '#B8B8C0' : '#C9A24A'}" stroke-width="1"/>${inner}</g>`;
      const disco = (x, y, r) => `<g><circle cx="${x}" cy="${y + r}" r="${r}" fill="url(#gxd)"/><g clip-path="url(#gxc${Math.round(r)})" transform="translate(${x - r} ${y})" opacity=".55">${Array.from({ length: 7 }, (_, k) => `<line x1="0" y1="${(k + 1) * r / 4}" x2="${2 * r}" y2="${(k + 1) * r / 4}" stroke="#fff" stroke-width=".7"/><line x1="${(k + 1) * r / 4}" y1="0" x2="${(k + 1) * r / 4}" y2="${2 * r}" stroke="#8b8b95" stroke-width=".6"/>`).join('')}</g><path class="gl" d="M${x - r * .45} ${y + r * .55}l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#fff"/></g>`;
      const star = (x, y, r, c) => `<path d="M${x} ${y}l${r * .32} ${r * .68} ${r * .74} ${r * .1}-${r * .54} ${r * .52} ${r * .14} ${r * .74}-${r * .66}-${r * .36}-${r * .66} ${r * .36} ${r * .14}-${r * .74}-${r * .54}-${r * .52} ${r * .74}-${r * .1}z" fill="${c}"/>`;
      const moon = (x, y, r) => `<path d="M${x + r * .3} ${y}a${r} ${r} 0 1 0 ${r * .7} ${r * 1.8}a${r * .8} ${r * .8} 0 1 1 -${r * .7} -${r * 1.8}z" fill="url(#gxg)"/>`;
      let out = '', items = [];
      const n = Math.max(5, Math.min(11, Math.floor((b - a) / 70)));
      for (let i = 0; i < n; i++) { const x = Math.round(a + (b - a) * (i + .5) / n), len = [10, 22, 14, 28, 8, 18, 24][i % 7]; items.push([x, len, i]); }
      if (/^balloon/.test(ST)) { const txt = String(year).split(''), mid = Math.round((a + b) / 2), w = 34, wide = b - a >= 420, rose = ST === 'balloon2';
        const G = k => rose ? ['url(#gxr)', 'url(#gxch)', 'url(#gxr)', 'url(#gxch)'][k] : 'url(#gxlv)';
        out += txt.map((ch, k) => { const x = Math.round(mid + (k - 1.5) * w), y = 40 + [0, 3, -1, 2][k];
          return `<g class="ob" style="animation-delay:-${(k * .7).toFixed(1)}s"><path d="M${x} ${y + 2}q-3 6 1 11t-1 10" fill="none" stroke="#CFC3B4" stroke-width="1"/>
            <text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito',Inter,-apple-system,sans-serif" font-size="38" font-weight="900" fill="${G(k)}" stroke="${rose ? '#B97A6A' : '#7A6E66'}" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke">${ch}</text>
            <text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito',Inter,-apple-system,sans-serif" font-size="38" font-weight="900" fill="url(#gxs)" class="shn" style="animation-delay:${(k * .25).toFixed(2)}s">${ch}</text>
            <ellipse cx="${x - 6}" cy="${y - 22}" rx="2.2" ry="4.5" fill="#fff" opacity=".7" transform="rotate(-20 ${x - 6} ${y - 22})"/></g>`; }).join('');
        /* 🎀 garland ilustrasi (warna hidup, gaya flat + outline lembut): tali manik + ornamen gantung di kiri-kanan 2027 */
        const K = 'stroke="#7A6E66" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"', C = { co: '#D9A79C', mi: '#C2CFC4', sk: '#BCC6D3', li: '#D5D8DE', bu: '#E6C77A', pe: '#EFD8D2', pk: '#E7C9C2' };   // gold + silver + kalem
        const P = [
          () => `<rect x="-3" y="-16" width="6" height="4" rx="1.5" fill="${C.bu}" ${K}/><circle r="13" fill="url(#gxdl)" ${K}/><g clip-path="url(#gxcb)" stroke="#fff" stroke-width="1" opacity=".8"><path d="M-13 -6H13M-13 0H13M-13 6H13M-6 -13V13M0 -13V13M6 -13V13"/></g>`,
          () => `<rect x="-13" y="-10" width="26" height="22" rx="6" fill="${C.pk}" ${K}/><rect x="-15" y="-14" width="30" height="7" rx="3.5" fill="#EFD8D2" ${K}/><path d="M0 -14V12" stroke="${C.bu}" stroke-width="4"/><path d="M0 -14c-4-7-12-6-8 0zM0 -14c4-7 12-6 8 0z" fill="${C.bu}" ${K}/><circle cx="-6" cy="2" r="1.5" fill="#7A6E66"/><circle cx="6" cy="2" r="1.5" fill="#7A6E66"/><path d="M-3 6q3 3 6 0" fill="none" ${K}/>`,
          () => `<g transform="rotate(-22)"><path d="M-8 -16L8 -16L4 16L-4 16Z" fill="${C.mi}" ${K}/><path d="M-7 -7H7M-5.5 4H5.5" stroke="${C.pk}" stroke-width="3"/></g><circle cx="15" cy="-10" r="2.4" fill="${C.co}"/><rect x="17" y="0" width="4" height="4" rx="1" fill="${C.bu}"/><circle cx="12" cy="8" r="2" fill="${C.li}"/>`,
          () => `<ellipse cx="-9" cy="-4" rx="9" ry="11" fill="${C.co}" ${K}/><ellipse cx="9" cy="-6" rx="9" ry="11" fill="${C.sk}" ${K}/><ellipse cx="0" cy="2" rx="9" ry="11" fill="${C.bu}" ${K}/><ellipse cx="-3" cy="-3" rx="2" ry="3.5" fill="#fff"/>`,
          () => `<path d="M4 -15A15 15 0 1 0 15 8A11 11 0 1 1 4 -15Z" fill="${C.bu}" ${K}/><path d="M-6 -1q2 -2 4 0M-1 6q2.5 2.5 5 0" fill="none" ${K}/>`,
          () => `<path d="M-13 -14H13L2 0V14M-7 14H8" fill="none" ${K}/><path d="M-13 -14H13L2 0Z" fill="${C.sk}" ${K}/><circle cx="7" cy="-15" r="4" fill="${C.co}" ${K}/>`,
          () => `<path d="M-12 0H12L9 14H-9Z" fill="${C.li}" ${K}/><path d="M-13 0c0-12 26-12 26 0c-3 3-6-2-9 1c-3 3-5-2-8 0c-3 2-6-2-9-1z" fill="#EFD8D2" ${K}/><circle cy="-11" r="3.4" fill="${C.co}" ${K}/><circle cx="-4" cy="6" r="1.4" fill="#7A6E66"/><circle cx="4" cy="6" r="1.4" fill="#7A6E66"/>`,
          () => `<g transform="rotate(14)"><path d="M0 -17C7 -11 7 5 4 10H-4C-7 5 -7 -11 0 -17Z" fill="#F1EEEA" ${K}/><circle cy="-4" r="3.6" fill="${C.sk}" ${K}/><path d="M-4 6L-9 12V5M4 6L9 12V5" fill="${C.co}" ${K}/><path d="M-2.5 11L0 18L2.5 11" fill="${C.bu}"/></g>`,
          () => `<rect x="-4" y="-19" width="8" height="4" rx="1.5" fill="${C.li}" ${K}/><rect x="-11" y="-15" width="22" height="28" rx="10" fill="${C.pe}" ${K}/><path d="M-11 -4H11M-11 4H11" stroke="${C.bu}" stroke-width="2"/><ellipse rx="4" ry="6" fill="#F6EBD3" class="gl"/>`,
          () => `<path d="M0 0c-7-10-18-8-13 1 2 5 9 4 13-1zM0 0c7-10 18-8 13 1-2 5-9 4-13-1z" fill="${C.li}" ${K}/><circle r="3.6" fill="${C.pk}" ${K}/><path d="M-2.5 3l-5 15M2.5 3l5 15" stroke="${C.li}" stroke-width="3" stroke-linecap="round"/>`];
        const pend = (x, len, k) => `<g class="og" style="transform-origin:${x}px 0px;animation-delay:-${(k * .61 % 4).toFixed(2)}s"><line x1="${x}" y1="4" x2="${x}" y2="${len}" stroke="#CFC3B4" stroke-width="1.1"/><g transform="translate(${x} ${len + 14}) scale(.86)">${P[k % P.length]()}</g></g>`;
        const lo = a + 26, hiL = mid - 2.4 * w, loR = mid + 2.4 * w, hi = b - 26, sp = 64, LEN = [8, 16, 4, 20, 10, 14];
        let k0 = 0; for (let x = hiL - sp / 2; x > lo; x -= sp) out += pend(Math.round(x), LEN[k0 % 6], k0++);
        for (let x = loR + sp / 2; x < hi; x += sp) out += pend(Math.round(x), LEN[k0 % 6], k0++);
        out = `<path d="M${a} 3 ${Array.from({ length: Math.ceil((b - a) / 44) }, (_, i) => `Q${a + i * 44 + 22} 12 ${a + (i + 1) * 44} 3`).join(' ')}" fill="none" stroke="#CFC3B4" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>` + out;
        e._spk = wide ? [[mid - 4.4 * w, 22], [mid + 4.4 * w, 18], [mid - 5.4 * w, 40], [mid + 5.3 * w, 38]] : [[mid - 2.9 * w, 22], [mid + 2.9 * w, 20]]; }
      else items.forEach(([x, len, i]) => { if (ST === 'disco') out += hang(x, len, i % 3 === 1 ? star(x, len, 8, '#D4AF37') : disco(x, len, i % 2 ? 7 : 9), i);
        else out += hang(x, len, i % 3 === 0 ? moon(x, len, 8) : star(x, len, i % 2 ? 8 : 10, i % 2 ? '#E5E7EB' : 'url(#gxg)'), i); });
      e._spk = e._spk || []; e.innerHTML = `<svg viewBox="0 0 ${W} 64" style="height:64px"><defs><radialGradient id="gxd" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#C9CBD3"/><stop offset="1" stop-color="#6B6E7A"/></radialGradient><linearGradient id="gxlv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3DFA6"/><stop offset=".35" stop-color="#E6C77A"/><stop offset=".65" stop-color="#E4E6EA"/><stop offset="1" stop-color="#C8CCD3"/></linearGradient><radialGradient id="gxdl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#E4E0E8"/><stop offset="1" stop-color="#B9B2C2"/></radialGradient><clipPath id="gxcb"><circle r="13"/></clipPath><linearGradient id="gxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".35" stop-color="#E9C25A"/><stop offset=".6" stop-color="#C99A2E"/><stop offset="1" stop-color="#F3D77E"/></linearGradient><linearGradient id="gxr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE1D6"/><stop offset=".45" stop-color="#E8A99A"/><stop offset="1" stop-color="#F6CFC2"/></linearGradient><linearGradient id="gxch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E0"/><stop offset=".45" stop-color="#E6D2A8"/><stop offset="1" stop-color="#F7EBCF"/></linearGradient><linearGradient id="gxs" x1="0" y1="0" x2="1" y2="0"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></linearGradient>${[7, 8, 9].map(r => `<clipPath id="gxc${r}"><circle cx="${r}" cy="${r}" r="${r}"/></clipPath>`).join('')}</defs>${out}</svg>`;
      e._pts = e._spk; e._spk = null; glitter(e); };
    requestAnimationFrame(draw); setTimeout(() => document.contains(e) && draw(), 1500); let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => document.contains(e) && draw(), 150); }); return e; }

  /* 🎆 New Year countdown di pojok kanan (30–31 Des) → tengah malam: "2027" besar + confetti emas/silver → pill "Happy New Year" */
  const NY_AT = y2 => Date.parse(`${y2}-01-01T00:00:00+08:00`);
  function nyCountdown(yr, onX) {
    const e = document.createElement('div'); e.className = 'gxt-cd'; e.setAttribute('role', 'status'); e.title = 'Drag to move';
    const G = [['d', 'DAYS'], ['h', 'HRS'], ['m', 'MIN'], ['s', 'SEC']];
    const cdHtml = `<span class="lb"><small>Countdown to</small><b>${yr} ✦</b></span><span class="nums">${G.map(([k, l], i) => `${i ? '<span class="col">:</span>' : ''}<span class="grp" data-g="${k}"><span class="pair"><span class="dg"><span>0</span></span><span class="dg"><span>0</span></span></span><i>${l}</i></span>`).join('')}</span><button type="button" aria-label="Close">✕</button>`;
    const nyHtml = `<span class="lb"><small>${yr}</small><b>Happy New Year! 🥂</b></span><button type="button" aria-label="Close">✕</button>`;
    const wire = () => { e.querySelector('button').onclick = ev => { ev.stopPropagation(); clearInterval(iv); e.remove(); onX && onX(); }; };
    const set = (dg, v) => { const cur = dg.querySelector('span:not(.out)'); if (cur && cur.textContent === v) return; if (cur) { cur.classList.remove('in'); cur.classList.add('out'); setTimeout(() => cur.remove(), 560); } const n = document.createElement('span'); n.className = 'in'; n.textContent = v; dg.appendChild(n); };
    let mode = '';
    const tick = () => { if (!document.contains(e)) return clearInterval(iv); const left = NY_AT(yr) - Date.now();
      if (left > 0) { if (mode !== 'cd') { mode = 'cd'; e.classList.remove('ny'); e.innerHTML = cdHtml; wire(); }
        const d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5), m = Math.floor(left % 36e5 / 6e4), sc = Math.floor(left % 6e4 / 1e3);
        e.querySelector('[data-g="d"]').style.display = d ? '' : 'none'; e.querySelector('.col').style.display = d ? '' : 'none';
        [['d', d], ['h', h], ['m', m], ['s', sc]].forEach(([k, v]) => { const ds = e.querySelectorAll(`[data-g="${k}"] .dg`), t = String(v).padStart(2, '0'); set(ds[0], t[0]); set(ds[1], t[1]); });
      } else if (mode !== 'ny') { const was = mode; mode = 'ny'; e.classList.add('ny'); e.innerHTML = nyHtml; wire(); if (was === 'cd' || ss.get('gx-ny-reveal') !== String(yr)) { ss.set('gx-ny-reveal', String(yr)); nyReveal(yr); } } };
    const iv = setInterval(tick, 250); document.body.appendChild(e); tick(); draggable(e, e, 'c-holiday'); return e; }
  function nyReveal(yr) { if (RM) return;
    const o = document.createElement('div'); o.className = 'gxt-hny'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = `<div class="glow"></div><div class="box"><div class="k">Welcome to</div><div class="yr">${String(yr).split('').map((c, i) => `<span style="animation-delay:${(.35 + i * .13).toFixed(2)}s">${c}</span>`).join('')}</div><div class="msg">Happy New Year! 🥂</div></div>`;
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('show'));
    const c = document.createElement('canvas'); c.className = 'gxt-fx'; c.style.zIndex = '2147483641'; document.body.appendChild(c); const x = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; x.setTransform(d, 0, 0, d, 0, 0);
    const C = ['#F6DC8C', '#E8C062', '#C9982C', '#FFF1C9', '#D9DBE1', '#B8BAC4'], P = [];
    for (let i = 0; i < 150; i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * 320, vx: (Math.random() - .5) * .8, vy: 1.3 + Math.random() * 1.9, w: 5 + Math.random() * 5, h: 8 + Math.random() * 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .2, f: Math.random() * 6.3, vf: .08 + Math.random() * .12, c: C[i % C.length] });
    const burst = (bx, by) => { for (let i = 0; i < 42; i++) { const a = Math.PI * 2 * i / 42, v = 2 + Math.random() * 2.2; P.push({ sp: 1, x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: C[i % 4], rr: 1.2 + Math.random() }); } };
    [[W * .25, H * .3], [W * .75, H * .28], [W * .5, H * .2]].forEach(([bx, by], k) => setTimeout(() => burst(bx, by), 500 + k * 350));
    const t0 = performance.now(); const step = now => { x.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i];
        if (p.sp) { p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy = p.vy * .96 + .04; p.l -= .014; if (p.l <= 0) { P.splice(i, 1); continue; } x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.rr, 0, 7); x.fill(); continue; }
        p.x += p.vx + Math.sin(p.f) * .4; p.y += p.vy; p.r += p.vr; p.f += p.vf; if (p.y > H + 20) { P.splice(i, 1); continue; }
        x.save(); x.globalAlpha = .95; x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.f)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
      x.globalAlpha = 1; if (now - t0 < 9000 && P.length) requestAnimationFrame(step); else c.remove(); };
    requestAnimationFrame(step); setTimeout(() => { o.classList.add('hide'); setTimeout(() => o.remove(), 1000); }, 5200); }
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
    const s = t === 'newyear' ? ornEl(Number(today.slice(0, 4)) + (today.slice(5) >= '12-01' ? 1 : 0), 'balloon') : document.createElement('div'); if (t !== 'newyear') { s.className = 'gxt-strip'; s.setAttribute('aria-hidden', 'true'); s.style.background = d.strip; } document.body.appendChild(s); H.nodes.push(s);
    H.fx = particles(d.fx);
    if (t !== 'newyear' && ss.get('gx-theme-chip') !== t + today) H.nodes.push(chipEl('h', esc(t === 'tumpek' && TUMPEK ? 'Rahajeng Tumpek ' + TUMPEK + ' 🌿' : d.g), d.chip, d.fg, () => ss.set('gx-theme-chip', t + today)));   // New Year: tanpa chip, cukup ornamen header
    H.nodes.push(mascot(t, M[d.m], d.say, d.n.replace(/^\S+\s/, '') + ' mascot', t === 'xmas'));
    if (t === 'newyear' && ss.get('gx-ny-cd') !== today) H.nodes.push(nyCountdown(Number(today.slice(0, 4)) + (md >= '12-01' ? 1 : 0), () => ss.set('gx-ny-cd', today)));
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
    if (/^\/quiz/.test(location.pathname) || /^#quiz/.test(location.hash)) return true;   // halaman Quiz: tanpa animasi tema (biar tidak ganggu)
    return !!(document.fullscreenElement || document.webkitFullscreenElement || (pr && !pr.classList.contains('hidden')) || document.querySelector('.presenting, body > .present')); };
  const syncQuiet = () => document.documentElement.classList.toggle('gxt-quiet', quiet());
  document.addEventListener('fullscreenchange', syncQuiet); document.addEventListener('webkitfullscreenchange', syncQuiet);
  setInterval(syncQuiet, 700);
  window.GXTHEME = { get: () => ls(), set: v => { if (okKey(v)) { ls(v); apply(); } }, active: () => cur,
    list: () => Object.keys(TH).map(k => [k, TH[k].n]),
    info: k => k === 'bday' ? { n: '🎂 Birthday', g: 'Happy Birthday, <name>! 🎂', ...BD, svg: M.cake } : TH[k] ? { ...TH[k], svg: M[TH[k].m] } : null };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
