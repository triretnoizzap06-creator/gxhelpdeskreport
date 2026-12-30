/* Repeat picker for tasks (like Google Calendar): Does not repeat · Daily · Every weekday · Weekly on … · Monthly on day … · Yearly on … · Custom…
   Rule saved with the task: { f: daily|weekdays|weekly|monthly|yearly, n, d:[0-6], a: day-of-month, end:'YYYY-MM-DD' } or null.
   When a repeating task is marked Done, the server creates the next one automatically.
   GXREP.html(rule, due) → markup · GXREP.bind(root, dueInput) · GXREP.read(root, due) → rule|null · GXREP.label(rule) · GXREP.chip(rule) */
(function () {
  if (window.GXREP) return;
  const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], DS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const base = due => /^\d{4}-\d{2}-\d{2}$/.test(due || '') ? new Date(due + 'T00:00') : new Date(new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10) + 'T00:00');   // no due date → today (WITA)
  const fmt = d => { const x = new Date(d + 'T00:00'); return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0') + '/' + String(x.getFullYear()).slice(2); };   // dd/mm/yy
  const st = document.createElement('style');
  st.textContent = `.rpw{display:flex;flex-direction:column;gap:8px}.rpw select,.rpw input{font:inherit}.rpc{display:none;flex-direction:column;gap:8px;border:1px solid #E5E5EA;border-radius:12px;padding:10px 12px;background:#FAFAFA}.rpw.cu .rpc{display:flex}
.rpr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px}.rpr input[type=number]{width:64px!important;flex:0 0 auto}.rpr select,.rpr input[type=date]{width:auto!important;flex:0 0 auto;min-width:0}.rpd{display:flex;gap:5px}.rpd label{width:30px;height:30px;border-radius:99px;display:grid;place-items:center;background:#ECECF0;font-size:12px;font-weight:700;cursor:pointer;user-select:none}
.rpd input{position:absolute;opacity:0;pointer-events:none}.rpd label:has(input:checked){background:#1D1D1F;color:#fff}.rpd label:focus-within{outline:2px solid #2563EB;outline-offset:1px}
.rpchip{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#6D28D9;background:#EDE9FE;border-radius:99px;padding:1px 7px;white-space:nowrap;vertical-align:middle}`;
  document.head.appendChild(st);

  function label(r) {
    if (!r || !r.f) return ''; const n = r.n || 1; let s;
    if (r.f === 'daily') s = n === 1 ? 'Daily' : `Every ${n} days`;
    else if (r.f === 'weekdays') s = 'Every Weekday (Mon–Fri)';
    else if (r.f === 'weekly') s = (n === 1 ? 'Weekly' : `Every ${n} weeks`) + (r.d && r.d.length ? ' on ' + r.d.map(i => DN[i].slice(0, 3)).join(', ') : '');
    else if (r.f === 'monthly') s = (n === 1 ? 'Monthly' : `Every ${n} months`) + (r.a ? ' on day ' + r.a : '');
    else s = n === 1 ? 'Yearly' : `Every ${n} years`;
    return s + (r.end ? ' · until ' + fmt(r.end) : '');
  }
  const chip = r => r && r.f ? `<span class="rpchip" title="Repeats: ${esc(label(r))}">🔁 ${esc(label(r).replace(/ \(Mon–Fri\)/, ''))}</span>` : '';
  /* which preset a saved rule corresponds to (anything else → custom) */
  function presetOf(r, due) {
    if (!r || !r.f) return 'none'; if (r.end || (r.n || 1) !== 1) return 'custom'; const b = base(due);
    if (r.f === 'daily' || r.f === 'weekdays' || r.f === 'yearly') return r.f;
    if (r.f === 'weekly') return !r.d || (r.d.length === 1 && r.d[0] === b.getDay()) ? 'weekly' : 'custom';
    if (r.f === 'monthly') return !r.a || r.a === b.getDate() ? 'monthly' : 'custom';
    return 'custom';
  }
  function opts(due, sel) {
    const b = base(due), L = [['none', 'Does Not Repeat'], ['daily', 'Daily'], ['weekdays', 'Every Weekday (Mon–Fri)'], ['weekly', 'Weekly on ' + DN[b.getDay()]], ['monthly', 'Monthly on Day ' + b.getDate()], ['yearly', 'Yearly on ' + b.getDate() + ' ' + MN[b.getMonth()]], ['custom', 'Custom…']];
    return L.map(([v, t]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
  }
  function html(r, due) {
    const p = presetOf(r, due), b = base(due), unit = r && r.f && r.f !== 'weekdays' ? r.f : 'weekly', days = r && r.f === 'weekly' && r.d && r.d.length ? r.d : (r && r.f === 'weekdays' ? [1, 2, 3, 4, 5] : [b.getDay()]);
    return `<div class="rpw ${p === 'custom' ? 'cu' : ''}" data-rpw><select data-rp="p" aria-label="Repeat">${opts(due, p)}</select>
      <div class="rpc"><div class="rpr">Every <input type="number" data-rp="n" min="1" max="99" value="${(r && r.n) || 1}" aria-label="Repeat every"> <select data-rp="u" aria-label="Repeat unit">${[['daily', 'day(s)'], ['weekly', 'week(s)'], ['monthly', 'month(s)'], ['yearly', 'year(s)']].map(([v, t]) => `<option value="${v}" ${v === unit ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="rpr" data-rp="dw" ${unit === 'weekly' ? '' : 'hidden'}>On <span class="rpd">${DS.map((d, i) => `<label title="${DN[i]}"><input type="checkbox" value="${i}" ${days.includes(i) ? 'checked' : ''}>${d}</label>`).join('')}</span></div>
        <div class="rpr">Ends <select data-rp="e" aria-label="Ends"><option value="">Never</option><option value="on" ${r && r.end ? 'selected' : ''}>On Date</option></select><input type="date" data-rp="end" value="${esc((r && r.end) || '')}" ${r && r.end ? '' : 'hidden'} aria-label="End date"></div></div></div>`;
  }
  function bind(root, dueInput) {
    const w = root.querySelector('[data-rpw]'); if (!w) return; const q = k => w.querySelector(`[data-rp="${k}"]`);
    q('p').addEventListener('change', () => w.classList.toggle('cu', q('p').value === 'custom'));
    q('u').addEventListener('change', () => { q('dw').hidden = q('u').value !== 'weekly'; });
    q('e').addEventListener('change', () => { q('end').hidden = !q('e').value; if (q('e').value && !q('end').value) q('end').focus(); });
    if (dueInput) dueInput.addEventListener('change', () => { const p = q('p').value; q('p').innerHTML = opts(dueInput.value, p); });
  }
  function read(root, due) {
    const w = root.querySelector('[data-rpw]'); if (!w) return undefined; const q = k => w.querySelector(`[data-rp="${k}"]`), p = q('p').value, b = base(due);
    if (p === 'none') return null;
    if (p === 'daily' || p === 'weekdays') return { f: p, n: 1 };
    if (p === 'weekly') return { f: 'weekly', n: 1, d: [b.getDay()] };
    if (p === 'monthly') return { f: 'monthly', n: 1, a: b.getDate() };
    if (p === 'yearly') return { f: 'yearly', n: 1, a: b.getDate() };
    const u = q('u').value, n = Math.min(99, Math.max(1, Math.round(+q('n').value) || 1)), r = { f: u, n };
    if (u === 'weekly') { const d = [...w.querySelectorAll('.rpd input:checked')].map(x => +x.value); r.d = d.length ? d : [b.getDay()]; }
    if (u === 'monthly' || u === 'yearly') r.a = b.getDate();
    if (q('e').value && /^\d{4}-\d{2}-\d{2}$/.test(q('end').value)) r.end = q('end').value;
    return r;
  }
  /* same calculation as the server (todo.js nextDue) — used for the preview and the "next" hint */
  function next(rule, from) {
    if (!rule || !rule.f) return null; from = /^\d{4}-\d{2}-\d{2}$/.test(from || '') ? from : new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
    const D = x => new Date(x + 'T00:00:00Z'), b = D(from), n = rule.n || 1; let out = null;
    if (rule.f === 'daily') { b.setUTCDate(b.getUTCDate() + n); out = b; }
    else if (rule.f === 'weekdays') { do { b.setUTCDate(b.getUTCDate() + 1); } while (b.getUTCDay() === 0 || b.getUTCDay() === 6); out = b; }
    else if (rule.f === 'weekly') { const days = rule.d && rule.d.length ? rule.d : [b.getUTCDay()], ws = x => { const y = new Date(x); y.setUTCDate(y.getUTCDate() - ((y.getUTCDay() + 6) % 7)); return y.getTime(); }, w0 = ws(b);
      for (let i = 1; i <= 7 * n + 7 && !out; i++) { const c = D(from); c.setUTCDate(c.getUTCDate() + i); if (days.includes(c.getUTCDay()) && Math.round((ws(c) - w0) / 6048e5) % n === 0) out = c; } }
    else { const add = rule.f === 'monthly' ? n : 12 * n, day = rule.a || +from.slice(8, 10), y = b.getUTCFullYear(), m = b.getUTCMonth() + add, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); out = new Date(Date.UTC(y, m, Math.min(day, last))); }
    if (!out) return null; const s = out.toISOString().slice(0, 10); return rule.end && s > rule.end ? null : s;
  }
  window.GXREP = { html, bind, read, label, chip, next, fmt };
})();
