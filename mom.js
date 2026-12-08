/* MoM Aftersales — SPV dashboard tab.
   Notulen (Google Docs, one tab per meeting) + Teamhub board, synced via /mom-sync (Tue & Sat).
   Every line of a meeting is auto-classified (follow-up / done / info) by mom-parse.js; Claude triage (ai) and
   the SPV's own choice override it. A line can be pushed to the Personal To-Do List.
   GXMOM.mount(el, { addTodo(item) → Promise<task|null>, todoStatus(id) → status|undefined }) */
(function () {
  const P = window.GXMOMP;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const dLong = d => { const x = new Date(d + 'T00:00'); return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][x.getDay()] + ', ' + x.getDate() + ' ' + MON[x.getMonth()] + ' ' + x.getFullYear(); };
  const dShort = d => { const x = new Date(d + 'T00:00'); return x.getDate() + ' ' + MON[x.getMonth()].slice(0, 3) + ' ' + x.getFullYear(); };
  const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const daysAgo = n => new Date(Date.now() + 8 * 36e5 - n * 864e5).toISOString().slice(0, 10);
  const RECENT = 60;

  const CSS = `
.mm{--mm-y:#F5C518;--mm-line:#E5E5EA;--mm-mu:#6E6E73}
.mm-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.mm-top h2{margin:0;font-size:20px;letter-spacing:-.01em}.mm-top .grow{flex:1}
.mm-sync{display:flex;gap:6px;flex-wrap:wrap}.mm-sync span{font-size:12px;color:var(--mm-mu);background:#fff;border:1px solid var(--mm-line);border-radius:99px;padding:4px 10px;white-space:nowrap}.mm-sync span b{color:#1D1D1F;font-weight:600}.mm-sync span.old{color:#92400E;background:#FEF3C7;border-color:#FDE68A}
.mm-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}.mm-k div{background:#fff;border:1px solid var(--mm-line);border-radius:14px;padding:12px 14px}.mm-k span{display:block;font-size:12px;color:var(--mm-mu);font-weight:600}.mm-k b{font-size:24px;letter-spacing:-.02em}.mm-k .r b{color:#DC2626}.mm-k .g b{color:#16A34A}
@media(max-width:760px){.mm-k{grid-template-columns:repeat(2,minmax(0,1fr))}}
.mm-sw{display:inline-flex;gap:4px;background:#ECECF0;border-radius:12px;padding:4px;margin-bottom:14px;max-width:100%;overflow-x:auto}.mm-sw button{border:0;background:none;border-radius:9px;padding:8px 14px;font-family:inherit;font-weight:600;font-size:13.5px;line-height:1;cursor:pointer;white-space:nowrap;color:#6E6E73}.mm-sw button[aria-pressed="true"]{background:#fff;color:#1D1D1F;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.mm-grid{display:grid;grid-template-columns:330px minmax(0,1fr);gap:16px;align-items:start}@media(max-width:900px){.mm-grid{grid-template-columns:1fr}}
.mm-card{background:#fff;border:1px solid var(--mm-line);border-radius:16px;padding:16px}
.mm-cal{position:sticky;top:70px}.mm-cal-h{display:flex;align-items:center;gap:6px;margin-bottom:10px}.mm-cal-h b{flex:1;font-size:15px}.mm-cal-h button{border:1px solid var(--mm-line);background:#fff;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:15px}
.mm-dow,.mm-days{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}.mm-dow span{font-size:11px;color:var(--mm-mu);text-align:center;font-weight:600;padding-bottom:4px}
.mm-days button{position:relative;aspect-ratio:1;border:0;border-radius:10px;background:none;font-family:inherit;font-weight:500;font-size:13px;line-height:1;color:#1D1D1F;cursor:default}.mm-days button.o{color:#C7C7CC}.mm-days button.t{box-shadow:inset 0 0 0 1.5px #1D1D1F}
.mm-days button.m{background:#FFF6D1;font-weight:700;cursor:pointer}.mm-days button.m:hover{background:#FDE68A}.mm-days button.s{background:#1D1D1F;color:#fff}
.mm-days i{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;border-radius:99px;background:#DC2626;color:#fff;font-family:inherit;font-weight:700;font-size:10px;line-height:17px;font-style:normal;padding:0 4px}.mm-days i.ok{background:#16A34A}
.mm-ml{margin-top:12px;border-top:1px solid var(--mm-line);padding-top:10px;display:flex;flex-direction:column;gap:2px;max-height:320px;overflow:auto}.mm-ml button{display:flex;gap:8px;align-items:center;border:0;background:none;text-align:left;padding:7px 8px;border-radius:9px;cursor:pointer;font-family:inherit;font-weight:500;font-size:13px;line-height:1.3;color:#1D1D1F}.mm-ml button:hover{background:#F5F5F7}.mm-ml button.s{background:#F5F5F7;font-weight:700}.mm-ml button span{flex:1}.mm-ml small{font-size:11px;font-weight:700;border-radius:99px;padding:2px 7px;background:#FEE2E2;color:#B91C1C}.mm-ml small.ok{background:#DCFCE7;color:#15803D}
.mm-dh{display:flex;align-items:flex-start;gap:10px;margin-bottom:4px}.mm-dh h3{margin:0;font-size:19px;letter-spacing:-.01em;flex:1}.mm-sub{font-size:13px;color:var(--mm-mu);margin-bottom:14px}
.mm-sec{margin-top:16px}.mm-sec>h4{margin:0 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mm-mu);display:flex;gap:8px;align-items:center}.mm-sec>h4 em{font-style:normal;background:#F4F4F5;color:#3F3F46;border-radius:99px;padding:1px 8px;font-size:11px}
.mm-it{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--mm-line);border-radius:12px;margin-bottom:6px;background:#fff}.mm-it.done{background:#FAFAFA}.mm-it.done .mm-x{color:var(--mm-mu);text-decoration:line-through;text-decoration-color:#C7C7CC}
.mm-dot{flex:none;width:10px;height:10px;border-radius:99px;margin-top:5px;background:#F59E0B}.mm-it.done .mm-dot{background:#16A34A}.mm-it.info .mm-dot{background:#D4D4D8}
.mm-body{flex:1;min-width:0}.mm-x{font-size:14px;line-height:1.45;word-wrap:break-word}.mm-ctx{font-size:11.5px;color:var(--mm-mu);font-weight:600;margin-bottom:2px}.mm-cm{margin-top:5px;font-size:12.5px;color:#3F3F46;background:#FFFBEB;border-left:3px solid #FCD34D;border-radius:6px;padding:5px 8px}
.mm-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}.mm-tags span{font-size:11px;font-weight:600;border-radius:99px;padding:2px 8px;background:#F4F4F5;color:#52525B}.mm-tags .ai{background:#EDE9FE;color:#6D28D9}.mm-tags .you{background:#DBEAFE;color:#1D4ED8}.mm-tags .td{background:#DCFCE7;color:#15803D}.mm-tags .pic{background:#FFF6D1;color:#854D0E}
.mm-act{display:flex;gap:5px;flex:none;flex-wrap:wrap;justify-content:flex-end}.mm-act button{border:1px solid var(--mm-line);background:#fff;border-radius:8px;padding:5px 9px;font-family:inherit;font-weight:600;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;color:#1D1D1F}.mm-act button:hover{border-color:#A1A1AA}.mm-act button.pri{background:#1D1D1F;color:#fff;border-color:#1D1D1F}.mm-act button.okb{color:#15803D}.mm-act button:disabled{opacity:.55;cursor:default}
@media(max-width:640px){.mm-it{flex-wrap:wrap}.mm-act{width:100%;justify-content:flex-start;padding-left:20px}}
.mm-notes{border:1px solid var(--mm-line);border-radius:12px;padding:6px 14px 12px}.mm-notes summary{cursor:pointer;font-weight:700;font-size:13px;padding:8px 0}
.mm-n{display:flex;gap:8px;align-items:flex-start;padding:3px 0;font-size:13.5px;line-height:1.5}.mm-n .tx{flex:1;min-width:0}.mm-n.h{font-weight:700;margin-top:10px;font-size:14px}.mm-n.tr .tx{font-family:ui-monospace,Menlo,monospace;font-size:12px;background:#F9F9FB;border-radius:6px;padding:3px 7px}
.mm-n .b{flex:none;width:8px;height:8px;border-radius:99px;margin-top:7px;background:#E4E4E7}.mm-n.f .b{background:#F59E0B}.mm-n.d .b{background:#16A34A}
.mm-n .q{opacity:0;display:flex;gap:3px}.mm-n:hover .q{opacity:1}.mm-n .q button{border:1px solid var(--mm-line);background:#fff;border-radius:6px;font-family:inherit;font-weight:600;font-size:11px;line-height:1;padding:3px 6px;cursor:pointer}
@media(hover:none){.mm-n .q{opacity:1}}
.mm-empty{padding:18px;color:var(--mm-mu);font-size:13.5px;text-align:center;border:1px dashed #D4D4D8;border-radius:12px;background:#FAFAFA}
.mm-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.mm-bar .grow{flex:1}.mm-bar input,.mm-bar select{border:1px solid var(--mm-line);border-radius:9px;padding:7px 10px;font:inherit;font-size:13px;background:#fff;min-width:0}
.mm-chip{display:inline-flex;gap:4px;background:#ECECF0;border-radius:10px;padding:3px}.mm-chip button{border:0;background:none;border-radius:7px;padding:6px 11px;font-family:inherit;font-weight:600;font-size:12.5px;line-height:1;cursor:pointer;color:#6E6E73}.mm-chip button[aria-pressed="true"]{background:#fff;color:#1D1D1F;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.mm-grp{margin-bottom:14px}.mm-grp>button{border:0;background:none;padding:0 0 6px;font-family:inherit;font-weight:700;font-size:14px;line-height:1.3;cursor:pointer;color:#1D1D1F;display:flex;gap:8px;align-items:center}.mm-grp>button small{font-weight:600;color:var(--mm-mu);font-size:12px}
.mm-th{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;align-items:start}.mm-col{background:#F4F4F5;border-radius:14px;padding:10px}.mm-col>h4{margin:2px 4px 10px;font-size:13.5px;display:flex;gap:8px;align-items:center}.mm-col>h4 em{font-style:normal;font-size:11px;background:#fff;border-radius:99px;padding:1px 8px;color:#52525B}
.mm-tc{background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:8px;box-shadow:0 1px 2px rgba(0,0,0,.05);cursor:pointer;border:1px solid transparent}.mm-tc:hover{border-color:#D4D4D8}.mm-tc.on{border-color:#1D1D1F;cursor:default}.mm-tc b{font-size:13.5px;line-height:1.35;display:block}
.mm-tm{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;font-size:11.5px;color:var(--mm-mu)}.mm-tm span{background:#F4F4F5;border-radius:99px;padding:1px 7px}.mm-tm .late{background:#FEE2E2;color:#B91C1C}
.mm-tx{margin-top:10px;border-top:1px solid var(--mm-line);padding-top:8px;font-size:12.5px;line-height:1.5}.mm-tx h5{margin:8px 0 4px;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mm-mu)}.mm-tx .cm{background:#F9F9FB;border-radius:8px;padding:6px 8px;margin-bottom:5px;white-space:pre-wrap;word-wrap:break-word}.mm-tx .cm small{display:block;color:var(--mm-mu);font-weight:600;margin-bottom:2px}.mm-tx .st{display:flex;gap:6px}.mm-tx .st.d{color:var(--mm-mu);text-decoration:line-through}
.mm-thd{border:1px solid #E9D5FF;background:#FAF5FF;border-radius:12px;padding:8px 12px;margin-bottom:6px;font-size:13px}.mm-thd small{display:block;font-weight:700;color:#6D28D9;font-size:11.5px}
.mm-help{font-size:12.5px;color:var(--mm-mu);line-height:1.5;margin-top:8px}
.mm-a{color:inherit}`;

  function mount(el, opt) {
    opt = opt || {};
    if (!document.getElementById('mm-css')) { const st = document.createElement('style'); st.id = 'mm-css'; st.textContent = CSS; document.head.appendChild(st); }
    const S = { notes: null, th: null, state: { items: {}, ai: {} }, mode: 'loading', view: 'cal', ym: null, sel: null, filt: 'open', range: 'recent', q: '', open: {}, err: '' };
    try { const v = localStorage.getItem('gx-mom-view'); if (['cal', 'fu', 'th'].includes(v)) S.view = v; } catch (e) {}
    el.classList.add('mm');
    const toast = m => (window.toast ? window.toast(m) : null);

    async function load() {
      let r, j = null;
      try { r = await fetch('/api/todo?mom=1', { cache: 'no-store', credentials: 'same-origin' }); j = await r.json(); } catch (e) {}
      if (r && r.ok && j) { S.mode = 'online'; S.notes = j.notes; S.th = j.th; S.state = j.state || S.state; }
      else if (!j && window.GXMOM_DEMO) { S.mode = 'preview'; const D = window.GXMOM_DEMO(); S.notes = D.notes; S.th = D.th; S.state = D.state; }
      else { S.mode = 'error'; S.err = (j && (j.detail || j.error)) || 'Server not reachable'; }
      index(); if (!S.sel) { const L = meetingsDesc()[0]; if (L) { S.sel = L.id; S.ym = (L.date || today()).slice(0, 7); } } if (!S.ym) S.ym = today().slice(0, 7);
      render();
    }

    /* ---------- items ---------- */
    let IT = [], BYM = {};
    const meetingsDesc = () => ((S.notes && S.notes.meetings) || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    function index() {
      IT = []; BYM = {};
      ((S.notes && S.notes.meetings) || []).forEach(m => { let ctx = ''; const L = BYM[m.id] = [];
        (m.blocks || []).forEach((b, i) => { if (b.t === 'h') { ctx = b.x; } const key = P.keyOf(m.id, b.x), you = S.state.items[key] || {}, ai = S.state.ai[key] || null, auto = P.classify(b);
          let eff = you.s || (ai && ai.s) || auto, src = you.s ? 'you' : ai ? 'ai' : 'auto';
          const ts = you.todo && opt.todoStatus ? opt.todoStatus(String(you.todo)) : undefined; if (ts === 'DONE' && !you.s) { eff = 'done'; src = 'todo'; }
          const it = { key, m, b, i, ctx: b.t === 'h' ? '' : ctx, eff, src, ai, todo: you.todo || '', ts }; L.push(it); if (b.t !== 'h') IT.push(it); }); });
    }
    const openOf = id => (BYM[id] || []).filter(x => x.eff === 'follow').length;
    const thTasks = () => (S.th && S.th.tasks) || [];
    const thDone = t => t.completed || /done|selesai/i.test(t.col || '');

    /* ---------- render ---------- */
    function render() {
      if (S.mode === 'loading') { el.innerHTML = '<div class="mm-empty">Loading meetings…</div>'; return; }
      const ms = meetingsDesc(), recent = daysAgo(RECENT);
      const openRecent = IT.filter(x => x.eff === 'follow' && x.m.date && x.m.date >= recent).length, doneN = IT.filter(x => x.eff === 'done' && x.m.date && x.m.date >= recent).length;
      const thOpen = thTasks().filter(t => !thDone(t)).length, nAt = S.notes && S.notes.at, tAt = S.th && S.th.at, stale = t => !t || Date.now() - new Date(t) > 5 * 864e5;
      el.innerHTML = `<div class="mm-top"><h2>MoM Aftersales</h2>${S.mode === 'preview' ? '<span class="mm-sync"><span class="old">Preview — contoh data (Contoh), not real notulen</span></span>' : ''}<span class="grow"></span>
          <div class="mm-sync"><span class="${stale(nAt) ? 'old' : ''}">📝 Notulen · <b>${ago(nAt)}</b></span><span class="${stale(tAt) ? 'old' : ''}">📋 Teamhub · <b>${ago(tAt)}</b></span>${S.state.aiAt ? `<span>✨ Claude triage · <b>${ago(S.state.aiAt)}</b></span>` : ''}</div>
          <a class="btn sm" href="/mom-sync" target="_blank" rel="noopener" title="Sync Notulen & Teamhub now (auto every Tuesday & Saturday)">⟳ Sync now</a><button class="btn sm" data-mm="reload" type="button">↻</button></div>
        ${S.mode === 'error' ? `<div class="banner e">Could not load meetings — ${esc(S.err)}</div>` : ''}
        ${S.mode !== 'error' && !ms.length ? `<div class="banner i">No notulen synced yet. Open <a href="/mom-sync" target="_blank" rel="noopener">/mom-sync</a> and use the <b>Notulen</b> &amp; <b>Teamhub</b> bookmarks (or wait for the Tuesday/Saturday auto sync).</div>` : ''}
        <div class="mm-k"><div class="r"><span>Open follow-ups · last ${RECENT} days</span><b>${openRecent}</b></div><div class="g"><span>Done / updated · last ${RECENT} days</span><b>${doneN}</b></div><div><span>Meetings · ${MON[+S.ym.slice(5) - 1]} ${S.ym.slice(0, 4)}</span><b>${ms.filter(m => (m.date || '').startsWith(S.ym)).length}</b></div><div><span>Teamhub tasks open</span><b>${thOpen}</b></div></div>
        <div class="mm-sw" role="tablist"><button type="button" data-mv="cal" aria-pressed="${S.view === 'cal'}">📅 Calendar</button><button type="button" data-mv="fu" aria-pressed="${S.view === 'fu'}">✅ Follow-ups <span style="color:#DC2626">${openRecent || ''}</span></button><button type="button" data-mv="th" aria-pressed="${S.view === 'th'}">📋 Teamhub board</button></div>
        <div id="mmView">${S.view === 'cal' ? viewCal() : S.view === 'fu' ? viewFu() : viewTh()}</div>`;
    }

    function itemHtml(x, showCtx = true) {
      const st = x.eff, tags = [];
      if (x.src === 'ai') tags.push(`<span class="ai" title="${esc((x.ai && x.ai.why) || 'Claude triage')}">✨ Claude</span>`); else if (x.src === 'auto') tags.push('<span title="Detected from keywords — confirm or change it">auto</span>'); else if (x.src === 'you') tags.push('<span class="you">set by you</span>');
      if (x.ai && x.ai.pic) tags.push(`<span class="pic">PIC ${esc(x.ai.pic)}</span>`); if (x.ai && x.ai.due) tags.push(`<span class="pic">due ${esc(dShort(x.ai.due))}</span>`);
      if (x.todo) tags.push(`<span class="td">${x.ts === 'DONE' ? '✓ To-Do done' : '📌 In my To-Do'}</span>`);
      return `<div class="mm-it ${st === 'done' ? 'done' : st === 'info' ? 'info' : ''}" data-k="${esc(x.key)}"><span class="mm-dot"></span><div class="mm-body">${showCtx && x.ctx ? `<div class="mm-ctx">${esc(x.ctx)}</div>` : ''}<div class="mm-x">${esc(x.b.x)}</div>
        ${(x.b.c || []).map(c => `<div class="mm-cm">💬 ${esc(c)}</div>`).join('')}<div class="mm-tags">${tags.join('')}</div></div>
        <div class="mm-act">${st === 'done' ? '<button type="button" data-s="follow">↺ Reopen</button>' : '<button type="button" class="okb" data-s="done">✓ Done</button>'}${x.todo || st === 'done' ? '' : '<button type="button" class="pri" data-todo>＋ To-Do</button>'}${st !== 'info' ? '<button type="button" data-s="info" title="Not a task — just information">✕</button>' : '<button type="button" data-s="follow">⚑ Follow up</button>'}</div></div>`;
    }

    function viewCal() {
      const [y, mo] = S.ym.split('-').map(Number), first = new Date(y, mo - 1, 1), start = (first.getDay() + 6) % 7, nd = new Date(y, mo, 0).getDate(), td = today();
      const byDate = {}; meetingsDesc().forEach(m => { if (m.date) (byDate[m.date] = byDate[m.date] || []).push(m); });
      let cells = ''; for (let i = 0; i < start; i++) cells += '<button class="o" disabled></button>';
      for (let d = 1; d <= nd; d++) { const ds = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`, M = byDate[ds] || [], o = M.reduce((a, m) => a + openOf(m.id), 0), sel = M.some(m => m.id === S.sel);
        cells += `<button type="button" class="${M.length ? 'm' : ''} ${sel ? 's' : ''} ${ds === td ? 't' : ''}" ${M.length ? `data-mid="${esc(M[0].id)}" title="${esc(M.map(m => m.title).join(', '))}"` : 'disabled'}>${d}${M.length ? (o ? `<i>${o}</i>` : '<i class="ok">✓</i>') : ''}</button>`; }
      const inMonth = meetingsDesc().filter(m => (m.date || '').startsWith(S.ym));
      const m = ((S.notes && S.notes.meetings) || []).find(z => z.id === S.sel);
      return `<div class="mm-grid"><div class="mm-card mm-cal"><div class="mm-cal-h"><button type="button" data-ym="-1" aria-label="Previous month">‹</button><b>${MON[mo - 1]} ${y}</b><button type="button" data-ym="1" aria-label="Next month">›</button></div>
          <div class="mm-dow">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => `<span>${x}</span>`).join('')}</div><div class="mm-days">${cells}</div>
          <div class="mm-ml">${inMonth.map(z => { const o = openOf(z.id); return `<button type="button" data-mid="${esc(z.id)}" class="${z.id === S.sel ? 's' : ''}"><span>${esc(z.date ? dLong(z.date).replace(/ \d{4}$/, '') : z.title)}</span><small class="${o ? '' : 'ok'}">${o ? o + ' open' : '✓'}</small></button>`; }).join('') || '<div class="mm-help">No meeting this month.</div>'}</div>
          <div class="mm-help">🟡 meeting day · red = open follow-ups · ✓ = all handled</div></div>
        <div>${m ? viewMeeting(m) : '<div class="mm-empty">Pick a meeting day on the calendar.</div>'}</div></div>`;
    }

    function viewMeeting(m) {
      const L = BYM[m.id] || [], fu = L.filter(x => x.eff === 'follow'), dn = L.filter(x => x.eff === 'done');
      const thd = m.date ? thOn(m.date) : [];
      return `<div class="mm-card"><div class="mm-dh"><h3>${esc(m.date ? dLong(m.date) : m.title)}</h3><button class="btn sm" type="button" data-allfu="${esc(m.id)}" ${fu.length ? '' : 'disabled'} title="Add every open follow-up of this meeting to the Personal To-Do List">＋ All to To-Do</button></div>
        <div class="mm-sub">Notulen “${esc(m.title)}” · ${L.filter(x => x.b.t !== 'h').length} lines · ${fu.length} open follow-up${fu.length === 1 ? '' : 's'}</div>
        <div class="mm-sec"><h4>Perlu tindak lanjut <em>${fu.length}</em></h4>${fu.map(x => itemHtml(x)).join('') || '<div class="mm-empty">Nothing open from this meeting 🎉</div>'}</div>
        ${dn.length ? `<div class="mm-sec"><h4>Sudah / update <em>${dn.length}</em></h4>${dn.map(x => itemHtml(x)).join('')}</div>` : ''}
        ${thd.length ? `<div class="mm-sec"><h4>Update di Teamhub hari itu <em>${thd.length}</em></h4>${thd.map(z => `<div class="mm-thd"><small>${esc(z.t.title)}</small>${esc(z.x || '')}</div>`).join('')}</div>` : ''}
        <div class="mm-sec"><details class="mm-notes" ${fu.length ? '' : 'open'}><summary>Full notulen</summary>${L.map(x => noteLine(x)).join('')}</details></div></div>`;
    }
    function noteLine(x) {
      const b = x.b, cls = b.t === 'h' ? 'h' : b.t === 'tr' ? 'tr' : '', f = x.eff === 'follow' ? 'f' : x.eff === 'done' ? 'd' : '';
      return `<div class="mm-n ${cls} ${f}" data-k="${esc(x.key)}" style="padding-left:${(b.l || 0) * 18}px">${b.t === 'h' ? '' : '<span class="b"></span>'}<div class="tx">${esc(b.x)}${(b.c || []).map(c => `<div class="mm-cm">💬 ${esc(c)}</div>`).join('')}</div>
        ${b.t === 'h' ? '' : `<span class="q">${x.eff !== 'follow' ? '<button type="button" data-s="follow" title="Mark as follow-up">⚑</button>' : ''}${x.eff !== 'done' ? '<button type="button" data-s="done" title="Mark done">✓</button>' : ''}${x.eff !== 'info' ? '<button type="button" data-s="info" title="Just information">✕</button>' : ''}</span>`}</div>`;
    }
    /* Teamhub comment lines dated on that day ("- 18/11/2025 …"), plus MoM tasks whose title carries that date */
    function thOn(date) {
      const out = []; thTasks().forEach(t => { (t.comments || []).forEach(c => P.datedLines(c.text).forEach(z => { if (z.date === date) out.push({ t, x: z.x }); }));
        if (P.dateOf(t.title) === date) out.push({ t, x: (t.comments && t.comments[0] && t.comments[0].text.slice(0, 400)) || t.body.slice(0, 400) || 'Task on Teamhub' }); });
      return out.slice(0, 30);
    }

    function viewFu() {
      const recent = daysAgo(RECENT), q = S.q.toLowerCase();
      const L = IT.filter(x => (S.filt === 'all' ? x.eff !== 'info' : x.eff === (S.filt === 'open' ? 'follow' : 'done')) && (S.range === 'all' || (x.m.date && x.m.date >= recent)) && (!q || (x.b.x + ' ' + x.ctx + ' ' + (x.b.c || []).join(' ')).toLowerCase().includes(q)));
      const groups = []; L.forEach(x => { let g = groups.find(z => z.m === x.m); if (!g) groups.push(g = { m: x.m, L: [] }); g.L.push(x); });
      groups.sort((a, b) => String(b.m.date || '').localeCompare(String(a.m.date || '')));
      return `<div class="mm-bar"><span class="mm-chip">${[['open', 'Open'], ['done', 'Done'], ['all', 'All']].map(([k, n]) => `<button type="button" data-filt="${k}" aria-pressed="${S.filt === k}">${n}</button>`).join('')}</span>
          <span class="mm-chip">${[['recent', 'Last ' + RECENT + ' days'], ['all', 'All time']].map(([k, n]) => `<button type="button" data-range="${k}" aria-pressed="${S.range === k}">${n}</button>`).join('')}</span><span class="grow"></span>
          <input type="search" id="mmQ" placeholder="Search follow-ups…" value="${esc(S.q)}" aria-label="Search follow-ups"></div>
        ${groups.map(g => `<div class="mm-grp"><button type="button" data-goto="${esc(g.m.id)}">📅 ${esc(g.m.date ? dLong(g.m.date) : g.m.title)} <small>${g.L.length} item${g.L.length === 1 ? '' : 's'} · open on calendar →</small></button>${g.L.map(x => itemHtml(x)).join('')}</div>`).join('') || `<div class="mm-empty">${S.filt === 'open' ? 'No open follow-ups' + (S.range === 'recent' ? ' in the last ' + RECENT + ' days' : '') + ' 🎉' : 'Nothing here.'}</div>`}
        <div class="mm-help">Lines are auto-detected from the notulen (words like <i>akan, perlu, belum, pending, follow up…</i>) and refined by Claude on every Tuesday/Saturday sync. Your own ✓ / ✕ always wins and stays after the next sync.</div>`;
    }

    function viewTh() {
      if (!S.th) return '<div class="mm-empty">Teamhub board not synced yet — open /mom-sync and use the Teamhub bookmark.</div>';
      const cols = (S.th.cols && S.th.cols.length ? S.th.cols : [...new Set(thTasks().map(t => t.colId))].map(id => ({ id, title: (thTasks().find(t => t.colId === id) || {}).col || '—' })));
      const td = today(), url = t => `https://app.teamhub.com/project/${encodeURIComponent(S.th.project || '')}/task/${encodeURIComponent(t.id)}`;
      return `<div class="mm-bar"><b style="font-size:14px">${esc(S.th.name || 'Teamhub board')}</b><span class="grow"></span>${S.th.project ? `<a class="btn sm" href="https://app.teamhub.com/project/${encodeURIComponent(S.th.project)}/board" target="_blank" rel="noopener">Open in Teamhub ↗</a>` : ''}</div>
        <div class="mm-th">${cols.map(c => { const T = thTasks().filter(t => t.colId === c.id).sort((a, b) => String(a.sort).localeCompare(String(b.sort)));
          return `<div class="mm-col"><h4>${esc(c.title)} <em>${T.length}</em></h4>${T.map(t => { const on = S.open[t.id], sd = (t.subs || []).filter(s => s.done).length, key = 'th:' + t.id, you = S.state.items[key] || {};
            return `<div class="mm-tc ${on ? 'on' : ''}" data-th="${esc(t.id)}"><b>${esc(t.title)}</b><div class="mm-tm">${t.due ? `<span class="${t.due < td && !thDone(t) ? 'late' : ''}">📅 ${esc(dShort(t.due))}</span>` : ''}${(t.who || []).length ? `<span>👤 ${esc(t.who.join(', '))}</span>` : ''}${(t.subs || []).length ? `<span>☑ ${sd}/${t.subs.length}</span>` : ''}${(t.comments || []).length ? `<span>💬 ${t.comments.length}</span>` : ''}${you.todo ? '<span style="background:#DCFCE7;color:#15803D">📌 In my To-Do</span>' : ''}</div>
              ${on ? `<div class="mm-tx">${t.body ? `<div style="white-space:pre-wrap">${esc(t.body)}</div>` : ''}
                ${(t.subs || []).length ? `<h5>Subtasks</h5>${t.subs.map(s => `<div class="st ${s.done ? 'd' : ''}">${s.done ? '☑' : '☐'} ${esc(s.title)}${s.due ? ' · ' + esc(dShort(s.due)) : ''}${(s.who || []).length ? ' · ' + esc(s.who.join(', ')) : ''}</div>`).join('')}` : ''}
                ${(t.comments || []).length ? `<h5>Updates (newest first)</h5>${t.comments.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map(c => `<div class="cm"><small>${esc(c.by || '—')} · ${esc(c.at ? new Date(c.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')}</small>${esc(c.text)}</div>`).join('')}` : ''}
                <div class="mm-act" style="justify-content:flex-start;margin-top:8px">${you.todo ? '' : `<button type="button" class="pri" data-thtodo="${esc(t.id)}">＋ To-Do</button>`}<a class="btn sm" href="${esc(url(t))}" target="_blank" rel="noopener">Open in Teamhub ↗</a><button type="button" data-thclose="${esc(t.id)}">Close</button></div></div>` : ''}</div>`; }).join('') || '<div class="mm-help" style="padding:4px 6px">Empty</div>'}</div>`; }).join('')}</div>`;
    }

    /* ---------- actions ---------- */
    async function setState(key, patch) {
      const prev = JSON.parse(JSON.stringify(S.state.items[key] || null));
      const cur = { ...(S.state.items[key] || {}) }; if ('s' in patch) { if (patch.s) cur.s = patch.s; else delete cur.s; } if (patch.todo) cur.todo = patch.todo;
      S.state.items[key] = cur; index(); render();   // optimistic
      if (S.mode !== 'online') { toast('Preview mode — not saved'); return true; }
      try { const r = await fetch('/api/todo?mom=1', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'set', key, ...patch }) }); const j = await r.json().catch(() => null);
        if (r.ok && j && j.state) { S.state = j.state; index(); render(); if (opt.onChange) opt.onChange(); return true; } toast('Not saved — ' + ((j && (j.detail || j.error)) || 'HTTP ' + r.status)); } catch (e) { toast('Not saved — offline'); }
      if (prev) S.state.items[key] = prev; else delete S.state.items[key]; index(); render(); return false;
    }
    async function toTodo(x) {
      if (!opt.addTodo) return;
      const title = (x.ctx && x.b.x.length < 120 ? x.ctx.replace(/[:\s]+$/, '') + ' — ' : '') + x.b.x;
      const t = await opt.addTodo({ title: title.slice(0, 480), remarks: `From MoM ${x.m.date ? dShort(x.m.date) : x.m.title}${(x.b.c || []).length ? '\n💬 ' + x.b.c.join('\n💬 ') : ''}${x.ai && x.ai.pic ? '\nPIC: ' + x.ai.pic : ''}`, due: x.ai && x.ai.due || null });
      if (t && t.id) { await setState(x.key, { s: 'follow', todo: String(t.id) }); toast('Added to Personal To-Do ✓'); return true; } return false;
    }
    el.addEventListener('click', async e => {
      const g = e.target.closest('[data-mv]'); if (g) { S.view = g.dataset.mv; try { localStorage.setItem('gx-mom-view', S.view); } catch (er) {} return render(); }
      if (e.target.closest('[data-mm="reload"]')) { S.mode = 'loading'; render(); return load(); }
      const ym = e.target.closest('[data-ym]'); if (ym) { let [y, m] = S.ym.split('-').map(Number); m += +ym.dataset.ym; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } S.ym = `${y}-${String(m).padStart(2, '0')}`; return render(); }
      const md = e.target.closest('[data-mid]'); if (md) { S.sel = md.dataset.mid; return render(); }
      const go = e.target.closest('[data-goto]'); if (go) { const m = S.notes.meetings.find(z => z.id === go.dataset.goto); S.sel = m.id; S.ym = (m.date || today()).slice(0, 7); S.view = 'cal'; render(); el.scrollIntoView({ behavior: 'smooth' }); return; }
      const f = e.target.closest('[data-filt]'); if (f) { S.filt = f.dataset.filt; return render(); }
      const rg = e.target.closest('[data-range]'); if (rg) { S.range = rg.dataset.range; return render(); }
      const all = e.target.closest('[data-allfu]'); if (all) { const L = (BYM[all.dataset.allfu] || []).filter(x => x.eff === 'follow' && !x.todo); all.disabled = true; let n = 0; for (const x of L) { if (await toTodo(x)) n++; } toast(n + ' follow-up' + (n === 1 ? '' : 's') + ' added to To-Do ✓'); return; }
      const thc = e.target.closest('[data-thclose]'); if (thc) { delete S.open[thc.dataset.thclose]; return render(); }
      const tht = e.target.closest('[data-thtodo]'); if (tht) { const t = thTasks().find(z => z.id === tht.dataset.thtodo); tht.disabled = true;
        const r = await opt.addTodo({ title: t.title, remarks: `From Teamhub — ${t.col}${t.who && t.who.length ? ' · ' + t.who.join(', ') : ''}`, due: t.due, links: S.th.project ? [{ label: 'Teamhub', url: `https://app.teamhub.com/project/${S.th.project}/task/${t.id}` }] : [] });
        if (r && r.id) { await setState('th:' + t.id, { todo: String(r.id) }); toast('Added to Personal To-Do ✓'); } else tht.disabled = false; return; }
      const tc = e.target.closest('[data-th]'); if (tc && !e.target.closest('a,button')) { S.open[tc.dataset.th] = true; return render(); }
      const row = e.target.closest('[data-k]'); if (!row) return; const x = IT.find(z => z.key === row.dataset.k); if (!x) return;
      const s = e.target.closest('[data-s]'); if (s) return setState(x.key, { s: s.dataset.s });
      if (e.target.closest('[data-todo]')) { e.target.closest('[data-todo]').disabled = true; if (!(await toTodo(x))) render(); }
    });
    el.addEventListener('input', e => { if (e.target.id === 'mmQ') { S.q = e.target.value; const pos = e.target.selectionStart; render(); const q = el.querySelector('#mmQ'); q.focus(); try { q.setSelectionRange(pos, pos); } catch (er) {} } });
    render(); load();
    return { reload: load, refresh() { index(); render(); } };
  }
  /* Text dump of the newest meetings for Claude's Tuesday/Saturday triage (shown full-page so it can be read, then reload).
     since = 'YYYY-MM-DD' (meetings after that date); default = after the last triage, or the last 60 days. */
  async function dump(since, show = true) {
    const j = await (await fetch('/api/todo?mom=1', { cache: 'no-store', credentials: 'same-origin' })).json();
    const st = j.state || { items: {}, ai: {} }, from = since || (st.aiUntil ? st.aiUntil : daysAgo(RECENT));
    const ms = ((j.notes && j.notes.meetings) || []).filter(m => m.date && (since || !st.aiUntil ? m.date >= from : m.date > from)).sort((a, b) => a.date.localeCompare(b.date));
    const out = [`MoM triage dump · meetings after ${from} · ${ms.length} meeting(s) · format: KEY | type | auto | you | text | 💬 comments`];
    ms.forEach(m => { out.push('', `=== ${m.date} · ${m.title} ===`); (m.blocks || []).forEach(b => { if (b.t === 'h') { out.push('## ' + b.x); return; } const k = P.keyOf(m.id, b.x), y = (st.items[k] || {}).s || '-';
      out.push(`${k} | ${b.t}${b.l ? b.l : ''} | ${P.classify(b)} | ${y} | ${b.x}${(b.c || []).length ? ' | 💬 ' + b.c.join(' / ') : ''}`); }); });
    const text = out.join('\n');
    if (show) { const pre = document.createElement('pre'); pre.id = 'mom-dump'; pre.style.cssText = 'white-space:pre-wrap;font:12px/1.5 ui-monospace,monospace;padding:16px;margin:0'; pre.textContent = text; document.body.replaceChildren(pre); }
    return { meetings: ms.length, lines: out.length, newest: ms.length ? ms[ms.length - 1].date : null };
  }
  window.GXMOM = { mount, dump };
})();
