# Setup GX CS Dashboard (versi tanpa folder)

Halaman:
- `/` → Dashboard (bahasa ID/EN, mode Terang/Gelap)
- `/helpdesk-report` → Helpdesk Report (tag Aftersales)
- `/helpdesk-performance` → Helpdesk Performance Report (tag Best Employee) — slide EN/ID, mode viewer
- `/helpdesk-directory` → Helpdesk Employee Directory (tag Helpdesk) — ulang tahun & reminder kontrak
Helpdesk Management (🔒):
- `/spv#todo` → Personal To-Do List (task pribadi SPV + task yang di-assign ke tim, dipisah)
- `/spv#h1` → Management Report (Reporting to Head) — riwayat: **H2 2026** (otomatis dari to-do Jul–Des) & H1 2026 (arsip, editable)
- `/management-report?r=h2-2026` → link viewer report (tanpa login, read-only; `h1-2026` … `h2-2030`)
- `/quiz` → Quiz Knowledge Base: latihan per kategori + live quiz ala Kahoot (PIN/QR, timer, leaderboard, review)

Team Dashboard (terbuka):
- `/dashboard-helpdesk` → To-Do List Helpdesk Customer Support
- `/dashboard-am` → To-Do List Account Manager VIP
- `/knowledge-base` → Knowledge Base: 50 materi (Info Helpdesk, Administrasi, Teknis, Handling & Kebijakan) + quiz per materi + link referensi (edit hanya SPV yang login)

## Update: Dashboard VIP, INV tgl 25 per group, deck report baru
- `/dashboard-vip` → clone Masterlist VIP & Intracity (semua tab). Terkunci: password tim (`GX_TEAM_PASSWORD`) atau login SPV.
  Isi pertama kali: buka Google Sheet Masterlist → File → Download → Microsoft Excel (.xlsx) → di Dashboard VIP klik **⤓ Import .xlsx** (hanya SPV). Setelah itu tim bisa tambah/edit group langsung di dashboard.
- Personal To-Do List → bulan November → **+ Task INV VIP tgl 25** sekarang membuat 12 task (1 per group) lengkap dengan link Account Data & cara kirim dari Notes Reminder Bill. Task gabungan versi lama otomatis dihapus.
- Management Report: deck baru (English, grafik animasi, key insights). Viewer link tetap sama.

## Kalau halaman bilang "env belum diisi" padahal sudah diisi di Vercel
1. Buka **/api/health** → bagian `env` menunjukkan env mana yang terbaca (true/false) di deployment yang sedang live. Nilai tidak pernah ditampilkan.
2. Env baru **tidak berlaku untuk deployment lama** → Vercel → Deployments → deployment teratas → ⋯ → **Redeploy**.
3. Pastikan env dicentang untuk **Production** dan namanya persis: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GX_DASH_PASSWORD`, `GX_TEAM_PASSWORD` (spasi/huruf kecil sekarang ditoleransi).
4. Pastikan file ZIP di-upload di **root** repo (bukan di dalam folder), termasuk file baru `_env.js`.

## Update: Quiz ala Kahoot, Tools & Access, Report 2026–2030 (Nov 2026 #2)
1. GitHub → upload SEMUA file dari ZIP (file baru: `quiz.html`, `quiz.js`, `qrcode.js`; berubah: `kb.html`, `kb-data.js`, `team.html`, `spv.html`, `mreport.js`, `todo.js`, `login.js`, `_auth.js`, `index.html`, `vercel.json`, `spv-schema.sql`).
2. Supabase → SQL Editor → jalankan ulang **`spv-schema.sql`** (menambah tabel quiz; aman dijalankan ulang).
3. Vercel → Environment Variables → tambah **`GX_TEAM_PASSWORD`** = password untuk tim (beda dengan password dashboard SPV) → Redeploy.
   Dipakai tim untuk membuka password tools di Dashboard Helpdesk / AM. Password tools diisi SPV lewat ✎ Edit tools — tersimpan di Supabase, tidak ada di kode/GitHub.
4. Quiz: buka `/quiz` (login SPV dulu di `/spv`) → pilih set (mis. Administrasi), jumlah soal & timer → **Buat sesi** → tampilkan QR/PIN → tim scan dari HP → leaderboard live → tiap peserta bisa review jawaban.

## Update: To-do Jul–Okt, INV VIP tgl 25, Report H2, Knowledge Base (Nov 2026)
1. GitHub → upload SEMUA file dari ZIP → Commit (file baru: `kb-data.js`, `mreport.js`, `report-view.html`; berubah: `spv.html`, `kb.html`, `team.html`, `todo.js`, `vercel.json`).
2. Tidak perlu SQL baru. Vercel otomatis redeploy setelah commit.
3. Buka `/spv` → **Import Monthly Tracker (Jul, Agu, Sep 2026)** — hanya mengisi bulan yang masih kosong (Oktober yang sudah ada tidak disentuh).
4. Pilih bulan November → **Salin task rutin dari bulan lalu** (bila belum) → **+ Task INV VIP tgl 25** (6 task tim, due tgl 25). Task tim ini ikut tersalin tiap bulan dan due date-nya otomatis geser ke bulan berikutnya.
5. Buka tab **Management Report** sekali → link viewer H2 aktif (tombol *Salin link*). Data report ter-update setiap tab ini dibuka.
6. Knowledge Base tidak menyimpan password. Isi materi ada di `kb-data.js`; SPV bisa edit/sembunyikan/tambah materi langsung dari halaman (tersimpan di Supabase).

## Update: Dashboard SPV + password (wajib sekali)
1. GitHub → upload SEMUA file dari ZIP → Commit (file baru: `_auth.js`, `gate.js`, `login.js`, `todo.js`, `spv.html`, `team.html`, `kb.html`, `spv-schema.sql`, `vercel.json` berubah).
2. Supabase → SQL Editor → jalankan `spv-schema.sql` (tabel to-do & dokumen; aman dijalankan ulang).
3. Vercel → Settings → Environment Variables → tambah **`GX_DASH_PASSWORD`** = password dashboard → Save → Redeploy.
   Password TIDAK ada di kode/GitHub. Tanpa env ini, 4 halaman terkunci menampilkan pesan "password belum diatur".
4. Buka `/spv` → login → klik **Import Monthly Tracker (Oct 2026)** sekali untuk mengisi to-do dari tracker.

Halaman terkunci (Helpdesk Report, Performance, Directory, Personal To-Do List & Management Report) memakai 1 password yang sama; login berlaku 30 hari
(cookie HttpOnly). Ganti password = ubah `GX_DASH_PASSWORD` di Vercel + Redeploy (semua sesi lama otomatis keluar).
Link viewer deck (`?view=1`) Helpdesk Report & Performance tetap bisa dibuka tanpa password (read-only).

## Update dari versi sebelumnya
1. GitHub → Add file → Upload files → seret SEMUA file dari ZIP → Commit changes.
2. Supabase → SQL Editor → jalankan `directory-schema.sql` (tabel karyawan + data 7 karyawan; aman dijalankan ulang, hanya mengisi kolom kosong). Bila belum: `perf-schema.sql` juga.
3. Vercel → Environment Variables → tambah `PUBLISH_KEY` (password admin) → Redeploy.
   Tanpa PUBLISH_KEY, siapa pun yang punya link bisa mengubah data & melihat data karyawan.
4. Cek https://gxhelpdeskreport.vercel.app/api/health → "performanceTable" & "directoryTable" = ok.

## Mode viewer / admin
- PUBLISH_KEY diisi → orang lain hanya bisa melihat; tombol edit muncul setelah klik 🔒 Admin + password.
- Helpdesk Performance: tombol 🔗 Link viewer menyalin link `?view=1` (tanpa tombol edit sama sekali).
- Employee Directory: dengan PUBLISH_KEY, isi directory hanya bisa dibuka dengan password (data pribadi).

## Setup baru dari nol
1. Upload semua file ke GitHub.
2. Supabase → SQL Editor → jalankan `schema.sql` (sudah termasuk semua tabel).
3. Vercel → SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PUBLISH_KEY → Redeploy.

Menambah menu dashboard: edit daftar `MENUS` di index.html.
Kunci service_role hanya di Vercel — jangan taruh di GitHub atau config.js.

## AFR & take over (Helpdesk Report)

AFR = menit dari **Created** sampai **first take** (orang & jam pertama yang take case). Take over sesudahnya tidak mengubah AFR dan tidak dibebankan ke yang take over.

- Export GX CS Connect menimpa *Monitor By* dan *Monitoring Date/Time* saat case di-take over. Report memakai **First Response** sebagai jejak first take: bila First Response lebih awal dari Monitoring, case dianggap take over → AFR tim memakai jam First Response, dan AFR perorangan tidak masuk ke Monitor By terakhir.
- Bila export punya kolom `afr_taken_at` / `afr_taken_by`, kolom itu yang dipakai (first take terkunci, termasuk nama).
- Otomatis juga: take over monitoring oleh Account Manager untuk case Customer Support > 3 jam setelah dibuat (case Helpdesk yang diambil alih AM). Jam first take asli tidak ada di export, jadi AFR tiket ini tidak dihitung sampai dikoreksi.
- Slide First Response by Agent menampilkan pop-up notes bila ada jam Monitoring yang janggal dibanding Created (tombol Lihat tiket / Sembunyikan; status sembunyi per browser, muncul lagi bila data berubah).
- Klik nama agent di slide First Response by Agent untuk melihat AFR per tiket.
- Take over yang tidak meninggalkan jejak di export: **Import data → Customer Support → Koreksi AFR take over**, isi satu baris per tiket `Ticket ID, nama first take, jam` (mis. `GX-CSC-20261017114927, Nilma, 11:55`). Koreksi tersimpan bersama report sehingga berlaku untuk semua viewer. Daftar "Perlu dicek" menampilkan tiket dengan AFR > 3 jam sebagai bahan cek.

## Quiz — approval peserta & review jawaban

- Peserta scan QR / masukkan PIN → isi nama → **Daftar** → layar "Menunggu approval SPV". Soal baru dikirim server setelah SPV meng-approve; jawaban dari peserta yang belum di-approve ditolak server.
- Layar host (SPV): panel **Peserta & approval** → Approve / Tolak / Approve semua. Status: Menunggu approval · Sedang mengerjakan · Selesai · Ditolak.
- Klik nama di leaderboard (atau tombol **Review**) untuk melihat jawaban tiap peserta: pilihan peserta, kunci, poin & waktu per soal.
- **Izinkan ulang**: menghapus hasil peserta itu supaya bisa mengulang (perlu daftar & di-approve lagi).
- Peserta melihat skor, leaderboard (update otomatis), dan review jawabannya sendiri setelah selesai.
- Data approval disimpan di tabel `gx_docs` (key `quiz-join-<pin>`) — **tidak perlu menjalankan SQL baru**.

## Repeat Complaint — pengecualian

Di pengaturan Repeat Complaint (Import data → kartu Repeat Complaint): **Problem dikeluarkan — CS & VIP** (default `Working Result, Billing Issue`) dan **Branch dikeluarkan** (default `Malang`). Tiket dengan problem/branch tersebut tidak dihitung sebagai repeat complaint.

## Dashboard VIP — 4 sub dashboard
- **Masterlist Data VIP**, **Masterlist Data Intracity**, **Monthly Billing Reminder – 25th**, **DIA Outstanding – Monthly Reminder**. Pilih kartu di atas (bisa juga lewat link `/dashboard-vip#intracity`, `#billing25`, `#dia`).
- Tombol **⟳ Sync dari Google Sheet** mengambil data langsung dari sheet sumber (server yang ambil, bukan browser). Syarat: sheet di-share **Anyone with the link — Viewer**. Kalau aksesnya diubah jadi private, pakai **Import .xlsx** (File → Download → .xlsx lalu upload).
- ⚙ untuk ganti sumber sheet (paste link/ID baru).
- Editan sel, kolom tambahan, baris manual, dan baris yang dihapus **tetap tersimpan** walau di-sync ulang (dicocokkan pakai nama group/UID asli dari sheet).
- Billing 25: kolom **PIC (tgl 25)** otomatis sesuai pembagian (Bagas/Desi/Sita/Sevia/Oka/Rani) + filter PIC. Tab yang punya kolom Status menampilkan Unpaid / Paid / total Outstanding.
- Data disimpan di Supabase (`gx_docs`: vip-masterlist, vip-intracity, vip-billing25, vip-dia). Tidak ada data customer di dalam ZIP. Butuh login tim/SPV.

## Dashboard Helpdesk / AM — kirim ke SPV & Desk per orang
- **Task / catatan ke SPV:** saat bikin task pilih *Assign to → ⭐ SPV — send for review*, atau di Notes pilih *For: ⭐ SPV*. Semua masuk ke **Helpdesk Management → Personal To-Do List** di kotak **📥 Dari tim** (badge merah = belum dilihat). SPV bisa set *Sedang direview / Selesai*, kirim balasan, dan tandai catatan dilihat — balasannya muncul di dashboard tim.
- Hanya SPV yang login yang bisa menulis sebagai SPV (tim tidak bisa memalsukan balasan SPV).
- **Desk:** tiap anggota punya desk sendiri (kartu foto di atas dashboard, atau tombol 🪑 My desk): foto (upload, otomatis di-crop kecil), tagline + emoji + warna, **template message** (judul, kategori, isi) dengan tombol Copy. Variabel: `{nama}` (isi nama customer di kolom atas), `{agent}`, `{tanggal}`. Template orang lain bisa disalin ke desk sendiri (+ My desk).
- Baca & copy template terbuka untuk tim; ubah desk (foto/template) perlu password tim. Data disimpan di Supabase `gx_docs` (team-desk-hd / team-desk-am). Jangan simpan nomor HP / email customer di template.

## Update — traffic per jam & desk animasi
- **Helpdesk Report:** slide "After Sales Traffic by Hour" dan "Traffic per Minute" dipecah jadi **Customer Support Traffic by Hour** (tiket CS saja) dan **VIP Traffic by Hour** (tiket VIP Group saja). Snapshot di **History** (dulu "Riwayat") yang dibuka ulang otomatis memakai 2 slide ini. Tool History sekarang berbahasa Inggris.
- VIP Traffic by Hour butuh file VIP yang punya jam Created (export tiket). Kalau file VIP hanya berisi tanggal, slide menampilkan "Jam Created tidak tersedia".
- **Desk animasi:** tiap anggota punya ilustrasi meja kantor beranimasi (foto di kursi, layar mengetik, kopi berasap, tanaman bergoyang, jam berjalan, jendela siang/sore/malam sesuai jam). Item meja dipilih di **✎ Profile → Desk items** (window, clock, shelf, lamp, coffee, plant, headset, cat, photo frame, sticky notes). Badge oranye di monitor = jumlah task terbuka. Animasi otomatis mati kalau perangkat memakai setting "reduce motion".
- **Virtual Office (isometrik):** satu kantor 3D untuk Helpdesk, Account Manager, dan **SPV Room (Putri Izza)**. Avatar full-body (wajah = foto desk) duduk di mejanya, sesekali jalan ke pantry, printer, lounge, meeting room, atau mampir ke meja teman. Ada kucing kantor juga 🐱.
  - **☕ Break / 📅 Meeting / 💻 Working:** pilih nama di "I am", lalu klik status → avatar jalan ke sofa lounge / kursi meeting dan tetap di sana sampai kembali Working (otomatis kembali setelah 4 jam). Status terlihat oleh semua (disimpan di board tim).
  - **Putri Izza (SPV):** pilih "⭐ Putri Izza (SPV)" di "I am". Status & desk SPV hanya bisa diubah kalau sudah login SPV. Foto SPV di-upload dari desk SPV di Dashboard Helpdesk.
  - Warna garis meja: hijau = clear, oranye = ada task, merah = overdue, emas = SPV. Barang di meja (kopi, tanaman, lampu, kucing, frame, headset) mengikuti Desk items di Profile. ⏸ Pause menghentikan jalan-jalan.

- **Traffic per Minute** juga dipisah: **Customer Support Traffic per Minute** dan **VIP Traffic per Minute**. Tile pertama = **Total case** periode (sama dengan total di Overview), bukan gabungan CS+VIP lagi.


## Halaman Login (Helpdesk Workspace)
- Begitu `GX_MEMBER_DEFAULT_PASSWORD` diisi, membuka **helpdeskreport.vercel.app** (Beranda) atau Dashboard Helpdesk / AM langsung diarahkan ke halaman **/login**.
- Tim: username = **nickname** (mis. Sita, Bagas) + password. Login pertama → langsung diminta ganti password.
- SPV: username **putri** (atau **spv** / **tri.retno**) + password dashboard SPV (`GX_DASH_PASSWORD`).
- Tombol **Logout** ada di kanan atas Beranda dan Dashboard tim. Knowledge Base & link viewer report tetap bisa dibuka tanpa login.

## Login per orang (Dashboard Helpdesk / AM & Virtual Office)
- Tiap anggota login pakai **nickname** (sesuai daftar 👥 Team, mis. Sita / Bagas; nama lengkap juga bisa) + password. Kalau ada nickname kembar, pakai nama lengkap. Password awal diisi SPV di **Vercel → Settings → Environment Variables → `GX_MEMBER_DEFAULT_PASSWORD`** (isi dengan password awal yang sudah kamu tentukan), lalu **Redeploy**. Password ini tidak ditulis di kode/ZIP.
- Login pertama kali → muncul "Ganti password awal". Ganti kapan saja lewat tombol **🔑 Password**. Password baru disimpan sebagai hash (scrypt) di Supabase `gx_docs` `member-auth`.
- Lupa password → SPV (login SPV) buka **👥 Team → Reset password** → kembali ke password awal.
- Setelah login: task/notes tercatat atas nama orang itu, status ☕ Break / 📅 Meeting hanya bisa diubah pemiliknya, dan **desk hanya bisa dikustom pemiliknya** (SPV & password tim tetap bisa semua).
- Virtual Office: avatarmu bisa dijalankan — klik lantai untuk jalan ke sana, atau klik peta lalu pakai tombol panah keyboard (↑ ↓ ← →). Tombol **🪑 Ke meja** untuk kembali. Kontrol peta (panah + zoom) ada di pojok kanan bawah.
- Desk → **🎨 Customize**: warna meja (oak/walnut/white/black/pink), warna kursi, layar (2 monitor / 1 monitor / laptop), dan barang di meja (kopi, tanaman, buku, piala, bebek karet, dll).
- Kalau `GX_MEMBER_DEFAULT_PASSWORD` belum diisi, dashboard tetap jalan seperti sebelumnya (pilih nama di "I am").

## Knowledge Base ⟳ Sinkronkan (dari halaman Notion publik — tanpa token)
- Sumber: halaman Notion yang sudah **Publish to web** — https://melon-lime-e28.notion.site/Customer-Service-Division-Information-GlobalXtreme-47b6a98d6f6347c5893df56334d34b25 (bisa diganti dengan env opsional `NOTION_PUBLIC_URL`). **Tidak perlu NOTION_TOKEN / integration.**
- Server membaca halaman publik + semua sub-halaman (judul, poin, checklist, toggle, callout, tabel, database, kolom, gambar, video, embed seperti Figma Site / Google Docs, dan semua link), lalu menyimpannya sebagai cache di Supabase `gx_docs` `kb-notion`.
- **Cache & refresh:** KB otomatis mengambil update saat dibuka (maks. 3 jam sekali). Tombol **⟳ Sinkronkan** untuk refresh manual (login SPV / password tim). Hanya halaman yang berubah yang diambil ulang. Halaman yang dihapus / tidak dipublikasikan lagi ikut hilang dari KB.
- **Pencarian:** kotak cari di KB mencari judul **dan isi lengkap** semua halaman (`/api/todo?kb=search&q=…`).
- Halaman baru di Notion otomatis jadi materi baru. SPV tetap bisa ubah judul, kategori, ringkasan & soal quiz per materi (✎ Edit); isi materi diubah di Notion.
- Catatan: pembacaan memakai endpoint yang sama dengan website notion.site (bukan API resmi). Kalau suatu saat Notion mengubahnya dan sinkron gagal, KB tetap menampilkan cache terakhir.

## Virtual Office 3D
- Default tampil **3D 360°**: drag untuk memutar, Ctrl + scroll / pinch untuk zoom, tombol ⟲ ⟳ untuk putar 45°, panah untuk geser, **🌀 Vibe mode** untuk auto-rotate, **📍 Me** untuk fokus ke avatarmu. Tombol **🗺 2D** untuk kembali ke tampilan isometrik (pilihan tersimpan per browser). Kalau perangkat tidak mendukung 3D (WebGL), otomatis 2D.
- 3D memakai three.js dari CDN (cdnjs / jsdelivr).

## Helpdesk Report — History Weekly & Monthly
- Jenis report **otomatis terbaca dari periode data yang di-import**: periode ≤ 10 hari = **📅 Weekly report**, lebih dari itu = **🗓 Monthly report** (masih bisa diganti manual sebelum Save now). Tidak ada kategori "Other" — snapshot lama ikut diklasifikasi dari tanggal di judulnya. Daftar dipisah per tab Weekly / Monthly / All.
- **⟳ Update** di daftar = ganti isi snapshot itu dengan report saat ini. **ID & link viewer tetap sama**, jadi orang yang membuka link langsung melihat versi terbaru.
- Saat membuka snapshot (bar kuning) lalu mengubah sesuatu → **⟳ Save changes to this snapshot**.
- Save dengan judul (jenis + periode) yang sudah ada → ditawarkan untuk memperbarui, bukan membuat duplikat. Selesai Present juga otomatis memperbarui snapshot periode yang sama.

## Helpdesk Report — History lebih cepat
- Link snapshot (`?view=1&snap=…`) langsung membuka snapshot tanpa mengunduh data terbaru dulu. Snapshot di-cache di browser (12 terakhir) dan di CDN Vercel, jadi dibuka kedua kalinya hampir instan.

## Quiz — Bank soal & refresh
- Quiz → (login SPV) **📝 Bank soal**: pilih set, cari, **✎ edit**, **🗑 hapus**, **+ Soal baru** (bisa untuk halaman Notion baru yang belum punya soal). Tersimpan di Knowledge Base, langsung dipakai latihan & sesi live baru.
- **↻ Refresh soal** di Bank soal = muat ulang soal terbaru. Di halaman sesi live, **↻ Refresh soal** mengganti soal sesi itu dengan soal terbaru (selama belum ada peserta yang mengerjakan).

## Update — History restore, status, templates board, transfer
- **Bug History hilang sudah diperbaiki.** Update snapshot otomatis dulu membuat salinan sementara yang ikut terhapus oleh pembersihan auto-save. Sekarang salinan sementara disimpan sebagai non-auto lalu dihapus setelah update. Snapshot yang hilang sudah dipulihkan dari cache browser (#33 Weekly 09–15 Nov 2026, #34 Oktober 2026 versi 7 Nov).
- **Nama Monthly Report**: kalau rentangnya tanggal 1 sampai akhir bulan, judulnya otomatis "Oktober 2026", "September 2026", dst.
- **Loading lebih cepat**: halaman cek `?meta=1` dulu; data hanya diunduh kalau ada import baru. Snapshot & data terbaru di-cache CDN per versi.
- **Status**: Locked in, On break, In a meeting, Excused (izin), Sick, On leave (cuti). SPV bisa klik desk siapa pun untuk ganti status/profil. Excused/Sick/On leave berlaku sampai akhir hari itu (avatar tidak tampil di office).
- **Templates board**: semua template tampil sebagai sticky note (seperti Quick Notes) — filter per orang, search, Copy, edit.
- **Transfer subdivisi** (SPV): buka desk → "🔁 Pindah ke …". Orangnya pindah roster, desk/template/foto ikut, task & catatan lama tetap ada di board asal dan tetap terlihat di desk-nya.
- **No. tiket di Repeat Complaint** memakai nomor TCK-… dari export Trouble Ticket. Ticket ID GX-CSC tampil lengkap di tabel detail tiket AFR.
- **Urutan Top 3 Repeat Complaint**: Weekly (≤10 hari) → tiket terbaru dulu lalu terbanyak; Monthly → repeat terbanyak. Pilihan manual Top 3 tetap diprioritaskan.
- **Arrival Time** tidak dihitung sebagai repeat complaint (CS & VIP), walaupun aturan problem yang dikeluarkan sudah pernah diubah.
- **Top issue categories → "Other"**: kalau "Other" masuk ranking, highlights otomatis menampilkan rincian singkatnya (kategori terbanyak + tema isi tiket dari kata kunci deskripsi), di slide CS dan VIP.

## Knowledge Base & Quiz — Internet Package, Basic Knowledge, Organisasi GX
- **Internet Package** (Notion: Basic Knowledge → Service Plans) jadi materi rapi + **set quiz terpisah** (33 soal): Lite, Lite+, Signature, DIA, Intracity, SLA, Priority Service Scoring. Isinya tetap ikut Notion saat ⟳ Sinkronkan.
- **TMRW Labs** & **Transvision TV** (sebelumnya halaman Notion mentah tanpa quiz) sekarang materi rapi di kategori Teknis, masing-masing dengan quiz.
- **Organisasi GX** (set quiz terpisah, 28 soal) disimpan di **database** (doc `knowledge-base` → materi tambahan), dari slide *Divisi GX* + **CSO Workspace → Organizational Chart** + update: Pak Angga 3 sub divisi (Aktivasi, Regular, Dismantle), Head Legal 2 orang (Bapak Artis & Surya Sugiana, S.H.). Update kalau ada perubahan PIC/agent lewat **Edit** di materi tsb — tidak perlu deploy.
- CSO Workspace & Google Slides butuh login kantor, jadi tidak bisa di-crawl otomatis dari server; Notion publik tetap sinkron otomatis.
- Kategori baru dari kode sekarang selalu muncul walaupun daftar kategori pernah disimpan di database.

## Update 25 Nov 2026 — Directory archive, KB, Quiz podium
- **Helpdesk Employee Directory**: Edit → *Employment status* = Active / **Resigned** / **Cut** / **End of Contract** (+ last working day). Yang keluar otomatis pindah ke **🗄 Archived** di bawah grid, tidak muncul di reminder ulang tahun/kontrak, tapi datanya tetap ada. Helpdesk Performance Report tidak terpengaruh (data per periode tetap utuh). Status disimpan di `contract_history` (tidak perlu migrasi tabel). Bisa diaktifkan lagi kapan saja.
- **Observation** (KB): 10 poin Helpdesk & 10 poin AM disamakan dengan Helpdesk Performance Report Q3 2026 + 12 soal quiz.
- **TMRW Labs** jadi set quiz sendiri (36 soal, 3 materi): Product Knowledge, Customer Journey & Operational Flow, FAQ Dashboard — dari Notion + TMRW Labs Onboarding Guide (figma site).
- **BOD/DIA/Intracity** diperbarui sesuai Notion terbaru (BOD Intracity akumulasi 3 hari, CNI unlimited, approval PIC Intracity → Head Sales) + 15 soal.
- **Basic Technical Knowledge**: animasi interaktif **ISP side vs Customer side** (klik perangkat, simulasi FO putus vs UTP lepas) + 16 soal.
- **TV Transvision**: 2 halaman Notion (Add-On + Troubleshooting) digabung jadi 1 materi + 12 soal.
- Materi di atas tampil versi rapi; **versi lengkap Notion** (selalu terbaru setelah ⟳ Sinkronkan) bisa dibuka di bagian bawah materi.
- **Organisasi GX**: quiz di database ditambah jadi 48 soal (head & jobdesk semua divisi + org chart CSO).
- **Quiz — Podium Kemenangan** Top 3 (animasi + confetti) di layar host & hasil peserta; tombol **🏆 Podium** layar penuh untuk diproyeksikan, dan otomatis muncul saat sesi ditutup.
- **Quiz tanpa password**: siapa pun yang buka Knowledge Base bisa latihan & ikut live quiz (cukup PIN + nama). Membuat/menutup sesi, approve peserta & edit bank soal tetap khusus login SPV. Anggota yang login dengan username juga bisa buka dashboard VIP tanpa password tim.
- **Live quiz — pantau progres**: di layar host ada *Progres live* (berapa % selesai) dan tiap peserta yang sedang mengerjakan tampil "Soal 7/33 · 5 benar · 3.200 poin" (diperbarui tiap 3 detik; ada tanda "diam X mnt" bila lama tidak menjawab). Skor dihitung server dan hanya terlihat SPV.
- **Podium otomatis** muncul begitu semua peserta selesai (juga saat Tutup sesi / tombol 🏆 Podium).
- **📖 Bahas soal**: satu soal per layar — daftar **siapa yang salah (beserta jawaban yang dipilih / tidak menjawab)** dan siapa yang benar, jumlah peserta per pilihan jawaban, kunci & penjelasan, opsi tampilkan nama, nomor soal merah = <50% benar; navigasi ← → di keyboard; di soal terakhir lanjut ke podium.
- **Virtual Office — foto profil bebas**: Desk → 📷 Profile photo / 🎨 Customize → Upload photo. Foto hanya untuk dashboard tim & Virtual Office (avatar 2D/3D), **tidak mengubah Helpdesk Directory**. SPV bisa mengganti foto siapa pun.
- **⚡ Live scoreboard (ala Kahoot)**: di layar host semua peserta diurutkan berdasarkan skor sementara; posisi bergeser beranimasi saat saling salip (▲/▼ jumlah naik-turun), skor berjalan naik, juara sementara ditandai emas. Tombol **📺 Layar penuh** untuk diproyeksikan — ikut update tiap 3 detik.

## Update 27 Nov 2026
- **Quiz — avatar animasi & musik**: peserta memilih 1 dari 24 avatar animasi saat daftar (tampil di lobby, leaderboard, live scoreboard & podium). Musik tegang (disintesis di browser, tanpa file) selama mengerjakan; makin cepat di 5 detik terakhir; ada tombol 🔇/🎵. Host juga bisa menyalakan musik di layar proyektor.
- **Live scoreboard + podium sementara**: progres live sekarang menampilkan podium Top 3 yang ikut bergeser saat saling salip (juga di layar penuh).
- **Gentle Reminder 🔔**: anggota yang punya task lewat due date otomatis dapat popup kucing SPV membunyikan lonceng + daftar task overdue saat membuka dashboard (bisa "Ingatkan 1 jam lagi"). Desk menampilkan badge "⏰ n overdue"; SPV bisa klik **🔔 Gentle Reminder** di desk untuk mengirim reminder (masuk catatan orangnya).
- **Task bulanan "Update Recap Billing — <klien>"** (section Monthly, due 25 Nov 2026, High) dibagi rata ke AM saja: Bagas 4, Desi 4, Sevia 4. SPV bisa edit task tim langsung dari dashboard (**✎ Edit**: judul, PIC, due date, prioritas, catatan). *Copy bulan* sekarang tidak bentrok: task yang sudah ada di bulan tujuan dilewati.
- **Jadwal roster**: Desk → **📅 Jadwalkan** (pindah tim / archive pada tanggal tertentu) dan **🗄 Archive** (langsung). Sudah dijadwalkan 1 Des 2026: Bagas → archive (pindah ke CC), Sita → Account Manager. Berjalan otomatis saat dashboard dibuka pada/after tanggal itu; riwayat task & catatan tetap ada.
- **Helpdesk Directory**: status baru **Transferred (pindah divisi)**; *last working day* di masa depan = tetap aktif sampai tanggal itu lalu otomatis masuk Archived.
- **Management Report** didesain ulang untuk presentasi C-level: slide 16:9 yang selalu muat (tidak scroll), cover navy, executive summary dengan headline + 4 KPI, bulan berjalan ditandai MTD (tidak dihitung gagal), slide bulanan ringkas (Delivered / Not completed, maks 7 + "n more"), takeaways + next focus.
- **Templates AM/Helpdesk** bergaya iOS: kartu putih, teks dalam bubble, search & segmented control ala iOS, tombol Copy biru (berubah hijau "Copied").

- **Management Report**: judul task yang punya link sekarang bisa diklik (langsung ke hasil kerja), semua link tampil sebagai ikon, dan "+n more" bisa diklik untuk menampilkan semua task.
- Bubble template mengikuti tema (terang/gelap) — teks selalu terbaca.

## Update 27 Nov 2026 (2)
- **Reminder overdue di atas dashboard**: anggota yang punya task lewat due date melihat banner *Reminder* di bagian atas dashboard-nya sendiri, dengan kucing abu (British shorthair, mata hijau, kalung lonceng kuning) yang mondar-mandir dan sesekali mengayunkan pecut. Banner hilang otomatis kalau semua task overdue sudah selesai. Putri melihat ringkasan "Overdue in this team" per orang. Popup Gentle Reminder juga memakai kucing abu yang sama.
- Label nama sekarang **Putri Izza** (tanpa "SPV"); legend Virtual Office tanpa emoji; ruang di Virtual Office bernama "PUTRI IZZA".
- **Semua tools dalam bahasa Inggris**: Team Dashboard (HD/AM), Personal To-Do List & Management (/spv), halaman menu, login, Quiz, Directory, VIP. Variabel template sekarang `{name}`, `{agent}`, `{date}` (`{nama}`/`{tanggal}` lama tetap berfungsi). Isi materi Knowledge Base, Helpdesk Report & Performance Report tidak diubah.
- **Ctrl+B / ⌘+B = bold** di semua kolom remarks/notes (dashboard tim, to-do list) dan Kendala/Action/Notes di Repeat Complaint (Helpdesk Report). Teks ditulis sebagai `**teks**` dan tampil tebal; tekan lagi untuk membatalkan.

## Update 28 Nov 2026
- **Kucing abu di Virtual Office**: kucing office sekarang kucing abu (mata hijau, lonceng kuning). Kalau ada orang yang punya task lewat due date, kucingnya jalan ke meja orang itu, mengayunkan pecut ("CTAK!") dan muncul kartu reminder di atas kepalanya (nama, jumlah overdue, judul task + due date + berapa hari telat). Semua yang overdue juga punya label merah "⏰ n overdue" di atas namanya. Jalan di mode 2D dan 3D; kalau tidak ada yang overdue, kucingnya jalan-jalan biasa.
- **Management Report — pilihan cover**: default sekarang **Clean white**; di atas slide ada "Cover style" dengan 5 pilihan (Clean white, Navy, Split yellow, Gold, Black). Klik salah satu → cover langsung berubah, disimpan online (doc `mr-cover`) dan ikut tampil di viewer link.
- **Bold langsung kelihatan (WYSIWYG)**: kolom Kendala/Action/Notes di Repeat Complaint, remarks/notes di dashboard tim & to-do list sekarang memakai editor kecil (`rte.js`): Ctrl+B / ⌘+B langsung menebalkan teks di kolomnya (bukan tanda bintang). Data tetap disimpan sebagai `**teks**`, jadi semua penyimpanan lama tetap jalan.
- **Viewer link Helpdesk Report**: kartu Repeat Complaint di mode viewer (`?view=1`) sekarang menampilkan tanggal, nomor tiket, problem, dan WO (sebelumnya ikut tersembunyi bersama kolom edit).

## Update 30 Nov 2026
- **Halaman menu utama gaya iOS**: layout tetap sama (kartu di tengah, ikon kuning), tapi sekarang latar abu lembut ala iOS, kartu rounded tanpa garis tepi, ikon "app icon" kuning, filter jadi segmented control, search dengan ikon, header blur, efek hover/tekan halus, dan sapaan "Good morning/afternoon, <nama>". Dark mode ikut iOS (hitam + kartu abu gelap).
- **Quiz Part 1 / Part 2**: saat membuat live quiz, pilih "Part 1" atau "Part 2" di *Number of questions* — set soal dibagi 2 secara tetap (mis. Info Helpdesk 51 soal → 26 + 25), jadi 2 sesi menutup semua soal tanpa dobel.
- Soal Administrasi diganti: target harian & aturan 7 hari follow up blokir, serta DCR cashier → diganti soal isi pesan follow up blokir, bukti bayar, dan nomor ticket proforma. Soal "siapa PIC" INV VIP di Info Helpdesk diganti soal sheet Reminder Bill 25 & lokasi link-nya. Jumlah soal tetap (Info Helpdesk 51, Administrasi 48).
- **Personal To-Do List**: Weekly Task tidak dianggap rutin lagi (label "Varies per month") dan tidak ikut disalin oleh tombol *Copy routine tasks*. Daily, Monthly & Pak Ferre berlabel "Routine".
- **Task pribadi tidak masuk Management Report**: task dengan kategori *Pribadi* (juga *Private*/*Personal*, huruf besar/kecil bebas) — termasuk semua One-off pribadi — selalu dikeluarkan dari report dan dari angka completion-nya.
- **Customer Visit Report (Dashboard Helpdesk & AM)**: kartu "Customer Visit Report" → paste detail hasil kunjungan teknisi (format LOCATION ID / CIRCUIT ID / ACCOUNT NAME / ADDRESS / Status / Kendala / Penanganan & Hasil / Kebutuhan Perangkat / Kesimpulan) → *Fill the report* mengisi kolom otomatis → semua kolom bisa diedit → pilih gaya (Clean / GX Yellow / Navy) dan bahasa label (Bahasa / English) → **Download PNG** atau **Copy image** (langsung paste ke WhatsApp). File: `visit-report.js`. Tidak ada data customer yang disimpan.
- **Kucing mecut terus sampai di-update**: di Virtual Office kucing abu sekarang diam di meja orang yang overdue dan terus mecut ("CTAK! CTAK!") dengan kartu reminder di atas kepalanya — baru berhenti setelah task overdue-nya di-update (selesai / due date diganti). Kalau ada beberapa orang overdue, kucingnya bergiliran (±12 detik per orang), tidak jalan-jalan sampai semua beres.
- **Penting saat deploy**: `rte.js` dan `visit-report.js` sekarang terdaftar di `vercel.json` (builds `@vercel/static`). Sebelumnya belum terdaftar, jadi di Vercel file itu tidak ikut ter-serve → tombol *Create report* tidak jalan dan Ctrl+B belum WYSIWYG. Pastikan `vercel.json`, `rte.js`, `visit-report.js` ikut di-push.
- Tombol **📋 Copy blank template** di Customer Visit Report: menyalin format kosong untuk dibagikan ke tim/teknisi.
- **Visit Report v2**: kotak draft langsung berisi template (tim tinggal isi, atau *Clear* lalu paste draft sendiri). Draft dibaca otomatis saat diketik/di-paste — label fleksibel (Nama/Account Name, UID/Location ID, Keluhan/Kendala, Tindakan/Penanganan, dll.), bullet tanpa label jadi langkah, baris lain (mis. "Speedtest: 98 Mbps") masuk **Catatan**, dan ada info bagian yang masih kosong. Baru: **Rincian Biaya** (tabel Item/Qty/Harga/Subtotal + Total otomatis; format bebas: `HG5013 | 1 | 450000`, `Router x2 Rp 350rb`, `Kabel LAN 20 meter @ Rp 5.000`, `Diskon: Rp 50.000`). *Prepared by* memakai nama lengkap (Putri: Tri Retno Izza Pramusthi).
- Visit Report: kalimat pembuka selalu baku ("Berikut hasil pengecekan teknisi kami:" / EN), sapaan santai di draft (Halo kak, Selamat siang, Terima kasih kak, dll.) otomatis dibuang.
- Visit Report: tanpa kalimat sapaan sama sekali — di bawah header hanya label STATUS + badge; footer hanya 'Disiapkan oleh <nama lengkap>' + GlobalXtreme Customer Support.
- Visit Report: detail pelanggan di gambar otomatis disamarkan dengan * (Location ID, nama, nama jalan & nomor rumah; kecamatan/kabupaten tetap terlihat). Bisa dimatikan lewat centang *Hide customer details with \**. Kolom isian tetap berisi data lengkap.

## Update 1 Dec 2026
- **Kucing overdue jalan walau office di-Pause**: sebelumnya kucing ikut berhenti kalau Virtual Office di-*Pause* (tersimpan per browser) atau perangkat memakai *Reduce motion* — jadi di beberapa layar kucingnya diam. Sekarang selama ada yang overdue, kucing tetap jalan ke meja orangnya dan mecut sampai di-update (orang lain tetap diam kalau di-Pause).
- **Helpdesk Report — total case termasuk AI**: total case Customer Support (VIP No) dan VIP (VIP Yes) = semua case di data, termasuk yang Handle By AI (DotAI) → tampil sebagai tim **AI** di Handling Team Distribution, resolution, No Response, dll. Aturan **AFR tidak diubah** (tetap seperti sebelumnya: semua tiket periode, first take AI tidak dihitung). Monitor By / Reporter DotAI tetap tidak dihitung.
- **Balancing Unassigned**: "Unassigned" sekarang hanya kasus yang memang belum ada Handle By. Kasus yang ada handler tapi Sub Division kosong diisi dari sub division agent itu di data, lalu dari roster Dashboard Helpdesk/AM (mis. Ali Hasbi Ashsidiqi → Helpdesk); sisanya "Other". Jumlah per tim tetap = total kasus.
- **No Response**: breakdown BC2 + After Connected = total No Response (cocok dengan jumlah per tim, termasuk tim AI).
- **Visit Report**: kolom **No. Work Order** (No. tiket GX-CSC/TCK tidak dipakai — otomatis dibuang). Draft yang tidak sesuai template (tanpa label, urutan acak, sapaan, biaya dalam satu baris) dikenali otomatis — ID pelanggan, Circuit ID, tiket GX-CSC/TCK, WO, alamat (Jl./Gg./Kec./Kab.), kendala, langkah teknisi, kebutuhan perangkat, biaya, kesimpulan — lalu **draft dirapikan otomatis ke format template** saat di-paste atau klik *Tidy & fill*.
- **Dashboard dibuka langsung dengan data terbaru**: tidak lagi menampilkan roster/data lama bawaan; selama data terbaru dimuat tampil "Loading the latest data…" + placeholder, lalu langsung tampil data terbaru.
- **Message Templates**: di dashboard hanya tombol per anggota tim (+ Everyone). Klik nama → terbuka halaman tersendiri berisi kumpulan template orang itu dengan tampilan kartu yang sama seperti sebelumnya (Copy / Edit / Delete, chip pindah orang, search, + New). ‹ Dashboard / Back / Esc untuk kembali. Template tidak tampil di bawah dashboard.
- Visit Report: kapitalisasi otomatis dirapikan (awal kalimat huruf besar + titik, nama & alamat Title Case, singkatan alamat Jl./Gg./No./Kec./Kab., istilah WiFi/ONT/LAN/HG…/Mbps/dBm/Rp).
- **Notifikasi di atas (lonceng 🔔)**: di header dashboard ada lonceng dengan badge jumlah notifikasi baru. Isi untuk anggota: task overdue (merah, dengan kucing abu), due hari ini/besok, task baru, balasan Putri Izza, note untuk dia. Untuk Putri: siapa saja yang overdue, task "For your review", note masuk. Klik item → lompat ke bagiannya. Banner reminder di tengah dashboard diganti lonceng ini (kucing di Virtual Office tetap mecut).
- **Task tim per bagian seperti To-Do List Putri**: Daily Task (Routine), Weekly Task (Varies per month), Monthly Task (Routine), plus Pak Ferre / One-off / Other bila ada; task Done dilipat per bagian.
- **Message Templates**: folder hanya per anggota tim (tanpa Everyone & Putri Izza).
- **Visit Report**: nama teknisi tidak dipakai (tidak ada di form, template, maupun gambar).
- **Tampilan task tim = To-Do List Putri**: Daily / Weekly / Monthly (dan Pak Ferre / One-off / Other bila ada) tampil sebagai tabel seperti Personal To-Do List (Category, Task, Priority, Status, Assign, Due, Remarks). Status bisa diganti langsung di tabel; klik baris → detail + note/update untuk SPV. Task dari sesama tim juga tabel (Task, Status, For, From, Due, Note).
- **Reminder overdue tetap** berupa banner + kucing di atas Virtual Office (seperti sebelumnya). **Lonceng 🔔** sekarang untuk: task dari sesama tim, note masuk (untuk dia / seluruh tim, 30 hari terakhir), task baru & due hari ini/besok, balasan Putri Izza. Klik note/task di lonceng → terbuka detailnya.
- **Daftar Notes di bawah dashboard dihapus** — kirim note lewat tombol **✉ Write note** (pilih tujuan), penerima melihatnya di lonceng.
- **Ulang tahun & tema musiman (season.js)** di Home, Dashboard Helpdesk/AM, Dashboard VIP, Personal To-Do List:
  - Yang ulang tahun hari ini (dari Employee Directory, karyawan aktif) → banner ucapan di paling atas dashboard seharian + confetti singkat (±2 detik) saat halaman dibuka. Kalau yang buka orangnya sendiri, ucapannya personal. Banner bisa ditutup ✕ (untuk hari itu).
  - Endpoint publik `/api/employees?bday=1` hanya mengembalikan **nama** yang ulang tahun hari ini — tanpa tanggal lahir/umur/data lain. Data directory lainnya tetap terkunci.
  - Tema hari raya muncul **hanya pada tanggalnya** (WITA), sama di semua dashboard: Tahun Baru 1 Jan, 17 Agustus, Halloween 31 Okt, Natal 25 Des (tiap tahun); Galungan & Kuningan otomatis (siklus Pawukon 210 hari); Imlek, Nyepi, Idul Fitri, Paskah, Idul Adha, Waisak, Tahun Baru Islam, Maulid, Isra Mi'raj dari SKB 3 Menteri 2027 (tabel `DATED` di `season.js` — tambahkan tanggal tahun berikutnya kalau SKB-nya sudah terbit). Preview tema: tambahkan `?theme-preview=fitri` (christmas, nyepi, galungan, imlek, dll.).
  - Animasi mati otomatis kalau perangkat pakai Reduce motion.
- **Customer Visit Report**: paragraf Kendala, langkah Penanganan, Catatan, dan Kesimpulan di gambar sekarang rata kanan-kiri (justify); baris terakhir tiap paragraf tetap rata kiri.
- **Daily update (dashboard Helpdesk & AM)**: di daily task "AM / Helpdesk – Daily Operations" ada tombol **✍ Today's update** dan **💬 Updates**. Isi singkat: ✅ apa yang dikerjakan (tombol cepat "All good today ✓"), ⚠ struggle/blocker, 🤝 hand over. **Send to** berupa ceklis: ☑ Putri Izza (selalu) · ☐ Whole team · ☐ @teman (otomatis tercentang kalau ditulis @nama). Masuk ke 🔔 penerima + inbox Personal To-Do List. Setiap update punya **komentar**; komentar masuk ke 🔔 penulis, yang di-mention, dan Putri. Disimpan di board tim (`eos`, op `eos.add / eos.cmt / eos.seen / eos.del`).
- **Dashboard tim (dibuka SPV)**: filter "Mine" untuk SPV menampilkan semua task tim. Task rutin (Daily / Monthly / Pak Ferre) yang sudah ada di bulan baru menyembunyikan salinan bulan lalu, jadi assignment Desember tidak bercampur dengan November.
- **Personal To-Do List** selalu dibuka di bulan berjalan (bulan yang dipilih hanya diingat selama tab terbuka).
- **RFO Report (khusus dashboard AM)** — `rfo-report.js`: surat RFO sesuai template GlobalXtreme (A4). Paste detail atau isi field (CID 9 digit di atas Location ID; Location ID otomatis disensor * di surat, bisa dimatikan); Penyebab & Tindakan ada pilihan (bisa ketik sendiri); durasi dihitung otomatis dari Tanggal Konfirmasi (saat LOS dikonfirmasi di WAG) → Tanggal Up (teknisi check-out di IDS). Centang **Reschedule requested by customer (CNI only)** → label jadi "Tanggal Kunjungan", durasi = repair time, dan Catatan reschedule otomatis (bisa diedit). Bahasa/English, Download PDF / PNG / Copy image. Tidak menyimpan data apa pun.
- **Dashboard tim**: section *Weekly Task* dihapus → diganti **One-time Task** (urutan: Daily · One-time · Monthly). Task lama yang section-nya WEEKLY ikut tampil di One-time.
- **RFO Report**: kotak template yang bisa di-copy (📋 Copy blank template) untuk tim, paste draft apa pun → otomatis dirapikan ke template (✨ Tidy & fill). **Catatan** sekarang pilihan: No note · Reschedule (CNI only) · Akses terbatas · Menunggu material · Cuaca · Gangguan area · Tulis sendiri — teks catatan tetap bisa diedit. Di template cukup tulis `Catatan: Reschedule / Akses / Material / Cuaca / Massal`. Watermark surat memakai logo GlobalXtreme (lingkaran hitam + irisan kuning, versi pudar).
- **Personal To-Do List**: tetap punya **Weekly Task** (Daily · Weekly · Monthly · Pak Ferre · One-time Task). Weekly & one-time tidak ikut "Copy routine tasks". (Hanya dashboard tim yang tanpa Weekly.)
- **Dashboard tim buka instan**: data terakhir yang pernah dimuat di browser itu ditampilkan langsung (cache saja, maks. 14 hari), lalu diganti otomatis dengan data live begitu server menjawab — tidak ada lagi "Loading the latest data…". Kunjungan pertama di perangkat baru: tunggu maks. 3,5 detik tanpa spinner.
- **Customer Visit Report – preview template**: sebelum draft diisi, panel kanan menampilkan contoh tampilan laporan dengan placeholder ([Location ID], [Kendala pelanggan], dst.) mengikuti gaya & bahasa yang dipilih. Begitu draft diisi, preview langsung berganti ke laporan asli. Download/Copy hanya aktif setelah ada isi.
- **RFO – Foto Kejadian (wajib 1 foto)**: pilih foto (📷 Choose photo) atau paste gambar (Ctrl/⌘+V) di jendela RFO. PDF jadi **2 halaman**: halaman 1 surat RFO sesuai template, halaman 2 **Lampiran — Foto Kejadian** (kop yang sama, CID / Lokasi Gangguan / Penyebab / Tindakan, foto besar + caption). PNG & Copy image = dua halaman disusun atas-bawah. Download/Copy baru aktif setelah foto ada. Foto tidak disimpan ke mana pun.
- **Status task baru (Personal To-Do, dashboard Helpdesk & AM)**: Not started · **Hold** · In progress · Done. "Hold" disimpan sebagai nilai `PLAN` di database (tidak perlu ubah skema) — task lama berstatus Plan otomatis tampil sebagai Hold, termasuk di Management Report. Task berstatus Hold tidak dianggap overdue (kucing tidak mecut).
- **RFO – desain Modern** (default) + **Classic (template)**: Modern = header dengan logo & judul "RFO Report", strip info (Nomor Kunjungan · Tanggal · CID), kartu Informasi Pelanggan, Detail Gangguan dengan timeline (konfirmasi/kunjungan → durasi → layanan normal), catatan kuning, halaman 2 Lampiran foto. Pilih di tombol Modern / Classic di atas preview.
- **RFO – download per bahasa**: tombol **⬇ PDF Bahasa** dan **⬇ PDF English** — masing-masing PDF 2 halaman (surat + lampiran foto), nama file `RFO_<CID>_ID.pdf` / `_EN.pdf`. Catatan preset (Reschedule, Akses, dll.) otomatis ikut diterjemahkan.
- **RFO – desain Corporate** (opsi ketiga): kop navy dengan logo, tabel resmi bergaris (Informasi Pelanggan & Detail Gangguan), footer navy; halaman 2 Lampiran dengan bingkai foto. Semua paragraf & catatan rata kanan-kiri di ketiga desain.
- **RFO Modern – versi clear**: latar semua putih (kotak pakai garis tipis, bukan abu-abu), teks lebih gelap, ukuran font diperbesar (isi 22px, label 15px).
- **RFO – desain Formal (putih)**: versi Corporate tanpa biru — kop putih dengan logo, garis hitam + aksen kuning, tabel bergaris tipis putih, font lebih besar (isi 21–22px). Pilihan desain: Modern · Formal · Classic (template).
- **RFO default = Classic (template)** — tetap 2 halaman (surat + Lampiran Foto Kejadian), catatan rata kanan-kiri. Modern & Formal tetap bisa dipilih.
- **Shift Schedule (halaman sendiri: /schedule, kartu di Home)**: tidak lagi di dalam dashboard Helpdesk & AM. Halaman ini menampilkan "On shift today" (siapa masuk shift apa hari ini + yang off), tabel **Week** / **Month** untuk Helpdesk dan Account Manager (atas–bawah), hari ini disorot, legenda kode shift + jamnya. Data diambil dari **CSO Workspace** lewat halaman **/shift-sync** (bookmark "GX Shift Sync", dijalankan di CSO Workspace dengan akun yang sedang login) dan **hanya bulan yang aktif** yang disimpan — setiap sync mengganti data bulan sebelumnya. Tidak ada password/token CSO yang disimpan; hanya nama, nickname, dan kode shift per tanggal (doc `team-shift-schedule`, endpoint `/api/todo?shift=1`, simpan hanya SPV).
- **Personal To-Do List — 📋 Copy from last month**: tombol selalu ada selama ada bulan sebelumnya. Muncul dialog untuk memilih bulan sumber dan task mana yang disalin (per section bisa centang semua; tombol cepat Routine only / All / None). Default: Daily, Monthly & Pak Ferre tercentang; Weekly & One-time bisa dipilih. Status kembali ke Not started, due date pindah ke tanggal yang sama di bulan ini, opsi "Clear remarks", dan task yang sudah ada di bulan ini dilewati.
- **Recap Reactivation (tab baru di Helpdesk Management /spv#react)**: pilih tahun (2026, 2027, …) dan bulan, isi daftar reaktivasi per bulan (Account / Partner, Description, Total Rp) — bisa ketik langsung atau **📋 Paste from sheet** (kolom Account ⇥ Description ⇥ Total). Grand total dihitung otomatis. **Save & update viewer** menyimpan ke doc `react-YYYY` (simpan hanya SPV). Link viewer tanpa login: **/reactivation?y=2026** (ringkasan setahun + grafik per bulan) dan **/reactivation?y=2026&m=07** (detail satu bulan), ada tombol Save as PDF. Data Mei–Juli 2026 sudah diisi dari Report Intracity (Figma) yang di-link dari report H1.
- **Due date + jam**: saat bikin/edit task (Personal To-Do, assign ke tim dari SPV, dan task antar anggota di dashboard Helpdesk/AM) ada kolom jam di sebelah tanggal (opsional). Tampil sebagai "25 Dec · 17:00" dan langsung merah (late) begitu jamnya lewat di hari H (WITA). Jam untuk task SPV disimpan di doc `task-due-time` (kolom `due` di tabel tetap tipe date, jadi tidak perlu ubah SQL); ikut tersalin di Copy from last month. Task tanpa jam tetap seperti biasa.
- **Template WhatsApp (desk Templates)**: Ctrl/⌘+B di kolom pesan template sekarang pakai format WhatsApp `*bold*` (bintang 1), spasi di pinggir seleksi otomatis ditaruh di luar bintang. Template lama yang masih `**bold**` otomatis jadi `*bold*` waktu dibuka/di-copy. Kolom notes/remarks lain tetap seperti sebelumnya.
- **🔔 Notifikasi di Home & Helpdesk Management**: lonceng di pojok kanan atas (`gx-bell.js`). Login SPV → task review, daily update, komentar & catatan dari tim HD/AM yang belum dilihat, plus personal to-do yang overdue / due hari ini / besok; klik → ke inbox di /spv. Login anggota tim → task dari teman/Putri, task tim yang due, mention, balasan Putri, catatan; klik → dashboard timnya. Badge merah hilang setelah lonceng dibuka (disimpan per browser). Halaman /spv sekarang punya tombol **⌂ Home**.
- **Improvements (tab di Helpdesk Management /spv#cr)**: dua board tiket untuk tim software — **GX Connect Improvement** (/spv#cr) dan **TMRW Labs Improvement** (/spv#cr-tmrw), pindah lewat tombol di atas board. Status sama dengan to-do list: **Not Started / Hold / In Progress / Done** (data lama Solved → Done, Plan → Not Started otomatis). **Priority**: High / Normal / Low (High tampil di list & diurutkan paling atas). Detail (Current · Request · Purpose), screenshot (upload/paste, otomatis dikecilkan), komentar. SPV bisa tambah/edit/status/priority/hapus. **🔗 Copy viewer link** per board → `/tickets?b=gx|tmrw&k=…` (tanpa login; key tiap board berbeda). **Viewer wajib isi nama dulu (Join)** sebelum bisa melihat tiket — nama tersimpan di browser mereka (bisa diganti lewat "Change name"). Viewer bisa komentar dengan **lampiran gambar** (📎 Attach Image atau paste), dan bisa **edit / hapus komentarnya sendiri** (komentar orang lain tidak bisa; ditandai "edited"). Kepemilikan komentar memakai ID acak per browser, tidak pernah dikirim balik ke viewer lain. SPV tetap bisa edit/hapus semua komentar dan melihat daftar "👥 Joined via link" di atas board. Komentar baru dari tim software muncul di 🔔. Data: doc `cr-board` (GX Connect, impor dari Google Doc: 39 tiket, 11 screenshot, 52 komentar) dan `cr-board-tmrw` (TMRW Labs: 10 tiket awal), gambar `cr-img-<id>`. Kolom detail & komentar (di dashboard SPV maupun viewer) memakai editor yang sama: Ctrl/⌘+B langsung tebal. Nomor di list urut 1, 2, 3 per grup status (tanpa #).
- **Kecepatan simpan**: (1) `vercel.json` sekarang `"regions": ["bom1"]` — fungsi server jalan di Mumbai, satu region dengan database Supabase *gxhelpdeskreport* (ap-south-1). Sebelumnya fungsi jalan di Washington (iad1) sehingga setiap akses database bolak-balik Asia–Amerika. (2) Pembacaan database yang bisa paralel dijalankan sekaligus (bulan + task + jam due, board + jadwal roster), dan simpan Improvements tidak membaca ulang board. (3) Tampilan instan: di Improvements, dashboard Helpdesk/AM (task, notes, daily update, handover) dan template/profil desk, perubahan langsung tampil lalu disimpan di belakang; kalau gagal tampilan dikembalikan dan muncul pesan "Not saved — …".
- **Templates — urutan & pin**: di folder template milik sendiri, tekan & tahan kartu ±0,35 detik lalu geser untuk mengatur urutan (di HP pakai ikon ⠿). 📌 = pin, template ter-pin selalu di paling atas (juga di folder Everyone). Urutan: pinned → urutan manual → paling sering di-copy. Tersimpan per orang di server (`tpl.pin`, `tpl.order`).
- **🤝 Handover for You** (dashboard Helpdesk/AM): kalau kamu di-@mention di *Today's update* teman, titipannya muncul di atas Daily Task di dashboard-mu (khusus yang login sebagai orang itu). Tombol **💬 Reply** (komentar) dan **✓ Done** (tandai sudah ditangani → hilang dari daftar; pengirim melihat "✓ Handover done by …" di update-nya). Otomatis hilang setelah 7 hari.
- **Virtual Office — profil & jadwal**: pilihan warna desk (28), meja (15 material/warna) dan kursi (16) lebih variatif. Avatar sekarang mengikuti **Shift Schedule** secara realtime (dicek tiap menit, jadwal di-refresh tiap 10 menit): di luar jam shift / hari libur → kursi kosong tanpa aktivitas, label 🌙 *Off shift*; masuk jam shift → avatar kembali & beraktivitas. Shift malam (mis. 22:00–07:00) dihitung lintas hari. Kalau jadwal orang itu tidak ada di Shift Schedule, tetap tampil seperti biasa. Status manual (break, meeting, izin, sick, cuti) tetap berlaku.
- **Arti kode shift** (Virtual Office & halaman Shift Schedule): `1` = ☀️ Shift Pagi · `CS2` = 🌤 Shift Siang · `1/2` = 🕘 Half Day · `CS1.5` = 🏢 Office Hour · `0` = 🌙 Day Off (kode lain memakai label dari CSO Workspace). Label avatar: "Desi · ☀️ Shift Pagi", "🌙 Bagas · Day Off", di luar jam shift "Off · Shift Siang 13:00".
- **⚡ GX Live Sync (break realtime dari PC Room Monitor)**: buka **/shift-sync** sebagai SPV → drag tombol **GX Live Sync** ke bookmarks bar → buka CSO Workspace (tab PC Room) dan klik bookmark itu; badge 🟢 muncul di pojok kanan bawah, biarkan tab itu terbuka. Tiap 30 detik status HD & AM dikirim (di PC / ☕ break / check out — dihitung dari `pc_checkins` + `pc_checkin_log` hari ini) dan jadwal shift bulan aktif tiap 30 menit. Virtual Office membaca tiap 30 detik: yang break jalan ke sofa dengan label "☕ Sevia · Break 14:25", kembali ke meja saat check-in lagi. Data dipakai kalau umurnya < 3 menit. Bookmark berisi *kunci sync* (doc `relay-key`) yang hanya bisa menulis status PC & jadwal shift — bukan password/token CSO; tombol *Reset key* membuat bookmark lama tidak berlaku. Endpoint: `/api/todo?pc=1`.
- **Helpdesk Report — Repeat Complaint (CS & VIP)**: tombol ⧉ di samping **User ID** dan **CID** (Top 3 & Other Repeat Complaints) untuk copy sekali klik; CID disalin tanpa spasi ("250 117 002" → 250117002). Tombol tidak ikut tercetak di Print/PDF. Di slide **VIP** Top 3 & Other Repeat Complaints, tiap user menampilkan **👥 VIP Group**-nya — dicocokkan dari export tiket VIP (kolom *VIP Group*, dengan *Partner Nickname / Partner Lookup ID* = User ID atau *Partner CID* = CID).
- **Helpdesk Report — AFR**: (1) Saat Present, klik nama agent di slide *Customer Support / VIP First Response by Agent* membuka detail tiket di atas slide (tidak lagi lompat ke slide berikutnya); elemen yang bisa diklik lainnya juga tidak memindah slide. (2) **First take terkunci**: export GX CS Connect menimpa *Monitoring At* setiap kali monitoring di-update. Sekarang jam Monitoring At paling awal yang pernah tercatat per tiket (dari import mana pun) disimpan (`S.afrLock`, ikut tersimpan online) dan dipakai sebagai first take, jadi update monitoring / serah terima / take over sesudahnya tidak membuat AFR terbaca telat. **Jam AFR = jam first take, tapi tiketnya (AFR per agent & produktivitas) masuk ke Monitor By terakhir** — contoh: Rani take 09:05, end shift diserahkan ke Ali → AFR 5 menit tercatat atas nama Ali. Di detail AFR tiket seperti ini bertanda *first take Rani 09:05 · serah terima*. Berlaku mulai import berikutnya (jam yang sudah tertimpa di export lama tidak bisa dipulihkan; untuk itu tetap pakai + Koreksi).
- **Daily updates**: riwayat pakai **kalender** (pilih tanggal, angka biru = jumlah update), tiap update tampil jam (WITA). Filter "Mine" di dashboard tim dihapus (default All team tasks; klik nama untuk task per orang). Jam & tanggal live (WITA) di header dashboard.
- **Dashboard VIP**: kolom "#" → "No."; PIC Monthly Billing Reminder otomatis mengikuti assignment task AM "Update Recap Billing — <akun>" bulan terbaru (fallback: pembagian Desember 2026). DIA Outstanding hanya menampilkan bulan terakhir di sheet; sheet yang di-hide di Google Sheets tidak ikut (berlaku setelah Sync ulang). Kartu Dashboard VIP di Home sekarang di sebelah Dashboard AM.
- **📝 MoM Aftersales (tab baru di Helpdesk Management /spv#mom)**: sumbernya hanya *Notulen Meeting Aftersales* (Google Docs, 1 tab per tanggal meeting; Teamhub tidak dipakai lagi). **☑ To-Do MoM** (tampilan utama): daftar poin yang **dibahas tapi belum ada action / keputusan**, dikelompokkan per tanggal meeting dan topik — centang ☐ kalau sudah ada action, ✕ kalau ternyata cuma info, **＋ My To-Do** untuk menyalin ke Personal To-Do bulan ini (kategori *MoM*, keterangan "From MoM <tanggal>"). Filter *Belum ada action / Sudah / Semua*, 60 hari terakhir atau semua tanggal, dan pencarian. **📅 Per tanggal meeting**: kalender (angka merah = jumlah yang belum ada action) → isi meeting itu: belum ada action, sudah, dan full notulen. Status awal dideteksi otomatis dari kata kunci (akan, perlu, belum, pending, follow up…, komentar Docs "sudah solve" = selesai) lalu dirapikan **✨ Claude** tiap sync (PIC & due kalau disebut); pilihan Putri selalu menang dan tetap tersimpan setelah sync ulang. Di tab Personal To-Do ada strip ringkas jumlah topik MoM yang belum ada action.
- **Sync MoM**: otomatis **tiap Selasa & Sabtu** lewat Chrome Putri (scheduled task). Manual: buka **/mom-sync** (login SPV) → drag **GX MoM · Notulen** ke bookmarks bar → klik di halaman notulen. Bookmark hanya membaca dokumen yang sedang dibuka (pakai login Google di browser itu) dan mengirim ke /mom-sync — tidak ada password/token Google yang disimpan. Data: doc `mom-notes` dan `mom-state` (pilihan & triage). Endpoint `/api/todo?mom=1` (SPV saja).
- **Task — bold & repeat**: kolom judul task (Personal To-Do, edit task tim dari dashboard, dan task di dashboard Helpdesk/AM) sekarang bisa Ctrl/⌘+B → tebal (disimpan sebagai `**teks**`, tampil tebal di list; di notifikasi 🔔 tampil polos). Ada pilihan **Repeat** seperti Google Calendar: *Does not repeat · Daily · Every weekday (Mon–Fri) · Weekly on <hari> · Monthly on day <tgl> · Yearly · Custom…* (setiap N hari/minggu/bulan/tahun, pilih hari-hari tertentu, berakhir *Never* atau *On date*). Task yang repeat bertanda 🔁. Begitu task itu di-set **Done**, task berikutnya otomatis dibuat dengan due date berikutnya (masuk ke bulan due date itu, jam due ikut) dan tanda 🔁 pindah ke task baru — jadi tidak dobel walau di-undo lalu Done lagi. Aturan repeat task SPV/tim disimpan di doc `task-due-time` (bagian `rep`), task board tim di task-nya sendiri; tidak perlu ubah SQL.
- **Kapitalisasi**: semua tombol, judul, tab, label kolom, header tabel dan pilihan dropdown di seluruh dashboard diseragamkan jadi *Title Case* (mis. "Add Task", "Due Date & Time", "Copy from Last Month", "Belum Ada Action"); kata sambung pendek (and, of, to, di, ke, dan, untuk…) tetap kecil, singkatan (AFR, VIP, GX) dan keterangan dalam kurung tetap seperti aslinya. Kalimat penjelasan, placeholder dan notifikasi tetap huruf kalimat biasa. Nilai data yang tersimpan tidak berubah.
- **Ctrl/⌘ + C · B · Z di semua menu** (`gx-keys.js`, dipakai di Home tools, Helpdesk Management, dashboard Helpdesk/AM/VIP, Helpdesk Report, Performance, Directory, Knowledge Base, Quiz, Improvements): di semua kolom teks Ctrl+B = tebal (`**teks**`, template WhatsApp `*teks*`; tekan lagi untuk menghapus), dan sekarang **Ctrl+Z / Ctrl+Shift+Z (atau Ctrl+Y) bisa meng-undo/redo bold** — sebelumnya bold di kolom biasa tidak bisa di-undo. Copy/cut/paste/undo tidak pernah dicegat di dalam kolom teks. Teks tebal tampil tebal di Knowledge Base (deskripsi, ringkasan, soal), Quiz (soal), Dashboard VIP (catatan) dan Observasi Performance. Kolom kode tiket AFR (Koreksi AFR) sengaja tanpa bold.
- **📅 Calendar di Personal To-Do** (/spv): tombol **☰ List / 📅 Calendar** di toolbar (pilihan diingat per browser). Kalender bulan sesuai pilihan bulan di kiri, Senin–Minggu; task tampil di tanggal due-nya dengan jam (urut jam), warna: biru = personal, kuning = High priority, hijau = task tim HD/AM, merah = telat, abu-abu dicoret = Done, garis putus-putus 🔁 = jadwal repeat berikutnya. Klik task → edit, klik kotak tanggal kosong → tambah task dengan due tanggal itu, ‹ › / This Month untuk pindah bulan. Task tanpa due date tampil di bawah kalender. Filter (Personal/Team, status, search) tetap berlaku. Di HP tampil sebagai agenda per hari.
- **⏰ Reminder H-1 & 30 menit** (personal to-do SPV, `gx-bell.js`): **H-1** = sehari sebelumnya di jam due (kalau task tanpa jam: jam 09:00 WITA sehari sebelumnya), **30 menit** sebelum jam due (khusus task yang ada jamnya). Muncul sebagai kartu ⏰ di pojok kanan bawah + bunyi singkat di halaman Home / Helpdesk Management yang sedang terbuka, dan pop-up desktop kalau notifikasi browser diizinkan (klik **🔔 Reminders** sekali untuk minta izin; klik lagi untuk mematikan di browser itu). Kalau dashboard baru dibuka setelah waktunya, reminder tetap muncul selama belum lewat batasnya; tiap reminder hanya muncul sekali. Reminder hanya jalan selama ada tab dashboard terbuka (bisa di background) — tidak ada push saat browser tertutup.
- **Virtual Office — label pakai warna kode shift**: label di atas avatar sekarang pendek: nama + kode shift dengan warna dari CSO Workspace (mis. `Sita [1]`, `Dimas [CS2]`). Di luar jam shift: `🌙 Nama [kode]` (kode dibuat pudar). Status khusus tetap pakai kata: ☕ Break (+ jam mulai dari PC Room), 🤒 Sick, 📝 Excused, 🏝 On Leave / Annual Leave (termasuk kode shift bertipe leave/cuti/sakit/izin di CSO Workspace), 📅 Meeting, 🌙 Day Off. Jumlah task open tidak lagi ditulis di label (tetap terlihat dari warna lingkaran meja). Berlaku di tampilan 2D dan 3D.
- **MoM Aftersales v2**: tampilan sekarang **bahasa Inggris** (MoM To-Do · By Meeting Date · Pending / Done / All · Last 60 Days / All Dates). Di atas ada **3 kartu MoM terakhir** (urut tanggal notulen): hari & tanggal, topik yang dibahas, jumlah *pending* / *done*, dan 3 poin pending teratas + PIC — klik kartu → buka notulen tanggal itu. Strip di Personal To-Do juga menampilkan 3 MoM terakhir (klik → langsung ke meeting tsb). Status pending/done tiap poin: deteksi otomatis + review Claude (✨) tiap sync; pilihan Putri tetap menang. Teamhub tidak dipakai. Bookmark *GX MoM · Notulen* sekarang mengirim ulang data selama ±90 detik (dokumen notulen besar, butuh ±30 detik untuk dibaca) — jadi sync tidak gagal walau halaman /mom-sync lebih cepat siap.
- **Strip MoM di atas Personal To-Do dihapus**: ringkasan MoM Aftersales tidak lagi muncul di bar paling atas to-do list; jumlah item pending tetap tampil sebagai badge di tab **MoM Aftersales**.
- **Category di To-Do SPV dihapus**: kolom & field Category tidak dipakai lagi (list Personal, tim, dan Daily Task tim). Yang tersisa hanya centang **🔒 Private (not in the monthly report)** di form task — task private tetap tidak masuk Monthly Report dan ditandai 🔒 di list. Data lama tidak berubah.
- **Pop-up reminder pindah ke kanan atas** (H-1 & 30 menit, juga pop-up mention di dashboard tim).
- **@mention ala IG di Daily Update**: ketik `@` di kolom What I Did / Struggle / Hand Over atau di komentar → muncul daftar teman, pilih dengan klik/Enter; nama yang di-mention tampil **biru** di dalam kotak. Yang di-mention otomatis ter-centang di Send To, dapat notifikasi 🔔 + **pop-up di kanan atas dashboard-nya** (sekali per mention) dan muncul di **🤝 Handover for You**. Mention di komentar juga memberi notifikasi.
- **Serah terima → task otomatis**: setiap orang yang di-@mention di kolom **Hand Over** langsung mendapat task "🤝 Handover from …" (due besok) di dashboard-nya. Menandai task itu Done = handover selesai (dan sebaliknya, ✓ Done di Handover for You menutup task-nya).
- **↻ Sync jadwal sekali klik** (/schedule, SPV): kalau tab CSO Workspace dengan **GX Live Sync** (🟢) sedang terbuka, tombol ↻ Sync langsung menarik jadwal terbaru dari CSO Workspace dalam beberapa detik. Kalau belum jalan, tab CSO Workspace dibuka dan cukup klik bookmark GX Live Sync sekali. **Perlu drag ulang bookmark GX Live Sync dari /shift-sync** (versi lama belum bisa menerima perintah Sync).
- **Template: tahan & geser untuk mengurutkan** sekarang juga jalan di HP (sebelumnya drag di HP terputus karena halaman ikut ter-scroll); klik tidak lagi membuka template setelah selesai menggeser.
- **Sync jadwal dari Public Recap**: GX Shift Sync & GX Live Sync sekarang membaca tab **Public Recap** CSO Workspace (persis yang dipublikasikan, termasuk tukar shift) dan hanya mengambil tabel **Helpdesk** dan **Account Manager**. Warna kode shift ikut dari Public Recap. **Drag ulang bookmark GX Live Sync / GX Shift Sync dari /shift-sync** setelah upload.
- **📝 Today's Updates** (dashboard tim): di atas Daily Task, hanya menampilkan update hari ini (riwayat lewat 📅 History). Di header-nya ada **+ Add Task** dan ✍ Write Today's Update.
- **Add Task + link & lampiran**: form task tim bisa menambah beberapa 🔗 link dan 📎 lampiran (gambar / PDF, maks ±1,4 MB; screenshot bisa di-paste). Gambar dikecilkan otomatis. Lampiran disimpan terpisah (`bd-att-<id>`), task hanya menyimpan id & nama; klik chip untuk membuka.
- **Login sebagai anggota tim → hanya task sendiri** (👤 My Tasks). Tombol **👥 See Teammates' Tasks** memunculkan All Team Tasks + per orang. SPV tetap melihat semua.
- **Section Desks di bawah Message Templates dihapus** — desk tetap bisa dibuka dengan klik meja di Virtual Office.
- **⊞ All Dashboards** (`gx-nav.js`): tombol di pojok kanan atas semua halaman (To-Do SPV, dashboard tim, VIP, Schedule, Knowledge Base, Quiz, Report, Performance, Directory) → panel berisi semua kartu dashboard dari Home.
- **Link Billing 25 otomatis**: task tim "Update Recap Billing — <group>" / "Update INV VIP tgl 25 — <group>" otomatis mendapat link **Account Data** group itu (dari sheet Reminder Bill - VIP) + link Reminder Bill, saat /spv dibuka di bulan tersebut. Hanya link yang belum ada yang ditambahkan.
- **Customer Visit Report — peringatan sensor**: kalau "Hide customer details with *" dimatikan dan Location ID / nama / alamat tampil tanpa *, muncul peringatan merah (hanya CID yang boleh terlihat penuh) + tombol "Hide with *"; Download/Copy minta konfirmasi dulu.
- **Tasks from Teammates**: kolom Note diganti tombol **📄 View details** (isi catatan tidak tampil di tabel). Task yang selesai sebelum hari ini hanya muncul lewat tombol **🕘 History**.
- **Today's Updates per orang**: anggota tim hanya melihat update-nya sendiri (+ yang me-@mention dia); update teman baru terlihat setelah klik 👥 See Teammates' Tasks. Kalau belum menulis update, kotaknya kosong + info jam reminder.
- **Reminder Daily Update 2 jam sebelum shift selesai**: jam selesai shift diambil dari Shift Schedule (sync Public Recap). Kalau belum ada update hari ini → pop-up kanan atas (+ notifikasi browser bila diizinkan), sekali per hari.
- **Tools & Access**: anggota yang sudah login (nama + password anggota) langsung bisa melihat password Tools & Access timnya sendiri — tidak perlu password tim lagi. Anggota tim lain tidak bisa.
- **Template: tahan & geser di semua tempat** — di folder orang, di "All templates", dan di popup desk (Virtual Office). Hanya template milik sendiri yang bisa dipindah.
- **Billing Intracity otomatis**: 20 task "Update Recap Billing Intracity — <partner>" (due tgl 25) dibuat otomatis sekali per bulan saat /spv dibuka (mulai Des 2026), lengkap dengan link Account Data partner (dari sheet Reminder Bill › Reminder Intracity) + link sheet-nya. PIC: CAI/Flynet → Almira · Metrosolusi/Skyline/Gecko/Jinom → Carol · GLS/JDN → Fay · Tridatu/ERA/Patmedia/Interlink/Kliniktech → Ali · GAI/Dewata/Keshava → Rani · STG → Sevia · Maxindo → Desi · CNI/Nusanet → Sita. Tim (HD/AM) diambil dari roster live.
- **Customer Visit Report — 🕘 History**: setiap report otomatis tersimpan (per **CID**) begitu CID terisi — saat mengetik, Download, Copy, atau Close. Tombol 🕘 History menampilkan report 7 hari terakhir (cari CID / nama, nama tampil tersensor); klik untuk membuka & mengedit, perubahan tersimpan otomatis. Data otomatis terhapus setelah **7 hari** (dihitung dari update terakhir). Disimpan di server (`visit-history`), hanya bisa dibuka anggota yang login / SPV. ＋ New untuk mulai report baru.
- **Hand Over → Team Tasks**: setiap baris di kolom Hand Over Today's Update langsung jadi task di **Team Tasks** (due besok). Baris dengan @mention → untuk orang itu; tanpa mention → Whole Team.
- **GX Live Sync**: jadwal shift ikut di-refresh tiap 10 menit (sebelumnya 30 menit) selama tab CSO Workspace dengan GX Live Sync terbuka.
- **Write Note di Tasks from Teammates dihapus** (dashboard tim).
- **Recap Reactivation — 📝 List by Template**: tulis satu akun per baris `Account | Description | Total` (boleh juga pakai “-”, “:”, atau cukup `Maxindo Rp 1.500.000`, `500rb`). Baris langsung jadi row tabel saat mengetik dan **tersimpan otomatis** → viewer `/reactivation` ikut ter-update. Link "Recap Reactivation" di Management Report sekarang membuka viewer live ini (sebelumnya Figma statis).
- **GX One Improvement**: board baru di tab Improvements (+ viewer link `/tickets?b=gxone`). Request di GX Connect yang judul/isinya menyebut "GX One" otomatis dipindah sekali ke GX One Improvement (lengkap dengan komentar & screenshot). Di detail tiket ada **Move to…** untuk memindah tiket antar board.
- **Checklist di Details tiket**: setiap baris di Details = 1 item checklist (baris yang diakhiri ":" jadi judul kecil). SPV bisa centang langsung (tersimpan sebagai `- [x]`); viewer melihat checklist read-only. Progres ☑ x/y tampil di daftar tiket.
- **Billing monthly task**: Intracity due **tgl 15** setiap bulan (dibuat otomatis tiap bulan saat /spv dibuka), VIP Billing tetap tgl 25; keduanya tanpa remarks.
- **Daily Operations di Daily Task**: catatan update (kotak hijau) hanya terlihat oleh orang yang menulisnya — tidak tampil untuk SPV maupun anggota lain. Riwayat 💬 Updates juga hanya berisi update sendiri + yang me-@mention (update ke "whole team" baru terlihat lewat 👥 See Teammates' Tasks).
- **GX One Improvement** hanya untuk tiket berjudul "GX One Request…"; tiket lain tetap di GX Connect Improvement.
- **Checklist tiket**: baris bold (`**…**`) atau berakhiran ":" = judul tanpa checkbox; baris bullet/nomor/`[ ]` = task dengan checkbox; baris "Current:/Expected:…" = catatan biasa. Tanda `**` tidak lagi muncul.
- **💬 Komentar di task dari SPV** (Daily Task / Monthly di dashboard tim): buka task → bagian Comments. Ketik `@` untuk mention **Putri** (SPV) atau teman; mention SPV muncul di 🔔 /spv ("mentioned you"), komentar lain sebagai "commented". Di /spv, buka task tim → bagian "Comments with the team" untuk membalas (@Nick memberi notifikasi ke orangnya). Komentar bisa diedit/dihapus oleh penulisnya; tersimpan di board tim (`tcm`).
- **Daily update saling komen**: setelah klik 👥 See Teammates' Tasks, semua update teman hari ini terlihat dan bisa dikomentari (mention di komentar memberi notifikasi).
- **Handover → Tasks from Teammates**: baris Hand Over dengan @mention → task untuk orang itu; baris tanpa @ → untuk orang yang dipilih di **Send To** (kalau tidak ada / whole team → Whole Team).
- **Helpdesk Report — periode khusus Repeat Complaint**: di Import › kartu Repeat Complaint ada **📅 Periode khusus Repeat Complaint** (dari–sampai). Kalau diisi, Top 3 & Other Repeat Complaints (CS & VIP) memakai tanggal itu, terpisah dari periode report; labelnya tampil di slide. "Ikut periode report" untuk mengosongkan. Opsi **Top 3 = tiket terbaru dulu** (default aktif).
- **Knowledge Base**: judul Notion yang membawa path ikon / nama lampiran (mis. `/icons/art_orange.svg INFO Dispatcher`, `attachment:…:tmrw_labs_logo.jpeg TmrwLabs`) dibersihkan; ringkasan tidak lagi menampilkan URL gambar Notion. Kategori baru **Info Dispatcher** (dipisah dari Info Helpdesk): materi berjudul "Dispatcher" atau yang ada di bagian Notion "INFO Dispatcher" otomatis masuk ke sana.
- **Knowledge Base dirapikan (tampilan)**: judul Notion dibersihkan — awalan "(Info!)"/"(Info)", catatan "( Bisa di Klik )"/"(On Progress)", typo "Installasi" → "Instalasi"; judul satu kata diberi konteks induknya ("Panduan Pembayaran — Wise", "Service Channels — Chat"). Ringkasan: "Authored by …" dibuang, dipotong rapi dengan "…", password / key access disamarkan (••••••). Materi duplikat (judul sama, kategori sama) hanya tampil versi terbaru; halaman "Tidak di gunakan" dan halaman indeks "INFO Helpdesk/INFO Dispatcher" disembunyikan. Isi Notion tidak diubah. 365 soal quiz dicek: semua kunci jawaban valid, tidak ada opsi kosong / soal tanpa pembahasan.
- **Quiz auto-close**: begitu semua peserta yang di-approve selesai (pemenang sudah ada), sesi otomatis ditutup (server + layar host) dan podium juara langsung tampil.
- **Notif "Dashboard telah diperbarui"**: setiap halaman cek versi deploy tiap 2 menit (`/api/todo?ver=1`); kalau ada update baru muncul banner di bawah dengan tombol **Refresh** (tidak reload otomatis supaya ketikan tidak hilang).
- **Tema musiman (`gx-theme.js`)**: 🎄 Natal (16–28 Des: garis lampu merah-hijau-emas, salju halus, ucapan, dan **Santa joget** di kanan bawah — klik Santa = "Ho ho ho!", ✕ untuk menyembunyikan selama sesi) dan 🌙 Lebaran (H-7…H+7 Idul Fitri — 1448 H = 10–11 Mar 2027: garis hijau-emas motif ketupat, kilau emas, lentera, ucapan). Otomatis sesuai tanggal; preview / pilih manual lewat ⊞ › 🎨 Theme (Auto / Natal / Lebaran / Off, per browser) atau `?theme=xmas` / `?theme=lebaran`. Animasi mati otomatis kalau "reduce motion", tidak ikut tercetak.

## Tema hari besar & ulang tahun (gx-theme.js)
- Satu engine untuk semua dashboard (season.js sekarang hanya memuat gx-theme.js). Tiap hari besar: strip warna, partikel ringan, greeting pendek bahasa Inggris, dan 1 maskot animasi (SVG orisinal).
- Auto (WITA): Christmas 16–28 Des (Santa) · New Year 29 Des–1 Jan (party popper) · 17 Agustus 10–17 Agu (bendera) · Lebaran H-7…H+7 (ketupat) · lainnya pas harinya: Imlek (barongsai), Nyepi (lilin), Idul Adha (kambing), Waisak (teratai + lentera), Paskah (kelinci), Tahun Baru Islam / Maulid / Isra Mi'raj (bulan sabit), Galungan / Kuningan (penjor, siklus 210 hari), Halloween (labu).
- Tanggal bergerak = SKB 3 Menteri 2027; tambahkan daftar tahun berikutnya di DATED saat terbit (Lebaran 2028 masih perkiraan).
- Ulang tahun: /api/employees?bday=1 → chip "Happy Birthday, Nama! 🎂" + kue joget + confetti singkat.
- Ganti/matikan per browser: ⊞ All Dashboards → 🎨 Theme (dropdown). Preview tanpa menyimpan: ?theme-preview=<key>, ?bday-preview=Nama.
- Saat ▶ Present (atau fullscreen) tema otomatis disembunyikan semua (strip, partikel, chip, maskot) supaya slide bersih; muncul lagi setelah Exit.

## Update 17 Des 2026
- Helpdesk Performance Report: agent kuartal berjalan otomatis mengikuti roster tim HD/AM (anggota baru masuk, pindah divisi ikut; tidak ada yang dihapus otomatis; agent tanpa data belum ikut ranking). Periode baru "Q4 Annual Recap" (rata-rata Final Score semua kuartal tahun itu; Best Employee of the Year = ikut semua kuartal). Q4 tetap 3 bulan.
- Task tim: kolom "📝 Note" (tanpa notifikasi); SPV hanya dapat notif kalau di-@mention di komentar. Note & komentar tampil 2 baris, klik untuk baca lengkap.
- Knowledge Base: ikon Notion berupa file (/icons/…svg, attachment) tidak lagi tampil sebagai teks; "Authored by …" & URL dibuang dari ringkasan; "KPI" → "KPI Customer Service".
- Quiz: soal hafalan/kembar diganti studi kasus, opsi pengecoh disetarakan; soal kembar antar materi hanya keluar sekali per sesi.
- MoM Aftersales: tombol "🔗 Copy Viewer Link" → /mom-view?k=… (read only). Key bisa di-reset lewat POST ?mom=1 {op:'viewkey.reset'}. File baru mom-view.html (sudah di vercel.json).
- MoM: kartu Pending / Done / Meeting bisa diklik (langsung ke list / kalender). Viewer link sekarang bisa centang done / buka lagi (nama diminta sekali, tampil "✓ Nama (viewer)" di SPV) — tetap tidak bisa To-Do, info, atau sync.

## Update 22 Des 2026
- Team Tasks: kolom From sebelum For; detail task "From X → For Y". SPV (dan tim) bisa komentar di Team Tasks (💬, @mention untuk notif).
- Tema: maskot & ucapan bisa digeser (posisi diingat per browser); ucapan sekarang di tengah atas; tema baru Hari Ibu 22 Des (💐 Happy Mother's Day!).
- Knowledge Base: kategori = bagian Notion (urut sesuai Notion) → jumlah materi per kategori sesuai Notion; materi non-Notion tetap di kategorinya. Bar sync menampilkan total materi & soal quiz unik. Halaman Quiz memakai peta kategori yang sama (qmap disimpan otomatis saat SPV membuka KB) → set & total soal sama dengan KB.
- Shift Schedule: sync membaca bulan aktif + bulan berjalan + bulan depan dari dropdown Public Recap (Des & Jan sekaligus). /shift-sync dan /mom-sync bisa menerima data lewat window.name (dipakai scheduled task "Sync Shift Schedule & MoM Aftersales", 07:37 & 19:37 WITA, perlu Chrome di komputer Putri).
- 🆕 What's New (gx-nav.js): saat ada deploy baru, semua halaman yang terbuka menampilkan kartu "Dashboard ada update — refresh dulu" + daftar perubahan baru (diambil dari gx-nav.js versi baru, difilter semua / tim / SPV) dengan tombol ↻ Refresh sekarang (✕ = diingatkan lagi 10 menit). Riwayat ada di panel ⊞. Setiap upload update, tambahkan entri baru di paling atas array CHANGES di gx-nav.js.
- Roster: Fay (Fairuz Artanti Putri) & Carol (Carolus Evan Putra Edginio) dijadwalkan pindah HD → AM per 2027-01-01 (team-roster-schedule, jalan otomatis saat dashboard dibuka tanggal itu).

## Update 23 Des 2026
- Knowledge Base: isi materi selalu dari halaman Notion (tidak ada lagi link "Buka sumber"); link ke sub-halaman Notion dibuka di dalam KB. Materi KB + halaman Notion yang topiknya sama digabung otomatis (Notion disembunyikan, quiz tetap). Notion sudah di-full-sync.
- 🧭 Onboarding 2 Minggu (#guide): Day 1–10 materi utama + bacaan tambahan (semua materi tercakup) + tugas harian; progres per browser.
- Quiz: Pre-Test wajib sebelum latihan quiz per set (10 soal, tanpa kunci sampai akhir); live session bisa tipe Pre-Test (set_key "pre:…"), riwayat sesi punya "📊 vs Pre".
- Helpdesk Performance: link observasi → https://cso-workspace.dps.globalxtreme.net/?tab=obsRecap; warna attendance hijau ≥90%, oranye <90%.
- Knowledge Base hanya 6 kategori (Info Helpdesk, Info Dispatcher, Administrasi, TMRW Labs, Product Knowledge, Teknis) — fungsi cat6() di kb.html; materi organisasi/kebijakan/KPI/absensi/shift & Link Referensi tidak ditampilkan. CS Language & NATO Alphabet tetap (Info Helpdesk).

### 23 Des 2026 (lanjutan)
- Knowledge Base: tambah materi "KPI Helpdesk & Account Manager (Q3 2026)" (isi dari kb-data.js, rumus sama dengan Helpdesk Performance Report Q3). Materi Observation (Poin Q3 2026) tetap tampil di Info Helpdesk dan memakai isi KB (bukan halaman Notion lama).
- Dihapus dari KB: bagian Notion "Tugas Shift", "KPI" lama, "Performance Team", Shift Guide (tidak digunakan), Promo Free Router, Cashier/DCR.
- Semua materi TV (Transvision + Troubleshooting) digabung ke 1 materi; semua materi TMRW Labs digabung ke 1 materi (isi jadi bagian-bagian, quiz digabung; Quiz ikut peta qmap).
- Semua teks "Maxchat" di KB ditampilkan sebagai "Qiscus".
- Customer Visit Report: tampilan mengikuti CSO Workspace (Create report / History, langkah 1–4).
- My Notes & Kalender (team.html): catatan pribadi per anggota lewat endpoint `/api/todo?pnote` (disimpan di gx_docs kunci `pnote-<tim>-<nama>`, SPV `pnote-spv`). Tidak terlihat oleh orang lain.
- KB: materi "Tools & Access" dihapus (tools sudah ada di dashboard masing-masing); Onboarding Day 1 jadi "Kenalan Channel Layanan".

### 29 Des 2026
- gx-theme.js: tema New Year tidak lagi mulai 29 Des. 16–30 Des = Natal, 31 Des = "Countdown to <tahun>", 1 Jan = "Happy New Year <tahun>".
- My Notes (team.html) sekarang full English; Monthly Task DONE → task bulan depan otomatis due date bulan depan (todo.js + spv.html).
- Quiz: Internet Package dipisah jadi set quiz sendiri ('pkg', setelah Product Knowledge) di quiz.html (splitPkg) dan tombol quiz di materinya (kb.html QSET).
- KB Basic Technical: animasi ISP vs Customer side didesain ulang (zona berlabel, batas port LAN ONU, simulasi otomatis 4 skenario, tabel tanda/ditangani/biaya) dan tetap tampil walau isi materi dari Notion.
- KB: materi Organisasi (org-divisi-gx, org-cs-division; disimpan di database) dimasukkan ke kategori Info Helpdesk lagi.
- Org chart CS Division + foto: endpoint /api/todo?orgchart (GET: SPV/tim/anggota login; POST: SPV) simpan di gx_docs 'org-chart'. Ditampilkan di materi org-cs-division (atau baris @orgchart). Sinkron: dari tab CSO Workspace › Organizational Chart, buka KB dengan window.name 'GXORG:{json}'.

### 30 Des 2026
- gx-date.js (baru, dimuat paling awal di semua halaman): semua tampilan tanggal jadi dd/mm/yy — override Date#toLocaleDateString/toLocaleString bila menampilkan hari; label bulan-tahun/jam saja tidak diubah; <input type=date> tampil dd/mm/yy (nilai tetap YYYY-MM-DD). Formatter manual (gx-repeat, mom.js, helpdesk-directory, helpdesk-report) ikut dd/mm/yy.
- Alumni Helpdesk tetap diberi pengingat ulang tahun tiap tahun: ALUMNI_BDAY di employees.js (ucapan dashboard /api/employees?bday) & helpdesk-directory.html (Birthday today / Upcoming, tanpa umur). Saat ini: Bagas 03/01, Bayu 17/01.
- Helpdesk Directory: kartu dikelompokkan per subdivisi (Account Manager | Helpdesk) dengan garis pemisah; tag Intern (field Employment di editor, disimpan sebagai entri {type:'emp', value:'intern'} di contract_history lewat body.employment).
- gx-theme.js New Year (30 Des–1 Jan): ornamen header balon foil 2027 + disco ball + bintang + percikan kembang api (otomatis cari ruang kosong di header), countdown live di pojok kanan (bisa digeser/ditutup), terompet silver-gold, jam 00:00 reveal '2027' + confetti emas-silver lalu pill 'Happy New Year!'.
