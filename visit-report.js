/* Customer Visit Report — turns a technician-visit summary into a clean image for the customer.
   Paste the text → fields are filled automatically → edit anything → pick a style → Download PNG / Copy image.
   Nothing is saved: customer data stays in this browser tab only. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const L = {
    id: { doc: 'LAPORAN KUNJUNGAN TEKNISI', title: 'Technical Analysis Report', intro: 'Berikut hasil pengecekan teknisi kami:', cust: 'Detail Pelanggan', loc: 'Location ID', circ: 'Circuit ID', name: 'Account Name', addr: 'Alamat', issue: 'Kendala', steps: 'Penanganan & Hasil', dev: 'Kebutuhan Perangkat', concl: 'Kesimpulan', cost: 'Rincian Biaya', item: 'Item', qty: 'Qty', price: 'Harga satuan', sub: 'Subtotal', total: 'Total', note: 'Catatan', date: 'Tanggal kunjungan', tech: 'Teknisi', ticket: 'No. Ticket', wo: 'No. Work Order', by: 'Disiapkan oleh', team: 'GlobalXtreme Customer Support', thanks: 'Terima kasih atas kepercayaan Anda kepada GlobalXtreme.', st: { done: 'Selesai', prog: 'Dalam proses', fu: 'Perlu tindak lanjut' }, opts: 'Pilihan Solusi', opt: 'OPSI' },
    en: { doc: 'TECHNICIAN VISIT REPORT', title: 'Technical Analysis Report', intro: 'Here are the results of our technician’s visit:', cust: 'Customer Details', loc: 'Location ID', circ: 'Circuit ID', name: 'Account Name', addr: 'Address', issue: 'Issue', steps: 'Action & Result', dev: 'Equipment Needed', concl: 'Conclusion', cost: 'Cost Breakdown', item: 'Item', qty: 'Qty', price: 'Unit price', sub: 'Subtotal', total: 'Total', note: 'Notes', date: 'Visit date', tech: 'Technician', ticket: 'Ticket No.', wo: 'Work Order No.', by: 'Prepared by', team: 'GlobalXtreme Customer Support', thanks: 'Thank you for trusting GlobalXtreme.', st: { done: 'Completed', prog: 'In progress', fu: 'Follow-up needed' }, opts: 'Options', opt: 'OPTION' },
  };
  const STYLES = {
    clean: { name: 'Clean', bg: '#FFFFFF', head: '#FFFFFF', headInk: '#1D1D1F', sub: '#6E6E73', accent: '#F5B400', logo: 'wordmark.png', card: '#F5F5F7', ink: '#1D1D1F', mut: '#6E6E73', line: '#E5E5EA', bar: true },
    brand: { name: 'GX Yellow', bg: '#FFFFFF', head: '#F5C518', headInk: '#111111', sub: 'rgba(17,17,17,.7)', accent: '#111111', logo: 'wordmark.png', card: '#FFF8DC', ink: '#1D1D1F', mut: '#6E6E73', line: '#F0E3A8' },
    navy: { name: 'Navy', bg: '#FFFFFF', head: '#0B1B33', headInk: '#FFFFFF', sub: 'rgba(255,255,255,.7)', accent: '#F5C518', logo: 'wordmark-white.png', card: '#F2F4F8', ink: '#0B1B33', mut: '#5B6475', line: '#E2E6EE' },
  };
  const KEYS = [
    ['loc', /^(location\s*id|loc(ation)?\s*id|location|uid|id pelanggan|customer id|account id)$/i], ['circ', /^(circuit\s*id|cid|circuit)$/i],
    ['name', /^(account\s*name|nama( pelanggan| customer| akun)?|customer( name)?|name|pelanggan)$/i],
    ['addr', /^(address|alamat( pemasangan| pelanggan)?|installation address)$/i], ['status', /^(status|status pekerjaan)$/i],
    ['issue', /^(kendala|keluhan( pelanggan| customer)?|issue|problem|complaint|masalah|laporan( customer)?)$/i],
    ['steps', /^(penanganan(\s*(&|dan)\s*hasil)?|tindakan( teknisi)?|action(s)?(\s*(&|and)\s*result(s)?)?|handling|hasil( pengecekan)?|pengecekan|pekerjaan|yang dilakukan|troubleshoot(ing)?)$/i],
    ['dev', /^(kebutuhan perangkat|perangkat( yang dibutuhkan)?|kebutuhan( material)?|material|equipment( needed)?|device(s)?|hardware)$/i],
    ['cost', /^(rincian biaya|biaya|estimasi biaya|rincian( tagihan)?|tagihan|cost(s)?( breakdown)?|charge(s)?|price(s)?|harga)$/i],
    ['note', /^(catatan|note(s)?|keterangan|info( tambahan)?|saran|rekomendasi|recommendation)$/i],
    ['concl', /^(kesimpulan|conclusion|summary|ringkasan)$/i], ['tech', /^(teknisi|nama teknisi|technician( name)?)$/i],
    ['wo', /^((no\.?|nomor)\s*)?(wo|work\s*order)(\s*(no\.?|number|id|#))?$/i],
    ['ticket', /^(no\.?\s*(ticket|tiket)|nomor (ticket|tiket)|ticket( no\.?| id| number)?|tiket)$/i], ['date', /^(tanggal( kunjungan| visit)?|tgl( kunjungan)?|date|visit date)$/i],
  ];
  const LIST = { steps: 1, dev: 1, cost: 1 };
  const SHORT = { loc: 1, circ: 1, name: 1, addr: 1, status: 1, wo: 1, ticket: 1, date: 1, tech: 1 };   // one-line fields: the next line never gets glued onto them
  /* a label written WITHOUT a colon at the start of a line ("cid 2601…", "status selesai", "kesimpulan wifi stabil") */
  const HEAD = /^(loc(?:ation)?\s*id|lokasi\s*id|id pelanggan|customer id|circuit\s*id|cid|no\.?\s*wo|wo|work\s*order|account\s*name|nama(?: pelanggan| customer)?|atas nama|alamat|address|status|kendala|keluhan|masalah|issue|problem|penanganan(?:\s*(?:&|dan)\s*hasil)?|tindakan(?: teknisi)?|kebutuhan perangkat|perangkat|equipment|rincian biaya|biaya|catatan|keterangan|kesimpulan|conclusion|tanggal(?: kunjungan)?|tgl)\b\.?\s*[-–=#]?\s*(.*)$/i;
  /* money: "Rp 1.250.000", "IDR 450,000", "450k", "150rb", "1,5jt", "450000" */
  function money(s) {
    const m = String(s).match(/(rp\.?|idr)?\s*(\d[\d.,]*)\s*(jt|juta|rb|ribu|k)?\b/i); if (!m) return null;
    let raw = m[2], mul = /jt|juta/i.test(m[3] || '') ? 1e6 : /rb|ribu|k/i.test(m[3] || '') ? 1e3 : 1;
    let n = mul > 1 ? parseFloat(raw.replace(',', '.')) : /^\d{1,3}([.,]\d{3})+$/.test(raw) ? +raw.replace(/[.,]/g, '') : parseFloat(raw.replace(/,/g, '.'));
    return isNaN(n) ? null : Math.round(n * mul);
  }
  function costLine(line) {
    const l = String(line || '').replace(/^\s*(?:[*\-•–·]|\d+[.)])\s*/, '').trim(); if (!l) return null;
    if (/^(sub\s*total|total|grand total|jumlah|total biaya)\b/i.test(l)) return { total: true };
    if (l.includes('|')) { const [a, b, c] = l.split('|').map(x => x.trim()); const price = money(c || ''); return a ? { item: a, qty: Math.max(1, parseInt(b) || 1), price: price || 0 } : null; }
    const qm = l.match(/(?:\bx\s*(\d+)\b|\b(\d+)\s*(?:x|unit|units|pcs|buah|bh|roll|set|titik|meter|mtr|m)\b|\bqty\s*:?\s*(\d+))/i), qty = qm ? +(qm[1] || qm[2] || qm[3]) : 1;
    const toks = [...l.matchAll(/(rp\.?\s*|idr\s*)?(\d[\d.,]*)\s*(jt|juta|rb|ribu|k)?\b/gi)].filter(t => !qm || t.index !== l.indexOf(qm[0]) + qm[0].indexOf(t[2]));
    const cur = toks.filter(t => t[1] || t[3] || /^\d{1,3}([.,]\d{3})+$/.test(t[2]) || +t[2] >= 1000);
    const eq = l.match(/=\s*(.+)$/), price0 = cur.length ? money(cur[eq && cur.length > 1 ? cur.length - 2 : cur.length - 1][0]) : null;
    let item = l.split(/\s*(?:[:@=]|\brp\.?\b|\bidr\b|\(|\s-\s)\s*/i)[0].replace(qm ? qm[0] : /$^/, '').replace(/\s+x\s*$/i, '').trim();
    item = item.replace(/\s*(?:x|@)?\s*(?:rp\.?\s*|idr\s*)?\d[\d.,]*\s*(?:jt|juta|rb|ribu|k)\b\.?/gi, '').replace(/\s*(?:x|@)?\s*(?:rp\.?|idr)\s*\d[\d.,]*/gi, '').replace(/\s+(?:x|@|per|seharga|harga)\s*$/i, '').trim();   // price text stays out of the item name
    if (!item) item = l.replace(/[\d.,]+|rp\.?|idr/gi, '').trim() || 'Item';
    if (price0 == null) return { item, qty, price: 0 };
    const disc = /diskon|discount|potongan/i.test(l), lineTotal = eq ? money(eq[1]) : null;
    let price = price0; if (lineTotal && qty > 1 && !cur[1]) price = Math.round(lineTotal / qty);
    return { item, qty, price: disc ? -Math.abs(price) : price };
  }
  const costText = list => (list || []).map(c => `${c.item} | ${c.qty} | ${c.price}`).join('\n');
  const rupiah = n => (n < 0 ? '−' : '') + 'Rp ' + Math.abs(Math.round(n || 0)).toLocaleString('id-ID');
  const CHATTY = /^(halo|hallo|hai|hi|hello|dear|selamat (pagi|siang|sore|malam)|permisi|mohon maaf|terima kasih|thanks|thank you|berikut|here (is|are))\b/i;
  /* masking for the image: customer details are partly hidden with * */
  const star = n => '*'.repeat(Math.max(3, n));
  const maskId = v => { v = String(v || '').trim(); if (!v) return v; if (v.length <= 2) return v[0] + star(v.length - 1); return v[0] + star(v.length - 2) + v.slice(-1); };   // sama dengan CSO Workspace: 1****6
  const maskWord = w => { const m = w.match(/^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$/); const core = m[2]; if (!core || (core.length <= 2 && !/^\d+$/.test(core))) return w; if (/^\d+$/.test(core)) return m[1] + star(core.length).slice(0, Math.max(1, core.length)) + m[3]; return m[1] + core.slice(0, core.length > 3 ? 2 : 1) + '*'.repeat(Math.max(2, core.length - (core.length > 3 ? 2 : 1))) + m[3]; };
  const maskName = v => String(v || '').trim().split(/\s+/).map(w => /^(ibu|bapak|bpk|pak|bu|mr\.?|mrs\.?|ms\.?|pt\.?|cv\.?)$/i.test(w) ? w : maskWord(w)).join(' ');
  const KEEP = /^(jl\.?|jln\.?|jalan|gg\.?|gang|no\.?|nomor|blok|lt\.?|lantai|perum(ahan)?|komp(leks)?\.?|rt\.?|rw\.?|kec\.?|kel\.?|desa|kab(upaten)?\.?|kota)$/i;
  const maskAddr = v => { const parts = String(v || '').split(','); return parts.map((seg, i) => i === 0 ? seg.replace(/\S+/g, w => KEEP.test(w) ? w : /\d/.test(w) ? w.replace(/\d/g, '*') : maskWord(w)) : seg).join(','); };
  const unstar = v => String(v || '').replace(/\s*\*+\s*$/, '').replace(/^\s*\*+\s*/, '');
  const masked = F => ({ ...F, loc: maskId(unstar(F.loc)), name: maskName(unstar(F.name)), addr: maskAddr(unstar(F.addr)) });   // Circuit ID is shown in full
  /* fuzzy label match for drafts that don't follow the template exactly */
  const FUZZY = [['wo', /\bwo\b|work ?order/], ['ticket', /ticket|tiket|tkt/], ['loc', /location|lokasi id|\buid\b|id pelanggan|customer id/], ['circ', /circuit|\bcid\b/],
    ['name', /nama|name|account|pelanggan|customer/], ['addr', /alamat|address|lokasi/], ['status', /status/], ['issue', /kendala|keluhan|issue|masalah|complain|problem|laporan/],
    ['steps', /penanganan|tindakan|action|handling|pengecekan|troubleshoot|pekerjaan|hasil cek|dilakukan|perbaikan/], ['dev', /perangkat|equipment|device|material|hardware/],
    ['cost', /biaya|cost|harga|tagihan|charge|price/], ['note', /catatan|note|keterangan|saran|rekomendasi|info/], ['concl', /kesimpulan|conclusion|summary|ringkasan/],
    ['tech', /teknisi|technician/], ['date', /tanggal|\btgl\b|date/]];
  const fuzzyKey = lab => { const l = lab.toLowerCase(); const f = FUZZY.find(([, re]) => re.test(l)); return f ? f[0] : null; };
  const RX = { ticket: /\b(GX-[A-Z]{2,6}-\d{8,}|TCK[-\s]?\d{4,})\b/i, wo: /\bWO[\s#:.-]*([A-Z0-9][A-Z0-9-]{3,})\b/i, circ: /(?<![\d+])\b(?!0?8\d{8})(\d{9,10})\b(?!\d)/,
    loc: /\b(?=[A-Za-z0-9]*[a-z])(?=[A-Za-z0-9]*[A-Z])(?=[A-Za-z0-9]*\d)[a-z][A-Za-z0-9]{6,15}\b/, addr: /\b(jl\.?|jln\.?|jalan|gg\.?|gang|kec\.?|kecamatan|kab\.?|kabupaten|desa|br\.?|banjar|perum(ahan)?|blok)\s/i };
  function infer(F, line) {   /* unlabeled line → best matching field */
    let hit = false;
    const lw = line.match(/^(atas nama|a\.?n\.?|nama|pelanggan|customer|alamat|address|status|kendala|keluhan|kesimpulan|catatan|teknisi|biaya|rincian biaya|tanggal|tgl)\s+(.+)$/i);
    if (lw) { const k = (KEYS.find(([, re]) => re.test(lw[1])) || [])[0] || fuzzyKey(lw[1]) || (/atas nama|a\.?n\.?/i.test(lw[1]) ? 'name' : null);
      if (k === 'cost') { splitCost(lw[2]).forEach(x => { const c = costLine(x); if (c && !c.total) F.cost.push(c); }); return true; }
      const v = lw[2].trim(), nameLike = /^[A-Z][\w.'-]*( [A-Z][\w.'-]*){0,5}$/.test(v);
      if (k && typeof F[k] === 'string' && !F[k] && ((k !== 'tech' && k !== 'name') || nameLike)) { F[k] = v; return true; } }
    if (/\b(perlu|butuh|kebutuhan|penggantian|ganti|tambah(an)?)\b.*\b(unit|pcs|buah|router|ont|extender|kabel|access point|ap|switch|adaptor|hg\d+)/i.test(line) && !/rp\.?\s*\d|idr/i.test(line)) { F.dev.push(line.replace(/^(perlu|butuh|kebutuhan( perangkat)?)\s*:?\s*/i, '')); return true; }
    if (!F.ticket) { const m = line.match(RX.ticket); if (m) { F.ticket = m[1]; hit = true; } }
    if (!F.wo) { const m = line.match(RX.wo); if (m) { F.wo = m[1]; hit = true; } }
    if (!F.addr && RX.addr.test(line) && line.length < 200) { F.addr = line.replace(/^(alamat|address)\s*/i, ''); return true; }
    if (!F.loc) { const m = line.match(RX.loc); if (m && line.split(/\s+/).length <= 4) { F.loc = m[0]; hit = true; } }
    if (!F.circ) { const m = line.match(RX.circ); if (m && line.split(/\s+/).length <= 4) { F.circ = m[1]; hit = true; } }
    if (hit && line.split(/\s+/).length <= 6) return true;
    if (/(mengeluh|keluhan|kendala|complain|lambat|lemot|putus|terputus|mati|tidak bisa|gak bisa|ga bisa|los\b|merah|no internet|disconnect)/i.test(line) && !F.issue && !/^teknisi/i.test(line)) { F.issue = line; return true; }
    if (/(sudah normal|kembali normal|normal kembali|sudah stabil|berfungsi (normal|kembali)|sudah bisa|resolved|solved)/i.test(line) && !/^(teknisi|technician)\b/i.test(line)) { F.concl = (F.concl ? F.concl + ' ' : '') + line; return true; }
    if (/^(teknisi|technician|tim teknis|kami)\b|\b(sudah|telah|dilakukan|melakukan|mengganti|menarik|memasang|mengecek|cek|reset|restart|replace|setting|konfigurasi)\b/i.test(line) && !/kesimpulan|sehingga/i.test(line)) { F.steps.push(line.replace(/^(?:[*\-•–·]|\d+[.)])\s*/, '')); return true; }
    if (/(kesimpulan|sehingga|saat ini|sudah normal|kembali normal|berfungsi normal|sudah stabil|resolved|solved)/i.test(line)) { F.concl = (F.concl ? F.concl + ' ' : '') + line; return true; }
    return hit;
  }
  /* professional capitalisation: sentences, names, addresses and common network terms */
  const TERMS = [[/\bwi-?fi\b/gi, 'WiFi'], [/\bont\b/gi, 'ONT'], [/\bolt\b/gi, 'OLT'], [/\blan\b/gi, 'LAN'], [/\bwan\b/gi, 'WAN'], [/\bodp\b/gi, 'ODP'], [/\bfo\b/gi, 'FO'], [/\bssid\b/gi, 'SSID'], [/\bip\b/gi, 'IP'],
    [/\bmbps\b/gi, 'Mbps'], [/\bdbm\b/gi, 'dBm'], [/\bhg(\d+\w*)/gi, (m, a) => 'HG' + a.toUpperCase()], [/\bwo\b/gi, 'WO'], [/\brp\.?(?=\s*\d)/gi, 'Rp'], [/\bstb\b/gi, 'STB'], [/\btv\b/gi, 'TV'], [/\bcctv\b/gi, 'CCTV'], [/\bpln\b/gi, 'PLN']];
  const terms = t => TERMS.reduce((x, [re, r]) => x.replace(re, r), t);
  const sentence = (t, end = true) => { t = terms(String(t || '').replace(/\s+/g, ' ').trim()); if (!t) return t; t = t.replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()); return end && !/[.!?:)]$/.test(t) ? t + '.' : t; };
  const ROMAN = /^(i{1,3}|iv|v|vi{1,3}|ix|x{1,3})$/i, ABBR = { gg: 'Gg.', jl: 'Jl.', jln: 'Jln.', no: 'No.', kec: 'Kec.', kab: 'Kab.', kel: 'Kel.', br: 'Br.', perum: 'Perum', rt: 'RT', rw: 'RW', pt: 'PT', cv: 'CV', blok: 'Blok', lt: 'Lt.' };
  const titleWord = w => { const m = w.match(/^([^A-Za-z]*)([A-Za-z][A-Za-z'-]*)(\.?)(.*)$/); if (!m) return w; const core = m[2], low = core.toLowerCase();
    if (ABBR[low] && (m[3] || ['gg', 'jl', 'jln', 'kec', 'kab', 'kel', 'br', 'rt', 'rw', 'pt', 'cv', 'lt'].includes(low))) return m[1] + ABBR[low] + m[4];
    if (ROMAN.test(core) && core.length <= 4 && core === core.toUpperCase()) return w; if (ROMAN.test(core) && core.length <= 3 && /^(ii|iii|iv|vi|vii|viii|ix)$/i.test(core)) return m[1] + core.toUpperCase() + m[3] + m[4];
    if (/^[A-Z0-9]{2,}$/.test(core) && core.length <= 4) return w;   // keep acronyms as written
    return m[1] + core.charAt(0).toUpperCase() + core.slice(1).toLowerCase() + m[3] + m[4]; };
  const title = t => String(t || '').replace(/\s+/g, ' ').trim().split(' ').map(titleWord).join(' ');
  function polish(F) {
    const person = t => String(t || '').replace(/\s+/g, ' ').trim().split(' ').map(w => /^(pt|cv|tbk)\.?$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    F.name = person(F.name); F.tech = person(F.tech); F.addr = title(F.addr).replace(/\bNo\.?\s*(\d)/g, 'No. $1');
    F.status = F.status ? sentence(F.status, false) : F.status;
    F.issue = sentence(F.issue); F.concl = sentence(F.concl); F.note = String(F.note || '').split('\n').map(x => sentence(x)).filter(Boolean).join('\n');
    F.steps = (F.steps || []).map(x => sentence(x)); F.dev = (F.dev || []).map(x => sentence(x, false).replace(/\.$/, ''));
    F.cost = (F.cost || []).map(c => ({ ...c, item: sentence(c.item, false).replace(/\.$/, '') }));
    return F; }
  const splitCost = v => String(v).split(/[;]\s*|,\s+(?=[A-Za-z])/).map(x => x.trim()).filter(Boolean);
  function parse(txt) {
    const F = { intro: '', loc: '', circ: '', name: '', addr: '', status: '', issue: '', steps: [], dev: [], cost: [], note: '', concl: '', tech: '', ticket: '', wo: '', date: '' };
    let cur = null;
    const add = (k, v) => { if (!v) return; if (k === 'cost') { splitCost(v).forEach(x => { const c = costLine(x); if (c && !c.total) F.cost.push(c); }); } else F[k].push(v); };
    String(txt || '').replace(/\r/g, '').split('\n').forEach(raw => {
      const line = raw.replace(/\u00a0/g, ' ').trim(); if (!line) return;
      if (CHATTY.test(line) && !/:\s*\S/.test(line)) return;   // "Halo kak, berikut laporan…" → replaced by the standard opening
      const bullet = line.match(/^(?:[*\-•–·]|\d+[.)])\s*(.*)$/);
      const kv = line.match(/^(?:[*\-•]\s*)?\**([A-Za-z][A-Za-z0-9 .&/()]{0,45}?)\**\s*[:：]\s*(.*)$/);
      const lab = kv && kv[1].replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(), key = kv && ((KEYS.find(([, re]) => re.test(lab)) || [])[0] || (!(cur && LIST[cur] && bullet) && lab.split(' ').length <= 4 ? fuzzyKey(lab) : null));
      const kvUnknown = kv && !key && kv[2].trim();
      if (key && !(bullet && cur && LIST[cur])) { cur = key; const v = kv[2].trim(); if (LIST[key]) add(key, v); else F[key] = v; return; }
      if (/^(detail (pelanggan|customer)|customer details?|data pelanggan)\s*:?$/i.test(line)) { cur = null; return; }
      const hd = !kv && !bullet && line.match(HEAD);
      if (hd) { const lab2 = hd[1].replace(/\s+/g, ' '), k2 = (KEYS.find(([, re]) => re.test(lab2)) || [])[0] || fuzzyKey(lab2) || (/atas nama/i.test(lab2) ? 'name' : null), v2 = /^wo[-\d]/i.test(line) ? line.split(/\s+/)[0].toUpperCase() : hd[2].trim();
        if (k2 && (v2 || !SHORT[k2])) { cur = k2; if (LIST[k2]) add(k2, v2); else F[k2] = F[k2] && !SHORT[k2] ? F[k2] + ' ' + v2 : v2; return; } }
      if (cur === 'steps' && kvUnknown && !bullet) { F.note += (F.note ? '\n' : '') + line; return; }
      if (cur === 'steps' && !bullet && /(sudah normal|kembali normal|normal kembali|sudah stabil|berfungsi (normal|kembali)|resolved|solved)/i.test(line)) { F.concl = (F.concl ? F.concl + ' ' : '') + line; cur = 'concl'; return; }
      if (cur && LIST[cur]) { add(cur, (bullet ? bullet[1] : line).trim()); return; }
      if (bullet) { const v = bullet[1].trim(); if (v) F.steps.push(v); cur = 'steps'; return; }
      if ((!cur || SHORT[cur]) && infer(F, line)) { if (SHORT[cur]) cur = null; return; }
      if (cur === 'issue' || cur === 'concl') {   // a new step / result line after the issue text starts its own part
        if (cur === 'issue' && /(sudah normal|kembali normal|normal kembali|sudah stabil|berfungsi (normal|kembali)|sudah bisa|resolved|solved)/i.test(line)) { F.concl = (F.concl ? F.concl + ' ' : '') + line; cur = 'concl'; return; }
        if (/^(teknisi|technician|tim teknis|kami)\b|^(cek|mengecek|ganti|mengganti|tarik|menarik|pasang|memasang|reset|restart|setting|konfigurasi|replace)\b/i.test(line)) { F.steps.push(line.replace(/^(teknisi|technician)\s+/i, '')); cur = 'steps'; return; } }
      if (cur && typeof F[cur] === 'string' && !SHORT[cur]) { F[cur] += (F[cur] ? ' ' : '') + line; return; }
      if (kvUnknown) { F.note += (F.note ? '\n' : '') + line; return; }
      if (infer(F, line)) return;
      if (!F.loc && !F.name && !F.issue) return;   // other chatty openings before the data are dropped
      F.note += (F.note ? '\n' : '') + line;
    });
    /* only the Work Order number is shown — GX-CSC / TCK ticket numbers are dropped; any other "ticket" value is treated as the WO */
    if (F.ticket && !F.wo && !/^(GX-|TCK)/i.test(F.ticket)) F.wo = F.ticket; F.ticket = '';
    return polish(F);
  }
  const stKind = s => /selesai|done|complete|solved|normal/i.test(s) ? 'done' : /tindak lanjut|follow|pending|butuh|perlu/i.test(s) ? 'fu' : s ? 'prog' : 'done';
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d, lang) => { const x = new Date(String(d || today()).slice(0, 10) + 'T00:00:00'); return isNaN(x) ? String(d) : x.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- canvas drawing ---------- */
  const IMG = {};
  const loadImg = src => IMG[src] || (IMG[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  function wrap(ctx, text, w) { const out = []; String(text || '').split('\n').forEach(par => { let line = ''; par.split(/\s+/).forEach(word => { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }); out.push(line); }); return out; }
  /* wrap for justified paragraphs: every line knows whether it is the last line of its paragraph */
  const wrapJ = (ctx, text, w) => String(text || '').split('\n').flatMap(par => wrap(ctx, par, w).map((t, i, a) => ({ t, last: i === a.length - 1 })));
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  /* "Opsi 1 / Opsi 2" (atau Option / Pilihan) di catatan, kesimpulan, penanganan atau perangkat → tampil sebagai kartu pilihan yang jelas */
  const OPT = /^\s*(?:opsi|option|pilihan)\s*(\d+|[a-cA-C])\b\s*[:.)\-–]?\s*/i, OPTSPLIT = /(?=\b(?:opsi|option|pilihan)\s*(?:\d+|[a-cA-C])\b\s*[:.)\-–])/i;
  function splitOpts(F) { const opts = [], G = { ...F };
    const take = txt => String(txt || '').split('\n').flatMap(l => l.split(OPTSPLIT)).map(x => x.trim()).filter(Boolean).filter(x => { const m = x.match(OPT); if (m) { const t = x.replace(OPT, '').trim(); if (t) opts.push({ n: m[1].toUpperCase(), t }); return false; } return true; });
    G.note = take(F.note).join('\n'); G.concl = take(F.concl).join(' '); G.steps = (F.steps || []).flatMap(x => take(x)); G.dev = (F.dev || []).flatMap(x => take(x)); G.opts = opts; return G; }
  /* 🌐 English: isi laporan (kendala, penanganan, catatan, dll.) ikut diterjemahkan saat bahasa = English — nama, alamat & ID tidak dikirim */
  const TR = new Map();
  async function tr1(t) { t = String(t || '').trim(); if (!t || !/[a-z]{3}/i.test(t)) return t; if (TR.has(t)) return TR.get(t);
    try { const ac = new AbortController(), to = setTimeout(() => ac.abort(), 5000); const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=' + encodeURIComponent(t), { signal: ac.signal }); clearTimeout(to);
      const j = await r.json(); const out = (j && j[0] || []).map(x => x[0]).join('').trim() || t; TR.set(t, out); return out; } catch (e) { return t; } }
  async function toEN(F) { const G = { ...F }, A = a => Promise.all((a || []).map(tr1));
    [G.issue, G.note, G.concl, G.steps, G.dev] = await Promise.all([tr1(F.issue), Promise.all(String(F.note || '').split('\n').map(tr1)).then(x => x.join('\n')), tr1(F.concl), A(F.steps), A(F.dev)]);
    G.cost = await Promise.all((F.cost || []).map(async c => ({ ...c, item: await tr1(c.item) })));
    const KN = ['selesai', 'dalam proses', 'perlu kunjungan ulang', 'tidak selesai', 'perlu tindak lanjut']; if (F.status && !KN.includes(F.status.trim().toLowerCase())) G.status = await tr1(F.status);
    return G; }
  async function draw(cv, F, o) {
    F = splitOpts(F);
    const S = STYLES[o.style] || STYLES.clean, T = L[o.lang] || L.id, W = 1080, P = 64, CW = W - P * 2, SC = 2;
    const logo = await loadImg(S.logo);
    const ctx = cv.getContext('2d');
    const plan = dry => {   // returns total height; draws when !dry
      let y = 0; const f = (w, s) => ctx.font = `${w} ${s}px ${FONT}`;
      const txt = (t, x, yy, col) => { if (!dry) { ctx.fillStyle = col; ctx.fillText(t, x, yy); } };
      const jtxt = (l, x, yy, col, w) => { if (dry) return; ctx.fillStyle = col; const ws = l.t.split(' ').filter(Boolean);   // rata kanan-kiri (justify); the last line of a paragraph stays left
        if (l.last || ws.length < 2) return ctx.fillText(l.t, x, yy);
        const tw = ws.reduce((a, s) => a + ctx.measureText(s).width, 0), gap = (w - tw) / (ws.length - 1);
        if (gap > ctx.measureText(' ').width * 4) return ctx.fillText(l.t, x, yy);   // too few words to stretch nicely
        let xx = x; ws.forEach((s, i) => { if (i === ws.length - 1) { ctx.textAlign = 'right'; ctx.fillText(s, x + w, yy); ctx.textAlign = 'left'; } else { ctx.fillText(s, xx, yy); xx += ctx.measureText(s).width + gap; } }); };
      /* header */
      const HH = 220;
      if (!dry) { ctx.fillStyle = S.bg; ctx.fillRect(0, 0, W, 99999); ctx.fillStyle = S.head; ctx.fillRect(0, 0, W, HH); if (S.bar) { ctx.fillStyle = S.accent; ctx.fillRect(0, HH - 6, W, 6); } }
      if (logo && !dry) { const lh = 44, lw = logo.width * lh / logo.height; ctx.drawImage(logo, P, 52, lw, lh); }
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right'; f('600', 21); txt(fmtDate(F.date, o.lang), W - P, 86, S.headInk); ctx.textAlign = 'left';
      f('800', 46); txt(T.title, P, 175, S.headInk);
      y = HH + 44;
      /* intro + status */
      const k = stKind(F.status), KNOWN = [...Object.values(L.id.st), ...Object.values(L.en.st)].map(x => x.toLowerCase()), stTxt = !F.status || KNOWN.includes(F.status.trim().toLowerCase()) ? T.st[k] : F.status, stCol = { done: ['#E8F7EE', '#1E8E3E'], prog: ['#FFF4E0', '#B25E00'], fu: ['#FDECEC', '#C62828'] }[k];
      /* no greeting / opening sentence — only the status badge */
      f('700', 22); const sw = ctx.measureText(stTxt).width + 56;
      if (!dry) { f('700', 17); ctx.fillStyle = S.mut; ctx.fillText('STATUS', P, y); f('700', 22); const sx = P + ctx.measureText('STATUS').width + 14 + 4; rr(ctx, sx, y - 30, sw, 44, 22); ctx.fillStyle = stCol[0]; ctx.fill(); ctx.fillStyle = stCol[1]; ctx.beginPath(); ctx.arc(sx + 24, y - 8, 7, 0, 7); ctx.fill(); ctx.fillText(stTxt, sx + 40, y); }
      y += 34;
      /* customer card */
      const M = o.mask === false ? F : masked(F); const rows = [[T.loc, M.loc, T.circ, M.circ], [T.name, M.name], [T.addr, M.addr]]; if (F.wo) rows.push([T.wo, F.wo]);   // technician name is not shown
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
      if (F.issue) { head(T.issue); f('500', 24); wrapJ(ctx, F.issue, CW).forEach(l => { jtxt(l, P, y + 8, S.ink, CW); y += 36; }); y += 34; }
      if ((F.steps || []).length) { head(T.steps); y += 10; const n = F.steps.length;
        F.steps.forEach((s, i) => { f('500', 23); const ls = wrapJ(ctx, s, CW - 70); const h = ls.length * 34;
          if (!dry) { if (i < n - 1) { ctx.fillStyle = S.line; ctx.fillRect(P + 17, y + 14, 3, h + 6); } ctx.fillStyle = i === n - 1 ? '#1E8E3E' : (S.accent === '#111111' ? '#F5C518' : S.accent); ctx.beginPath(); ctx.arc(P + 18, y + 2, 17, 0, 7); ctx.fill(); f('800', 17); ctx.fillStyle = i === n - 1 ? '#fff' : '#111'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), P + 18, y + 8); ctx.textAlign = 'left'; f('500', 23); }
          ls.forEach((l, j) => jtxt(l, P + 54, y + 10 + j * 34, S.ink, CW - 70)); y += h + 20; });
        y += 22; }
      if ((F.dev || []).length) { head(T.dev); y += 6; let x = P; f('700', 22);
        F.dev.forEach(d => { const w = Math.min(CW, ctx.measureText(d).width + 72); if (x + w > P + CW) { x = P; y += 64; }
          if (!dry) { rr(ctx, x, y - 6, w, 52, 14); ctx.fillStyle = S.card; ctx.fill(); ctx.strokeStyle = S.line; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = S.mut; ctx.lineWidth = 2.4; ctx.strokeRect(x + 18, y + 9, 22, 16); ctx.beginPath(); ctx.moveTo(x + 22, y + 30); ctx.lineTo(x + 36, y + 30); ctx.stroke(); ctx.fillStyle = S.ink; ctx.fillText(d, x + 52, y + 28); }
          x += w + 12; });
        y += 98; }
      if ((F.opts || []).length) { head(T.opts); y += 8;
        F.opts.forEach(op => { f('800', 17); const lab = T.opt + ' ' + op.n, bw = ctx.measureText(lab).width + 30, tx = P + 20 + bw + 18, tw = CW - (tx - P) - 24;
          f('500', 23); const ls = wrapJ(ctx, sentence(op.t), tw), h = Math.max(70, ls.length * 34 + 34);
          if (!dry) { rr(ctx, P, y - 8, CW, h, 18); ctx.fillStyle = S.card; ctx.fill(); ctx.strokeStyle = S.accent === '#111111' ? '#F5C518' : S.accent; ctx.lineWidth = 2.5; ctx.stroke();
            f('800', 17); rr(ctx, P + 20, y + 10, bw, 34, 17); ctx.fillStyle = S.accent === '#111111' ? '#F5C518' : S.accent; ctx.fill(); ctx.fillStyle = '#111'; ctx.fillText(lab, P + 35, y + 33); }
          f('500', 23); ls.forEach((l, j) => jtxt(l, tx, y + 34 + j * 34, S.ink, tw)); y += h + 14; });
        y += 30; }
      const costs = (F.cost || []).filter(c => c && c.item);
      if (costs.length) { head(T.cost); y += 8; const cx = [P + 24, P + CW * .52, P + CW * .76, P + CW - 24], rowH = 50, tot = costs.reduce((a, c) => a + c.qty * c.price, 0);
        const lines = costs.map(c => { f('600', 22); return wrap(ctx, c.item, CW * .40); }), hh = 54 + lines.reduce((a, l) => a + Math.max(rowH, l.length * 30 + 20), 0) + 66;
        if (!dry) { rr(ctx, P, y - 6, CW, hh, 20); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = S.line; ctx.lineWidth = 2; ctx.stroke(); rr(ctx, P, y - 6, CW, 50, 20); ctx.save(); ctx.clip(); ctx.fillStyle = S.card; ctx.fillRect(P, y - 6, CW, 50); ctx.restore(); }
        f('800', 15); txt(T.item.toUpperCase(), cx[0], y + 25, S.mut); ctx.textAlign = 'right'; txt(T.qty.toUpperCase(), cx[1], y + 25, S.mut); txt(T.price.toUpperCase(), cx[2], y + 25, S.mut); txt(T.sub.toUpperCase(), cx[3], y + 25, S.mut); ctx.textAlign = 'left';
        let ry = y + 54;
        costs.forEach((c, i) => { const ls = lines[i], h = Math.max(rowH, ls.length * 30 + 20); f('600', 22); ls.forEach((l, j) => txt(l, cx[0], ry + 32 + j * 30, S.ink));
          f('500', 22); ctx.textAlign = 'right'; txt(String(c.qty), cx[1], ry + 32, S.ink); txt(c.price ? rupiah(c.price) : '—', cx[2], ry + 32, S.ink); f('700', 22); txt(c.price ? rupiah(c.qty * c.price) : '—', cx[3], ry + 32, S.ink); ctx.textAlign = 'left';
          if (!dry) { ctx.fillStyle = S.line; ctx.fillRect(P + 20, ry + h - 2, CW - 40, 1.5); } ry += h; });
        f('800', 24); txt(T.total, cx[0], ry + 44, S.ink); ctx.textAlign = 'right'; f('800', 28); txt(rupiah(tot), cx[3], ry + 46, S.accent === '#F5B400' ? '#B07D00' : S.accent === '#111111' ? '#111' : S.ink); ctx.textAlign = 'left';
        y += hh + 44; }
      if (F.note) { head(T.note); f('500', 24); wrapJ(ctx, F.note, CW).forEach(l => { jtxt(l, P, y + 8, S.ink, CW); y += 36; }); y += 34; }
      if (F.concl) { head(T.concl); f('500', 24); wrapJ(ctx, F.concl, CW).forEach(l => { jtxt(l, P, y + 8, S.ink, CW); y += 36; }); y += 34; }
      if (false) { f('600', 24); const cl = wrapJ(ctx, F.concl, CW - 120), ch = cl.length * 36 + 82;
        if (!dry) { rr(ctx, P, y - 8, CW, ch, 24); ctx.fillStyle = '#E9F7EF'; ctx.fill(); ctx.fillStyle = '#1E8E3E'; ctx.beginPath(); ctx.arc(P + 50, y + 34, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P + 40, y + 35); ctx.lineTo(P + 48, y + 43); ctx.lineTo(P + 61, y + 27); ctx.stroke(); }
        f('800', 17); txt(T.concl.toUpperCase(), P + 96, y + 24, '#1E8E3E'); f('600', 24); cl.forEach((l, i) => jtxt(l, P + 96, y + 60 + i * 36, '#14532D', CW - 120)); y += ch + 40; }
      /* footer */
      if (!dry) { ctx.fillStyle = S.line; ctx.fillRect(P, y, CW, 2); }
      y += 46; f('700', 21); txt(o.by ? `${T.by} ${o.by}` : T.team, P, y, S.ink);
      if (o.by) { y += 30; f('500', 19); txt(T.team, P, y, S.mut); }
      return y + 46;
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0); cv.width = W; cv.height = 10; const H = plan(true);
    cv.width = W * SC; cv.height = Math.ceil(H * SC); ctx.setTransform(SC, 0, 0, SC, 0, 0); plan(false);
    return { w: W, h: H };
  }

  /* ---------- modal ---------- */
  const TEMPLATE = `Berikut hasil pengecekan teknisi kami:

LOCATION ID: 
CIRCUIT ID: 
ACCOUNT NAME: 
ADDRESS: 
Tanggal Kunjungan: 
No. Work Order: 
Status: Selesai
Kendala: 
Penanganan & Hasil:
* 
* 
Kebutuhan Perangkat:
- 
Rincian Biaya (hapus bila tidak ada):
- 
Catatan: 
Kesimpulan: `;
  const toTemplate = F => [`LOCATION ID: ${F.loc || ''}`, `CIRCUIT ID: ${F.circ || ''}`, `ACCOUNT NAME: ${F.name || ''}`, `ADDRESS: ${F.addr || ''}`, `Tanggal Kunjungan: ${F.date || ''}`, `No. Work Order: ${F.wo || ''}`, `Status: ${F.status || 'Selesai'}`, `Kendala: ${F.issue || ''}`,
    'Penanganan & Hasil:', ...((F.steps || []).length ? F.steps.map(x => '* ' + x) : ['* ']), 'Kebutuhan Perangkat:', ...((F.dev || []).length ? F.dev.map(x => '- ' + x) : ['- ']),
    ...((F.cost || []).length ? ['Rincian Biaya:', ...F.cost.map(c => `- ${c.item} | ${c.qty} | ${c.price}`)] : ['Rincian Biaya (hapus bila tidak ada):', '- ']), `Catatan: ${String(F.note || '').replace(/\n+/g, '; ')}`, `Kesimpulan: ${F.concl || ''}`].join('\n');
  const TIPS = `<b>Tips — any of these formats works:</b><ul>
    <li>Labels: <code>LOCATION ID</code>, <code>CIRCUIT ID</code>, <code>ACCOUNT NAME</code> / <code>Nama</code>, <code>ADDRESS</code> / <code>Alamat</code>, <code>Kendala</code> / <code>Keluhan</code>, <code>Penanganan</code> / <code>Tindakan</code>, <code>Kebutuhan Perangkat</code>, <code>Rincian Biaya</code>, <code>Catatan</code>, <code>Kesimpulan</code></li>
    <li>Steps: one per line, start with <code>*</code>, <code>-</code> or <code>1.</code> (bullets without a label become steps)</li>
    <li>Costs (one per line): <code>HG5013 | 1 | 450000</code> · <code>Biaya kunjungan: Rp 150.000</code> · <code>Kabel LAN 20 meter @ Rp 5.000</code> · <code>Router x2 Rp 350rb</code> · <code>Diskon: Rp 50.000</code> — total is calculated automatically</li>
    <li>Extra lines like <code>Speedtest: 98 Mbps</code> go to <b>Catatan</b>.</li></ul>`;
  const SAMPLE_HINT = 'Paste the technician report here, e.g.\n\nBerikut hasil pengecekan teknisi kami:\nLOCATION ID: …\nCIRCUIT ID: …\nACCOUNT NAME: …\nADDRESS: …\nStatus: Selesai\nKendala: …\nPenanganan & Hasil:\n* …\nKebutuhan Perangkat:\n- …\nKesimpulan: …';
  function open(opt = {}) {
    const st = { style: 'clean', lang: 'id', mask: true, by: opt.by || '', F: parse(''), busy: 0 };
    const el = document.createElement('div'); el.className = 'md vrm'; el.style.zIndex = 80;
    const STOPT = [['Selesai', 'Selesai (Completed)', 'The visit is finished and the issue was handled successfully — including when extra equipment is recommended to optimise the service.'],
      ['Dalam Proses', 'Dalam Proses (In progress)', 'Work has started but is not finished yet (e.g. waiting for a part or another team).'],
      ['Perlu Kunjungan Ulang', 'Perlu Kunjungan Ulang (Revisit needed)', 'The technician has to come back to finish the job.'],
      ['Tidak Selesai', 'Tidak Selesai (Not completed)', 'The issue could not be handled during this visit.']];
    const card = (n, t, d, body) => `<section class="vr-card"><h4>${n}. ${t}</h4>${d ? `<p class="vr-d">${d}</p>` : ''}${body}</section>`;
    el.innerHTML = `<div class="mdb vr-box"><div class="vr-top"><div><h3>Customer Visit Report</h3><p class="vr-sub">Turn the technician's draft into a clean report image you can send to customers on WhatsApp.</p></div><span class="sp"></span><button class="btn" type="button" data-new>＋ New</button><button class="btn" type="button" data-x>Close</button></div>
      <div class="vr-tabs"><span class="vr-seg vr-tab"><button type="button" data-tab="make" aria-pressed="true">Create report</button><button type="button" data-hist>History</button></span><button class="btn sm" type="button" data-howto>📖 Cara pakai</button><span class="vr-note" data-hnote>Click 💾 Save to History to save it (1 per CID · deleted after 7 days)</span></div>
      <div class="vr-howto" hidden><b>Cara pakai</b><ol><li>Tempel draft dari teknisi (format apa saja) atau isi template, lalu klik <b>Tidy &amp; fill</b>.</li><li>Cek &amp; rapikan isian di bagian 2 — salam, tiket GX-CSC/TCK, nomor HP, email dan nama teknisi dibuang otomatis.</li><li>Pilih bahasa &amp; gaya. Biarkan <b>Hide customer details with *</b> menyala.</li><li>Cek gambar, lalu <b>Download PNG</b> atau <b>Copy image</b> dan kirim ke customer via WhatsApp.</li></ol></div>
      <div class="vr-hist" hidden></div>
      <div class="vr-grid"><div class="vr-form">
        ${card(1, 'Paste or fill in the draft', 'Any format works. Pasting tidies it up automatically, and removes greetings, GX-CSC/TCK tickets, phone numbers, emails and technician names.', `<textarea class="vr-paste" data-plain rows="12" placeholder="${esc(SAMPLE_HINT)}">${esc(TEMPLATE)}</textarea>
          <div class="vr-row"><button class="btn vr-y" type="button" data-parse>✨ Tidy &amp; fill</button><button class="btn" type="button" data-clear>⌫ Clear</button><button class="btn" type="button" data-tpl>📋 Copy blank template</button></div>
          <div class="vr-st"></div><details class="vr-tips"><summary>Tips &amp; examples</summary>${TIPS}</details>`)}
        ${card(2, 'Check &amp; edit', '', `<div class="vr-fields">
          ${[['loc', 'Location ID'], ['circ', 'Circuit ID'], ['name', 'Account name'], ['addr', 'Address'], ['date', 'Visit date', 'date'], ['wo', 'Work order no. (optional)']].map(([k, n, t]) => `<div class="vf${k === 'name' || k === 'addr' ? ' full' : ''}"><span>${n}</span><input data-k="${k}" type="${t || 'text'}"></div>`).join('')}
          <div class="vf full"><span>Status</span><select data-k="status">${STOPT.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select><small class="vr-sd"></small></div>
          <div class="vf full"><span>Issue (Kendala)</span><textarea data-plain data-k="issue" rows="2"></textarea></div>
          <div class="vf full"><span>Action &amp; result (one step per line)</span><textarea data-plain data-k="steps" rows="5"></textarea></div>
          <div class="vf full"><span>Equipment needed (one per line)</span><textarea data-plain data-k="dev" rows="2"></textarea></div>
          <div class="vf full"><span>Costs — one per line: Item | Qty | Unit price</span><textarea data-plain data-k="cost" rows="3" placeholder="Jasa pasang | 1 | 150000"></textarea></div>
          <div class="vf full"><span>Notes</span><textarea data-plain data-k="note" rows="2"></textarea></div>
          <div class="vf full"><span>Conclusion</span><textarea data-plain data-k="concl" rows="3"></textarea></div>
          <div class="vf full"><span>Prepared by (shown in the footer)</span><input data-k="by"></div>
        </div>`)}</div>
        <div class="vr-prev">
          ${card(3, 'Choose the language &amp; style', '', `<div class="vr-opts"><span class="vr-seg" data-g="lang"><button type="button" data-v="id">Bahasa Indonesia</button><button type="button" data-v="en">English</button></span><span class="vr-seg" data-g="style">${Object.entries(STYLES).map(([k, x]) => `<button type="button" data-v="${k}">${x.name}</button>`).join('')}</span></div>
            <label class="vr-mask"><input type="checkbox" data-mask checked> Hide customer details with *</label><div class="vr-warn" hidden></div>`)}
          ${card(4, 'Check the image &amp; send it', '', `<div class="vr-canvas"><div class="vr-empty"><b>📄 Still empty</b><span>Fill in or paste a draft, and the image will show up here.</span></div><canvas></canvas></div>
            <div class="vr-row"><button class="btn vr-y" type="button" data-save>💾 Save to History</button><button class="btn vr-y" type="button" data-dl>⬇ Download PNG</button><button class="btn" type="button" data-cp>⧉ Copy image</button><span class="sp"></span><span class="vr-st2"></span></div>
            <p class="vr-d" style="margin-top:8px">Click 💾 Save to History so it shows up in History under the maker's name (Prepared by).</p>`)}
        </div></div></div>`;
    document.body.appendChild(el);
    const $ = s => el.querySelector(s), cv = $('canvas');
    const stDesc = () => { const sel = el.querySelector('select[data-k="status"]'), o = STOPT.find(x => x[0] === (sel && sel.value)); const d = el.querySelector('.vr-sd'); if (d) d.textContent = o ? o[2] : ''; };
    const fill = () => { el.querySelectorAll('[data-k]').forEach(i => { const k = i.dataset.k; let v = k === 'by' ? st.by : k === 'cost' ? costText(st.F.cost) : Array.isArray(st.F[k]) ? st.F[k].join('\n') : (st.F[k] || '');
      if (i.tagName === 'SELECT') { const m = STOPT.find(o => o[0].toLowerCase() === String(v).trim().toLowerCase()) || (/proses|progress/i.test(v) ? STOPT[1] : /ulang|revisit|tindak lanjut|follow/i.test(v) ? STOPT[2] : /tidak|not|gagal/i.test(v) ? STOPT[3] : STOPT[0]); v = m[0]; }
      i.value = v; }); stDesc(); };
    const paintSeg = () => el.querySelectorAll('.vr-seg').forEach(g => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', st[g.dataset.g] === b.dataset.v)));
    /* before anything is filled, the preview shows the empty template so the team sees what the report will look like */
    const PH = lang => lang === 'en' ? { loc: '[Location ID]', circ: '[Circuit ID]', name: '[Account name]', addr: '[Address]', wo: '[Work order no.]', status: 'Selesai', issue: '[The customer’s issue]', steps: ['[Action / check 1]', '[Action / check 2]', '[Result]'], dev: ['[Equipment needed]'], cost: [{ item: '[Cost item]', qty: 1, price: 0 }], note: '[Notes — optional]', concl: '[Conclusion]' }
      : { loc: '[Location ID]', circ: '[Circuit ID]', name: '[Nama pelanggan]', addr: '[Alamat]', wo: '[No. Work Order]', status: 'Selesai', issue: '[Kendala pelanggan]', steps: ['[Penanganan / pengecekan 1]', '[Penanganan / pengecekan 2]', '[Hasil]'], dev: ['[Kebutuhan perangkat]'], cost: [{ item: '[Item biaya]', qty: 1, price: 0 }], note: '[Catatan — opsional]', concl: '[Kesimpulan]' };
    /* privacy: only the CID (Circuit ID) may be fully visible — Location ID, name and address must carry * */
    const exposed = () => st.mask ? [] : [['loc', 'Location ID'], ['name', 'Account name'], ['addr', 'Address']].filter(([k]) => String(st.F[k] || '').trim() && !String(st.F[k]).includes('*')).map(x => x[1]);
    const warn = () => { const w = $('.vr-warn'), x = exposed(); w.hidden = !x.length; if (x.length) w.innerHTML = `⚠ <b>Customer details are not hidden with *</b> — only the CID may be fully visible. Shown in full: ${x.join(', ')}. <button type="button" class="btn sm" data-fixmask>Hide with *</button>`; return x; };
    let t; const render = () => { warn(); clearTimeout(t); t = setTimeout(async () => { const has = st.F.name || st.F.loc || st.F.issue || (st.F.steps || []).length; st.empty = !has;
      $('.vr-empty').style.display = has ? 'none' : ''; cv.style.display = has ? '' : 'none'; cv.style.opacity = '';
      const FD = has ? (st.lang === 'en' ? await toEN(st.F) : st.F) : { ...PH(st.lang), date: st.F.date }; await draw(cv, FD, has ? st : { ...st, mask: false }); }, st.lang === 'en' ? 250 : 60); };
    el.addEventListener('change', e => { if (e.target.matches('[data-mask]')) { st.mask = e.target.checked; render(); } if (e.target.matches('select[data-k="status"]')) { st.F.status = e.target.value; stDesc(); render(); } });
    el.addEventListener('input', e => { const i = e.target.closest('[data-k]'); if (!i) return; const k = i.dataset.k; if (k === 'by') st.by = i.value; else if (k === 'cost') st.F.cost = i.value.split('\n').map(costLine).filter(c => c && !c.total); else st.F[k] = LIST[k] ? i.value.split('\n').map(s => s.replace(/^\s*[*\-•]\s*/, '').trim()).filter(Boolean) : i.value; render(); });
    el.addEventListener('click', async e => {
      if (e.target === el || e.target.closest('[data-x]')) return el.remove();
      const tabP = h => el.querySelectorAll('.vr-tab button').forEach(b => b.setAttribute('aria-pressed', String(h ? b.hasAttribute('data-hist') : b.dataset.tab === 'make')));
      if (e.target.closest('[data-howto]')) { const H = $('.vr-howto'); H.hidden = !H.hidden; return; }
      if (e.target.closest('[data-tab="make"]')) { $('.vr-hist').hidden = true; $('.vr-grid').hidden = false; tabP(false); return; }
      if (e.target.closest('[data-hist]')) { tabP(true); $('.vr-grid').hidden = true; return hDraw(); }
      if (e.target.closest('[data-hclose]')) { tabP(false); $('.vr-grid').hidden = false; }
      if (e.target.closest('[data-new]')) { st.F = parse(''); st.F.date = today(); lastSaved = ''; $('.vr-paste').value = TEMPLATE; fill(); $('.vr-st').textContent = ''; $('[data-hnote]').textContent = 'New report — click 💾 Save to History when finished'; return render(); }
      const sg = e.target.closest('.vr-seg[data-g] button'); if (sg) { st[sg.closest('.vr-seg').dataset.g] = sg.dataset.v; paintSeg(); return render(); }
      if (e.target.closest('[data-parse]')) return doParse(true, true);
      if (e.target.closest('[data-fixmask]')) { st.mask = true; $('[data-mask]').checked = true; return render(); }
      if (e.target.closest('[data-dl],[data-cp]') && !st.empty && warn().length && !confirm('⚠ Customer details are not hidden with * (only the CID may be fully visible).\n\nShown in full: ' + exposed().join(', ') + '\n\nContinue anyway?')) return;
      if (e.target.closest('[data-clear]')) { $('.vr-paste').value = ''; $('.vr-paste').focus(); return; }
      if (e.target.closest('[data-tpl]')) { try { await navigator.clipboard.writeText(TEMPLATE); $('.vr-st').textContent = '✓ Template copied — share it with the team / technician'; } catch (er) { $('.vr-paste').value = TEMPLATE; $('.vr-st').textContent = 'Template put in the box above'; } return; }
      const blob = () => new Promise(r => cv.toBlob(r, 'image/png'));
      if (e.target.closest('[data-save]')) { if (st.empty) { $('.vr-st2').textContent = 'Fill the draft first'; return; } if (!String(st.by || '').trim()) { $('.vr-st2').textContent = 'Isi "Prepared by" (nama pembuat) dulu, lalu Save'; const i = el.querySelector('[data-k="by"]'); if (i) i.focus(); return; } lastSaved = ''; await hSave(true); $('.vr-st2').textContent = $('[data-hnote]').textContent; return; }
      if (e.target.closest('[data-dl]')) { if (st.empty) { $('.vr-st2').textContent = 'Fill the draft first — this is only the template preview'; return; } const b = await blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `Visit-Report-${(st.mask ? maskId(st.F.loc).replace(/\*+/g, 'x') : st.F.loc || st.F.name || 'customer').replace(/[^\w-]+/g, '_')}-${(st.F.date || today()).slice(0, 10)}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('.vr-st2').textContent = 'Downloaded ✓'; return; }
      if (e.target.closest('[data-cp]')) { if (st.empty) { $('.vr-st2').textContent = 'Fill the draft first — this is only the template preview'; return; } try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]); $('.vr-st2').textContent = 'Copied — paste it in WhatsApp ✓'; } catch (er) { $('.vr-st2').textContent = 'This browser cannot copy images — use Download'; } }
    });
    /* 🕘 History — server-side (shared with the team), 1 entry per CID, auto-deleted after 7 days; opening one lets you edit it */
    const PREV = /\.html$/i.test(location.pathname), HK = 'gx-preview-visit-hist';
    const hApi = async (body) => { if (PREV) { let L = []; try { L = JSON.parse(localStorage.getItem(HK) || '[]'); } catch (er) {} L = L.filter(x => Date.parse(x.updated_at) > Date.now() - 7 * 864e5);
        if (body) { const cid = String(body.cid || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase(); if (body.op === 'del') L = L.filter(x => x.cid !== cid); else { const o = L.find(x => x.cid === cid), now = new Date().toISOString(); L = [{ ...body, cid, cidRaw: body.cid, by: o ? o.by : st.by, at: o ? o.at : now, updated_at: now }, ...L.filter(x => x.cid !== cid)]; } try { localStorage.setItem(HK, JSON.stringify(L)); } catch (er) {} }
        return { ok: true, items: L }; }
      try { const r = await fetch('/api/todo?visit=1', body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store', credentials: 'same-origin' }); const j = await r.json().catch(() => ({})); return r.ok ? j : { error: j.detail || j.error || r.status }; } catch (er) { return { error: 'offline' }; } };
    let hsT = null, lastSaved = '';
    const hSave = async (now) => { clearTimeout(hsT); const go = async () => { if (st.empty || !String(st.F.circ || '').replace(/[^0-9A-Za-z]/g, '')) { $('[data-hnote]').textContent = 'Fill the Circuit ID (CID) to save this report to History'; return; }
        const body = { op: 'save', cid: st.F.circ, F: st.F, style: st.style, lang: st.lang, mask: st.mask, prep: st.by, by: st.by }, sig = JSON.stringify(body); if (sig === lastSaved) return;
        const j = await hApi(body); if (j && j.ok) { lastSaved = sig; $('[data-hnote]').textContent = '✓ Saved to History (CID ' + st.F.circ + ') · ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' · kept 7 days'; }
        else $('[data-hnote]').textContent = '⚠ Not saved to History — ' + (j && j.error === 401 || /login/i.test(String(j && j.error)) ? 'log in first' : String(j && j.error || 'try again')); };
      if (now) return go(); hsT = setTimeout(go, 2500); };
    const ago = d => { const m = Math.round((Date.now() - Date.parse(d)) / 6e4); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
    const hDraw = async () => { const H = $('.vr-hist'); H.hidden = false; H.innerHTML = '<div class="vr-hh"><b>🕘 History · last 7 days</b><input type="search" data-hq placeholder="Search CID / agent / name…"><span class="sp"></span><button class="btn sm" type="button" data-hclose>Close</button></div><div class="vr-hl">Loading…</div>';
      const j = await hApi(); const L = ((j && j.items) || []).slice().sort((a, b) => String((b.F && b.F.date) || '').localeCompare(String((a.F && a.F.date) || '')) || String(b.updated_at || '').localeCompare(String(a.updated_at || '')));   // tanggal terbaru paling atas
      const paint = () => { const q = String((H.querySelector('[data-hq]') || {}).value || '').toLowerCase(), M = L.filter(x => !q || (x.cidRaw + ' ' + x.cid + ' ' + (x.F && x.F.name) + ' ' + (x.F && x.F.loc) + ' ' + (x.by || '') + ' ' + (x.prep || '') + ' ' + (x.upd_by || '')).toLowerCase().includes(q));
        H.querySelector('.vr-hl').innerHTML = j && j.error ? `<div class="vr-empty" style="padding:16px">⚠ ${esc(String(j.error === 401 ? 'Log in first to see the History.' : j.error))}</div>` : M.length ? M.map(x => `<div class="vr-hi" data-hopen="${esc(x.cid)}"><div><b>CID ${esc(x.cidRaw || x.cid)}</b> · ${esc((x.F ? masked(x.F).name : '') || '—')}<small>${esc(String((x.F && x.F.issue) || '').slice(0, 90))}</small></div><div class="vr-hm">${esc((x.F && x.F.date) || '')}<small>${esc(String(x.upd_by || x.by || '').split(' ')[0])} · ${esc(ago(x.updated_at))}</small></div><button class="btn sm" type="button" data-hdel="${esc(x.cid)}" title="Delete">🗑</button></div>`).join('') : '<div class="vr-empty" style="padding:16px">No reports in the last 7 days.</div>'; };
      paint(); H.oninput = e => { if (e.target.matches('[data-hq]')) paint(); };
      H.onclick = async e => { if (e.target.closest('[data-hclose]')) { H.hidden = true; return; }
        const d = e.target.closest('[data-hdel]'); if (d) { e.stopPropagation(); if (!confirm('Delete this report from History?')) return; await hApi({ op: 'del', cid: d.dataset.hdel }); const i = L.findIndex(x => x.cid === d.dataset.hdel); if (i >= 0) L.splice(i, 1); return paint(); }
        const o = e.target.closest('[data-hopen]'); if (!o) return; const x = L.find(y => y.cid === o.dataset.hopen); if (!x) return;
        st.F = { ...parse(''), ...x.F }; st.style = x.style || st.style; st.lang = x.lang || st.lang; st.mask = x.mask !== false; if (x.prep) st.by = x.prep; $('[data-mask]').checked = st.mask;
        $('.vr-paste').value = toTemplate(st.F); fill(); paintSeg(); H.hidden = true; lastSaved = ''; $('[data-hnote]').textContent = '✎ Editing CID ' + (x.cidRaw || x.cid) + ' — click 💾 Save to History after editing'; render(); }; };
    const NEED = [['loc', 'Location ID'], ['circ', 'Circuit ID'], ['name', 'Account name'], ['addr', 'Address'], ['issue', 'Kendala'], ['steps', 'Penanganan'], ['concl', 'Kesimpulan']];
    function doParse(loud, tidy) { const F = parse($('.vr-paste').value); if (!F.date) F.date = st.F.date || today(); else if (!/^\d{4}-\d{2}-\d{2}$/.test(F.date)) { const d = new Date(F.date); F.date = isNaN(d) ? today() : d.toISOString().slice(0, 10); } st.F = F; fill(); if (tidy && (F.loc || F.name || F.issue || F.steps.length)) { const ta = $('.vr-paste'), nt = toTemplate(F); if (ta.value.trim() !== nt.trim()) { ta.value = nt; ta.dataset.tidy = '1'; } }
      const miss = NEED.filter(([k]) => Array.isArray(F[k]) ? !F[k].length : !F[k]).map(x => x[1]), got = NEED.length - miss.length + (F.dev.length ? 1 : 0) + (F.cost.length ? 1 : 0);
      $('.vr-st').innerHTML = !got ? (loud ? '<span class="bad">Nothing recognised yet — fill the draft above or the fields below.</span>' : '') : `<span class="ok">✓ ${got} parts filled${F.cost.length ? ` · ${F.cost.length} cost item${F.cost.length > 1 ? 's' : ''} (${rupiah(F.cost.reduce((a, c) => a + c.qty * c.price, 0))})` : ''}</span>${miss.length ? ` <span class="warn">· still empty: ${miss.join(', ')}</span>` : ''}`; render(); }
    let pt; $('.vr-paste').addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(() => doParse(false), 350); });
    $('.vr-paste').addEventListener('paste', () => setTimeout(() => { clearTimeout(pt); doParse(true, true); const s2 = $('.vr-st'); if (s2 && $('.vr-paste').dataset.tidy) s2.insertAdjacentHTML('beforeend', ' <span class="ok">· draft tidied into the template</span>'); }, 30));
    st.F.date = today(); fill(); paintSeg(); render(); const ta = $('.vr-paste'); ta.focus(); const p0 = ta.value.indexOf('LOCATION ID: ') + 13; ta.setSelectionRange(p0, p0);
  }
  const css = document.createElement('style');
  css.textContent = `.vr-box{max-width:1180px!important;width:100%}.vr-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}.vr-top h3{margin:0}.vr-note{font-size:12px;color:var(--muted)}
.vr-top>div:first-child{display:block}.vr-sub{margin:2px 0 0;font-size:13.5px;color:var(--muted,#6E6E73)}.vr-tabs{display:flex;align-items:center;gap:10px;margin:0 0 14px;flex-wrap:wrap}.vr-tabs .vr-note{margin-left:auto}
.vr-card{display:block!important;background:#fff;border:1px solid #E5E5EA;border-radius:18px;padding:16px 18px;margin-bottom:14px}.vr-card h4{margin:0 0 4px;font-size:15px;font-weight:800}.vr-d{margin:0 0 10px;font-size:12.5px;color:var(--muted,#6E6E73);line-height:1.45}
.vr-howto{background:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:12px 16px;margin:0 0 14px;font-size:13.5px}.vr-howto ol{margin:6px 0 0;padding-left:20px}.vr-howto li{margin:3px 0}
.btn.vr-y{background:#F5C518;border-color:#F5C518;color:#111;font-weight:800}.btn.vr-y:hover{background:#E8B90F}
.vr-sd{display:block;margin-top:4px;font-size:12px;color:var(--muted,#6E6E73);line-height:1.4}.vf select{width:100%;padding:10px 12px;border:1px solid #E5E5EA;border-radius:12px;font:inherit;background:#fff}
.vr-empty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:56px 16px!important;border:2px dashed #E5E5EA;border-radius:14px;background:#fff;color:var(--muted,#6E6E73);font-size:13px}.vr-empty b{color:#1D1D1F;font-size:15px}
.vr-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:20px}.vr-l{display:block;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin:4px 0 6px}
.vr-paste{width:100%;font:13px/1.45 ui-monospace,Menlo,monospace}.vr-row{display:flex;gap:8px;align-items:center;margin:8px 0 14px;flex-wrap:wrap}.vr-st,.vr-st2{font-size:12.5px;color:#1E8E3E;font-weight:600}.vr-st{margin:-6px 0 8px;min-height:16px}.vr-st .warn{color:#B25E00}.vr-st .bad{color:#C62828}.vr-tips{font-size:12.5px;color:var(--muted);margin:0 0 12px;background:rgba(118,118,128,.08);border-radius:10px;padding:8px 12px}.vr-tips summary{cursor:pointer;font-weight:700;color:var(--ink)}.vr-tips ul{margin:6px 0 0;padding-left:18px;line-height:1.6}.vr-tips code{font-size:11.5px;background:rgba(118,118,128,.14);padding:1px 5px;border-radius:5px}
.vr-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.vf{display:flex;flex-direction:column;gap:3px}.vf.full{grid-column:1/-1}.vf>span{font-size:11.5px;font-weight:600;color:var(--muted)}.vf input,.vf textarea{width:100%;box-sizing:border-box;font-size:13.5px;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font-family:inherit}
.vr-prev{position:sticky;top:0;align-self:start}.vr-hist{border:1px solid var(--line);border-radius:14px;background:var(--card,#fff);padding:10px 12px;margin:0 0 14px;max-height:46vh;overflow:auto}.vr-hh{display:flex;gap:8px;align-items:center;margin-bottom:6px}.vr-hh input{flex:0 1 240px;padding:6px 10px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13px}.vr-hi{display:flex;gap:12px;align-items:center;padding:9px 6px;border-top:1px solid var(--line);cursor:pointer;font-size:13.5px}.vr-hi:hover{background:rgba(118,118,128,.08)}.vr-hi>div:first-child{flex:1;min-width:0}.vr-hi small{display:block;color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vr-hm{text-align:right;font-size:12.5px;white-space:nowrap}.vr-warn{background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;border-radius:10px;padding:8px 12px;font-size:12.5px;line-height:1.45;margin-bottom:10px}.vr-warn .btn{margin-left:6px}.vr-opts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.vr-mask{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;background:rgba(118,118,128,.12);border-radius:10px;padding:6px 10px;cursor:pointer}.vr-seg{display:inline-flex;background:rgba(118,118,128,.12);border-radius:10px;padding:2px}
.vr-seg button{border:0;background:none;font:600 12.5px inherit;font-family:inherit;color:var(--ink,inherit);padding:6px 12px;border-radius:8px;cursor:pointer}.vr-seg button[aria-pressed="true"]{background:#111;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18)}
.vr-canvas{background:rgba(118,118,128,.1);border-radius:14px;padding:12px;max-height:70vh;overflow:auto;text-align:center}.vr-canvas canvas{width:100%;height:auto;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.12);background:#fff}.vr-empty{padding:60px 20px;color:var(--muted);font-size:13.5px}
@media (max-width:860px){.vr-grid{grid-template-columns:1fr}.vr-prev{position:static}}`;
  document.head.appendChild(css);
  window.VisitReport = { open, parse, draw, costLine, money, masked, toTemplate };
})();
