/* MoM Aftersales — SPV dashboard tab.
   Notulen Meeting Aftersales (Google Docs, one tab per meeting), synced via /mom-sync (Tue & Sat).
   Main view = to-do list of what was discussed but has no action yet; calendar = per meeting date.
   Every line of a meeting is auto-classified (follow-up / done / info) by mom-parse.js; Claude triage (ai) and
   the SPV's own choice override it. A line can be pushed to the Personal To-Do List.
   GXMOM.mount(el, { addTodo(item) → Promise<task|null>, todoStatus(id) → status|undefined })
   GXMOM.mount(el, { view: KEY }) → read-only viewer (/mom-view?k=KEY): same lists & calendar, no ticking / To-Do / sync. */
(function () {
  const P = window.GXMOMP;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dLong = d => { const x = new Date(d + 'T00:00'); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][x.getDay()] + ', ' + x.getDate() + ' ' + MON[x.getMonth()] + ' ' + x.getFullYear(); };
  const dShort = d => { const x = new Date(d + 'T00:00'); return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0') + '/' + String(x.getFullYear()).slice(2); };   // dd/mm/yy
  const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  const daysAgo = n => new Date(Date.now() + 8 * 36e5 - n * 864e5).toISOString().slice(0, 10);
  const RECENT = 60;

  const CSS = `
.mm-k button{all:unset;box-sizing:border-box;display:block;background:#fff;border:1px solid var(--mm-line);border-radius:14px;padding:12px 14px;cursor:pointer;transition:border-color .15s,box-shadow .15s}.mm-k button:hover{border-color:var(--mm-y);box-shadow:0 4px 14px rgba(0,0,0,.06)}.mm-k button[aria-pressed="true"]{border-color:var(--mm-y);box-shadow:0 0 0 2px rgba(245,197,24,.35)}.mm-k button span{display:block;font-size:12px;color:var(--mm-mu)}.mm-k button b{font-size:22px}.mm-k button.r b{color:#DC2626}.mm-k button.g b{color:#16A34A}.mm-k button em{font-style:normal;font-size:11.5px;color:var(--mm-mu);margin-left:6px}
.mm-ro .mm-act,.mm-ro .mm-n .q,.mm-ro [data-allfu]{display:none!important}
.mm{--mm-y:#F5C518;--mm-line:#E5E5EA;--mm-mu:#6E6E73}
.mm-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.mm-top h2{margin:0;font-size:20px;letter-spacing:-.01em}.mm-top .grow{flex:1}
.mm-sync{display:flex;gap:6px;flex-wrap:wrap}.mm-sync span{font-size:12px;color:var(--mm-mu);background:#fff;border:1px solid var(--mm-line);border-radius:99px;padding:4px 10px;white-space:nowrap}.mm-sync span b{color:#1D1D1F;font-weight:600}.mm-sync span.old{color:#92400E;background:#FEF3C7;border-color:#FDE68A}
.mm-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}.mm-k div{background:#fff;border:1px solid var(--mm-line);border-radius:14px;padding:12px 14px}.mm-k span{display:block;font-size:12px;color:var(--mm-mu);font-weight:600}.mm-k b{font-size:24px;letter-spacing:-.02em}.mm-k .r b{color:#DC2626}.mm-k .g b{color:#16A34A}
@media(max-width:620px){.mm-k{grid-template-columns:1fr}}
.mm-ck{flex:none;width:22px;height:22px;border-radius:7px;border:2px solid #C7C7CC;background:#fff;cursor:pointer;display:grid;place-items:center;padding:0;margin-top:1px;color:#fff;font-size:13px;font-weight:800;line-height:1}.mm-ck:hover{border-color:#16A34A}.mm-it.done .mm-ck{background:#16A34A;border-color:#16A34A}
.mm-l3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}@media(max-width:900px){.mm-l3{grid-template-columns:1fr}}
.mm-l3c{display:flex;flex-direction:column;gap:6px;text-align:left;background:#fff;border:1px solid var(--mm-line);border-top:4px solid var(--mm-y);border-radius:14px;padding:12px 14px;cursor:pointer;font-family:inherit;color:inherit}.mm-l3c:hover{border-color:#A1A1AA;border-top-color:var(--mm-y)}
.mm-l3c .d{font-size:14.5px;font-weight:800}.mm-l3c .t{font-size:12.5px;color:var(--mm-mu);line-height:1.4}.mm-l3c .t i{font-style:normal;font-weight:600}.mm-l3c .n{display:flex;gap:6px;flex-wrap:wrap}.mm-l3c .n b{font-size:11.5px;border-radius:99px;padding:2px 8px;background:#FEE2E2;color:#B91C1C}.mm-l3c .n b.ok{background:#DCFCE7;color:#15803D}
.mm-l3c .pl{display:flex;flex-direction:column;gap:3px;font-size:12.5px;line-height:1.35;border-top:1px dashed var(--mm-line);padding-top:6px}.mm-l3c .pl em{font-style:normal;font-size:11px;font-weight:700;background:#FFF6D1;color:#854D0E;border-radius:99px;padding:0 6px}.mm-l3c .more{color:var(--mm-mu);font-weight:600;font-size:11.5px}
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
.mm-help{font-size:12.5px;color:var(--mm-mu);line-height:1.5;margin-top:8px}
.mm-a{color:inherit}`;

  function mount(el, opt) {
    opt = opt || {};
    if (!document.getElementById('mm-css')) { const st = document.createElement('style'); st.id = 'mm-css'; st.textContent = CSS; document.head.appendChild(st); }
    const S = { notes: null, state: { items: {}, ai: {} }, mode: 'loading', view: 'todo', ym: null, sel: null, filt: 'open', range: 'recent', q: '', open: {}, err: '' };
    try { const v = localStorage.getItem('gx-mom-view'); if (['todo', 'cal'].includes(v)) S.view = v; } catch (e) {}
    const RO = !!opt.view; el.classList.add('mm'); if (RO) el.classList.add('mm-ro');
    const toast = m => (window.toast ? window.toast(m) : null);

    async function load() {
      let r, j = null;
      try { r = await fetch(RO ? '/api/todo?mom=view&k=' + encodeURIComponent(opt.view) : '/api/todo?mom=1', { cache: 'no-store', credentials: 'same-origin' }); j = await r.json(); } catch (e) {}
      if (r && r.ok && j) { S.mode = 'online'; S.notes = j.notes; S.state = j.state || S.state; S.viewKey = j.viewKey || ''; }
      else if (!j && window.GXMOM_DEMO) { S.mode = 'preview'; const D = window.GXMOM_DEMO(); S.notes = D.notes; S.state = D.state; }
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
          const it = { key, m, b, i, ctx: b.t === 'h' ? '' : ctx, eff, src, ai, todo: you.todo || '', ts, vby: you.vby || '' }; L.push(it); if (b.t !== 'h') IT.push(it); }); });
    }
    const openOf = id => (BYM[id] || []).filter(x => x.eff === 'follow').length;

    /* ---------- render ---------- */
    function render() {
      if (S.mode === 'loading') { el.innerHTML = '<div class="mm-empty">Loading MoM…</div>'; return; }
      const ms = meetingsDesc(), recent = daysAgo(RECENT);
      const openRecent = IT.filter(x => x.eff === 'follow' && x.m.date && x.m.date >= recent).length, doneN = IT.filter(x => x.eff === 'done' && x.m.date && x.m.date >= recent).length;
      const nAt = S.notes && S.notes.at, stale = t => !t || Date.now() - new Date(t) > 5 * 864e5;
      el.innerHTML = `<div class="mm-top"><h2>MoM Aftersales</h2>${S.mode === 'preview' ? '<span class="mm-sync"><span class="old">Preview — contoh data (Contoh), not real notulen</span></span>' : ''}<span class="grow"></span>
          <div class="mm-sync"><span class="${stale(nAt) ? 'old' : ''}">📝 Notulen synced · <b>${ago(nAt)}</b></span>${S.state.aiAt ? `<span>✨ Claude triage · <b>${ago(S.state.aiAt)}</b></span>` : ''}</div>
          ${RO ? '<span class="mm-sync"><span>👀 View only</span></span>' : `${S.viewKey ? '<button class="btn sm" data-mm="vlink" type="button" title="Read-only link for other teams — they can see the MoM but cannot change anything">🔗 Copy Viewer Link</button>' : ''}<a class="btn sm" href="/mom-sync" target="_blank" rel="noopener" title="Sync the notulen now (auto every Tuesday & Saturday)">⟳ Sync Now</a>`}<button class="btn sm" data-mm="reload" type="button" aria-label="Reload">↻</button></div>
        ${S.mode === 'error' ? `<div class="banner e">Could not load MoM — ${esc(S.err)}</div>` : ''}
        ${S.mode !== 'error' && !ms.length ? `<div class="banner i">No notulen synced yet. Open <a href="/mom-sync" target="_blank" rel="noopener">/mom-sync</a> and use the <b>GX MoM · Notulen</b> bookmark (or wait for the Tuesday/Saturday auto sync).</div>` : ''}
        <div class="mm-k"><button type="button" class="r" data-kpi="open" aria-pressed="${S.view === 'todo' && S.filt === 'open'}"><span>Pending · Last ${RECENT} Days</span><b>${openRecent}</b><em>see list →</em></button><button type="button" class="g" data-kpi="done" aria-pressed="${S.view === 'todo' && S.filt === 'done'}"><span>Done · Last ${RECENT} Days</span><b>${doneN}</b><em>see list →</em></button><button type="button" data-kpi="cal" aria-pressed="${S.view === 'cal'}"><span>Meeting · ${MON[+S.ym.slice(5) - 1]} ${S.ym.slice(0, 4)}</span><b>${ms.filter(m => (m.date || '').startsWith(S.ym)).length}</b><em>calendar →</em></button></div>
        ${latest3()}
        <div class="mm-sw" role="tablist"><button type="button" data-mv="todo" aria-pressed="${S.view === 'todo'}">☑ MoM To-Do <span style="color:#DC2626">${openRecent || ''}</span></button><button type="button" data-mv="cal" aria-pressed="${S.view === 'cal'}">📅 By Meeting Date</button></div>
        <div id="mmView">${S.view === 'cal' ? viewCal() : viewFu()}</div>`;
    }

    /* the 3 most recent meetings (by notulen date) as cards */
    function latest3() {
      const L = meetingsDesc().filter(m => m.date).slice(0, 3); if (!L.length) return '';
      return `<div class="mm-l3">${L.map(m => { const I = BYM[m.id] || [], p = I.filter(x => x.eff === 'follow'), d = I.filter(x => x.eff === 'done').length, tp = (m.blocks || []).filter(b => b.t === 'h' && !/^notulen|^catatan|^update|^_+$|^tambahan|dispatcher|helpdesk|^vip$/i.test(b.x)).map(b => b.x.replace(/[:：]\s*$/, ''));
        return `<button type="button" class="mm-l3c" data-goto="${esc(m.id)}"><span class="d">${esc(dLong(m.date))}</span><span class="t">${tp.slice(0, 4).map(esc).join(' · ') || esc(m.title)}${tp.length > 4 ? ` <i>+${tp.length - 4} more</i>` : ''}</span>
          <span class="n"><b class="${p.length ? 'p' : 'ok'}">${p.length ? p.length + ' pending' : '✓ all done'}</b>${d ? `<b class="ok">${d} done</b>` : ''}</span>${p.length ? `<span class="pl">${p.slice(0, 3).map(x => `<span>• ${esc(x.b.x.length > 90 ? x.b.x.slice(0, 88) + '…' : x.b.x)}${x.ai && x.ai.pic ? ` <em>${esc(x.ai.pic)}</em>` : ''}</span>`).join('')}${p.length > 3 ? `<span class="more">+${p.length - 3} more</span>` : ''}</span>` : ''}</button>`; }).join('')}</div>`;
    }

    function itemHtml(x, showCtx = true) {
      const st = x.eff, tags = [];
      if (x.src === 'ai') tags.push(`<span class="ai" title="${esc((x.ai && x.ai.why) || 'Claude triage')}">✨ Claude</span>`); else if (x.src === 'auto') tags.push('<span title="Detected from keywords — confirm or change it">auto</span>'); else if (x.src === 'you') tags.push(x.vby ? `<span class="you">✓ ${esc(x.vby)} (viewer)</span>` : RO ? '<span class="you">set by SPV</span>' : '<span class="you">set by you</span>');
      if (x.ai && x.ai.pic) tags.push(`<span class="pic">PIC ${esc(x.ai.pic)}</span>`); if (x.ai && x.ai.due) tags.push(`<span class="pic">due ${esc(dShort(x.ai.due))}</span>`);
      if (x.todo) tags.push(`<span class="td">${x.ts === 'DONE' ? '✓ To-Do done' : '📌 In my To-Do'}</span>`);
      return `<div class="mm-it ${st === 'done' ? 'done' : st === 'info' ? 'info' : ''}" data-k="${esc(x.key)}"><button type="button" class="mm-ck" data-s="${st === 'done' ? 'follow' : 'done'}" title="${st === 'done' ? 'Reopen (still pending)' : 'Tick when it has an action / is done'}" aria-label="${st === 'done' ? 'Mark as not done' : 'Mark as done'}">${st === 'done' ? '✓' : ''}</button><div class="mm-body">${showCtx && x.ctx ? `<div class="mm-ctx">${esc(x.ctx)}</div>` : ''}<div class="mm-x">${esc(x.b.x)}</div>
        ${(x.b.c || []).map(c => `<div class="mm-cm">💬 ${esc(c)}</div>`).join('')}<div class="mm-tags">${tags.join('')}</div></div>
        <div class="mm-act">${x.todo || st === 'done' ? '' : '<button type="button" class="pri" data-todo title="Copy to Personal To-Do List">＋ My To-Do</button>'}${st !== 'info' ? '<button type="button" data-s="info" title="Not a to-do — information only">✕</button>' : '<button type="button" data-s="follow">＋ Make To-Do</button>'}</div></div>`;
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
          <div class="mm-dow">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<span>${x}</span>`).join('')}</div><div class="mm-days">${cells}</div>
          <div class="mm-ml">${inMonth.map(z => { const o = openOf(z.id); return `<button type="button" data-mid="${esc(z.id)}" class="${z.id === S.sel ? 's' : ''}"><span>${esc(z.date ? dLong(z.date).replace(/ \d{4}$/, '') : z.title)}</span><small class="${o ? '' : 'ok'}">${o ? o + ' open' : '✓'}</small></button>`; }).join('') || '<div class="mm-help">No meeting this month.</div>'}</div>
          <div class="mm-help">🟡 meeting day · red = pending items · ✓ = all done</div></div>
        <div>${m ? viewMeeting(m) : '<div class="mm-empty">Pick a meeting day on the calendar.</div>'}</div></div>`;
    }

    function viewMeeting(m) {
      const L = BYM[m.id] || [], fu = L.filter(x => x.eff === 'follow'), dn = L.filter(x => x.eff === 'done');
      return `<div class="mm-card"><div class="mm-dh"><h3>${esc(m.date ? dLong(m.date) : m.title)}</h3><button class="btn sm" type="button" data-allfu="${esc(m.id)}" ${fu.length ? '' : 'disabled'} title="Copy every open item of this meeting to the Personal To-Do List">＋ All to My To-Do</button></div>
        <div class="mm-sub">Notulen “${esc(m.title)}” · ${L.filter(x => x.b.t !== 'h').length} lines · ${fu.length} pending</div>
        <div class="mm-sec"><h4>Pending — No Action Yet <em>${fu.length}</em></h4>${fu.map(x => itemHtml(x)).join('') || '<div class="mm-empty">Everything from this meeting has an action 🎉</div>'}</div>
        ${dn.length ? `<div class="mm-sec"><h4>Done <em>${dn.length}</em></h4>${dn.map(x => itemHtml(x)).join('')}</div>` : ''}
        <div class="mm-sec"><details class="mm-notes" ${fu.length ? '' : 'open'}><summary>Full Notulen</summary>${L.map(x => noteLine(x)).join('')}</details></div></div>`;
    }
    function noteLine(x) {
      const b = x.b, cls = b.t === 'h' ? 'h' : b.t === 'tr' ? 'tr' : '', f = x.eff === 'follow' ? 'f' : x.eff === 'done' ? 'd' : '';
      return `<div class="mm-n ${cls} ${f}" data-k="${esc(x.key)}" style="padding-left:${(b.l || 0) * 18}px">${b.t === 'h' ? '' : '<span class="b"></span>'}<div class="tx">${esc(b.x)}${(b.c || []).map(c => `<div class="mm-cm">💬 ${esc(c)}</div>`).join('')}</div>
        ${b.t === 'h' ? '' : `<span class="q">${x.eff !== 'follow' ? '<button type="button" data-s="follow" title="Mark as follow-up">⚑</button>' : ''}${x.eff !== 'done' ? '<button type="button" data-s="done" title="Mark done">✓</button>' : ''}${x.eff !== 'info' ? '<button type="button" data-s="info" title="Just information">✕</button>' : ''}</span>`}</div>`;
    }
    function viewFu() {
      const recent = daysAgo(RECENT), q = S.q.toLowerCase();
      const L = IT.filter(x => (S.filt === 'all' ? x.eff !== 'info' : x.eff === (S.filt === 'open' ? 'follow' : 'done')) && (S.range === 'all' || (x.m.date && x.m.date >= recent)) && (!q || (x.b.x + ' ' + x.ctx + ' ' + (x.b.c || []).join(' ')).toLowerCase().includes(q)));
      const groups = []; L.forEach(x => { let g = groups.find(z => z.m === x.m); if (!g) groups.push(g = { m: x.m, L: [] }); g.L.push(x); });
      groups.sort((a, b) => String(b.m.date || '').localeCompare(String(a.m.date || '')));
      return `<div class="mm-bar"><span class="mm-chip">${[['open', 'Pending'], ['done', 'Done'], ['all', 'All']].map(([k, n]) => `<button type="button" data-filt="${k}" aria-pressed="${S.filt === k}">${n}</button>`).join('')}</span>
          <span class="mm-chip">${[['recent', 'Last ' + RECENT + ' Days'], ['all', 'All Dates']].map(([k, n]) => `<button type="button" data-range="${k}" aria-pressed="${S.range === k}">${n}</button>`).join('')}</span><span class="grow"></span>
          <input type="search" id="mmQ" placeholder="Search topics…" value="${esc(S.q)}" aria-label="Search MoM items"></div>
        ${groups.map(g => `<div class="mm-grp"><button type="button" data-goto="${esc(g.m.id)}">📅 ${esc(g.m.date ? dLong(g.m.date) : g.m.title)} <small>${g.L.length} item(s) · open notulen →</small></button>${g.L.map(x => itemHtml(x)).join('')}</div>`).join('') || `<div class="mm-empty">${S.filt === 'open' ? 'Tidak ada topik yang belum ada action' + (S.range === 'recent' ? ' dalam ' + RECENT + ' Hari Terakhir' : '') + ' 🎉' : 'Kosong.'}</div>`}
        <div class="mm-help">Points discussed in the notulen that have no action / decision yet. Detected automatically, then reviewed by Claude on every Tuesday & Saturday sync (✨ Claude, with PIC when the notes name one). ${RO ? 'Tick ☐ when the point is done — your name is shown on it, and the SPV sees it right away.' : `Tick ☐ when it has an action, ✕ when it is only information — your choice is kept after every sync.`}</div>`;
    }

    /* ---------- actions ---------- */
    const vName = () => { let n = ''; try { n = localStorage.getItem('gx-mom-name') || ''; } catch (e) {} return n; };
    async function setState(key, patch) {
      if (RO) { if (!['done', 'follow'].includes(patch.s)) return false;
        if (!vName()) { const n = (prompt('Your name (shown on the items you tick):') || '').trim().slice(0, 40); if (!n) return false; try { localStorage.setItem('gx-mom-name', n); } catch (e) {} } }
      const prev = JSON.parse(JSON.stringify(S.state.items[key] || null));
      const cur = { ...(S.state.items[key] || {}) }; if ('s' in patch) { if (patch.s) cur.s = patch.s; else delete cur.s; } if (patch.todo) cur.todo = patch.todo;
      S.state.items[key] = cur; index(); render();   // optimistic
      if (S.mode !== 'online') { toast('Preview mode — not saved'); return true; }
      try { const r = RO ? await fetch('/api/todo?mom=view&k=' + encodeURIComponent(opt.view), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'set', key, s: patch.s, by: vName() }) })
          : await fetch('/api/todo?mom=1', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'set', key, ...patch }) }); const j = await r.json().catch(() => null);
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
      if (e.target.closest('[data-mm="vlink"]')) { const u = new URL('/mom-view?k=' + S.viewKey, location.href).href; try { await navigator.clipboard.writeText(u); toast('Viewer link copied ✓ — read only'); } catch (er) { prompt('Copy the viewer link:', u); } return; }
      const ym = e.target.closest('[data-ym]'); if (ym) { let [y, m] = S.ym.split('-').map(Number); m += +ym.dataset.ym; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } S.ym = `${y}-${String(m).padStart(2, '0')}`; return render(); }
      const md = e.target.closest('[data-mid]'); if (md) { S.sel = md.dataset.mid; return render(); }
      const go = e.target.closest('[data-goto]'); if (go) { const m = S.notes.meetings.find(z => z.id === go.dataset.goto); S.sel = m.id; S.ym = (m.date || today()).slice(0, 7); S.view = 'cal'; try { localStorage.setItem('gx-mom-view', 'cal'); } catch (er) {} render(); el.scrollIntoView({ behavior: 'smooth' }); return; }
      const f = e.target.closest('[data-filt]'); if (f) { S.filt = f.dataset.filt; return render(); }
      const rg = e.target.closest('[data-range]'); if (rg) { S.range = rg.dataset.range; return render(); }
      const kp = e.target.closest('[data-kpi]'); if (kp) { const v = kp.dataset.kpi; if (v === 'cal') S.view = 'cal'; else { S.view = 'todo'; S.filt = v; S.range = 'recent'; } try { localStorage.setItem('gx-mom-view', S.view); } catch (er) {} render(); const t = el.querySelector('#mmView'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (RO && (e.target.closest('[data-allfu],[data-todo]') || (e.target.closest('[data-s]') && !e.target.closest('.mm-ck')))) return;
      const all = e.target.closest('[data-allfu]'); if (all) { const L = (BYM[all.dataset.allfu] || []).filter(x => x.eff === 'follow' && !x.todo); all.disabled = true; let n = 0; for (const x of L) { if (await toTodo(x)) n++; } toast(n + ' item added to My To-Do ✓'); return; }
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
