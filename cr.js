/* Improvement boards (GX Connect Improvement · TMRW Labs Improvement) — tickets for the software team.
   GXCR.mount(el, { spv: true, board: 'gx'|'tmrw' })   → Helpdesk Management: add / edit / status / priority / images / comments
   GXCR.mount(el, { key: '…', board })                 → /tickets viewer: read + comment only
   Data: /api/todo?cr=<board> (GET board, POST ops), images: /api/todo?cr=<board>&img=<id>. */
(function () {
  const ST = [['PROGRESS', 'In Progress', '#B45309', '#FEF3C7'], ['NOT_STARTED', 'Not Started', '#B91C1C', '#FEE2E2'], ['HOLD', 'Hold', '#4B5563', '#E5E7EB'], ['DONE', 'Done', '#15803D', '#DCFCE7']];
  const PR = [['HIGH', 'High', '#B91C1C', '#FEE2E2'], ['NORMAL', 'Normal', '#1D4ED8', '#DBEAFE'], ['LOW', 'Low', '#4B5563', '#F3F4F6']], PRL = Object.fromEntries(PR.map(p => [p[0], p]));
  const normS = s => s === 'SOLVED' ? 'DONE' : s === 'PLAN' ? 'NOT_STARTED' : s;
  const STL = Object.fromEntries(ST.map(s => [s[0], s]));
  const css = `.cr,.cr-md,.cr-toast{--c-ink:#1D1D1F;--c-mut:#6E6E73;--c-line:#E5E5EA;--c-card:#fff;--c-soft:#F4F4F5}.cr-md button{font-family:inherit}
.cr{color:var(--c-ink);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
.cr *{box-sizing:border-box}.cr button{font-family:inherit;color:inherit}
.cr-hd{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px}.cr-hd h2{margin:0;font-size:20px;letter-spacing:-.01em}.cr-hd p{margin:3px 0 0;color:var(--c-mut);font-size:13px}.cr-sp{flex:1}
.cr-b{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--c-line);background:var(--c-card);border-radius:9px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;text-decoration:none}
.cr-b.pri{background:#F5C518;border-color:#F5C518;color:#111}.cr-b.dk{background:var(--c-ink);border-color:var(--c-ink);color:#fff}.cr-b.sm{padding:5px 9px;font-size:12px}.cr-b.red{color:#C62828}
.cr-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.cr-chip{border:1px solid var(--c-line);background:var(--c-card);border-radius:999px;padding:6px 13px;font-size:13px;font-weight:600;cursor:pointer}.cr-chip[aria-pressed="true"]{background:var(--c-ink);color:#fff;border-color:var(--c-ink)}.cr-chip b{font-weight:800;margin-left:4px}
.cr-q{border:1px solid var(--c-line);border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;min-width:200px;background:var(--c-card)}
.cr-grp{margin-bottom:18px}.cr-gh{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--c-mut);margin:0 0 8px}
.cr-list{background:var(--c-card);border:1px solid var(--c-line);border-radius:14px;overflow:hidden}
.cr-row{display:grid;grid-template-columns:24px 1fr auto;gap:12px;align-items:center;width:100%;text-align:left;border:0;border-top:1px solid var(--c-line);background:none;padding:12px 14px;cursor:pointer}.cr-row:first-child{border-top:0}.cr-row:hover{background:var(--c-soft)}
.cr-no{font-size:12px;font-weight:800;color:var(--c-mut);font-variant-numeric:tabular-nums}.cr-tt{font-weight:700;font-size:14px}.cr-pv{color:var(--c-mut);font-size:12.5px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:680px}
.cr-meta{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--c-mut);white-space:nowrap}
.cr-pill{display:inline-block;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800;white-space:nowrap}
.cr-new{background:#0A84FF;color:#fff;border-radius:999px;padding:1px 7px;font-size:10.5px;font-weight:800;margin-left:6px;vertical-align:2px}
.cr-empty{padding:18px;color:var(--c-mut);font-size:13px}
.cr-md{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.4);display:flex;align-items:flex-start;justify-content:center;padding:32px 14px;overflow:auto}
.cr-mb{width:100%;max-width:820px;background:#fff;color:#1D1D1F;border-radius:18px;padding:20px 22px;box-shadow:0 30px 80px rgba(0,0,0,.3)}
.cr-mh{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px}.cr-mh h3{margin:0;font-size:19px;line-height:1.3;flex:1}.cr-x{border:0;background:#F2F2F7;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;flex:none}
.cr-seg{display:inline-flex;border:1px solid #E5E5EA;border-radius:10px;overflow:hidden}.cr-seg button{border:0;background:#fff;padding:7px 12px;font-size:13px;font-weight:700;cursor:pointer}.cr-seg button+button{border-left:1px solid #E5E5EA}
.cr-lab{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6E6E73;margin:16px 0 6px}
.cr-body{white-space:pre-wrap;font-size:14px;line-height:1.55;background:#FAFAFA;border:1px solid #EEE;border-radius:12px;padding:12px 14px}
.cr-in,.cr-ta{width:100%;border:1px solid #E5E5EA;border-radius:10px;padding:9px 11px;font:inherit;font-size:14px;background:#fff;color:#1D1D1F}.cr-ta{min-height:140px;line-height:1.5;resize:vertical}
.cr-imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.cr-im{position:relative;border:1px solid #E5E5EA;border-radius:10px;overflow:hidden;background:#F4F4F5;aspect-ratio:4/3;cursor:zoom-in}.cr-im img{width:100%;height:100%;object-fit:cover;display:block}
.cr-im button{position:absolute;top:6px;right:6px;border:0;background:rgba(0,0,0,.6);color:#fff;border-radius:50%;width:26px;height:26px;cursor:pointer}
.cr-add{border:1.5px dashed #C7C7CC;border-radius:10px;display:grid;place-items:center;text-align:center;font-size:12.5px;color:#6E6E73;cursor:pointer;aspect-ratio:4/3;padding:8px}
.cr-cm{display:flex;gap:10px;padding:10px 0;border-top:1px solid #F2F2F4}.cr-cm:first-child{border-top:0}
.cr-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:#E0E7FF;color:#3730A3}.cr-av.me{background:#FEF3C7;color:#92400E}
.cr-cm b{font-size:13.5px}.cr-cm time{color:#8E8E93;font-size:12px;margin-left:6px}.cr-cm .t{white-space:pre-wrap;font-size:14px;margin-top:2px;line-height:1.45}.cr-cm .src{font-size:11px;color:#8E8E93;margin-left:6px}
.cr-cbox{display:grid;gap:8px;margin-top:8px}.cr-cbox textarea{min-height:70px}
.cr-row2{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cr-zoom{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.85);display:grid;place-items:center;padding:20px;cursor:zoom-out}.cr-zoom img{max-width:100%;max-height:100%;border-radius:8px}
.cr-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1D1D1F;color:#fff;padding:10px 16px;border-radius:999px;font-size:13px;z-index:95}
@media (max-width:640px){.cr-row{grid-template-columns:22px 1fr}.cr-meta{grid-column:2}.cr-q{min-width:0;flex:1}.cr-mb{padding:16px}}`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* **bold** (from Ctrl/⌘+B in the editor) → <b> */
  const rich = s => esc(s).replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<b>$1</b>');
  const plainTx = s => String(s == null ? '' : s).replace(/\*\*/g, '');
  const fmt = t => t ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' }) : '';
  const fmtS = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Makassar' }) : '';
  const ppill = p => { const x = PRL[p] || PRL.NORMAL; return `<span class="cr-pill" style="color:${x[2]};background:${x[3]};font-weight:700">${x[1]}</span>`; };
  const pill = s => { const x = STL[normS(s)] || STL.NOT_STARTED; return `<span class="cr-pill" style="color:${x[2]};background:${x[3]}">${x[1]}</span>`; };
  const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  function toast(m) { const t = document.createElement('div'); t.className = 'cr-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  /* resize an image file / blob to JPEG (max 1600px) before upload */
  const shrink = f => new Promise((res, rej) => { const u = URL.createObjectURL(f), I = new Image(); I.onload = () => { const s = Math.min(1, 1600 / Math.max(I.naturalWidth, I.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(I.naturalWidth * s); c.height = Math.round(I.naturalHeight * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(I, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res({ data: c.toDataURL('image/jpeg', .82), w: c.width, h: c.height }); }; I.onerror = () => rej(new Error('Not an image')); I.src = u; });

  function mount(root, opt) {
    if (!document.getElementById('cr-css')) { const st = document.createElement('style'); st.id = 'cr-css'; st.textContent = css; document.head.appendChild(st); }
    const SPV = !!opt.spv, KEY = opt.key || '', BID = opt.board === 'tmrw' ? 'tmrw' : 'gx', Q = (KEY ? '&k=' + encodeURIComponent(KEY) : ''), CRQ = '/api/todo?cr=' + BID;
    const S = { board: null, f: 'ALL', q: '', open: null, imgs: {} };
    let seenAt = ''; try { seenAt = localStorage.getItem('gx-cr-seen-' + BID + (SPV ? '-spv' : '-v')) || ''; } catch (e) {}
    root.classList.add('cr'); root.innerHTML = '<div class="cr-empty">Loading tickets…</div>';
    const api = async (body) => { const r = await fetch(CRQ + Q, body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store', credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.detail || j.error || ('Error ' + r.status)); return j; };
    const img = async id => { if (S.imgs[id]) return S.imgs[id]; const r = await fetch(CRQ + '&img=' + encodeURIComponent(id) + Q, { credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); return (S.imgs[id] = j.data || ''); };
    const lastAct = t => (t.comments || []).reduce((a, c) => c.at > a ? c.at : a, t.updated_at || t.at || '');
    const isNew = t => (t.comments || []).some(c => c.src !== 'gdoc' && c.at > seenAt && (SPV ? !c.spv : c.spv));
    function list() {
      const B = S.board || { tickets: [] }, T = (B.tickets || []).map(t => (t.status = normS(t.status), t)), q = S.q.toLowerCase(), PO = { HIGH: 0, NORMAL: 1, LOW: 2 };
      const cnt = k => T.filter(t => t.status === k).length;
      const pass = t => (S.f === 'ALL' || t.status === S.f) && (!q || (t.title + ' ' + t.body + ' ' + (t.comments || []).map(c => c.text).join(' ')).toLowerCase().includes(q) || String(t.no) === q.replace('#', ''));
      const groups = ST.map(([k, lab, fg]) => { const L = T.filter(t => t.status === k && pass(t)).sort((a, b) => k === 'DONE' ? String(lastAct(b)).localeCompare(String(lastAct(a))) : (PO[a.priority] ?? 1) - (PO[b.priority] ?? 1) || a.no - b.no); if (!L.length) return '';
        return `<section class="cr-grp"><div class="cr-gh"><span style="width:9px;height:9px;border-radius:50%;background:${fg}"></span>${lab} · ${L.length}</div><div class="cr-list">${L.map((t, ix) => { const c = (t.comments || []), lc = c[c.length - 1];
          return `<button class="cr-row" type="button" data-t="${esc(t.id)}"><span class="cr-no">${ix + 1}</span><span><div class="cr-tt">${esc(t.title)}${isNew(t) ? '<span class="cr-new">NEW</span>' : ''}</div><div class="cr-pv">${esc(plainTx(lc ? lc.by + ': ' + lc.text : String(t.body || '').split('\n').find(Boolean) || ''))}</div></span>
            <span class="cr-meta">${(t.imgs || []).length ? '🖼 ' + t.imgs.length : ''}${c.length ? '<span>💬 ' + c.length + '</span>' : ''}<span>${fmtS(lastAct(t))}</span>${t.priority === 'HIGH' ? ppill('HIGH') : ''}${pill(t.status)}</span></button>`; }).join('')}</div></section>`; }).join('');
      root.innerHTML = `<div class="cr-hd"><div><h2>${esc(B.title || 'Improvement')}</h2><p>${esc(B.to ? 'To: ' + B.to : '')}${B.to ? ' · ' : ''}${T.length} tickets${SPV ? '' : ' · you can read and comment'}</p></div><span class="cr-sp"></span>
        ${SPV ? `<button class="cr-b" type="button" data-cr-link>🔗 Copy Viewer Link</button><a class="cr-b" data-cr-open target="_blank" rel="noopener" href="/tickets?b=${BID}&k=${esc(B.key || '')}">Open Viewer ↗</a><button class="cr-b pri" type="button" data-cr-add>+ New Request</button>` : ''}</div>
        <div class="cr-bar">${[['ALL', 'All', T.length], ...ST.map(s => [s[0], s[1], cnt(s[0])])].map(([k, l, n]) => `<button class="cr-chip" type="button" data-f="${k}" aria-pressed="${S.f === k}">${l}<b>${n}</b></button>`).join('')}<span class="cr-sp"></span><input class="cr-q" type="search" placeholder="Search tickets…" value="${esc(S.q)}" aria-label="Search tickets"></div>
        ${groups || '<div class="cr-list"><div class="cr-empty">No tickets match.</div></div>'}`;
    }
    async function load() { try { const j = await api(); S.board = j.board; list(); if (S.open) detail(S.open, true); } catch (e) { root.innerHTML = `<div class="cr-empty">${esc(e.message)}</div>`; } }
    function markSeen() { try { const t = new Date().toISOString(); localStorage.setItem('gx-cr-seen-' + BID + (SPV ? '-spv' : '-v'), t); } catch (e) {} }

    let MD = null;
    function detail(id, keep) {
      const t = (S.board.tickets || []).find(x => x.id === id); if (!t) { if (MD) MD.remove(); MD = null; S.open = null; return; }
      S.open = id; const draft = keep && MD ? (MD.querySelector('[data-cbox]') || {}).value : '';
      if (!MD) { MD = document.createElement('div'); MD.className = 'cr-md'; document.body.appendChild(MD); MD.addEventListener('click', onMd); MD.addEventListener('paste', onPaste); }
      let name = ''; try { name = localStorage.getItem('gx-cr-name') || ''; } catch (e) {}
      MD.innerHTML = `<div class="cr-mb" role="dialog" aria-modal="true" aria-label="${esc(t.title)}"><div class="cr-mh"><h3>${esc(t.title)}</h3>${ppill(t.priority)}${pill(t.status)}<button class="cr-x" type="button" data-close aria-label="Close">✕</button></div>
        <div style="font-size:12px;color:#8E8E93">Created ${fmt(t.at)}${t.solvedAt ? ' · solved ' + fmt(t.solvedAt) : ''}</div>
        ${SPV ? `<div class="cr-row2" style="gap:18px;align-items:flex-end"><div><div class="cr-lab">Status</div><div class="cr-seg">${['NOT_STARTED', 'HOLD', 'PROGRESS', 'DONE'].map(x => STL[x]).map(([k, l, fg, bg]) => `<button type="button" data-st="${k}" style="${normS(t.status) === k ? `background:${bg};color:${fg}` : ''}">${l}</button>`).join('')}</div></div>
          <div><div class="cr-lab">Priority</div><div class="cr-seg">${PR.map(([k, l, fg, bg]) => `<button type="button" data-pr="${k}" style="${(t.priority || 'NORMAL') === k ? `background:${bg};color:${fg}` : ''}">${l}</button>`).join('')}</div></div></div>
          <div class="cr-lab">Title</div><input class="cr-in" data-ti value="${esc(t.title)}" maxlength="200">
          <div class="cr-lab">Details (current · request · purpose)</div><textarea class="cr-ta" data-bo maxlength="8000">${esc(t.body)}</textarea>
          <div class="cr-row2" style="margin-top:8px"><button class="cr-b dk sm" type="button" data-save>Save Changes</button><span class="cr-sp"></span><button class="cr-b sm red" type="button" data-del>Delete Ticket</button></div>`
        : (t.body ? `<div class="cr-lab">Details</div><div class="cr-body">${rich(t.body)}</div>` : '')}
        <div class="cr-lab">Screenshots ${(t.imgs || []).length ? '· ' + t.imgs.length : ''}</div>
        <div class="cr-imgs">${(t.imgs || []).map(i => `<div class="cr-im" data-im="${esc(i)}"><img alt="Screenshot" data-src="${esc(i)}">${SPV ? `<button type="button" data-rmimg="${esc(i)}" aria-label="Remove image">✕</button>` : ''}</div>`).join('')}
          ${SPV ? '<label class="cr-add">＋ Add Screenshot<br><small>or paste (Ctrl/⌘+V)</small><input type="file" accept="image/*" multiple hidden data-file></label>' : (t.imgs || []).length ? '' : '<div style="color:#8E8E93;font-size:13px">No screenshots.</div>'}</div>
        <div class="cr-lab">Comments · ${(t.comments || []).length}</div>
        <div>${(t.comments || []).map(c => `<div class="cr-cm"><span class="cr-av ${c.spv || c.by === 'Putri Izza' ? 'me' : ''}">${esc(ini(c.by))}</span><div style="flex:1"><b>${esc(c.by)}</b><time>${fmt(c.at)}</time>${c.src === 'gdoc' ? '<span class="src">· from Google Doc</span>' : ''}${SPV ? ` <button class="cr-b sm" style="padding:1px 7px;margin-left:6px" type="button" data-rmc="${esc(c.id)}" aria-label="Delete comment">✕</button>` : ''}<div class="t">${rich(c.text)}</div></div></div>`).join('') || '<div style="color:#8E8E93;font-size:13px">No comments yet.</div>'}</div>
        <div class="cr-cbox">${SPV ? '' : `<input class="cr-in" data-nm placeholder="Your name (e.g. Wawan Rahmawan)" value="${esc(name)}" maxlength="60">`}<textarea class="cr-ta" data-cbox placeholder="Write a comment / progress update…" maxlength="3000">${esc(draft || '')}</textarea><div class="cr-row2"><span class="cr-sp"></span><button class="cr-b pri" type="button" data-send>Send Comment</button></div></div></div>`;
      MD.querySelectorAll('img[data-src]').forEach(async im => { im.src = await img(im.dataset.src); });
    }
    async function upload(files) { const t = (S.board.tickets || []).find(x => x.id === S.open); if (!t) return; const ids = [...(t.imgs || [])];
      for (const f of files) { try { const j0 = await shrink(f); const j = await api({ op: 'img.add', ...j0 }); S.imgs[j.id] = j0.data; ids.push(j.id); } catch (e) { toast(e.message); } }
      try { const j = await api({ op: 'ticket.upd', id: t.id, imgs: ids }); S.board = j.board; detail(t.id, true); list(); toast('Screenshot added ✓'); } catch (e) { toast(e.message); } }
    function onPaste(e) { if (!SPV) return; const f = [...(e.clipboardData || {}).items || []].filter(i => i.type.startsWith('image/')).map(i => i.getAsFile()); if (f.length) { e.preventDefault(); upload(f); } }
    async function onMd(e) {
      if (e.target === MD || e.target.closest('[data-close]')) { MD.remove(); MD = null; S.open = null; return; }
      const zi = e.target.closest('.cr-im img'); if (zi && !e.target.closest('[data-rmimg]')) { const z = document.createElement('div'); z.className = 'cr-zoom'; z.innerHTML = `<img alt="Screenshot" src="${zi.src}">`; z.onclick = () => z.remove(); document.body.appendChild(z); return; }
      const t = (S.board.tickets || []).find(x => x.id === S.open); if (!t) return;
      /* optimistic: tampilan langsung berubah, simpan di belakang; kalau gagal dikembalikan */
      const go = async (body, msg, local) => { const snap = local ? JSON.stringify(S.board) : null;
        if (local) { local(t); list(); if (MD) detail(t.id, true); if (msg) toast(msg); }
        try { const j = await api(body); S.board = j.board; list(); if (MD && S.open && !(MD.contains(document.activeElement) && document.activeElement.matches('input,textarea,[contenteditable]'))) detail(S.open, true); if (msg && !local) toast(msg); return true; }
        catch (er) { if (snap) { S.board = JSON.parse(snap); list(); if (MD && S.open) detail(S.open, true); } toast('Not saved — ' + er.message); return false; } };
      const st = e.target.closest('[data-st]'); if (st) return go({ op: 'ticket.upd', id: t.id, status: st.dataset.st }, 'Status → ' + STL[st.dataset.st][1], x => { x.status = st.dataset.st; });
      const pr = e.target.closest('[data-pr]'); if (pr) return go({ op: 'ticket.upd', id: t.id, priority: pr.dataset.pr }, 'Priority → ' + PRL[pr.dataset.pr][1], x => { x.priority = pr.dataset.pr; });
      if (e.target.closest('[data-save]')) { const ti = MD.querySelector('[data-ti]').value, bo = MD.querySelector('[data-bo]').value; return go({ op: 'ticket.upd', id: t.id, title: ti, body: bo }, 'Saved ✓', x => { if (ti.trim()) x.title = ti.trim(); x.body = bo; }); }
      if (e.target.closest('[data-del]')) { if (confirm('Delete ticket "' + t.title + '"? This cannot be undone.')) { await go({ op: 'ticket.del', id: t.id }, 'Ticket deleted'); MD && MD.remove(); MD = null; S.open = null; } return; }
      const ri = e.target.closest('[data-rmimg]'); if (ri) { e.stopPropagation(); const L2 = (t.imgs || []).filter(x => x !== ri.dataset.rmimg); return go({ op: 'ticket.upd', id: t.id, imgs: L2 }, 'Screenshot removed', x => { x.imgs = L2; }); }
      const rc = e.target.closest('[data-rmc]'); if (rc) { if (confirm('Delete this comment?')) go({ op: 'cmt.del', id: t.id, cid: rc.dataset.rmc }, '', x => { x.comments = (x.comments || []).filter(c => c.id !== rc.dataset.rmc); }); return; }
      if (e.target.closest('[data-send]')) { const tx = MD.querySelector('[data-cbox]').value.trim(), nm = SPV ? 'Putri Izza' : (MD.querySelector('[data-nm]').value || '').trim();
        if (!nm) { toast('Please write your name first'); MD.querySelector('[data-nm]').focus(); return; } if (!tx) return;
        if (!SPV) try { localStorage.setItem('gx-cr-name', nm); } catch (er) {}
        MD.querySelector('[data-cbox]').value = ''; if (!(await go({ op: 'comment', id: t.id, by: nm, text: tx }, 'Comment sent ✓', x => { (x.comments = x.comments || []).push({ id: 'tmp' + Date.now(), by: nm, text: tx, at: new Date().toISOString(), spv: SPV }); }))) { const cb = MD && MD.querySelector('[data-cbox]'); if (cb) cb.value = tx; } }
    }
    root.addEventListener('change', e => { if (e.target.matches('[data-file]')) upload([...e.target.files]); });
    document.addEventListener('change', e => { if (MD && MD.contains(e.target) && e.target.matches('[data-file]')) upload([...e.target.files]); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && MD && !document.querySelector('.cr-zoom')) { MD.remove(); MD = null; S.open = null; } });
    root.addEventListener('input', e => { if (e.target.matches('.cr-q')) { S.q = e.target.value; const pos = e.target.selectionStart; list(); const q = root.querySelector('.cr-q'); q.focus(); q.setSelectionRange(pos, pos); } });
    root.addEventListener('click', async e => {
      const f = e.target.closest('[data-f]'); if (f) { S.f = f.dataset.f; list(); return; }
      const r = e.target.closest('[data-t]'); if (r) { detail(r.dataset.t); return; }
      if (e.target.closest('[data-cr-link]')) { const u = new URL('/tickets?b=' + BID + '&k=' + (S.board.key || ''), location.href).href; try { await navigator.clipboard.writeText(u); toast('Viewer link copied ✓ — send it to the software team'); } catch (er) { prompt('Viewer link:', u); } return; }
      if (e.target.closest('[data-cr-add]')) { const title = prompt('New request — short title (e.g. "Export Excel - add CID column"):'); if (!title || !title.trim()) return;
        try { const j = await api({ op: 'ticket.add', title: title.trim(), status: 'NOT_STARTED', priority: 'NORMAL', body: 'Current:\n\nRequest:\n\nPurpose:' }); S.board = j.board; list(); detail(j.item.id); toast('Request created — add details & screenshots'); } catch (er) { toast(er.message); } }
    });
    load(); setInterval(() => { if (!document.hidden && !MD) load(); }, 60000); setTimeout(markSeen, 4000);
    return { reload: load };
  }
  window.GXCR = { mount };
})();
