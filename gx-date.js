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
  css.textContent = `.gxd{position:relative;display:inline-block;max-width:100%}.gxd>input[type=date]{color:transparent!important}.gxd>input[type=date]::-webkit-datetime-edit{color:transparent!important}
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
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
