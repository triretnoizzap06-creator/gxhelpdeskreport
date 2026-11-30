/* Customer Visit Report — turns a technician-visit summary into a clean image for the customer.
   Paste the text → fields are filled automatically → edit anything → pick a style → Download PNG / Copy image.
   Nothing is saved: customer data stays in this browser tab only. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const L = {
    id: { doc: 'LAPORAN KUNJUNGAN TEKNISI', title: 'Hasil Pengecekan Teknisi', intro: 'Berikut hasil pengecekan teknisi kami:', cust: 'Detail Pelanggan', loc: 'Location ID', circ: 'Circuit ID', name: 'Account Name', addr: 'Alamat', issue: 'Kendala', steps: 'Penanganan & Hasil', dev: 'Kebutuhan Perangkat', concl: 'Kesimpulan', date: 'Tanggal kunjungan', tech: 'Teknisi', ticket: 'No. Ticket', by: 'Disiapkan oleh', team: 'GlobalXtreme Customer Support', thanks: 'Terima kasih atas kepercayaan Anda kepada GlobalXtreme.', st: { done: 'Selesai', prog: 'Dalam proses', fu: 'Perlu tindak lanjut' } },
    en: { doc: 'TECHNICIAN VISIT REPORT', title: 'Technician Check Results', intro: 'Here are the results of our technician’s visit:', cust: 'Customer Details', loc: 'Location ID', circ: 'Circuit ID', name: 'Account Name', addr: 'Address', issue: 'Issue', steps: 'Action & Result', dev: 'Equipment Needed', concl: 'Conclusion', date: 'Visit date', tech: 'Technician', ticket: 'Ticket No.', by: 'Prepared by', team: 'GlobalXtreme Customer Support', thanks: 'Thank you for trusting GlobalXtreme.', st: { done: 'Completed', prog: 'In progress', fu: 'Follow-up needed' } },
  };
  const STYLES = {
    clean: { name: 'Clean', bg: '#FFFFFF', head: '#FFFFFF', headInk: '#1D1D1F', sub: '#6E6E73', accent: '#F5B400', logo: 'wordmark.png', card: '#F5F5F7', ink: '#1D1D1F', mut: '#6E6E73', line: '#E5E5EA', bar: true },
    brand: { name: 'GX Yellow', bg: '#FFFFFF', head: '#F5C518', headInk: '#111111', sub: 'rgba(17,17,17,.7)', accent: '#111111', logo: 'wordmark.png', card: '#FFF8DC', ink: '#1D1D1F', mut: '#6E6E73', line: '#F0E3A8' },
    navy: { name: 'Navy', bg: '#FFFFFF', head: '#0B1B33', headInk: '#FFFFFF', sub: 'rgba(255,255,255,.7)', accent: '#F5C518', logo: 'wordmark-white.png', card: '#F2F4F8', ink: '#0B1B33', mut: '#5B6475', line: '#E2E6EE' },
  };
  const KEYS = [
    ['loc', /^(location\s*id|loc(ation)?\s*id|uid)$/i], ['circ', /^(circuit\s*id|cid)$/i], ['name', /^(account\s*name|nama( pelanggan| customer)?|customer( name)?)$/i],
    ['addr', /^(address|alamat)$/i], ['status', /^status$/i], ['issue', /^(kendala|keluhan|issue|problem|complaint)$/i],
    ['steps', /^(penanganan(\s*&\s*hasil)?|tindakan|action(\s*&\s*result)?|handling|hasil)$/i], ['dev', /^(kebutuhan perangkat|perangkat|equipment( needed)?|device(s)?)$/i],
    ['concl', /^(kesimpulan|conclusion|summary)$/i], ['tech', /^(teknisi|technician)$/i], ['ticket', /^(no\.?\s*ticket|ticket( no\.?)?|tiket)$/i], ['date', /^(tanggal|date|tanggal kunjungan|visit date)$/i],
  ];
  const LIST = { steps: 1, dev: 1 };
  function parse(txt) {
    const F = { intro: '', loc: '', circ: '', name: '', addr: '', status: '', issue: '', steps: [], dev: [], concl: '', tech: '', ticket: '', date: '' };
    let cur = null;
    String(txt || '').replace(/\r/g, '').split('\n').forEach(raw => {
      const line = raw.trim(); if (!line) return;
      const bullet = line.match(/^(?:[*\-•–·]|\d+[.)])\s*(.+)$/);
      const kv = !bullet && line.match(/^([A-Za-z][A-Za-z .&/]{1,30}?)\s*:\s*(.*)$/);
      const key = kv && (KEYS.find(([, re]) => re.test(kv[1].trim())) || [])[0];
      if (key) { cur = key; const v = kv[2].trim(); if (LIST[key]) { if (v) F[key].push(v); } else F[key] = v; return; }
      if (/^detail (pelanggan|customer)$|^customer details?$/i.test(line)) { cur = null; return; }
      if (bullet && cur && LIST[cur]) { F[cur].push(bullet[1].trim()); return; }
      if (cur && LIST[cur]) { F[cur].push(line.replace(/^[*\-•]\s*/, '')); return; }
      if (cur && typeof F[cur] === 'string' && F[cur]) { F[cur] += ' ' + line; return; }
      if (!F.loc && !F.name && !F.intro) F.intro = line;
    });
    return F;
  }
  const stKind = s => /selesai|done|complete|solved|normal/i.test(s) ? 'done' : /tindak lanjut|follow|pending|butuh|perlu/i.test(s) ? 'fu' : s ? 'prog' : 'done';
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d, lang) => { const x = new Date(String(d || today()).slice(0, 10) + 'T00:00:00'); return isNaN(x) ? String(d) : x.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- canvas drawing ---------- */
  const IMG = {};
  const loadImg = src => IMG[src] || (IMG[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  function wrap(ctx, text, w) { const out = []; String(text || '').split('\n').forEach(par => { let line = ''; par.split(/\s+/).forEach(word => { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }); out.push(line); }); return out; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  async function draw(cv, F, o) {
    const S = STYLES[o.style] || STYLES.clean, T = L[o.lang] || L.id, W = 1080, P = 64, CW = W - P * 2, SC = 2;
    const logo = await loadImg(S.logo);
    const ctx = cv.getContext('2d');
    const plan = dry => {   // returns total height; draws when !dry
      let y = 0; const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
      const txt = (t, x, yy, col) => { if (!dry) { ctx.fillStyle = col; ctx.fillText(t, x, yy); } };
      /* header */
      const HH = 220;
      if (!dry) { ctx.fillStyle = S.bg; ctx.fillRect(0, 0, W, 99999); ctx.fillStyle = S.head; ctx.fillRect(0, 0, W, HH); if (S.bar) { ctx.fillStyle = S.accent; ctx.fillRect(0, HH - 6, W, 6); } }
      if (logo && !dry) { const lh = 44, lw = logo.width * lh / logo.height; ctx.drawImage(logo, P, 52, lw, lh); }
      f('700', 17); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right'; txt(T.doc, W - P, 72, S.sub); f('600', 20); txt(fmtDate(F.date, o.lang), W - P, 100, S.headInk); ctx.textAlign = 'left';
      f('800', 46); txt(T.title, P, 175, S.headInk);
      y = HH + 44;
      /* intro + status */
      const k = stKind(F.status), KNOWN = [...Object.values(L.id.st), ...Object.values(L.en.st)].map(x => x.toLowerCase()), stTxt = !F.status || KNOWN.includes(F.status.trim().toLowerCase()) ? T.st[k] : F.status, stCol = { done: ['#E8F7EE', '#1E8E3E'], prog: ['#FFF4E0', '#B25E00'], fu: ['#FDECEC', '#C62828'] }[k];
      f('500', 24); const intro = !F.intro || [L.id.intro, L.en.intro].map(x => x.replace(/[:\s]+$/, '').toLowerCase()).includes(F.intro.replace(/[:\s]+$/, '').toLowerCase()) ? T.intro : F.intro; const il = wrap(ctx, intro, CW - 260); il.forEach((l, i) => txt(l, P, y + i * 34, S.mut));
      f('700', 22); const sw = ctx.measureText(stTxt).width + 56;
      if (!dry) { rr(ctx, W - P - sw, y - 30, sw, 44, 22); ctx.fillStyle = stCol[0]; ctx.fill(); ctx.fillStyle = stCol[1]; ctx.beginPath(); ctx.arc(W - P - sw + 24, y - 8, 7, 0, 7); ctx.fill(); ctx.fillText(stTxt, W - P - sw + 40, y); }
      y += Math.max(il.length * 34, 20) + 26;
      /* customer card */
      const rows = [[T.loc, F.loc, T.circ, F.circ], [T.name, F.name], [T.addr, F.addr]]; if (F.tech || F.ticket) rows.push([T.tech, F.tech, T.ticket, F.ticket]);
      const cardTop = y;
      const card = on => { let cy = cardTop + 40; const tx = (t, x, yy, col) => { if (on) { ctx.fillStyle = col; ctx.fillText(t, x, yy); } };
        f('800', 15); tx(T.cust.toUpperCase(), P + 32, cy, S.mut); cy += 26;
        rows.forEach(r => { const half = r.length === 4, colW = half ? (CW - 64 - 24) / 2 : CW - 64; let rh = 0;
          for (let c = 0; c < r.length; c += 2) { if (!r[c + 1] && half) continue; const x = P + 32 + (c ? colW + 24 : 0); f('600', 16); tx(r[c], x, cy + 14, S.mut); f('700', 25); const vl = wrap(ctx, r[c + 1] || '—', colW); vl.forEach((l, i) => tx(l, x, cy + 48 + i * 33, S.ink)); rh = Math.max(rh, 48 + (vl.length - 1) * 33 + 22); }
          cy += rh + 12; });
        return cy - cardTop + 8; };
      const cardH = card(false); if (!dry) { rr(ctx, P, cardTop, CW, cardH, 26); ctx.fillStyle = S.card; ctx.fill(); card(true); }
      y = cardTop + cardH + 46;
      /* sections */
      const head = (t, icon) => { if (!dry) { ctx.fillStyle = S.accent === '#111111' ? '#F5C518' : S.accent; rr(ctx, P, y - 26, 8, 32, 4); ctx.fill(); } f('800', 28); txt(t, P + 24, y, S.ink); y += 34; };
      if (F.issue) { head(T.issue); f('500', 24); wrap(ctx, F.issue, CW).forEach(l => { txt(l, P, y + 8, S.ink); y += 36; }); y += 34; }
      if ((F.steps || []).length) { head(T.steps); y += 10; const n = F.steps.length;
        F.steps.forEach((s, i) => { f('500', 23); const ls = wrap(ctx, s, CW - 70); const h = ls.length * 34;
          if (!dry) { if (i < n - 1) { ctx.fillStyle = S.line; ctx.fillRect(P + 17, y + 14, 3, h + 6); } ctx.fillStyle = i === n - 1 ? '#1E8E3E' : (S.accent === '#111111' ? '#F5C518' : S.accent); ctx.beginPath(); ctx.arc(P + 18, y + 2, 17, 0, 7); ctx.fill(); f('800', 17); ctx.fillStyle = i === n - 1 ? '#fff' : '#111'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), P + 18, y + 8); ctx.textAlign = 'left'; f('500', 23); }
          ls.forEach((l, j) => txt(l, P + 54, y + 10 + j * 34, S.ink)); y += h + 20; });
        y += 22; }
      if ((F.dev || []).length) { head(T.dev); y += 6; let x = P; f('700', 22);
        F.dev.forEach(d => { const w = Math.min(CW, ctx.measureText(d).width + 72); if (x + w > P + CW) { x = P; y += 64; }
          if (!dry) { rr(ctx, x, y - 6, w, 52, 14); ctx.fillStyle = S.card; ctx.fill(); ctx.strokeStyle = S.line; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = S.mut; ctx.lineWidth = 2.4; ctx.strokeRect(x + 18, y + 9, 22, 16); ctx.beginPath(); ctx.moveTo(x + 22, y + 30); ctx.lineTo(x + 36, y + 30); ctx.stroke(); ctx.fillStyle = S.ink; ctx.fillText(d, x + 52, y + 28); }
          x += w + 12; });
        y += 98; }
      if (F.concl) { f('600', 24); const cl = wrap(ctx, F.concl, CW - 120), ch = cl.length * 36 + 82;
        if (!dry) { rr(ctx, P, y - 8, CW, ch, 24); ctx.fillStyle = '#E9F7EF'; ctx.fill(); ctx.fillStyle = '#1E8E3E'; ctx.beginPath(); ctx.arc(P + 50, y + 34, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P + 40, y + 35); ctx.lineTo(P + 48, y + 43); ctx.lineTo(P + 61, y + 27); ctx.stroke(); }
        f('800', 17); txt(T.concl.toUpperCase(), P + 96, y + 24, '#1E8E3E'); f('600', 24); cl.forEach((l, i) => txt(l, P + 96, y + 60 + i * 36, '#14532D')); y += ch + 40; }
      /* footer */
      if (!dry) { ctx.fillStyle = S.line; ctx.fillRect(P, y, CW, 2); }
      y += 46; f('700', 21); txt(o.by ? `${T.by} ${o.by}` : T.team, P, y, S.ink);
      if (o.by) { y += 30; f('500', 19); txt(T.team, P, y, S.mut); }
      y += 34; f('500', 19); txt(T.thanks, P, y, S.mut);
      return y + 46;
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0); cv.width = W; cv.height = 10; const H = plan(true);
    cv.width = W * SC; cv.height = Math.ceil(H * SC); ctx.setTransform(SC, 0, 0, SC, 0, 0); plan(false);
    return { w: W, h: H };
  }

  /* ---------- modal ---------- */
  const SAMPLE_HINT = 'Paste the technician report here, e.g.\n\nBerikut hasil pengecekan teknisi kami:\nLOCATION ID: …\nCIRCUIT ID: …\nACCOUNT NAME: …\nADDRESS: …\nStatus: Selesai\nKendala: …\nPenanganan & Hasil:\n* …\nKebutuhan Perangkat:\n- …\nKesimpulan: …';
  function open(opt = {}) {
    const st = { style: 'clean', lang: 'id', by: opt.by || '', F: parse(''), busy: 0 };
    const el = document.createElement('div'); el.className = 'md vrm'; el.style.zIndex = 80;
    el.innerHTML = `<div class="mdb vr-box"><div class="vr-top"><h3>📄 Customer Visit Report</h3><span class="sp"></span><span class="vr-note">Not saved anywhere — customer data stays in this tab.</span><button class="btn" type="button" data-x>Close</button></div>
      <div class="vr-grid"><div class="vr-form">
        <label class="vr-l">1 · Paste the technician details</label><textarea class="vr-paste" data-plain rows="7" placeholder="${esc(SAMPLE_HINT)}"></textarea>
        <div class="vr-row"><button class="btn pri" type="button" data-parse>✨ Fill the report</button><span class="vr-st"></span></div>
        <label class="vr-l">2 · Check &amp; edit</label>
        <div class="vr-fields">
          ${[['loc', 'Location ID'], ['circ', 'Circuit ID'], ['name', 'Account name'], ['addr', 'Address'], ['status', 'Status'], ['date', 'Visit date', 'date'], ['tech', 'Technician (optional)'], ['ticket', 'Ticket no. (optional)']].map(([k, n, t]) => `<div class="vf${k === 'name' || k === 'addr' ? ' full' : ''}"><span>${n}</span><input data-k="${k}" type="${t || 'text'}"></div>`).join('')}
          <div class="vf full"><span>Intro line</span><input data-k="intro"></div>
          <div class="vf full"><span>Issue (Kendala)</span><textarea data-plain data-k="issue" rows="2"></textarea></div>
          <div class="vf full"><span>Action &amp; result — one step per line</span><textarea data-plain data-k="steps" rows="5"></textarea></div>
          <div class="vf full"><span>Equipment needed — one per line</span><textarea data-plain data-k="dev" rows="2"></textarea></div>
          <div class="vf full"><span>Conclusion</span><textarea data-plain data-k="concl" rows="3"></textarea></div>
          <div class="vf full"><span>Prepared by (shown in the footer)</span><input data-k="by"></div>
        </div></div>
        <div class="vr-prev"><div class="vr-opts"><span class="vr-seg" data-g="style">${Object.entries(STYLES).map(([k, s]) => `<button type="button" data-v="${k}">${s.name}</button>`).join('')}</span><span class="vr-seg" data-g="lang"><button type="button" data-v="id">Bahasa</button><button type="button" data-v="en">English</button></span></div>
          <div class="vr-canvas"><canvas></canvas><div class="vr-empty">Paste the report on the left and click <b>Fill the report</b>.</div></div>
          <div class="vr-row"><button class="btn pri" type="button" data-dl>⬇ Download PNG</button><button class="btn" type="button" data-cp>⧉ Copy image</button><span class="sp"></span><span class="vr-st2"></span></div></div></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), cv = $('canvas');
    const fill = () => el.querySelectorAll('[data-k]').forEach(i => { const k = i.dataset.k; i.value = k === 'by' ? st.by : Array.isArray(st.F[k]) ? st.F[k].join('\n') : (st.F[k] || ''); });
    const paintSeg = () => el.querySelectorAll('.vr-seg').forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', st[g.dataset.g] === b.dataset.v)));
    let t; const render = () => { clearTimeout(t); t = setTimeout(async () => { const has = st.F.name || st.F.loc || st.F.issue || (st.F.steps || []).length; $('.vr-empty').style.display = has ? 'none' : ''; cv.style.display = has ? '' : 'none'; if (has) await draw(cv, st.F, st); }, 60); };
    el.addEventListener('input', e => { const i = e.target.closest('[data-k]'); if (!i) return; const k = i.dataset.k; if (k === 'by') st.by = i.value; else st.F[k] = LIST[k] ? i.value.split('\n').map(s => s.replace(/^\s*[*\-•]\s*/, '').trim()).filter(Boolean) : i.value; render(); });
    el.addEventListener('click', async e => {
      if (e.target === el || e.target.closest('[data-x]')) return el.remove();
      const sg = e.target.closest('.vr-seg button'); if (sg) { st[sg.closest('.vr-seg').dataset.g] = sg.dataset.v; paintSeg(); return render(); }
      if (e.target.closest('[data-parse]')) { const F = parse($('.vr-paste').value); if (!F.date) F.date = today(); st.F = F; fill(); const n = ['loc', 'circ', 'name', 'addr', 'status', 'issue', 'concl'].filter(k => F[k]).length + (F.steps.length ? 1 : 0) + (F.dev.length ? 1 : 0); $('.vr-st').textContent = n ? `✓ ${n} fields filled — check them below` : 'Nothing recognised — fill the fields manually'; return render(); }
      const blob = () => new Promise(r => cv.toBlob(r, 'image/png'));
      if (e.target.closest('[data-dl]')) { if (cv.style.display === 'none') return; const b = await blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `Visit-Report-${(st.F.loc || st.F.name || 'customer').replace(/[^\w-]+/g, '_')}-${(st.F.date || today()).slice(0, 10)}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('.vr-st2').textContent = 'Downloaded ✓'; return; }
      if (e.target.closest('[data-cp]')) { if (cv.style.display === 'none') return; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]); $('.vr-st2').textContent = 'Copied — paste it in WhatsApp ✓'; } catch (er) { $('.vr-st2').textContent = 'This browser cannot copy images — use Download'; } }
    });
    st.F.date = today(); fill(); paintSeg(); render(); $('.vr-paste').focus();
  }
  const css = document.createElement('style');
  css.textContent = `.vr-box{max-width:1180px!important;width:100%}.vr-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}.vr-top h3{margin:0}.vr-note{font-size:12px;color:var(--muted)}
.vr-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:20px}.vr-l{display:block;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin:4px 0 6px}
.vr-paste{width:100%;font:13px/1.45 ui-monospace,Menlo,monospace}.vr-row{display:flex;gap:8px;align-items:center;margin:8px 0 14px;flex-wrap:wrap}.vr-st,.vr-st2{font-size:12.5px;color:#1E8E3E;font-weight:600}
.vr-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.vf{display:flex;flex-direction:column;gap:3px}.vf.full{grid-column:1/-1}.vf>span{font-size:11.5px;font-weight:600;color:var(--muted)}.vf input,.vf textarea{width:100%;box-sizing:border-box;font-size:13.5px;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font-family:inherit}
.vr-prev{position:sticky;top:0;align-self:start}.vr-opts{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.vr-seg{display:inline-flex;background:rgba(118,118,128,.12);border-radius:10px;padding:2px}
.vr-seg button{border:0;background:none;font:600 12.5px inherit;font-family:inherit;color:var(--ink,inherit);padding:6px 12px;border-radius:8px;cursor:pointer}.vr-seg button[aria-pressed="true"]{background:var(--card,#fff);box-shadow:0 2px 6px rgba(0,0,0,.12)}
.vr-canvas{background:rgba(118,118,128,.1);border-radius:14px;padding:12px;max-height:70vh;overflow:auto;text-align:center}.vr-canvas canvas{width:100%;height:auto;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.12);background:#fff}.vr-empty{padding:60px 20px;color:var(--muted);font-size:13.5px}
@media (max-width:860px){.vr-grid{grid-template-columns:1fr}.vr-prev{position:static}}`;
  document.head.appendChild(css);
  window.VisitReport = { open, parse, draw };
})();
