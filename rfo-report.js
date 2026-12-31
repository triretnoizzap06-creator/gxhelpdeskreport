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
      cid: 'CID', acc: 'Location ID', name: 'Nama Akun', addr: 'Alamat', det: 'Detail Gangguan', cause: 'Penyebab', loc: 'Lokasi Gangguan', confirm: 'Tanggal Konfirmasi', visit: 'Tanggal Kunjungan', up: 'Tanggal Up', dur: 'Durasi Gangguan', action: 'Tindakan', note: 'Catatan', photo: 'Foto Kejadian', att: 'Lampiran — Foto Kejadian', cust: 'Informasi Pelanggan', kicker: 'Laporan Gangguan Layanan', resolved: 'Layanan Normal', from: 'Gangguan dikonfirmasi', to: 'Layanan kembali normal', visitFrom: 'Kunjungan teknisi',
      resNote: 'Jadwal kunjungan teknisi disesuaikan atas permintaan pelanggan (reschedule). Oleh karena itu, durasi gangguan di atas dihitung sebagai durasi perbaikan (repair time), yaitu sejak tanggal kunjungan teknisi hingga layanan kembali normal.',
      p2: 'Kami mohon maaf atas ketidaknyamanan yang terjadi dan dampaknya pada operasional Anda. Kami sangat menghargai pengertian dan kesabaran Anda selama proses pemulihan ini berlangsung.',
      p3: 'Terima kasih atas perhatian dan kerja sama Anda.', bye: 'Salam hangat,', team: 'Team GlobalXtreme', d: 'hari', h: 'jam', m: 'menit',
      months: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'] },
    en: { title: 'RFO (Reason for Outage)', no: 'Visit Number', date: 'Date', dear: 'Dear Valued Customer,',
      p1: 'Thank you for your trust in GlobalXtreme’s services. We would like to inform you that a service disruption has occurred, with the following details:',
      cid: 'CID', acc: 'Location ID', name: 'Account Name', addr: 'Address', det: 'Outage Details', cause: 'Cause', loc: 'Outage Location', confirm: 'Confirmed', visit: 'Visit Date', up: 'Service Restored', dur: 'Outage Duration', action: 'Action Taken', note: 'Note', photo: 'Incident Photo', att: 'Attachment — Incident Photo', cust: 'Customer Information', kicker: 'Service Outage Report', resolved: 'Service Restored', from: 'Outage confirmed', to: 'Service restored', visitFrom: 'Technician visit',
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
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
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
  /* letterhead shared by both pages: watermark, corner marks, logo, title, rule, number/date, footer */
  async function sheet(cv, F, T, title) {
    const logo = await loadImg('wordmark.png'), ctx = cv.getContext('2d');
    cv.width = W * SC; cv.height = H * SC; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    mark(ctx, 760, 880, 330, .11);
    ctx.fillStyle = '#9AA0A6'; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { ctx.beginPath(); ctx.arc(1110 + c * 18, 46 + r * 18, 2.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1146, 118, 7, 0, 7); ctx.stroke();
    if (logo) { const lh = 58, lw = logo.width * lh / logo.height; ctx.drawImage(logo, 108, 62, lw, lh); }
    ctx.fillStyle = '#111'; f('700', 30); ctx.textAlign = 'center'; ctx.fillText(title, W / 2, 222); ctx.textAlign = 'left';
    ctx.fillRect(110, 262, 1020, 6);
    f('700', 21); const nl = T.no + ' : ', nw = ctx.measureText(nl).width; ctx.fillText(nl, X0, 314); f('400', 21); ctx.fillText(F.no || '', X0 + nw + 2, 314);
    ctx.textAlign = 'right'; f('400', 21); const dv = fmtDate(F.date, T); ctx.fillText(dv, X1, 314); const dw = ctx.measureText(dv).width; f('700', 21); ctx.fillText(T.date + ' : ', X1 - dw, 314); ctx.textAlign = 'left';
    ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(70, 1592, 6, 0, 7); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = 0; x <= 52; x += 2) { const yy = 1622 + i * 12 + Math.sin(x / 52 * Math.PI * 2) * 4; x ? ctx.lineTo(48 + x, yy) : ctx.moveTo(48 + x, yy); } ctx.stroke(); }
    ctx.fillStyle = '#222'; ctx.textAlign = 'center'; f('600', 16); FOOT.forEach((l, i) => ctx.fillText(l, W / 2, 1626 + i * 25)); ctx.textAlign = 'left';
    ctx.fillStyle = '#F5C518'; ctx.fillRect(0, H - 22, W, 22);
    return { ctx, f };
  }
  /* page 1 — the RFO letter, exactly as the template */
  /* "Prepared by" di akhir surat (nama yang membuat RFO) */
  function prepBy(ctx, f, o, x, y, sp) { const n = String(o.prep || '').trim(); if (!n) return y; y += 34 * (sp || 1); f('400', 18); ctx.fillStyle = '#555'; ctx.fillText((o.lang === 'en' ? 'Prepared by: ' : 'Disiapkan oleh: ') + n, x, y); return y; }
  async function draw(cv, F, o, sp) {
    sp = sp || 1;   // vertical spacing; a long letter is redrawn tighter so it never runs into the footer
    const T = L[o.lang] || L.id, { ctx, f } = await sheet(cv, F, T, T.title);
    let y = 412 - (1 - sp) * 70; f('400', 22); ctx.fillStyle = '#222'; ctx.fillText(T.dear, X0, y); y += 52 * sp;
    y += just(ctx, T.p1, X0, y, X1 - X0, 36) + 22 * sp;
    const LX = X0, VX = X0 + 222, row = (lab, val, boldVal) => { f('700', 21); ctx.fillStyle = '#111'; ctx.fillText(lab, LX, y); ctx.fillText(':', VX - 14, y);
      f(boldVal ? '700' : '400', 21); const ls = wrap(ctx, val || '—', X1 - VX); if (ls.length > 1) just(ctx, val, VX, y, X1 - VX, 32); else ctx.fillText(ls[0], VX, y); y += 32 * (ls.length - 1) + 50 * sp; };
    row(T.cid, F.cid, true); row(T.acc, o.mask === false ? F.acc : maskId(F.acc), true); row(T.name, F.name, true); row(T.addr, F.addr, true);
    f('700', 21); ctx.fillStyle = '#111'; ctx.fillText(T.det, LX, y); ctx.fillText(':', VX - 14, y); y += 50 * sp;
    row(T.cause, F.cause); row(T.loc, F.loc); row(o.res ? T.visit : T.confirm, fmtDate(F.confirm, T, true)); row(T.up, fmtDate(F.up, T, true));
    row(T.dur, F.dur || duration(F.confirm, F.up, T, o.lang)); row(T.action, F.action, true);
    if (F.note && String(F.note).trim()) row(T.note, F.note);
    y += 26 * sp; f('400', 22); ctx.fillStyle = '#222'; y += just(ctx, T.p2, X0, y, X1 - X0, 36) + 18 * sp; y += just(ctx, T.p3, X0, y, X1 - X0, 36) + 52 * sp;
    ctx.fillText(T.bye, X0, y); y += 48 * sp; f('700', 22); ctx.fillStyle = '#111'; ctx.fillText(T.team, X0, y); y = prepBy(ctx, f, o, X0, y, sp);
    if (y > 1572 && sp > .6) return draw(cv, F, o, sp - .14);
  }
  /* page 2 — attachment: the incident photo, large, with the key facts above it */
  async function drawPhoto(cv, F, o) {
    const T = L[o.lang] || L.id, { ctx, f } = await sheet(cv, F, T, T.att);
    const facts = [[T.cid, F.cid], [T.loc, F.loc], [T.cause, F.cause], [T.action, F.action]], CW = (X1 - X0) / 2;
    facts.forEach(([lab, val], i) => { const x = X0 + (i % 2) * CW, y = 398 + Math.floor(i / 2) * 44; f('700', 20); ctx.fillStyle = '#111'; ctx.fillText(lab, x, y); const lw = 190;
      f('400', 20); ctx.fillText(': ' + (wrap(ctx, val || '—', CW - lw - 24)[0] || '—'), x + lw, y); });
    const BX = X0, BY = 500, BW = X1 - X0, BH = 980;
    let x = BX, y = BY, w = BW, h = BH;
    if (o.photo) { const im = o.photo, s = Math.min(BW / im.width, BH / im.height); w = im.width * s; h = im.height * s; x = BX + (BW - w) / 2; y = BY; }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; rr(ctx, x, y, w, h, 16); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    if (o.photo) ctx.drawImage(o.photo, x, y, w, h);
    else { ctx.fillStyle = '#F4F4F5'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#9CA3AF'; f('600', 24); ctx.textAlign = 'center'; ctx.fillText('[ ' + T.photo + ' ]', x + w / 2, y + h / 2); ctx.textAlign = 'left'; }
    ctx.restore(); if (!o.photo) { ctx.strokeStyle = '#D4D4D8'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); rr(ctx, x, y, w, h, 16); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = '#555'; f('600', 18); ctx.textAlign = 'center'; ctx.fillText(T.photo + (F.loc ? ' — ' + F.loc : ''), W / 2, y + h + 38); ctx.textAlign = 'left';
  }
  /* ================= Modern design ================= */
  const INK = '#111827', SUB = '#4B5563', LINE = '#E5E7EB', SOFT = '#F7F7F8', GOLD = '#F5C518';
  async function mSheet(cv, F, T, kicker, title) {
    const logo = await loadImg('wordmark.png'), ctx = cv.getContext('2d');
    cv.width = W * SC; cv.height = H * SC; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    mark(ctx, 1080, 1430, 260, .05);
    ctx.fillStyle = GOLD; ctx.fillRect(0, 0, W, 14);
    if (logo) { const lh = 50, lw = logo.width * lh / logo.height; ctx.drawImage(logo, 110, 66, lw, lh); }
    ctx.textAlign = 'right'; ctx.fillStyle = SUB; f('700', 14); ctx.fillText(kicker.toUpperCase().split('').join(String.fromCharCode(8202)), X1 + 40, 82);
    ctx.fillStyle = INK; f('800', 34); ctx.fillText(title, X1 + 40, 122); ctx.textAlign = 'left';
    ctx.fillStyle = LINE; ctx.fillRect(110, 156, 1020, 2);
    /* meta strip */
    rr(ctx, 110, 184, 1020, 92, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1.5; ctx.stroke();
    const cells = [[T.no, F.no || '—'], [T.date, fmtDate(F.date, T) || '—'], ['CID', F.cid || '—']];
    cells.forEach(([k, v], i) => { const x = 140 + i * 340; ctx.fillStyle = SUB; f('600', 15); ctx.fillText(k.toUpperCase(), x, 218); ctx.fillStyle = INK; f('700', 23); ctx.fillText(wrap(ctx, v, 300)[0] || '—', x, 252);
      if (i) { ctx.fillStyle = LINE; ctx.fillRect(x - 24, 200, 1.5, 60); } });
    /* footer */
    ctx.fillStyle = LINE; ctx.fillRect(110, 1612, 1020, 1.5);
    ctx.fillStyle = SUB; ctx.textAlign = 'center'; f('500', 16); FOOT.forEach((l, i) => ctx.fillText(l, W / 2, 1646 + i * 24)); ctx.textAlign = 'left';
    ctx.fillStyle = GOLD; ctx.fillRect(0, H - 14, W, 14);
    return { ctx, f };
  }
  function mHead(ctx, f, txt, x, y) { ctx.fillStyle = GOLD; ctx.fillRect(x, y - 17, 5, 22); ctx.fillStyle = INK; f('800', 22); ctx.fillText(txt, x + 16, y); }
  async function drawModern(cv, F, o, sp) {
    sp = sp || 1;
    const T = L[o.lang] || L.id, { ctx, f } = await mSheet(cv, F, T, T.kicker, 'RFO Report');
    let y = 344 - (1 - sp) * 30;
    f('400', 22); ctx.fillStyle = '#1F2937'; ctx.fillText(T.dear, X0 - 40, y); y += 42 * sp;
    y += just(ctx, T.p1, X0 - 40, y, X1 - X0 + 80, 35) + 16 * sp;
    const CX = 110, CWID = 1020, grid = (rows, top) => {   // label/value grid: full-width rows alone, others two per line
      let yy = top; const colW = (CWID - 72) / 2, lines = [];
      rows.forEach(r => { const last = lines[lines.length - 1]; if (!r[2] && last && last.length === 1 && !last[0][2]) last.push(r); else lines.push([r]); });
      lines.forEach(line => { let hMax = 0;
        line.forEach((r, j) => { const x = CX + 36 + j * colW, w = r[2] ? CWID - 72 : colW - 28;
          ctx.fillStyle = SUB; f('600', 15); ctx.fillText(r[0].toUpperCase(), x, yy); f(r[3] ? '700' : '500', 22); ctx.fillStyle = INK;
          const ls = wrap(ctx, r[1] || '—', w); ls.forEach((l, k) => ctx.fillText(l, x, yy + 32 + k * 31)); hMax = Math.max(hMax, 32 + ls.length * 31); });
        yy += hMax + 22 * sp; });
      return yy; };
    /* customer card */
    const cust = [[T.acc, o.mask === false ? F.acc : maskId(F.acc), 0, 1], [T.name, F.name, 0, 1], [T.addr, F.addr, 1, 0]];
    let top = y; mHead(ctx, f, T.cust, CX, top + 4); let gy = grid(cust, top + 48);
    y = gy + 10 * sp;
    /* outage card with timeline */
    mHead(ctx, f, T.det, CX, y + 4); y += 34;
    const tlY = y + 34, a = fmtDate(F.confirm, T, true) || '—', b = fmtDate(F.up, T, true) || '—', dur = F.dur || duration(F.confirm, F.up, T, o.lang) || '—';
    rr(ctx, CX, y, CWID, 160, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1.5; ctx.stroke();
    const x1 = CX + 60, x2 = CX + CWID - 60; ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, tlY + 22); ctx.lineTo(x2, tlY + 22); ctx.stroke();
    [[x1, '#EF4444'], [x2, '#22C55E']].forEach(([x, c]) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, tlY + 22, 11, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, tlY + 22, 7, 0, 7); ctx.fill(); });
    f('700', 20); const dw = ctx.measureText(dur).width + 44; rr(ctx, W / 2 - dw / 2, tlY + 2, dw, 40, 20); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(dur, W / 2, tlY + 29);
    ctx.textAlign = 'left'; ctx.fillStyle = SUB; f('600', 15); ctx.fillText((o.res ? T.visitFrom : T.from).toUpperCase(), x1 - 12, tlY + 70); ctx.fillStyle = INK; f('700', 20); ctx.fillText(a, x1 - 12, tlY + 98);
    ctx.textAlign = 'right'; ctx.fillStyle = SUB; f('600', 15); ctx.fillText(T.to.toUpperCase(), x2 + 12, tlY + 70); ctx.fillStyle = INK; f('700', 20); ctx.fillText(b, x2 + 12, tlY + 98); ctx.textAlign = 'left';
    y += 160 + 36 * sp;
    y = grid([[T.cause, F.cause, 0, 1], [T.loc, F.loc, 0, 1], [T.action, F.action, 1, 1]], y) - 6 * sp;
    if (F.note && String(F.note).trim()) { f('500', 20); const ls = wrap(ctx, F.note, CWID - 90), h = 52 + ls.length * 30;
      rr(ctx, CX, y, CWID, h, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = GOLD; ctx.fillRect(CX, y + 10, 5, h - 20);
      ctx.fillStyle = SUB; f('700', 15); ctx.fillText(T.note.toUpperCase(), CX + 30, y + 30); ctx.fillStyle = INK; f('500', 20); just(ctx, F.note, CX + 30, y + 60, CWID - 90, 30); y += h + 40 * sp; }
    f('400', 22); ctx.fillStyle = '#1F2937'; y += 8 * sp;
    y += just(ctx, T.p2 + ' ' + T.p3, X0 - 40, y, X1 - X0 + 80, 35) + 28 * sp;
    ctx.fillText(T.bye, X0 - 40, y); y += 38 * sp; f('800', 23); ctx.fillStyle = INK; ctx.fillText(T.team, X0 - 40, y); y = prepBy(ctx, f, o, X0 - 40, y, sp);
    if (y > 1585 && sp > .6) return drawModern(cv, F, o, sp - .14);
  }
  async function drawPhotoModern(cv, F, o) {
    const T = L[o.lang] || L.id, { ctx, f } = await mSheet(cv, F, T, T.kicker, T.att.split(' — ')[0]);
    mHead(ctx, f, T.photo, 110, 340);
    const facts = [[T.loc, F.loc], [T.cause, F.cause], [T.action, F.action]];
    facts.forEach(([k, v], i) => { const x = 110 + i * 340; ctx.fillStyle = SUB; f('600', 15); ctx.fillText(k.toUpperCase(), x, 386); ctx.fillStyle = INK; f('700', 22); ctx.fillText(wrap(ctx, v || '—', 310)[0] || '—', x, 416); });
    const BX = 110, BY = 458, BW = 1020, BH = 1110; let x = BX, y = BY, w = BW, h = BH;
    if (o.photo) { const im = o.photo, s = Math.min(BW / im.width, BH / im.height); w = im.width * s; h = im.height * s; x = BX + (BW - w) / 2; }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.16)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; rr(ctx, x, y, w, h, 16); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    if (o.photo) ctx.drawImage(o.photo, x, y, w, h); else { ctx.fillStyle = '#F4F4F5'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#9CA3AF'; f('600', 24); ctx.textAlign = 'center'; ctx.fillText('[ ' + T.photo + ' ]', x + w / 2, y + h / 2); ctx.textAlign = 'left'; }
    ctx.restore(); if (!o.photo) { ctx.strokeStyle = '#D4D4D8'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); rr(ctx, x, y, w, h, 16); ctx.stroke(); ctx.setLineDash([]); }
  }
  /* ================= Corporate design: navy letterhead, formal ruled table ================= */
  const NAVY = '#0B1F3A';
  async function cSheet(cv, F, T, title) {
    const logo = await loadImg('wordmark.png'), ctx = cv.getContext('2d');
    cv.width = W * SC; cv.height = H * SC; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    mark(ctx, 620, 960, 300, .05);
    ctx.fillStyle = GOLD; ctx.fillRect(0, 0, W, 12);
    if (logo) { const lh = 54, lw = Math.min(320, logo.width * lh / logo.height); ctx.drawImage(logo, 106, 66, lw, lh); }
    ctx.textAlign = 'right'; ctx.fillStyle = '#4B5563'; f('700', 15); ctx.fillText(T.kicker.toUpperCase(), X1 + 40, 86);
    ctx.fillStyle = '#111827'; f('800', 36); ctx.fillText(title, X1 + 40, 130);
    f('500', 18); ctx.fillStyle = '#374151'; ctx.fillText(`${T.no}: ${F.no || '—'}   ·   ${T.date}: ${fmtDate(F.date, T) || '—'}`, X1 + 40, 164); ctx.textAlign = 'left';
    ctx.fillStyle = '#111827'; ctx.fillRect(110, 192, 1020, 3); ctx.fillStyle = GOLD; ctx.fillRect(110, 195, 180, 3);
    ctx.fillStyle = '#D1D5DB'; ctx.fillRect(110, H - 118, 1020, 1.5);
    ctx.fillStyle = '#4B5563'; ctx.textAlign = 'center'; f('500', 16); FOOT.forEach((l, i) => ctx.fillText(l, W / 2, H - 84 + i * 24)); ctx.textAlign = 'left';
    ctx.fillStyle = GOLD; ctx.fillRect(0, H - 12, W, 12);
    return { ctx, f };
  }
  async function drawCorp(cv, F, o, sp) {
    sp = sp || 1;
    const T = L[o.lang] || L.id, title = o.lang === 'en' ? 'Reason for Outage' : 'Reason of Outage', { ctx, f } = await cSheet(cv, F, T, title);
    const TX = 110, TW = 1020, LW = 300;
    let y = 264 - (1 - sp) * 20;
    f('400', 22); ctx.fillStyle = '#1F2937'; ctx.fillText(T.dear, TX, y); y += 40 * sp;
    y += just(ctx, T.p1, TX, y, TW, 34) + 14 * sp;
    const table = (head, rows) => {   // formal ruled table: shaded label column, value column
      ctx.fillStyle = '#111827'; ctx.fillRect(TX, y, TW, 2.5); ctx.fillStyle = GOLD; ctx.fillRect(TX, y + 12, 5, 24); ctx.fillStyle = '#111827'; f('800', 19); ctx.fillText(head.toUpperCase(), TX + 18, y + 31); y += 46;
      rows.forEach(([lab, val, bold]) => { f(bold ? '700' : '400', 21); const ls = wrap(ctx, val || '—', TW - LW - 36), h = Math.max(50, 20 + ls.length * 30) * (sp < 1 ? .94 : 1);
        ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1; ctx.strokeRect(TX + .5, y + .5, TW - 1, h);
        ctx.beginPath(); ctx.moveTo(TX + LW, y); ctx.lineTo(TX + LW, y + h); ctx.stroke();
        ctx.fillStyle = '#374151'; f('700', 18); ctx.fillText(lab, TX + 18, y + 32);
        ctx.fillStyle = '#111827'; f(bold ? '700' : '400', 21); if (ls.length > 1) just(ctx, val, TX + LW + 18, y + 33, TW - LW - 36, 30); else ctx.fillText(ls[0], TX + LW + 18, y + 33); y += h; });
      y += 30 * sp; };
    table(T.cust, [[T.cid, F.cid, 1], [T.acc, o.mask === false ? F.acc : maskId(F.acc), 1], [T.name, F.name, 1], [T.addr, F.addr]]);
    const rows = [[T.cause, F.cause], [T.loc, F.loc], [o.res ? T.visit : T.confirm, fmtDate(F.confirm, T, true)], [T.up, fmtDate(F.up, T, true)],
      [T.dur, F.dur || duration(F.confirm, F.up, T, o.lang), 1], [T.action, F.action, 1]];
    if (F.note && String(F.note).trim()) rows.push([T.note, F.note]);
    table(T.det, rows);
    f('400', 22); ctx.fillStyle = '#1F2937'; y += 22 * sp;
    y += just(ctx, T.p2, TX, y, TW, 34) + 8 * sp; y += just(ctx, T.p3, TX, y, TW, 34) + 30 * sp;
    ctx.fillText(T.bye, TX, y); y += 38 * sp; f('800', 23); ctx.fillStyle = '#111827'; ctx.fillText(T.team, TX, y); y = prepBy(ctx, f, o, TX, y, sp);
    if (y > H - 150 && sp > .6) return drawCorp(cv, F, o, sp - .14);
  }
  async function drawPhotoCorp(cv, F, o) {
    const T = L[o.lang] || L.id, { ctx, f } = await cSheet(cv, F, T, T.att.split(' — ')[0]);
    const TX = 110, TW = 1020, cw = TW / 3;
    ctx.fillStyle = '#111827'; ctx.fillRect(TX, 252, TW, 2.5); ctx.fillStyle = GOLD; ctx.fillRect(TX, 264, 5, 24); ctx.fillStyle = '#111827'; f('800', 19); ctx.fillText(T.photo.toUpperCase(), TX + 18, 283);
    [[T.loc, F.loc], [T.cause, F.cause], [T.action, F.action]].forEach(([k, v], i) => { const x = TX + i * cw; ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, 298.5, cw - 1, 76);
      ctx.fillStyle = '#4B5563'; f('700', 15); ctx.fillText(k.toUpperCase(), x + 16, 326); ctx.fillStyle = '#111827'; f('700', 20); ctx.fillText(wrap(ctx, v || '—', cw - 30)[0] || '—', x + 16, 356); });
    const BX = TX, BY = 402, BW = TW, BH = H - 118 - 40 - BY; let x = BX, y = BY, w = BW, h = BH;
    if (o.photo) { const im = o.photo, s = Math.min(BW / im.width, BH / im.height); w = im.width * s; h = im.height * s; x = BX + (BW - w) / 2; }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.16)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.restore();
    if (o.photo) ctx.drawImage(o.photo, x, y, w, h); else { ctx.fillStyle = '#F4F4F5'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#9CA3AF'; f('600', 24); ctx.textAlign = 'center'; ctx.fillText('[ ' + T.photo + ' ]', x + w / 2, y + h / 2); ctx.textAlign = 'left'; ctx.strokeStyle = '#D4D4D8'; ctx.setLineDash([10, 8]); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); }
    ctx.strokeStyle = '#D1D5DB'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  }
  const page1 = (cv, F, o) => o.design === 'modern' ? drawModern(cv, F, o) : o.design === 'corporate' ? drawCorp(cv, F, o) : draw(cv, F, o);
  const page2 = (cv, F, o) => o.design === 'modern' ? drawPhotoModern(cv, F, o) : o.design === 'corporate' ? drawPhotoCorp(cv, F, o) : drawPhoto(cv, F, o);
  /* ---------- A4 PDF, one page per canvas ---------- */
  function pdfBlob(...cvs) {
    const enc = s => new TextEncoder().encode(s), parts = [], offs = []; let len = 0; const push = b => { parts.push(b); len += b.length; };
    const jpg = cv => { const bin = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
    const content = enc('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q'), n = cvs.length, N = 3 + n * 3;
    push(enc('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
    const obj = (k, body, stream) => { offs[k] = len; push(enc(`${k} 0 obj\n${body}\n`)); if (stream) { push(enc('stream\n')); push(stream); push(enc('\nendstream\n')); } push(enc('endobj\n')); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Kids [${cvs.map((c, i) => (3 + i * 3) + ' 0 R').join(' ')}] /Count ${n} >>`);
    cvs.forEach((cv, i) => { const p = 3 + i * 3, img = jpg(cv);
      obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${p + 1} 0 R >> >> /Contents ${p + 2} 0 R >>`);
      obj(p + 1, `<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>`, img);
      obj(p + 2, `<< /Length ${content.length} >>`, content); });
    const xref = len; push(enc(`xref\n0 ${N}\n0000000000 65535 f \n${Array.from({ length: N - 1 }, (_, i) => String(offs[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
    return new Blob(parts, { type: 'application/pdf' });
  }
  /* both pages stacked into one image (for PNG / copy) */
  function stack(a, b) { const c = document.createElement('canvas'), g = 40; c.width = a.width; c.height = a.height + g + b.height; const x = c.getContext('2d'); x.fillStyle = '#E5E7EB'; x.fillRect(0, 0, c.width, c.height); x.drawImage(a, 0, 0); x.drawImage(b, 0, a.height + g); return c; }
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
  if (!document.getElementById('rfo-css')) { const c = document.createElement('style'); c.id = 'rfo-css'; c.textContent = '.vr-pg{font:600 12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#6e6e73;text-align:left;margin:0 0 6px 2px}.vrm [data-p2]{margin-top:0}'; document.head.appendChild(c); }
  function open() {
    const st = { lang: 'id', res: false, nk: '', mask: true, design: 'classic', F: { date: today() }, prep: (() => { try { const m = window.gxMe && gxMe(); return m && m !== 'SPV' ? m : m === 'SPV' ? 'Tri Retno Izza Pramusthi' : ''; } catch (e) { return ''; } })(), rid: '' };
    const el = document.createElement('div'); el.className = 'md vrm'; el.style.zIndex = 80;
    el.innerHTML = `<div class="mdb vr-box"><div class="vr-top"><h3>📑 RFO Report</h3><span class="sp"></span><span class="vr-note" data-hnote>Saved to 🕘 History for 7 days (photo not saved).</span><button class="btn" type="button" data-hist>🕘 History</button><button class="btn" type="button" data-new>＋ New RFO</button><button class="btn" type="button" data-x>Close</button></div><div class="vr-hist" hidden></div>
      <div class="vr-grid"><div class="vr-form">
        <label class="vr-l">1 · Fill in the template — or paste any draft: it is tidied into the template automatically</label><textarea class="vr-paste" data-plain rows="11">${esc(TEMPLATE)}</textarea>
        <div class="vr-row"><button class="btn pri" type="button" data-parse>✨ Tidy &amp; Fill</button><button class="btn" type="button" data-clear>Clear (paste my own)</button><button class="btn" type="button" data-tpl>📋 Copy Blank Template</button></div><div class="vr-st"></div>
        <details class="vr-tips"><summary>Format &amp; Options</summary><b>Dates</b>: <code>01/12/2026 14:11</code> or <code>01 Desember 2026 14:11</code>. <b>Tanggal Konfirmasi</b> = when LOS was confirmed in the WAG · <b>Tanggal Up</b> = technician check-out in IDS (sheet).
          <br><b>Penyebab</b>: ${CAUSES.map(esc).join(' · ')}<br><b>Tindakan</b>: ${ACTIONS.map(esc).join(' · ')}
          <br><b>Catatan</b>: leave empty, or write <code>Reschedule</code> (CNI only — the date becomes <i>Tanggal Kunjungan</i> and the duration is the repair time), <code>Akses</code>, <code>Material</code>, <code>Cuaca</code>, <code>Massal</code> — or your own sentence.</details>
        <label class="vr-l">2 · Incident Photo (1 photo — required)</label>
        <div class="vr-row" style="align-items:center;margin-bottom:12px"><label class="btn" style="cursor:pointer">📷 Choose Photo<input type="file" accept="image/*" data-photo hidden></label><span class="vr-ph" style="font-size:12.5px;color:var(--muted,#6e6e73)">No photo yet — you can also paste a photo (Ctrl/⌘+V) here.</span><button class="btn" type="button" data-nophoto hidden>Remove</button></div>
        <label class="vr-l">3 · Check &amp; Edit</label>
        <div class="vf full" style="margin:0 0 10px"><span>Prepared by (tampil di akhir surat)</span><input data-prep maxlength="60" placeholder="Nama pembuat RFO"></div>
        <div class="vf full" style="margin:0 0 10px"><span>Note (Catatan)</span><select data-note>${NOTES.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></div>
        <div class="vr-fields">${FIELDS.map(([k, n, t, full]) => `<div class="vf${full ? ' full' : ''}"><span data-lab="${k}">${n}</span>${t === 'area' ? `<textarea data-plain data-k="${k}" rows="3" maxlength="450"></textarea>` : `<input data-k="${k}" type="${t || 'text'}"${k === 'cause' || k === 'action' ? ` list="rfo-${k}"` : ''}>`}</div>`).join('')}</div>
        <datalist id="rfo-cause">${CAUSES.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="rfo-action">${ACTIONS.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
        <div class="vr-prev"><div class="vr-opts"><span class="vr-seg" data-g="design"><button type="button" data-d="classic">Classic (template)</button><button type="button" data-d="modern">Modern</button><button type="button" data-d="corporate">Formal</button></span><span class="vr-seg" data-g="lang"><button type="button" data-v="id">Bahasa</button><button type="button" data-v="en">English</button></span><label class="vr-mask"><input type="checkbox" data-mask checked> Hide Location ID with *</label></div>
          <div class="vr-canvas"><div class="vr-pg">Page 1 · RFO letter</div><canvas data-p1></canvas><div class="vr-pg" style="margin-top:14px">Page 2 · ${'Attachment — incident photo'}</div><canvas data-p2></canvas></div>
          <div class="vr-row"><button class="btn pri" type="button" data-pdf="id">⬇ PDF Bahasa</button><button class="btn pri" type="button" data-pdf="en">⬇ PDF English</button><button class="btn" type="button" data-png>⬇ PNG</button><button class="btn" type="button" data-cp>⧉ Copy Image</button><span class="sp"></span><span class="vr-st2"></span></div></div></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), cv = $('[data-p1]'), cv2 = $('[data-p2]');
    const fill = () => el.querySelectorAll('[data-k]').forEach(i => { const k = i.dataset.k; i.value = k === 'dur' ? (st.F.dur || '') : (st.F[k] || ''); if (k === 'dur') i.placeholder = duration(st.F.confirm, st.F.up, L[st.lang], st.lang) || 'e.g. 1 jam 4 menit'; });
    const paint = () => { el.querySelectorAll('[data-g="lang"] button').forEach(b => b.setAttribute('aria-pressed', st.lang === b.dataset.v)); el.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', st.design === b.dataset.d)); };
    let t; const render = () => { clearTimeout(t); t = setTimeout(() => { page1(cv, st.F, st); page2(cv2, st.F, st); }, 60); };
    const fname = () => 'RFO_' + String(st.F.cid || st.F.name || 'GlobalXtreme').replace(/[^\w-]+/g, '_').slice(0, 40);
    const dl = (blob, ext, suf) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname() + (suf || '') + '.' + ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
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
    /* incident photo: file picker or paste an image anywhere in the window */
    const photoUI = () => { const has = !!st.photo; $('[data-nophoto]').hidden = !has; $('.vr-ph').textContent = has ? '✓ ' + (st.photoName || 'Photo added') : 'No photo yet — you can also paste a photo (Ctrl/⌘+V) here.'; };
    const usePhoto = f => { if (!f || !/^image\//.test(f.type)) return; const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { st.photo = im; st.photoName = f.name || 'Pasted photo'; photoUI(); render(); }; im.src = u; };
    $('[data-photo]').addEventListener('change', e => { usePhoto(e.target.files[0]); e.target.value = ''; });
    el.addEventListener('paste', e => { const it = [...((e.clipboardData || {}).items || [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); usePhoto(it.getAsFile()); } });
    el.addEventListener('click', async e => {
      if (e.target === el || e.target.closest('[data-x]')) return el.remove();
      const dg = e.target.closest('[data-d]'); if (dg) { st.design = dg.dataset.d; paint(); return render(); }
      const sg = e.target.closest('[data-g="lang"] button'); if (sg) { const was = st.lang; st.lang = sg.dataset.v; if (st.nk && st.nk !== 'custom' && st.F.note === noteText(st.nk, was)) st.F.note = noteText(st.nk, st.lang); paint(); fill(); resUI(); return render(); }
      if (e.target.closest('[data-parse]')) return doParse(true, true);
      if (e.target.closest('[data-clear]')) { $('.vr-paste').value = ''; st.F = { date: today() }; setNote(''); fill(); render(); $('.vr-paste').focus(); return; }
      if (e.target.closest('[data-tpl]')) { try { await navigator.clipboard.writeText(TEMPLATE); $('.vr-st').innerHTML = '<span class="ok">✓ Template copied — share it with the team</span>'; } catch (er) { $('.vr-paste').value = TEMPLATE; $('.vr-st').textContent = 'Copy blocked here — the template is in the box above'; } return; }
      if (e.target.closest('[data-nophoto]')) { st.photo = null; photoUI(); return render(); }
      if (!e.target.closest('[data-pdf],[data-png],[data-cp]')) return;
      if (!st.photo) { $('.vr-st2').textContent = '📷 Add the incident photo first'; return; } $('.vr-st2').textContent = ''; await page1(cv, st.F, st); await page2(cv2, st.F, st);
      const pb = e.target.closest('[data-pdf]');
      if (pb) {   // each language is its own 2-page PDF (letter + photo attachment)
        const lang = pb.dataset.pdf, F2 = { ...st.F }; if (st.nk && st.nk !== 'custom' && st.F.note === noteText(st.nk, st.lang)) F2.note = noteText(st.nk, lang);
        const o = { ...st, lang }, a = document.createElement('canvas'), b = document.createElement('canvas'); await page1(a, F2, o); await page2(b, F2, o);
        const n = fname; return dl(pdfBlob(a, b), 'pdf', '_' + lang.toUpperCase()); }
      if (e.target.closest('[data-png]')) return stack(cv, cv2).toBlob(b => dl(b, 'png'), 'image/png');
      if (e.target.closest('[data-cp]')) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(r => stack(cv, cv2).toBlob(r, 'image/png')) })]); $('.vr-st2').textContent = 'Copied ✓'; } catch (er) { $('.vr-st2').textContent = 'Copy not supported here — use Download'; } }
    });
    /* 🕘 History RFO — disimpan di server (bersama tim), dihapus otomatis setelah 7 hari; buka = edit lagi (foto perlu dipilih ulang) */
    const PREV = /\.html$/i.test(location.pathname), HK = 'gx-preview-rfo-hist';
    const hApi = async body => { if (PREV) { let L = []; try { L = JSON.parse(localStorage.getItem(HK) || '[]'); } catch (er) {} L = L.filter(x => Date.parse(x.updated_at) > Date.now() - 7 * 864e5);
        if (body) { if (body.op === 'del') L = L.filter(x => x.id !== body.id); else { const o = L.find(x => x.id === body.id), now = new Date().toISOString(); L = [{ ...body, by: o ? o.by : st.prep, at: o ? o.at : now, updated_at: now }, ...L.filter(x => x.id !== body.id)]; } try { localStorage.setItem(HK, JSON.stringify(L)); } catch (er) {} }
        return { ok: true, items: L }; }
      try { const r = await fetch('/api/todo?rfo=1', body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store', credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); return r.ok ? j : { error: r.status === 401 ? 'log in first' : (j.detail || j.error || r.status) }; } catch (er) { return { error: 'offline' }; } };
    let hsT = null, last = '';
    const hSave = now => { clearTimeout(hsT); const go = async () => { const cid = String(st.F.cid || '').replace(/\D/g, ''); if (!cid) return;
        if (!st.rid) st.rid = cid + '-' + Date.now().toString(36);
        const body = { op: 'save', id: st.rid, F: st.F, lang: st.lang, design: st.design, mask: st.mask, nk: st.nk, res: st.res, prep: st.prep }, sig = JSON.stringify(body); if (sig === last) return;
        const j = await hApi(body); const n = $('[data-hnote]'); if (j && j.ok) { last = sig; n.textContent = '✓ Saved to History · ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' · kept 7 days'; } else n.textContent = '⚠ Not saved to History — ' + String(j && j.error || 'try again'); };
      if (now) return go(); hsT = setTimeout(go, 2500); };
    el.addEventListener('input', e => { if (e.target.matches('[data-prep]')) { st.prep = e.target.value; render(); } hSave(); });
    el.addEventListener('change', () => hSave());
    $('[data-prep]').value = st.prep;
    const ago = d => { const m = Math.round((Date.now() - Date.parse(d)) / 6e4); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
    const hDraw = async () => { const H = $('.vr-hist'); H.hidden = false; H.innerHTML = '<div class="vr-hh"><b>🕘 History RFO · last 7 days</b><input type="search" data-hq placeholder="Search CID / name…"><span class="sp"></span><button class="btn sm" type="button" data-hclose>Close</button></div><div class="vr-hl">Loading…</div>';
      const j = await hApi(), L = (j && j.items) || [];
      const pt = () => { const q = String((H.querySelector('[data-hq]') || {}).value || '').toLowerCase(), M = L.filter(x => !q || ((x.F && (x.F.cid + ' ' + x.F.name)) || '').toLowerCase().includes(q));
        H.querySelector('.vr-hl').innerHTML = j && j.error ? `<div class="vr-empty" style="padding:16px">⚠ ${esc(String(j.error))}</div>` : M.length ? M.map(x => `<div class="vr-hi" data-hopen="${esc(x.id)}"><div><b>CID ${esc((x.F && x.F.cid) || '—')}</b> · ${esc((x.F && x.F.name) || '—')}<small>${esc(String((x.F && x.F.cause) || '').slice(0, 80))}</small></div><div class="vr-hm"><small>${esc(x.prep || x.by || '')} · ${esc(ago(x.updated_at))}</small></div><button class="btn sm" type="button" data-hdel="${esc(x.id)}" title="Delete">🗑</button></div>`).join('') : '<div class="vr-empty" style="padding:16px">No RFO in the last 7 days.</div>'; };
      pt(); H.oninput = e => { if (e.target.matches('[data-hq]')) pt(); };
      H.onclick = async e => { if (e.target.closest('[data-hclose]')) { H.hidden = true; return; }
        const d = e.target.closest('[data-hdel]'); if (d) { e.stopPropagation(); if (!confirm('Delete this RFO from History?')) return; await hApi({ op: 'del', id: d.dataset.hdel }); const i = L.findIndex(x => x.id === d.dataset.hdel); if (i >= 0) L.splice(i, 1); return pt(); }
        const o = e.target.closest('[data-hopen]'); if (!o) return; const x = L.find(y => y.id === o.dataset.hopen); if (!x) return;
        st.F = { ...x.F }; st.lang = x.lang || 'id'; st.design = x.design || 'classic'; st.mask = x.mask !== false; st.rid = x.id; st.prep = x.prep || st.prep; st.photo = null; photoUI();
        const mk = el.querySelector('[data-mask]'); if (mk) mk.checked = st.mask; $('[data-prep]').value = st.prep; setNote(x.nk || '', true); st.res = !!x.res; resUI();
        $('.vr-paste').value = toTemplate(st.F, st.nk); fill(); cidChk(); paint(); H.hidden = true; last = '';
        $('[data-hnote]').textContent = '✎ Editing RFO CID ' + (st.F.cid || '') + ' — changes save automatically · add the photo again'; render(); }; };
    el.addEventListener('click', e => { if (e.target.closest('[data-hist]')) return hDraw();
      if (e.target.closest('[data-new]')) { st.F = { date: today() }; st.rid = ''; st.photo = null; last = ''; photoUI(); setNote(''); $('.vr-paste').value = TEMPLATE; fill(); render(); $('[data-hnote]').textContent = 'New RFO — saved to 🕘 History once the CID is filled'; }
      if (e.target.closest('[data-pdf],[data-png],[data-cp]')) hSave(true); });
    fill(); paint(); resUI(); render();
  }
  window.RFOReport = { open, parse, parseDT, duration, draw, drawPhoto, drawModern, drawPhotoModern, stack, pdfBlob, toTemplate, noteKey, maskId };
})();
