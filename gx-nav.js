/* All-dashboards switcher: a ⊞ button in the top-right corner of every page.
   Opens a panel with every card from the Home page, so you can jump anywhere without going back first. */
(function () {
  if (window.__gxNav) return; window.__gxNav = 1;
  const MENUS = [
    ['Helpdesk Management', [
      ['📊', 'Helpdesk Report', 'Aftersales', '/helpdesk-report', 1],
      ['⭐', 'Helpdesk Performance Report', 'Best Employee', '/helpdesk-performance', 1],
      ['👥', 'Helpdesk Employee Directory', 'Helpdesk', '/helpdesk-directory', 1],
      ['✅', 'Personal To-Do List', 'SPV', '/spv#todo', 1],
      ['📈', 'Management Report', 'Reporting to Head', '/spv#h1', 1]]],
    ['Team Dashboard', [
      ['🎧', 'Dashboard Helpdesk', 'To-do list Helpdesk', '/dashboard-helpdesk'],
      ['💼', 'Dashboard Account Manager', 'To-do list AM VIP', '/dashboard-am'],
      ['💎', 'Dashboard VIP', 'Masterlist · Billing 25 · DIA', '/dashboard-vip'],
      ['📅', 'Shift Schedule', 'Helpdesk & AM', '/schedule'],
      ['📘', 'Knowledge Base', 'SOP · Quiz', '/knowledge-base']]]];
  /* static preview (…/page.html) → map routes to files */
  const PREV = /\.html$/i.test(location.pathname);
  const RT = { '/': 'index.html', '/helpdesk-report': 'helpdesk-report.html', '/helpdesk-performance': 'helpdesk-performance.html', '/helpdesk-directory': 'helpdesk-directory.html', '/spv': 'spv.html', '/dashboard-helpdesk': 'team.html?t=hd', '/dashboard-am': 'team.html?t=am', '/dashboard-vip': 'vip.html', '/schedule': 'schedule.html', '/knowledge-base': 'kb.html' };
  const url = h => { if (!PREV) return h; const [p, hash] = h.split('#'); return (RT[p] || p.replace(/^\//, '') + '.html') + (hash ? '#' + hash : ''); };
  const here = h => { const p = h.split('#')[0]; if (PREV) { const f = url(p).split('?')[0], q = url(p).split('?')[1]; return location.pathname.endsWith('/' + f) && (!q || location.search.includes(q.split('=')[1])); } return location.pathname.replace(/\/$/, '') === p; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = `.gxnav{position:relative;display:inline-flex;margin-left:8px;flex:none;z-index:70}
.gxnav>button{width:38px;height:38px;border-radius:11px;border:1px solid #E5E5EA;background:#fff;display:grid;place-items:center;cursor:pointer;padding:0;color:#1D1D1F}
.gxnav>button:hover,.gxnav>button[aria-expanded="true"]{background:#F4F4F5}.gxnav>button svg{width:18px;height:18px;fill:currentColor}
.gxnav.fx{position:fixed;top:12px;right:12px}
.gxnav .gxn-p{position:absolute;right:0;top:46px;width:min(560px,calc(100vw - 24px));max-height:78vh;overflow:auto;background:#fff;color:#1D1D1F;border:1px solid #E5E5EA;border-radius:18px;box-shadow:0 22px 60px rgba(0,0,0,.2);padding:14px;text-align:left;font:14px/1.35 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
.gxnav .gxn-h{display:flex;align-items:center;gap:8px;margin:2px 4px 10px}.gxnav .gxn-h b{font-size:16px}.gxnav .gxn-h a{margin-left:auto;font-size:12.5px;font-weight:700;color:#1D4ED8;text-decoration:none}
.gxnav .gxn-s{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6E6E73;margin:10px 4px 6px}
.gxnav .gxn-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.gxnav .gxn-g a{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid #EDEDF0;border-radius:14px;text-decoration:none;color:inherit;background:#FAFAFB}
.gxnav .gxn-g a:hover{border-color:#F5C518;background:#FFFBEB}.gxnav .gxn-g a.on{border-color:#1D1D1F;background:#fff}
.gxnav .gxn-t{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:14px 4px 2px;padding-top:12px;border-top:1px solid #EDEDF0;font-size:12.5px;color:#6E6E73}.gxnav .gxn-t b{color:#1D1D1F;margin-right:4px}.gxnav .gxn-t button{border:1px solid #E5E5EA;background:#fff;border-radius:999px;padding:5px 11px;font:600 12.5px inherit;font-family:inherit;cursor:pointer}.gxnav .gxn-t button[aria-pressed="true"]{background:#1D1D1F;color:#fff;border-color:#1D1D1F}
.gxnav .gxn-dot{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#DC2626;color:#fff;font:800 10.5px/18px Inter,-apple-system,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff;pointer-events:none}
.gxnav .gxn-n{margin:2px 0 6px;padding:10px 12px;border:1px solid #FDE68A;background:#FFFBEB;border-radius:14px}.gxnav .gxn-nh{display:flex;align-items:center;gap:8px}.gxnav .gxn-nh b{font-size:14px}.gxnav .gxn-nh button{margin-left:auto;border:0;background:none;color:#1D4ED8;font:700 12px inherit;font-family:inherit;cursor:pointer}.gxnav .gxn-nh span{margin-left:auto;font-size:11.5px;color:#6E6E73}
.gxnav .gxn-nd{font-size:11px;font-weight:800;color:#92400E;margin:8px 0 2px;letter-spacing:.04em;text-transform:uppercase}.gxnav .gxn-n ul{margin:0;padding-left:18px;font-size:12.5px;line-height:1.45;color:#3F3F46}.gxnav .gxn-n li{margin:2px 0}.gxnav .gxn-n li.u{color:#1D1D1F;font-weight:600}.gxnav .gxn-n li.u::marker{color:#DC2626}
.gxnew{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483645;display:flex;align-items:center;gap:10px;background:#1D1D1F;color:#fff;border-radius:999px;padding:9px 10px 9px 16px;font:600 13.5px Inter,-apple-system,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.28);max-width:calc(100vw - 24px)}.gxnew button{border:0;border-radius:999px;padding:6px 12px;font:700 12.5px inherit;font-family:inherit;cursor:pointer;background:#F5C518;color:#1D1D1F}.gxnew button.x{background:rgba(255,255,255,.15);color:#fff;padding:6px 9px}
.gxnav .gxn-g i{font-style:normal;font-size:20px;line-height:1.1;flex:none}.gxnav .gxn-g b{display:block;font-size:13px}.gxnav .gxn-g small{display:block;color:#6E6E73;font-size:11.5px;margin-top:2px}
@media print{.gxnav{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  /* 🆕 What's New — catatan perubahan dashboard. Tambah entri BARU DI ATAS setiap kali upload update.
     a: 'all' = semua orang · 'team' = tim Helpdesk/AM (+SPV) · 'spv' = hanya halaman SPV */
  const CHANGES = [
    ['2026-12-31', 'all', '🌺 Tema <b>hari suci Bali</b> tampil otomatis di hari H: Penampahan & Umanis Galungan, Saraswati, Banyu Pinaruh, Pagerwesi, Tumpek (Wariga/Krulut/Kandang/Wayang/Landep), Pengerupukan & Ngembak Geni — selain Galungan, Kuningan & Nyepi.'],
    ['2026-12-31', 'all', 'Knowledge Base: materi Administrasi dirapikan (Proforma & Invoice dll. tampil isinya sendiri), materi baru <b>Post Payment</b>, CRM User Guide diringkas, foto <b>Head Division</b>, quiz <b>Org Chart & Head Division</b>, tombol back bertingkat. Take out: Changing Customer Data, Reactivation Account, Follow Up User Blokir, Promo Padel. <b>ONBOARDING NEW COMER</b>: Administrasi 2 hari, Teknis 1 hari, Dispatcher 2 hari + <b>Pre-Test per Day</b>. Quiz & pre-test 🔒 hanya bisa dibuka dengan akses SPV & tanpa animasi tema.'],
    ['2026-12-30', 'all', 'Tema New Year: balon <b>2027</b> emas + percikan kembang api di header, <b>countdown</b> di pojok kanan, terompet silver-gold. Jam 00:00 → "Happy New Year 2027" 🥂'],
    ['2026-12-30', 'all', 'Pengingat ulang tahun di Directory pakai nama panggilan.'],
    ['2026-12-30', 'all', 'Helpdesk Directory: dipisah per tim (<b>Account Manager</b> | <b>Helpdesk</b>) + tag <b>Intern</b>.'],
    ['2026-12-30', 'all', 'Ulang tahun alumni Helpdesk (Bagas 3 Jan, Bayu 17 Jan) tetap diingatkan tiap tahun di Directory & ucapan dashboard.'],
    ['2026-12-30', 'all', 'Semua tanggal di dashboard sekarang seragam <b>dd/mm/yy</b> (termasuk kolom isian tanggal).'],
    ['2026-12-29', 'all', 'Knowledge Base › Org Chart Customer Service Division sekarang pakai <b>foto</b> tiap orang (sama seperti CSO Workspace). Hanya tampil kalau sudah login.'],
    ['2026-12-29', 'all', 'Knowledge Base: <b>Divisi GlobalXtreme — Head & Jobdesk</b> dan <b>Org Chart Customer Service Division</b> muncul lagi di Info Helpdesk (quiz ikut).'],
    ['2026-12-29', 'all', 'Knowledge Base › Basic Technical: animasi <b>ISP side vs Customer side</b> dibuat lebih jelas + simulasi Router mati + tabel cara bedain.'],
    ['2026-12-29', 'all', 'Quiz: <b>Internet Package</b> sekarang set quiz sendiri, terpisah dari Product Knowledge.'],
    ['2026-12-29', 'spv', 'Monthly Task: begitu ditandai <b>Done</b>, task yang sama di bulan depan otomatis pakai due date bulan depan (dibuat kalau belum ada).'],
    ['2026-12-29', 'all', 'My Notes sekarang full English.'],
    ['2026-12-29', 'all', 'Tema tahun baru dibenerin: sampai 30 Des masih tema Natal, 31 Des <b>Countdown</b>, 1 Jan baru <b>Happy New Year</b>.'],
    ['2026-12-23', 'all', 'Baru: <b>📝 My Notes & Kalender</b> di dashboard tim — catatan pribadi per orang, bisa per tanggal (titik kuning di kalender).'],
    ['2026-12-23', 'all', 'Customer Visit Report tampil baru (sama seperti CSO Workspace): langkah 1–4, status pilihan, gambar <b>Technical Analysis Report</b>.'],
    ['2026-12-23', 'all', 'Knowledge Base: materi baru <b>KPI Helpdesk & AM (Q3 2026)</b>, Observation sesuai poin Q3, materi TV & TMRW Labs masing-masing jadi satu, Maxchat → Qiscus, materi Tools & Access dihapus (sudah ada di dashboard).'],
    ['2026-12-23', 'all', 'Knowledge Base & Quiz sekarang hanya 6 kategori: <b>Info Helpdesk, Info Dispatcher, Administrasi, TMRW Labs, Product Knowledge, Teknis</b>.'],
    ['2026-12-23', 'all', 'Knowledge Base: isi materi sekarang <b>langsung dari Notion</b> (versi terbaru), materi yang dobel digabung jadi satu.'],
    ['2026-12-23', 'all', 'Baru: <b>🧭 Onboarding 2 Minggu</b> di Knowledge Base — panduan Day 1–10 materi yang perlu dipelajari anggota baru.'],
    ['2026-12-23', 'all', 'Quiz: kerjakan <b>📝 Pre-Test</b> dulu (10 soal) sebelum latihan quiz — nilai pre-test vs quiz tampil berdampingan.'],
    ['2026-12-23', 'spv', 'Live quiz bisa dibuat sebagai <b>Pre-Test</b>; di riwayat sesi ada tombol <b>📊 vs Pre</b> untuk bandingkan nilai tiap orang.'],
    ['2026-12-23', 'spv', 'Performance Report: link observasi ke <b>CSO Workspace › Observation Recap</b>; attendance oranye hanya kalau di bawah 90%.'],
    ['2026-12-22', 'team', 'Per <b>1 Jan 2027</b> Fay & Carol pindah ke <b>Account Manager</b> — roster dashboard, task Intracity & jadwal ikut otomatis.'],
    ['2026-12-22', 'team', 'Team Tasks: urutan kolom jadi <b>From → For</b>, dan sekarang bisa <b>komentar</b> di detail task (ketik @nama untuk kasih notif).'],
    ['2026-12-22', 'all', 'Tema hari besar: ucapan pindah ke <b>tengah atas</b>, maskot & ucapan bisa <b>digeser</b>. Ada tema baru <b>Hari Ibu</b> 💐.'],
    ['2026-12-22', 'all', 'Knowledge Base: kategori sekarang <b>sama dengan bagian di Notion</b>; total materi & soal quiz tampil di bar sinkron.'],
    ['2026-12-22', 'all', 'Quiz: set & total soal sekarang <b>sama dengan Knowledge Base</b>.'],
    ['2026-12-22', 'team', 'Shift Schedule: <b>Desember & Januari 2027</b> sudah tersinkron — bulan baru ikut otomatis.'],
    ['2026-12-22', 'spv', 'Sync otomatis <b>Shift Schedule & MoM Aftersales</b> tiap hari 07:37 & 19:37 WITA.'],
    ['2026-12-17', 'spv', 'MoM Aftersales: kartu Pending / Done bisa diklik; <b>🔗 Copy Viewer Link</b> (viewer bisa centang done).'],
    ['2026-12-17', 'team', 'Task: kolom <b>📝 Note</b> tanpa notif — tag <b>@Putri</b> di komentar kalau perlu SPV lihat. Note panjang tampil ringkas, klik untuk baca lengkap.'],
    ['2026-12-17', 'spv', 'Helpdesk Performance: agent otomatis ikut roster tim + periode <b>Q4 Annual Recap</b>.'],
    ['2026-12-17', 'all', 'Knowledge Base & Quiz dirapikan: judul/ringkasan yang error dibersihkan, soal kembar diganti studi kasus.'],
    ['2026-12-16', 'all', 'Tema hari besar dengan <b>maskot animasi</b> + ucapan ulang tahun tim 🎂.']
  ];
  const SPVPAGE = /\/(spv|helpdesk-report|helpdesk-performance|helpdesk-directory)(\.html)?$/i.test(location.pathname.replace(/\/$/, ''));
  const TEAMPAGE = SPVPAGE || /\/(dashboard-helpdesk|dashboard-am|team|schedule|dashboard-vip|vip)(\.html)?$/i.test(location.pathname.replace(/\/$/, ''));
  const MINE = CHANGES.filter(c => c[1] === 'all' || (c[1] === 'team' && TEAMPAGE) || (c[1] === 'spv' && SPVPAGE));
  const SEENK = 'gx-whatsnew-seen', seenD = () => { try { return localStorage.getItem(SEENK) || ''; } catch (e) { return ''; } };
  const unseen = () => MINE.filter(c => c[0] > seenD());
  const markSeen = () => { try { localStorage.setItem(SEENK, MINE.length ? MINE[0][0] : ''); } catch (e) {} paintNew(); };
  const fmtD = d => new Date(d + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const newHtml = () => { const U = new Set(unseen()), days = [...new Set(MINE.map(c => c[0]))].slice(0, 4);
    return `<div class="gxn-n"><div class="gxn-nh"><b>🆕 What's New</b>${U.size ? `<button type="button" data-gxseen>Tandai sudah dibaca</button>` : '<span>semua sudah dibaca ✓</span>'}</div>${days.map(d => `<div class="gxn-nd">${fmtD(d)}</div><ul>${MINE.filter(c => c[0] === d).map(c => `<li class="${U.has(c) ? 'u' : ''}">${c[2]}</li>`).join('')}</ul>`).join('')}</div>`; };
  function paintNew() { const n = unseen().length, dot = box.querySelector('.gxn-dot'); if (dot) { dot.hidden = !n; dot.textContent = n > 9 ? '9+' : n; }
    const old = box.querySelector('.gxn-n'); if (old) old.outerHTML = newHtml(); }
  const box = document.createElement('div'); box.className = 'gxnav';
  box.innerHTML = `<button type="button" aria-label="All dashboards" title="All dashboards" aria-haspopup="true" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span class="gxn-dot" hidden></span></button>
    <div class="gxn-p" hidden role="menu"><div class="gxn-h"><b>All Dashboards</b><a href="${esc(url('/'))}">⌂ Home</a></div>${MINE.length ? newHtml() : ''}
    ${MENUS.map(([sec, L]) => `<div class="gxn-s">${esc(sec)}</div><div class="gxn-g">${L.map(([ic, n, sub, h, lock]) => `<a role="menuitem" href="${esc(url(h))}" class="${here(h) ? 'on' : ''}"><i>${ic}</i><span><b>${esc(n)}${lock ? ' 🔒' : ''}</b><small>${esc(sub)}</small></span></a>`).join('')}</div>`).join('')}</div>`;
  /* 🎨 seasonal theme (gx-theme.js) + picker */
  if (!window.__gxTheme) { const sc = document.createElement('script'); sc.src = (PREV ? '' : '/') + 'gx-theme.js'; sc.defer = true; document.head.appendChild(sc); }
  const tp = document.createElement('div'); tp.className = 'gxn-t'; tp.innerHTML = '<b>🎨 Theme</b><select aria-label="Theme" style="border:1px solid #E5E5EA;border-radius:999px;padding:5px 10px;font:600 12.5px inherit;font-family:inherit;background:#fff"></select><span style="flex-basis:100%;font-size:11.5px">Auto = tema otomatis tiap hari besar (Natal 16–28 Des, New Year 29 Des–1 Jan, 17-an 10–17 Agu, Lebaran H-7…H+7, lainnya pas harinya) + ulang tahun tim. Pilihan hanya untuk browser ini.</span>';
  box.querySelector('.gxn-p').appendChild(tp);
  const sel = tp.querySelector('select');
  const tpaint = () => { if (!window.GXTHEME) return; if (!sel.options.length) sel.innerHTML = [['auto', 'Auto'], ...GXTHEME.list(), ['off', 'Off']].map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join(''); sel.value = GXTHEME.get(); };
  sel.addEventListener('change', () => { if (window.GXTHEME) GXTHEME.set(sel.value); });
  const mount = () => { const h = document.querySelector('header.top, header.bar, body > header');
    if (h) h.appendChild(box); else { box.classList.add('fx'); document.body.appendChild(box); } };
  /* toast sekali per update baru: "Ada yang baru di dashboard" → buka panel */
  const toastNew = () => { const n = unseen().length; let ss = ''; try { ss = sessionStorage.getItem('gx-whatsnew-toast') || ''; } catch (e) {} if (!n || ss === MINE[0][0]) return; try { sessionStorage.setItem('gx-whatsnew-toast', MINE[0][0]); } catch (e) {}
    const t = document.createElement('div'); t.className = 'gxnew'; t.setAttribute('role', 'status'); t.innerHTML = `<span>🆕 Ada ${n} update baru di dashboard</span><button type="button" data-open>Lihat</button><button type="button" class="x" aria-label="Tutup">✕</button>`;
    t.querySelector('[data-open]').onclick = e => { e.stopPropagation(); t.remove(); set(true); tpaint(); pan.scrollTop = 0; }; t.querySelector('.x').onclick = () => t.remove(); document.body.appendChild(t); setTimeout(() => t.remove(), 15000); };
  const mount2 = () => { mount(); markSeen(); };   // the Refresh banner is the notice; after reload the list is just history in ⊞
  if (document.body) mount2(); else document.addEventListener('DOMContentLoaded', mount2);
  const btn = box.querySelector('button'), pan = box.querySelector('.gxn-p');
  const set = o => { pan.hidden = !o; btn.setAttribute('aria-expanded', String(o)); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(pan.hidden); tpaint(); });
  pan.addEventListener('click', e => { if (e.target.closest('[data-gxseen]')) { e.stopPropagation(); markSeen(); return; } const a = e.target.closest('a'); if (!a) return; const u = new URL(a.href, location.href); if (u.pathname === location.pathname && u.search === location.search && u.hash) { set(false); if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent('hashchange')); } });
  document.addEventListener('click', e => { if (!pan.hidden && !box.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) { set(false); btn.focus(); } });
  /* 🔄 "Dashboard updated — Refresh": cek versi deploy tiap 2 menit; kalau berubah sejak halaman dibuka, tampilkan banner (tidak reload otomatis supaya ketikan tidak hilang) */
  if (!PREV) { let v0 = null, shown = false;
    const chk = async () => { if (shown || document.hidden) return; try { const r = await fetch('/api/todo?ver=1', { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()).v; if (!v) return; if (v0 == null) { v0 = v; return; } if (v !== v0) show(); } catch (e) {} };
    /* the new deploy's own gx-nav.js holds the new What's New lines → show them in the banner, with one big Refresh button */
    const newLines = async () => { try { const t = await (await fetch('/gx-nav.js?v=' + Date.now(), { cache: 'no-store' })).text(), out = [];
      const re = /\['(\d{4}-\d{2}-\d{2})', '(all|team|spv)', '((?:[^'\\]|\\.)*)'\]/g; let m; const top = MINE.length ? MINE[0][0] : '', known = new Set(CHANGES.map(c => c[2]));
      while ((m = re.exec(t))) { const [, d, a, tx] = m, txt = tx.replace(/\\'/g, "'"); if (known.has(txt) || d < top) continue; if (a === 'all' || (a === 'team' && TEAMPAGE) || (a === 'spv' && SPVPAGE)) out.push(txt); }
      return out.slice(0, 4); } catch (e) { return []; } };
    const show = async () => { shown = true; const L = [];   // info singkat saja (tanpa daftar perubahan) const st2 = document.createElement('style'); st2.textContent = `.gxupd{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483646;width:min(520px,calc(100vw - 24px));background:#1D1D1F;color:#fff;border-radius:18px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.3);font:600 13.5px/1.35 Inter,-apple-system,sans-serif}.gxupd .h{display:flex;align-items:center;gap:10px}.gxupd .h span{flex:1}.gxupd ul{margin:8px 0 2px;padding-left:18px;font-weight:500;font-size:12.5px;color:#E4E4E7}.gxupd li{margin:2px 0}.gxupd b{color:#FDE68A}.gxupd button{border:0;border-radius:999px;padding:8px 16px;font:800 13px Inter,-apple-system,sans-serif;cursor:pointer}.gxupd .r{background:#F5C518;color:#111}.gxupd .x{background:transparent;color:#A1A1AA;padding:8px}`; document.head.appendChild(st2);
      const b = document.createElement('div'); b.className = 'gxupd'; b.setAttribute('role', 'alertdialog'); b.innerHTML = `<div class="h"><span>🆕 A new version is available — please <b>refresh</b>.</span><button type="button" class="r">↻ Refresh</button><button type="button" class="x" aria-label="Later">✕</button></div>${L.length ? `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
      b.querySelector('.r').onclick = () => location.reload(); b.querySelector('.x').onclick = () => { b.remove(); setTimeout(() => { if (!document.body.contains(b)) document.body.appendChild(b); }, 10 * 60000); };   // dismissed → asks again in 10 min
      document.body.appendChild(b); };
    chk(); setInterval(chk, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); }); }
})();
