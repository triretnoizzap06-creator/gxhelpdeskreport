/* GX CS — format tanggal seragam di semua dashboard: dd/mm/yy (contoh 30/12/26).
   Dimuat paling awal di <head> tiap halaman.
   1) Date#toLocaleDateString / toLocaleString yang menampilkan TANGGAL (ada hari) → dd/mm/yy (+ hh:mm kalau ada jam, + nama hari kalau diminta).
      Label bulan-tahun ("December 2026"), nama hari saja, atau jam saja tidak diubah.
   2) <input type="date"> tampil dd/mm/yy (nilai yang dibaca/disimpan tetap YYYY-MM-DD).
   3) window.gxDMY(v) untuk dipakai halaman lain: menerima Date / "YYYY-MM-DD" / timestamp. */
(() => {
  if (window.__gxDate) return; window.__gxDate = 1;
  const P = Date.prototype, oD = P.toLocaleDateString, oS = P.toLocaleString, oT = P.toLocaleTimeString;
  const parts = (d, tz) => { const o = {}; try { new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: tz }).formatToParts(d).forEach(p => { o[p.type] = p.value; }); } catch (e) { o.day = String(d.getDate()).padStart(2, '0'); o.month = String(d.getMonth() + 1).padStart(2, '0'); o.year = String(d.getFullYear()).slice(2); } return o; };
  const dmy = (d, tz) => { const p = parts(d, tz); return `${p.day}/${p.month}/${p.year}`; };
  const empty = o => !o || !(o.day || o.month || o.year || o.weekday || o.hour || o.minute || o.second || o.dateStyle || o.timeStyle || o.era);
  const hasDate = o => empty(o) || !!(o.day || o.dateStyle);
  const wd = (d, o) => (o && (o.weekday || o.dateStyle === 'full')) ? oD.call(d, 'en-GB', { weekday: 'short', timeZone: o.timeZone }) + ', ' : '';
  P.toLocaleDateString = function (loc, o) {
    if (isNaN(this) || !hasDate(o)) return oD.call(this, loc, o);
    return wd(this, o) + dmy(this, o && o.timeZone);
  };
  P.toLocaleString = function (loc, o) {
    if (isNaN(this) || !hasDate(o)) return oS.call(this, loc, o);
    const timed = empty(o) || o.hour || o.minute || o.timeStyle;
    return wd(this, o) + dmy(this, o && o.timeZone) + (timed ? ' ' + oT.call(this, 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: o && o.timeZone }) : '');
  };
  window.gxDMY = v => { if (v == null || v === '') return ''; if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) { const [y, m, d] = v.slice(0, 10).split('-'); return `${d}/${m}/${y.slice(2)}`; } const d = v instanceof Date ? v : new Date(v); return isNaN(d) ? '' : dmy(d); };

  /* ---- <input type="date"> → tampilan dd/mm/yy (pakai label di atas input; picker bawaan tetap jalan) ---- */
  const css = document.createElement('style');
  css.textContent = `.gxd{position:relative;display:inline-block;max-width:100%}.gxd>input[type=date]{color:transparent!important}.gxd>input[type=date]::-webkit-datetime-edit{color:transparent!important}.gxd input[type=date]::-webkit-datetime-edit-day-field,.gxd input[type=date]::-webkit-datetime-edit-month-field,.gxd input[type=date]::-webkit-datetime-edit-year-field,.gxd input[type=date]::-webkit-datetime-edit-text{background:transparent!important;color:transparent!important}
.gxd-v{position:absolute;left:0;top:0;bottom:0;display:flex;align-items:center;pointer-events:none;font:inherit;color:inherit;white-space:nowrap;overflow:hidden}.gxd-v.ph{opacity:.45}.gxd:has(.dmy)>.gxd-v{display:none!important}.gxd:has(.dmy){display:inline-flex}`;   /* halaman yg punya input dd/mm/yyyy sendiri (.dmy, mis. Helpdesk Report) → label ini disembunyikan biar tidak numpuk */
  const lab = inp => { const v = inp.parentElement && inp.parentElement.classList.contains('gxd') ? inp.nextElementSibling : null; if (!v) return;
    v.textContent = inp.value ? gxDMY(inp.value) : 'dd/mm/yy'; v.classList.toggle('ph', !inp.value); };
  const wrap = inp => { if (inp.dataset.gxd || inp.dataset.dmy || inp.closest('.gxd,.dmy')) return; inp.dataset.gxd = 1; const c0 = getComputedStyle(inp).color; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c0)) inp.dataset.gxdColor = c0;
    const cs = getComputedStyle(inp), w = document.createElement('span'); w.className = 'gxd'; if (cs.display === 'block' || inp.style.width === '100%' || cs.width === inp.parentElement.clientWidth + 'px') w.style.display = 'block';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp); const v = document.createElement('span'); v.className = 'gxd-v'; w.appendChild(v);
    const pl = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth); v.style.left = pl + 'px'; v.style.fontSize = cs.fontSize; v.style.fontWeight = cs.fontWeight; v.style.color = inp.dataset.gxdColor || getComputedStyle(w).color;
    ['input', 'change', 'blur'].forEach(ev => inp.addEventListener(ev, () => lab(inp))); inp.addEventListener('click', () => { try { inp.showPicker && inp.showPicker(); } catch (e) {} }); lab(inp); };
  /* nilai yang di-set lewat script (inp.value = ...) ikut memperbarui label */
  const dsc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (dsc && dsc.set) Object.defineProperty(HTMLInputElement.prototype, 'value', { configurable: true, enumerable: dsc.enumerable, get() { return dsc.get.call(this); }, set(v) { dsc.set.call(this, v); if (this.type === 'date' && this.dataset && this.dataset.gxd) lab(this); } });
  const scan = root => { (root.querySelectorAll ? root.querySelectorAll('input[type=date]') : []).forEach(wrap); };
  const start = () => { document.head.appendChild(css); scan(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches && n.matches('input[type=date]')) wrap(n); else scan(n); }))).observe(document.body, { childList: true, subtree: true }); };

  /* ---- 🗓 Kalender modern untuk semua <input type="date"> (menggantikan picker bawaan browser) ---- */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], WK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const ccss = document.createElement('style');
  ccss.textContent = `input[type=date]::-webkit-calendar-picker-indicator{display:none}input[type=date]{cursor:pointer}
.gxcal{position:fixed;z-index:2147483600;width:288px;background:#fff;color:#1D1D1F;border:1px solid rgba(0,0,0,.08);border-radius:18px;box-shadow:0 18px 50px rgba(15,15,30,.18),0 2px 8px rgba(15,15,30,.06);padding:14px;font:500 14px/1.2 -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;opacity:0;transform:translateY(-4px) scale(.98);transition:opacity .14s ease,transform .14s ease;user-select:none}
.gxcal.show{opacity:1;transform:none}
.gxcal *{box-sizing:border-box}
.gxcal-h{display:flex;align-items:center;gap:6px;margin:0 0 10px}
.gxcal-t{flex:1;font-weight:700;font-size:15.5px;letter-spacing:-.01em;padding-left:4px}
.gxcal-t small{font-weight:500;color:#8E8E93;margin-left:5px}
.gxcal-n{width:32px;height:32px;border:0;border-radius:10px;background:#F4F4F5;color:#1D1D1F;cursor:pointer;display:grid;place-items:center;font-size:15px;line-height:1}
.gxcal-n:hover{background:#E9E9EC}
.gxcal-w,.gxcal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.gxcal-w span{text-align:center;font-size:11.5px;font-weight:600;color:#8E8E93;padding:4px 0 6px}
.gxcal-d{height:36px;border:0;border-radius:11px;background:none;color:inherit;font:inherit;font-variant-numeric:tabular-nums;cursor:pointer;position:relative}
.gxcal-d:hover{background:#F4F4F5}
.gxcal-d.o{color:#C7C7CC}
.gxcal-d.we:not(.o):not(.sel){color:#6E6E73}
.gxcal-d.td{box-shadow:inset 0 0 0 1.5px #F5C518;font-weight:700}
.gxcal-d.sel{background:#1D1D1F;color:#fff;font-weight:700;box-shadow:none}
.gxcal-d:disabled{color:#D1D1D6;cursor:not-allowed;background:none;text-decoration:line-through}
.gxcal-f{display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid #F1F1F3}
.gxcal-f button{border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:#0E7490;cursor:pointer;padding:6px 8px;border-radius:9px}
.gxcal-f button:hover{background:#F0FDFF}
.gxcal-f .cl{color:#8E8E93}
@media (prefers-color-scheme:dark){html.dark .gxcal{background:#1C1C1E;color:#F2F2F7;border-color:#2C2C2E}}`;
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pd = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  let pop = null, tgt = null, view = null;
  const close = () => { if (!pop) return; const p = pop; pop = null; tgt = null; p.classList.remove('show'); setTimeout(() => p.remove(), 150); document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', close); window.removeEventListener('scroll', place, true); };
  const outside = e => { if (pop && !pop.contains(e.target) && e.target !== tgt && !(tgt && tgt.parentElement && tgt.parentElement.contains(e.target))) close(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const anchorOf = inp => inp.closest('.dmy') || inp.closest('.gxd') || inp;
  const place = () => { if (!pop || !tgt) return; const r = anchorOf(tgt).getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth; let top = r.bottom + 6; if (top + h > innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6; let left = Math.min(Math.max(8, r.left), innerWidth - w - 8); pop.style.top = Math.max(8, top) + 'px'; pop.style.left = left + 'px'; };
  const pick = v => { const inp = tgt; if (!inp) return; if (dsc && dsc.set) { dsc.set.call(inp, v); if (inp.dataset && inp.dataset.gxd) lab(inp); } else inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); close(); };
  const draw = () => { if (!pop) return; const y = view.getFullYear(), m = view.getMonth(), sel = tgt.value, today = iso(new Date()), mn = tgt.min || '', mx = tgt.max || '';
    const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - off); let g = '';
    for (let i = 0; i < 42; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), v = iso(d), dis = (mn && v < mn) || (mx && v > mx), wd = d.getDay();
      g += `<button type="button" class="gxcal-d${d.getMonth() !== m ? ' o' : ''}${v === today ? ' td' : ''}${v === sel ? ' sel' : ''}${wd === 0 || wd === 6 ? ' we' : ''}" data-v="${v}"${dis ? ' disabled' : ''}>${d.getDate()}</button>`; }
    pop.innerHTML = `<div class="gxcal-h"><div class="gxcal-t">${MON[m]}<small>${y}</small></div><button type="button" class="gxcal-n" data-n="-1" aria-label="Previous month">‹</button><button type="button" class="gxcal-n" data-n="1" aria-label="Next month">›</button></div><div class="gxcal-w">${WK.map(w => `<span>${w}</span>`).join('')}</div><div class="gxcal-g">${g}</div><div class="gxcal-f"><button type="button" class="cl" data-a="clear">Clear</button><button type="button" data-a="today">Today</button></div>`; place(); };
  const open = inp => { if (pop && tgt === inp) return close(); close(); tgt = inp; view = pd(inp.value) || new Date(); view = new Date(view.getFullYear(), view.getMonth(), 1);
    if (!ccss.isConnected) document.head.appendChild(ccss);
    pop = document.createElement('div'); pop.className = 'gxcal no-gxi'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose date');
    pop.addEventListener('mousedown', e => e.preventDefault());
    pop.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
      if (b.dataset.n) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.n, 1); draw(); }
      else if (b.dataset.v) pick(b.dataset.v);
      else if (b.dataset.a === 'today') pick(iso(new Date()));
      else if (b.dataset.a === 'clear') pick(''); });
    pop.addEventListener('wheel', e => { e.preventDefault(); view = new Date(view.getFullYear(), view.getMonth() + (e.deltaY > 0 ? 1 : -1), 1); draw(); }, { passive: false });
    document.body.appendChild(pop); draw(); requestAnimationFrame(() => pop && pop.classList.add('show'));
    setTimeout(() => { document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', key, true); window.addEventListener('resize', close); window.addEventListener('scroll', place, true); }, 0); };
  const oSP = HTMLInputElement.prototype.showPicker;
  HTMLInputElement.prototype.showPicker = function () { if (this.type === 'date' && !this.disabled && !this.readOnly) return open(this); return oSP && oSP.call(this); };
  /* klik di input tanggal mana pun (yang belum dibungkus) juga membuka kalender ini */
  document.addEventListener('click', e => { const i = e.target && e.target.closest && e.target.closest('input[type=date]'); if (i && !i.dataset.gxd && !i.disabled && !i.readOnly) { e.preventDefault(); open(i); } }, true);
  window.gxCal = { open, close };
  document.addEventListener('DOMContentLoaded', () => { if (!ccss.isConnected) document.head.appendChild(ccss); });
  if (document.head) document.head.appendChild(ccss);
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
