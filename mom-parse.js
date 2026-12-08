/* MoM parser — shared by mom-sync.html (receives the raw data) and mom.js (classifies follow-ups).
   parseDoc(html): Google Docs "mobilebasic" HTML of the multi-tab notulen → [{ id, date, title, blocks:[{t,x,l,c}] }]
     t = 'h' topic · 'p' paragraph · 'li' bullet (l = indent level) · 'tr' table row · c = comment texts on that line
   classify(block) → 'follow' | 'done' | 'info'  (auto-detected; the SPV can override every line)
   Pure string functions (no DOM) so they also run inside the Docs page during a sync. */
(function (root) {
  const MONTHS = { januari: 1, january: 1, jan: 1, februari: 2, february: 2, feb: 2, maret: 3, march: 3, mar: 3, april: 4, apr: 4, mei: 5, may: 5, juni: 6, june: 6, jun: 6, juli: 7, july: 7, jul: 7, agustus: 8, august: 8, agu: 8, aug: 8, september: 9, sep: 9, sept: 9, oktober: 10, october: 10, okt: 10, oct: 10, november: 11, nov: 11, desember: 12, december: 12, des: 12, dec: 12 };
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
  const dec = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+|#39);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m));
  const txt = h => dec(String(h).replace(/<br\s*\/?>/gi, ' / ').replace(/<[^>]+>/g, '')).replace(/[ \s]+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');

  function dateOf(s) {
    s = String(s || '');
    let m = s.match(/(\d{1,2})\s*[,.-]?\s*([A-Za-z]{3,9})\.?\s*[,.-]?\s*(\d{4})/);
    if (m && MONTHS[m[2].toLowerCase()]) { const d = +m[1], mo = MONTHS[m[2].toLowerCase()], y = +m[3]; if (d >= 1 && d <= 31) return `${y}-${pad(mo)}-${pad(d)}`; }
    m = s.match(/([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/);
    if (m && MONTHS[m[1].toLowerCase()]) return `${m[3]}-${pad(MONTHS[m[1].toLowerCase()])}-${pad(m[2])}`;
    m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})\b/);
    if (m) { const y = m[3].length === 2 ? 2000 + +m[3] : +m[3], mo = +m[2], d = +m[1]; if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return `${y}-${pad(mo)}-${pad(d)}`; }
    return null;
  }

  function parseDoc(html) {
    html = String(html || '');
    const b0 = html.search(/<body[\s>]/i); if (b0 > 0) html = html.slice(b0);
    html = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, '');
    /* comments: <div><p><a href="#cmnt_ref1" id="cmnt1">[a]</a>…</p>…</div> at the end of the export */
    const CM = {};
    html = html.replace(/<div[^>]*>\s*<p[^>]*>\s*<a[^>]*href="#cmnt_ref(\d+)"[^>]*>[^<]*<\/a>([\s\S]*?)<\/div>/gi, (m, n, body) => { CM[n] = txt(body).slice(0, 600); return ''; });
    const heads = [...html.matchAll(/<p\s[^>]*id="h\.[^"]+"[^>]*>([\s\S]*?)<\/p>/gi)];
    const out = [], seen = {};
    heads.forEach((h, i) => {
      const title = txt(h[1]); if (!title) return;
      const seg = html.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : html.length);
      const blocks = []; let lvl = 0;
      const re = /<(ul|ol)\s[^>]*class="([^"]*)"[^>]*>|<(h[1-6]|p|li|tr)\b([^>]*)>([\s\S]*?)<\/\3>/gi; let m;
      while ((m = re.exec(seg))) {
        if (m[1]) { const k = m[2].match(/lst-kix_[a-z0-9]+-(\d+)/i); lvl = k ? Math.min(+k[1], 6) : 0; continue; }
        const tag = m[3].toLowerCase(); let inner = m[5];
        const c = []; inner = inner.replace(/<a[^>]*href="#cmnt(\d+)"[^>]*>[^<]*<\/a>/gi, (z, n) => { if (CM[n]) c.push(CM[n]); return ''; });
        let x, t;
        if (tag === 'tr') { const cells = [...inner.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(z => txt(z[1])); if (!cells.some(Boolean)) continue; x = cells.join(' | '); t = 'tr'; }
        else {
          x = txt(inner); if (!x) continue;
          if (tag === 'li') t = 'li';
          else if (tag[0] === 'h') t = 'h';
          else {
            const spans = [...inner.matchAll(/<span([^>]*)>([^<]*)<\/span>/gi)].filter(z => txt(z[2]));
            const allBold = spans.length && spans.every(z => /font-weight:\s*(700|bold)/i.test(z[1]));
            t = (x.length <= 90 && (allBold || /^\d{1,2}[.)]\s+\S/.test(x) && x.length <= 70)) ? 'h' : 'p';
          }
        }
        if (!blocks.length && t !== 'li' && /^notulen\b/i.test(x) && x.length < 80) continue;   // "Notulen 8 Desember 2026" repeats the tab name
        const blk = { t, x: x.slice(0, 2000) }; if (t === 'li' && lvl) blk.l = lvl; if (c.length) blk.c = c;
        blocks.push(blk);
      }
      const date = dateOf(title) || (blocks[0] && dateOf(blocks[0].x)) || null;
      let id = date || 'x-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
      seen[id] = (seen[id] || 0) + 1; if (seen[id] > 1) id += '-' + seen[id];
      out.push({ id, date, title: title.slice(0, 120), blocks });
    });
    return out;
  }

  /* ---- follow-up detection (Bahasa Indonesia + English) ---- */
  const RX_DONE = /\b(sudah|sdh|udah|telah|selesai|done|solved?|clear|beres|terealisasi|resolved|tercapai|closed|close|berhasil|aman|teratasi|ok(e|ay)?)\b/i;
  const RX_OPEN = /\b(belum|blm|pending|masih|menunggu|nunggu|waiting|on ?progress|in ?progress|proses|tertunda|kendala|outstanding)\b/i;
  const RX_ACT = /\b(akan|perlu|harus|wajib|mohon|tolong|follow ?up|f\/u|fu|tindak ?lanjut|ditindaklanjuti|rencana(nya)?|target|deadline|segera|next ?step|dicek|cek|check|koordinasi(kan)?|didiskusikan|diskusi(kan)?|dibahas|request|req|diajukan|ajukan|dibuatkan|dibuat|buatkan|disiapkan|siapkan|ditambahkan|tambahkan|diperbaiki|perbaiki|diinfokan|infokan|diinformasikan|sosialisasi(kan)?|disosialisasikan|eskalasi|reminder|ingatkan|dipastikan|pastikan|evaluasi|dievaluasi|review|usulan|usul(kan)?|wacana|todo|to ?do|pic|action|tbd|minggu depan|besok|diupdate|update ke|dikonfirmasi|konfirmasi|dijadwalkan|jadwalkan|dimonitor|monitoring|dipantau|pantau|dilengkapi|lengkapi|diarahkan|arahkan|dibantu|bantu|menyusul|disusulkan)\b/i;
  function classify(b) {
    if (!b || b.t === 'h') return 'info';
    const x = String(b.x || ''); if (x.length < 12) return 'info';
    const cm = (b.c || []).join(' ');
    if (cm && RX_DONE.test(cm) && !RX_OPEN.test(cm)) return 'done';
    if (RX_OPEN.test(x)) return 'follow';
    if (RX_DONE.test(x)) return 'done';
    if (b.t === 'tr') return 'info';   // table cells are reference data unless they say something is still open
    if (RX_ACT.test(x) || (cm && (RX_ACT.test(cm) || RX_OPEN.test(cm)))) return 'follow';
    return 'info';
  }
  /* stable key for a line (survives re-sync as long as the text does not change) */
  function keyOf(mid, x) { let h = 2166136261; const s = String(x).toLowerCase().replace(/\s+/g, ' ').trim(); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return mid + ':' + (h >>> 0).toString(36); }

  root.GXMOMP = { parseDoc, classify, keyOf, dateOf };
})(typeof window !== 'undefined' ? window : globalThis);
