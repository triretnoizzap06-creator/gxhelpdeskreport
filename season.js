/* Seasonal themes + birthday greeting, shared by the dashboards.
   - The theme follows the date (WITA) automatically, the same on every dashboard: Halloween, Christmas, New Year, 17 Agustus.
   - Birthdays come from the Employee Directory (/api/employees?bday=1 returns only the names of people whose birthday is today —
     no dates, no ages). On the first visit of the day a greeting card pops up with confetti; a ribbon stays at the top all day.
   - Nothing here is stored except "already greeted / hidden today" in this browser (convenience only). */
(function () {
  if (window.__gxSeason) return; window.__gxSeason = 1;
  const now = new Date(Date.now() + 8 * 3600e3), DAY = now.toISOString().slice(0, 10), MD = DAY.slice(5);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inRange = (a, b) => a <= b ? MD >= a && MD <= b : MD >= a || MD <= b;
  const THEMES = [
    { k: 'halloween', a: '10-24', b: '10-31', tx: 'Happy Halloween 🎃 — have a spooky-fun day, team!', fx: ['🦇', '🎃', '🦇', '🕸️'], mode: 'float', bg: 'linear-gradient(90deg,#1F1235,#5B21B6 55%,#EA580C)', fg: '#FFF7ED' },
    { k: 'christmas', a: '12-01', b: '12-26', tx: 'Merry Christmas & Happy Holidays 🎄 from the CS team!', fx: ['❄', '❅', '❆', '•'], mode: 'snow', bg: 'linear-gradient(90deg,#14532D,#166534 45%,#B91C1C)', fg: '#FFFFFF' },
    { k: 'newyear', a: '12-31', b: '01-01', tx: 'Happy New Year 🎆 — cheers to a great year ahead!', fx: ['✨', '🎉', '✨', '🎊'], mode: 'float', bg: 'linear-gradient(90deg,#0F172A,#1E3A8A 55%,#B45309)', fg: '#FEF3C7' },
    { k: 'merdeka', a: '08-14', b: '08-17', tx: 'Dirgahayu Republik Indonesia 🇮🇩 — Merdeka!', fx: ['🇮🇩', '✨'], mode: 'float', bg: 'linear-gradient(90deg,#B91C1C,#DC2626 50%,#F8FAFC 50.2%,#F1F5F9)', fg: '#FFFFFF' }
  ];
  const TH = THEMES.find(t => inRange(t.a, t.b));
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
.gxs-md{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.28);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:gxs-in .25s ease}
.gxs-card{position:relative;width:min(400px,100%);border-radius:26px;padding:30px 24px 22px;text-align:center;color:#1D1D1F;background:linear-gradient(170deg,#FFF8E1,#FFFFFF 55%);box-shadow:0 30px 80px rgba(0,0,0,.3);animation:gxs-pop .45s cubic-bezier(.2,1.4,.4,1);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif}
.gxs-card .cake{font-size:64px;line-height:1;display:inline-block;animation:gxs-bob 1.6s ease-in-out infinite}
.gxs-card h2{margin:12px 0 6px;font-size:22px;letter-spacing:-.01em}.gxs-card p{margin:0 0 16px;color:#6E6E73;font-size:14px;line-height:1.5}
.gxs-card .nm{display:block;font-size:15px;font-weight:700;color:#1D1D1F;margin:2px 0}
.gxs-card button{border:0;border-radius:999px;background:#F5C518;color:#1D1D1F;font-weight:700;font-size:14px;padding:10px 22px;cursor:pointer}
.gxs-card .bl{position:absolute;font-size:34px;top:-18px;animation:gxs-bob 2.2s ease-in-out infinite}.gxs-card .bl.l{left:14px}.gxs-card .bl.r{right:14px;animation-delay:.6s}
@keyframes gxs-in{from{opacity:0}}@keyframes gxs-pop{from{transform:scale(.7);opacity:0}}@keyframes gxs-bob{50%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.gxs-fx,.gxs-cf{display:none}.gxs-card,.gxs-card .cake,.gxs-card .bl,.gxs-md{animation:none}}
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
    if (RM) return; const f = document.createElement('div'); f.className = 'gxs-fx ' + (t.mode === 'snow' ? 'snow' : 'float'); f.setAttribute('aria-hidden', 'true');
    const n = t.mode === 'snow' ? (innerWidth < 640 ? 14 : 26) : (innerWidth < 640 ? 5 : 9);
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.textContent = t.fx[i % t.fx.length];
      const dur = t.mode === 'snow' ? 9 + Math.random() * 9 : 14 + Math.random() * 10;
      e.style.cssText = `left:${Math.random() * 100}vw;font-size:${t.mode === 'snow' ? 9 + Math.random() * 12 : 16 + Math.random() * 12}px;opacity:${t.mode === 'snow' ? .45 + Math.random() * .45 : .8};color:${t.mode === 'snow' ? '#BFD7EA' : 'inherit'};--dx:${(Math.random() - .5) * 120}px;animation-duration:${dur}s;animation-delay:-${Math.random() * dur}s`;
      f.appendChild(e); }
    document.body.appendChild(f);
  }
  function confetti() {
    if (RM) return; const f = document.createElement('div'); f.className = 'gxs-cf'; f.setAttribute('aria-hidden', 'true');
    const C = ['#F5C518', '#FF6B6B', '#4DABF7', '#51CF66', '#CC5DE8', '#FF922B'];
    for (let i = 0; i < 90; i++) { const e = document.createElement('i'); e.style.cssText = `left:${Math.random() * 100}vw;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 260}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .9}s;animation-duration:${2.4 + Math.random() * 1.8}s`; f.appendChild(e); }
    document.body.appendChild(f); setTimeout(() => f.remove(), 5200);
  }
  const first = n => String(n || '').trim().split(/\s+/)[0];
  const label = p => p.nickname || first(p.full_name);
  function greet(L) {
    const me = typeof window.gxMe === 'function' ? window.gxMe() : '', mine = L.find(p => me && p.full_name === me);
    const md = document.createElement('div'); md.className = 'gxs-md'; md.setAttribute('role', 'dialog'); md.setAttribute('aria-modal', 'true');
    md.innerHTML = `<div class="gxs-card"><span class="bl l">🎈</span><span class="bl r">🎈</span><div class="cake">🎂</div>
      <h2>${mine ? `Happy birthday, ${esc(label(mine))}! 🎉` : 'Happy birthday! 🎉'}</h2>
      ${mine ? '' : L.map(p => `<span class="nm">${esc(p.full_name)}</span>`).join('')}
      <p>${mine ? 'Wishing you a wonderful year ahead — from Putri Izza and the whole CS team 💛' : `Today is ${L.length > 1 ? 'their' : esc(label(L[0])) + '’s'} special day — don’t forget to send your wishes! 💛`}</p>
      <button type="button">${mine ? 'Thank you! 🥳' : 'Yay! 🎉'}</button></div>`;
    const close = () => md.remove();
    md.onclick = e => { if (e.target === md || e.target.closest('button')) close(); };
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    document.body.appendChild(md); confetti();
  }
  function birthdays(L) {
    if (!L.length) return;
    const names = L.map(p => `<b>${esc(label(p))}</b>`), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' &amp; ' + names[names.length - 1] : names[0];
    ribbon('bd', `<span>🎂 Happy birthday, ${list}! <span class="gl">🎈🎉🎁</span></span>`, '', 'gx-bday-hide');
    const key = 'gx-bday-greeted-' + DAY + '-' + L.map(p => p.full_name).join('|');
    if (ls.get(key)) return; ls.set(key, '1'); setTimeout(() => greet(L), 500);
  }
  function start() {
    if (TH) { if (ribbon('th', `<span class="gl">${TH.fx.slice(0, 2).join('')}</span><span>${esc(TH.tx)}</span><span class="gl">${TH.fx.slice(0, 2).reverse().join('')}</span>`, `background:${TH.bg};color:${TH.fg}`, 'gx-season-hide-' + TH.k)) particles(TH);
      document.documentElement.classList.add('gx-season-' + TH.k); }
    const demo = new URLSearchParams(location.search).get('bday-preview');   // preview only: ?bday-preview=Name shows how it looks
    if (demo) { birthdays([{ full_name: demo.slice(0, 60), nickname: null }]); return; }
    fetch('/api/employees?bday=1', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && Array.isArray(j.items)) birthdays(j.items); }).catch(() => {});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
