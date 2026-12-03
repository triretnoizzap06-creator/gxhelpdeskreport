/* RFO (Reason of Outage) letter generator — AM dashboard.
   Same letter layout as GlobalXtreme's RFO template: fill / paste the outage details, the duration is calculated,
   and the letter is drawn on an A4 canvas → Download PDF (A4) or PNG. Nothing is saved anywhere.
   Uses the .vr-* modal styles from visit-report.js (both are loaded on the team dashboard). */
(function () {
  if (window.RFOReport) return;
  const FONT = 'Arial, "Helvetica Neue", Helvetica, sans-serif';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = {
    id: { title: 'RFO (Reason of Outage)', no: 'Nomor Kunjungan', date: 'Tanggal', dear: 'Pelanggan Yth.,',
      p1: 'Terima kasih atas kepercayaan Anda dalam menggunakan layanan GlobalXtreme. Kami ingin menginformasikan bahwa telah terjadi gangguan pada layanan dengan rincian sebagai berikut:',
      cid: 'CID', acc: 'Location ID', name: 'Nama Akun', addr: 'Alamat', det: 'Detail Gangguan', cause: 'Penyebab', loc: 'Lokasi Gangguan', confirm: 'Tanggal Konfirmasi', visit: 'Tanggal Kunjungan', up: 'Tanggal Up', dur: 'Durasi Gangguan', action: 'Tindakan', note: 'Catatan',
      resNote: 'Jadwal kunjungan teknisi disesuaikan atas permintaan pelanggan (reschedule). Oleh karena itu, durasi gangguan di atas dihitung sebagai durasi perbaikan (repair time), yaitu sejak tanggal kunjungan teknisi hingga layanan kembali normal.',
      p2: 'Kami mohon maaf atas ketidaknyamanan yang terjadi dan dampaknya pada operasional Anda. Kami sangat menghargai pengertian dan kesabaran Anda selama proses pemulihan ini berlangsung.',
      p3: 'Terima kasih atas perhatian dan kerja sama Anda.', bye: 'Salam hangat,', team: 'Team GlobalXtreme', d: 'hari', h: 'jam', m: 'menit',
      months: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] },
    en: { title: 'RFO (Reason for Outage)', no: 'Visit Number', date: 'Date', dear: 'Dear Valued Customer,',
      p1: 'Thank you for your trust in GlobalXtreme’s services. We would like to inform you that a service disruption has occurred, with the following details:',
      cid: 'CID', acc: 'Location ID', name: 'Account Name', addr: 'Address', det: 'Outage Details', cause: 'Cause', loc: 'Outage Location', confirm: 'Confirmed', visit: 'Visit Date', up: 'Service Restored', dur: 'Outage Duration', action: 'Action Taken', note: 'Note',
      resNote: 'The technician visit was rescheduled at the customer’s request. Therefore, the outage duration above is the repair time, counted from the technician visit until the service was restored.',
      p2: 'We sincerely apologise for the inconvenience and the impact on your operations. We truly appreciate your understanding and patience during the restoration process.',
      p3: 'Thank you for your attention and cooperation.', bye: 'Warm regards,', team: 'GlobalXtreme Team', d: 'day', h: 'hour', m: 'minute',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] }
  };
  const FOOT = ['Jl. Raya Kerobokan 388x, Br. Semer, Kuta, Bali (80361) Indonesia', 'Bali (0361) 736 811  |  Malang (0341) 573 222  |  Balikpapan 0818 0300 2299  |  Samarinda 0851 0297 0440', 'www.globalxtreme.net'];
  /* ---------- dates ---------- */
  const MON = { jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, nop: 11, des: 12, dec: 12 };
  const p2 = n => String(n).padStart(2, '0');
  function parseDT(s) {   // → 'YYYY-MM-DDTHH:MM' (time optional → '')
    s = String(s || '').trim(); if (!s) return '';
    const tm = s.match(/(\d{1,2})[:.](\d{2})(?![\d/.-]*\d{4})/), hh = tm ? p2(tm[1]) + ':' + tm[2] : '';
    let y, mo, d, m;
    if ((m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = m[1]; mo = m[2]; d = m[3]; }
    else if ((m = s.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/))) { d = m[1]; mo = m[2]; y = m[3]; }
    else if ((m = s.match(/(\d{1,2})\s+([A-Za-z]{3,})\.?,?\s+(\d{4})/))) { d = m[1]; mo = MON[m[2].slice(0, 3).toLowerCase()]; y = m[3]; }
    if (!y || !mo) return '';
    return `${y}-${p2(mo)}-${p2(d)}` + (hh ? 'T' + hh : '');
  }
  const fmtDate = (v, T, withTime) => { if (!v) return ''; const [dt, t] = String(v).split('T'), [y, mo, d] = dt.split('-'); if (!y || !mo) return v; return `${p2(+d)} ${T.months[+mo - 1]} ${y}` + (withTime && t ? ' ' + t.slice(0, 5) : ''); };
  function duration(a, b, T, lang) {
    if (!a || !b || !a.includes('T') || !b.includes('T')) return '';
    const mins = Math.round((Date.parse(b + ':00') - Date.parse(a + ':00')) / 60000); if (!(mins >= 0)) return '';
    const d = Math.floor(mins / 1440), h = Math.floor(mins % 1440 / 60), m = mins % 60, pl = (n, w) => lang === 'en' && n !== 1 ? w + 's' : w;
    const out = []; if (d) out.push(d + ' ' + pl(d, T.d)); if (h) out.push(h + ' ' + pl(h, T.h)); if (m || !out.length) out.push(m + ' ' + pl(m, T.m)); return out.join(' ');
  }
  /* ---------- paste parser ---------- */
  const KEYS = [['no', /nomor kunjungan|no\.?\s*kunjungan|visit\s*(no|number)|nomor tiket|no\.?\s*tiket|ticket|wgm/i], ['confirm', /konfirmasi|confirm|down\s*(time|since)?|mulai gangguan|start/i],
    ['up', /tanggal up|^up\b|restor|normal kembali|selesai|resolved/i], ['dur', /durasi|duration/i], ['cid', /^cid$|circuit/i], ['acc', /akun id|account id|id akun|location id|loc\s*id|^uid/i], ['name', /nama akun|account name|nama pelanggan|^nama|^name|customer/i],
    ['addr', /alamat|address/i], ['cause', /penyebab|cause|rfo|root/i], ['loc', /lokasi gangguan|lokasi|outage location|^location|odp|pole|tiang/i], ['action', /tindakan|action|perbaikan|penanganan|solusi/i], ['note', /catatan|note|keterangan/i], ['visit', /tanggal kunjungan|visit date|kunjungan teknisi/i], ['date', /^tanggal$|^tgl$|^date$|tanggal surat/i]];
  function parse(txt) {
    const F = {};
    String(txt || '').replace(/\r/g, '').split('\n').forEach(raw => { const line = raw.replace(/ /g, ' ').replace(/^[\s*•\-–]+/, '').trim(); if (!line) return;
      const kv = line.match(/^([A-Za-z][A-Za-z .()/]{1,40}?)\s*[:：=]\s*(.*)$/);
      if (kv) { const lab = kv[1].trim(), v = kv[2].trim(); const k = (KEYS.find(([, re]) => re.test(lab)) || [])[0];
        if (k && v && !F[k]) { F[k] = v; return; } }
      if (!F.no) { const m = line.match(/#?\b(WGM-\d{6,})\b/i); if (m) F.no = '#' + m[1].toUpperCase(); }
      if (!F.cid) { const m = line.match(/^(?:cid|circuit\s*id)\s*[#:.-]?\s*(\d{6,12})\b/i) || line.match(/^(\d{9})$/); if (m) F.cid = m[1]; } });
    if (F.no && /^WGM/i.test(F.no)) F.no = '#' + F.no.toUpperCase();
    if (F.visit) { F.confirm = F.visit; F.res = true; delete F.visit; }
    ['confirm', 'up', 'date'].forEach(k => { if (F[k]) F[k] = parseDT(F[k]) || ''; }); if (F.date) F.date = F.date.slice(0, 10);
    return F;
  }
  /* Location ID is partly hidden with * on the letter (CID stays in full) */
  const maskId = v => { v = String(v || '').trim(); if (!v) return v; if (v.length <= 4) return v[0] + '*'.repeat(v.length - 1); const keep = v.length >= 8 ? 3 : 2; return v.slice(0, keep) + '*'.repeat(Math.max(3, v.length - keep - 2)) + v.slice(-2); };
  /* ---------- drawing (A4 at 150 dpi, rendered 2×) ---------- */
  const IMG = {}; const loadImg = src => IMG[src] || (IMG[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  const W = 1240, H = 1754, SC = 2, X0 = 150, X1 = 1090;
  function wrap(ctx, text, w) { const out = []; String(text || '').split('\n').forEach(par => { let line = ''; par.split(/\s+/).filter(Boolean).forEach(word => { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }); out.push(line); }); return out; }
  function just(ctx, text, x, y, w, lh) {   // rata kanan-kiri; last line left
    const ls = wrap(ctx, text, w); ls.forEach((l, i) => { const ws = l.split(' '); if (i === ls.length - 1 || ws.length < 2) { ctx.fillText(l, x, y + i * lh); return; }
      const tw = ws.reduce((a, s) => a + ctx.measureText(s).width, 0), gap = (w - tw) / (ws.length - 1); let xx = x; ws.forEach(s => { ctx.fillText(s, xx, y + i * lh); xx += ctx.measureText(s).width + gap; }); });
    return ls.length * lh;
  }
  /* the GlobalXtreme mark (black circle, white slash, yellow wedge) — unit circle, y down */
  function mark(ctx, cx, cy, R, alpha) {
    const P = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(cx + x * R, cy + y * R) : ctx.moveTo(cx + x * R, cy + y * R)); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#111'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; P([[1.068, -0.971], [-4.971, 2.572], [-4.971, 4.972], [-2.436, 4.972]]); ctx.fill();   // the white slash + gap
    ctx.globalAlpha = Math.min(1, alpha * 2.2); ctx.fillStyle = '#F5C518'; P([[0.485, -0.375], [-3.64, 1.95], [-3.64, 3.6], [-1.87, 3.6]]); ctx.fill();   // yellow wedge
    ctx.restore();
  }
  async function draw(cv, F, o) {
    const T = L[o.lang] || L.id, logo = await loadImg('wordmark.png'), ctx = cv.getContext('2d');
    cv.width = W * SC; cv.height = H * SC; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    /* watermark (brand mark, very light) */
    mark(ctx, 760, 880, 330, .11);
    /* corner marks */
    ctx.fillStyle = '#9AA0A6'; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { ctx.beginPath(); ctx.arc(1110 + c * 18, 46 + r * 18, 2.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1146, 118, 7, 0, 7); ctx.stroke();
    if (logo) { const lh = 58, lw = logo.width * lh / logo.height; ctx.drawImage(logo, 108, 62, lw, lh); }
    /* title + rule + number/date */
    ctx.fillStyle = '#111'; f('700', 30); ctx.textAlign = 'center'; ctx.fillText(T.title, W / 2, 222); ctx.textAlign = 'left';
    ctx.fillRect(110, 262, 1020, 6);
    f('700', 21); const nl = T.no + ' : ', nw = ctx.measureText(nl).width; ctx.fillText(nl, X0, 314); f('400', 21); ctx.fillText(F.no || '', X0 + nw + 2, 314);
    ctx.textAlign = 'right'; f('400', 21); const dv = fmtDate(F.date, T); ctx.fillText(dv, X1, 314); const dw = ctx.measureText(dv).width; f('700', 21); ctx.fillText(T.date + ' : ', X1 - dw, 314); ctx.textAlign = 'left';
    /* letter */
    let y = 412; f('400', 22); ctx.fillStyle = '#222'; ctx.fillText(T.dear, X0, y); y += 52;
    y += just(ctx, T.p1, X0, y, X1 - X0, 36) + 22;
    const LX = X0, VX = X0 + 222, row = (lab, val, boldVal) => { f('700', 21); ctx.fillStyle = '#111'; ctx.fillText(lab, LX, y); ctx.fillText(':', VX - 14, y);
      f(boldVal ? '700' : '400', 21); const ls = wrap(ctx, val || '—', X1 - VX); ls.forEach((l, i) => ctx.fillText(l, VX, y + i * 32)); y += 32 * (ls.length - 1) + 50; };
    row(T.cid, F.cid, true); row(T.acc, o.mask === false ? F.acc : maskId(F.acc), true); row(T.name, F.name, true); row(T.addr, F.addr, true);
    f('700', 21); ctx.fillText(T.det, LX, y); ctx.fillText(':', VX - 14, y); y += 50;
    row(T.cause, F.cause); row(T.loc, F.loc); row(o.res ? T.visit : T.confirm, fmtDate(F.confirm, T, true)); row(T.up, fmtDate(F.up, T, true));
    row(T.dur, F.dur || duration(F.confirm, F.up, T, o.lang)); row(T.action, F.action, true);
    if (F.note && String(F.note).trim()) row(T.note, F.note);
    y += 26; f('400', 22); ctx.fillStyle = '#222'; y += just(ctx, T.p2, X0, y, X1 - X0, 36) + 18; y += just(ctx, T.p3, X0, y, X1 - X0, 36) + 52;
    ctx.fillText(T.bye, X0, y); y += 48; f('700', 22); ctx.fillStyle = '#111'; ctx.fillText(T.team, X0, y);
    /* footer */
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(70, 1592, 6, 0, 7); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = 0; x <= 52; x += 2) { const yy = 1622 + i * 12 + Math.sin(x / 52 * Math.PI * 2) * 4; x ? ctx.lineTo(48 + x, yy) : ctx.moveTo(48 + x, yy); } ctx.stroke(); }
    ctx.fillStyle = '#222'; ctx.textAlign = 'center'; f('600', 16); FOOT.forEach((l, i) => ctx.fillText(l, W / 2, 1626 + i * 25)); ctx.textAlign = 'left';
    ctx.fillStyle = '#F5C518'; ctx.fillRect(0, H - 22, W, 22);
  }
  /* ---------- A4 PDF with the letter as one image ---------- */
  function pdfBlob(cv) {
    const bin = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]), img = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
    const enc = s => new TextEncoder().encode(s), parts = [], offs = []; let len = 0; const push = b => { parts.push(b); len += b.length; };
    const content = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    push(enc('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
    const obj = (n, body, stream) => { offs[n] = len; push(enc(`${n} 0 obj\n${body}\n`)); if (stream) { push(enc('stream\n')); push(stream); push(enc('\nendstream\n')); } push(enc('endobj\n')); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    obj(4, `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>`, img);
    obj(5, `<< /Length ${content.length} >>`, enc(content));
    const xref = len; push(enc(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
    return new Blob(parts, { type: 'application/pdf' });
  }
  /* ---------- modal ---------- */
  const TEMPLATE = `Nomor Kunjungan: 
CID: 
Location ID: 
Nama Akun: 
Alamat: 
Penyebab: 
Lokasi Gangguan: 
Tanggal Konfirmasi: 
Tanggal Up: 
Tindakan: 
Catatan: `;
  const dtTxt = v => { if (!v) return ''; const [d, t] = String(v).split('T'), [y, m, dd] = d.split('-'); return `${dd}/${m}/${y}${t ? ' ' + t.slice(0, 5) : ''}`; };
  const toTemplate = (F, nk) => [`Nomor Kunjungan: ${F.no || ''}`, `CID: ${F.cid || ''}`, `Location ID: ${F.acc || ''}`, `Nama Akun: ${F.name || ''}`, `Alamat: ${F.addr || ''}`, `Penyebab: ${F.cause || ''}`, `Lokasi Gangguan: ${F.loc || ''}`,
    `${nk === 'res' ? 'Tanggal Kunjungan' : 'Tanggal Konfirmasi'}: ${dtTxt(F.confirm)}`, `Tanggal Up: ${dtTxt(F.up)}`, `Tindakan: ${F.action || ''}`,
    `Catatan: ${nk === 'res' ? 'Reschedule' : nk && nk !== 'custom' ? { access: 'Akses', material: 'Material', weather: 'Cuaca', mass: 'Massal' }[nk] : (F.note || '')}`].join('\n');
  const CAUSES = ['Vandalism (Fiber Optic Cut)', 'Fiber Optic Cut (Third-party Excavation)', 'Fiber Optic Cut (Fallen Tree)', 'Fiber Optic Cut (Vehicle / Heavy Truck)', 'Fiber Optic Cut (Animal / Rodent Damage)', 'Fiber Bending / Attenuation (High Loss)', 'Faulty Connector / Patch Cord', 'ONT / Router Malfunction', 'Power Adapter Failure', 'Power Outage (PLN)', 'Backbone / Uplink Disruption', 'ODP / ODC Issue', 'Lightning Strike'];
  const ACTIONS = ['Splicing', 'Re-splicing', 'Cable Re-routing', 'Drop Cable Replacement', 'Patch Cord Replacement', 'Connector Cleaning / Replacement', 'ONT Replacement', 'Router Replacement', 'Power Adapter Replacement', 'Device Restart & Reconfiguration', 'ODP / ODC Repair', 'Backbone Repair'];
  const NOTES = [['', 'No note'], ['res', 'Reschedule requested by customer (CNI only)'], ['access', 'Limited access to the outage location'], ['material', 'Waiting for material / replacement device'], ['weather', 'Repair delayed by weather'], ['mass', 'Area-wide outage (several customers affected)'], ['custom', 'Write my own']];
  const NOTE_TX = {
    id: { access: 'Proses perbaikan memerlukan waktu lebih lama karena akses ke lokasi gangguan terbatas / menunggu izin akses.', material: 'Proses perbaikan memerlukan waktu tambahan karena menunggu ketersediaan material / perangkat pengganti.',
      weather: 'Proses perbaikan sempat tertunda karena kondisi cuaca yang tidak memungkinkan, demi keselamatan teknisi di lapangan.', mass: 'Gangguan ini juga berdampak pada beberapa pelanggan lain di area yang sama dan telah ditangani secara menyeluruh.' },
    en: { access: 'The repair took longer because access to the outage location was limited / required permission.', material: 'The repair took additional time while waiting for replacement material / equipment.',
      weather: 'The repair was briefly delayed by unsafe weather conditions, for the safety of our field technicians.', mass: 'This outage also affected several other customers in the same area and was resolved as a whole.' } };
  const noteText = (k, lang) => k === 'res' ? L[lang].resNote : (NOTE_TX[lang] || {})[k] || '';
  const NOTE_HINT = 'kosongkan / Reschedule / Akses / Material / Cuaca / Massal / tulis sendiri';
  const noteKey = v => { const t = String(v || '').trim().toLowerCase(); if (!t || t === NOTE_HINT.toLowerCase() || t === '-') return ''; if (/reschedul|jadwal ulang/.test(t) && t.length < 60) return 'res'; if (/^akses|^access/.test(t)) return 'access'; if (/^material|^perangkat/.test(t)) return 'material'; if (/^cuaca|^weather|^hujan/.test(t)) return 'weather'; if (/^massal|^mass|^area/.test(t)) return 'mass'; return 'custom'; };
  const FIELDS = [['no', 'Visit number (Nomor Kunjungan)'], ['date', 'Letter date', 'date'], ['cid', 'CID (9 digits)'], ['acc', 'Location ID — shown with * on the letter'], ['name', 'Account name'], ['addr', 'Address', '', 1], ['cause', 'Cause (Penyebab) — pick or type', '', 1], ['loc', 'Outage location'], ['action', 'Action (Tindakan) — pick or type', '', 1],
    ['confirm', 'Tanggal Konfirmasi — when LOS was confirmed in the WAG', 'datetime-local'], ['up', 'Tanggal Up — technician check-out in IDS (sheet)', 'datetime-local'], ['dur', 'Duration — automatic, type to override', '', 1], ['note', 'Note text (Catatan) — editable', 'area', 1]];
  const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
  function open() {
    const st = { lang: 'id', res: false, nk: '', mask: true, F: { date: today() } };
    const el = document.createElement('div'); el.className = 'md vrm'; el.style.zIndex = 80;
    el.innerHTML = `<div class="mdb vr-box"><div class="vr-top"><h3>📑 RFO Report</h3><span class="sp"></span><span class="vr-note">Not saved anywhere — customer data stays in this tab.</span><button class="btn" type="button" data-x>Close</button></div>
      <div class="vr-grid"><div class="vr-form">
        <label class="vr-l">1 · Fill in the template — or paste any draft: it is tidied into the template automatically</label><textarea class="vr-paste" data-plain rows="11">${esc(TEMPLATE)}</textarea>
        <div class="vr-row"><button class="btn pri" type="button" data-parse>✨ Tidy &amp; fill</button><button class="btn" type="button" data-clear>Clear (paste my own)</button><button class="btn" type="button" data-tpl>📋 Copy blank template</button></div><div class="vr-st"></div>
        <details class="vr-tips"><summary>Format &amp; options</summary><b>Dates</b>: <code>01/12/2026 14:11</code> or <code>01 Desember 2026 14:11</code>. <b>Tanggal Konfirmasi</b> = when LOS was confirmed in the WAG · <b>Tanggal Up</b> = technician check-out in IDS (sheet).
          <br><b>Penyebab</b>: ${CAUSES.map(esc).join(' · ')}<br><b>Tindakan</b>: ${ACTIONS.map(esc).join(' · ')}
          <br><b>Catatan</b>: leave empty, or write <code>Reschedule</code> (CNI only — the date becomes <i>Tanggal Kunjungan</i> and the duration is the repair time), <code>Akses</code>, <code>Material</code>, <code>Cuaca</code>, <code>Massal</code> — or your own sentence.</details>
        <label class="vr-l">2 · Check &amp; edit</label>
        <div class="vf full" style="margin:0 0 10px"><span>Note (Catatan)</span><select data-note>${NOTES.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></div>
        <div class="vr-fields">${FIELDS.map(([k, n, t, full]) => `<div class="vf${full ? ' full' : ''}"><span data-lab="${k}">${n}</span>${t === 'area' ? `<textarea data-plain data-k="${k}" rows="3" maxlength="450"></textarea>` : `<input data-k="${k}" type="${t || 'text'}"${k === 'cause' || k === 'action' ? ` list="rfo-${k}"` : ''}>`}</div>`).join('')}</div>
        <datalist id="rfo-cause">${CAUSES.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="rfo-action">${ACTIONS.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
        <div class="vr-prev"><div class="vr-opts"><span class="vr-seg" data-g="lang"><button type="button" data-v="id">Bahasa</button><button type="button" data-v="en">English</button></span><label class="vr-mask"><input type="checkbox" data-mask checked> Hide Location ID with *</label></div>
          <div class="vr-canvas"><canvas></canvas></div>
          <div class="vr-row"><button class="btn pri" type="button" data-pdf>⬇ Download PDF</button><button class="btn" type="button" data-png>⬇ PNG</button><button class="btn" type="button" data-cp>⧉ Copy image</button><span class="sp"></span><span class="vr-st2"></span></div></div></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), cv = $('canvas');
    const fill = () => el.querySelectorAll('[data-k]').forEach(i => { const k = i.dataset.k; i.value = k === 'dur' ? (st.F.dur || '') : (st.F[k] || ''); if (k === 'dur') i.placeholder = duration(st.F.confirm, st.F.up, L[st.lang], st.lang) || 'e.g. 1 jam 4 menit'; });
    const paint = () => el.querySelectorAll('.vr-seg button').forEach(b => b.setAttribute('aria-pressed', st.lang === b.dataset.v));
    let t; const render = () => { clearTimeout(t); t = setTimeout(() => draw(cv, st.F, st), 60); };
    const fname = () => 'RFO_' + String(st.F.cid || st.F.name || 'GlobalXtreme').replace(/[^\w-]+/g, '_').slice(0, 40);
    const dl = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname() + '.' + ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    const setNote = (k, keepText) => { st.nk = k; st.res = k === 'res'; $('[data-note]').value = k; if (!keepText) st.F.note = k === 'custom' ? (st.F.note && !Object.keys(NOTE_TX.id).concat('res').some(x => [noteText(x, 'id'), noteText(x, 'en')].includes(st.F.note)) ? st.F.note : '') : noteText(k, st.lang); resUI(); };
    const doParse = (loud, tidy) => { const raw = $('.vr-paste').value, P = parse(raw); const nk = P.note != null ? noteKey(P.note) : (P.res ? 'res' : null), noteRaw = P.note; delete P.note; delete P.res;
      Object.keys(P).forEach(k => { if (P[k]) st.F[k] = P[k]; }); if (nk != null) { if (nk === 'custom') { st.F.note = noteRaw; setNote('custom', true); } else setNote(nk); }
      fill(); cidChk(); render(); if (tidy) { $('.vr-paste').value = toTemplate(st.F, st.nk); }
      const n = Object.keys(P).filter(k => P[k]).length + (nk ? 1 : 0); $('.vr-st').innerHTML = n ? `<span class="ok">✓ ${n} field${n > 1 ? 's' : ''} filled</span>` : (loud ? '<span class="bad">Nothing recognised — fill the fields below.</span>' : ''); };
    const resUI = () => { el.querySelector('[data-lab="confirm"]').textContent = st.res ? 'Tanggal Kunjungan — technician visit (rescheduled by customer)' : 'Tanggal Konfirmasi — when LOS was confirmed in the WAG';
      const n = el.querySelector('[data-k="note"]'); n.value = st.F.note || ''; n.placeholder = st.nk ? 'Write the note…' : 'Choose a note above, or type one here';  el.querySelector('[data-lab="dur"]').textContent = st.res ? 'Duration = repair time (visit → up) — automatic' : 'Duration — automatic, type to override'; };
    el.addEventListener('change', e => { if (e.target.matches('[data-note]')) { setNote(e.target.value); render(); } if (e.target.matches('[data-mask]')) { st.mask = e.target.checked; render(); } });
    const cidChk = () => { const v = String(st.F.cid || '').trim(), lab = el.querySelector('[data-lab="cid"]'); lab.textContent = v && !/^\d{9}$/.test(v) ? 'CID (9 digits) — ⚠ this has ' + v.replace(/\D/g, '').length + ' digits' : 'CID (9 digits)'; lab.style.color = v && !/^\d{9}$/.test(v) ? '#C62828' : ''; };
    el.addEventListener('input', e => { const i = e.target.closest('[data-k]'); if (!i) return; if (i.dataset.k === 'cid') setTimeout(cidChk); st.F[i.dataset.k] = i.value; if (i.dataset.k === 'note' && !st.nk && i.value.trim()) { st.nk = 'custom'; $('[data-note]').value = 'custom'; } if (i.dataset.k !== 'dur') { const d = el.querySelector('[data-k="dur"]'); d.placeholder = duration(st.F.confirm, st.F.up, L[st.lang], st.lang) || 'e.g. 1 jam 4 menit'; } render(); });
    let pt; $('.vr-paste').addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(() => doParse(false), 350); });
    $('.vr-paste').addEventListener('paste', () => setTimeout(() => { clearTimeout(pt); doParse(true, true); }, 0));
    el.addEventListener('click', async e => {
      if (e.target === el || e.target.closest('[data-x]')) return el.remove();
      const sg = e.target.closest('.vr-seg button'); if (sg) { const was = st.lang; st.lang = sg.dataset.v; if (st.nk && st.nk !== 'custom' && st.F.note === noteText(st.nk, was)) st.F.note = noteText(st.nk, st.lang); paint(); fill(); resUI(); return render(); }
      if (e.target.closest('[data-parse]')) return doParse(true, true);
      if (e.target.closest('[data-clear]')) { $('.vr-paste').value = ''; st.F = { date: today() }; setNote(''); fill(); render(); $('.vr-paste').focus(); return; }
      if (e.target.closest('[data-tpl]')) { try { await navigator.clipboard.writeText(TEMPLATE); $('.vr-st').innerHTML = '<span class="ok">✓ Template copied — share it with the team</span>'; } catch (er) { $('.vr-paste').value = TEMPLATE; $('.vr-st').textContent = 'Copy blocked here — the template is in the box above'; } return; }
      if (!e.target.closest('[data-pdf],[data-png],[data-cp]')) return; await draw(cv, st.F, st);
      if (e.target.closest('[data-pdf]')) return dl(pdfBlob(cv), 'pdf');
      if (e.target.closest('[data-png]')) return cv.toBlob(b => dl(b, 'png'), 'image/png');
      if (e.target.closest('[data-cp]')) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(r => cv.toBlob(r, 'image/png')) })]); $('.vr-st2').textContent = 'Copied ✓'; } catch (er) { $('.vr-st2').textContent = 'Copy not supported here — use Download'; } }
    });
    fill(); paint(); resUI(); render();
  }
  window.RFOReport = { open, parse, parseDT, duration, draw, pdfBlob, toTemplate, noteKey, maskId };
})();
