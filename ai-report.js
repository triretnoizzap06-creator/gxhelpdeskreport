/* AI Report — shortcut ke CSO Workspace (?tab=aireport).
   - Tab "Reports": laporan AI dari CSO Workspace (read-only, disinkron otomatis), font besar & mudah dibaca, ada tombol buka room chat.
   - Tab "New report": isi di sini (termasuk link room chat) → Copy & Open CSO Workspace, tinggal paste & Send.
   Dashboard TIDAK menulis ke CSO Workspace secara otomatis. */
(function () {
  const CSO = 'https://cso-workspace.dps.globalxtreme.net/?tab=aireport';
  const CAT = { wrong_info: 'Wrong information', no_handover: 'Not passed to a human', closed_early: 'Chat closed too early', wrong_customer: 'Wrong customer / ID', ticket_schedule: 'Ticket / schedule problem', others: 'Others' };
  const STA = { new: ['Not answered yet', '#B45309', '#FEF3C7'], with_tl: ['With Team Leader', '#1D4ED8', '#DBEAFE'], with_manager: ['With Manager', '#6D28D9', '#EDE9FE'], investigating: ['Investigating', '#B45309', '#FEF3C7'], answered: ['Answered', '#15803D', '#DCFCE7'], fixed: ['Fixed', '#0F766E', '#CCFBF1'], not_ai: ['Not an AI issue', '#52525B', '#F4F4F5'] };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tp = s => { const t = Date.parse(String(s || '').replace(' ', 'T')); return isNaN(t) ? 0 : t; };
  const fd = s => { const t = tp(s); return t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Makassar' }) : ''; };
  const URLX = /https?:\/\/[^\s<>"')]+/g;
  const links = t => [...new Set(String(t || '').match(URLX) || [])];
  const linkify = t => esc(t).replace(/https?:\/\/[^\s<>"')]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.length > 60 ? u.slice(0, 57) + '…' : u}</a>`);
  const api = async body => { try { const r = await fetch('/api/todo?aireport=1', body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store', credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); return r.ok ? j : { error: j.detail || j.error || r.status }; } catch (e) { return { error: 'offline' }; } };
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) { } a.remove(); return ok; } };

  const css = `
.air-ov{position:fixed;inset:0;z-index:9000;background:rgba(15,15,20,.45);display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:28px 14px}
.air{width:min(860px,100%);background:#fff;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.25);font-size:16px;line-height:1.65;color:#1D1D1F}
.air *{box-sizing:border-box}
.air-hd{display:flex;align-items:center;gap:10px;padding:18px 22px;border-bottom:1px solid #E5E5EA;position:sticky;top:0;background:#fff;border-radius:20px 20px 0 0;z-index:2;flex-wrap:wrap}
.air-hd h2{margin:0;font-size:21px;flex:1;min-width:160px}
.air-tabs{display:flex;gap:4px;background:#F4F4F5;border-radius:999px;padding:4px}
.air-tabs button{border:0;background:transparent;border-radius:999px;padding:7px 16px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;color:#52525B}
.air-tabs button.on{background:#1D1D1F;color:#fff}
.air-x{border:0;background:#F4F4F5;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer}
.air-bd{padding:18px 22px 26px}
.air-a{display:inline-flex;align-items:center;gap:6px;border:1px solid #E5E5EA;background:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;color:inherit;text-decoration:none;white-space:nowrap}
.air-a.pri{background:#1D1D1F;color:#fff;border-color:#1D1D1F}
.air-a.y{background:#F5C518;border-color:#F5C518;color:#1D1D1F}
.air-f{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.air-f input,.air-f select{font:inherit;font-size:15px;border:1px solid #D4D4D8;border-radius:10px;padding:9px 12px;background:#fff;min-width:0}
.air-f input{flex:1 1 220px}
.air-meta{font-size:14px;color:#6E6E73;margin:0 0 14px}
.air-c{border:1px solid #E5E5EA;border-radius:16px;padding:16px 18px;margin:0 0 12px}
.air-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px}
.air-top b{font-size:16px}
.air-pill{font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px}
.air-cat{font-size:13px;font-weight:600;color:#3F3F46;background:#F4F4F5;border-radius:999px;padding:3px 10px}
.air-code{margin-left:auto;font-size:13px;color:#6E6E73;font-variant-numeric:tabular-nums}
.air-tx{white-space:pre-wrap;word-break:break-word;font-size:16px}
.air-tx.clip{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.air-ans{margin:12px 0 0;background:#F0FDF4;border-left:4px solid #16A34A;border-radius:10px;padding:10px 14px}
.air-ans h4{margin:0 0 4px;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#15803D}
.air-by{font-size:14px;color:#6E6E73;margin:10px 0 0}
.air-ft{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
.air-more{border:0;background:none;color:#0E7490;font:inherit;font-size:14px;font-weight:600;cursor:pointer;padding:4px 0}
.air-tx a,.air-ans a{color:#0E7490}
.air-lb{display:block;font-weight:700;font-size:15px;margin:14px 0 6px}
.air-lb small{font-weight:500;color:#6E6E73}
.air-in{width:100%;font:inherit;font-size:16px;border:1px solid #D4D4D8;border-radius:12px;padding:11px 13px;background:#fff}
textarea.air-in{min-height:140px;resize:vertical}
.air-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:620px){.air-row{grid-template-columns:1fr}.air-hd,.air-bd{padding-left:16px;padding-right:16px}}
.air-note{background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px 14px;font-size:14.5px;margin:16px 0 0}
.air-emp{text-align:center;color:#6E6E73;padding:30px 10px}
.air-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1D1D1F;color:#fff;padding:10px 18px;border-radius:12px;font-size:15px;z-index:9100}
`;
  let st = { tab: 'list', items: [], syncedAt: null, q: '', cat: '', sta: '', loaded: false, err: '', open: {}, draft: { cat: '', what: '', room: '', loc: '', contact: '' } };
  let ov = null;
  const toast = m => { const t = document.createElement('div'); t.className = 'air-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };

  function listHTML() {
    if (!st.loaded) return '<div class="air-emp">Loading reports…</div>';
    if (st.err) return `<div class="air-emp">Couldn't load reports (${esc(st.err)}).<br><a class="air-a" style="margin-top:12px" href="${CSO}" target="_blank" rel="noopener">Open in CSO Workspace ↗</a></div>`;
    const q = st.q.trim().toLowerCase();
    const L = st.items.filter(x => (!st.cat || x.category === st.cat) && (!st.sta || x.status === st.sta) && (!q || [x.code, x.issue, x.feedback, x.reporter, x.division, x.location_id, x.category_note].join(' ').toLowerCase().includes(q)));
    const f = `<div class="air-f"><input id="airQ" placeholder="Search problem, answer, Location ID, reporter…" value="${esc(st.q)}">
      <select id="airCat"><option value="">All categories</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}"${st.cat === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <select id="airSta"><option value="">All statuses</option>${Object.entries(STA).map(([k, v]) => `<option value="${k}"${st.sta === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></div>
      <p class="air-meta">${L.length} report${L.length === 1 ? '' : 's'}${st.syncedAt ? ' · synced from CSO Workspace ' + fd(st.syncedAt) + ' ' + new Date(tp(st.syncedAt)).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }) + ' WITA' : ''}</p>`;
    if (!st.items.length) return f + `<div class="air-emp">No reports synced yet. They are pulled from CSO Workspace twice a day.<br><a class="air-a" style="margin-top:12px" href="${CSO}" target="_blank" rel="noopener">Open in CSO Workspace ↗</a></div>`;
    if (!L.length) return f + '<div class="air-emp">No reports match this filter.</div>';
    return f + L.map(x => {
      const s = STA[x.status] || [x.status || '—', '#52525B', '#F4F4F5'], lk = links(x.issue + ' ' + (x.room || '')), long = String(x.issue || '').length > 420 || String(x.issue || '').split('\n').length > 5, op = st.open[x.code];
      const cat = (CAT[x.category] || x.category || '') + (x.category === 'others' && x.category_note && x.category_note !== 'From sheet' ? ': ' + x.category_note : '');
      return `<div class="air-c"><div class="air-top"><b>${esc(fd(x.created_at))}</b><span class="air-pill" style="color:${s[1]};background:${s[2]}">${esc(s[0])}</span><span class="air-cat">${esc(cat)}</span><span class="air-code">${esc(x.code)}</span></div>
        <div class="air-tx${long && !op ? ' clip' : ''}">${linkify(x.issue)}</div>${long ? `<button class="air-more" data-more="${esc(x.code)}">${op ? 'Show less' : 'Show more'}</button>` : ''}
        ${x.feedback ? `<div class="air-ans"><h4>Answer</h4><div class="air-tx">${linkify(x.feedback)}</div></div>` : ''}
        <p class="air-by">${esc([x.reporter, x.division, x.location_id].filter(Boolean).join(' · '))}</p>
        <div class="air-ft">${lk.map((u, i) => `<a class="air-a y" href="${esc(u)}" target="_blank" rel="noopener">Open room chat${lk.length > 1 ? ' ' + (i + 1) : ''} ↗</a>`).join('')}<a class="air-a" href="${CSO}" target="_blank" rel="noopener">View in CSO Workspace ↗</a></div></div>`;
    }).join('');
  }
  function newHTML() {
    const d = st.draft;
    return `<label class="air-lb">Category *</label><select class="air-in" id="dCat"><option value="">Choose…</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}"${d.cat === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <label class="air-lb">What went wrong? *</label><textarea class="air-in" id="dWhat" placeholder="What did the customer ask, what did the AI answer, and what should it have been?">${esc(d.what)}</textarea>
      <label class="air-lb">Room chat link * <small>(Qiscus room URL)</small></label><input class="air-in" id="dRoom" placeholder="https://…" value="${esc(d.room)}">
      <div class="air-row"><div><label class="air-lb">Location ID</label><input class="air-in" id="dLoc" value="${esc(d.loc)}"></div><div><label class="air-lb">Customer contact <small>(optional)</small></label><input class="air-in" id="dCon" value="${esc(d.contact)}"></div></div>
      <div class="air-ft" style="margin-top:18px"><button class="air-a pri" id="dGo">Copy &amp; open CSO Workspace ↗</button><button class="air-a" id="dClr">Clear</button></div>
      <div class="air-note">The report is sent from <b>CSO Workspace</b>. Clicking the button copies the text (room chat link included) and opens AI Report there: press <b>+ New report</b>, choose the same category, paste into <b>What went wrong?</b>, fill Location ID, then <b>Send to the Manager</b>. It shows up here after the next sync.</div>`;
  }
  function render() {
    if (!ov) return;
    ov.querySelector('.air-tabs').innerHTML = `<button data-t="list" class="${st.tab === 'list' ? 'on' : ''}">Reports</button><button data-t="new" class="${st.tab === 'new' ? 'on' : ''}">＋ New report</button>`;
    const bd = ov.querySelector('.air-bd'); bd.innerHTML = st.tab === 'list' ? listHTML() : newHTML();
    if (st.tab === 'list') {
      const q = bd.querySelector('#airQ'); if (q) q.oninput = e => { st.q = e.target.value; const p = e.target.selectionStart; render(); const n = ov.querySelector('#airQ'); n.focus(); n.setSelectionRange(p, p); };
      const c = bd.querySelector('#airCat'); if (c) c.onchange = e => { st.cat = e.target.value; render(); };
      const s = bd.querySelector('#airSta'); if (s) s.onchange = e => { st.sta = e.target.value; render(); };
      bd.querySelectorAll('[data-more]').forEach(b => b.onclick = () => { st.open[b.dataset.more] = !st.open[b.dataset.more]; render(); });
    } else {
      const sync = () => { const d = st.draft; d.cat = bd.querySelector('#dCat').value; d.what = bd.querySelector('#dWhat').value; d.room = bd.querySelector('#dRoom').value.trim(); d.loc = bd.querySelector('#dLoc').value.trim(); d.contact = bd.querySelector('#dCon').value.trim(); try { localStorage.setItem('gx-air-draft', JSON.stringify(d)); } catch (e) { } };
      bd.querySelectorAll('.air-in').forEach(i => i.oninput = sync);
      bd.querySelector('#dClr').onclick = () => { st.draft = { cat: '', what: '', room: '', loc: '', contact: '' }; try { localStorage.removeItem('gx-air-draft'); } catch (e) { } render(); };
      bd.querySelector('#dGo').onclick = async () => {
        sync(); const d = st.draft;
        if (!d.cat || !d.what.trim()) return toast('Fill Category and What went wrong first');
        if (!/^https?:\/\//i.test(d.room)) return toast('Paste the room chat link (starts with https://)');
        const txt = d.what.trim() + '\n\nRoom chat: ' + d.room + (d.loc ? '\nLocation ID: ' + d.loc : '') + (d.contact ? '\nCP: ' + d.contact : '');
        const ok = await copy(txt); window.open(CSO, '_blank', 'noopener');
        toast(ok ? 'Copied — paste it in CSO Workspace (' + CAT[d.cat] + ')' : 'Copy failed — select the text manually');
      };
    }
  }
  async function load() { st.loaded = false; st.err = ''; render(); const j = await api(); st.loaded = true; if (j.error) st.err = String(j.error); else { st.items = j.items || []; st.syncedAt = j.syncedAt || null; } render(); }
  function close() { if (ov) { ov.remove(); ov = null; document.body.style.overflow = ''; } }
  function open(opt = {}) {
    if (!document.getElementById('air-css')) { const s = document.createElement('style'); s.id = 'air-css'; s.textContent = css; document.head.appendChild(s); }
    try { const d = JSON.parse(localStorage.getItem('gx-air-draft') || 'null'); if (d) st.draft = Object.assign(st.draft, d); } catch (e) { }
    st.tab = opt.tab || 'list';
    ov = document.createElement('div'); ov.className = 'air-ov no-gxi';
    ov.innerHTML = `<div class="air" role="dialog" aria-label="AI Report"><div class="air-hd"><h2>AI Report</h2><div class="air-tabs"></div><a class="air-a" href="${CSO}" target="_blank" rel="noopener">CSO Workspace ↗</a><button class="air-x" aria-label="Close">✕</button></div><div class="air-bd"></div></div>`;
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('.air-x').onclick = close;
    ov.querySelector('.air-tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { st.tab = b.dataset.t; render(); } });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    load();
  }
  window.AIReport = { open, close };
})();
