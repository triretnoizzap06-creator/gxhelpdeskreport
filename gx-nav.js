/* All-dashboards switcher: a ⊞ button in the top-right corner of every page.
   Opens a panel with every card from the Home page, so you can jump anywhere without going back first. */
(function () {
  if (window.__gxNav) return; window.__gxNav = 1;
  const MENUS = [
    ['Helpdesk Management', [
      ['📊', 'Helpdesk Report', 'Aftersales', '/helpdesk-report', 1],
      ['⭐', 'Helpdesk Performance Report', 'Best Employee', '/helpdesk-performance', 1],
      ['👥', 'Helpdesk Employee Directory', 'Helpdesk', '/helpdesk-directory', 1],
      ['✅', 'Personal To-Do List', 'SPV', '/spv#todo', 1],
      ['📈', 'Management Report', 'Reporting to Head', '/spv#h1', 1]]],
    ['Team Dashboard', [
      ['🎧', 'Dashboard Helpdesk', 'To-do list Helpdesk', '/dashboard-helpdesk'],
      ['💼', 'Dashboard Account Manager', 'To-do list AM VIP', '/dashboard-am'],
      ['💎', 'Dashboard VIP', 'Masterlist · Billing 25 · DIA', '/dashboard-vip'],
      ['📅', 'Shift Schedule', 'Helpdesk & AM', '/schedule'],
      ['📘', 'Knowledge Base', 'SOP · Quiz', '/knowledge-base']]]];
  /* static preview (…/page.html) → map routes to files */
  const PREV = /\.html$/i.test(location.pathname);
  const RT = { '/': 'index.html', '/helpdesk-report': 'helpdesk-report.html', '/helpdesk-performance': 'helpdesk-performance.html', '/helpdesk-directory': 'helpdesk-directory.html', '/spv': 'spv.html', '/dashboard-helpdesk': 'team.html?t=hd', '/dashboard-am': 'team.html?t=am', '/dashboard-vip': 'vip.html', '/schedule': 'schedule.html', '/knowledge-base': 'kb.html' };
  const url = h => { if (!PREV) return h; const [p, hash] = h.split('#'); return (RT[p] || p.replace(/^\//, '') + '.html') + (hash ? '#' + hash : ''); };
  const here = h => { const p = h.split('#')[0]; if (PREV) { const f = url(p).split('?')[0], q = url(p).split('?')[1]; return location.pathname.endsWith('/' + f) && (!q || location.search.includes(q.split('=')[1])); } return location.pathname.replace(/\/$/, '') === p; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = `.gxnav{position:relative;display:inline-flex;margin-left:8px;flex:none;z-index:70}
.gxnav>button{width:38px;height:38px;border-radius:11px;border:1px solid #E5E5EA;background:#fff;display:grid;place-items:center;cursor:pointer;padding:0;color:#1D1D1F}
.gxnav>button:hover,.gxnav>button[aria-expanded="true"]{background:#F4F4F5}.gxnav>button svg{width:18px;height:18px;fill:currentColor}
.gxnav.fx{position:fixed;top:12px;right:12px}
.gxnav .gxn-p{position:absolute;right:0;top:46px;width:min(560px,calc(100vw - 24px));max-height:78vh;overflow:auto;background:#fff;color:#1D1D1F;border:1px solid #E5E5EA;border-radius:18px;box-shadow:0 22px 60px rgba(0,0,0,.2);padding:14px;text-align:left;font:14px/1.35 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
.gxnav .gxn-h{display:flex;align-items:center;gap:8px;margin:2px 4px 10px}.gxnav .gxn-h b{font-size:16px}.gxnav .gxn-h a{margin-left:auto;font-size:12.5px;font-weight:700;color:#1D4ED8;text-decoration:none}
.gxnav .gxn-s{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6E6E73;margin:10px 4px 6px}
.gxnav .gxn-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.gxnav .gxn-g a{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid #EDEDF0;border-radius:14px;text-decoration:none;color:inherit;background:#FAFAFB}
.gxnav .gxn-g a:hover{border-color:#F5C518;background:#FFFBEB}.gxnav .gxn-g a.on{border-color:#1D1D1F;background:#fff}
.gxnav .gxn-t{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:14px 4px 2px;padding-top:12px;border-top:1px solid #EDEDF0;font-size:12.5px;color:#6E6E73}.gxnav .gxn-t b{color:#1D1D1F;margin-right:4px}.gxnav .gxn-t button{border:1px solid #E5E5EA;background:#fff;border-radius:999px;padding:5px 11px;font:600 12.5px inherit;font-family:inherit;cursor:pointer}.gxnav .gxn-t button[aria-pressed="true"]{background:#1D1D1F;color:#fff;border-color:#1D1D1F}
.gxnav .gxn-g i{font-style:normal;font-size:20px;line-height:1.1;flex:none}.gxnav .gxn-g b{display:block;font-size:13px}.gxnav .gxn-g small{display:block;color:#6E6E73;font-size:11.5px;margin-top:2px}
@media print{.gxnav{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const box = document.createElement('div'); box.className = 'gxnav';
  box.innerHTML = `<button type="button" aria-label="All dashboards" title="All dashboards" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg></button>
    <div class="gxn-p" hidden role="menu"><div class="gxn-h"><b>All Dashboards</b><a href="${esc(url('/'))}">⌂ Home</a></div>
    ${MENUS.map(([sec, L]) => `<div class="gxn-s">${esc(sec)}</div><div class="gxn-g">${L.map(([ic, n, sub, h, lock]) => `<a role="menuitem" href="${esc(url(h))}" class="${here(h) ? 'on' : ''}"><i>${ic}</i><span><b>${esc(n)}${lock ? ' 🔒' : ''}</b><small>${esc(sub)}</small></span></a>`).join('')}</div>`).join('')}</div>`;
  /* 🎨 seasonal theme (gx-theme.js) + picker */
  if (!window.__gxTheme) { const sc = document.createElement('script'); sc.src = (PREV ? '' : '/') + 'gx-theme.js'; sc.defer = true; document.head.appendChild(sc); }
  const tp = document.createElement('div'); tp.className = 'gxn-t'; tp.innerHTML = '<b>🎨 Theme</b><select aria-label="Theme" style="border:1px solid #E5E5EA;border-radius:999px;padding:5px 10px;font:600 12.5px inherit;font-family:inherit;background:#fff"></select><span style="flex-basis:100%;font-size:11.5px">Auto = tema otomatis tiap hari besar (Natal 16–28 Des, New Year 29 Des–1 Jan, 17-an 10–17 Agu, Lebaran H-7…H+7, lainnya pas harinya) + ulang tahun tim. Pilihan hanya untuk browser ini.</span>';
  box.querySelector('.gxn-p').appendChild(tp);
  const sel = tp.querySelector('select');
  const tpaint = () => { if (!window.GXTHEME) return; if (!sel.options.length) sel.innerHTML = [['auto', 'Auto'], ...GXTHEME.list(), ['off', 'Off']].map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join(''); sel.value = GXTHEME.get(); };
  sel.addEventListener('change', () => { if (window.GXTHEME) GXTHEME.set(sel.value); });
  const mount = () => { const h = document.querySelector('header.top, header.bar, body > header');
    if (h) h.appendChild(box); else { box.classList.add('fx'); document.body.appendChild(box); } };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  const btn = box.querySelector('button'), pan = box.querySelector('.gxn-p');
  const set = o => { pan.hidden = !o; btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(pan.hidden); tpaint(); });
  pan.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; const u = new URL(a.href, location.href); if (u.pathname === location.pathname && u.search === location.search && u.hash) { set(false); if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent('hashchange')); } });
  document.addEventListener('click', e => { if (!pan.hidden && !box.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) { set(false); btn.focus(); } });
  /* 🔄 "Dashboard updated — Refresh": cek versi deploy tiap 2 menit; kalau berubah sejak halaman dibuka, tampilkan banner (tidak reload otomatis supaya ketikan tidak hilang) */
  if (!PREV) { let v0 = null, shown = false;
    const chk = async () => { if (shown || document.hidden) return; try { const r = await fetch('/api/todo?ver=1', { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()).v; if (!v) return; if (v0 == null) { v0 = v; return; } if (v !== v0) show(); } catch (e) {} };
    const show = () => { shown = true; const st2 = document.createElement('style'); st2.textContent = `.gxupd{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483646;display:flex;align-items:center;gap:12px;background:#1D1D1F;color:#fff;border-radius:999px;padding:10px 10px 10px 18px;box-shadow:0 14px 40px rgba(0,0,0,.3);font:600 13.5px/1.3 Inter,-apple-system,sans-serif;max-width:calc(100vw - 24px)}.gxupd button{border:0;border-radius:999px;padding:8px 14px;font:700 13px Inter,-apple-system,sans-serif;cursor:pointer}.gxupd .r{background:#F5C518;color:#111}.gxupd .x{background:transparent;color:#A1A1AA;padding:8px}`; document.head.appendChild(st2);
      const b = document.createElement('div'); b.className = 'gxupd'; b.setAttribute('role', 'status'); b.innerHTML = '<span>🔄 Dashboard telah diperbarui — refresh untuk melihat versi terbaru.</span><button type="button" class="r">Refresh</button><button type="button" class="x" aria-label="Nanti">✕</button>';
      b.querySelector('.r').onclick = () => location.reload(); b.querySelector('.x').onclick = () => b.remove(); document.body.appendChild(b); };
    chk(); setInterval(chk, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); }); }
})();
