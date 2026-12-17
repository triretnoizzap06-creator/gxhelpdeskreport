/* Notification bell for Home and Helpdesk Management (/spv).
   Put <div id="gxBell"></div> in the header and load this script.
   SPV  → reviews, daily updates, comments & notes from both teams + personal to-do due today / overdue.
   Team member → tasks & notes for them, mentions, Putri's replies, team tasks due soon.
   "Seen" is kept per browser (localStorage) only for the red badge; the data itself comes from the server. */
(function () {
  const host = document.getElementById('gxBell'); if (!host || window.__gxBell) return; window.__gxBell = 1;
  const css = `.gxb{position:relative;--gb-bg:#fff;--gb-ink:#1D1D1F;--gb-line:#E5E5EA;--gb-mut:#6E6E73;--gb-hov:rgba(118,118,128,.1)}
@media (prefers-color-scheme:dark){html:not([data-theme="light"]) .gxb.dk{--gb-bg:#1C1C1E;--gb-ink:#F5F5F7;--gb-line:#38383A;--gb-mut:#98989D;--gb-hov:rgba(255,255,255,.08)}}
html[data-theme="dark"] .gxb.dk{--gb-bg:#1C1C1E;--gb-ink:#F5F5F7;--gb-line:#38383A;--gb-mut:#98989D;--gb-hov:rgba(255,255,255,.08)}
.gxb>button{position:relative;width:40px;height:40px;border-radius:12px;border:1px solid var(--gb-line);background:var(--gb-bg);display:grid;place-items:center;cursor:pointer;padding:0}
.gxb>button svg{width:21px;height:21px;fill:none;stroke:var(--gb-ink);stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.gxb.ring>button svg{animation:gxbr 2.4s ease-in-out infinite;transform-origin:50% 4px}@keyframes gxbr{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(16deg)}78%{transform:rotate(-14deg)}82%{transform:rotate(10deg)}86%{transform:rotate(-6deg)}90%{transform:rotate(3deg)}}
@media (prefers-reduced-motion:reduce){.gxb.ring>button svg{animation:none}}
.gxb .bdg{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:#FF3B30;color:#fff;font:800 11px/18px Inter,-apple-system,sans-serif;text-align:center;padding:0 5px;border:2px solid var(--gb-bg)}
.gxb .pan{position:absolute;right:0;top:48px;width:min(380px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--gb-bg);color:var(--gb-ink);border:1px solid var(--gb-line);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.18);z-index:60;padding:6px;text-align:left}
.gxb .bh{display:flex;align-items:center;padding:10px 12px 6px;font:700 16px/1.2 Inter,-apple-system,sans-serif}.gxb .bh span{margin-left:auto;font-size:12px;font-weight:500;color:var(--gb-mut)}
.gxb .gb-it{display:flex;gap:10px;border-radius:12px;padding:10px 12px;text-decoration:none;color:var(--gb-ink);font:13.5px/1.35 Inter,-apple-system,sans-serif}.gxb .gb-it:hover{background:var(--gb-hov)}
.gxb .gb-ic{font-size:18px;line-height:1.2;flex:none;width:24px;text-align:center;background:none;box-shadow:none}.gxb .gb-it small{display:block;color:var(--gb-mut);font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.gxb .gb-it.new{background:rgba(10,132,255,.07)}.gxb .gb-it.new::after{content:'';flex:none;width:8px;height:8px;border-radius:50%;background:#0A84FF;align-self:center;margin-left:auto}.gxb .gb-it.r b{color:#D70015}
.gxrem{position:fixed;right:16px;top:72px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;max-width:min(360px,calc(100vw - 32px))}
.gxrem a{display:flex;gap:10px;align-items:flex-start;background:#1D1D1F;color:#fff;text-decoration:none;border-radius:14px;padding:12px 14px;box-shadow:0 14px 40px rgba(0,0,0,.28);font:13.5px/1.4 Inter,-apple-system,sans-serif;animation:gxrin .25s ease-out}@keyframes gxrin{from{transform:translateY(-12px);opacity:0}}
.gxrem a b{display:block;font-size:12px;color:#FCD34D;letter-spacing:.02em}.gxrem a span{flex:1;min-width:0}.gxrem a i{font-style:normal;color:#A1A1AA;font-size:18px;line-height:1;padding:0 2px;cursor:pointer}
.gxb .em{padding:24px;text-align:center;color:var(--gb-mut);font:13px Inter,-apple-system,sans-serif}.gxb [hidden]{display:none!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  host.className = 'gxb' + (host.dataset.dark != null ? ' dk' : '');
  host.innerHTML = `<button type="button" aria-label="Notifications" aria-expanded="false" aria-haspopup="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><b class="bdg" hidden></b></button><div class="pan" hidden></div>`;
  const btn = host.querySelector('button'), pan = host.querySelector('.pan'), bdg = host.querySelector('.bdg');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => String(s == null ? '' : s).replace(/\*+/g, '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const wita = (o = 0) => new Date(Date.now() + 8 * 36e5 + o * 864e5).toISOString();
  const t0 = () => wita().slice(0, 10), tmr = () => wita(1).slice(0, 10), hm = () => wita().slice(11, 16);
  const recent = at => at && Date.now() - new Date(at).getTime() < 30 * 864e5;
  const fmtD = t => t && t.due ? new Date(t.due + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + (t.due_time ? ' · ' + t.due_time : '') : '';
  const late = t => t.due && (t.due < t0() || (t.due === t0() && t.due_time && hm() > t.due_time));
  const getJ = async u => { try { const r = await fetch(u, { cache: 'no-store', credentials: 'same-origin' }); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  let U = null, ITEMS = [], KEY = '', NICK = {};
  const nkOf = (R, n) => { if (n === 'SPV') return 'Putri Izza'; const x = (R || []).find(y => y.name === n); return (x && x.nick) || NICK[n] || String(n || '—').split(' ')[0]; };
  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const markSeen = () => { try { const s = seen(); ITEMS.forEach(x => s.add(x.id)); localStorage.setItem(KEY, JSON.stringify([...s].slice(-500))); } catch (e) {} };

  async function collect() {
    const out = [], isSpv = U && U.authed && !U.member, me = U && U.member;
    if (isSpv) {
      const nm = (() => { const [y, m] = t0().slice(0, 7).split('-').map(Number); return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); })();
      const [hd, am, mine, mine2] = await Promise.all([getJ('/api/todo?board=HD'), getJ('/api/todo?board=AM'), getJ('/api/todo?month=' + t0().slice(0, 7)), getJ('/api/todo?month=' + nm)]);
      REM.tasks = [...((mine && mine.tasks) || []), ...((mine2 && mine2.tasks) || [])].filter(t => !t.team && t.status !== 'DONE' && t.due);
      [['HD', hd], ['AM', am]].forEach(([tm, j]) => { const B = j && j.board; if (!B) return; const R = B.roster || [], nk = n => nkOf(R, n), lab = tm === 'AM' ? 'AM' : 'Helpdesk';
        (B.tasks || []).filter(t => t.assignee === 'SPV' && t.status !== 'DONE').forEach(t => out.push({ id: 'rv:' + t.id + ':' + (t.updated_at || ''), ic: '📥', tx: `<b>For your review</b> · ${esc(plain(t.title))}`, sub: lab + ' · from ' + nk(t.by), go: '/spv#todo', at: t.at }));
        (B.eos || []).filter(r => !r.seen).forEach(r => out.push({ id: 'es:' + r.id, ic: '📝', tx: `<b>Daily update · ${esc(nk(r.by))}</b>${(r.to || []).length ? ' · @' + esc(r.to.map(nk).join(', @')) : ''}`, sub: lab + ' · ' + plain(r.text), go: '/spv#todo', at: r.at }));
        (B.eos || []).filter(r => recent(r.at)).forEach(r => (r.comments || []).filter(c => c.by !== 'SPV').forEach(c => out.push({ id: 'ec:' + c.id, ic: '💬', tx: `<b>${esc(nk(c.by))} commented</b> · ${esc(nk(r.by))}’s daily update`, sub: lab + ' · ' + plain(c.text), go: '/spv#todo', at: c.at })));
        Object.values(B.tcm || {}).forEach(L => (L || []).filter(c => c.by !== 'SPV' && recent(c.at) && (c.to || []).includes('SPV')).forEach(c => { const m = true;   /* team comments = notes; SPV is notified only when @mentioned */ out.push({ id: 'tc:' + c.id, ic: m ? '📣' : '💬', tx: `<b>${esc(nk(c.by))} ${m ? 'mentioned you' : 'commented'}</b> · ${esc(plain(c.tt || 'team task'))}`, sub: lab + ' · ' + plain(c.text), go: '/spv#todo', at: c.at }); }));
        (B.notes || []).filter(n => n.to === 'SPV' && !n.seen).forEach(n => out.push({ id: 'ns:' + n.id, ic: '🗒', tx: `<b>Note from ${esc(nk(n.by))}</b>`, sub: lab + ' · ' + plain(n.text), go: '/spv#todo', at: n.at })); });
      for (const [bid, lab, hs] of [['gx', 'GX Connect', '#cr'], ['gxone', 'GX One', '#cr-gxone'], ['tmrw', 'TMRW Labs', '#cr-tmrw']]) { const cr = await getJ('/api/todo?cr=' + bid); ((cr && cr.board && cr.board.tickets) || []).forEach(t => (t.comments || []).filter(c => !c.spv && c.src !== 'gdoc' && recent(c.at)).forEach(c => out.push({ id: 'cr:' + c.id, ic: '🛠', tx: `<b>${esc(c.by)} commented</b> · ${esc(plain(t.title))}`, sub: lab + ' Improvement · ' + plain(c.text), go: '/spv' + hs, at: c.at }))); }
      ((mine && mine.tasks) || []).filter(t => !t.team && t.status !== 'DONE' && t.due && t.due <= tmr()).forEach(t => out.push({ id: 'pd:' + t.id + ':' + t.due + (t.due_time || ''), ic: late(t) ? '⏰' : '📅', cls: late(t) ? 'r' : '', tx: `<b>${late(t) ? 'Overdue' : t.due === t0() ? 'Due today' : 'Due tomorrow'}</b> · ${esc(plain(t.title))}`, sub: 'Personal to-do · ' + fmtD(t), go: '/spv#todo', at: t.due + 'T' + (t.due_time || '00:00') }));
    } else if (me && me.team) {
      const tm = me.team, who = me.name, dash = tm === 'AM' ? '/dashboard-am' : '/dashboard-helpdesk';
      const [bj, tj] = await Promise.all([getJ('/api/todo?board=' + tm), getJ('/api/todo?team=' + tm)]); const B = (bj && bj.board) || {}, R = B.roster || [];
      const nk = n => nkOf(R, n);
      (B.tasks || []).filter(t => t.assignee === who && t.by && t.by !== who && t.status !== 'DONE').forEach(t => out.push({ id: 'as:' + t.id, ic: '📌', cls: late(t) ? 'r' : '', tx: `<b>Task from ${esc(nk(t.by))}</b> · ${esc(plain(t.title))}`, sub: t.due ? 'Due ' + fmtD(t) : 'No due date', go: dash, at: t.at }));
      ((tj && tj.tasks) || []).filter(t => t.status !== 'DONE' && (t.assignee === who || !t.assignee)).forEach(t => { if (t.due && t.due <= tmr()) out.push({ id: 'ds:' + t.id + ':' + t.due, ic: late(t) ? '⏰' : '📅', cls: late(t) ? 'r' : '', tx: `<b>${late(t) ? 'Overdue' : t.due === t0() ? 'Due today' : 'Due tomorrow'}</b> · ${esc(plain(t.title))}`, sub: fmtD(t), go: dash, at: t.due }); else if (t.status === 'NOT STARTED' && t.assignee === who) out.push({ id: 'nw:' + t.id, ic: '🆕', tx: `<b>New task</b> · ${esc(plain(t.title))}`, sub: t.due ? 'Due ' + fmtD(t) : 'No due date', go: dash, at: t.updated_at }); });
      (B.tasks || []).filter(t => t.spvReply && (t.by === who || t.assignee === who)).forEach(t => out.push({ id: 'rp:' + t.id + ':' + String(t.spvReply).length, ic: '⭐', tx: `<b>Putri Izza replied</b> · ${esc(plain(t.title))}`, sub: plain(t.spvReply), go: dash, at: t.spvAt }));
      (B.eos || []).filter(r => r.by !== who && ((r.to || []).includes(who) || r.all) && recent(r.at)).forEach(r => out.push({ id: 'eo:' + r.id, ic: (r.to || []).includes(who) ? '📣' : '📝', tx: (r.to || []).includes(who) ? `<b>${esc(nk(r.by))} mentioned you</b> · daily update` : `<b>Daily update from ${esc(nk(r.by))}</b>`, sub: plain(r.text), go: dash, at: r.at }));
      (B.eos || []).filter(r => recent(r.at) && (r.by === who || (r.to || []).includes(who))).forEach(r => (r.comments || []).filter(c => c.by !== who).forEach(c => out.push({ id: 'ec:' + c.id, ic: '💬', tx: `<b>${esc(nk(c.by))} commented</b> · daily update`, sub: plain(c.text), go: dash, at: c.at })));
      Object.values(B.tcm || {}).forEach(L => (L || []).filter(c => c.by !== who && recent(c.at) && ((c.to || []).includes(who) || (c.asg === who && c.by === 'SPV'))).forEach(c => { const m = (c.to || []).includes(who); out.push({ id: 'tc:' + c.id, ic: m ? '📣' : '💬', tx: `<b>${esc(nk(c.by))} ${m ? 'mentioned you' : 'commented'}</b> · ${esc(plain(c.tt || 'a task'))}`, sub: plain(c.text), go: dash, at: c.at }); }));
      (B.notes || []).filter(n => (n.to === who || !n.to) && n.by !== who && recent(n.at)).forEach(n => out.push({ id: 'nt:' + n.id, ic: '🗒', tx: `<b>Note from ${esc(nk(n.by))}</b>${n.to ? '' : ' · to the team'}`, sub: plain(n.text), go: dash, at: n.at }));
    }
    return out.sort((a, b) => (b.cls === 'r') - (a.cls === 'r') || String(b.at || '').localeCompare(String(a.at || '')));
  }
  function badge() { const s = seen(), un = ITEMS.filter(x => !s.has(x.id)).length; bdg.hidden = !un; bdg.textContent = un > 9 ? '9+' : un; host.classList.toggle('ring', !!un); }
  function paint() {
    const s = seen(); badge();
    pan.innerHTML = `<div class="bh">Notifications<span>${ITEMS.length ? ITEMS.length + ' item' + (ITEMS.length > 1 ? 's' : '') : ''}</span></div>` +
      (ITEMS.length ? ITEMS.slice(0, 40).map(x => `<a class="gb-it ${x.cls || ''}${s.has(x.id) ? '' : ' new'}" href="${esc(x.go)}"><span class="gb-ic">${x.ic}</span><span>${x.tx}<small>${esc(x.sub || '')}</small></span></a>`).join('') : '<div class="em">You’re all caught up ✓</div>');
  }
  async function refresh() { if (!U) return; ITEMS = await collect(); paint(); remCheck(); }

  /* ---------- Reminders for the SPV's personal to-do: H-1 (day before, at the due time or 09:00) and 30 minutes before the due time.
     Shown as a card on any open dashboard page with the bell + a desktop pop-up when the browser allows notifications. On/off per browser. ---------- */
  const REM = { tasks: [] };
  const remOn = () => { try { return localStorage.getItem('gx-rem-on') !== '0'; } catch (e) { return true; } };
  const fired = () => { try { return new Set(JSON.parse(localStorage.getItem('gx-rem-fired') || '[]')); } catch (e) { return new Set(); } };
  const markFired = k => { try { const f = fired(); f.add(k); localStorage.setItem('gx-rem-fired', JSON.stringify([...f].slice(-400))); } catch (e) {} };
  const at = (d, t) => Date.parse(`${d}T${t}:00+08:00`);
  const dLab = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  let box = null;
  function remShow(k, head, title, sub) {
    if (!box) { box = document.createElement('div'); box.className = 'gxrem'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const a = document.createElement('a'); a.href = '/spv#todo'; a.innerHTML = `<em style="font-size:20px;font-style:normal;flex:none">⏰</em><span><b>${esc(head)}</b>${esc(title)}<small style="display:block;color:#A1A1AA;margin-top:2px">${esc(sub)}</small></span><i title="Dismiss" aria-label="Dismiss">×</i>`;
    a.querySelector('i').onclick = e => { e.preventDefault(); e.stopPropagation(); a.remove(); }; box.prepend(a); while (box.children.length > 4) box.lastChild.remove();
    try { if (window.Notification && Notification.permission === 'granted') { const n = new Notification('⏰ ' + head, { body: title + '\n' + sub, tag: k, icon: '/mark.png', requireInteraction: true }); n.onclick = () => { window.focus(); if (location.pathname !== '/spv') location.href = '/spv#todo'; n.close(); }; } } catch (e) {}
    try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.08, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .6); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .6); } catch (e) {}
  }
  function remCheck() {
    if (!remOn() || !REM.tasks.length) return; const now = Date.now(), F = fired();
    REM.tasks.forEach(t => { const title = plain(t.title), tm = /^\d\d:\d\d$/.test(t.due_time || '') ? t.due_time : '';
      const due = tm ? at(t.due, tm) : at(t.due, '23:59'), prev = new Date(Date.parse(t.due + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10);
      const L = [['h1', tm ? due - 864e5 : at(prev, '09:00'), 'Besok — H-1 reminder', 'Due ' + dLab(t.due) + (tm ? ' · ' + tm : '')]];
      if (tm) L.push(['m30', due - 30 * 6e4, '30 menit lagi', 'Due today · ' + tm]);
      const h1End = tm ? due - 30 * 6e4 : at(t.due, '00:00');   // the H-1 reminder is only useful until the next reminder / the due day starts
      L.forEach(([ty, when, head, sub]) => { const k = [t.id, ty, t.due, tm].join('|'); if (F.has(k) || now < when || now >= (ty === 'h1' ? h1End : due)) return; markFired(k); remShow(k, head, title, sub); }); });
  }
  window.GXREM = { on: remOn, check: remCheck, async toggle() {
    if (remOn()) { try { localStorage.setItem('gx-rem-on', '0'); } catch (e) {} return 'Reminders off for this browser'; }
    try { localStorage.setItem('gx-rem-on', '1'); } catch (e) {}
    let p = window.Notification ? Notification.permission : 'unsupported'; if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) {} }
    remCheck(); return p === 'granted' ? 'Reminders on — pop-ups H-1 and 30 min before due' : 'Reminders on (in the dashboard). Allow notifications in the browser for desktop pop-ups';
  } };
  setInterval(remCheck, 30000);
  btn.addEventListener('click', e => { e.stopPropagation(); const open = pan.hidden; pan.hidden = !open; btn.setAttribute('aria-expanded', open); if (open) { paint(); markSeen(); badge(); } else paint(); });
  pan.addEventListener('click', e => { const a = e.target.closest('a.gb-it'); if (!a) return; const u = new URL(a.href, location.href); pan.hidden = true;
    if (u.pathname === location.pathname) { e.preventDefault(); if (location.hash !== u.hash) location.hash = u.hash; const ib = document.getElementById('inbox'); if (ib && ib.firstChild) ib.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  document.addEventListener('click', e => { if (!pan.hidden && !host.contains(e.target)) { pan.hidden = true; btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) { pan.hidden = true; btn.setAttribute('aria-expanded', false); btn.focus(); } });
  window.gxBellRefresh = refresh;
  (async () => { U = window.GXUSER || await getJ('/api/login'); if (!U || !(U.authed || U.member)) { host.hidden = true; return; }
    KEY = 'gx-bell-seen-' + (U.member ? U.member.name : 'SPV');
    const ml = await getJ('/api/login?members=1'); ((ml && ml.members) || []).forEach(m => { if (m && m.name) NICK[m.name] = m.nick || m.name.split(' ')[0]; });
    await refresh(); window.dispatchEvent(new Event('gx-rem-ready')); setInterval(() => { if (!document.hidden) refresh(); }, 120000); })();
})();
