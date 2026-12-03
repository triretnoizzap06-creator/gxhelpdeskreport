/* Seasonal themes + birthday greeting, shared by the dashboards.
   - A holiday theme shows only ON the holiday itself (WITA), the same on every dashboard.
   - Birthdays come from the Employee Directory (/api/employees?bday=1 returns only the names of people whose birthday is today —
     no dates, no ages). A greeting banner sits at the top of the dashboard all day, with a short confetti burst when the page opens.
   - Nothing here is stored except "already greeted / hidden today" in this browser (convenience only). */
(function () {
  if (window.__gxSeason) return; window.__gxSeason = 1;
  const now = new Date(Date.now() + 8 * 3600e3), DAY = now.toISOString().slice(0, 10), MD = DAY.slice(5);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Themes appear ONLY on the day itself (WITA). Fixed dates repeat every year; moving holidays come from the official
     SKB 3 Menteri list (add the next year's dates here when it is published). Galungan & Kuningan follow the 210-day Pawukon cycle. */
  const T = {
    newyear: { tx: 'Happy New Year 🎆 — cheers to a great year ahead!', fx: ['✨', '🎉', '🎊'], mode: 'float', bg: 'linear-gradient(90deg,#0F172A,#1E3A8A 55%,#B45309)', fg: '#FEF3C7' },
    merdeka: { tx: 'Dirgahayu Republik Indonesia 🇮🇩 — Merdeka!', fx: ['🇮🇩', '✨'], mode: 'float', bg: 'linear-gradient(90deg,#B91C1C,#DC2626)', fg: '#FFFFFF' },
    halloween: { tx: 'Happy Halloween 🎃 — have a spooky-fun day, team!', fx: ['🦇', '🎃', '🕸️'], mode: 'float', bg: 'linear-gradient(90deg,#1F1235,#5B21B6 55%,#EA580C)', fg: '#FFF7ED' },
    christmas: { tx: 'Merry Christmas 🎄 — happy holidays from the CS team!', fx: ['❄', '❅', '❆', '•'], mode: 'snow', bg: 'linear-gradient(90deg,#14532D,#166534 45%,#B91C1C)', fg: '#FFFFFF' },
    imlek: { tx: 'Gong Xi Fa Cai 🧧 — Selamat Tahun Baru Imlek!', fx: ['🧧', '🏮', '✨'], mode: 'float', bg: 'linear-gradient(90deg,#991B1B,#DC2626 60%,#CA8A04)', fg: '#FEF9C3' },
    nyepi: { tx: 'Selamat Hari Raya Nyepi 🙏 — Tahun Baru Saka. Rahajeng nyanggra rahina Nyepi.', fx: [], mode: '', bg: 'linear-gradient(90deg,#0F172A,#1E293B)', fg: '#E2E8F0' },
    fitri: { tx: 'Selamat Hari Raya Idul Fitri 🌙 — mohon maaf lahir & batin.', fx: ['🌙', '✨', '⭐'], mode: 'float', bg: 'linear-gradient(90deg,#065F46,#047857 60%,#CA8A04)', fg: '#FFFFFF' },
    adha: { tx: 'Selamat Hari Raya Idul Adha 🕌', fx: [], mode: '', bg: 'linear-gradient(90deg,#065F46,#0F766E)', fg: '#FFFFFF' },
    waisak: { tx: 'Selamat Hari Raya Waisak 🪷 — semoga semua makhluk berbahagia.', fx: [], mode: '', bg: 'linear-gradient(90deg,#B45309,#D97706)', fg: '#FFFBEB' },
    easter: { tx: 'Selamat Paskah 🐣 — Happy Easter!', fx: [], mode: '', bg: 'linear-gradient(90deg,#7C3AED,#DB2777)', fg: '#FFFFFF' },
    hijri: { tx: 'Selamat Tahun Baru Islam 🌙', fx: [], mode: '', bg: 'linear-gradient(90deg,#065F46,#0F766E)', fg: '#FFFFFF' },
    maulid: { tx: 'Selamat memperingati Maulid Nabi Muhammad SAW 🌙', fx: [], mode: '', bg: 'linear-gradient(90deg,#065F46,#0F766E)', fg: '#FFFFFF' },
    isra: { tx: 'Selamat memperingati Isra Mi’raj Nabi Muhammad SAW 🌙', fx: [], mode: '', bg: 'linear-gradient(90deg,#065F46,#0F766E)', fg: '#FFFFFF' },
    galungan: { tx: 'Rahajeng Hari Raya Galungan 🎋 — kemenangan dharma melawan adharma.', fx: ['🎋', '🌼'], mode: 'float', bg: 'linear-gradient(90deg,#854D0E,#CA8A04 60%,#15803D)', fg: '#FFFFFF' },
    kuningan: { tx: 'Rahajeng Hari Raya Kuningan 🌼', fx: ['🌼', '✨'], mode: 'float', bg: 'linear-gradient(90deg,#A16207,#EAB308)', fg: '#1C1917' }
  };
  const FIXED = { '01-01': 'newyear', '08-17': 'merdeka', '10-31': 'halloween', '12-25': 'christmas' };
  const DATED = {   // SKB 3 Menteri 2027
    '2027-01-05': 'isra', '2027-02-06': 'imlek', '2027-03-08': 'nyepi', '2027-03-10': 'fitri', '2027-03-11': 'fitri', '2027-03-28': 'easter',
    '2027-05-17': 'adha', '2027-05-20': 'waisak', '2027-06-06': 'hijri', '2027-08-15': 'maulid', '2027-12-26': 'isra'
  };
  const pawukon = () => { const d = Math.round((Date.UTC(+DAY.slice(0, 4), +DAY.slice(5, 7) - 1, +DAY.slice(8, 10)) - Date.UTC(2026, 5, 17)) / 864e5), m = ((d % 210) + 210) % 210;   // Galungan 17 Jun 2026
    return m === 0 ? 'galungan' : m === 10 ? 'kuningan' : null; };
  const pick = new URLSearchParams(location.search).get('theme-preview');   // preview only: ?theme-preview=christmas
  const key = (pick && T[pick] && pick) || DATED[DAY] || FIXED[MD] || pawukon();
  const THEMES = key ? [{ k: key, ...T[key] }] : [];
  const TH = THEMES[0];
  const css = document.createElement('style');
  css.textContent = `.gxs-rb{position:relative;z-index:31;display:flex;align-items:center;justify-content:center;gap:10px;padding:7px 44px 7px 14px;font:600 13px/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;text-align:center;overflow:hidden}
.gxs-rb .x{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:26px;height:26px;border:0;border-radius:50%;background:rgba(255,255,255,.22);color:inherit;font-size:14px;cursor:pointer}
.gxs-rb.bd{background:linear-gradient(90deg,#FDE68A,#FBCFE8 50%,#BFDBFE);color:#3F2A00}.gxs-rb.bd .x{background:rgba(0,0,0,.08)}.gxs-rb b{font-weight:800}
.gxs-rb .gl{letter-spacing:4px;opacity:.95}
.gxs-fx{position:fixed;inset:0;pointer-events:none;z-index:29;overflow:hidden}
.gxs-fx i{position:absolute;top:-6vh;font-style:normal;user-select:none;will-change:transform;animation:gxs-fall linear infinite}
.gxs-fx.float i{top:auto;bottom:-8vh;animation-name:gxs-rise}
@keyframes gxs-fall{to{transform:translate3d(var(--dx),112vh,0) rotate(360deg)}}
@keyframes gxs-rise{0%{transform:translate3d(0,0,0);opacity:0}10%{opacity:.85}90%{opacity:.85}100%{transform:translate3d(var(--dx),-116vh,0);opacity:0}}
.gxs-cf{position:fixed;inset:0;pointer-events:none;z-index:81;overflow:hidden}.gxs-cf i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;animation:gxs-cf 3.2s cubic-bezier(.2,.6,.4,1) forwards}
@keyframes gxs-cf{to{transform:translate3d(var(--dx),105vh,0) rotate(var(--r));opacity:.9}}
.gxs-bd{position:relative;z-index:31;display:flex;align-items:center;gap:14px;margin:12px auto 0;width:min(1180px,calc(100% - 32px));box-sizing:border-box;padding:14px 48px 14px 18px;border-radius:18px;background:linear-gradient(100deg,#FFF4C2,#FCE7F3 55%,#DBEAFE);color:#2B1D00;box-shadow:0 6px 20px rgba(0,0,0,.08);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;animation:gxs-pop .5s cubic-bezier(.2,1.4,.4,1)}
.gxs-bd .ck{font-size:38px;line-height:1;animation:gxs-bob 1.6s ease-in-out 3}.gxs-bd .bt{flex:1;min-width:0}.gxs-bd .h{font-size:17px;font-weight:700;letter-spacing:-.01em}.gxs-bd .h b{font-weight:800}.gxs-bd .s{font-size:13px;color:#6B5B3A;margin-top:2px}
.gxs-bd .bl{font-size:24px}.gxs-bd .x{position:absolute;right:10px;top:10px;width:28px;height:28px;border:0;border-radius:50%;background:rgba(0,0,0,.07);color:inherit;font-size:14px;cursor:pointer}
@keyframes gxs-pop{from{transform:scale(.94);opacity:0}}@keyframes gxs-bob{50%{transform:translateY(-5px) rotate(-6deg)}}
@media (max-width:640px){.gxs-bd{gap:10px;padding:12px 42px 12px 12px}.gxs-bd .ck{font-size:30px}.gxs-bd .bl{display:none}.gxs-bd .h{font-size:15px}}
@media (prefers-reduced-motion:reduce){.gxs-fx,.gxs-cf{display:none}.gxs-bd,.gxs-bd .ck{animation:none}}
@media (max-width:640px){.gxs-rb{font-size:12px;padding:6px 40px 6px 10px}.gxs-rb .gl{display:none}}`;
  document.head.appendChild(css);

  const top = el => { const b = document.body; b.insertBefore(el, b.firstChild); };
  function ribbon(cls, html, style, key) {
    if (ls.get(key) === DAY) return null;
    const r = document.createElement('div'); r.className = 'gxs-rb ' + cls; if (style) r.style.cssText = style;
    r.innerHTML = html + '<button class="x" type="button" aria-label="Hide for today">✕</button>';
    r.querySelector('.x').onclick = () => { ls.set(key, DAY); r.remove(); const f = document.querySelector('.gxs-fx'); if (f && cls !== 'bd') f.remove(); };
    top(r); return r;
  }
  function particles(t) {
    if (RM || !t.mode || !t.fx.length) return; const f = document.createElement('div'); f.className = 'gxs-fx ' + (t.mode === 'snow' ? 'snow' : 'float'); f.setAttribute('aria-hidden', 'true');
    const n = t.mode === 'snow' ? (innerWidth < 640 ? 14 : 26) : (innerWidth < 640 ? 5 : 9);
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.textContent = t.fx[i % t.fx.length];
      const dur = t.mode === 'snow' ? 9 + Math.random() * 9 : 14 + Math.random() * 10;
      e.style.cssText = `left:${Math.random() * 100}vw;font-size:${t.mode === 'snow' ? 9 + Math.random() * 12 : 16 + Math.random() * 12}px;opacity:${t.mode === 'snow' ? .45 + Math.random() * .45 : .8};color:${t.mode === 'snow' ? '#BFD7EA' : 'inherit'};--dx:${(Math.random() - .5) * 120}px;animation-duration:${dur}s;animation-delay:-${Math.random() * dur}s`;
      f.appendChild(e); }
    document.body.appendChild(f);
  }
  function confetti() {   // short burst (~2s)
    if (RM) return; const f = document.createElement('div'); f.className = 'gxs-cf'; f.setAttribute('aria-hidden', 'true');
    const C = ['#F5C518', '#FF6B6B', '#4DABF7', '#51CF66', '#CC5DE8', '#FF922B'];
    for (let i = 0; i < 60; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}vw;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 240}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .35}s;animation-duration:${1.3 + Math.random() * .6}s`; f.appendChild(e); }
    document.body.appendChild(f); setTimeout(() => f.remove(), 2600);
  }
  const first = n => String(n || '').trim().split(/\s+/)[0];
  const label = p => p.nickname || first(p.full_name);
  function birthdays(L) {   // greeting at the top of the dashboard + a short confetti burst when the page opens
    if (!L.length || ls.get('gx-bday-hide') === DAY) return;
    const me = typeof window.gxMe === 'function' ? window.gxMe() : '', mine = L.find(p => me && p.full_name === me);
    const names = L.map(p => `<b>${esc(label(p))}</b>`), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' &amp; ' + names[names.length - 1] : names[0];
    const r = document.createElement('div'); r.className = 'gxs-bd'; r.setAttribute('role', 'status');
    r.innerHTML = `<span class="ck" aria-hidden="true">🎂</span><div class="bt"><div class="h">${mine ? `Happy birthday, <b>${esc(label(mine))}</b>! 🎉` : `Happy birthday, ${list}! 🎉`}</div>
      <div class="s">${mine ? 'Wishing you a wonderful year ahead — from Putri Izza and the whole CS team 💛' : `Today is ${L.length > 1 ? 'their' : esc(label(L[0])) + '’s'} birthday — don’t forget to send your wishes! 💛`}</div></div>
      <span class="bl" aria-hidden="true">🎈🎁</span><button class="x" type="button" aria-label="Hide for today">✕</button>`;
    r.querySelector('.x').onclick = () => { ls.set('gx-bday-hide', DAY); r.remove(); };
    top(r); setTimeout(confetti, 250);
  }
  function start() {
    if (TH) { if (ribbon('th', `${TH.fx.length ? `<span class="gl">${TH.fx.slice(0, 2).join('')}</span>` : ''}<span>${esc(TH.tx)}</span>${TH.fx.length ? `<span class="gl">${TH.fx.slice(0, 2).reverse().join('')}</span>` : ''}`, `background:${TH.bg};color:${TH.fg}`, 'gx-season-hide-' + TH.k)) particles(TH);
      document.documentElement.classList.add('gx-season-' + TH.k); }
    const demo = new URLSearchParams(location.search).get('bday-preview');   // preview only: ?bday-preview=Name shows how it looks
    if (demo) { birthdays([{ full_name: demo.slice(0, 60), nickname: null }]); return; }
    fetch('/api/employees?bday=1', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && Array.isArray(j.items)) birthdays(j.items); }).catch(() => {});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
