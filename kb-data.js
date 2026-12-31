/* Knowledge Base GX CS — materi hasil crawling Notion "Customer Service Division Information - GlobalXtreme"
   (https://melon-lime-e28.notion.site/Customer-Service-Division-Information-GlobalXtreme-47b6a98d6f6347c5893df56334d34b25),
   dikelompokkan ulang per kategori + quiz per materi. Password/kredensial sengaja TIDAK dimasukkan.
   Format body: baris "## " = sub-judul, "- " = poin, "1. " = langkah, "> " = catatan penting, **tebal**. */
window.KB_CATS = [
  ['helpdesk', 'Info Helpdesk', 'SOP, template & tools tim Helpdesk Customer Support dan Account Manager'],
  ['dispatcher', 'Info Dispatcher', 'Flow, SOP & template tim Dispatcher Alpha / Bravo — slotting, WO, GAMAS, broadcast'],
  ['admin', 'Administrasi', 'Billing, pembayaran, invoice & perubahan data pelanggan'],
  ['teknis', 'Teknis', 'Handling teknis, troubleshooting & pengetahuan jaringan'],
  ['umum', 'Handling & Kebijakan', 'Flow handling customer, template, kebijakan divisi, KPI & promo'],
];
const N = id => 'https://melon-lime-e28.notion.site/' + id;
window.KB_MATERI = [
/* ============================ INFO HELPDESK ============================ */
{ id: 'sop-flow-helpdesk', cat: 'helpdesk', title: 'SOP Flow Handling Helpdesk Customer Support', src: N('1d69b0fbceac80b98317da1a66743b16'),
  summary: 'Alur kerja Helpdesk & CC Piket dari terima komplain di GX Connect sampai Investigated H+1 (flow baru 1 September 2026).',
  body: `## Tools
- **Public Ticket GX Connect**: https://gxcsconnect.globalxtreme-solutions.net/public/tickets
- **GX Connect (login CSO)**: https://gxcsconnect.globalxtreme-solutions.net/login
## Alur handling
1. **Terima komplain** dari internal GlobalXtreme / Sales lewat GX Connect → klik **Take & Start Monitoring** (status jadi In Progress).
2. **Cek UID / nomor telepon** customer di Qiscus — apakah customer sudah pernah terhubung.
3. **Cek history ticket** — apakah case pernah ditangani CSO lain, termasuk kemungkinan Contact Person (CP) berbeda.
4. **Sudah terhubung & keluhan sama dengan case CC** → biarkan Contact Center melanjutkan; Helpdesk cukup monitor, update progress di GX Connect, lalu double crosscheck tiket di GX One.
5. **Sudah terhubung tapi keluhan berbeda** → broadcast ulang sesuai kendala terbaru, update GX Connect, crosscheck di GX One.
6. **Belum pernah terhubung** → kirim Broadcast General Helpdesk dan update progress di GX Connect.
> Wajib menambahkan UID / CID pada Customer Properties di Qiscus setiap kali broadcast.
## Ketentuan broadcast
- Broadcast **tidak perlu open ticket** — ticket dibuka oleh agent yang mendapat chat langsung dari customer.
- **BC 1 (1 jam pertama)**: fu_helpdesk_eng_new / fu_helpdesk_ind_new; tanpa User ID pakai fu_helpdesk_without_uid.
- **BC 2 (follow up)**: fu_bc2_helpdesk bila customer belum merespons.
- **Gamas**: cek dulu apakah sudah di-broadcast Tim Dispatcher. Sudah → tidak perlu broadcast ulang; belum → Helpdesk/CC Piket wajib broadcast sesuai flow Gamas.
## Rules update GX Connect
- Status wajib di-update sampai **Solved**, **No Resp BC 2**, atau **No Resp After Connected**.
- Update **maksimal setiap 3 jam**, tetap wajib walau customer belum merespons.
- Dilarang membiarkan case tanpa monitoring / tanpa update. Case yang di-handle Dispatcher pun nomor ticket-nya tetap diinput di GX Connect.
## Status
- **New**: komplain baru, belum diambil. **In Progress**: sudah Take & Start Monitoring.
- **No Resp BC 1**: tidak ada respons 1 jam setelah BC 1 → lanjut BC 2.
- **No Resp BC 2** dan **No Resp After Connected** → masuk **Investigated H+1**.
- **Done**: masalah selesai & terkonfirmasi.
## Investigated H+1
- Dicek hari berikutnya lewat system/traffic & info handling terbaru.
- **Solved** (customer konfirmasi) → Done. **Solved by Our Side** (tidak respons tapi traffic sudah normal) → Done. **Unresolved** → lanjut handling.
## Request Sales yang butuh CTSO
- Contoh: info SSID / panduan ganti SSID → update GX Connect → Create Ticket di GX One → **Send to CTSO** → monitor & update GX Connect tiap ada update CTSO.
## Wiredown
- Info WD dari Sales tanpa foto ONU → broadcast Qiscus untuk cek kondisi listrik di lokasi.
- Dengan foto ONU (lampu LOS menyala): cek ONU Monitoring + screenshot → cek jadwal → create ticket WO → broadcast fu_jadwal_wd_eng_new / fu_jadwal_wd_indo_new → kirim ticket update ke GX Connect.
- Parameter template: {{1}} nomor WO/tiket, {{2}} ketersediaan jadwal, {{3}} estimasi jadwal lanjutan (jadwal hari ini → paling lambat besok; jadwal besok → paling lambat lusa).`,
  quiz: [
    { q: 'Apa langkah pertama saat Helpdesk menerima komplain di GX Connect?', o: ['Langsung broadcast ke customer', 'Take & Start Monitoring', 'Create ticket di GX One', 'Menunggu CC'], a: 1, e: 'Take & Start Monitoring menandakan case sudah diambil Helpdesk dan status menjadi In Progress.' },
    { q: 'Berapa interval maksimal update progress di GX Connect?', o: ['1 jam', '3 jam', '6 jam', 'Sekali sehari'], a: 1, e: 'Update wajib maksimal setiap 3 jam, walaupun customer belum merespons.' },
    { q: 'Template BC 1 untuk customer tanpa User ID adalah…', o: ['fu_bc2_helpdesk', 'fu_helpdesk_ind_new', 'fu_helpdesk_without_uid', 'template_gamas_general_1'], a: 2, e: 'Customer tanpa UID memakai fu_helpdesk_without_uid.' },
    { q: 'Status mana yang masuk proses Investigated H+1?', o: ['New & In Progress', 'No Resp BC 2 & No Resp After Connected', 'No Resp BC 1', 'Done'], a: 1, e: 'Investigated H+1 dilakukan untuk No Resp BC 2 dan No Resp After Connected.' },
    { q: 'Customer tidak merespons, tapi traffic internet sudah normal saat dicek H+1. Statusnya…', o: ['Unresolved', 'Tetap In Progress', 'Done (Solved by Our Side)', 'No Resp BC 1'], a: 2, e: 'Solved by Our Side → status diubah menjadi Done.' },
  ] },
{ id: 'keyword-qiscus', cat: 'helpdesk', title: 'Keyword Template Qiscus Helpdesk', src: N('30d9b0fbceac8184b5efff365c48bd18'),
  summary: 'Daftar keyword template broadcast Qiscus beserta fungsi dan parameternya.',
  body: `> Broadcast saat ini memakai nomor **361-736-822**.
## Follow up general
- **fu_helpdesk_ind_new / fu_helpdesk_eng_new** — follow up langsung ke customer oleh Helpdesk (assign sesuai klasifikasi case).
## Billing & invoice (random assign)
- **konfirmasi_tagihan_resend_invoice** — konfirmasi tagihan & kirim ulang invoice.
- **resend_invoice_helpdesk** — permintaan resend invoice (Inet Aman).
## Jadwal & kunjungan teknisi (random assign)
- **arrival_estimasi_today** — kunjungan teknisi hari ini + konfirmasi 1 jam sebelum datang.
- **arrival_estimasi_tentative** — WO {{1}} sudah terjadwal tapi estimasi masih tentative (besok/lusa). {{1}} = nomor WO/tiket.
## Survey request Sales
- **fu_survey_schedule** — follow up jadwal survey dari Sales (random assign).
- **hasil_kunjungan_teknisi_new** — informasi hasil kunjungan (CC/Helpdesk/CSO sesuai case).
## Akses & credential
- **detail_mygx_hd** — khusus Helpdesk. {{1}} CID / User ID, {{2}} email, {{3}} password; {{4}}–{{6}} mengikuti pola yang sama.
## Wiredown / Gamas
- **fu_terdeteksi_wd_new** — customer terdeteksi WD, minta cek kelistrikan/sambungan kabel.
- **fu_jadwal_wd_eng_new / fu_jadwal_wd_indo_new** — jadwal WD: {{1}} nomor WO, {{2}} ketersediaan jadwal, {{3}} estimasi jadwal lanjutan.
- **template_gamas_general_1** — Gamas general + link tracker.
- **back_normal** — broadcast dari Dispatcher.`,
  quiz: [
    { q: 'Template untuk mengirim ulang invoice sekaligus konfirmasi tagihan adalah…', o: ['resend_invoice_helpdesk', 'konfirmasi_tagihan_resend_invoice', 'detail_mygx_hd', 'fu_survey_schedule'], a: 1, e: 'konfirmasi_tagihan_resend_invoice dipakai untuk follow up konfirmasi tagihan dan kirim ulang invoice.' },
    { q: 'Parameter {{1}} pada arrival_estimasi_tentative berisi…', o: ['Nama customer', 'Nomor Work Order / Tiket', 'Tanggal kunjungan', 'UID'], a: 1, e: '{{1}} = nomor Work Order / Tiket.' },
    { q: 'Template detail_mygx_hd digunakan oleh…', o: ['Dispatcher', 'Random assign', 'Helpdesk', 'CTSO'], a: 2, e: 'detail_mygx_hd khusus untuk follow up oleh tim Helpdesk.' },
    { q: 'Template untuk customer yang terdeteksi wiredown agar cek kelistrikan di lokasi…', o: ['back_normal', 'fu_terdeteksi_wd_new', 'template_gamas_general_1', 'arrival_estimasi_today'], a: 1, e: 'fu_terdeteksi_wd_new meminta customer mengecek kelistrikan/sambungan kabel.' },
  ] },
{ id: 'sop-operational-rules', cat: 'helpdesk', title: 'SOP Operational Rules Helpdesk & CC Piket', src: N('3229b0fbceac803db321d30ef6880ecd'),
  summary: 'Aturan handling case Customer Support dan SOP follow up request dari Sales (flow 13 Maret 2026).',
  body: `## Prinsip
- Semua permintaan dari Sales ditangani & dibuatkan tiket oleh Helpdesk.
- Permintaan internal saja → langsung di-handle (OT / WO) **tanpa broadcast** ke customer.
- Permintaan yang butuh konfirmasi ke customer → **wajib broadcast** dengan template yang sesuai.
## Case handling rules
1. CSO / CC **tidak boleh** handover case ke Qiscus Helpdesk.
2. Self-assign / membalas chat broadcast sendiri **hanya untuk CC Piket / Helpdesk** bila perlu follow up personal.
3. Setelah shift Helpdesk selesai, **CC Piket boleh self-assign** untuk melanjutkan handling.
4. Request dari Sales → Helpdesk boleh membuat ticket sesuai kebutuhan.
5. Sales minta follow up ke customer → **wajib broadcast lewat Qiscus**.
6. Case Gamas → Helpdesk / CC Piket wajib broadcast sesuai flow Gamas.
## Follow up direct request Sales (contoh survey instalasi)
1. Cek kembali tiket di **H+1** setelah WO dibuat.
2. Pastikan update terbaru dari WO teknisi sudah masuk tiket.
3. Sampaikan hasil kunjungan teknisi ke customer (self-assign saat broadcast).
4. Sampaikan progress ke Sales.
## Edukasi setelah survey & instalasi
- Layanan memakai **prepaid system**.
- Biaya instalasi di awal adalah **estimasi** dari survey; biaya aktual bisa disesuaikan setelah instalasi.
## Flow instalasi
- Request survey → survey lokasi → bila ada kebutuhan tambahan dibuat **Proforma Invoice** → customer approve → **Invoice** (prepaid) → customer bayar → instalasi → **Report Realization** → penyesuaian biaya.
- Biaya lebih → jadi **Credit Balance**; biaya kurang → customer bayar selisih.
## Cek WO vs realization
- Billing Helpdesk membuat invoice dari data realization di WO. Bila ada mismatch (mis. panjang kabel), **lapor ke SPV** dan follow up ke teknisi terkait.`,
  quiz: [
    { q: 'Siapa yang boleh self-assign / membalas chat broadcast sendiri?', o: ['Semua CSO', 'Hanya CC Piket / Helpdesk', 'Hanya Dispatcher', 'Hanya SPV'], a: 1, e: 'Self-assign hanya untuk CC Piket / Helpdesk saat perlu follow up personal.' },
    { q: 'Jika biaya realisasi instalasi lebih kecil dari yang sudah dibayar, kelebihannya menjadi…', o: ['Dikembalikan tunai', 'Credit Balance', 'Hangus', 'Diskon bulan depan'], a: 1, e: 'Kelebihan biaya menjadi Credit Balance.' },
    { q: 'Ada mismatch panjang kabel antara WO dan realization. Apa yang harus dilakukan?', o: ['Abaikan', 'Lapor SPV dan follow up teknisi', 'Langsung revisi invoice sendiri', 'Hubungi customer'], a: 1, e: 'Agent wajib melapor ke SPV dan follow up teknisi untuk klarifikasi.' },
    { q: 'Request Sales yang hanya bersifat internal ditangani dengan…', o: ['Broadcast ke customer', 'OT / WO tanpa broadcast', 'Handover ke CC', 'Email ke billing'], a: 1, e: 'Permintaan internal langsung di-handle (OT/WO) tanpa broadcast.' },
  ] },
{ id: 'scope-helpdesk', cat: 'helpdesk', title: 'Scope Penanganan Helpdesk Customer Support', src: N('30d9b0fbceac8006a3c3d7107e5469c8'),
  summary: '9 kategori pekerjaan yang ditangani tim Helpdesk dari request Sales.',
  body: `## Kategori penanganan
1. **GAMAS** — gangguan massal yang berdampak ke beberapa pelanggan dalam satu area.
2. **Grace Period Extension / Billing Bypass** — perpanjangan masa tenggang / bypass billing sesuai SOP.
3. **Resend Invoice ke Sales** — kirim ulang invoice **ke tim Sales** untuk kebutuhan customer.
4. **Post Payment** — input / konfirmasi pembayaran yang sudah diterima.
5. **Change Payment Cycle Period** — bila sudah fix dan tidak perlu follow up ke customer.
6. **Password Information** — reset/info password MyGX; reset/info SSID & password WiFi (CTSO); info diberikan ke Sales sesuai kebutuhan.
7. **Survey direct dari Sales** — open WO memakai akun GlobalXtreme MNT **globalxtremG39A**.
8. **Pengiriman hasil survey** ke Sales / tim internal.
9. **Penjadwalan LAN request dari Sales** — bila customer sudah bayar, detail lengkap, tanggal & ticket fix: cek jadwal, rekonfirmasi ke Sales, input jadwal, update status ke Sales. **Tidak follow up ke customer.**`,
  quiz: [
    { q: 'Akun yang dipakai untuk open WO survey direct dari Sales adalah…', o: ['cso@globalxtreme.net', 'globalxtremG39A', 'helpdesk2', 'Akun pribadi CSO'], a: 1, e: 'Survey direct dari Sales dibuka memakai akun GlobalXtreme MNT globalxtremG39A.' },
    { q: 'Pada penjadwalan LAN request dari Sales, Helpdesk…', o: ['Follow up customer langsung', 'Tidak follow up ke customer', 'Membuat proforma', 'Menunggu customer menghubungi'], a: 1, e: 'Helpdesk mengatur jadwal & update ke Sales, tanpa follow up ke customer.' },
    { q: 'Resend invoice pada scope Helpdesk dikirim kepada…', o: ['Customer langsung', 'Tim Sales', 'Accounting', 'CTSO'], a: 1, e: 'Resend invoice dikirim kepada tim Sales.' },
  ] },
{ id: 'pengawalan-tiket', cat: 'helpdesk', title: 'Ketentuan Pengawalan Tiket Customer Support', src: N('3109b0fbceac80958cd8e492fceb467e'),
  summary: 'Aturan serah terima pengawalan tiket antar shift lewat Sheet Monitoring.',
  body: `## Ketentuan
1. Serah terima pengawalan dilakukan lewat tracking di **Sheet Monitoring** untuk shift berikutnya.
2. Tiket **IN PROGRESS** wajib dilanjutkan & di-update shift berikutnya, **maksimal interval update 3 jam**.
3. Sebelum ganti shift, CC Piket/Helpdesk wajib update pengawalan di sheet monitoring.
4. Shift berikutnya wajib cek Sheet Monitoring sebelum melanjutkan.
5. Setelah serah terima, pengawalan sepenuhnya tanggung jawab shift berikutnya.
## Format serah terima
- **Sebelum Helpdesk end shift**: "Pengawalan Monitoring Customer Support — Helpdesk: Bagas ➝ Sita, CC Piket: Mahadi". Tanggung jawab monitoring pindah ke Helpdesk berikutnya.
- **Setelah Helpdesk end shift**: monitoring wajib diserahkan ke **CC Piket** (contoh "Helpdesk: Sita ➝ Mahadi (CC Piket)") beserta daftar **UID In Progress**.`,
  quiz: [
    { q: 'Serah terima pengawalan tiket dilakukan melalui…', o: ['Chat pribadi', 'Sheet Monitoring', 'Email', 'Lisan saja'], a: 1, e: 'Tracking pengawalan dilakukan di Sheet Monitoring.' },
    { q: 'Jika Helpdesk sudah end shift, monitoring diserahkan ke…', o: ['SPV', 'CC Piket', 'Dispatcher', 'Sales'], a: 1, e: 'Setelah Helpdesk end shift, monitoring wajib diserahkan ke CC Piket.' },
    { q: 'Apa yang wajib dicantumkan saat serah terima ke CC Piket?', o: ['Daftar UID In Progress', 'Nomor rekening', 'Password Qiscus', 'Jadwal teknisi'], a: 0, e: 'Serah terima ke CC Piket menyertakan daftar UID yang masih In Progress.' },
  ] },
{ id: 'flow-account-manager', cat: 'helpdesk', title: 'Flow Account Manager — Handling Group VIP', src: N('2fe9b0fbceac808ba433d9149a7d0a4f'),
  summary: 'Cara Account Manager & CC Piket memonitor dan menangani Group VIP.',
  body: `## 1. Monitoring Group VIP
- Account Manager wajib monitoring aktif di WhatsApp Group VIP: pesan pelanggan, update internal, case yang belum direspons.
## 2. Complaint & first response
- Greeting sopan & casual, lalu pengecekan awal.
- **Administrasi / penjadwalan / wiredown / info Gamas** → bisa langsung di-handle AM atau CC Piket.
- **Teknis** (koneksi, device, link) → tag **CTSO VIP** langsung di group.
## 3. Bahasa
- Lebih casual, human, profesional; **tidak memakai template kaku**; tetap jaga etika.
## 4. Tracking load VIP
- Tracking monitoring Group VIP wajib diisi AM (GX Connect) untuk menghitung load & memantau case hold.
## 5. Follow up proaktif
- Follow up ulang case yang belum dikonfirmasi / menggantung — **proaktif, jangan menunggu pelanggan**.
## 6. Response time & take over
- Chat belum terbalas **maksimal 5 menit** → CC Piket atau AM boleh take over.
- Case WD tanpa balasan CC Piket/AM → Dispatcher boleh mengawal sampai penjadwalan.
## 7. Upgrade package
- AM meng-handle dari awal sampai form lengkap, lalu di-share random ke WA Primary untuk di-assign ke human agent. Bila tidak ada AM incharge, CC Piket boleh handle.
- Trial upgrade: bisa CC Piket atau AM.
## 8. Personal chat
- Pelanggan Group VIP diarahkan kembali ke group. Bila harus PC ke PIC lain, tetap tulis **summary di Group VIP**.
## 9. Monitoring Group Ticket Request CTSO
- Pantau group CTSO untuk info Group VIP baru / belum ada AM. Admin group CTSO → minta CTSO menambahkan AM; admin Head/Kabag/PIC lain → minta bantuan PIC Putri.`,
  quiz: [
    { q: 'Case teknis di Group VIP ditangani dengan cara…', o: ['Langsung dijadwalkan teknisi', 'Tag CTSO VIP di group', 'Dialihkan ke PC', 'Dibiarkan sampai pelanggan follow up'], a: 1, e: 'Case teknis dikoordinasikan dengan CTSO VIP melalui tag di group.' },
    { q: 'Batas waktu chat Group VIP belum terbalas sebelum boleh di-take over?', o: ['1 menit', '5 menit', '15 menit', '1 jam'], a: 1, e: 'Maksimal 5 menit; CC Piket atau AM boleh take over.' },
    { q: 'Jika pelanggan VIP menghubungi lewat personal chat…', o: ['Layani di PC saja', 'Arahkan ke Group VIP; bila PC tetap tulis summary di group', 'Abaikan', 'Blokir nomornya'], a: 1, e: 'Komunikasi diarahkan ke Group VIP; PC ke PIC lain wajib diringkas di group.' },
    { q: 'Gaya bahasa di Group VIP adalah…', o: ['Template kaku', 'Casual, human & profesional', 'Bahasa Inggris formal', 'Singkat tanpa salam'], a: 1, e: 'Lebih casual, human, profesional, tanpa template kaku.' },
  ] },
{ id: 'masterlist-vip', cat: 'helpdesk', title: 'Masterlist VIP & Intracity, Reminder Bill 25, Outstanding Bill DIA', src: N('3af9b0fbceac80df82d9ccd40e69e705'),
  summary: 'Sheet referensi tim AM: data group VIP, reminder tagihan tanggal 25, dan outstanding DIA.',
  body: `## Link
- **Masterlist VIP & Intracity Group**: https://docs.google.com/spreadsheets/d/1LRCBD_d1KjX1HQ4cIyAakXVlkPwQTg8mBv7E5QoMBkU/edit?hl=id&gid=0#gid=0
- **Reminder Bill 25 — VIP & Intracity**: https://docs.google.com/spreadsheets/d/19mNgXyeEei_hIwdwS9gfphbzlbPVjdn-/edit?gid=138707526#gid=138707526
- **Outstanding Bills — Dedicated Package (DIA)**: https://docs.google.com/spreadsheets/d/1p2rNp5duqp8zvWIqDWFznzCkv4TUBXY3E2WJEd_J5U0/edit?usp=sharing
## Isi Masterlist
- Tab General / Update / Update 2: nama group, link account data, sub area, sales, MRR & catatan (take-out / keep).
- Tab Intracity: group partner Intracity + group finance-nya.
- Tab Sales Badung: group VIP per sales.
## Update INV VIP tiap tanggal 25
- Per tanggal 25 langsung update INV VIP di sheet **Reminder Bill 25** (link juga ada di deskripsi group).
- Pembagian group per orang ada di materi **"Pembagian Update INV VIP tanggal 25"**.`,
  quiz: [
    { q: 'Tanggal berapa INV VIP wajib di-update?', o: ['Tanggal 1', 'Tanggal 10', 'Tanggal 25', 'Akhir bulan'], a: 2, e: 'Per tanggal 25 update INV VIP di sheet Reminder Bill 25.' },
    { q: 'Data outstanding pelanggan DIA ada di sheet…', o: ['Masterlist VIP', 'Outstanding Bills — Dedicated Package', 'Reminder Bill 25', 'Sheet Monitoring CS'], a: 1, e: 'Outstanding DIA tercatat di Outstanding Bills — Dedicated Package.' },
  ] },
{ id: 'inv-vip-25', cat: 'helpdesk', title: 'Pembagian Update INV VIP tanggal 25', src: '',
  summary: 'Siapa meng-update INV group VIP mana setiap tanggal 25 (otomatis jadi to-do bulanan tim).',
  body: `> "Guys ini aku bagi biar per tanggal 25 langsung update inv VIP di link ini yaa, ada di desc group juga." — Putri
- Sheet: **Reminder Bill 25** — https://docs.google.com/spreadsheets/d/19mNgXyeEei_hIwdwS9gfphbzlbPVjdn-/edit?gid=138707526#gid=138707526
## Account Manager
- **Bagas** — Gilangram Management, Betrand
- **Desi** — Balinest, Red Cubic
- **Sevia** — Canggu Property M, Taman Bali Surga/BVM, Padma
## Helpdesk
- **Sita** — BnB Profits, Saridewi
- **Oka** — Taufik Hidayat
- **Rani** — Mr. Arnaulth, Pepito - Crossfit
> Task ini muncul otomatis setiap bulan di Dashboard Helpdesk / Dashboard AM masing-masing dengan due date tanggal 25.`,
  quiz: [
    { q: 'Siapa yang meng-update INV Padma?', o: ['Desi', 'Sevia', 'Bagas', 'Sita'], a: 1, e: 'Padma dipegang Sevia (bersama Canggu Property M dan Taman Bali Surga/BVM).' },
    { q: 'Group BnB Profits dan Saridewi di-update oleh…', o: ['Sita', 'Rani', 'Oka', 'Desi'], a: 0, e: 'BnB Profits dan Saridewi dipegang Sita.' },
    { q: 'Link sheet untuk update INV juga bisa ditemukan di…', o: ['Deskripsi group', 'Email CSO', 'GX One', 'Notion pribadi'], a: 0, e: 'Link Reminder Bill 25 juga ada di deskripsi group.' },
  ] },
{ id: 'tools-akses', cat: 'helpdesk', title: 'Tools & Access', src: '',
  summary: 'Tools used by Helpdesk, Account Manager & TMRW Labs. Passwords are not listed here — open them in Dashboard Helpdesk / AM (Tools & Access).',
  body: `> Passwords are **not** shown in the Knowledge Base (this page is public). Open **Tools & Access** in Dashboard Helpdesk / Dashboard AM, or ask your SPV.
## Helpdesk
- **Qiscus Helpdesk** — https://omnichannel.qiscus.com/web/welcome/coani-jj7bz2y9lonj4ky/login (account: helpdesk2@dps.globalxtreme.net)
- **CSO Bali email** — cso.bali@globalxtreme.net
- **CSO email** — cso@globalxtreme.net
- **GX Connect public tickets** — https://gxcsconnect.globalxtreme-solutions.net/public/tickets
- **GX Connect** — https://gxcsconnect.globalxtreme-solutions.net/login
## VIP
- **VIP Masterlist** — https://docs.google.com/spreadsheets/d/1LRCBD_d1KjX1HQ4cIyAakXVlkPwQTg8mBv7E5QoMBkU/edit?hl=id&gid=0#gid=0
- **VIP Bill Reminder (25th)** — https://docs.google.com/spreadsheets/d/19mNgXyeEei_hIwdwS9gfphbzlbPVjdn-/edit?gid=138707526#gid=138707526
- **DIA Outstanding Bills** — https://docs.google.com/spreadsheets/d/1p2rNp5duqp8zvWIqDWFznzCkv4TUBXY3E2WJEd_J5U0/edit?usp=sharing
- **Survey UID** — globalxtremG39A
- **Pak Ferre Project Overview** — https://docs.google.com/spreadsheets/d/1kZod_oNU-eYa9vE6jXV2g0KvAJTbmPdCQyDM0cvFQdc/edit?gid=290041170#gid=290041170
## TMRW Labs
- **TMRW Labs Flow** — https://tmrwlabsonboarding.figma.site/
- **Gorgias** — https://tmrwlabs.gorgias.com/app (Continue with Gmail cso@globalxtreme.net — live chat for existing customers & email only)
- **TMRW Labs Dashboard** — https://dashboard.tmrwlabs.io/login (account: support@tmrwlabs.io)
- **TMRW Labs CRM** — https://app.notion.com/p/CRM-1c15deef9c358156a03fe4457d1f32dd`,
  quiz: [
    { q: 'UID yang dipakai untuk membuka WO survey adalah…', o: ['globalxtremG39A', 'helpdesk2', 'cso.bali', 'support'], a: 0, e: 'Survey UID: globalxtremG39A.' },
    { q: 'Gorgias TMRW Labs dipakai untuk…', o: ['Semua customer GX', 'Live chat existing customer & email TMRW Labs', 'Billing DIA', 'Monitoring VIP'], a: 1, e: 'Gorgias hanya untuk live chat existing customer & email TMRW Labs.' },
  ] },
{ id: 'observation-hd-am', cat: 'helpdesk', title: 'Observation Helpdesk & Account Manager', src: N('3a49b0fbceac8083a04ad730f467cb52'),
  summary: 'Link penilaian observation dan kualifikasi observasi Helpdesk.',
  body: `## Link
- **Penilaian Observation (Observation Audit Helpdesk Responses)**: https://docs.google.com/spreadsheets/d/1QdHBsPjKp_2Ma_9ZmKvl_CIRajAccSKI923Ep9R3FAU/edit?gid=1289126939#gid=1289126939
- **Kualifikasi Observasi Helpdesk**: https://digest-role-07712888.figma.site/
- Detail observation per orang juga bisa dicek di **CSO Workspace**: https://cso-workspace.dps.globalxtreme.net/?tab=obsRecap
> Observation dinilai 2 kasus per bulan dan menyumbang 30% skor Best Employee.`,
  quiz: [
    { q: 'Observation menyumbang berapa persen skor Best Employee?', o: ['20%', '30%', '50%', '10%'], a: 1, e: 'Bobot Observation = 30% (Productivity 50%, Attendance 20%).' },
    { q: 'Berapa kasus yang diobservasi per bulan?', o: ['1', '2', '5', '10'], a: 1, e: 'Observation dinilai dari 2 kasus per bulan.' },
  ] },
];
/* ============================ ADMINISTRASI ============================ */
window.KB_MATERI.push(
{ id: 'billing-payment', cat: 'admin', title: 'Billing & Payment System', src: N('1da9b0fbceac8064a2efd3397ad8e467'),
  summary: 'Sistem prepaid, siklus tagihan, diskon periode, dan channel pembayaran resmi.',
  body: `## Sistem tagihan
- GlobalXtreme memakai **prepaid system** — layanan dibayar di muka.
- **Monthly**: tagihan dikirim tanggal **25**, jatuh tempo tanggal **1** bulan berikutnya.
- Belum bayar → pemblokiran bertahap tanggal **2–15** (info internal). **DIA / Intracity tidak diblokir.**
- **Quarterly / Semester / Annual**: berbasis anniversary, tagihan dikirim **1 bulan sebelum** periode berakhir.
- Reminder email H-2 & H-1 sebelum jatuh tempo; aktivasi kembali maks. **1x24 jam** setelah bayar.
## Diskon periode
- Semester **10%**, Annual **20%**.
## Channel pembayaran
- **MyGX** (app / https://customer.globalxtreme.net/login) & web portal — VA Mandiri, VA BCA, Xendit (settlement T+3).
- **Virtual Account** BCA / Mandiri (nomor VA di invoice).
- **Rekening perusahaan BCA** khusus instalasi baru.
- **Tunai** di kantor: Kerobokan No. 388X Bali; Jl. Rinjani 22 Malang.`,
  quiz: [
    { q: 'Tagihan monthly dikirim tanggal berapa?', o: ['1', '15', '25', '30'], a: 2, e: 'Tagihan monthly dikirim tanggal 25 dan jatuh tempo tanggal 1.' },
    { q: 'Diskon untuk pembayaran annual adalah…', o: ['5%', '10%', '15%', '20%'], a: 3, e: 'Semester 10%, Annual 20%.' },
    { q: 'Pelanggan mana yang tidak terkena pemblokiran bertahap?', o: ['Residential', 'DIA / Intracity', 'Pelanggan baru', 'Pelanggan Malang'], a: 1, e: 'Pemblokiran tidak berlaku untuk DIA / Intracity.' },
  ] },
{ id: 'panduan-pembayaran', cat: 'admin', title: 'Panduan Pembayaran (Tokopedia, Wise, Indomaret, Transfer Bank)', src: N('3a39b0fbceac8045b914cf86a7023f90'),
  summary: 'Langkah bayar tagihan lewat channel non-VA yang sering ditanyakan pelanggan.',
  body: `## Tokopedia
1. Menu **Top Up & Tagihan → Internet & TV Kabel → GlobalXtreme**.
2. Masukkan **User ID GlobalXtreme**, cek nama & nominal, pilih metode bayar, klik **Bayar**.
## Wise (transfer internasional)
1. **Kirim → Transfer bank → Transfer internasional**.
2. Bank **Mandiri (Rekening Virtual)**, SWIFT/BIC **BMRIIDJA**, nama & nomor rekening sesuai **VA di invoice**.
> Wise butuh sekitar 3–5 hari kerja — bisa jadi justifikasi perpanjangan grace.
## Indomaret (via MyGX)
1. Login MyGX → **Billing & Service** → Service Location → **Pay → Pay Now**.
2. **Other Payment → Retail Outlet (Indomaret)** → tunjukkan kode bayar ke kasir.
## Transfer antar bank ke VA Mandiri
- **Permata**: Transfer → Bank Mandiri → nomor VA → metode **Online**.
- **BNI**: Transfer → Antarbank → **Realtime Online** (**jangan BI-FAST**, bisa gagal).
- **BRI (BRImo)**: Transfer → Bank Mandiri → nomor VA → **Transfer Online**.
## Catatan untuk pelanggan
- Simpan bukti bayar sampai status di MyGX **Lunas**.
- Sudah bayar tapi belum aktif → tunggu sinkronisasi atau hubungi CS dengan bukti bayar.`,
  quiz: [
    { q: 'Transfer dari BNI ke VA Mandiri harus memakai metode…', o: ['BI-FAST', 'Realtime Online', 'SKN', 'RTGS'], a: 1, e: 'Gunakan Realtime Online, bukan BI-FAST, karena pembayaran bisa gagal.' },
    { q: 'SWIFT/BIC tujuan saat bayar lewat Wise adalah…', o: ['CENAIDJA', 'BMRIIDJA', 'BNINIDJA', 'BRINIDJA'], a: 1, e: 'Wise ke VA Mandiri memakai SWIFT/BIC BMRIIDJA.' },
    { q: 'Bayar di Indomaret dimulai dari…', o: ['Kasir langsung tanpa kode', 'MyGX → Other Payment → Retail Outlet', 'Tokopedia', 'Email billing'], a: 1, e: 'Kode bayar Indomaret dibuat dari MyGX (Other Payment → Retail Outlet).' },
  ] },
{ id: 'sop-grace', cat: 'admin', title: 'SOP Grace Period & Billing Bypass', src: N('30c9b0fbceac80c48214eee55919842a'),
  summary: 'Kapan grace boleh diberikan, durasinya, dan template edukasi untuk pelanggan yang minta booking grace.',
  body: `## Ketentuan
- Grace **hanya** untuk akun berstatus **Blocked**, memakai fitur **Billing Bypass**.
- Durasi standar **2 x 24 jam (48 jam)**.
- Pengecualian: pembayaran via metode lambat seperti **Wise (3–5 hari kerja)** → durasi bisa disesuaikan dengan justifikasi.
## Aturan tambahan
1. Grace / perubahan billing maksimal **1 kali dalam 1 bulan**.
2. Lebih dari 1 kali di bulan yang sama → wajib **persetujuan SPV**.
3. Sistem otomatis menolak pengajuan berulang berdekatan (potensi fraud).
4. Edukasi pelanggan untuk bayar tepat waktu.
5. **Tidak boleh booking grace saat internet masih aktif** — pengaktifan hanya bila sudah tertangguhkan otomatis karena tagihan (bisa di hari yang sama).
## Template edukasi (Group VIP)
- ID: "Halo Kak, mohon maaf, saat ini sistem belum dapat memproses perpanjangan hingga {{tanggal}} selama status internet masih aktif. Apabila terdapat kendala pada layanan, silakan hubungi kami agar dapat kami bantu pengecekan dan pengaktifannya. Kami juga menunggu konfirmasi pembayarannya agar layanan tetap berjalan lancar. Terima kasih atas pengertiannya 🙏"
- EN: "Hello, we're sorry, the system is currently unable to process your extension request until {{date}} while the internet status is still active. If you experience any service issues, please contact us so we can assist with checking and reactivation. Kindly confirm your payment to ensure the service continues smoothly. Thank you for your understanding 🙏"`,
  quiz: [
    { q: 'Durasi standar grace period adalah…', o: ['24 jam', '48 jam', '72 jam', '7 hari'], a: 1, e: 'Grace standar 2 x 24 jam (48 jam).' },
    { q: 'Pelanggan minta booking grace padahal internetnya masih aktif. Apa yang dilakukan?', o: ['Langsung bypass', 'Informasikan sistem belum bisa memproses selama internet aktif', 'Minta approval SPV', 'Buat ticket ke billing'], a: 1, e: 'Grace tidak boleh di-booking saat internet masih aktif; gunakan template edukasi.' },
    { q: 'Grace kedua di bulan yang sama membutuhkan…', o: ['Tidak boleh sama sekali', 'Persetujuan SPV', 'Bukti transfer', 'Email ke accounting'], a: 1, e: 'Lebih dari 1 kali sebulan wajib persetujuan SPV.' },
  ] },
{ id: 'kelengkapan-administrasi', cat: 'admin', title: 'Kelengkapan Administrasi (Inactive, Terminasi, Refund, Ganti Paket, dll)', src: N('1dc9b0fbceac80448789ca6fca4ff03e'),
  summary: 'Syarat & alur request administrasi pelanggan yang paling sering masuk.',
  body: `## Inactive Temporary
- Biaya **Rp100.000/bulan** (Intracity free), durasi **1–3 bulan**.
- Form **GX Document + KTP**; request diajukan tanggal **30/31** via ticket GX-One.
- ONU diambil; bila ONU tidak dikembalikan dikenakan kompensasi Rp333.000.
## Terminasi
- Minimal berlangganan **1 tahun** dan seluruh tagihan lunas; jadwalkan **dismantle** terlebih dulu.
## Refund
- Proses **1–2 minggu**, request lewat email ke billing + accounting.
## Change Package
- **Upgrade** bisa kapan saja (prorata). **Downgrade** hanya tanggal **1** atau saat renewal.
- Cek spesifikasi router pelanggan sebelum upgrade.
## Change Billing Period & Ownership
- Ganti periode billing saat **renewal**.
- Change Ownership biaya **Rp100.000**, request via email lalu ticket.
## Reactivation & Pemindahan Dana
- Detail reaktivasi ada di materi **Reactivation Account**.
- Pemindahan dana: email + ticket ke Billing Helpdesk.`,
  quiz: [
    { q: 'Biaya Inactive Temporary per bulan (non-Intracity) adalah…', o: ['Gratis', 'Rp50.000', 'Rp100.000', 'Rp333.000'], a: 2, e: 'Inactive Rp100.000/bulan, maksimal 3 bulan; Intracity free.' },
    { q: 'Kapan downgrade paket boleh dilakukan?', o: ['Kapan saja', 'Tanggal 1 atau saat renewal', 'Tanggal 25', 'Hanya akhir tahun'], a: 1, e: 'Downgrade hanya tanggal 1 atau saat renewal; upgrade bisa kapan saja.' },
    { q: 'Syarat terminasi adalah…', o: ['Minimal 6 bulan', 'Minimal 1 tahun & tagihan lunas', 'Cukup email', 'Bayar Rp100.000'], a: 1, e: 'Terminasi minimal 1 tahun berlangganan dan semua tagihan lunas.' },
  ] },
{ id: 'reactivation', out: 1, cat: 'admin', title: 'Reactivation Account', src: N('30c9b0fbceac80b8a407ef6ef2060ce2'),
  summary: 'Aturan aktivasi kembali akun Inactive, Blocked, dan Terminasi beserta program retention.',
  body: `## Status akun
- **Inactive** (permintaan pelanggan, maks. 3 bulan) → terhitung reaktivasi.
- **Blocked < 1 bulan** → tidak terhitung reaktivasi.
- **Blocked > 1 bulan** → terhitung reaktivasi.
- **Terminasi dini** (tidak bayar 3 bulan berturut-turut / by request) → harus **pasang baru lewat Sales**.
## A. Inactive
- Lunasi biaya Inactive (Rp100.000/bulan) + **prorata bulan berjalan**.
- Prorata = Harga Paket ÷ jumlah hari dalam bulan × jumlah hari pemakaian.
- Setelah bayar → ticket GX-One ke Billing Helpdesk → aktif maks. **1x24 jam**.
## B. Blocked < 1 bulan
- Wajib lunas penuh, tidak ada penghapusan piutang, aktif otomatis maks. 1x24 jam.
## C. Blocked > 1 bulan
- Opsi 1: lunasi seluruh tunggakan.
- Opsi 2: **Program Retention** — bayar 3 / 6 / 12 bulan; piutang internet sebelumnya bisa dihapus, billing direset dari tanggal reaktivasi. Tidak berlaku untuk tunggakan perangkat.
## Prosedur internal sebelum reaktivasi
1. Cek histori pembongkaran.
2. Cek status ONU — WD / Power Off / Power Issue → jadwalkan teknisi (**free visit**).
3. ONU sudah dibongkar → jadwalkan teknisi (free visit).
4. Ajukan reaktivasi via GX-One ke Billing Helpdesk & pantau progres.
5. Informasikan pelanggan + kirim tagihan tertunggak; buat ticket report lengkap.
## Eskalasi khusus
- Hard complaint / kendala finansial / permintaan di luar kebijakan → kirim ke SPV: data akun, detail kendala, langkah yang sudah dilakukan, saran solusi. **Tunggu approval** sebelum memberi keputusan.`,
  quiz: [
    { q: 'Akun Blocked kurang dari 1 bulan…', o: ['Masuk program retention', 'Wajib lunas penuh, tidak terhitung reaktivasi', 'Harus pasang baru', 'Gratis aktif kembali'], a: 1, e: 'Blocked < 1 bulan wajib lunas penuh dan tidak masuk program retention.' },
    { q: 'Keuntungan Program Retention untuk Blocked > 1 bulan adalah…', o: ['Gratis 3 bulan', 'Piutang internet sebelumnya bisa dihapus', 'Diskon perangkat', 'Upgrade gratis'], a: 1, e: 'Piutang internet sebelumnya dapat dihapus dan billing direset (bukan tunggakan perangkat).' },
    { q: 'Pelanggan terminasi dini ingin aktif lagi. Caranya…', o: ['Reaktivasi via ticket', 'Pasang baru lewat Sales', 'Bayar prorata', 'Grace 48 jam'], a: 1, e: 'Terminasi tidak terhitung reaktivasi → harus pasang baru oleh Sales.' },
    { q: 'Sebelum reaktivasi, ONU pelanggan terdeteksi Power Off. Tindakannya…', o: ['Tolak reaktivasi', 'Jadwalkan teknisi (free visit)', 'Charge kunjungan Rp100.000', 'Abaikan'], a: 1, e: 'ONU WD/Power Off/Power Issue → jadwalkan teknisi dengan free visit.' },
  ] },
{ id: 'faktur-pajak', cat: 'admin', title: 'Permintaan Faktur Pajak & PPh 23', src: N('30c9b0fbceac809299c2fb1215ba945b'),
  summary: 'Dokumen, alur internal, dan perhitungan PPh 23 2% / PPN 11% untuk request faktur pajak.',
  body: `## Persyaratan dokumen
- Formulir Permintaan Faktur Pajak (**GX Document**) yang sudah ditandatangani.
- Salinan **KTP** pemilik akun dan **NPWP aktif** (personal maupun perusahaan).
- Dokumen belum lengkap → request tidak bisa diproses.
## Wajib ditanyakan CSO
> "Apakah pelanggan akan melakukan pelaporan atau pemotongan PPh 23 sebesar 2%?"
- **Ya** → catat di sistem, invoice berikutnya dipotong 2%, pelaporan langsung oleh pelanggan (tercatat otomatis di Coretax, bukti tidak perlu di-email).
- **Tidak** → catat di sistem, invoice dibayar penuh.
## Alur internal
1. Pastikan dokumen lengkap.
2. Kirim email permintaan ke **Billing Helpdesk**.
3. Buat ticket GX-One (subject = salinan subject email) → **Send to Billing Helpdesk**.
4. Billing Helpdesk memproses & verifikasi di Coretax.
5. Informasikan pelanggan dan buat report ticket lengkap.
## Perhitungan (harga dasar Rp1.000.000)
- PPN 11% = Rp110.000; PPh 23 = 2% × harga dasar **sebelum PPN** = Rp20.000.
- Dengan PPh 23: 1.000.000 + 110.000 − 20.000 = **Rp1.090.000**.
- Tanpa PPh 23: **Rp1.110.000**.
## Catatan
- Pelanggan boleh minta pemotongan PPh 23 **tanpa** faktur pajak → cukup ticket ke Billing Helpdesk + capture percakapan, tanpa form & NPWP.`,
  quiz: [
    { q: 'PPh 23 dihitung dari…', o: ['Total setelah PPN', 'Harga dasar sebelum PPN', 'PPN saja', 'Total tahunan'], a: 1, e: 'PPh 23 = 2% dari harga dasar sebelum PPN.' },
    { q: 'Harga dasar Rp1.000.000, pelanggan memotong PPh 23. Total bayar…', o: ['Rp1.110.000', 'Rp1.090.000', 'Rp1.000.000', 'Rp980.000'], a: 1, e: '1.000.000 + 110.000 − 20.000 = Rp1.090.000.' },
    { q: 'Dokumen yang TIDAK diperlukan untuk faktur pajak adalah…', o: ['Form GX Document', 'KTP', 'NPWP aktif', 'Foto ONU'], a: 3, e: 'Syaratnya form GX Document, KTP, dan NPWP aktif.' },
  ] },
{ id: 'proforma-invoice', cat: 'admin', title: 'Proforma & Invoice', src: N('25d9b0fbceac80ceb16afa1c1aad844c'),
  summary: 'Beda proforma dan invoice, masa berlaku, dan alur ticket-nya.',
  body: `## Definisi
- **Proforma** = penawaran / quotation sebelum tagihan resmi. Proforma hardware berlaku **1 minggu**.
- **Invoice** = tagihan resmi; jatuh tempo **7 hari** setelah terbit, lewat itu layanan auto-disconnect.
## Alur
1. Request lewat ticket **GX-One** ke Billing Helpdesk.
2. Nomor ticket proforma diinfokan di **group CSO**.
3. Pelanggan approve proforma → invoice terbit → pelanggan bayar → pekerjaan dijadwalkan.
## Billing Statement
- **Billing Statement** = ringkasan / rekap tagihan akun customer dalam periode tertentu: daftar invoice, pembayaran yang masuk, dan saldo (credit / sisa tagihan).
- Billing statement **bukan tagihan baru** — dipakai untuk melihat riwayat & posisi tagihan customer.
- Panduan membaca tagihan untuk customer: https://globalxtreme.net/info/understanding-bill`,
  addBody: `## Billing Statement
- **Billing Statement** = ringkasan / rekap tagihan akun customer dalam periode tertentu: daftar invoice, pembayaran yang masuk, dan saldo (credit / sisa tagihan).
- Billing statement **bukan tagihan baru** — dipakai untuk melihat riwayat & posisi tagihan customer.
- Panduan membaca tagihan untuk customer: https://globalxtreme.net/info/understanding-bill`,
  quiz: [
    { q: 'Billing statement adalah…', o: ['Rekap tagihan, pembayaran & saldo akun dalam satu periode', 'Penawaran harga sebelum tagihan resmi', 'Tagihan resmi yang jatuh tempo 7 hari', 'Bukti potong PPh 23'], a: 0, e: 'Billing statement = ringkasan invoice, pembayaran, dan saldo akun — bukan tagihan baru.' },
    { q: 'Masa berlaku proforma hardware adalah…', o: ['1 hari', '1 minggu', '1 bulan', 'Tidak ada batas'], a: 1, e: 'Proforma hardware berlaku 1 minggu.' },
    { q: 'Invoice jatuh tempo berapa hari setelah terbit?', o: ['3', '7', '14', '30'], a: 1, e: 'Invoice jatuh tempo 7 hari setelah terbit.' },
  ] },
{ id: 'post-payment', cat: 'admin', title: 'Post Payment (Transfer Rekening Umum)',
  summary: 'Kapan post payment diproses dan alur ticket-nya untuk customer yang bayar lewat rekening umum.',
  body: `## Kapan diproses
- Post payment diproses **setelah** ada **bukti transfer (proof of transfer)** dari customer.
- Berlaku untuk customer yang melakukan pembayaran lewat **rekening umum**.
## Prosedur
1. Terima & cek bukti transfer dari customer.
2. Kirim email post payment seperti prosedur biasa (prosedur tetap sama).
3. Setelah email terkirim, **buat ticket sendiri — create & solved sendiri**.
## Kategori ticket
- **Info → Billing → Post Payment**.`,
  quiz: [
    { q: 'Post payment untuk customer yang bayar lewat rekening umum diproses setelah…', o: ['Customer menelepon CS', 'Ada bukti transfer dari customer', 'Invoice jatuh tempo', 'Finance mengirim laporan bulanan'], a: 1, e: 'Post payment diproses setelah mendapat proof transfer dari customer.' },
    { q: 'Setelah email post payment terkirim, ticket-nya…', o: ['Dikirim ke Billing Helpdesk', 'Dibuat & di-solved sendiri oleh CSO', 'Tidak perlu dibuat', 'Ditunggu sampai customer konfirmasi'], a: 1, e: 'Prosedurnya tetap sama: ticket create & solved sendiri setelah email.' },
    { q: 'Kategori ticket untuk post payment adalah…', o: ['Info → Billing → Post Payment', 'Complaint → Billing Problem', 'Info → Account → Activation', 'Info → Package → Promotion'], a: 0, e: 'Post payment masuk kategori Info → Billing → Post Payment.' },
  ] },
{ id: 'changing-customer-data', out: 1, cat: 'admin', title: 'Changing Customer Data', src: N('2be9b0fbceac805dba81e03923d19f24'),
  summary: 'Alur perubahan data pelanggan lewat GX Document + ticket ke Billing Helpdesk.',
  body: `## Alur
1. Pelanggan mengisi form **GX Document**.
2. CSO membuat ticket GX-One, lampirkan dokumen, tulis deskripsi detail.
3. **Send to Billing Helpdesk**. Status di Billing Helpdesk: In Progress → **Send to CSO** setelah selesai.
4. Nomor ticket proforma (bila ada) dikirim ke group CSO.
> Google Form **sudah tidak dipakai**.
## Masih via email
- Trial, refund, dan stop layanan TV.`,
  quiz: [
    { q: 'Perubahan data pelanggan sekarang diajukan lewat…', o: ['Google Form', 'GX Document + ticket GX-One', 'Chat WA', 'Telepon'], a: 1, e: 'Google Form tidak dipakai lagi; gunakan GX Document + ticket.' },
    { q: 'Request mana yang masih lewat email?', o: ['Change ownership', 'Trial, refund & stop TV', 'Upgrade paket', 'Ganti alamat'], a: 1, e: 'Trial, refund, dan stop TV masih diproses via email.' },
  ] },
{ id: 'upgrade-vip', cat: 'admin', title: 'Upgrade Package (Group VIP)', src: N('2e19b0fbceac80b08319e9127732ad6a'),
  summary: 'Alur klaim upgrade package dari Group VIP.',
  body: `- Upgrade package dari tim handling Group VIP **wajib dilempar ke Team CSO** via chat ke **0361-736811**.
- Penanganan **random** — CSO yang menerima chat bertanggung jawab membantu proses upgrade.
- Upgrade dari **Team Leader** (khususnya Group VIP) wajib dilempar ke chat CSO; **TL tidak boleh memproses langsung**.
- Bila tim Helpdesk Group VIP / PIC tidak in charge dan dibantu **CSO piket**, CSO piket boleh memproses upgrade.
> Lihat juga Flow Account Manager poin Upgrade Package (form dilengkapi AM lalu di-share ke WA Primary).`,
  quiz: [
    { q: 'Upgrade package dari Group VIP dilempar ke nomor…', o: ['361-736-822', '0361-736811', 'Nomor pribadi AM', 'Email billing'], a: 1, e: 'Dilempar ke chat CSO di 0361-736811.' },
    { q: 'Bolehkah Team Leader memproses upgrade package langsung?', o: ['Boleh', 'Tidak, wajib dilempar ke chat CSO', 'Boleh jika VIP', 'Hanya akhir bulan'], a: 1, e: 'TL tidak diperkenankan memproses upgrade secara langsung.' },
  ] },
{ id: 'maintenance-fee', cat: 'admin', title: 'Maintenance Fee (Price List Jasa & Instalasi Kabel)', src: N('3fe9b0fbceac809e9fd6f0b181028d59'),
  summary: 'Daftar harga jasa maintenance regular case dan instalasi kabel LAN/FO (exclude PPN, garansi 1 bulan).',
  body: `> Semua harga **exclude PPN**, garansi **1 bulan**.
## Jasa setting / troubleshooting (per node/titik)
- Dedicated Router Standard Setup (NAT, DHCP, firewall) — **Rp300.000**
- Dedicated Router Full Setup (QoS, hotspot, VPN, load balance, VLAN) — **Rp1.000.000**
- Wireless Router Setup — Rp150.000 (free bila alat beli di GX)
- Access Point Setting — Rp150.000 (free bila alat beli di GX)
- Unmanaged Switch — Rp100.000; Managed Switch — Rp200.000
- Extender / Repeater / Mesh — Rp150.000 (free bila alat beli di GX)
- CCTV Online (setting only) — Rp150.000; IoT / Smart Home online — Rp150.000
- LAN Mapping — Rp100.000; Cable Organization — Rp100.000; Cable Tracing & Repairing — Rp100.000
- Problem solving connection issue di sisi customer — **Rp100.000/visit**
- Ganti SSID & password WiFi (visit on site) — Rp100.000
- Application issue consulting — Rp150.000/case
- Network Improvement Consulting (survey) — Rumah/Villa Rp100.000, Resto/Bar/Office Rp150.000, Hotel/Kompleks Villa Rp300.000; **biaya survey dikembalikan bila penawaran disetujui**.
## Instalasi kabel
- Kabel < 1 m dari ONU: **free** untuk new customer & customer priority; existing customer **Rp100.000/titik**.
- Tanpa conduit jalur normal Rp5.000/m; masuk plafon / medan sulit Rp15.000/m.
- Ducting / TC cable Rp5.000/m; PVC conduit normal Rp5.000/m; PVC conduit plafon/sulit Rp15.000/m.
- Galian tanah normal Rp25.000/m; galian paving/cor + penutupan Rp75.000/m.
- Wall chaser / bobokan (tanpa plester) Rp15.000/m.
- Terminasi ke patch panel / wall plate Rp50.000/titik.
- FO OTB terminating Rp50.000/core; FO splicing Rp50.000/core.
- Aksesoris gratis: klem, cable ties, RJ45 curah, isolasi, double tape, label. RJ45 premium & material dihitung terpisah.`,
  quiz: [
    { q: 'Biaya problem solving koneksi di sisi customer adalah…', o: ['Gratis', 'Rp100.000/visit', 'Rp300.000', 'Rp1.000.000'], a: 1, e: 'Problem Solving Connection Issue (customer side) Rp100.000/visit.' },
    { q: 'Pemasangan kabel < 1 m dari ONU untuk pelanggan baru…', o: ['Rp100.000', 'Rp5.000/m', 'Free', 'Rp50.000'], a: 2, e: 'Free untuk new customer & customer priority; existing customer Rp100.000.' },
    { q: 'Biaya survey Network Improvement Consulting dikembalikan jika…', o: ['Pelanggan VIP', 'Pelanggan menyetujui penawaran', 'Survey < 1 jam', 'Tidak pernah'], a: 1, e: 'Jika solusi/penawaran disetujui, biaya survey dikembalikan.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'flow-handling', cat: 'umum', title: 'Flow Handling Customer (Chat, Phone, Walk-in)', src: N('2769b0fbceac8069add1de78ace568b1'),
  summary: '9 tahap wajib/kondisional saat handling customer, plus opsi informasi sebelum menekan Resolved.',
  body: `## 9 tahap handling
1. **Salam & Verifikasi** (wajib) — minta Service Location ID / nomor pelanggan.
2. **Empati singkat** (wajib).
3. **Probing inti & ringkas ulang** (wajib) — sejak kapan, status lampu PON/LOS/Internet, tes 1 perangkat via LAN, speedtest; untuk billing: periode, tanggal & metode bayar terakhir, perubahan paket.
4. **Quick fix** (wajib) — refresh sesi dari sistem + minta reboot ONU & router ±30 detik; untuk billing kirim rincian tagihan.
5. Eskalasi / penugasan teknis (kondisional) — local network: **self-repair dipandu technical support (gratis)** atau **kunjungan teknisi (berbayar Rp100.000/visit)**.
6. **Set ekspektasi & dokumentasi** (wajib) — sebutkan **nomor tiket** & kanal update.
7. Edukasi singkat (opsional) — 5 GHz untuk jarak dekat, 2.4 GHz untuk jangkauan; cek folder Spam untuk email tagihan.
8. **Closing & konfirmasi kebutuhan** (wajib).
9. **Informasi pra-Resolved** (wajib, pilih satu).
> Contoh kalimat di Notion **bukan template untuk copas** — sesuaikan dengan case.
## Opsi sebelum Resolved
- **A. No Response** — sampaikan percakapan diakhiri karena keterbatasan sistem + closing promo.
- **B. Masalah selesai** — ucapan terima kasih + closing promo.
- **C. Complaint** — **closing promo wajib**: diskon 10% (6 bulan) & 20% (12 bulan).
- **D. Non-complaint** — upsell ringan: upgrade premium, gratis router, diskon hingga 20%.`,
  quiz: [
    { q: 'Tahap mana yang bersifat kondisional (tidak selalu wajib)?', o: ['Salam & verifikasi', 'Eskalasi / penugasan teknis', 'Set ekspektasi & dokumentasi', 'Closing & konfirmasi'], a: 1, e: 'Eskalasi hanya dilakukan bila layanan belum pulih setelah quick fix.' },
    { q: 'Biaya kunjungan teknisi untuk masalah local network adalah…', o: ['Gratis', 'Rp50.000', 'Rp100.000 per kunjungan', 'Rp300.000'], a: 2, e: 'Opsi 2 kunjungan teknisi dijadwalkan dan berbayar Rp100.000/visit; self-repair gratis.' },
    { q: 'Untuk case complaint, closing promo…', o: ['Opsional', 'Wajib', 'Dilarang', 'Hanya untuk VIP'], a: 1, e: 'Complaint — closing promo wajib.' },
    { q: 'Di tahap Set Ekspektasi, apa yang wajib disampaikan?', o: ['Nama teknisi', 'Nomor tiket', 'Password WiFi', 'Nomor rekening'], a: 1, e: 'Dokumentasi wajib dengan nomor tiket.' },
  ] },
{ id: 'greeting-closing', cat: 'umum', title: 'Template Greeting & SOP Closing Chat (CSAT)', src: N('1e69b0fbceac80f7810bc0bdb47695e7'),
  summary: 'Struktur greeting, aturan kapan chat boleh di-close, dan template closing CSAT wajib (mulai 15 Oktober 2026).',
  body: `## SOP closing chat
- Chat menunggu konfirmasi boleh di-close **minimal 1 jam** setelah chat masuk / terakhir dibalas.
- Case sudah selesai → boleh langsung close tanpa menunggu 1 jam.
- Batas maksimal closing: **akhir shift** — semua chat harus ter-close sebelum shift berakhir.
- Klasifikasikan chat secara mandiri; jangan close terlalu cepat bila case belum jelas.
## Greeting (panduan, boleh disesuaikan)
- **Tanpa User ID**: sapa nama, minta maaf atas ketidaknyamanan, minta Service Location ID / nomor pelanggan, tutup dengan "[Nama CSO] – GlobalXtreme".
- **Dengan User ID**: terima kasih atas detailnya, minta maaf, sampaikan akan lanjut pengecekan.
- **Umum**: "Senang bisa terhubung dengan Anda hari ini 😊 Ada informasi atau bantuan yang bisa kami berikan hari ini?"
## Closing CSAT — WAJIB (update 15 Oktober 2026)
> Satu-satunya template closing, dikirim dalam **1 bubble chat**.
- ID: "Terima kasih sudah menghubungi GlobalXtreme 😊 Kami harap layanan kami hari ini membantu Anda. Mohon kesediaannya mengisi survei singkat berikut (±1 menit): https://bit.ly/4xajHIt"
- EN: "Thank you for contacting GlobalXtreme 😊 We hope our service was helpful today. Please help us by completing this short survey (±1 minute): https://bit.ly/4xajHIt"`,
  quiz: [
    { q: 'Waktu minimum sebelum chat yang menunggu konfirmasi boleh di-close?', o: ['15 menit', '30 menit', '1 jam', '3 jam'], a: 2, e: 'Minimal 1 jam setelah chat masuk atau terakhir dibalas.' },
    { q: 'Sejak 15 Oktober 2026, template closing yang dipakai adalah…', o: ['Closing promo saja', 'Closing CSAT dalam 1 bubble chat', 'Bebas', 'Tanpa closing'], a: 1, e: 'Closing CSAT menjadi satu-satunya template closing, dikirim dalam 1 bubble.' },
    { q: 'Batas maksimal menahan chat yang menunggu konfirmasi adalah…', o: ['Besok pagi', 'Akhir shift', '24 jam', 'Tidak ada batas'], a: 1, e: 'Chat paling lambat di-close saat shift berakhir.' },
  ] },
{ id: 'cs-language', cat: 'umum', title: 'Customer Service Language & NATO Phonetic Alphabet', src: N('18c9b0fbceac814a877dd168beed6649'),
  summary: 'Padanan istilah yang lebih profesional untuk pelanggan, dan ejaan fonetik untuk telepon.',
  body: `## Istilah CS
- Kerusakan → **Gangguan Teknis**; Kesalahan → **Error / Gangguan**
- Lapor → **Ajukan Tiket**; Umpan balik → **Feedback**; Cek ulang → **Revisi / Validasi Ulang**
- Jawab → **Respon**; Menghubungi kembali → **Follow-up**; Penyelesaian → **Solusi**
- Pemberitahuan → **Notifikasi**; Bukti pembayaran → **Konfirmasi Pembayaran**
- Terminasi → **Penutupan Akun (Account Closure)**; Inaktif → **Penangguhan Sementara**
- Blokir → **Suspensi (Suspension of Service)**; Biaya tambahan → **Charge / Fee**; Pindahkan data → **Migrasi Data**
## NATO Phonetic Alphabet (dipakai saat mengeja UID/email via telepon)
- A Alpha · B Bravo · C Charlie · D Delta · E Echo · F Foxtrot · G Golf · H Hotel · I India
- J Juliet · K Kilo · L Lima · M Mike · N November · O Oscar · P Papa · Q Quebec · R Romeo
- S Sierra · T Tango · U Uniform · V Victor · W Whiskey · X X-ray · Y Yankee · Z Zulu`,
  quiz: [
    { q: 'Istilah CS yang tepat untuk "blokir" adalah…', o: ['Terminasi', 'Suspensi / Penangguhan', 'Migrasi', 'Inaktif'], a: 1, e: 'Blokir = Suspensi (Suspension of Service).' },
    { q: 'Huruf "Q" dalam NATO phonetic adalah…', o: ['Queen', 'Quebec', 'Quarter', 'Quick'], a: 1, e: 'Q = Quebec (keh-BECK).' },
    { q: '"Terminasi" disampaikan ke pelanggan sebagai…', o: ['Penangguhan Sementara', 'Penutupan Akun', 'Suspensi', 'Feedback'], a: 1, e: 'Terminasi = Closing / Penutupan Akun (Account Closure).' },
  ] },
{ id: 'service-channels', cat: 'umum', title: 'Service Channels & Jobdesk CS / CC / Piket / Shift 3', src: N('35f9b0fbceac80c5a193cbc05f6c149a'),
  summary: 'Pembagian kanal layanan dan jobdesk tiap peran di divisi Customer Service.',
  body: `## Customer Service (CS)
- Walk-in customer, Omnichannel (Qiscus), Email.
## Contact Center (CC)
- Phone call, Omnichannel (Qiscus).
## Piket CC (pagi & siang, 1 orang per pos)
1. **Backup Helpdesk & Account Manager** — login Qiscus Helpdesk, bantu kebutuhan Helpdesk & AM.
2. **MyGX & Qiscus** — monitoring & handling customer via MyGX & Qiscus.
3. **Tawk.to, PP & Group Ticket Request CTSO** — handling Tawk.to, monitoring List PP & group CTSO.
## Shift 3 (night shift / full backup operasional)
- Mengawal List Wiredown (jobdesk Dispatch Bravo) & mengisi link penjadwalan Maintenance hari berikutnya.
- Monitoring outage GX Network.
- Handling Qiscus, Cust Support, WhatsApp Piket (jobdesk Helpdesk), Qiscus, email, Tawk.to, MyGX, incoming call.
- Serah terima pengawalan saat pergantian shift (Serter) & monitoring List PP.
> Qiscus & Tawk.to sudah ditandai **discontinued** di Notion — ikuti arahan SPV terbaru.`,
  quiz: [
    { q: 'Kanal yang ditangani CS (bukan CC) adalah…', o: ['Phone call', 'Walk-in, Qiscus & Email', 'Hanya telepon', 'Group VIP'], a: 1, e: 'CS: walk-in, omnichannel (Qiscus), email. CC: phone & Qiscus.' },
    { q: 'Siapa yang mengawal List Wiredown pada malam hari?', o: ['Helpdesk', 'Shift 3', 'Piket pagi', 'Account Manager'], a: 1, e: 'Shift 3 mengawal List Wiredown (jobdesk Dispatch Bravo).' },
  ] },
{ id: 'aturan-lobby', cat: 'umum', title: 'Aturan Area Lobby & Grooming CSO', src: N('2339b0fbceac80439a14c154c1637d58'),
  summary: 'Larangan saat incharge di lobby Badung/Denpasar dan standar grooming divisi.',
  body: `## Larangan di area lobby
- Tidak memakai seragam sebagaimana mestinya (tanpa name tag, rambut acak-acakan, sandal, dll). Baju Anniversary GX hanya hari Minggu dan harus seragam dengan rekan.
- **Makan & minum di lobby** — gunakan cafetaria; simpan makanan di loker.
- Menempel password / data penting dengan sticky notes — budayakan **clean desk**.
- Membiarkan form registrasi / perubahan data / pembayaran berserakan — simpan di laci & serahkan ke admin.
## Penempatan CC di Lobby Badung (Sabtu, Minggu, libur nasional — 1 orang)
- **Senior (> 1 tahun)**: ambil antrian & handling customer sesuai SOP lobby.
- **Junior (< 1 tahun)**: tidak ambil antrian, fokus chat, tetap menyapa, mengamati & mempelajari aturan lobby.
> Pelanggaran dicatat di personal record dan diproses tim HC.
## Grooming
- Kaos kaki menutup mata kaki & senada; flatshoes hanya stocking warna kulit; **tidak boleh sepatu sandal**.
- Baju tidak dimasukkan; tidak memakai masker bila sehat.
- **Wajib deodoran & parfum**, jaga kebersihan mulut.
- Wanita: makeup natural profesional, rambut rapi. Pria: rambut rapi, tidak gondrong, tanpa kumis/jenggot.`,
  quiz: [
    { q: 'CSO junior yang ditempatkan di Lobby Badung saat weekend…', o: ['Mengambil antrian', 'Fokus chat, tidak mengambil antrian', 'Libur', 'Menjadi kasir'], a: 1, e: 'Junior (< 1 tahun) fokus handling chat dan mempelajari aturan lobby.' },
    { q: 'Di mana CSO boleh makan saat bertugas di lobby?', o: ['Meja lobby', 'Cafetaria', 'Ruang tunggu customer', 'Di mana saja'], a: 1, e: 'Makan & minum di cafetaria; lobby adalah image perusahaan.' },
  ] },
{ id: 'follow-up-blokir', out: 1, cat: 'admin', title: 'Follow Up User Blokir (Retention Harian)', src: N('2819b0fbceac8074972ecce170bfb23d'),
  summary: 'Target follow up 2 UID blokir per hari beserta kriteria dan template pesannya.',
  body: `## SOP
- Setiap CSO **wajib follow up 2 UID per hari** dan **wajib buat tiket** untuk setiap follow up.
## Kriteria UID
- Status **BLOKIR**.
- Umur blokir **maksimal 3 bulan ke belakang** (contoh Oktober → Juli–September).
- **Belum di-follow up dalam 7 hari terakhir**.
## Isi pesan (ID / EN)
- Sapa nama → info **ID, Paket, Alamat** → status nonaktif sementara karena pembayaran periode {Start}–{End} belum diterima.
- Tawarkan perpanjangan **6 bulan (diskon 10%)** atau **12 bulan (diskon 20%)**.
- Minta bukti bayar bila sudah membayar → tanda tangan "[Nama CSO] – GlobalXtreme".`,
  quiz: [
    { q: 'Berapa UID blokir yang wajib di-follow up tiap CSO per hari?', o: ['1', '2', '5', '10'], a: 1, e: 'Wajib follow up 2 UID per hari dan buat tiket.' },
    { q: 'UID blokir sejak 5 bulan lalu…', o: ['Wajib di-follow up', 'Tidak masuk kriteria (maks. 3 bulan)', 'Di-terminasi', 'Diberi grace'], a: 1, e: 'Umur blokir maksimal 3 bulan ke belakang.' },
    { q: 'Penawaran yang disampaikan di pesan follow up blokir adalah…', o: ['Gratis 1 bulan', '6 bulan diskon 10% / 12 bulan diskon 20%', 'Upgrade gratis', 'Potongan PPN'], a: 1, e: 'Perpanjangan 6 bulan (10%) atau 12 bulan (20%).' },
  ] },
{ id: 'e-form', cat: 'admin', title: 'E-Form GX Document (update 2 November 2026)', src: N('2049b0fbceac8043a3e9e8956ac82a17'),
  summary: 'Cara membuat & mengirim form perubahan data lewat GX Document dengan verifikasi OTP email.',
  body: `> Update 2 November 2026: email pelanggan **wajib valid & aktif** (verifikasi **OTP 6 digit**), Settings wajib diatur, pelanggan menyetujui Electronic Signature Disclosure, penulisan wajib rapi.
## A. Membuat form
1. Buka https://docs.globalxtreme.net/ dan login akun GX Document masing-masing (belum punya password → cari email "Your GlobalXtreme Document Manager account" di mail dps).
2. Menu **Template** → pilih dokumen → **Send v1 for signature**.
3. Isi **Document name**, **email (valid)**, **nama pelanggan**, **nomor telepon** → Save.
4. Isi data keperluan pelanggan — data langsung tersimpan dan **tidak bisa diubah pelanggan**.
## Aturan pengisian (wajib)
- **Huruf kapital di awal setiap kata** (Made Budi Santosa), singkatan sesuai aslinya.
- **Kode paket copy-paste dari GXOne**, jangan diketik ulang.
- Cek typo, spasi ganda, dan angka.
## B. Settings & kirim
- **Title**: Nama Form - Account ID; **Remind Every**: 3 Days; **Expires On**: 1 minggu sejak dibuat → **Save settings**.
- Klik **Send for signing** (beda dengan "Send v1 for signature"), copy link, kirim ke pelanggan.
## C. Sisi pelanggan
- Verifikasi OTP 6 digit dari email → **Verify and Continue** → setujui Electronic Signature Disclosure → tanda tangan.
## D. Monitoring
- Pantau progress lewat link dokumen atau langsung di GX Document.`,
  quiz: [
    { q: 'Mengapa email pelanggan wajib valid sejak 2 November 2026?', o: ['Untuk promo', 'Pelanggan verifikasi lewat OTP 6 digit di email', 'Untuk invoice', 'Tidak wajib'], a: 1, e: 'Pelanggan harus memasukkan kode OTP yang dikirim ke email sebelum tanda tangan.' },
    { q: 'Setting "Expires On" form diatur…', o: ['1 hari', '3 hari', '1 minggu sejak dibuat', '1 bulan'], a: 2, e: 'Remind Every 3 Days, Expires On 1 minggu.' },
    { q: 'Kode paket di form harus…', o: ['Diketik manual', 'Copy-paste dari GXOne', 'Ditulis pelanggan', 'Dikosongkan'], a: 1, e: 'Kode paket wajib copy-paste dari GXOne.' },
  ] },
{ id: 'cashier-dcr', cat: 'admin', title: 'Cashier — Daily Cashier Report (DCR)', src: N('2099b0fbceac80fba64edb374fceae74'),
  summary: 'Format laporan kasir harian CSO ke SPV.',
  body: `## Format DCR ke SPV
- Pembuka: "Dear SPV, berikut adalah Total Daily Cashier Report CSO [Nama] ([Tanggal])".
- **GlobalXtreme**: Total Cash, Total Debet/CC.
- **SBN**: Total Cash, Total Debet/CC.
- **Pasang Baru**: Total Cash, Total Debet/CC.
- **Promo Google Review**: daftar UID.
- Flow lengkap: https://globalxtreme.notion.site/Draft-Flow-Daily-Cashier-Report-DCR-6a3155ad60a1476db037088c98084f1f`,
  quiz: [
    { q: 'Kategori apa saja yang dilaporkan di DCR?', o: ['GlobalXtreme, SBN, Pasang Baru, Promo Google Review', 'Hanya GlobalXtreme', 'VIP & DIA', 'Refund saja'], a: 0, e: 'DCR memuat GlobalXtreme, SBN, Pasang Baru (cash & debet/CC) dan UID Promo Google Review.' },
  ] },
/* ============================ TEKNIS ============================ */
{ id: 'slot-lan', cat: 'teknis', title: 'Prosedur Booking Slot LAN', src: N('23f9b0fbceac8048971afc88eedd0d9c'),
  summary: 'Cara booking slot pekerjaan LAN lewat SPV Teknisi Maintenance (berlaku sejak 24 Juli 2025).',
  body: `- Link Slot LAN: https://globalxtreme.notion.site/SLOT-LAN-03ab3c7cee064978a5e768aa4bdf62a6
## Perubahan
- Sebelumnya: konfirmasi ke CTSO via personal chat.
- Sekarang: **booking melalui SPV Teknisi Maintenance (Nur & Galang)**.
## Prosedur
1. Booking di grup **WAG KOORDINASI CSO–CTSO–MNT** dengan **tag SPV Teknisi**.
2. Cantumkan **UserID pelanggan** dan **keterangan jadwal**.
3. Pastikan request sudah **di-reply / di-reaction SPV**. Booking boleh dilakukan sambil menunggu pembayaran.
4. Setelah pembayaran selesai, **update SPV dengan nomor tiket jadwal**.
5. Bila sudah bayar saat booking, cukup lampirkan nomor tiket jadwal LAN + tag SPV Teknisi.
> Saran/masukan prosedur → hubungi Andry.`,
  quiz: [
    { q: 'Booking slot LAN sekarang dilakukan melalui…', o: ['PC ke CTSO', 'Grup WAG Koordinasi CSO–CTSO–MNT dengan tag SPV Teknisi', 'Email', 'GX Connect'], a: 1, e: 'Booking lewat grup koordinasi dengan tag SPV Teknisi (Nur & Galang).' },
    { q: 'Bolehkah booking slot LAN sebelum pelanggan membayar?', o: ['Tidak boleh', 'Boleh, lalu update SPV dengan nomor tiket setelah bayar', 'Hanya untuk VIP', 'Hanya hari Senin'], a: 1, e: 'Booking boleh sambil menunggu pembayaran; setelah bayar update nomor tiket jadwal.' },
  ] },
{ id: 'router-spec', cat: 'teknis', title: 'Router Specification Data', src: N('28e9b0fbceac8085bd44e6a1af67324e'),
  summary: 'Referensi spesifikasi router untuk cek kesesuaian perangkat pelanggan (misal sebelum upgrade).',
  body: `- Spesifikasi router menentukan kinerja: kecepatan transfer, pita frekuensi, jangkauan, jumlah port, dan teknologi jaringan.
- Gunakan data ini untuk mengevaluasi apakah router pelanggan mendukung paket/kecepatan yang diminta.
- **Data Spesifikasi Router**: https://docs.google.com/spreadsheets/d/1wK0Ofs0ZgBXA5b0JjAZoq8yg1Wo_hjHC9fxnnJF8uJQ/edit?usp=sharing
> Terkait SOP Change Package: cek spesifikasi router sebelum upgrade.`,
  quiz: [
    { q: 'Kapan data spesifikasi router paling relevan dicek?', o: ['Saat refund', 'Sebelum upgrade paket', 'Saat ganti nama', 'Saat bayar Indomaret'], a: 1, e: 'Spesifikasi router dicek untuk memastikan perangkat mendukung paket yang di-upgrade.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'basic-technical', cat: 'teknis', title: 'Basic Technical Knowledge — Infrastruktur Fiber Optic', src: N('2849b0fbceac80bd8d58dae27c889fc5'),
  summary: 'Istilah perangkat & jaringan yang wajib dipahami CS: dari NAP sampai ONU, router dan switch.',
  body: `## Jaringan inti
- **NAP (Network Access Point)** — titik tempat banyak jaringan internet besar saling terhubung & bertukar data.
- **ISP** — penyedia layanan internet (contoh: GlobalXtreme, Indihome, Biznet).
- **Fiber Optic** — kabel kaca/plastik halus yang menghantar data dengan **cahaya**: cepat, jarak jauh, tahan gangguan listrik.
## Distribusi fiber
- **Joint Closure (JC)** — wadah pelindung sambungan kabel FO di jalur utama.
- **Dome** — JC berbentuk kubah untuk sambungan outdoor.
- **ODC (Optical Distribution Cabinet)** — lemari pembagi kabel dari feeder ke beberapa jalur distribusi.
- **Splitter** — membagi satu sinyal optik ke beberapa output (sistem PON).
- **FDB (Fiber Distribution Box)** / Terminal Port — kotak pembagi dari kabel utama ke kabel pelanggan.
## Di sisi pelanggan
- **Pigtail** — potongan FO pendek berkonektor untuk ke OTB/ONU.
- **OTB (Optical Termination Box)** — terminasi kabel FO luar ke dalam rumah; ada gulungan untuk menjaga power FO.
- **ONU** — mengubah sinyal cahaya menjadi data; menghubungkan fiber ke main router (box putih logo GlobalXtreme).
- **Router** — membagi koneksi & memberi IP ke perangkat. **Access Point** — memancarkan WiFi untuk area luas.
- **Switch** mengirim data ke perangkat tujuan saja (efisien); **Hub** ke semua port.
- **UTP** — kabel tembaga dipilin tanpa pelindung; **STP** — dengan shield untuk area banyak gangguan listrik.
## Alat teknisi
- **Joinkit** (perlengkapan sambung), **Fusion Splicer** (sambung permanen dengan panas), **Cleaver** (potong fiber rata), **OTDR** (deteksi titik putus/redaman).`,
  quiz: [
    { q: 'Perangkat di rumah pelanggan yang mengubah sinyal cahaya menjadi data adalah…', o: ['Router', 'ONU', 'ODC', 'Switch'], a: 1, e: 'ONU mengubah sinyal cahaya fiber menjadi sinyal data dan terhubung ke router.' },
    { q: 'Alat untuk mendeteksi titik putus pada kabel fiber optic adalah…', o: ['Cleaver', 'OTDR', 'Splitter', 'Pigtail'], a: 1, e: 'OTDR mengukur panjang, kualitas, dan lokasi gangguan fiber.' },
    { q: 'Perbedaan switch dan hub adalah…', o: ['Hub lebih cepat', 'Switch mengirim data hanya ke perangkat tujuan', 'Sama saja', 'Switch tanpa kabel'], a: 1, e: 'Switch lebih efisien karena mengirim data hanya ke port tujuan.' },
    { q: 'Kotak pembagi dari kabel utama ke kabel rumah pelanggan (terminal port) adalah…', o: ['FDB', 'OTB', 'Dome', 'NAP'], a: 0, e: 'FDB (Fiber Distribution Box) atau terminal port.' },
  ] },
{ id: 'bod-dia-intracity', cat: 'teknis', title: 'Bandwidth on Demand (BOD), DIA & Intracity', src: N('2829b0fbceac805593faed9b6dbef109'),
  summary: 'Rumus harga BOD, alur request ke Billing Helpdesk & NA, kuota BOD gratis DIA/Intracity, dan alur DIA.',
  body: `## BOD — penambahan bandwidth sementara
- Rumus: **(Harga paket ÷ jumlah hari dalam bulan) + 50%** per hari.
- Contoh Signature 400 Mbps Rp4.440.000: 4.440.000 ÷ 31 = 143.225 → +50% = 214.838/hari → 3 hari = **Rp644.514** (incl. pajak).
## Alur BOD
1. Email ke **Billing Helpdesk & NA** — subject "GX BALI – Permohonan BOD Akun ID [xxxxx]" berisi akun, paket, periode, total biaya.
2. Copy subject email → ticket GXOne ke Billing Helpdesk untuk invoice BOD.
3. Ticket baru **Send to NA** dengan remarks "Mohon bantu proses permintaan BOD" (+ subject email) → masuk grup Telegram CTSO–NA.
4. Cek ulang limiter di menu **Check ONU (GX-One)**.
5. Info pelanggan + lampirkan invoice; setelah periode selesai kirim permintaan penghentian BOD (email + ticket NA).
## Ketentuan BOD
- Hanya untuk **pelanggan existing**; bandwidth otomatis kembali ke paket semula.
- **DIA: free 2x/bulan**, **Intracity: free 1x/bulan**, maks. **3 hari per request**, total bandwidth maks. **1 Gbps** (termasuk paket existing).
- GlobalXtreme **tidak menyewakan router** → arahkan ke pihak ketiga (contoh https://my.monis.rent/).
## BOD Intracity
- Gratis dengan total **maks. 3 hari per bulan (akumulasi)**; khusus CNI free tidak terbatas.
- Bandwidth BOD bisa disesuaikan hingga kapasitas ONU pelanggan.
- Melebihi 3 hari → **jangan approve langsung**; eskalasi ke **PIC Intracity (Putri)** → koordinasi Head Sales.
## DIA (Dedicated Internet Access)
- Rasio **1:1** tanpa sharing, top priority service. Harga **Rp75.000/Mbps** (belum pajak), contoh 100 Mbps = Rp7.500.000/bulan.
- Alur: analisis kebutuhan → penawaran (SPV CS) → kontrak (Administrasi) → aktivasi NA (retail ↔ DIA butuh kunjungan teknisi untuk konfigurasi IP) → invoice Billing Helpdesk & monitoring SLA.
- Intracity: **Rp5.000/Mbps** (belum pajak).`,
  quiz: [
    { q: 'Rumus harga BOD per hari adalah…', o: ['Harga paket ÷ 30', '(Harga paket ÷ jumlah hari) + 50%', 'Harga paket × 2', 'Rp75.000/Mbps'], a: 1, e: 'BOD = (harga paket / jumlah hari dalam 1 bulan) + 50%.' },
    { q: 'Berapa kali BOD gratis per bulan untuk pelanggan DIA?', o: ['1 kali', '2 kali', '3 kali', 'Tidak ada'], a: 1, e: 'DIA free 2x/bulan, Intracity 1x/bulan, maks. 3 hari per request.' },
    { q: 'Pelanggan Intracity minta BOD yang membuat total > 3 hari bulan ini. Tindakannya…', o: ['Approve langsung', 'Eskalasi ke PIC Intracity (Putri)', 'Tolak', 'Charge otomatis'], a: 1, e: 'Wajib konfirmasi PIC Intracity yang lalu koordinasi dengan Head Sales.' },
    { q: 'Harga DIA per Mbps (belum pajak) adalah…', o: ['Rp5.000', 'Rp25.000', 'Rp75.000', 'Rp100.000'], a: 2, e: 'DIA Rp75.000/Mbps; Intracity Rp5.000/Mbps.' },
  ] },
{ id: 'divisi-peran', cat: 'umum', title: 'Divisi & Peran Tim di GlobalXtreme', src: N('1dc9b0fbceac80d9a964fd47f06bc4e5'),
  summary: 'Siapa mengerjakan apa — membantu CS tahu ke mana harus eskalasi.',
  body: `## Customer Service Officer (Head: Pak Rachmat)
- **Customer Service** — walk-in, chat/email, terima pembayaran new & existing, follow up keluhan.
- **Contact Center** — telepon, email, chat; respon cepat laporan gangguan.
- **Helpdesk Administrator** — request/keluhan dari line internal (Sales, CTSO, dll).
- **Billing Helpdesk** — data administrasi & billing, e-faktur, inactive, proforma, aktivasi pelanggan baru.
- **Dispatcher Alpha** — jadwal kunjungan **pelanggan baru**. **Dispatcher Bravo** — jadwal kunjungan **pelanggan existing**.
## Teknis
- **CTSO** (Head: Pak Dimas Tonang) — technical issue dengan panduan online; bila tidak selesai jadwalkan teknisi.
- **FO Installation Lastmile** (Pak Alan) — tarik FO dari FDB ke rumah + pasang ONU & OTB.
- **Customer Maintenance / CMT** (Pak Angga) — aktivasi router, maintenance reguler jaringan lokal, dismantle.
- **FO Maintenance / Wire-down** (Pak Bobi) — kabel putus, reposisi ONU/FO, survey jalur baru, perbaikan power ONU.
- **FO Backbone** (Pak Bobi) — kabel backbone ke FDB, pasang tiang/FDB/ODC.
- **FO Upgrading** (Pak Ajid) — tiang & distribusi FDB, pemindahan kabel udara ke tanah.
- **NA & NO** (Pak Purwoko / Pak Handaru) — infrastruktur jaringan, link budget, aktivasi network pelanggan baru.
## Pendukung
- GA (Bu Tini), HC (Bu Cecil) & L&D (Pak Malik), Software Development (Pak Wawan — CRM, GX Employee, MyGX, GXOne), Finance & Accounting (Pak Wayan), Marketing (Pak Arwin), Legal (Pak Artis), Logistics/Warehouse (Bu Dhani).
- Sales: Badung (Pak Anton), Denpasar Selatan (Pak Rizal), Denpasar Utara (Pak Dimas Agung) — sales lapangan, telesales, admin sales.`,
  quiz: [
    { q: 'Penjadwalan kunjungan pelanggan existing ditangani oleh…', o: ['Dispatcher Alpha', 'Dispatcher Bravo', 'Billing Helpdesk', 'Sales'], a: 1, e: 'Alpha = pelanggan baru, Bravo = pelanggan existing.' },
    { q: 'Tim yang menangani kabel FO putus adalah…', o: ['CMT', 'FO Maintenance (Wire-down)', 'NA', 'GA'], a: 1, e: 'FO Maintenance / Team Wire-down menangani kabel putus & kendala fisik FO.' },
    { q: 'Proses e-faktur & inactive temporary diproses oleh…', o: ['Billing Helpdesk', 'Dispatcher', 'CTSO', 'Marketing'], a: 0, e: 'Billing Helpdesk memproses permintaan administrasi pelanggan.' },
  ] },
{ id: 'gx-employee', cat: 'umum', title: 'GX Employee — Absensi & Salary Simulation', src: N('25a9b0fbceac80c38e7cd03dbc8968ab'),
  summary: 'Cara cek absensi dan gaji real-time di GX Employee.',
  body: `- Website: https://employee.globalxtreme-technologies.net/personal/attendance
## Absensi
- Cek absensi **wajib lewat website** GX Employee.
## Salary simulation
- Shift Correction, Personal Leave, dan Sick Leave dicek & di-approve **Pak Rachmat sekitar tanggal 27–29** — karena itu pre-salary di email & draft slip belum tentu sesuai.
- **Tidak perlu personal chat** Pak Rachmat untuk minta approve; tunggu info SPV.
- Cek gaji real-time: Web **My Salary → Simulation → Generate**; Apps **Pay Slip → Salary Simulation → Generate**.
> Pre-salary email & slip draft **tidak real time** — jangan dijadikan acuan.`,
  quiz: [
    { q: 'Cara cek gaji real-time di web GX Employee…', o: ['Lihat email pre-salary', 'My Salary → Simulation → Generate', 'Tanya HC', 'Slip draft'], a: 1, e: 'Gunakan Salary Simulation → Generate; pre-salary email tidak real time.' },
    { q: 'Approval shift correction & leave biasanya dilakukan sekitar tanggal…', o: ['1–3', '10–12', '20–22', '27–29'], a: 3, e: 'Dicek & di-approve Pak Rachmat sekitar tanggal 27–29.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'tech-admin-issues', cat: 'teknis', title: 'Technical & Administrative Issues — Alur Penanganan Keluhan', src: N('2849b0fbceac80059414f93c4c735303'),
  summary: 'Alur cek keluhan (verifikasi → bill → network → histori), diagnosa awal, penanganan power, visit, dan template Power Off.',
  body: `## Kanal komplain resmi
- WhatsApp CSO: 0361-736811 (1st line Qiscus), 0361-736822 (2nd line Qiscus), 0878-6120-0012 (Dispatcher Bravo), 0877-3331-1187 (Account Manager – Helpdesk).
- WhatsApp CTSO: 0819-9996-2272 (1st), 0878-6120-0009 (2nd).
- Email cso@globalxtreme.net · Telepon (0361) 736811 · Web chat globalxtreme.net · Walk-in Jl. Raya Kerobokan No. 388X · **MyGX** (otomatis membuat tiket di GXOne).
## Alur utama
1. **Catat komplain** — nama, ID layanan, kontak, deskripsi.
2. **Verifikasi akun** — nama, Circuit ID, alamat terdaftar.
3. **Bill checking** — ada tunggakan → arahkan bayar dulu sebelum troubleshooting.
4. **Network checking** — status perangkat, koneksi, performa di sistem monitoring.
5. **Histori ticket** — hindari duplikasi; repeat complaint beri note penanganan lanjutan.
## Diagnosa awal
- **Customer Education** — edukasi penggunaan/konfigurasi.
- **Port 1 LAN Down** — panduan cek LAN ONU-router; perlu lanjut → **Ticket Send to CTSO**.
- **Power Off** — cek kelistrikan & ONU; listrik normal tapi ONU off / LOS merah → jadwalkan FO maintenance.
- **Wire Down** — pastikan bukan masalah listrik → request kunjungan tim Wiredown.
- **Power Issue** — analisis ke NA (ONU atau FDB) → Wiredown / Upgrading.
## Penanganan power
- ONU power low/high → ticket ke **Dispatcher** (perbaikan Tim Wiredown).
- OLT power low/high → koordinasi **NA** via Telegram.
- FDB → update di WAG Harian Pekerjaan FDB (perbaikan tim Upgrading).
## Visit & penutupan
- Visit MNT reguler **Rp100.000/visit**; visit Wiredown / Upgrading tanpa biaya.
- Setelah WO closed → follow up pelanggan **maks. 2 kali (by call)**; masih kendala → "Solved & Create New Ticket".
- Ticket aktif wajib dikawal; **update progress setiap 15 menit** (status, estimasi, teknisi).
## Template Power Off (inti)
- Info modem/box putih terdeteksi mati → tanyakan pemadaman listrik → minta pastikan terhubung ke colokan → bila normal, minta **video kondisi modem**.`,
  quiz: [
    { q: 'Pelanggan komplain internet mati tapi masih ada tunggakan. Langkah pertama…', o: ['Langsung jadwalkan teknisi', 'Arahkan pembayaran dulu sebelum troubleshooting', 'Grace otomatis', 'Ticket ke NA'], a: 1, e: 'Bill checking: bila ada tunggakan, pelanggan diarahkan membayar terlebih dahulu.' },
    { q: 'ONU power low/high ditangani dengan…', o: ['Koordinasi NA via Telegram', 'Ticket ke Dispatcher (Tim Wiredown)', 'Email billing', 'Upgrade paket'], a: 1, e: 'ONU/User power → ticket ke Dispatcher, diperbaiki Tim Wiredown. OLT → NA.' },
    { q: 'Interval update progress ticket aktif ke pelanggan/divisi terkait…', o: ['5 menit', '15 menit', '1 jam', '1 hari'], a: 1, e: 'Update progress setiap 15 menit.' },
    { q: 'Listrik normal tapi ONU tetap off / LOS merah. Tindakannya…', o: ['Tutup case', 'Jadwalkan FO maintenance', 'Ganti paket', 'Refund'], a: 1, e: 'Power Off dengan listrik normal → jadwalkan FO maintenance.' },
  ] },
{ id: 'tv-transvision', cat: 'teknis', title: 'Troubleshooting TV Transvision', src: N('2d69b0fbceac801e8367ff2d0ad96c80'),
  summary: 'SOP kendala TV Transvision: cek administrasi dulu, semua kendala teknis langsung ke CTSO.',
  body: `> Transvision **discontinued untuk langganan baru** — SOP ini untuk pelanggan existing.
## 1. Pengecekan awal (wajib)
- Pastikan administrasi aman: pelanggan sudah **bayar / top up** (koordinasi Team Leader Unni/Tiyo bila perlu).
- Administrasi aman tapi masih bermasalah → kemungkinan bug sistem Transvision atau STB (mis. status RP).
## 2. Sudah bayar tapi TV belum bisa
1. CC/CSO konfirmasi status top up ke Team Leader.
2. TL kirim **SS bukti top up**.
3. Minta pelanggan mencoba lagi.
4. Masih gagal → **Open Ticket ke CTSO** + lampirkan SS bukti top up.
## 3. Kendala teknis
- Login–logout, penyesuaian tanggal & jam STB, bug sistem → **SELURUHNYA langsung ke CTSO**, tidak ditangani di level CC/CSO.
## 4. Case berulang → migrasi Postpaid
- Boleh disarankan bila pembayaran lancar tapi sering terputus.
- Wajib **penjadwalan teknisi H-1** sebelum masa langganan berakhir.
- Edukasi wajib: terminasi diajukan **minimal 1 bulan sebelumnya**, kalau tidak tetap ditagih; pastikan pelanggan paham & setuju.`,
  quiz: [
    { q: 'Kendala teknis STB Transvision (login–logout, jam STB) ditangani oleh…', o: ['CC/CSO', 'CTSO', 'Billing', 'Sales'], a: 1, e: 'Seluruh kendala teknis langsung diarahkan ke CTSO.' },
    { q: 'Setelah migrasi ke postpaid, terminasi harus diajukan…', o: ['Kapan saja', 'Minimal 1 bulan sebelumnya', '1 minggu sebelumnya', 'Tidak bisa terminasi'], a: 1, e: 'Wajib minimal 1 bulan sebelumnya, jika tidak tetap terhitung tagihan.' },
  ] },
{ id: 'crm-guide', cat: 'teknis', title: 'CRM User Guide', keep6: 'teknis', local: 1, src: N('18c9b0fbceac81ec9dcbd6ee43df5508'),   // isi lokal (bukan Notion): CRM tinggal 3 fungsi
  summary: 'CRM sekarang hanya dipakai untuk check inventory, check harga barang, dan cashier pasang baru.',
  body: `> CRM sekarang **hanya dipakai untuk 3 hal** di bawah ini. Panduan menu CRM lainnya sudah di-take out.
- Akses via Chrome: http://172.16.79.144/ (login email kantor yang terdaftar di HC).
## Dipakai untuk
1. **Check inventory**.
2. **Check harga barang**.
3. **Cashier pasang baru**.
## Cashier pasang baru — My Drawer
- **Start Shift** → Invoice Payment (invoice sudah terbit) / **Top Up Credit** (invoice belum terbit).
- **Close Shift** → isi Actual Cash Balance, Central Receipt pilih I Wayan Yastika.`,
  quiz: [
    { q: 'Saat ini CRM dipakai untuk apa saja?', o: ['Check inventory, check harga barang & cashier pasang baru', 'Cek status akun & balance customer', 'Grace period & VA customer', 'Broadcast & coverage area'], a: 0, e: 'CRM sekarang hanya untuk check inventory, check harga barang, dan cashier pasang baru.' },
    { q: 'Pembayaran pasang baru diterima tapi invoice belum terbit, posting di My Drawer memakai…', o: ['Invoice Payment', 'Top Up Credit', 'Close Shift', 'Broadcast'], a: 1, e: 'Top Up Credit dipakai bila invoice belum diterbitkan.' },
    { q: 'Saat Close Shift di My Drawer, Central Receipt dipilih…', o: ['I Wayan Yastika', 'SPV CSO', 'Customer', 'Billing Helpdesk'], a: 0, e: 'Close Shift: isi Actual Cash Balance, Central Receipt pilih I Wayan Yastika.' },
  ] },
{ id: 'reposisi-relokasi', cat: 'teknis', title: 'Reposisi, Relokasi & Restorasi', src: N('2f19b0fbceac80eab1b6ea99f3381685'),
  summary: 'Membedakan reposisi, relokasi, restorasi, dan pasang baru beserta biaya dan alurnya.',
  body: `## Tentukan jenis permintaan
- Perangkat dipindah di **alamat yang sama** → **Reposisi**.
- Pelanggan pindah ke **alamat baru** → **Relokasi**.
- Aktifkan kembali akun terminasi dengan **nama sama** → **Restorasi**.
- Nama pelanggan berbeda → **Pasang Baru**.
## Reposisi
- Reposisi ONU **gratis** bila jalur mudah; perlu splice FO **Rp50.000/titik**.
- Reposisi router / access point **Rp100.000/titik** (akumulatif).
- Jadwal: ONU / ONU + 1 router → **Tim CMT Reguler**; perlu pindah jalur FO → koordinasi **Tim FO Maintenance**. Survey dulu bila perlu.
## Relokasi
- Mengikuti alur pasang baru (Survey → Registrasi → Instalasi); akun lama di-terminate, akun baru dibuat.
- Sisa masa langganan bisa dilanjutkan; tagihan akun lama wajib lunas. Biaya ditentukan Sales dari hasil survey.
- CSO: input ke **Leads Sales – GX ONE** dengan keterangan "Relokasi dari User ID XXXXX" → share ke grup Sales & After Sales area.
## Restorasi
- Pastikan akun lama terminasi & nama sama → input Leads Sales dengan "Restorasi dari User ID XXXXX" → share ke grup Sales & After Sales.`,
  quiz: [
    { q: 'Pelanggan memindahkan router ke lantai 2 di rumah yang sama. Ini termasuk…', o: ['Relokasi', 'Reposisi', 'Restorasi', 'Pasang baru'], a: 1, e: 'Pemindahan perangkat di alamat yang sama = reposisi.' },
    { q: 'Biaya reposisi router / access point adalah…', o: ['Gratis', 'Rp50.000/titik', 'Rp100.000/titik', 'Ditentukan Sales'], a: 2, e: 'Router/AP Rp100.000 per titik (akumulatif).' },
    { q: 'Akun terminasi ingin diaktifkan kembali tapi atas nama orang lain. Prosesnya…', o: ['Restorasi', 'Pasang baru', 'Reaktivasi', 'Reposisi'], a: 1, e: 'Nama berbeda → diproses sebagai pasang baru.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'cek-status-jaringan', cat: 'teknis', title: 'Panduan Pengecekan Status Jaringan (ONU, Port, Power, Limiter)', src: N('2a79b0fbceac8005956ce15f738b4392'),
  summary: 'Cara membaca status ONU, port, receive power, dan limiter — serta ke tim mana eskalasinya.',
  body: `## 1. Status ONU
- **Online** — ONU menyala, tidak ada masalah FO & ONU.
- **Offline** — ONU mati / wiredown → cek **Last Dereg Reason**:
- **Wiredown** → pastikan listrik aman → **Ticket send to Dispatcher** (tim Wiredown).
- **Power Off** → cek listrik/adaptor; bila hanya lampu power yang menyala atau ONU tidak mau menyala = ONU rusak → **Ticket send to CTSO (CMT-Reguler)** untuk ganti ONU.
## 2. Status port (bila online)
- **Up** — UTP ONU–router terhubung baik. **Down** — kabel UTP lepas / tidak terhubung (**customer side issue**).
## 3. Receive power
- **Power ONU** normal **-18 s/d -28 dBm** (Within Threshold).
- **Too Low** (mis. -29 dBm) → kunjungan **Wiredown**, WO oleh Dispatcher (ticket send to Dispatcher).
- **Too High** (mis. -17 dBm) → kunjungan **CMT Reguler**, WO oleh CTSO (ticket send to CTSO) + share nomor ticket ke WAG Ticket Request CTSO.
- **Power balik (OLT)** normal ±2 dBm dari power ONU, maks. -30 dBm. Low/High → konfirmasi NA/NO di Telegram CTSO/NA:
- Aman → network normal. Perlu perbaikan arah user / power ONU → Wiredown (ticket ke Dispatcher). Perlu perbaikan FDB → minta titik GPS FDB, kirim ke WAG **Pekerjaan Harian FDB** via WA Center Dispatcher Bravo.
## 4. Limiter
- Pastikan limiter sesuai paket. Contoh **210.000 Kbps = 200 Mbps**.`,
  quiz: [
    { q: 'Range normal power ONU adalah…', o: ['-5 s/d -10 dBm', '-18 s/d -28 dBm', '-30 s/d -40 dBm', '0 dBm'], a: 1, e: 'Power ONU normal -18 dBm hingga -28 dBm.' },
    { q: 'Power ONU -29 dBm (too low). Eskalasinya…', o: ['Ticket send to CTSO (CMT)', 'Ticket send to Dispatcher (Wiredown)', 'Tidak perlu', 'Ke Sales'], a: 1, e: 'Too low → kunjungan Wiredown, WO dibuat Dispatcher.' },
    { q: 'Power ONU -17 dBm (too high). Eskalasinya…', o: ['Ticket send to CTSO (CMT Reguler)', 'Ticket ke Dispatcher', 'Email NA', 'Grace'], a: 0, e: 'Too high → CMT Reguler, WO oleh CTSO + share ke WAG Ticket Request CTSO.' },
    { q: 'ONU online tapi status port Down artinya…', o: ['FO putus', 'Kabel UTP ONU–router tidak terhubung (customer side)', 'ONU rusak', 'Tagihan belum bayar'], a: 1, e: 'Port Down = UTP tidak terhubung baik, customer side issue.' },
  ] },
{ id: 'restart-perangkat', cat: 'teknis', title: 'Restart Perangkat Jaringan (ONU & Router)', src: N('2989b0fbceac80be9c02d4dab2ea785a'),
  summary: 'Tiga cara restart: oleh pelanggan, ONU via remote network, dan router via remote.',
  body: `## 1. Restart oleh pelanggan
1. Pastikan ONU & router ada di lokasi; tandai kabel/adaptor power.
2. Info pelanggan perangkat akan mati sementara.
3. Cabut adaptor router & ONU **1–3 menit**, pasang kembali, tunggu booting.
4. Minta pelanggan mencoba koneksi lagi.
## 2. Restart ONU via remote network
1. Info internet mati **2–3 menit**.
2. Menu **Service Location** di Network → cari Location ID → **Reboot ONU**.
3. Cek **ONU Monitoring** sampai up & power normal → minta pelanggan mencoba lagi.
## 3. Restart router via remote
- Remote router sesuai IP/pengaturan dari laporan teknisi → **System → Reboot** (2–3 menit, router tidak bisa di-ping selama reboot) → pastikan bisa di-remote & ping normal kembali.`,
  quiz: [
    { q: 'Berapa lama adaptor ONU & router dicabut saat restart manual?', o: ['5 detik', '1–3 menit', '10 menit', '1 jam'], a: 1, e: 'Cabut adaptor power selama 1–3 menit lalu pasang kembali.' },
    { q: 'Restart ONU via remote dilakukan dari menu…', o: ['Billing', 'Service Location → Reboot ONU', 'Cashier', 'Coverage Area'], a: 1, e: 'Service Location di Network → Reboot ONU, lalu pantau ONU Monitoring.' },
  ] },
{ id: 'ticketing-guide', cat: 'teknis', title: 'Ticketing Guide GXOne (Type → Category → Problem Type)', src: N('3d19b0fbceac805bb1d4f51c34147802'),
  summary: 'Cara memilih klasifikasi ticket yang tepat, aturan multiple issue, dan golden rule CSO.',
  body: `## Quick guide
1. **TYPE** — **Complaint** (gangguan/kegagalan/ketidaksesuaian) atau **Info** (informasi/panduan/status/request).
2. **CATEGORY** — area/service terkait.
3. **PROBLEM TYPE** — pilih yang **paling spesifik**.
> Golden rule: jangan pilih Other / By Request / yang generik bila ada pilihan lebih spesifik.
## Contoh Complaint
- **Internet Problem**: Can't access internet, Slow access, Equipment issue, Billing Issue, Email Issue, Site Blocking, Mass-Problem, Wiredown, Forwarding IP & Port, Signal Coverage, **Connection ON/OFF** (sering putus-sambung).
- **Equipment Issue**: defect in/out warranty, tidak sesuai spesifikasi, tukar unit, device loan, cable route, pole position.
- **Account Details**: data discrepancy, invalid email/contact/address, activation issue, termination not yet processed.
- **Billing Problem**: incorrect invoice/proforma, deposit refund, invalid VA, payment failed, invoice email not received, invalid tax invoice / PPh23, billing statement issue.
- **Package Benefit** (bandwidth discrepancy, IP public), **Field Team Issue** (arrival time, working result, scheduling), **MyGX** (payment failed, login issue), **TV** (buffering).
## Contoh Info
- **Internet**: Request MRTG, forwarding, network availability, signal coverage.
- **Hardware**: installation, re-positioning, dismantle, trial device, relocation, cable route, pole, equipment replacement, **Changing SSID & Password**.
- **Account**: temporary inactivation, reactivation, change ownership/email/number/address, activation, account info, document/contract.
- **Billing**: tax invoice, PPh23, post payment, change cycle, deposit refund, VA info, **grace period extension**, proforma, resend invoice, generate invoice, invoice details, receipt, payment method, void invoice, reminder, WO invoice, funds movement.
- **Termination**: by system, relocation, restoration, renovation, business closed, by request, moving, network/price issue, switch to competitor, change ownership, mechanism.
- **Package**: upgrade/downgrade, details, trial, add-on TV, unreg add-on, Xstream Transvision, info, promotion, FOC, **BOD**.
- **Technician**, **Outbound Call** (follow-up), **MyGX Apps** (password info), **Survey** (installation, re-positioning).
## Multiple issue
- **1 issue dengan 1 workflow = 1 ticket.** Contoh "internet sering putus + ganti password WiFi" → Ticket 1 Complaint → Internet Problem → Connection ON/OFF; Ticket 2 Info → Hardware/Internet → Changing SSID & Password.
- Terpaksa 1 ticket → pakai primary issue, issue tambahan di description.
## Unclear case
- Probing dulu: "Apakah internet tidak bisa digunakan sama sekali, lambat, atau sering terputus?"`,
  quiz: [
    { q: 'Pelanggan bilang internetnya sering putus-sambung. Problem type yang tepat…', o: ['Slow access internet', 'Connection ON/OFF', 'Other', 'Wiredown'], a: 1, e: 'Koneksi sering terputus dan tersambung kembali = Connection ON/OFF.' },
    { q: 'Pelanggan minta ganti password WiFi sekaligus komplain internet lambat. Berapa ticket?', o: ['1 ticket', '2 ticket (workflow berbeda)', 'Tidak perlu ticket', '3 ticket'], a: 1, e: '1 issue dengan 1 workflow = 1 ticket; workflow berbeda → split ticket.' },
    { q: 'Request perpanjangan masa toleransi pembayaran masuk TYPE…', o: ['Complaint → Billing Problem', 'Info → Billing → Grace Period Extension', 'Info → Account', 'Complaint → MyGX'], a: 1, e: 'Grace period extension adalah Info → Billing.' },
    { q: 'Kapan boleh memilih "Other / By Request"?', o: ['Selalu', 'Hanya sebagai pilihan terakhir', 'Untuk VIP', 'Untuk complaint'], a: 1, e: 'Golden rule: Other/By Request hanya pilihan terakhir.' },
  ] },
{ id: 'whatsapp-cost-saving', cat: 'umum', title: 'WhatsApp Cost Saving Guide (berlaku 1 Oktober 2026)', src: N('3de9b0fbceac804b9f2ae70929ceb8fc'),
  summary: 'Pesan service WhatsApp kini berbayar per delivered message — gabungkan informasi tanpa mengurangi kualitas.',
  body: `> Mulai **1 Oktober 2026** pesan Service dalam window 24 jam dikenakan biaya **per delivered message**. Prinsip: **"Message seperlunya, informasi selengkapnya."**
## Prinsip
- **One issue → one clear answer** — jangan pecah satu informasi jadi beberapa bubble.
- Gabungkan informasi yang saling berkaitan dalam satu pesan.
- **Hindari acknowledgement berdiri sendiri** ("Baik Kak", "Siap", "Mohon ditunggu") — gabungkan dengan tindakan berikutnya.
- **Kumpulkan pertanyaan sekaligus**: nama lengkap, UID, nomor HP terdaftar, kendala, sejak kapan.
- Berikan info lengkap sejak awal (nominal + jatuh tempo + instruksi bukti bayar).
- Pakai **line break** untuk readability — line break bukan pesan baru.
- Cek history, **jangan ulang** informasi yang sudah diberikan.
## Boleh dipisah bila
- Konteks / action berbeda, terlalu panjang, kebutuhan template sistem, atau info baru tersedia setelah proses selesai.
## Golden rule
- **Think → Combine → Check → Send.**`,
  quiz: [
    { q: 'Mana yang paling sesuai panduan cost saving?', o: ['Kirim "Baik Kak" lalu "Kami cek ya"', 'Satu pesan berisi acknowledgement + tindakan berikutnya', 'Tanya data satu per satu', 'Ulangi jadwal teknisi tiap jam'], a: 1, e: 'Acknowledgement digabung dengan informasi/tindakan berikutnya dalam satu pesan.' },
    { q: 'Golden rule sebelum mengirim pesan adalah…', o: ['Copy → Paste → Send', 'Think → Combine → Check → Send', 'Ask → Wait → Close', 'Send → Check → Fix'], a: 1, e: 'Think → Combine → Check → Send.' },
    { q: 'Apakah line break dihitung sebagai pesan baru?', o: ['Ya', 'Tidak — line break tetap dalam satu bubble', 'Tergantung panjang', 'Hanya di email'], a: 1, e: 'Line break bukan message baru; dipakai untuk readability.' },
  ] },
{ id: 'mygx-migration', cat: 'helpdesk', title: 'Migrasi WhatsApp ke MyGX Apps & Link Live Chat', src: N('3e29b0fbceac803b8787d45b7fa797b2'),
  summary: 'Workflow migrasi per tim dan link live chat tiap kanal.',
  body: `## Workflow per tim
- CC & Customer Service: https://miter-purr-51013206.figma.site/
- Dispatcher Alpha & Bravo: https://hide-flask-72146509.figma.site/
- Helpdesk: https://workflowhelpdesk.figma.site/
## Link live chat
- Customer Support Bali — https://apps.globalxtreme-solutions.net/chat/customer-support/
- **Helpdesk Bali** — https://apps.globalxtreme-solutions.net/chat/helpdesk/
- Dispatcher Alpha — https://apps.globalxtreme-solutions.net/chat/dispatcher-alpha/
- Dispatcher Bravo — https://apps.globalxtreme-solutions.net/chat/dispatcher-bravo/
- GlobalXtreme Malang — https://apps.globalxtreme-solutions.net/chat/gx-malang/
- My GX One — https://apps.globalxtreme-solutions.net/myglobalxtreme/`,
  quiz: [
    { q: 'Link live chat khusus Helpdesk Bali berakhiran…', o: ['/chat/customer-support/', '/chat/helpdesk/', '/chat/gx-malang/', '/myglobalxtreme/'], a: 1, e: 'Helpdesk Bali: apps.globalxtreme-solutions.net/chat/helpdesk/.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'cso-scheduling', cat: 'umum', title: 'CSO Scheduling — Pilih Shift, Kuota & Tukar Shift', src: N('3c39b0fbceac80f794a6cf250c7629b0'),
  summary: 'Cara pakai website scheduling, aturan kuota, aturan Minggu/tanggal merah, dan tukar shift.',
  body: `- Website: https://gx-cso-scheduling.vercel.app/ — login pakai akun dari admin/SPV (lupa password → minta reset, **jangan buat akun baru**).
## Menu
- **My Schedule** — kalender bulanan untuk pilih/ubah shift. Kode abu-abu = slot harian penuh, kuota bulanan habis, atau tidak tersedia.
- **Shift Swap** — tukar shift dengan rekan satu sub-divisi (perlu approval admin).
- **Public Recap** — jadwal seluruh tim; tanda merah di pojok sel = ada catatan admin.
## Kuota
- Dua batasan berlaku sekaligus: **slot kebutuhan harian** dan **kuota shift per orang** (first come, first served).
- Penuhi kebutuhan shift dulu, baru atur libur. Maks. **7 hari kerja berturut-turut**; tidak boleh menabung libur di periode berjalan.
## Minggu & tanggal merah
- **0 Day off** dan **½ Half day** selalu boleh; **C Leave (cuti)** dan **i Permission** tidak boleh (darurat → hubungi SPV).
## Tukar shift
1. Maksimal **H-2 sebelum hari tukar, weekday sebelum 17.00** (contoh tukar Senin → paling lambat Sabtu 17.00).
2. Harus disetujui kedua pihak; pantau status approval; belum berubah sampai H-1 → hubungi SPV.
3. Tukar shift yang membuat kerja > 7 hari lalu sakit di tengahnya → **sick leave tidak di-approve**.
## Half-day shift
- Jam 09.00–13.00, valid bila total kerja **> 4 jam** — jangan clock out tepat 13.00; telat masuk → clock out menyesuaikan.`,
  quiz: [
    { q: 'Batas pengajuan tukar shift untuk hari Rabu adalah…', o: ['Selasa 17.00', 'Senin sebelum 17.00', 'Minggu', 'Rabu pagi'], a: 1, e: 'Maksimal H-2 sebelum hari tukar, weekday sebelum jam 17.00.' },
    { q: 'Kode apa yang TIDAK boleh dipilih di hari Minggu/tanggal merah?', o: ['0 Day off', '½ Half day', 'C Leave', 'Semua boleh'], a: 2, e: 'C (Leave) dan i (Permission) tidak boleh di Minggu/tanggal merah.' },
    { q: 'Maksimal hari kerja berturut-turut tanpa libur adalah…', o: ['5 hari', '6 hari', '7 hari', '10 hari'], a: 2, e: 'Agent tidak boleh bekerja lebih dari 7 hari berturut-turut.' },
  ] },
{ id: 'absence-policy', cat: 'umum', title: 'Kebijakan Absensi — Sick Leave, Alfa, Cuti, Late Clock In', src: N('4f1547f926cd4d1dba1d602bf1cf6da3'),
  summary: 'Aturan sakit, alfa, absensi harian, cuti/personal leave, half-day, dan keterlambatan.',
  body: `## Sick leave
- Wajib info SPV via chat/telepon + foto **surat dokter & obat** (surat dokter online boleh, tetap lampirkan foto obat).
- Upload ke GX Employee **hari yang sama atau maks. H+1**. Tanpa surat & foto obat → unapproved.
- Tanpa surat dokter → ambil cuti (bila slot ada) atau personal leave (unpaid).
## Alfa
- Penyebab: tidak masuk tanpa request leave, leave tidak di-approve, clock in/out tidak terdeteksi, kode shift salah sehingga late/early.
- **Alfa > 2 kali dalam 1 bulan → SP 1.**
## Daily attendance
- Cek clock in/out & kode shift **setiap hari**; kesalahan diinfokan **hari H**. Terlambat info → tidak bisa shift correction (tidak ada correction tanpa persetujuan Kenza).
## Cuti / personal leave
- Flow: input form → info SPV (saat slotting ditutup) → approved → request di GX Employee → screenshot → kirim email dengan lampiran.
- Paling lambat diinformasikan **1 minggu setelah jadwal dinyatakan fix**; maks. **7 hari** cuti; bersifat permohonan sesuai kebutuhan operasional.
## Half-day & late clock in
- Masuk setengah hari tidak disetujui (kecuali SK HC) → disarankan ambil cuti.
- Telat > 3 kali berturut dalam seminggu atau 5 kali sebulan → sanksi. Tidak ada permit.
- Telat > 1 jam → pakai cuti (bila slot ada) atau dianggap alfa; tanpa cuti → personal leave.`,
  quiz: [
    { q: 'Batas upload surat dokter ke GX Employee adalah…', o: ['H+3', 'Hari yang sama atau maks. H+1', '1 minggu', 'Tidak perlu'], a: 1, e: 'Wajib upload di hari yang sama atau maksimal H+1.' },
    { q: 'Alfa berapa kali dalam sebulan yang menyebabkan SP 1?', o: ['Lebih dari 1', 'Lebih dari 2', 'Lebih dari 5', '10'], a: 1, e: 'Alfa lebih dari 2 kali dalam 1 bulan dikenakan SP 1.' },
    { q: 'Kesalahan kode shift harus diinformasikan…', o: ['Akhir bulan', 'Hari H', 'Saat gajian', 'Kapan saja'], a: 1, e: 'Diinformasikan hari H; terlambat info tidak bisa shift correction.' },
  ] },
{ id: 'personal-record', cat: 'umum', title: 'Personal Record / Surat Teguran & SP', src: N('18c9b0fbceac80ff9bbae40f74c46da1'),
  summary: 'Kapan personal record dikeluarkan, masa berlaku, dan jenjang SP.',
  body: `- Diberikan untuk pelanggaran aturan perusahaan/divisi, disengaja maupun tidak (contoh: terlambat, tidak mengikuti prosedur, perilaku tidak sesuai norma).
- Hanya **SPV atau Head of Division** yang berhak mengeluarkan.
- Berlaku **1 tahun**, lalu dihapus bila tidak ada pelanggaran lanjutan.
## Sanksi
- **3 Personal Record → SP 1** (berlaku 6 bulan, **incentive dipotong 25%** selama 6 bulan).
- 3 Personal Record tambahan selama SP 1 → **SP 2** (6 bulan, **incentive dipotong 50%**).`,
  quiz: [
    { q: 'Berapa personal record untuk mendapatkan SP 1?', o: ['1', '2', '3', '5'], a: 2, e: '3 Personal Record → SP 1.' },
    { q: 'Sanksi SP 2 adalah…', o: ['Potong incentive 25%', 'Potong incentive 50% selama 6 bulan', 'PHK', 'Tidak ada'], a: 1, e: 'SP 2: pengurangan incentive 50% selama 6 bulan.' },
  ] },
);
window.KB_MATERI.push(
{ id: 'kpi-cso', cat: 'umum', title: 'KPI CSO — Baseline Revenue & CSAT', src: N('2e09b0fbceac800caa00f907b9b86841'),
  summary: 'Target KPI divisi CS dan cara menghitung sisa baseline.',
  body: `## Target
- **Baseline Revenue Rp12.000.000** — dicapai dari **reaktivasi** dan **upgrade**.
- **CSAT 91%** (sebelumnya 90%).
## Cara hitung baseline
- Setiap revenue yang masuk **mengurangi baseline** (dihitung tanpa pajak).
- Contoh: reaktivasi ke Xtreme Lite 300 Annual Rp2.880.000 → sisa baseline 12.000.000 − 2.880.000 = **Rp9.120.000**.
## Observation CS/CC
- Form observasi indikator versi baru mulai penilaian **Juni 2026**.
- Link penilaian 2026: https://docs.google.com/spreadsheets/d/11BLvGCDQmU3lv9V0j1-TSZvZOqfxDtvQIxLyBMl7mYY/edit?usp=sharing`,
  quiz: [
    { q: 'Target CSAT terbaru divisi CS adalah…', o: ['85%', '90%', '91%', '95%'], a: 2, e: 'CSAT 91% (sebelumnya 90%).' },
    { q: 'Baseline revenue dicapai dari…', o: ['Pasang baru', 'Reaktivasi & upgrade', 'Refund', 'Grace'], a: 1, e: 'Baseline Rp12.000.000 dicapai dari reaktivasi dan upgrade.' },
    { q: 'Upgrade senilai Rp2.000.000 (tanpa pajak) dari baseline penuh menyisakan…', o: ['Rp10.000.000', 'Rp12.000.000', 'Rp14.000.000', 'Rp9.120.000'], a: 0, e: '12.000.000 − 2.000.000 = Rp10.000.000.' },
  ] },
{ id: 'retention-program', cat: 'admin', title: 'Retention Program (Reactivation) — 4 Skenario Piutang', src: N('2019b0fbceac802b8c99c2973b060571'),
  summary: 'Kebijakan penagihan piutang saat pelanggan reaktivasi, termasuk opsi penghapusan piutang.',
  body: `## Siklus pembayaran (dokumen kebijakan)
- Tagihan dikirim tanggal **25** bulan sebelumnya; gagal terima email tidak memperpanjang masa bayar.
- Reminder H-2 & H-1; aktif kembali maks. 1x24 jam setelah dana efektif diterima.
- Tidak bayar beberapa bulan berturut-turut → **terminasi dini** dan GlobalXtreme berhak mengambil perangkat.
> Untuk batas hari blokir & terminasi operasional terbaru, ikuti materi **Billing & Payment System** dan **Reactivation Account**.
## Skenario 1 — tunggakan bulan berjalan
- Telat bayar → bayar penuh 1 bulan.
- Bayar setelah tagihan bulan berikutnya terbit (tgl 25) → bayar **2 bulan**.
- Ingin hapus piutang bulan berjalan → ubah ke **kuartal/semester/tahunan** dan bayar penuh periode berikutnya (paket sama atau lebih tinggi); billing direset ke tanggal bayar terbaru.
## Skenario 2 — tunggakan bulan ke-1 & ke-2 (tanpa inactive)
- Lunasi bulan ke-1 & ke-2, atau hapus piutang dengan pindah ke kuartal/semester/tahunan.
## Skenario 3 — inactive dengan pembayaran lancar
- Biaya **Rp100.000/bulan**, maks. **3 bulan**; pelanggan wajib konfirmasi di bulan ke-3 (reaktivasi / terminasi). Tanpa kabar → terminasi otomatis awal bulan ke-4.
## Skenario 4 — biaya inactive tidak terbayar
- Lunasi piutang inactive + biaya internet bulan berikutnya, atau hapus piutang inactive dengan bayar penuh di muka secara kuartal/semester/annual.
> Penghapusan piutang **hanya untuk tagihan internet**, tidak untuk peralatan/jasa lain.`,
  quiz: [
    { q: 'Penghapusan piutang pada retention program berlaku untuk…', o: ['Semua tagihan', 'Hanya tagihan langganan internet', 'Peralatan saja', 'Jasa instalasi'], a: 1, e: 'Tidak berlaku untuk piutang peralatan atau jasa lainnya.' },
    { q: 'Syarat menghapus piutang bulan berjalan adalah…', o: ['Bayar denda', 'Ubah ke kuartal/semester/tahunan & bayar penuh periode berikutnya', 'Minta SPV', 'Grace 48 jam'], a: 1, e: 'Pelanggan pindah ke siklus kuartal/semester/tahunan dan bayar penuh dengan paket sama atau lebih tinggi.' },
    { q: 'Pelanggan inactive tidak memberi kabar sampai akhir bulan ke-3. Apa yang terjadi?', o: ['Diperpanjang otomatis', 'Terminasi otomatis awal bulan ke-4', 'Aktif kembali', 'Dikenakan denda'], a: 1, e: 'Akun diterminasi otomatis oleh sistem pada awal bulan ke-4.' },
  ] },
{ id: 'promo-padel', out: 1, cat: 'umum', title: 'Promo Voucher Pay 2 Months Get 1 Month FREE (Padel Event)', src: N('2cd9b0fbceac802d872cda2d85bc3b29'),
  summary: 'Ketentuan dan alur redeem voucher promo event Padel untuk pelanggan baru & existing.',
  body: `## Pelanggan baru
- Sales kirim data lengkap di Sales After Sales & input GXOne → Billing Helpdesk otomatis pakai **quarterly + diskon 1 bulan**.
## Pelanggan existing
- **Monthly**: bayar 2 bulan di muka → free 1 bulan (tidak perlu ganti billing cycle).
- **Anniversary yang habis sebelum 31 Januari 2026**: lanjut cycle sama → ticket redeem, potongan 1 bulan (contoh Lite 200 Annual Rp3.196.800 ÷ 12 = **Rp266.400**); atau ubah cycle (min. quarterly) dengan notes "Customer ingin Redeem Promo Voucher Pay 2 Months Get 1 Month FREE".
- **Anniversary yang berakhir setelah 31 Januari 2026**: bayar periode berikutnya sesuai cycle saat ini → potongan 1 bulan.
## Flow CSO
1. Catat data pelanggan di Google Sheet promo (akses email CSO).
2. Ticket **Info → Package → Promotion** (wajib lampirkan **foto voucher**).
3. Request redeem ke Billing Helpdesk: "Dear Billing Helpdesk, mohon bantu redeem voucher Promo Voucher Pay 2 Months Get 1 Month FREE sesuai paket customer saat ini, dengan detail sesuai di Google Sheet."
4. Setelah invoice terbit, info pelanggan untuk bayar.`,
  quiz: [
    { q: 'Kategori ticket untuk redeem voucher promo adalah…', o: ['Complaint → Billing', 'Info → Package → Promotion', 'Info → Account', 'Info → Billing → Grace'], a: 1, e: 'Info → Package → Promotion dengan lampiran foto voucher.' },
    { q: 'Pelanggan monthly existing mendapat free 1 bulan jika…', o: ['Bayar 2 bulan di muka', 'Upgrade paket', 'Ganti ke annual', 'Isi survey'], a: 0, e: 'Monthly: bayar 2 bulan di muka, free 1 bulan.' },
  ] },
{ id: 'dispatcher-qiscus', cat: 'helpdesk', title: 'INFO Dispatcher — Qiscus Broadcast Handling Flow', src: N('47b6a98d6f6347c5893df56334d34b25'),
  summary: 'Ringkasan peran Dispatcher Alpha/Bravo dan alur handling chat broadcast di Qiscus.',
  body: `## Peran
- **Dispatcher Alpha** — penjadwalan & koordinasi kunjungan **pelanggan baru**, rute teknisi, konfirmasi jadwal.
- **Dispatcher Bravo** — penjadwalan & koordinasi kunjungan **pelanggan existing** (termasuk List Wiredown & WAG Pekerjaan Harian FDB).
## Qiscus broadcast handling
1. Cek chat **Unserved** di Qiscus secara berkala.
2. **Assign** chat ke agent yang sesuai.
3. Target response time **< 5 menit**.
> Detail SOP per Dispatcher (Alpha & Bravo) ada di Notion bagian INFO Dispatcher.`,
  quiz: [
    { q: 'Target response time chat broadcast di Qiscus adalah…', o: ['< 5 menit', '< 15 menit', '< 1 jam', '< 24 jam'], a: 0, e: 'Response time kurang dari 5 menit.' },
  ] },
);
/* ============================ SDM & SCHEDULE + bank soal tambahan (target 35 soal per set quiz) ============================ */
window.KB_CATS.push(['sdm', 'SDM & Schedule', 'Absensi, cuti, jadwal shift, personal record, GX Employee & grooming']);
['cso-scheduling', 'absence-policy', 'personal-record', 'gx-employee', 'aturan-lobby'].forEach(id => { const m = window.KB_MATERI.find(x => x.id === id); if (m) m.cat = 'sdm'; });
const addQ = (id, arr) => { const m = window.KB_MATERI.find(x => x.id === id); if (m) m.quiz.push(...arr); };
addQ('cso-scheduling', [
  { q: 'Lupa password website CSO Scheduling, apa yang dilakukan?', o: ['Buat akun baru', 'Minta reset ke admin/SPV', 'Pakai akun rekan', 'Isi jadwal lewat WhatsApp'], a: 1, e: 'Lupa password → minta admin/SPV reset; jangan membuat akun baru.' },
  { q: 'Di My Schedule, kode shift berwarna abu-abu/redup artinya…', o: ['Shift favorit', 'Tidak bisa dipilih (slot harian penuh, kuota habis, atau tidak tersedia)', 'Sudah di-approve', 'Shift lembur'], a: 1, e: 'Kode redup tidak bisa dipilih karena slot harian penuh, jatah bulanan habis, atau tidak tersedia hari itu.' },
  { q: 'Dua jenis kuota yang berlaku saat memilih shift adalah…', o: ['Kuota cuti & kuota lembur', 'Slot kebutuhan harian & kuota shift per orang', 'Kuota divisi & kuota cabang', 'Hanya slot harian'], a: 1, e: 'Kedua batasan berlaku sekaligus: slot harian dan kuota shift masing-masing agent.' },
  { q: 'Saat mengisi jadwal, urutan prioritasnya adalah…', o: ['Atur libur dulu, baru shift', 'Penuhi kebutuhan shift dulu, baru atur libur', 'Bebas', 'Pilih shift malam dulu'], a: 1, e: 'Penuhi seluruh kebutuhan shift terlebih dahulu, setelah itu baru mengatur libur.' },
  { q: 'Tanda merah kecil di pojok sel Public Recap menandakan…', o: ['Jadwal bermasalah', 'Ada catatan dari admin — klik untuk membaca', 'Agent alfa', 'Shift lembur'], a: 1, e: 'Tanda merah = ada catatan; ditulis admin, bisa dibaca semua orang.' },
  { q: 'Absensi half-day shift (09.00–13.00) valid bila…', o: ['Clock out tepat 13.00', 'Total jam kerja lebih dari 4 jam', 'Clock in sebelum 10.00', 'Ada izin SPV'], a: 1, e: 'Valid bila total kerja > 4 jam; clock out tepat 13.00 tidak dihitung 4 jam.' },
  { q: 'Half-day shift: clock in 09.10, clock out paling cepat jam…', o: ['13.00', '13.05', '13.11', '12.50'], a: 2, e: 'Telat masuk → clock out menyesuaikan, contoh clock in 09.10 → clock out minimal 13.11.' },
]);
addQ('absence-policy', [
  { q: 'Bolehkah memakai surat dokter online (mis. Halodoc) untuk sick leave?', o: ['Tidak boleh', 'Boleh, wajib lampirkan foto obat dari konsultasi', 'Boleh tanpa lampiran', 'Hanya untuk SPV'], a: 1, e: 'Surat dokter online boleh, tetapi wajib melampirkan foto obat yang diberikan dokter.' },
  { q: 'Karyawan sakit tetapi tidak punya surat dokter. Opsinya…', o: ['Tetap sick leave', 'Cuti (bila slot ada) atau personal leave unpaid', 'Alfa otomatis tanpa pilihan', 'Tukar shift'], a: 1, e: 'Tanpa surat dokter → cuti (selama slot tersedia) atau personal leave (unpaid).' },
  { q: 'Mana yang BUKAN penyebab alfa?', o: ['Tidak masuk tanpa request leave', 'Clock in/out tidak terdeteksi', 'Sick leave dengan surat dokter & foto obat', 'Kode shift salah sehingga late/early'], a: 2, e: 'Sick leave lengkap dengan surat dokter & foto obat akan disetujui; yang lain bisa menyebabkan alfa.' },
  { q: 'Sanksi keterlambatan berlaku bila terlambat…', o: ['1 kali sebulan', 'Lebih dari 3 kali berturut dalam seminggu atau 5 kali dalam sebulan', '2 kali seminggu', 'Lebih dari 10 kali sebulan'], a: 1, e: 'Telat > 3 kali berturut dalam 1 minggu atau 5 kali dalam 1 bulan tanpa alasan → sanksi.' },
  { q: 'Terlambat lebih dari 1 jam dan tidak punya paid leave. Statusnya…', o: ['Tetap hadir', 'Personal leave', 'Half-day', 'Shift correction'], a: 1, e: 'Tanpa paid leave (cuti) → menggunakan personal leave.' },
  { q: 'Maksimal cuti yang bisa diajukan adalah…', o: ['3 hari', '5 hari', '7 hari', '14 hari'], a: 2, e: 'Maksimal 7 hari cuti (max libur 7 hari), sesuai ketentuan yang berlaku.' },
  { q: 'Cuti / personal leave paling lambat diinformasikan…', o: ['H-1', '1 minggu setelah jadwal dinyatakan fix', 'Saat war schedule dibuka', 'Kapan saja'], a: 1, e: 'Paling lambat 1 minggu setelah schedule dinyatakan fix.' },
  { q: 'Masuk kerja hanya setengah hari (tanpa SK HC)…', o: ['Disetujui', 'Tidak disetujui — disarankan ambil cuti', 'Otomatis half-day shift', 'Dihitung lembur'], a: 1, e: 'Half-day attendance tidak disetujui kecuali ada SK dari HC; disarankan ambil cuti.' },
]);
addQ('personal-record', [
  { q: 'Personal record berlaku selama…', o: ['3 bulan', '6 bulan', '1 tahun', 'Selamanya'], a: 2, e: 'Berlaku 1 tahun sejak dikeluarkan, lalu dihapus bila tidak ada pelanggaran lanjutan.' },
  { q: 'Siapa yang berhak mengeluarkan personal record?', o: ['Rekan kerja', 'SPV atau Head of Division', 'HC saja', 'Customer'], a: 1, e: 'Hanya Supervisor atau Head of Division.' },
  { q: 'SP 1 berlaku selama dan sanksinya…', o: ['3 bulan, potong gaji 10%', '6 bulan, potong incentive 25%', '1 tahun, potong incentive 50%', '1 bulan, teguran lisan'], a: 1, e: 'SP 1 berlaku 6 bulan dengan pengurangan incentive 25%.' },
]);
addQ('gx-employee', [
  { q: 'Mengapa pre-salary di email tidak boleh dijadikan acuan gaji?', o: ['Formatnya salah', 'Tidak real time — approval leave/correction belum masuk', 'Dikirim bulan depan', 'Hanya untuk SPV'], a: 1, e: 'Pre-salary & slip draft tidak real time; gunakan Salary Simulation → Generate.' },
  { q: 'Cek salary simulation di aplikasi GX Employee melalui menu…', o: ['Attendance → Recap', 'Pay Slip → Salary Simulation → Generate', 'Profile → Salary', 'Leave → Balance'], a: 1, e: 'Apps: Pay Slip → Salary Simulation → Generate (Web: My Salary → Simulation → Generate).' },
]);
addQ('aturan-lobby', [
  { q: 'Baju Anniversary GX boleh dipakai saat…', o: ['Setiap hari', 'Hari Minggu, seragam dengan rekan kerja', 'Hari Senin', 'Tidak pernah'], a: 1, e: 'Khusus hari Minggu dan janjian dengan rekan — tidak boleh kaos yang berbeda-beda.' },
  { q: 'Form registrasi / pembayaran setelah dipakai harus…', o: ['Dibiarkan di meja', 'Disimpan di laci dan diserahkan ke admin', 'Dibuang', 'Dibawa pulang'], a: 1, e: 'Simpan di laci meja dan serahkan ke admin setelah compile & jam tugas selesai.' },
  { q: 'Menempel password atau reminder dengan sticky notes di monitor…', o: ['Boleh asal rapi', 'Dilarang — budayakan clean desk', 'Boleh di lobby Denpasar', 'Wajib'], a: 1, e: 'Dilarang menempel password/data penting dengan sticky notes; budayakan clean desk.' },
  { q: 'Standar grooming yang benar adalah…', o: ['Sepatu sandal boleh', 'Wajib deodoran & parfum serta menjaga kebersihan mulut', 'Masker wajib walau sehat', 'Baju dimasukkan'], a: 1, e: 'Wajib deodoran & parfum, menjaga kebersihan mulut; tanpa sepatu sandal, baju tidak dimasukkan, tanpa masker bila sehat.' },
]);
addQ('cek-status-jaringan', [
  { q: 'Limiter 210.000 Kbps setara dengan paket…', o: ['100 Mbps', '200 Mbps', '210 Gbps', '21 Mbps'], a: 1, e: 'Contoh di SOP: 210.000 Kbps = 200 Mbps; limiter harus sesuai paket pelanggan.' },
]);
addQ('bod-dia-intracity', [
  { q: 'Layanan BOD berlaku untuk…', o: ['Calon pelanggan', 'Pelanggan existing saja', 'Pelanggan blokir', 'Semua orang'], a: 1, e: 'BOD hanya untuk pelanggan existing.' },
  { q: 'Pelanggan paket 300 Mbps minta BOD gratis. Total bandwidth maksimal setelah BOD…', o: ['1,3 Gbps', '1 Gbps total (termasuk paket existing)', '600 Mbps', 'Tidak terbatas'], a: 1, e: 'Total kapasitas setelah BOD maksimal 1 Gbps, termasuk kapasitas paket existing.' },
]);
addQ('reposisi-relokasi', [
  { q: 'Reposisi ONU yang memerlukan penyambungan (splice) fiber dikenakan biaya…', o: ['Gratis', 'Rp50.000 per titik', 'Rp100.000 per titik', 'Ditentukan Sales'], a: 1, e: 'Reposisi ONU gratis bila jalur mudah; perlu splice FO Rp50.000 per titik.' },
]);

/* ===== Bank soal v4 (November 2026) — tiap soal: situasi kerja (bridging) + pertanyaan lengkap; opsi kalimat utuh & seimbang; distraktor = kesalahan yang umum terjadi.
   Format: [pertanyaan, [opsi], indeks jawaban benar, penjelasan]. Soal yang sudah diedit SPV lewat KB tetap memakai versi editan. ===== */
(() => {
/* urutan opsi diacak deterministik (sama di setiap load) supaya posisi jawaban benar tidak berpola */
const mix = (seed, n) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const j = h % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const S = (id, arr, add) => { const m = window.KB_MATERI.find(x => x.id === id); if (m) m.quiz = (add ? (m.quiz || []) : []).concat(arr.map(([q, o, a, e]) => { const p = mix(id + q, o.length); return { q, o: p.map(i => o[i]), a: p.indexOf(a), e }; })); };

/* ---------------- INFO HELPDESK ---------------- */
S('sop-flow-helpdesk', [
  ['Sales baru saja menginput komplain customer di GX Connect. Sebelum menghubungi customer, apa yang pertama kali kamu lakukan?', ['Klik Take & Start Monitoring', 'Membuat ticket di GX One', 'Mengirim broadcast BC 1', 'Mengirim case ke CTSO'], 0, 'Sesuai SOP Flow Helpdesk, case diambil dulu lewat Take & Start Monitoring supaya tercatat atas namamu dengan status In Progress. Broadcast dan ticket dilakukan sesudahnya.'],
  ['Saat kamu cek Qiscus, ternyata customer sudah terhubung dengan CC untuk keluhan yang sama. Apa yang sebaiknya kamu lakukan?', ['Memonitor dan update GX Connect', 'Broadcast ulang ke customer', 'Mengambil alih chat dari CC', 'Menutup case di GX Connect'], 0, 'Untuk keluhan yang sama, CC tetap melanjutkan. Helpdesk cukup memonitor, update GX Connect, dan crosscheck ticket di GX One.'],
  ['Customer pernah terhubung dengan CC, tetapi keluhan yang diinput Sales kali ini berbeda. Bagaimana penanganannya?', ['Broadcast ulang sesuai keluhan baru', 'Melanjutkan di chat yang lama', 'Menyerahkan case ke CC', 'Menunggu customer menghubungi'], 0, 'Keluhan berbeda berarti case baru: broadcast ulang sesuai kendala terbaru, lalu update GX Connect dan crosscheck GX One.'],
  ['Kamu akan mengirim BC 1 ke customer yang tidak memiliki User ID. Template mana yang dipakai?', ['fu_helpdesk_without_uid', 'fu_helpdesk_ind_new', 'fu_bc2_helpdesk', 'fu_terdeteksi_wd_new'], 0, 'fu_helpdesk_ind_new dan fu_helpdesk_eng_new untuk customer yang punya User ID. Tanpa User ID memakai fu_helpdesk_without_uid.'],
  ['Satu jam setelah BC 1 dikirim, customer belum membalas. Status apa yang dipasang dan apa langkah berikutnya?', ['No Resp BC 1, lalu kirim BC 2', 'No Resp BC 2, lalu cek H+1', 'In Progress, lalu menunggu', 'Done, lalu case ditutup'], 0, 'Tidak ada respons 1 jam setelah BC 1 = No Resp BC 1, lanjut kirim BC 2 dengan template fu_bc2_helpdesk.'],
  ['Customer belum merespons broadcast, sehingga case belum ada perkembangan. Seberapa sering GX Connect tetap wajib di-update?', ['Paling lambat setiap 3 jam', 'Paling lambat setiap 1 jam', 'Paling lambat setiap 6 jam', 'Hanya saat customer membalas'], 0, 'Update GX Connect wajib maksimal setiap 3 jam, termasuk ketika customer belum merespons.'],
  ['Saat Investigated H+1 customer tetap tidak merespons, tetapi traffic internetnya sudah normal. Status akhir case ini apa?', ['Done (Solved by Our Side)', 'Unresolved', 'No Resp After Connected', 'No Resp BC 2'], 0, 'Traffic normal tanpa konfirmasi customer dicatat Solved by Our Side dan case menjadi Done. Unresolved hanya bila masalah masih ada.'],
  ['Sales melaporkan customer wiredown tetapi tidak menyertakan foto ONU. Apa langkah pertama yang tepat?', ['Broadcast untuk cek kondisi listrik', 'Langsung membuat ticket WO teknisi', 'Mengecek jadwal tim Wiredown dulu', 'Mengirim case ke CTSO untuk dicek'], 0, 'Tanpa foto ONU, pastikan dulu kondisi listrik di lokasi lewat broadcast. WO dibuat setelah LOS terkonfirmasi.'],
]);
S('keyword-qiscus', [
  ['Customer menanyakan tagihannya dan sekaligus meminta invoice dikirim ulang. Template Qiscus mana yang paling sesuai?', ['konfirmasi_tagihan_resend_invoice', 'resend_invoice_helpdesk', 'arrival_estimasi_tentative', 'fu_helpdesk_without_uid'], 0, 'konfirmasi_tagihan_resend_invoice menggabungkan konfirmasi tagihan dan kirim ulang invoice. resend_invoice_helpdesk hanya untuk kirim ulang (Inet Aman).'],
  ['WO customer sudah terjadwal, tetapi estimasi kedatangan teknisi masih besok atau lusa. Template mana yang kamu kirim?', ['arrival_estimasi_tentative', 'arrival_estimasi_today', 'fu_jadwal_wd_indo_new', 'fu_survey_schedule'], 0, 'Estimasi yang belum pasti memakai arrival_estimasi_tentative, dengan {{1}} berisi nomor WO atau ticket.'],
  ['Customer lupa akun MyGX dan kamu perlu mengirim CID, email, dan password-nya. Template mana yang dipakai Helpdesk?', ['detail_mygx_hd', 'fu_helpdesk_eng_new', 'hasil_kunjungan_teknisi_new', 'back_normal'], 0, 'detail_mygx_hd khusus Helpdesk: {{1}} CID atau User ID, {{2}} email, {{3}} password.'],
  ['Monitoring menunjukkan customer terdeteksi wiredown dan kamu ingin memintanya mengecek listrik serta kabel. Template apa yang dipakai?', ['fu_terdeteksi_wd_new', 'fu_jadwal_wd_indo_new', 'template_gamas_general_1', 'back_normal'], 0, 'fu_terdeteksi_wd_new untuk meminta pengecekan kelistrikan dan sambungan kabel. fu_jadwal_wd dipakai setelah jadwal WO tersedia.'],
  ['Kamu mengirim template fu_jadwal_wd_indo_new ke customer. Parameter {{2}} pada template itu diisi dengan apa?', ['Ketersediaan jadwal', 'Nomor WO', 'Estimasi jadwal lanjutan', 'Nama teknisi'], 0, 'Pada fu_jadwal_wd_indo_new: {{1}} nomor WO, {{2}} ketersediaan jadwal, {{3}} estimasi jadwal lanjutan.'],
]);
S('sop-operational-rules', [
  ['Sales meminta dibuatkan WO internal yang tidak memerlukan konfirmasi ke customer. Bagaimana kamu menanganinya?', ['Langsung membuat OT atau WO', 'Broadcast ke customer dulu', 'Meminta Sales membuat sendiri', 'Meneruskan ke CC Piket'], 0, 'Permintaan yang murni internal langsung di-handle (OT/WO) tanpa broadcast ke customer.'],
  ['Seorang CSO ingin mengalihkan chat customer ke Qiscus Helpdesk supaya Helpdesk yang melanjutkan. Apakah ini diperbolehkan?', ['Tidak diperbolehkan', 'Boleh bila case teknis', 'Boleh dengan izin SPV', 'Boleh di luar jam kerja'], 0, 'Aturan case handling: CSO maupun CC tidak boleh handover case ke Qiscus Helpdesk.'],
  ['Shift Helpdesk sudah selesai, tetapi masih ada case broadcast yang perlu di-follow up secara personal. Siapa yang boleh melanjutkannya?', ['CC Piket dengan self-assign', 'CSO yang bertugas walk-in', 'Dispatcher Bravo', 'Helpdesk shift besok pagi'], 0, 'Setelah shift Helpdesk selesai, CC Piket boleh self-assign untuk melanjutkan handling.'],
  ['Saat mengecek WO dan realization, panjang kabel di WO berbeda dengan data realization. Apa yang kamu lakukan?', ['Lapor SPV dan follow up teknisi', 'Invoice memakai angka di WO', 'Invoice memakai angka realization', 'Konfirmasi panjang ke customer'], 0, 'Perbedaan WO dan realization wajib dilaporkan ke SPV dan di-follow up ke teknisi. Jangan memilih angka sendiri.'],
  ['Setelah instalasi selesai, biaya aktual ternyata lebih kecil dari estimasi yang sudah dibayar customer. Selisihnya menjadi apa?', ['Credit Balance customer', 'Ditransfer kembali', 'Hangus', 'Diskon bulan depan'], 0, 'Biaya lebih menjadi Credit Balance. Bila biaya aktual lebih besar, customer membayar selisihnya.'],
]);
S('scope-helpdesk', [
  ['Sales meminta survey langsung untuk calon customer. Akun apa yang kamu pakai untuk open WO survey tersebut?', ['GlobalXtreme MNT globalxtremG39A', 'Akun GX One milik Sales tersebut', 'Akun Dispatcher Alpha', 'Akun Helpdesk milikmu sendiri'], 0, 'Survey direct dari Sales di-open WO memakai akun GlobalXtreme MNT globalxtremG39A.'],
  ['Sales meminta penjadwalan LAN untuk customer yang sudah membayar. Mana yang TIDAK termasuk tugas Helpdesk?', ['Follow up langsung ke customer', 'Mengecek ketersediaan jadwal', 'Rekonfirmasi ke Sales', 'Update status ke Sales'], 0, 'Untuk LAN request dari Sales, komunikasi ke customer lewat Sales. Helpdesk tidak follow up ke customer.'],
  ['Sales meminta invoice seorang customer dikirim ulang. Ke mana invoice tersebut dikirim oleh Helpdesk?', ['Ke tim Sales', 'Langsung ke customer', 'Ke Billing Helpdesk', 'Ke email CSO'], 0, 'Dalam scope Helpdesk, resend invoice dikirim ke tim Sales untuk diteruskan sesuai kebutuhan customer.'],
]);
S('pengawalan-tiket', [
  ['Shift kamu hampir selesai dan masih ada beberapa ticket berstatus In Progress. Apa yang wajib dilakukan sebelum pulang?', ['Update di Sheet Monitoring', 'Menutup semua ticket', 'Chat pribadi rekan shift berikut', 'Lapor SPV lewat telepon'], 0, 'Serah terima wajib lewat Sheet Monitoring supaya shift berikutnya bisa melanjutkan pengawalan.'],
  ['Helpdesk terakhir hari itu sudah end shift. Kepada siapa monitoring case yang masih berjalan diserahkan?', ['CC Piket beserta daftar UID', 'SPV beserta daftar UID', 'Dispatcher beserta daftar ticket', 'Helpdesk shift pagi berikutnya'], 0, 'Setelah Helpdesk end shift, monitoring diserahkan ke CC Piket beserta daftar UID yang masih In Progress.'],
  ['Kamu baru mulai shift dan menerima serah terima dari rekan sebelumnya. Apa yang dilakukan pertama kali?', ['Mengecek Sheet Monitoring', 'Membalas chat yang masuk', 'Broadcast ulang semua UID', 'Bertanya ke rekan sebelumnya'], 0, 'Shift berikutnya wajib cek Sheet Monitoring sebelum melanjutkan. Setelah serah terima, pengawalan menjadi tanggung jawabnya.'],
]);
S('flow-account-manager', [
  ['Customer di Group VIP melaporkan koneksi internetnya lambat sejak pagi. Apa yang dilakukan AM?', ['Tag CTSO VIP di group', 'Membuat ticket ke Dispatcher', 'Mengarahkan ke Qiscus', 'Meminta customer menelepon CC'], 0, 'Case teknis (koneksi, device, link) di Group VIP ditangani dengan tag CTSO VIP langsung di group.'],
  ['Customer VIP menanyakan jadwal kunjungan wiredown di Group VIP. Siapa yang boleh langsung menjawabnya?', ['AM atau CC Piket', 'Hanya CTSO VIP', 'Hanya Dispatcher', 'Hanya Sales'], 0, 'Administrasi, penjadwalan, wiredown, dan info Gamas bisa langsung di-handle AM atau CC Piket.'],
  ['Chat customer di Group VIP belum dibalas oleh AM incharge. Setelah berapa lama CC Piket boleh mengambil alih?', ['5 menit', '15 menit', '30 menit', '1 jam'], 0, 'Chat yang belum terbalas maksimal 5 menit boleh di-take over oleh CC Piket atau AM.'],
  ['Customer VIP menghubungi PIC lewat chat pribadi, bukan lewat group. Bagaimana sebaiknya kamu menanganinya?', ['Arahkan ke group, tulis ringkasan', 'Lanjutkan di chat pribadi', 'Pindahkan ke Qiscus Helpdesk', 'Teruskan ke Sales terkait'], 0, 'Pelanggan diarahkan kembali ke Group VIP. Bila terpaksa lewat chat pribadi, ringkasannya tetap ditulis di group.'],
  ['Ada case VIP dari kemarin yang belum dikonfirmasi selesai oleh customer. Sikap AM yang diharapkan?', ['Follow up secara proaktif', 'Menunggu customer menghubungi', 'Menutup case tersebut', 'Menyerahkan ke CTSO'], 0, 'AM wajib proaktif follow up case yang menggantung, bukan menunggu pelanggan.'],
  ['Ada Group VIP baru yang belum memiliki AM, dan admin group-nya adalah CTSO. Apa yang kamu lakukan?', ['Minta CTSO menambahkan AM', 'Minta PIC Putri menambahkan AM', 'Menambahkan AM sendiri', 'Menunggu Sales menambahkan AM'], 0, 'Bila admin group CTSO, minta CTSO menambahkan AM. Bila adminnya Head, Kabag, atau PIC lain, minta bantuan PIC Putri.'],
]);
S('masterlist-vip', [
  ['Kamu perlu mencari Group VIP milik seorang sales di area Badung. Tab Masterlist mana yang dibuka?', ['Sales Badung', 'General', 'Intracity', 'Update 2'], 0, 'Tab Sales Badung berisi daftar Group VIP per sales.'],
  ['Kamu perlu mengecek group finance milik partner Intracity. Di mana data tersebut tersedia?', ['Tab Intracity di Masterlist', 'Tab General di Masterlist', 'Sheet Reminder Bill 25', 'Sheet Outstanding DIA'], 0, 'Tab Intracity berisi group partner Intracity beserta group finance-nya.'],
]);
S('inv-vip-25', [
  ['Setiap bulan, PIC wajib meng-update INV VIP group yang dibagikan kepadanya. Pada tanggal berapa?', ['Tanggal 25', 'Tanggal 1', 'Tanggal 20', 'Tanggal 30'], 0, 'Setiap tanggal 25, masing-masing PIC meng-update INV VIP group miliknya di sheet Reminder Bill 25.'],
  ['Tanggal 25 tiba dan kamu perlu meng-update INV VIP. Di sheet mana update itu dilakukan?', ['Reminder Bill 25', 'Masterlist VIP & Intracity', 'Outstanding Bills DIA', 'Pak Ferre Project Overview'], 0, 'INV VIP di-update di sheet Reminder Bill 25 — VIP & Intracity.'],
  ['Kamu tidak menemukan link sheet Reminder Bill 25 di bookmark. Selain di Knowledge Base, di mana link itu juga tersedia?', ['Di deskripsi group', 'Di email CSO', 'Di Qiscus Helpdesk', 'Di ticket GX-One'], 0, 'Link sheet Reminder Bill 25 juga dicantumkan di deskripsi group.'],
]);
S('tools-akses', [
  ['Rekan baru di tim menanyakan password Qiscus Helpdesk. Ke mana sebaiknya kamu mengarahkannya?', ['Tools & Access di dashboard tim', 'Materi Tools & Access di KB', 'Pesan tersemat di grup WA', 'Email cso@globalxtreme.net'], 0, 'Password tidak ditampilkan di Knowledge Base karena halamannya publik. Cek Tools & Access di Dashboard Helpdesk/AM atau tanya SPV.'],
]);
S('observation-hd-am', [
  ['Observation Helpdesk dan AM dinilai dari 2 kasus per bulan. Berapa bobotnya dalam skor Best Employee?', ['30%', '20%', '40%', '50%'], 0, 'Observation menyumbang 30% skor Best Employee.'],
]);
S('mygx-migration', [
  ['Setelah migrasi ke MyGX Apps, customer ingin live chat dengan Helpdesk lewat aplikasi. Link mana yang kamu berikan?', ['Live chat Helpdesk Bali', 'Live chat Customer Support Bali', 'Live chat Dispatcher Bravo', 'Email cso@globalxtreme.net'], 0, 'Setelah migrasi, Helpdesk memakai link live chat Helpdesk Bali di MyGX Apps.'],
]);
S('dispatcher-qiscus', [
  ['Customer existing meminta jadwal ulang kunjungan teknisi. Dispatcher mana yang menangani permintaan ini?', ['Dispatcher Bravo', 'Dispatcher Alpha', 'Account Manager', 'Billing Helpdesk'], 0, 'Dispatcher Bravo menangani pelanggan existing, termasuk List Wiredown. Dispatcher Alpha untuk pelanggan baru.'],
  ['Ada chat berstatus Unserved di Qiscus Dispatcher. Berapa target waktu respons untuk chat tersebut?', ['Kurang dari 5 menit', 'Kurang dari 15 menit', 'Kurang dari 30 menit', 'Kurang dari 1 jam'], 0, 'Dispatcher mengecek Unserved secara berkala, assign ke agent, dengan target respons kurang dari 5 menit.'],
]);

/* ---------------- ADMINISTRASI ---------------- */
S('billing-payment', [
  ['Customer paket monthly menanyakan kapan tagihannya dikirim dan kapan jatuh temponya. Apa jawabanmu?', ['Dikirim tanggal 25, jatuh tempo tanggal 1', 'Dikirim tanggal 1, jatuh tempo tanggal 7', 'Dikirim tanggal 20, jatuh tempo tanggal 25', 'Dikirim tanggal 25, jatuh tempo tanggal 5'], 0, 'Layanan bersifat prepaid: tagihan monthly dikirim tanggal 25 dan jatuh tempo tanggal 1 bulan berikutnya.'],
  ['Customer DIA terlambat membayar 5 hari dan khawatir layanannya akan diblokir. Apa yang kamu sampaikan?', ['DIA tidak terkena pemblokiran bertahap', 'Diblokir mulai tanggal 2 bulan ini', 'Bandwidth diturunkan sampai lunas', 'Diblokir bertahap sampai tanggal 15'], 0, 'Pemblokiran bertahap tanggal 2–15 tidak berlaku untuk pelanggan DIA dan Intracity.'],
  ['Customer ingin berhemat dan bertanya diskon untuk pembayaran periode panjang. Penawaran yang benar?', ['Semester 10%, Annual 20%', 'Quarterly 10%, Annual 20%', 'Semester 5%, Annual 15%', 'Semester 15%, Annual 25%'], 0, 'Diskon periode: Semester 10% dan Annual 20%. Quarterly tidak mendapat diskon periode.'],
  ['Customer paket quarterly bertanya kapan tagihan periode berikutnya akan terbit. Apa jawabanmu?', ['Satu bulan sebelum periode berakhir', 'Setiap tanggal 25', 'Tujuh hari sebelum periode berakhir', 'Tanggal 1 bulan berikutnya'], 0, 'Quarterly, Semester, dan Annual berbasis anniversary; tagihannya dikirim satu bulan sebelum periode berakhir.'],
]);
S('panduan-pembayaran', [
  ['Customer akan membayar dari rekening BNI ke VA Mandiri GlobalXtreme. Metode transfer apa yang kamu sarankan?', ['Antarbank Realtime Online', 'Antarbank BI-FAST', 'Antarbank SKN (kliring)', 'Antarbank RTGS'], 0, 'Dari BNI pilih Antarbank → Realtime Online. Pembayaran lewat BI-FAST ke VA bisa gagal.'],
  ['Customer dari luar negeri ingin membayar lewat Wise dan meminta kode SWIFT bank tujuan. Kode yang benar?', ['BMRIIDJA', 'CENAIDJA', 'BNINIDJA', 'BRINIDJA'], 0, 'Pembayaran Wise ke Bank Mandiri (Rekening Virtual), SWIFT/BIC BMRIIDJA, dengan nomor sesuai VA di invoice.'],
  ['Customer ingin membayar tagihan di Indomaret dan menanyakan cara mendapatkan kode bayarnya. Arahkan ke mana?', ['MyGX → Pay Now → Retail Outlet', 'Email invoice → kode Indomaret', 'Menyebutkan User ID di kasir', 'Tokopedia → Tagihan → Indomaret'], 0, 'Kode bayar didapat dari MyGX: Billing & Service → Pay Now → Other Payment → Retail Outlet (Indomaret).'],
]);
S('sop-grace', [
  ['Customer meminta perpanjangan waktu bayar sampai Jumat, tetapi internetnya saat ini masih aktif. Apa yang kamu lakukan?', ['Edukasi dulu, grace belum bisa dibooking', 'Booking grace saat itu juga sampai Jumat', 'Booking grace setelah mendapat izin SPV', 'Mengubah billing date customer ke Jumat'], 0, 'Sesuai SOP Grace Period, grace tidak boleh dibooking saat internet masih aktif. Pengaktifan hanya setelah akun Blocked (bisa di hari yang sama).'],
  ['Akun customer sudah Blocked dan ia memenuhi syarat grace. Berapa durasi standar grace yang diberikan?', ['2 x 24 jam', '1 x 24 jam', '3 x 24 jam', '7 hari'], 0, 'Durasi standar grace atau Billing Bypass adalah 2 x 24 jam (48 jam).'],
  ['Customer akan membayar lewat Wise yang biasanya butuh 3–5 hari kerja. Bagaimana durasi grace untuknya?', ['Bisa disesuaikan dengan justifikasi', 'Tetap maksimal 2 x 24 jam', 'Otomatis menjadi 7 x 24 jam', 'Tidak bisa, tunggu dana masuk'], 0, 'Metode bayar yang lambat seperti Wise menjadi pengecualian: durasi grace bisa disesuaikan dengan justifikasi.'],
  ['Seorang customer sudah mendapat grace bulan ini, lalu meminta grace lagi. Bagaimana prosesnya?', ['Wajib persetujuan SPV dulu', 'Diproses seperti biasa', 'Diarahkan ke Sales', 'Ditawarkan inactive'], 0, 'Grace maksimal 1 kali per bulan. Lebih dari itu wajib mendapat persetujuan SPV.'],
]);
S('kelengkapan-administrasi', [
  ['Customer ingin menonaktifkan layanan sementara selama 2 bulan. Dokumen apa yang diperlukan dan kapan diajukan?', ['Form GX Document dan KTP, tanggal 30/31', 'Form GX Document dan KTP, tanggal 25', 'Email dan KTP, tanggal 1', 'Google Form, kapan saja'], 0, 'Inactive Temporary memakai form GX Document + KTP dan diajukan tanggal 30 atau 31 lewat ticket GX-One.'],
  ['Customer bertanya berapa biaya yang dikenakan selama layanannya inactive. Apa jawabanmu?', ['Rp100.000 per bulan', 'Rp50.000 per bulan', 'Rp150.000 per bulan', 'Gratis selama inactive'], 0, 'Biaya Inactive Temporary Rp100.000 per bulan (Intracity gratis), dengan durasi 1–3 bulan.'],
  ['Customer yang baru berlangganan 8 bulan ingin berhenti total. Apa syarat terminasi yang perlu kamu sampaikan?', ['Minimal 1 tahun dan tagihan lunas', 'Minimal 6 bulan dan tagihan lunas', 'Cukup mengembalikan ONU', 'Membayar denda sisa kontrak'], 0, 'Terminasi mensyaratkan minimal 1 tahun berlangganan dan semua tagihan lunas, lalu dijadwalkan dismantle.'],
  ['Pada tanggal 14, customer meminta downgrade ke paket yang lebih murah. Kapan permintaan ini bisa diproses?', ['Tanggal 1 atau saat renewal', 'Hari ini secara prorata', 'Tanggal 25 saat tagihan terbit', 'Hanya saat renewal tahunan'], 0, 'Upgrade bisa kapan saja secara prorata, sedangkan downgrade hanya tanggal 1 atau saat renewal.'],
]);
S('reactivation', [
  ['Akun customer sudah Blocked selama 3 minggu dan ia ingin aktif kembali. Bagaimana penanganannya?', ['Lunasi penuh, aktif maksimal 1x24 jam', 'Ikut Program Retention', 'Pasang baru lewat Sales', 'Bayar biaya inactive dan prorata'], 0, 'Blocked kurang dari 1 bulan belum terhitung reaktivasi: lunasi penuh, tanpa penghapusan piutang.'],
  ['Akun customer sudah Blocked selama 4 bulan. Opsi apa yang bisa kamu tawarkan agar ia aktif lagi?', ['Lunasi, atau Retention 3/6/12 bulan', 'Hanya pasang baru lewat Sales', 'Bayar 1 bulan dan prorata saja', 'Lunasi, atau inactive 3 bulan'], 0, 'Blocked lebih dari 1 bulan: lunasi tunggakan, atau ikut Program Retention yang bisa menghapus piutang internet.'],
  ['Customer yang inactive selama 2 bulan ingin mengaktifkan layanannya kembali. Apa yang harus ia bayar?', ['Biaya inactive dan prorata', 'Paket penuh 2 bulan dan prorata', 'Prorata bulan berjalan saja', 'Biaya inactive saja'], 0, 'Reaktivasi dari inactive: lunasi biaya inactive (Rp100.000 per bulan) ditambah prorata bulan berjalan.'],
  ['Sebelum mengajukan reaktivasi, kamu melihat status ONU customer adalah Power Issue. Apa langkah yang tepat?', ['Jadwalkan teknisi, free visit', 'Jadwalkan teknisi, Rp100.000', 'Reaktivasi dulu, cek belakangan', 'Minta customer restart ONU'], 0, 'ONU yang WD, Power Off, Power Issue, atau sudah dibongkar dijadwalkan teknisi dengan free visit.'],
  ['Customer reaktivasi meminta keringanan di luar kebijakan karena kesulitan finansial. Apa yang kamu lakukan?', ['Eskalasi ke SPV, tunggu approval', 'Memberi diskon 10% langsung', 'Menawarkan Program Retention', 'Meneruskan ke Head Sales'], 0, 'Kirim ke SPV data akun, detail kendala, langkah yang sudah dilakukan, dan saran solusi. Keputusan menunggu approval.'],
]);
S('faktur-pajak', [
  ['Customer perusahaan meminta faktur pajak untuk tagihannya. Dokumen apa saja yang wajib lengkap?', ['Form GX Document, KTP, dan NPWP', 'Form GX Document dan NPWP saja', 'KTP, NPWP, dan invoice terakhir', 'Form GX Document dan KTP saja'], 0, 'Syaratnya: form GX Document yang sudah ditandatangani, KTP pemilik akun, dan NPWP aktif. Kurang satu tidak bisa diproses.'],
  ['Harga dasar paket customer Rp1.000.000 dan ia memotong PPh 23. Berapa total yang ia bayarkan?', ['Rp1.090.000', 'Rp1.110.000', 'Rp1.087.800', 'Rp1.080.000'], 0, 'Rp1.000.000 + PPN Rp110.000 − PPh 23 (2% × harga dasar) Rp20.000 = Rp1.090.000.'],
  ['Customer ingin memotong PPh 23, tetapi tidak membutuhkan faktur pajak. Apa yang diperlukan?', ['Ticket dan capture percakapan', 'Form GX Document dan NPWP', 'Email dan NPWP ke Billing', 'Ticket dan form GX Document'], 0, 'Pemotongan PPh 23 tanpa faktur cukup dengan ticket ke Billing Helpdesk dan capture percakapan.'],
  ['Saat menerima permintaan faktur pajak, ada satu pertanyaan yang wajib kamu ajukan ke customer. Apa itu?', ['Apakah memotong PPh 23 2%?', 'Apakah ingin ganti paket?', 'Apakah ingin bayar annual?', 'Apakah perlu invoice ulang?'], 0, 'Bila ya, catat sehingga invoice berikutnya dipotong 2%. Bila tidak, invoice dibayar penuh.'],
]);
S('proforma-invoice', [
  ['Customer menerima proforma hardware, tetapi baru ingin menyetujuinya 10 hari kemudian. Apa yang perlu kamu sampaikan?', ['Berlaku 1 minggu, perlu proforma baru', 'Berlaku 2 minggu, masih bisa dipakai', 'Berlaku 1 bulan, masih bisa dipakai', 'Berlaku sampai barang habis'], 0, 'Proforma hardware hanya berlaku 1 minggu. Setelah itu perlu dibuatkan proforma baru.'],
  ['Invoice customer sudah terbit 7 hari dan belum juga dibayar. Apa konsekuensinya bagi layanan?', ['Layanan auto-disconnect', 'Diberi grace otomatis', 'Invoice dibatalkan', 'Dikenakan denda 10%'], 0, 'Invoice jatuh tempo 7 hari setelah terbit. Lewat dari itu, layanan auto-disconnect.'],
]);
S('proforma-invoice', [
  ['Billing Helpdesk sudah membuat proforma dari ticket GX-One yang kamu kirim. Ke mana nomor ticket proforma diinfokan?', ['Group CSO', 'Group VIP customer', 'Email customer', 'Qiscus Helpdesk'], 0, 'Request proforma lewat ticket GX-One ke Billing Helpdesk, lalu nomor ticket proforma diinfokan di group CSO.'],
], true);
S('changing-customer-data', [
  ['Customer ingin mengubah data pelanggan di akunnya. Lewat jalur apa permintaan ini diajukan sekarang?', ['Form GX Document dan ticket GX-One', 'Google Form dan ticket GX-One', 'Email ke Billing Helpdesk', 'Form GX Document lewat chat WA'], 0, 'Perubahan data memakai form GX Document dan ticket GX-One ke Billing Helpdesk. Google Form sudah tidak dipakai.'],
  ['Dari permintaan berikut, mana yang masih diproses lewat email, bukan lewat form?', ['Berhenti layanan TV', 'Ganti alamat', 'Ganti nomor HP', 'Ganti pemilik akun'], 0, 'Trial, refund, dan stop layanan TV masih diproses lewat email.'],
]);
S('proforma-invoice', [
  ['Customer bertanya apa isi billing statement di akunnya. Apa penjelasanmu?', ['Rekap invoice, pembayaran & saldo akun dalam satu periode', 'Tagihan baru yang harus dibayar 7 hari', 'Penawaran harga sebelum tagihan resmi', 'Bukti potong PPh 23 dari customer'], 0, 'Billing statement = ringkasan invoice, pembayaran, dan saldo akun — bukan tagihan baru.'],
], 1);
S('upgrade-vip', [
  ['Team Leader sebuah Group VIP ingin langsung memproses upgrade paket untuk customer. Apakah ini boleh?', ['Tidak, harus lewat chat CSO', 'Boleh bila customer setuju', 'Boleh bila sudah membayar', 'Boleh dengan izin AM'], 0, 'TL tidak boleh memproses langsung. Permintaan upgrade dari Group VIP wajib dilempar ke chat CSO 0361-736811.'],
  ['Permintaan upgrade dari customer VIP masuk ke chat CSO secara acak. Siapa yang bertanggung jawab memprosesnya?', ['CSO yang menerima chat', 'AM incharge group', 'SPV Customer Service', 'Sales area terkait'], 0, 'Untuk penanganan acak, CSO yang menerima chat bertanggung jawab membantu proses upgrade.'],
]);
S('maintenance-fee', [
  ['Customer meminta teknisi men-setting dedicated router lengkap dengan VLAN dan load balance. Berapa biayanya?', ['Rp1.000.000', 'Rp300.000', 'Rp500.000', 'Rp150.000'], 0, 'Itu termasuk Full Setup: Rp1.000.000. Standard Setup (NAT, DHCP, firewall) Rp300.000. Keduanya belum termasuk PPN.'],
  ['Customer membeli access point di GlobalXtreme dan meminta dibantu setting. Berapa biayanya?', ['Gratis', 'Rp150.000', 'Rp100.000', 'Rp200.000'], 0, 'Setting access point Rp150.000, tetapi gratis bila alat dibeli di GlobalXtreme.'],
  ['Customer hotel memakai layanan Network Improvement Consulting dan menyetujui penawaran kami. Bagaimana biaya survey-nya?', ['Dikembalikan ke customer', 'Tetap ditagihkan penuh', 'Dipotong 50% dari tagihan', 'Dijadikan deposit layanan'], 0, 'Biaya survey consulting dikembalikan bila penawaran disetujui.'],
  ['Pemasangan kabel memerlukan galian paving atau cor beserta penutupannya. Berapa biaya per meternya?', ['Rp75.000', 'Rp25.000', 'Rp15.000', 'Rp50.000'], 0, 'Galian normal Rp25.000 per meter, sedangkan galian paving/cor dan penutupan Rp75.000 per meter.'],
]);
S('follow-up-blokir', [
  ['Bulan ini November dan kamu akan memilih UID blokir untuk di-follow up. Blokir bulan apa yang boleh dipilih?', ['Agustus sampai Oktober', 'Oktober saja', 'Mei sampai Oktober', 'September sampai Oktober'], 0, 'Kriteria umur blokir maksimal 3 bulan ke belakang.'],
  ['Kamu menulis pesan follow up untuk customer blokir. Setelah menyapa namanya, data apa yang wajib kamu sebutkan?', ['ID, Paket, dan Alamat', 'Nama sales dan MRR', 'Nomor KTP dan email', 'Riwayat tiket teknis'], 0, 'Pesan berisi sapaan nama, lalu info ID, Paket, Alamat, dan status nonaktif sementara karena pembayaran periode tersebut belum diterima.'],
  ['Saat kamu follow up, customer blokir mengaku sudah membayar tagihannya. Apa yang kamu lakukan?', ['Minta bukti bayar', 'Langsung aktifkan layanan', 'Tutup ticket tanpa catatan', 'Minta customer bayar ulang'], 0, 'Bila customer sudah membayar, minta bukti bayarnya, lalu tutup pesan dengan tanda tangan "[Nama CSO] – GlobalXtreme".'],
  ['Saat follow up user blokir, penawaran apa yang kamu sampaikan agar customer aktif kembali?', ['6 bulan diskon 10%, 12 bulan 20%', '3 bulan diskon 5%, 6 bulan 10%', 'Gratis 1 bulan berikutnya', '12 bulan diskon 25%'], 0, 'Tawarkan perpanjangan 6 bulan dengan diskon 10% atau 12 bulan dengan diskon 20%.'],
]);
S('e-form', [
  ['Data di GX Document sudah kamu isi lengkap. Tombol mana yang dipakai untuk mengirimnya ke customer?', ['Send for signing', 'Send v1 for signature', 'Save settings', 'Share link'], 0, 'Send v1 for signature dipakai saat membuat dari template. Untuk mengirim ke customer pakai Send for signing, lalu copy link.'],
  ['Sebelum mengirim form GX Document, kamu mengatur reminder otomatis. Nilai Remind Every yang benar?', ['3 Days', '1 Day', '7 Days', 'Never'], 0, 'Setting standar: Title "Nama Form - Account ID", Remind Every 3 Days, Expires On 1 minggu sejak dibuat.'],
  ['Kamu sedang mengisi kode paket di GX Document. Bagaimana cara mengisinya agar tidak salah?', ['Copy-paste dari GXOne', 'Mengetik ulang manual', 'Bertanya ke customer', 'Menyalin dari invoice'], 0, 'Kode paket wajib copy-paste dari GXOne untuk menghindari typo.'],
  ['Sejak update 2 November 2026, email customer di GX Document wajib valid dan aktif. Mengapa?', ['Untuk verifikasi OTP 6 digit', 'Untuk pengiriman invoice', 'Untuk login MyGX', 'Untuk arsip Billing'], 0, 'Customer harus memverifikasi OTP 6 digit yang dikirim ke email sebelum menandatangani dokumen.'],
  ['Kamu menulis nama customer di GX Document. Mana penulisan yang sesuai aturan?', ['Made Budi Santosa', 'MADE BUDI SANTOSA', 'made budi santosa', 'Made budi santosa'], 0, 'Nama ditulis dengan huruf kapital di awal setiap kata; singkatan tetap sesuai aslinya.'],
]);
S('cashier-dcr', [
]);
S('retention-program', [
  ['Customer belum membayar bulan berjalan, dan tagihan bulan berikutnya sudah terbit tanggal 25. Berapa bulan yang harus ia bayar?', ['2 bulan', '1 bulan', '3 bulan', 'Prorata saja'], 0, 'Bila membayar setelah tagihan bulan berikutnya terbit, customer membayar 2 bulan.'],
  ['Customer ingin piutang bulan berjalannya dihapus. Syarat apa yang harus ia penuhi?', ['Pindah ke kuartal, semester, atau tahunan', 'Membayar 50% dari total piutang', 'Mengajukan inactive selama 1–3 bulan', 'Downgrade ke paket yang lebih murah'], 0, 'Customer pindah ke periode kuartal, semester, atau tahunan dan membayar penuh periode berikutnya (paket sama atau lebih tinggi).'],
  ['Customer meminta piutangnya dihapus lewat Program Retention. Piutang jenis apa yang bisa dihapus?', ['Tagihan internet', 'Sewa perangkat', 'Jasa teknisi', 'Semua jenis tagihan'], 0, 'Penghapusan piutang hanya berlaku untuk tagihan internet, tidak untuk perangkat atau jasa.'],
  ['Customer sudah inactive sampai bulan ke-3 dan tidak memberi kabar apa pun. Apa yang terjadi?', ['Terminasi di awal bulan ke-4', 'Aktif otomatis di bulan ke-4', 'Inactive diperpanjang 1 bulan', 'Diblokir sampai ada kabar'], 0, 'Customer wajib konfirmasi di bulan ke-3. Tanpa kabar, layanan terminasi otomatis di awal bulan ke-4.'],
]);

/* ---------------- HANDLING & KEBIJAKAN ---------------- */
S('flow-handling', [
  ['Chat baru masuk dari customer: "Internet saya mati." Apa yang kamu lakukan pertama kali?', ['Salam dan minta Location ID', 'Minta reboot ONU dan router', 'Cek status ONU di sistem', 'Membuat ticket Complaint'], 0, 'Tahap pertama flow handling adalah salam dan verifikasi (Service Location ID atau nomor pelanggan). Troubleshooting dilakukan sesudahnya.'],
  ['Kamu sedang probing keluhan internet mati. Informasi mana yang paling membantu menentukan penyebabnya?', ['Status lampu PON dan LOS', 'Merek HP customer', 'Nama Sales customer', 'Alamat kantor customer'], 0, 'Probing inti: sejak kapan, status lampu PON/LOS/Internet, tes satu perangkat via LAN, dan speedtest.'],
  ['Sebelum mengeskalasi ke tim teknis, ada quick fix standar yang dicoba lebih dulu. Apa itu?', ['Refresh sesi dan reboot sekitar 30 detik', 'Reset ONU ke setelan pabrik', 'Ganti channel WiFi di router customer', 'Reboot ONU lewat remote tanpa info'], 0, 'Quick fix: refresh sesi dari sistem, lalu minta customer reboot ONU dan router sekitar 30 detik.'],
  ['Masalah ternyata ada di jaringan lokal customer dan ia meminta teknisi datang. Berapa biaya kunjungannya?', ['Rp100.000 per kunjungan', 'Gratis', 'Rp150.000 per kunjungan', 'Rp50.000 per kunjungan'], 0, 'Kunjungan teknisi untuk jaringan lokal Rp100.000 per visit. Self-repair dipandu technical support gratis.'],
  ['Kamu sudah membuat ticket untuk keluhan customer. Informasi apa yang wajib kamu sampaikan agar ekspektasinya jelas?', ['Nomor ticket dan kanal update', 'Nama dan nomor teknisi', 'Jam kedatangan yang pasti', 'Nomor ticket dan nama SPV'], 0, 'Tahap set ekspektasi: sebutkan nomor ticket dan kanal update.'],
  ['Case komplain customer sudah selesai dan kamu akan menutup chat. Promo apa yang wajib disampaikan?', ['Diskon 10% (6 bulan) dan 20% (12 bulan)', 'Diskon 5% (6 bulan) dan 10% (12 bulan)', 'Gratis 1 bulan untuk 3 bulan', 'Gratis router untuk 12 bulan'], 0, 'Untuk case Complaint, closing promo wajib: diskon 10% untuk 6 bulan dan 20% untuk 12 bulan.'],
]);
S('greeting-closing', [
  ['Kamu menunggu konfirmasi customer, tetapi ia belum membalas. Paling cepat kapan chat ini boleh ditutup?', ['1 jam setelah balasan terakhir', '15 menit setelah balasan terakhir', '30 menit setelah chat masuk', '3 jam setelah chat masuk'], 0, 'Chat yang menunggu konfirmasi boleh ditutup minimal 1 jam setelah chat masuk atau terakhir dibalas. Case yang sudah selesai boleh langsung ditutup.'],
  ['Shift kamu tinggal 15 menit dan masih ada beberapa chat terbuka. Sampai kapan batas maksimal semua chat harus ditutup?', ['Sebelum shift berakhir', 'Sebelum hari berakhir', 'Dalam 24 jam', 'Saat customer membalas'], 0, 'Semua chat harus sudah ditutup sebelum shift berakhir.'],
  ['Sejak update 15 Oktober 2026, ada aturan baru untuk pesan penutup CSAT. Bagaimana cara mengirimnya?', ['Dalam 1 bubble chat', 'Dalam 2 bubble chat', 'Lewat email terpisah', 'Lewat pesan suara'], 0, 'Template closing CSAT adalah satu-satunya template penutup dan dikirim dalam 1 bubble chat.'],
  ['Customer menyapa tanpa menyebutkan User ID. Informasi apa yang kamu minta dalam greeting?', ['Service Location ID', 'Foto KTP pemilik', 'Nomor invoice terakhir', 'Foto lampu ONU'], 0, 'Greeting tanpa User ID: sapa, minta maaf atas ketidaknyamanan, lalu minta Service Location ID atau nomor pelanggan.'],
]);
S('cs-language', [
  ['Kamu perlu menjelaskan bahwa layanan customer sedang bermasalah. Kalimat mana yang sesuai standar bahasa CS?', ['Ada gangguan teknis pada layanan', 'Ada kerusakan pada layanan', 'Ada kesalahan pada sistem kami', 'Layanan Bapak sedang diblokir'], 0, 'Gunakan istilah netral: "gangguan teknis", bukan "rusak" atau "kesalahan".'],
  ['Customer bertanya kenapa layanannya "diblokir". Istilah profesional apa yang sebaiknya kamu gunakan?', ['Suspensi layanan', 'Penangguhan sementara', 'Penutupan akun', 'Pemutusan layanan'], 0, 'Blokir disebut Suspensi. Penangguhan sementara untuk inaktif, penutupan akun untuk terminasi.'],
  ['Customer ingin menghentikan layanannya sementara waktu. Istilah profesional apa yang kamu pakai?', ['Penangguhan sementara', 'Suspensi layanan', 'Penutupan akun', 'Pemutusan sementara'], 0, 'Inaktif disebut Penangguhan Sementara.'],
  ['Kamu mengeja huruf "KM" dari User ID customer lewat telepon. Ejaan NATO yang benar?', ['Kilo – Mike', 'King – Mike', 'Kilo – Mama', 'Kappa – Mike'], 0, 'Dalam NATO phonetic alphabet, K = Kilo dan M = Mike.'],
  ['Kamu mengeja huruf "J" dari User ID customer lewat telepon. Ejaan NATO yang benar?', ['Juliet', 'Jakarta', 'Jacket', 'Jupiter'], 0, 'Dalam NATO phonetic alphabet, J = Juliet.'],
]);
S('service-channels', [
  ['Hari ini kamu bertugas Piket CC di pos Backup Helpdesk & AM. Apa tugas utamamu?', ['Login Qiscus Helpdesk', 'Handling Tawk.to dan List PP', 'Monitoring outage GX', 'Handling MyGX dan Qiscus'], 0, 'Pos Backup Helpdesk & AM: login Qiscus Helpdesk dan membantu kebutuhan Helpdesk & AM.'],
  ['Kamu mendapat Shift 3 (malam). Tugas mana yang khusus menjadi bagian shift ini?', ['Mengawal List Wiredown', 'Menerima customer walk-in', 'Membuat proforma invoice', 'Mengisi DCR harian'], 0, 'Shift 3 mengawal List Wiredown dan mengisi link penjadwalan Maintenance untuk hari berikutnya.'],
  ['Seorang customer datang langsung ke kantor untuk mengurus layanannya. Kanal ini ditangani oleh siapa?', ['Customer Service', 'Contact Center', 'Helpdesk', 'Dispatcher Alpha'], 0, 'Customer Service menangani walk-in, omnichannel, dan email. Contact Center menangani telepon dan omnichannel.'],
]);
S('divisi-peran', [
  ['Customer meminta e-faktur, dan ada juga aktivasi pelanggan baru yang perlu diproses. Tim mana yang menanganinya?', ['Billing Helpdesk', 'Helpdesk Administrator', 'Finance', 'CTSO'], 0, 'Billing Helpdesk menangani administrasi, billing, e-faktur, inactive, proforma, dan aktivasi pelanggan baru.'],
  ['Kabel fiber optik customer putus di jalan dan perlu diperbaiki. Tim teknis mana yang menangani?', ['FO Maintenance / Wire-down', 'FO Installation Lastmile', 'FO Backbone', 'FO Upgrading'], 0, 'FO Maintenance / Wire-down menangani kabel putus, reposisi ONU/FO, dan perbaikan power ONU.'],
  ['Router customer perlu diaktivasi dan jaringan lokalnya dirawat. Tim mana yang menangani?', ['Customer Maintenance (CMT)', 'FO Upgrading', 'NA & NO', 'FO Installation Lastmile'], 0, 'CMT menangani aktivasi router, maintenance jaringan lokal, dan dismantle.'],
  ['Untuk mengaktifkan network pelanggan baru, dibutuhkan analisis link budget. Tim mana yang mengerjakannya?', ['NA & NO', 'CTSO', 'FO Backbone', 'Customer Maintenance (CMT)'], 0, 'NA & NO menangani infrastruktur jaringan, link budget, dan aktivasi network pelanggan baru.'],
  ['Customer melaporkan aplikasi MyGX error saat dibuka. Ke tim mana bug ini dilaporkan?', ['Software Development', 'CTSO (technical support)', 'Marketing', 'NA & NO'], 0, 'Software Development mengelola CRM, GX Employee, MyGX, dan GXOne.'],
]);
S('whatsapp-cost-saving', [
  ['Customer mengirim pesan: "Halo, internet saya mati." Bagaimana balasan pertama yang paling hemat dan tepat?', ['Satu pesan: empati dan semua data', '"Baik Kak" lalu tanya data', 'Satu pesan untuk tiap pertanyaan', '"Mohon ditunggu" lalu cek'], 0, 'Kumpulkan semua pertanyaan dalam satu pesan dan hindari acknowledgement yang berdiri sendiri.'],
  ['Kamu akan menginformasikan tagihan ke customer lewat WhatsApp. Pesan seperti apa yang paling efisien?', ['Nominal, jatuh tempo, dan cara kirim bukti', 'Nominal dulu, jatuh tempo menyusul', 'Link invoice dan minta cek sendiri', 'Nominal dan minta menelepon CS'], 0, 'Berikan info lengkap sejak awal dalam satu pesan: nominal, jatuh tempo, dan instruksi bukti bayar.'],
  ['Pesan yang kamu tulis cukup panjang dan sulit dibaca. Bagaimana cara merapikannya sesuai guide?', ['Memakai line break dalam satu pesan', 'Memecahnya menjadi beberapa bubble', 'Mengirimnya lewat email saja', 'Menyingkat kata agar lebih pendek'], 0, 'Line break untuk keterbacaan tetap dihitung sebagai satu pesan.'],
  ['Pada kondisi apa sebuah pesan boleh dipisah menjadi beberapa bubble?', ['Konteks atau aksi yang berbeda', 'Agar terlihat lebih sopan', 'Setiap ganti topik kecil', 'Agar lebih cepat terkirim'], 0, 'Pesan boleh dipisah bila konteks berbeda, terlalu panjang, untuk kebutuhan template, atau ada info baru setelah proses selesai.'],
  ['Sebelum mengirim pesan WhatsApp ke customer, urutan golden rule apa yang diterapkan?', ['Think → Combine → Check → Send', 'Check → Think → Combine → Send', 'Think → Check → Send → Combine', 'Combine → Think → Check → Send'], 0, 'Golden rule WhatsApp Cost Saving: Think → Combine → Check → Send.'],
]);
S('kpi-cso', [
  ['Kamu berhasil mereaktivasi customer ke Xtreme Lite 300 Annual seharga Rp2.880.000. Berapa sisa baseline revenue-mu?', ['Rp9.120.000', 'Rp12.000.000', 'Rp9.880.000', 'Rp8.800.000'], 0, 'Baseline Rp12.000.000 − Rp2.880.000 = Rp9.120.000.'],
  ['Baseline revenue CSO sebesar Rp12.000.000 dicapai dari transaksi jenis apa?', ['Reaktivasi dan upgrade', 'Pasang baru dan upgrade', 'Pembayaran tagihan rutin', 'Penjualan router'], 0, 'Revenue yang mengurangi baseline berasal dari reaktivasi dan upgrade.'],
  ['Saat menghitung revenue untuk baseline, bagaimana perlakuan pajaknya?', ['Dihitung tanpa pajak', 'Termasuk PPN', 'Termasuk PPN dan PPh', 'Setelah dipotong PPh 23'], 0, 'Revenue yang mengurangi baseline dihitung tanpa pajak.'],
  ['Target CSAT untuk CSO baru saja dinaikkan. Berapa target CSAT saat ini?', ['91%', '90%', '92%', '95%'], 0, 'Target CSAT naik menjadi 91% dari sebelumnya 90%.'],
]);
S('promo-padel', [
  ['Customer paket monthly menunjukkan voucher Padel dan ingin memakainya. Benefit apa yang ia dapat?', ['Bayar 2 bulan, gratis 1 bulan', 'Bayar 3 bulan, gratis 1 bulan', 'Diskon 20% untuk bulan ini', 'Wajib pindah ke paket annual'], 0, 'Untuk monthly: bayar 2 bulan di muka, gratis 1 bulan, tanpa mengubah billing cycle.'],
  ['Kamu membuat ticket untuk redeem voucher Padel. Kategori ticket apa yang dipilih?', ['Info → Package → Promotion', 'Info → Billing → Proforma', 'Complaint → Billing Problem', 'Info → Package → FOC'], 0, 'Ticket redeem memakai Info → Package → Promotion, dan foto voucher wajib dilampirkan.'],
  ['Customer Lite 200 Annual (Rp3.196.800) me-redeem voucher Padel tanpa mengubah billing cycle. Berapa potongan yang ia dapat?', ['Rp266.400', 'Rp532.800', 'Rp319.680', 'Rp100.000'], 0, 'Potongan senilai 1 bulan: Rp3.196.800 ÷ 12 = Rp266.400.'],
]);

/* ---------------- SDM & SCHEDULE ---------------- */
S('aturan-lobby', [
  ['Kamu bertugas di lobby dan belum sempat sarapan. Di mana kamu boleh makan saat jeda?', ['Di cafetaria', 'Di meja lobby', 'Di balik counter', 'Di ruang tunggu customer'], 0, 'Makan dan minum di lobby dilarang. Gunakan cafetaria dan simpan makanan di loker.'],
  ['Customer selesai mengisi form perubahan data di lobby. Bagaimana form tersebut disimpan?', ['Di laci, lalu diserahkan ke admin', 'Di meja counter sampai shift selesai', 'Di map milik customer', 'Difoto, lalu kertasnya dibuang'], 0, 'Form registrasi, perubahan data, dan pembayaran tidak boleh berserakan. Simpan di laci dan serahkan ke admin.'],
  ['Kebiasaan mana yang melanggar prinsip clean desk di lobby?', ['Menempel password di sticky note', 'Mengunci laci saat pulang', 'Mengosongkan meja saat pulang', 'Menyimpan form di map admin'], 0, 'Menempel password atau data penting dengan sticky note dilarang.'],
  ['Kamu CC junior (kurang dari 1 tahun) yang ditempatkan di Lobby Badung pada hari Minggu. Apa peranmu?', ['Fokus chat, tetap menyapa customer', 'Mengambil antrian seperti senior', 'Membantu kasir di counter', 'Mengambil antrian bila sepi'], 0, 'CC junior tidak mengambil antrian; fokus chat, tetap menyapa, dan mempelajari aturan lobby.'],
  ['Kamu sedang memilih alas kaki untuk bertugas di lobby. Mana yang sesuai aturan grooming?', ['Flatshoes dengan stocking warna kulit', 'Sepatu sandal yang tertutup', 'Sneakers berwarna gelap', 'Flatshoes tanpa memakai stocking'], 0, 'Flatshoes hanya boleh dengan stocking warna kulit; sepatu sandal tidak diperbolehkan.'],
  ['Tim ingin memakai baju Anniversary GX saat bertugas. Kapan baju itu boleh dipakai?', ['Hari Minggu, seragam dengan rekan', 'Hari Jumat, seragam dengan rekan', 'Sabtu dan Minggu, bebas', 'Saat event Anniversary saja'], 0, 'Baju Anniversary GX hanya boleh dipakai hari Minggu dan harus seragam dengan rekan.'],
]);
S('gx-employee', [
  ['Sick leave yang sudah kamu upload belum muncul di draft slip gaji. Apa yang sebaiknya kamu lakukan?', ['Tunggu approval tanggal 27–29', 'Chat Pak Rachmat langsung', 'Upload ulang sick leave', 'Melapor ke tim HC'], 0, 'Approval dilakukan sekitar tanggal 27–29 dan tidak perlu personal chat. Draft slip gaji tidak real-time.'],
  ['Kamu ingin mengecek simulasi gaji secara real-time di web GX Employee. Lewat menu apa?', ['My Salary → Simulation', 'Attendance → Export', 'Profile → Payroll', 'Pay Slip → Draft'], 0, 'Di web: My Salary → Simulation → Generate. Di aplikasi: Pay Slip → Salary Simulation → Generate.'],
  ['Kamu ingin memastikan absensimu tercatat dengan benar. Sumber resmi apa yang dipakai?', ['Website GX Employee', 'Draft slip gaji di email', 'Rekap absensi di grup WA', 'Public Recap di Scheduling'], 0, 'Pengecekan absensi wajib lewat website GX Employee.'],
  ['Kamu mengajukan shift correction dan sick leave bulan ini. Siapa yang meng-approve keduanya?', ['Pak Rachmat', 'Tim HC', 'SPV shift', 'Admin scheduling'], 0, 'Shift Correction, Personal Leave, dan Sick Leave di-approve Pak Rachmat sekitar tanggal 27–29.'],
]);
S('cso-scheduling', [
  ['Kamu lupa password akun CSO Scheduling saat periode slotting dibuka. Apa yang sebaiknya dilakukan?', ['Minta reset ke admin', 'Membuat akun baru', 'Memakai akun rekan', 'Reset sendiri lewat email'], 0, 'Minta reset password ke admin atau SPV. Jangan membuat akun baru.'],
  ['Saat memilih jadwal di My Schedule, ada kode shift berwarna abu-abu. Apa artinya?', ['Slot atau kuota sudah penuh', 'Shift tersebut shift malam', 'Shift sudah di-approve', 'Hari itu libur nasional'], 0, 'Abu-abu berarti slot harian penuh, kuota bulananmu habis, atau tidak tersedia.'],
  ['Kamu ingin tukar shift untuk hari Senin. Paling lambat kapan pengajuannya harus masuk?', ['Sabtu pukul 17.00', 'Minggu pukul 17.00', 'Jumat pukul 17.00', 'Senin pagi'], 0, 'Tukar shift maksimal H-2 sebelum pukul 17.00. Untuk hari Senin, paling lambat Sabtu pukul 17.00.'],
  ['Kamu memilih jadwal untuk hari Minggu yang juga tanggal merah. Kode apa yang boleh kamu pilih?', ['0 Day off atau ½ Half day', 'C Leave atau i Permission', 'Hanya 0 Day off', 'Semua kode shift'], 0, 'Cuti dan permission tidak boleh di Minggu atau tanggal merah. Untuk keadaan darurat, hubungi SPV.'],
  ['Karena tukar shift, kamu jadi bekerja 9 hari berturut-turut, lalu sakit di hari ke-8. Bagaimana status sick leave-mu?', ['Tidak di-approve', 'Tetap di-approve', 'Menjadi cuti otomatis', 'Menjadi personal leave'], 0, 'Tukar shift yang membuat kerja lebih dari 7 hari berturut-turut, lalu sakit di tengahnya, membuat sick leave tidak di-approve.'],
  ['Sudah H-1, tetapi status pengajuan tukar shift-mu belum juga berubah. Apa yang kamu lakukan?', ['Menghubungi SPV', 'Menganggapnya sudah disetujui', 'Masuk sesuai jadwal rekan', 'Membatalkannya sendiri'], 0, 'Bila status approval belum berubah sampai H-1, hubungi SPV.'],
  ['Kamu mendapat half-day shift pukul 09.00–13.00. Kapan sebaiknya kamu clock out?', ['Setelah lewat pukul 13.00', 'Tepat pukul 13.00', 'Pukul 12.30 setelah istirahat', 'Pukul 12.00 bila pekerjaan selesai'], 0, 'Half-day valid bila total kerja lebih dari 4 jam, jadi jangan clock out tepat pukul 13.00.'],
  ['Kamu menyusun jadwal bulan depan. Berapa hari kerja berturut-turut yang paling banyak diperbolehkan?', ['7 hari', '5 hari', '6 hari', '10 hari'], 0, 'Maksimal 7 hari kerja berturut-turut, dan libur tidak boleh ditabung.'],
  ['Kamu ingin melihat jadwal seluruh tim beserta catatan dari admin. Menu apa yang dibuka?', ['Public Recap', 'My Schedule', 'Shift Swap', 'Settings'], 0, 'Public Recap menampilkan jadwal seluruh tim; tanda merah di pojok sel menandakan ada catatan admin.'],
  ['Kamu ingin bertukar shift dengan rekan. Dengan siapa saja pertukaran ini bisa dilakukan?', ['Rekan satu sub-divisi', 'Rekan dari divisi mana pun', 'Siapa saja tanpa approval', 'Hanya rekan senior'], 0, 'Shift Swap dilakukan dengan rekan satu sub-divisi dan tetap perlu approval admin.'],
]);
S('absence-policy', [
  ['Kamu sakit dan berkonsultasi lewat dokter online. Dokumen apa yang dilampirkan untuk sick leave?', ['Surat dokter dan foto obat', 'Surat dokter online saja', 'Foto obat dan chat ke SPV', 'Screenshot hasil konsultasi'], 0, 'Surat dokter online diperbolehkan, tetapi foto obat tetap wajib dilampirkan.'],
  ['Kamu sakit hari ini dan sudah punya surat dokter. Paling lambat kapan bukti sick leave di-upload ke GX Employee?', ['Hari ini atau besok (H+1)', 'Paling lambat H+3', 'Paling lambat 1 minggu', 'Paling lambat akhir bulan'], 0, 'Upload di hari yang sama atau maksimal H+1. Tanpa surat dokter dan foto obat, sick leave tidak di-approve.'],
  ['Kamu tidak enak badan tetapi tidak pergi ke dokter. Status apa yang bisa kamu ambil?', ['Cuti atau personal leave', 'Sick leave dengan foto obat', 'Permit dari SPV', 'Langsung dianggap alfa'], 0, 'Tanpa surat dokter, ambil cuti bila slot tersedia, atau personal leave (unpaid).'],
  ['Kamu sadar kode shift kemarin salah sehingga tercatat late. Kapan seharusnya kesalahan ini dilaporkan?', ['Di hari yang sama (hari H)', 'Keesokan harinya (H+1)', 'Akhir minggu', 'Saat slip gaji keluar'], 0, 'Kesalahan clock in/out atau kode shift wajib diinformasikan di hari H. Bila terlambat, shift correction tidak bisa dilakukan.'],
  ['Dalam satu bulan, berapa kali alfa yang membuat karyawan mendapat SP 1?', ['Lebih dari 2 kali', 'Lebih dari 1 kali', 'Lebih dari 3 kali', 'Lebih dari 5 kali'], 0, 'Alfa lebih dari 2 kali dalam 1 bulan berujung SP 1.'],
  ['Kamu terlambat 1,5 jam karena urusan mendadak. Bagaimana status kehadiranmu?', ['Pakai cuti atau dianggap alfa', 'Cukup minta permit ke SPV', 'Tercatat late biasa', 'Menjadi half-day otomatis'], 0, 'Telat lebih dari 1 jam: pakai cuti bila slot ada; bila tidak, dianggap alfa atau personal leave. Tidak ada permit.'],
  ['Pola keterlambatan seperti apa yang dikenakan sanksi?', ['Lebih dari 3 kali berturut dalam seminggu', '2 kali dalam satu bulan', '1 kali dalam seminggu, berapa pun lamanya', 'Hanya bila telat lebih dari 1 jam'], 0, 'Telat lebih dari 3 kali berturut-turut dalam seminggu, atau 5 kali dalam sebulan, dikenakan sanksi.'],
  ['Kamu ingin mengambil cuti 5 hari bulan depan. Paling lambat kapan cuti ini diinformasikan?', ['1 minggu setelah jadwal fix', 'H-7 sebelum tanggal cuti', '1 bulan sebelum tanggal cuti', 'Saat slotting jadwal dibuka'], 0, 'Cuti paling lambat diinformasikan 1 minggu setelah jadwal dinyatakan fix, maksimal 7 hari, dan bersifat permohonan.'],
  ['Kamu ingin masuk setengah hari karena urusan pribadi, tanpa SK dari HC. Bagaimana kebijakannya?', ['Tidak disetujui, disarankan cuti', 'Disetujui bila ada slot', 'Disetujui dengan lembur', 'Disetujui dengan izin rekan'], 0, 'Masuk setengah hari tidak disetujui kecuali ada SK HC; disarankan mengambil cuti.'],
  ['Hal mana yang bisa menyebabkan kehadiranmu tercatat alfa?', ['Clock in tidak terdeteksi', 'Cuti yang sudah di-approve', 'Half-day lebih dari 4 jam', 'Sick leave dengan surat dokter'], 0, 'Alfa terjadi bila tidak masuk tanpa leave, leave tidak di-approve, clock in/out tidak terdeteksi, atau kode shift salah.'],
]);
S('personal-record', [
  ['Seorang karyawan sudah menerima 3 Personal Record. Apa konsekuensinya?', ['SP 1, incentive dipotong 25%', 'SP 2, incentive dipotong 50%', 'Teguran lisan dari SPV', 'SP 1, incentive dipotong 50%'], 0, '3 Personal Record berujung SP 1 yang berlaku 6 bulan dengan potongan incentive 25%.'],
  ['Seorang karyawan yang sedang dalam masa SP 1 kembali menerima 3 Personal Record. Apa konsekuensinya?', ['SP 2, incentive dipotong 50%', 'SP 1 diperpanjang 6 bulan', 'SP 2, incentive dipotong 25%', 'Pemutusan hubungan kerja'], 0, 'SP 2 berlaku 6 bulan dengan potongan incentive 50%.'],
  ['Siapa yang berhak mengeluarkan Personal Record untuk karyawan?', ['SPV atau Head of Division', 'Tim HC atau L&D', 'Rekan senior di shift', 'Admin CSO Scheduling'], 0, 'Hanya SPV atau Head of Division yang berhak mengeluarkan Personal Record.'],
  ['Kamu menerima Personal Record bulan ini. Berapa lama Personal Record tersebut berlaku?', ['1 tahun', '6 bulan', '3 bulan', 'Permanen'], 0, 'Personal Record berlaku 1 tahun, lalu dihapus bila tidak ada pelanggaran lanjutan.'],
  ['Kamu tidak sengaja melewatkan satu langkah prosedur. Apakah ini bisa menjadi Personal Record?', ['Bisa, disengaja maupun tidak', 'Tidak, karena tidak disengaja', 'Hanya bila customer komplain', 'Hanya bila terjadi 3 kali'], 0, 'Personal Record diberikan untuk pelanggaran aturan, baik disengaja maupun tidak.'],
]);

/* ---------------- TEKNIS ---------------- */
S('slot-lan', [
  ['Customer ingin dipasang LAN dan kamu perlu membooking slot teknisi. Lewat mana booking dilakukan sekarang?', ['SPV Teknisi di WAG Koordinasi', 'Personal chat CTSO on duty', 'Ticket ke Dispatcher Bravo', 'Admin Sales di grup Sales'], 0, 'Booking slot LAN dilakukan di WAG KOORDINASI CSO–CTSO–MNT dengan tag SPV Teknisi.'],
  ['Customer belum membayar biaya pemasangan LAN. Apakah slot teknisi sudah boleh dibooking?', ['Boleh, sambil menunggu pembayaran', 'Tidak boleh, tunggu sampai lunas', 'Boleh bila sudah disetujui Sales', 'Boleh, tetapi maksimal H-1'], 0, 'Booking boleh sambil menunggu pembayaran. Setelah lunas, update nomor ticket jadwal ke SPV Teknisi.'],
  ['Kamu sudah mengirim permintaan booking slot LAN. Kapan booking itu dianggap sudah diterima?', ['Saat di-reply atau di-react SPV', 'Saat pesan sudah terkirim', 'Saat nomor ticket sudah ada', 'Saat customer sudah membayar'], 0, 'Pastikan permintaan sudah di-reply atau di-reaction oleh SPV Teknisi.'],
]);
S('router-spec', [
  ['Customer meminta upgrade ke paket yang lebih cepat. Pengecekan teknis apa yang wajib dilakukan sebelum diproses?', ['Spesifikasi router customer', 'Status port ONU', 'Riwayat ticket customer', 'Coverage area customer'], 0, 'Sesuai SOP Change Package, pastikan spesifikasi router mendukung kecepatan paket baru.'],
  ['Customer bertanya faktor apa dari router yang memengaruhi kinerja internetnya. Mana jawaban yang tepat?', ['Pita frekuensi dan jumlah port', 'Merek dan warna casing router', 'Harga beli router customer', 'Tahun produksi router customer'], 0, 'Kinerja router dipengaruhi kecepatan transfer, pita frekuensi, jangkauan, jumlah port, dan teknologi jaringan.'],
]);
S('basic-technical', [
  ['Customer bertanya fungsi kotak putih berlogo GlobalXtreme yang terpasang di rumahnya. Perangkat apa itu?', ['ONU', 'Router', 'OTB', 'Access Point'], 0, 'ONU mengubah sinyal cahaya dari fiber menjadi data dan menghubungkannya ke main router.'],
  ['Teknisi perlu menemukan titik putus atau redaman pada kabel fiber. Alat apa yang dipakai?', ['OTDR', 'Cleaver', 'Fusion Splicer', 'Joinkit'], 0, 'OTDR untuk mendeteksi titik putus atau redaman. Cleaver memotong, Fusion Splicer menyambung permanen.'],
  ['Customer ingin menarik kabel LAN di area yang banyak gangguan listrik. Jenis kabel apa yang lebih tepat?', ['STP', 'UTP', 'Coaxial', 'Kabel telepon'], 0, 'STP memiliki shield (pelindung) sehingga cocok untuk area dengan banyak gangguan listrik.'],
  ['Customer ingin menambah port LAN, dan data hanya dikirim ke perangkat tujuan. Perangkat apa yang dimaksud?', ['Switch', 'Hub', 'Splitter', 'Repeater'], 0, 'Switch mengirim data hanya ke perangkat tujuan, sedangkan Hub mengirim ke semua port.'],
]);
S('bod-dia-intracity', [
  ['Customer Signature 400 Mbps (Rp4.440.000, bulan 31 hari) meminta BOD selama 3 hari. Berapa biayanya?', ['Rp644.514', 'Rp429.675', 'Rp214.838', 'Rp666.000'], 0, 'Rp4.440.000 ÷ 31 = Rp143.225; ditambah 50% = Rp214.838 per hari; dikali 3 hari = Rp644.514.'],
  ['Customer DIA bertanya berapa kali ia bisa mendapat BOD gratis dalam sebulan. Apa jawabanmu?', ['2 kali per bulan', '1 kali per bulan', '3 kali per bulan', 'Tidak terbatas'], 0, 'DIA mendapat BOD gratis 2 kali per bulan, Intracity 1 kali per bulan, maksimal 3 hari per request.'],
  ['Partner Intracity (bukan CNI) meminta BOD gratis selama 5 hari bulan ini. Apa yang kamu lakukan?', ['Eskalasi ke PIC Intracity', 'Menyetujui langsung', 'Menyetujui 3 hari saja', 'Menagih 2 hari sisanya'], 0, 'BOD Intracity gratis maksimal 3 hari per bulan. Lebih dari itu jangan disetujui langsung; eskalasi ke PIC Intracity.'],
  ['Customer yang mengambil BOD ingin sekalian menyewa router dari GlobalXtreme. Apa jawabanmu?', ['GlobalXtreme tidak menyewakan router', 'Bisa, biaya sewa ditagih per hari', 'Bisa, gratis selama periode BOD', 'Bisa, dengan deposit perangkat'], 0, 'GlobalXtreme tidak menyewakan router; arahkan customer ke pihak ketiga.'],
  ['Invoice BOD sudah dibuat. Ke mana ticket berikutnya dikirim agar bandwidth dieksekusi?', ['Tim NA', 'Dispatcher Bravo', 'CTSO VIP', 'Sales area terkait'], 0, 'Buat ticket baru Send to NA dengan remarks permintaan BOD dan subject email.'],
  ['Calon customer membutuhkan DIA 100 Mbps. Berapa estimasi harga bulanannya sebelum pajak?', ['Rp7.500.000', 'Rp750.000', 'Rp5.000.000', 'Rp10.000.000'], 0, 'Harga DIA Rp75.000 per Mbps, jadi 100 Mbps = Rp7.500.000. Intracity Rp5.000 per Mbps.'],
]);
S('tech-admin-issues', [
  ['Customer komplain internetnya mati, dan ternyata ada tagihan yang belum dibayar. Apa langkah yang tepat?', ['Arahkan menyelesaikan pembayaran dulu', 'Langsung troubleshooting koneksi', 'Menjadwalkan teknisi ke lokasi', 'Membooking grace tanpa konfirmasi'], 0, 'Bill checking: bila ada tunggakan, arahkan customer membayar dulu sebelum troubleshooting.'],
  ['Monitoring menunjukkan power ONU customer low. Ke mana ticket perbaikannya dikirim?', ['Dispatcher (Tim Wiredown)', 'NA lewat Telegram', 'CTSO (CMT Reguler)', 'Billing Helpdesk lewat ticket'], 0, 'Power ONU low atau high ditangani Tim Wiredown lewat Dispatcher. Power OLT ke NA, FDB ke WAG Pekerjaan Harian FDB.'],
  ['Monitoring menunjukkan power OLT low. Ke mana kamu berkoordinasi?', ['NA lewat Telegram', 'Dispatcher (Tim Wiredown)', 'CTSO (CMT Reguler)', 'WAG Pekerjaan FDB'], 0, 'Power OLT low atau high dikoordinasikan ke NA lewat Telegram.'],
  ['WO sudah closed, tetapi customer belum mengonfirmasi hasilnya. Bagaimana follow up-nya?', ['Maksimal 2 kali lewat telepon', 'Maksimal 3 kali lewat chat', 'Cukup 1 kali lewat chat', 'Menunggu customer menghubungi'], 0, 'Follow up maksimal 2 kali lewat telepon. Bila masih ada kendala, pilih Solved & Create New Ticket.'],
  ['Kamu sedang mengawal ticket gangguan yang masih aktif. Seberapa sering progress-nya di-update?', ['Setiap 15 menit', 'Setiap 30 menit', 'Setiap 1 jam', 'Setiap 3 jam'], 0, 'Ticket gangguan aktif wajib di-update setiap 15 menit (status, estimasi, dan teknisi).'],
  ['Customer bertanya apakah kunjungan teknisi untuk perbaikan wiredown dikenakan biaya. Apa jawabanmu?', ['Gratis', 'Rp100.000 per kunjungan', 'Rp50.000 per kunjungan', 'Tergantung jarak'], 0, 'Kunjungan MNT reguler Rp100.000, sedangkan kunjungan Wiredown atau Upgrading tanpa biaya.'],
]);
S('tv-transvision', [
  ['Customer Transvision sudah top up, tetapi siaran TV belum bisa ditonton. Apa langkah pertamamu?', ['Konfirmasi top up ke Team Leader', 'Membuat ticket ke CTSO', 'Minta customer restart STB', 'Minta customer top up ulang'], 0, 'Konfirmasi top up ke Team Leader dan minta bukti screenshot. Bila masih gagal, buat ticket ke CTSO beserta screenshot.'],
  ['Customer Transvision mengeluh tanggal dan jam di STB-nya salah. Siapa yang menangani?', ['CTSO', 'CC atau CSO', 'Dispatcher', 'Team Leader'], 0, 'Masalah login–logout, tanggal dan jam STB, serta bug sistem seluruhnya ditangani CTSO.'],
  ['Calon customer ingin berlangganan Transvision. Apa jawabanmu?', ['Sudah tidak tersedia untuk langganan baru', 'Bisa, lewat input Leads Sales', 'Bisa, lewat menu add-on di MyGX', 'Bisa, sebagai add-on paket internet'], 0, 'Transvision sudah discontinued untuk langganan baru; SOP-nya hanya untuk pelanggan existing.'],
]);
S('reposisi-relokasi', [
  ['Customer ingin memindahkan ONU ke ruangan lain di rumah yang sama. Jenis permintaan ini disebut apa?', ['Reposisi', 'Relokasi', 'Restorasi', 'Pasang baru'], 0, 'Pemindahan di alamat yang sama disebut Reposisi; pindah ke alamat baru disebut Relokasi.'],
  ['Customer pindah rumah dan ingin tetap berlangganan di alamat baru. Ke mana CSO menginput permintaan ini?', ['Leads Sales di GX ONE', 'Ticket ke CMT Reguler', 'Ticket ke Dispatcher Alpha', 'Email ke Billing Helpdesk'], 0, 'Relokasi mengikuti alur pasang baru: input Leads Sales dengan keterangan "Relokasi dari User ID XXXXX".'],
  ['Akun yang sudah terminasi ingin diaktifkan kembali, tetapi atas nama orang lain. Proses apa yang dipakai?', ['Pasang baru', 'Restorasi', 'Reaktivasi', 'Relokasi'], 0, 'Restorasi hanya untuk nama yang sama. Bila namanya berbeda, prosesnya Pasang Baru.'],
  ['Customer meminta router dan satu access point dipindahkan posisinya. Berapa biaya reposisinya?', ['Rp200.000', 'Rp100.000', 'Rp150.000', 'Gratis'], 0, 'Reposisi router atau access point Rp100.000 per titik dan bersifat akumulatif.'],
]);
S('cek-status-jaringan', [
  ['ONU customer Offline dengan Last Dereg Reason "Wiredown", dan listrik di lokasi aman. Ke mana ticket dikirim?', ['Dispatcher', 'CTSO (CMT Reguler)', 'Tim NA', 'Billing Helpdesk'], 0, 'Wiredown dengan kondisi listrik aman dikirim ke Dispatcher.'],
  ['Status ONU Online, tetapi status port-nya Down. Apa penyebab yang paling mungkin?', ['Kabel UTP ONU–router lepas', 'Kabel fiber ke rumah putus', 'Receive power ONU low', 'Limiter tidak sesuai paket'], 0, 'Port Down berarti kabel UTP antara ONU dan router tidak terhubung (customer side issue).'],
  ['Receive power ONU customer terbaca -29 dBm. Apa tindak lanjutnya?', ['Kunjungan Wiredown lewat Dispatcher', 'CMT Reguler lewat CTSO', 'Normal, tidak perlu tindakan', 'Koordinasi ke NA lewat Telegram'], 0, 'Nilai normal -18 sampai -28 dBm. -29 dBm termasuk Too Low, jadi kunjungan Wiredown lewat Dispatcher.'],
  ['Receive power ONU customer terbaca -17 dBm. Apa tindak lanjutnya?', ['CMT Reguler lewat CTSO', 'Kunjungan Wiredown lewat Dispatcher', 'Normal, tidak perlu tindakan', 'Reboot ONU lewat remote'], 0, '-17 dBm termasuk Too High, jadi kunjungan CMT Reguler dengan ticket ke CTSO.'],
  ['Customer paket 200 Mbps mengeluh internetnya lambat dan kamu mengecek limiter. Berapa nilai yang benar?', ['210.000 Kbps', '200.000 Kbps', '220.000 Kbps', '250.000 Kbps'], 0, 'Sesuai contoh di SOP, limiter 210.000 Kbps untuk paket 200 Mbps.'],
]);
S('restart-perangkat', [
  ['Kamu akan me-reboot ONU customer lewat remote. Informasi apa yang disampaikan ke customer lebih dulu?', ['Internet mati sekitar 2–3 menit', 'Internet mati sekitar 30 detik', 'Internet mati sekitar 10–15 menit', 'Internet mati sekitar 1 jam'], 0, 'Reboot ONU lewat remote membuat internet mati sekitar 2–3 menit.'],
  ['Reboot ONU lewat remote sudah selesai. Apa yang kamu cek sebelum meminta customer mencoba lagi?', ['ONU Monitoring', 'Billing customer', 'Riwayat ticket', 'Nilai limiter'], 0, 'Cek ONU Monitoring sampai ONU up dan power normal, lalu minta customer mencoba lagi.'],
]);
S('ticketing-guide', [
  ['Customer melaporkan internetnya sering putus-sambung sejak kemarin. Problem type apa yang dipilih di ticket?', ['Connection ON/OFF', 'Slow access', "Can't access internet", 'Mass-Problem'], 0, 'Internet putus-sambung masuk Complaint → Internet Problem → Connection ON/OFF.'],
  ['Customer melaporkan internet sering putus dan sekaligus minta ganti password WiFi. Berapa ticket yang dibuat?', ['2 ticket', '1 ticket', '3 ticket', '4 ticket'], 0, 'Satu issue dengan satu workflow = satu ticket: Complaint (Connection ON/OFF) dan Info (Changing SSID & Password).'],
  ['Customer meminta perpanjangan masa tenggang pembayaran. Ticket ini masuk kategori apa?', ['Info → Billing', 'Complaint → Billing Problem', 'Info → Account', 'Complaint → Account Details'], 0, 'Permintaan perpanjangan masa tenggang masuk Info → Billing → Grace Period Extension.'],
  ['Customer hanya bilang "internetnya bermasalah" tanpa detail lain. Apa yang kamu lakukan sebelum memilih problem type?', ['Probing lebih dulu', 'Memilih problem Other', 'Memilih Slow access', 'Memilih Mass-Problem'], 0, 'Probing dulu: apakah tidak bisa dipakai sama sekali, lambat, atau sering terputus. Hindari Other bila ada pilihan yang lebih spesifik.'],
]);
})();

/* ============================ INTERNET PACKAGE (Notion: Basic Knowledge → Service Plans) — set quiz terpisah ============================ */
window.KB_CATS.push(['paket', 'Internet Package', 'Paket Lite, Lite+, Signature, Dedicated Internet Access, Intracity, SLA & Priority Service']);
window.KB_MATERI.push({ id: 'internet-package', cat: 'paket', curated: true, title: 'GlobalXtreme Internet Package', src: N('1509b0fbceac80728123e7057b23490c'),
  summary: 'Semua paket internet GX: Lite, Lite+, Signature, Dedicated Internet Access, Intracity Partnership, SLA, request teknisi & Priority Service Scoring.',
  body: `> Semua harga **belum termasuk PPN 11%**. Isi materi ini ikut halaman Notion (authored by Choirul) setiap kali disinkronkan.
## 1. Paket Lite (Home Internet)
- **Untuk**: pengguna rumahan — streaming, browsing, gaming.
- Data **Unlimited**, **Dynamic IP**, instalasi mulai **IDR 300.000**.
- **300 Mbps – IDR 300.000/bulan** · **500 Mbps – IDR 500.000/bulan**.
## 2. Paket Lite+
- **Untuk**: rumahan yang butuh **IP publik** — remote access, CCTV, game online (PS5).
- Data Unlimited, **Static Public IP via DHCP**, instalasi mulai **IDR 300.000**.
- **300 Mbps – IDR 700.000/bulan** · **500 Mbps – IDR 1.000.000/bulan**.
## 3. Paket Signature (Business Internet)
- **Garansi bandwidth 100%** lewat koneksi kabel, data Unlimited, **prioritas layanan** di atas Lite & Lite+, Static Public IP via DHCP, instalasi mulai **IDR 300.000**.
- **100 Mbps – IDR 1.000.000** · **200 Mbps – IDR 2.000.000** · **400 Mbps – IDR 4.000.000** · **800 Mbps – IDR 8.000.000** · **1 Gbps – IDR 10.000.000 (max)** per bulan.
- Cocok untuk bisnis IT, e-commerce, keuangan.
## 4. Dedicated Internet Access / DIA (Highest Business Internet)
- Garansi bandwidth 100% **eksklusif 1:1**, data Unlimited, **prioritas layanan tertinggi**.
- **Public IP Subnet (NAT)** — IP dikelola customer (hosting server, aplikasi).
- Instalasi mulai **IDR 1.000.000** (infrastruktur lebih bagus).
- Paket custom: **min. 100 Mbps, Rp75.000/Mbps** → 100 Mbps = **Rp7.500.000**.
- Benefit tambahan: **Dedicated WhatsApp Group** & **realtime fiber optic monitoring**.
- Cocok untuk industri, pemerintah, coworking space.
## 5. Intracity Partnership (update Februari 2026)
- Berlaku mulai **03 Februari 2026** untuk pemasangan / PO baru Partner Intracity Nusanet; harga belum termasuk PPN 11%.
- **Shared Intracity**: 100 Mbps **Rp300.000** · 300 Mbps **Rp500.000** (flat + 11%) · Additional VLAN **Rp500.000** (1 VLAN ID) · Custom **Rp5.000/Mbps** (konfirmasi ke Head terkait).
- Setup fee Shared: **In Coverage Rp300.000** (0–300 m ke ODP) · **Out Coverage Rp500.000** (301–500 m ke ODP).
- **Dedicated Intracity**: 1 Gbps **Rp8.000.000** flat · Additional VLAN **included** · dedicated 1 core OLT → customer & custom Rp5.000/Mbps perlu konfirmasi Head terkait.
- Setup fee Dedicated: **In Coverage Rp1.500.000** (0–300 m, ADSS 6 core) · **Out Coverage pre-negotiated** (301–500 m).
- Ketentuan: hanya untuk pelanggan / PO baru; existing customer dengan masa aktif **≥12 bulan** bisa request perubahan paket lewat CS.
## 6. Overview SLA & request teknisi
- **Lite / Lite+**: SLA **Best Effort** · request teknisi **100K/visit**.
- **Signature**: SLA **98%** (kompensasi **free upgrade**) · **free visit sekali sebulan** (Senin–Sabtu 08.00–17.00).
- **DIA**: SLA **99,5%** (restitusi potongan di tagihan bulan berikutnya) · **unlimited free visit**.
- **Intracity (Partnership)**: SLA **96%** (restitusi di tagihan berikutnya) · customer side di-handle **Partnership**.
## 7. Priority Service Scoring (internal)
- Kriteria: **Package type**, **Recurring Fee** (harga dasar non pajak/bulan), **Payment Term** (Monthly/Quarterly/Semester/Annual), **Lifespan** (lama berlangganan).
- **VIP**: bebas menentukan jadwal kunjungan · **Unlimited Free**.
- **Highest**: lompati **4 antrean** penjadwalan · free visit sekali sebulan.
- **High**: lompati **2 antrean** · free visit sekali sebulan.
- **Normal / Low**: antre sesuai waktu pengisian form keluhan · **100K/visit**.`,
  quiz: [] });
(() => {
const mix = (seed, n) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const j = h % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const m = window.KB_MATERI.find(x => x.id === 'internet-package');
m.quiz = [
  ['Customer rumahan cuma butuh internet cepat untuk streaming & browsing, tanpa kebutuhan IP publik. Paket apa yang paling pas?', ['Lite', 'Lite+', 'Signature', 'Dedicated Internet Access'], 0, 'Lite = home internet, Dynamic IP, cocok untuk kebutuhan harian.'],
  ['Berapa harga Lite 300 Mbps per bulan (sebelum PPN)?', ['IDR 300.000', 'IDR 500.000', 'IDR 700.000', 'IDR 1.000.000'], 0, 'Lite 300 Mbps = IDR 300.000/bulan, Lite 500 Mbps = IDR 500.000/bulan.'],
  ['Customer mau pasang CCTV yang bisa diakses dari luar rumah dan main PS5 online. Paket rumahan apa yang kamu sarankan?', ['Lite+', 'Lite', 'Signature 100 Mbps', 'Shared Intracity'], 0, 'Lite+ memberi Static Public IP via DHCP untuk remote access, CCTV & game online.'],
  ['Berapa harga Lite+ 500 Mbps per bulan?', ['IDR 1.000.000', 'IDR 700.000', 'IDR 500.000', 'IDR 2.000.000'], 0, 'Lite+ 300 Mbps = IDR 700.000, Lite+ 500 Mbps = IDR 1.000.000.'],
  ['Apa perbedaan utama IP pada paket Lite dibanding Lite+?', ['Lite memakai Dynamic IP, Lite+ memakai Static Public IP via DHCP', 'Lite memakai Static IP, Lite+ memakai Dynamic IP', 'Keduanya memakai Public IP Subnet', 'Lite+ tidak mendapat IP publik'], 0, 'Lite = Dynamic IP; Lite+ = Static Public IP (via DHCP).'],
  ['Semua harga paket di materi Internet Package belum termasuk…', ['PPN 11%', 'PPN 10%', 'Biaya materai', 'Biaya router'], 0, 'Semua harga belum termasuk PPN 11%.'],
  ['Biaya instalasi paket Lite, Lite+ dan Signature mulai dari…', ['IDR 300.000', 'IDR 100.000', 'IDR 500.000', 'IDR 1.000.000'], 0, 'Instalasi Lite/Lite+/Signature mulai IDR 300.000; DIA mulai IDR 1.000.000.'],
  ['Customer bisnis e-commerce butuh bandwidth yang dijamin 100% dan prioritas layanan, budget ±2 juta/bulan. Paket apa yang cocok?', ['Signature 200 Mbps', 'Lite+ 500 Mbps', 'Lite 500 Mbps', 'Shared Intracity 300 Mbps'], 0, 'Signature = garansi bandwidth 100% + priority service; 200 Mbps = IDR 2.000.000/bulan.'],
  ['Berapa harga Signature 1 Gbps per bulan?', ['IDR 10.000.000 (max)', 'IDR 8.000.000', 'IDR 4.000.000', 'IDR 7.500.000'], 0, 'Signature 1 Gbps = IDR 10.000.000/bulan (max). 800 Mbps = IDR 8.000.000.'],
  ['Berapa harga Signature 400 Mbps per bulan?', ['IDR 4.000.000', 'IDR 2.000.000', 'IDR 8.000.000', 'IDR 10.000.000'], 0, 'Signature: 100 Mbps 1 jt, 200 Mbps 2 jt, 400 Mbps 4 jt, 800 Mbps 8 jt, 1 Gbps 10 jt.'],
  ['SLA paket Signature adalah 98%. Kalau SLA tidak tercapai, kompensasinya apa?', ['Free upgrade', 'Restitusi potongan di tagihan berikutnya', 'Refund tunai', 'Tidak ada kompensasi'], 0, 'Signature: SLA 98% dengan kompensasi free upgrade.'],
  ['Customer Signature minta teknisi datang hari Minggu jam 10.00 dan bilang free visit-nya belum dipakai bulan ini. Apa yang benar?', ['Free visit Signature berlaku Senin–Sabtu 08.00–17.00, jadi hari Minggu tidak termasuk', 'Free visit berlaku setiap hari 24 jam', 'Signature tidak punya free visit', 'Signature dapat unlimited free visit'], 0, 'Signature: free visit sekali sebulan, Senin–Sabtu 08.00–17.00.'],
  ['Customer coworking space butuh koneksi eksklusif 1:1, Public IP Subnet, dan layanan prioritas tertinggi. Paket apa?', ['Dedicated Internet Access (DIA)', 'Signature 1 Gbps', 'Lite+ 500 Mbps', 'Shared Intracity'], 0, 'DIA = bandwidth dijamin eksklusif 1:1, Public IP Subnet (NAT), top priority service.'],
  ['Customer minta DIA 100 Mbps. Berapa harga per bulannya sesuai skema custom?', ['Rp7.500.000', 'Rp10.000.000', 'Rp1.000.000', 'Rp5.000.000'], 0, 'DIA minimal 100 Mbps × Rp75.000/Mbps = Rp7.500.000.'],
  ['Berapa bandwidth minimum untuk paket DIA?', ['100 Mbps', '50 Mbps', '300 Mbps', '1 Gbps'], 0, 'DIA bisa dikustom dengan minimal 100 Mbps.'],
  ['Biaya instalasi DIA mulai dari…', ['IDR 1.000.000', 'IDR 300.000', 'IDR 1.500.000', 'Gratis'], 0, 'DIA instalasi mulai IDR 1.000.000 karena infrastrukturnya lebih bagus.'],
  ['Benefit tambahan apa yang hanya didapat customer DIA?', ['Dedicated WhatsApp Group & realtime fiber optic monitoring', 'Free upgrade otomatis tiap tahun', 'Router mesh gratis', 'Diskon PPN'], 0, 'DIA mendapat Dedicated WhatsApp Group dan realtime FO monitoring.'],
  ['SLA DIA 99,5%. Kalau tidak tercapai, kompensasinya…', ['Restitusi pemotongan di tagihan bulan berikutnya', 'Free upgrade', 'Free visit tambahan', 'Voucher pulsa'], 0, 'DIA: SLA 99,5% dengan restitusi di tagihan bulan berikutnya.'],
  ['Customer Lite meminta teknisi datang untuk cek perangkat di rumahnya (customer side). Berapa biayanya?', ['100K per visit', 'Gratis sekali sebulan', 'Unlimited free', '300K per visit'], 0, 'Lite & Lite+ (Best Effort): request teknisi customer side 100K/visit.'],
  ['SLA untuk paket Lite dan Lite+ adalah…', ['Best Effort', '98%', '99,5%', '96%'], 0, 'Lite & Lite+ tidak punya SLA persentase — Best Effort.'],
  ['Mulai kapan skema harga baru Partner Intracity Nusanet berlaku?', ['03 Februari 2026', '01 Januari 2026', '01 Maret 2026', '17 Agustus 2026'], 0, 'Berlaku mulai 03 Februari 2026 untuk pemasangan / PO baru.'],
  ['Partner minta Shared Intracity 300 Mbps. Berapa harga per bulannya?', ['Rp500.000 + 11%', 'Rp300.000 + 11%', 'Rp1.000.000', 'Rp8.000.000'], 0, 'Shared Intracity: 100 Mbps Rp300.000, 300 Mbps Rp500.000 (flat + 11%).'],
  ['Lokasi partner berjarak 420 meter dari ODP dan mengambil Shared Intracity. Berapa setup fee-nya?', ['Rp500.000 (Out Coverage)', 'Rp300.000 (In Coverage)', 'Rp1.500.000', 'Pre-negotiated'], 0, 'Shared: In Coverage 0–300 m Rp300.000, Out Coverage 301–500 m Rp500.000.'],
  ['Partner minta bandwidth Shared Intracity custom 150 Mbps. Apa yang harus dilakukan?', ['Hitung Rp5.000/Mbps dan konfirmasi dulu ke Head terkait', 'Langsung tolak karena tidak ada di daftar', 'Pakai harga 100 Mbps', 'Pakai harga DIA Rp75.000/Mbps'], 0, 'Custom Rp5.000/Mbps, tapi permintaan custom perlu dikonfirmasi ke Head terkait.'],
  ['Berapa harga Dedicated Intracity 1 Gbps per bulan?', ['Rp8.000.000 flat', 'Rp10.000.000', 'Rp7.500.000', 'Rp5.000.000'], 0, 'Dedicated Intracity 1 Gbps = Rp8.000.000 flat charge, VLAN terpisah sudah included.'],
  ['Setup fee Dedicated Intracity untuk lokasi In Coverage (0–300 m ke ODP) adalah…', ['Rp1.500.000', 'Rp300.000', 'Rp500.000', 'Gratis'], 0, 'Dedicated Intracity In Coverage Rp1.500.000 (ADSS 6 core); Out Coverage pre-negotiated.'],
  ['Additional VLAN pada Shared Intracity dikenakan…', ['Rp500.000 per VLAN ID', 'Gratis / included', 'Rp300.000', 'Rp5.000/Mbps'], 0, 'Shared: Additional VLAN Rp500.000 (1 VLAN ID). Pada Dedicated Intracity VLAN terpisah sudah included.'],
  ['Customer Intracity existing (aktif 14 bulan) ingin pindah ke skema harga baru. Bisa?', ['Bisa — existing dengan masa aktif ≥12 bulan boleh request perubahan paket lewat CS', 'Tidak bisa sama sekali, hanya untuk PO baru', 'Bisa tanpa syarat apa pun', 'Harus terminasi dulu'], 0, 'Skema baru untuk PO baru; existing ≥12 bulan bisa request perubahan paket melalui CS.'],
  ['SLA untuk Intracity (Partnership) adalah…', ['96%', '98%', '99,5%', 'Best Effort'], 0, 'Intracity: SLA 96% dengan restitusi di tagihan berikutnya; customer side di-handle Partnership.'],
  ['Mana yang BUKAN kriteria Priority Service Scoring?', ['Jumlah komplain bulan lalu', 'Package type', 'Payment Term', 'Lifespan'], 0, 'Kriteria: Package type, Recurring Fee, Payment Term, Lifespan.'],
  ['Customer dengan tipe Highest mengajukan jadwal perbaikan. Apa keuntungannya di antrean?', ['Melompati 4 antrean penjadwalan', 'Melompati 2 antrean penjadwalan', 'Bebas menentukan jadwal', 'Ikut antrean biasa'], 0, 'Highest lompat 4 antrean, High lompat 2, VIP bebas menentukan jadwal.'],
  ['Customer tipe VIP minta jadwal kunjungan di jam yang dia pilih sendiri. Bagaimana responsnya?', ['Bisa — VIP bebas menentukan jadwal kunjungan & unlimited free', 'Tidak bisa, harus ikut antrean', 'Bisa, tapi kena 100K/visit', 'Hanya bisa sekali sebulan'], 0, 'VIP memiliki kebebasan menentukan jadwal kunjungan secara fleksibel, unlimited free.'],
  ['Recurring Fee dalam Priority Service Scoring dihitung dari…', ['Harga dasar paket non pajak per bulan', 'Total tagihan termasuk PPN', 'Biaya instalasi', 'Jumlah tunggakan'], 0, 'Recurring Fee = harga dasar paket non pajak per bulan.'],
].map(([q, o, a, e]) => { const p = mix('internet-package' + q, o.length); return { q, o: p.map(i => o[i]), a: p.indexOf(a), e }; });
})();

/* ============================ ORGANISASI GX — isi materi & quiz disimpan di database (Knowledge Base → materi tambahan) supaya bisa diupdate SPV tanpa deploy ============================ */
window.KB_CATS.push(['org', 'Organisasi GX', 'Struktur divisi GlobalXtreme, PIC tiap divisi & org chart Customer Service Division']);

/* ============================ UPDATE 25 Nov 2026 — materi "curated" (isi rapi tampil utama, versi lengkap Notion bisa dibuka di bawahnya) ============================
   TMRW Labs (set quiz sendiri) · BOD/DIA/Intracity · Basic Technical Knowledge (+ animasi ISP side vs Customer side) · TV Transvision (2 halaman digabung) · Observation Q3 */
window.KB_CATS.push(['tmrw', 'TMRW Labs', 'Wi-Fi Marketing platform: product knowledge, customer journey, operational flow & FAQ dashboard']);
(() => {
const mix = (seed, n) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const j = h % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const QZ = (id, arr) => arr.map(([q, o, a, e]) => { const p = mix(id + q, o.length); return { q, o: p.map(i => o[i]), a: p.indexOf(a), e }; });
const put = m => { const L = window.KB_MATERI, i = L.findIndex(x => x.id === m.id); if (i >= 0) L[i] = { ...L[i], ...m }; else L.push(m); };
const FIG = 'https://tmrwlabsonboarding.figma.site/';

/* ---------------- TMRW LABS (3 materi, 1 set quiz) ---------------- */
put({ id: 'tmrw-labs', cat: 'tmrw', curated: true, title: 'TMRW Labs — Product Knowledge', src: N('1dc9b0fbceac80239dfafa416a80f065'),
  summary: 'Apa itu TMRW Labs, value proposition, 7 kapabilitas produk, integrasi, mobile app, case study & paket harga.',
  body: `> Sumber: Notion **TMRW Labs** + **TMRW Labs Full Onboarding & Operational Guide** (${FIG}).
## Apa itu TMRW Labs?
- Platform **Wi-Fi Marketing**: koneksi Wi-Fi publik/tamu diubah jadi **data pelanggan & peluang marketing**.
- 4 fungsi: **Collect** data tamu saat login Wi-Fi · **Automate** kampanye personal lintas channel · **Analyze** perilaku pelanggan real-time · **Improve** retensi & customer lifetime value.
- Target industri: **Hospitality, F&B, Retail, Fitness & Wellness, Entertainment, Co-working, Education, Service Businesses**.
- Alur nilai: Wi-Fi Connection → Customer Data → Customer Insights → Personalized Marketing → Repeat Visits → Customer Lifetime Value.
## Value proposition (6 alasan)
- **Data-Driven Marketing** · **Automated Campaigns** · **Customer Retention** (deteksi loyal & churn) · **ROI Tracking** · **Easy Integration** (marketing, POS, e-commerce) · **No Hardware Cost** — setup Basic bisa pakai infrastruktur Wi-Fi yang sudah ada.
## 7 kapabilitas produk
1. **Custom Wi-Fi Login Page** — portal branded drag-and-drop; bisa gambar/video/promo; login Email / Google / Facebook / One-Click; custom form field; redirect ke landing page pilihan.
2. **Automated Data Collection** — Name, Email, Phone, Gender, Location + custom questions; terhubung Mailchimp, Klaviyo, HubSpot, WhatsApp Business.
3. **Dashboard & Analytics** — total & daily/weekly visits, new vs repeat visitor, rata-rata durasi kunjungan, repeat rate, segmentasi, **churn prediction**; real-time, export, filter, custom report.
4. **Marketing Automation** — trigger → aksi: *First Visit* → Welcome Email · *Repeat Visit* → Loyalty Offer · *Birthday* → Greeting + Discount · *30 Days Inactive* → Win-Back Campaign. Channel: Google Ads, Meta, TikTok, Mailchimp, WhatsApp Business, SMS, Retargeting.
5. **POS & E-commerce Integration** — POS: Abacus, Quinos, Toast, Square (+ custom); E-commerce: Shopify, WooCommerce, Magento.
6. **Loyalty & Ads Manager** — custom audience, retargeting, ad spend & ROI tracking, A/B testing (Google Ads, Meta, TikTok); loyalty point (mis. Yotpo).
7. **Mobile Application** — monitoring real-time, **VIP Arrival Notification**, analytics on-the-go, akses support langsung.
## Case study — 4 Degree Projects, Bali
- **+35% repeat visit** dalam 6 bulan setelah deploy.
- Kampanye ulang tahun otomatis (email + kode diskon) ROI tertinggi.
- Tier loyal terdeteksi otomatis — staf tahu tamu VIP saat datang.
## Paket harga
- **Basic** — Rp1.200.000/bln (tahunan **Rp996.000/bln, hemat 17%**) · Wi-Fi Login + Basic Data Collection.
- **Pro (Most Popular)** — Rp3.000.000/bln (tahunan **Rp2.490.000/bln**) · Marketing Automation + Customer Segmentation + Integrations.
- **Enterprise** — Custom · Full Features + Dedicated Support + Dedicated TMRW Agent.
- **Gratis 30 hari** setelah deploy, tagihan bulanan mulai **bulan ke-2**; biaya hardware/instalasi bisa berlaku; harga belum termasuk pajak 11%.
> Cek ulang commercial terms terbaru sebelum menginformasikan harga ke customer.
## Pricing conversation — value dulu, baru harga
1. Pahami kebutuhan customer → 2. Jelaskan value → 3. Tawarkan demo / online meeting (Calendly) → 4. Rekomendasikan paket → 5. Jelaskan biaya tambahan → 6. Tawarkan harga tahunan → 7. Tawarkan trial 30 hari.`,
  quiz: QZ('tmrw-labs', [
    ['Pemilik kafe ingin mengumpulkan data tamu lewat Wi-Fi lalu mengirim promo otomatis. Produk apa yang paling tepat?', ['TMRW Labs', 'Lite+', 'Dedicated Internet Access', 'Transvision'], 0, 'TMRW Labs = Wi-Fi Marketing platform: data tamu dari login Wi-Fi + kampanye otomatis.'],
    ['Data apa saja yang bisa dikumpulkan otomatis lewat login Wi-Fi TMRW Labs?', ['Name, Email, Phone, Gender, Location + custom questions', 'Nomor KTP & alamat rumah', 'Password media sosial', 'Nomor kartu kredit'], 0, 'Data dasar: name, email, phone, gender, location, plus custom questions.'],
    ['Customer tidak pernah datang lagi selama 30 hari. Automation apa yang berjalan?', ['Win-Back Campaign', 'Welcome Email', 'Loyalty Offer', 'Birthday Greeting'], 0, 'Trigger 30 Days Inactive → Win-Back Campaign.'],
    ['Tamu datang untuk kedua kalinya. Automation apa yang dipicu?', ['Loyalty Offer', 'Welcome Email', 'Win-Back Campaign', 'Survey kepuasan'], 0, 'Repeat Visit → Loyalty Offer; First Visit → Welcome Email.'],
    ['Berapa harga TMRW Labs Pro bila customer ambil langganan tahunan?', ['Rp2.490.000/bulan', 'Rp3.000.000/bulan', 'Rp996.000/bulan', 'Custom'], 0, 'Pro: Rp3.000.000/bln bulanan atau Rp2.490.000/bln tahunan (hemat 17%).'],
    ['Paket Basic bulanan Rp1.200.000. Berapa per bulan kalau tahunan?', ['Rp996.000', 'Rp1.000.000', 'Rp1.080.000', 'Rp2.490.000'], 0, 'Basic tahunan Rp996.000/bln (−17%).'],
    ['Fitur apa yang hanya ada di paket Enterprise?', ['Dedicated TMRW Agent & dedicated support', 'Wi-Fi Login', 'Marketing Automation', 'Customer Segmentation'], 0, 'Enterprise: full features + dedicated support + dedicated TMRW Agent.'],
    ['Customer baru deploy TMRW Labs hari ini. Kapan tagihan bulanan pertama dimulai?', ['Bulan ke-2 (30 hari pertama gratis)', 'Hari ini juga', 'Setelah 3 bulan', 'Setelah kontrak tahunan selesai'], 0, 'Ada 30-day free period setelah deploy; billing bulanan mulai bulan ke-2.'],
    ['Menurut Pricing Conversation Framework, apa yang dilakukan SEBELUM menyebut harga?', ['Memahami kebutuhan dan menjelaskan value', 'Langsung kirim price list', 'Menawarkan diskon tahunan', 'Meminta pembayaran DP'], 0, 'Lead with value before price: pahami kebutuhan → jelaskan value → demo → baru rekomendasi paket.'],
    ['Restoran ingin tahu kapan tamu VIP datang. Fitur apa yang menjawab?', ['VIP Arrival Notification di Mobile App', 'Custom Wi-Fi Login Page', 'Form Builder', 'POS Integration'], 0, 'Mobile app mengirim notifikasi saat pelanggan VIP datang kembali.'],
    ['Case study 4 Degree Projects Bali mencatat kenaikan repeat visit berapa persen dalam 6 bulan?', ['35%', '17%', '50%', '62%'], 0, 'Repeat visit naik 35% dalam 6 bulan setelah deploy.'],
    ['Mana yang termasuk integrasi POS TMRW Labs?', ['Abacus, Quinos, Toast, Square', 'Shopify, WooCommerce, Magento', 'Mailchimp, Klaviyo, HubSpot', 'Google Ads, Meta, TikTok'], 0, 'POS: Abacus, Quinos, Toast, Square; e-commerce: Shopify, WooCommerce, Magento.'],
    ['Kenapa paket Basic disebut "No Hardware Cost"?', ['Setup Basic bisa memakai infrastruktur Wi-Fi yang sudah ada', 'Router dipinjamkan gratis selamanya', 'Biaya hardware ditanggung GlobalXtreme', 'Basic tidak membutuhkan internet'], 0, 'Basic setup bisa menggunakan infrastruktur Wi-Fi existing; biaya hardware/instalasi tetap bisa berlaku sesuai survey.'],
  ]) });

put({ id: 'tmrw-journey', cat: 'tmrw', curated: true, title: 'TMRW Labs — Customer Journey & Operational Flow', src: FIG, alsoSrc: [],
  summary: 'Peran TMRW Agent, kualifikasi GX vs non-GX, alur survey → proforma → payment → deployment, dedicated group, Gorgias & ticketing.',
  body: `> Prinsip: **One Customer. One TMRW Agent. One Continuous Journey.**
## Customer journey (9 tahap)
1. Identification → 2. Demo / Qualification → 3. Site Survey → 4. Quotation → 5. Payment → 6. Deployment → 7. Go-Live → 8. Onboarding → 9. Post-Sale
## TMRW Agent — single customer-facing PIC
- Handle customer masuk, kualifikasi kebutuhan, jelaskan produk & paket, **kirim video demo**.
- Identifikasi **GlobalXtreme existing vs non-GlobalXtreme**, kumpulkan data, **buat ticket**, koordinasi demo/survey, booking online meeting, follow-up & update progress.
- **TMRW Labs Support: +62 817-9114-392** · 08.00–20.00 WITA · weekdays.
## GlobalXtreme existing vs Non-GlobalXtreme
- **GX existing**: data ada di **GxOne** → verifikasi info → kirim demo video → **site survey bisa optional** bila data cukup (jalur lebih cepat).
- **Non-GX**: belum ada di GxOne → kumpulkan info venue & PIC → demo/survey → **site survey wajib**.
## Site survey & proses teknis
1. **TMRW Agent** membuat ticket survey & memantau statusnya.
2. **CTSO** convert **Ticket → Work Order**, assign teknisi.
3. **Teknisi** survey → laporan hasil + **hardware requirement**.
4. TMRW Agent follow-up customer (jadwal & hasil survey).
## Proforma, payment & deployment
- **Proforma Invoice**: hasil survey → TMRW Agent request lewat **Ticketing** → **Billing** terbitkan proforma → customer.
- **Payment**: customer kirim **bukti transfer** → TMRW Agent → Ticketing → **Finance verifikasi**.
- **Deployment**: TMRW Agent buat **Deployment Ticket** → CTSO → WO → teknisi deploy → hasil ke TMRW Agent → customer.
## Dedicated group
- Saat ini: **Dedicated TMRW Labs Group** existing masih aktif dan dikelola TMRW Agent (komunikasi, follow-up, payment, jadwal & hasil deployment).
- Model ke depan: **Dedicated Group hanya untuk Enterprise**; customer **Basic & Pro lewat Gorgias + Ticketing**.
## Future operating model
- Setelah CRM GlobalXtreme & TMRW Labs dipisah: TMRW Agent tetap **single customer PIC** dari akuisisi sampai post-deployment; tim internal (CTSO, Teknisi, Billing, Finance) eksekusi lewat Gorgias & Ticketing.
## Roles & responsibilities
- **TMRW Agent** (customer-facing): PIC utama, kualifikasi, ticket, follow-up survey, request proforma, follow-up payment, koordinasi deployment, Gorgias Live Chat, WhatsApp Support, kelola dedicated group.
- **CTSO**: convert Ticket → WO, assign teknisi, koordinasi teknis.
- **Technician**: site survey, laporan hardware requirement, deployment, laporan hasil teknis.
- **Billing**: terbitkan Proforma Invoice. **Finance**: verifikasi pembayaran.
## Gorgias, Ticketing & CRM
- **Gorgias** (omnichannel): Live Chat, WhatsApp Support, komunikasi customer.
- **Ticketing**: Site Survey, Work Order, Proforma Invoice Request, Payment Verification, Deployment.
- Prinsip: *Centralized Communication · Clear Ownership · Traceable Workflow.*`,
  quiz: QZ('tmrw-journey', [
    ['Siapa single customer-facing PIC untuk customer TMRW Labs dari akuisisi sampai post-deployment?', ['TMRW Agent', 'CTSO', 'Teknisi', 'Billing'], 0, 'One Customer. One TMRW Agent. One Continuous Journey.'],
    ['Calon customer TMRW Labs adalah pelanggan GlobalXtreme existing. Apa keuntungannya?', ['Data sudah ada di GxOne sehingga site survey bisa optional', 'Tidak perlu bayar 30 hari pertama ditambah diskon', 'Tidak perlu demo sama sekali', 'Langsung deploy tanpa ticket'], 0, 'GX existing: data di GxOne, survey bisa optional jika data cukup — jalur kualifikasi lebih cepat.'],
    ['Calon customer bukan pelanggan GlobalXtreme. Bagaimana site survey-nya?', ['Wajib dilakukan', 'Optional', 'Tidak perlu', 'Cukup video call'], 0, 'Non-GX: kumpulkan info venue & PIC, site survey wajib.'],
    ['Siapa yang mengubah ticket survey menjadi Work Order dan assign teknisi?', ['CTSO', 'TMRW Agent', 'Finance', 'Billing'], 0, 'CTSO: convert Ticket → WO, assign Technician.'],
    ['Setelah survey selesai, siapa yang menerbitkan Proforma Invoice?', ['Billing (atas request TMRW Agent lewat Ticketing)', 'Finance', 'Teknisi', 'CTSO'], 0, 'TMRW Agent request proforma lewat Ticketing → Billing menerbitkan.'],
    ['Customer sudah transfer. Siapa yang memverifikasi pembayaran?', ['Finance', 'Billing', 'CTSO', 'TMRW Labs Support'], 0, 'Bukti transfer dikirim TMRW Agent lewat Ticketing → Finance verifikasi.'],
    ['Apa yang dilaporkan teknisi setelah site survey?', ['Hasil survey dan hardware requirement', 'Invoice final', 'Kontrak berlangganan', 'Password dashboard'], 0, 'Technician: conduct survey, report survey results & hardware requirements.'],
    ['Pada model ke depan, siapa yang masih mendapat Dedicated Group?', ['Hanya customer Enterprise', 'Semua customer', 'Customer Basic', 'Customer Pro dan Enterprise'], 0, 'Dedicated Group direservasi untuk Enterprise; Basic & Pro lewat Gorgias + Ticketing.'],
    ['Channel omnichannel yang dipakai untuk live chat & WhatsApp support TMRW Labs adalah…', ['Gorgias', 'Qiscus', 'Qiscus', 'Tawk.to'], 0, 'Gorgias: Live Chat, WhatsApp Support, customer communication.'],
    ['Jam operasional TMRW Labs Support adalah…', ['08.00–20.00 WITA, weekdays', '24 jam setiap hari', '09.00–17.00 WITA, Senin–Sabtu', '08.00–17.00 WITA, weekend saja'], 0, 'TMRW Labs Support +62 817-9114-392, 08.00–20.00 WITA, weekdays.'],
    ['Urutan customer journey TMRW Labs yang benar adalah…', ['Identification → Demo → Site Survey → Quotation → Payment → Deployment → Go-Live', 'Payment → Survey → Demo → Deployment', 'Deployment → Survey → Payment → Demo', 'Demo → Deployment → Payment → Survey'], 0, '9 tahap: Identification, Demo/Qual., Site Survey, Quotation, Payment, Deployment, Go-Live, Onboarding, Post-Sale.'],
    ['Untuk deployment, siapa yang membuat Deployment Ticket?', ['TMRW Agent', 'Customer', 'Finance', 'Teknisi'], 0, 'TMRW Agent membuat Deployment Ticket lalu koordinasi CTSO → WO → teknisi.'],
  ]) });

put({ id: 'tmrw-faq', cat: 'tmrw', curated: true, title: 'TMRW Labs — FAQ Dashboard & Portal', src: FIG,
  summary: 'Jawaban pertanyaan customer soal dashboard, data Wi-Fi, portal & banner, form, redirect, integrasi, analytics dan pengaturan.',
  body: `## A. Umum & dashboard
- Dashboard untuk kelola portal, data, konten promo & analisa perilaku pelanggan — **semua di satu tempat**.
- Akses diberikan ke tim yang perlu: **Marcom, Operations (per lokasi), Director/Leadership**; level akses bisa disesuaikan.
- Tambah user: **User Management** → isi username, nama, email → undangan dikirim ke email → user login setelah menerima undangan.
## B. Data pelanggan & Wi-Fi
- Data default: **Name, Email, Country**; bisa tambah custom question (mis. ulang tahun, menu favorit).
- Field wajib bisa dihapus/dibuat optional. Custom question: **Add Field** → tipe text, checkbox, atau date.
- Data tersimpan di dashboard, bisa diekspor, dan dikirim ke email marketing / Google Ads / Meta Ads.
- **Staf jangan pakai Wi-Fi tamu** — staf akan terhitung repeat visitor dan membuat analytics tidak akurat.
## C. Portal & konten
- Bisa menampilkan hero image, konten promo, video branding, form data, custom question, banner terjadwal.
- **Save Change** = simpan draft (belum tampil) · **Publish** = langsung tayang di portal.
- Batas file: **gambar (PNG/SVG) maks 5 MB, video maks 50 MB**; format bebas, rasio **16:9** disarankan untuk banner.
- Banner bisa dijadwalkan **per tanggal** (mis. tgl 1–15) atau **per jam** (mis. menu lunch 11.00–13.00) lalu kembali ke default; bisa per lokasi atau semua lokasi.
## D. Form, event & review
- **Form Builder** untuk registrasi event atau review/feedback — dari template atau dari nol; input text, checkbox, date picker, custom.
- Hasil form: jumlah yang membuka, yang submit, dan jawaban per customer; bisa dibagikan via link atau diunduh.
- Tampil review di platform eksternal: **belum terkonfirmasi** — cek dulu ke TMRW Labs.
## E. Redirect setelah connect Wi-Fi
- Default ke portal TMRW Labs (form data); bisa diubah ke **URL apa pun** — website, promo page, atau langsung ke **Google Review**.
## F. Integrasi
- Belum terintegrasi default; **custom integration** tersedia (CRM / sistem customer).
- Email marketing: email terkumpul otomatis masuk ke tool seperti Mailchimp.
- **Google Ads**: custom audience untuk retargeting + analitik performa iklan (spend, attribution, CPA).
- **Meta Ads**: data (nama, email, no. HP) dicocokkan untuk tahu apakah customer pernah melihat iklan sebelum datang.
- 3 cara audience iklan: export manual, integrasi otomatis, segmentasi perilaku.
- **Direct attribution** = datang karena melihat iklan (terbukti lewat data matching) · **Indirect** = datang lewat channel lain (mis. word of mouth).
## G. Analytics & reporting
- Data: Wi-Fi analytics, data customer, booking (jika aktif), sales (jika POS terintegrasi), performa iklan, hasil form/review; bisa diekspor & difilter.
- **Repeat visitor** = connect/submit lebih dari sekali dan dikenali dari riwayat koneksi.
## H. Pengaturan fitur
- Data collection bisa dimatikan → portal tetap tampil, customer bisa langsung connect tanpa isi form.
- Booking request bisa dimatikan → customer melewati langkah booking.
- Jawaban custom question tampil di dashboard.
## I. Troubleshooting & support
- Kendala dashboard → **TMRW Labs Support +62 817-9114-392** (08.00–20.00 WITA, weekdays); TMRW Agent bisa bantu koordinasi.
- Setelah dapat akses: login dengan email undangan, eksplor fitur, hubungi TMRW Labs bila ada yang kurang jelas.`,
  quiz: QZ('tmrw-faq', [
    ['Customer bertanya: data apa yang dikumpulkan secara default di portal Wi-Fi?', ['Name, Email, Country', 'Name, KTP, Alamat', 'Email saja', 'Nomor HP dan password'], 0, 'Default: Name, Email, Country; custom question bisa ditambah.'],
    ['Customer sudah edit banner tapi belum muncul di portal. Kenapa?', ['Baru di-Save Change, belum di-Publish', 'File terlalu kecil', 'Banner hanya muncul besok', 'Harus restart router'], 0, 'Save Change = draft; Publish = tayang di portal.'],
    ['Berapa batas ukuran video untuk portal TMRW Labs?', ['50 MB', '5 MB', '100 MB', '10 MB'], 0, 'Gambar PNG/SVG maks 5 MB, video maks 50 MB.'],
    ['Kenapa staf tidak boleh memakai Wi-Fi tamu?', ['Staf terhitung repeat visitor sehingga analytics jadi tidak akurat', 'Wi-Fi tamu lebih lambat', 'Staf tidak punya email', 'Melanggar kontrak internet'], 0, 'Aktivitas staf membuat repeat visitor terlihat tinggi padahal bukan pelanggan.'],
    ['Restoran ingin banner menu lunch hanya tampil jam 11.00–13.00. Bisa?', ['Bisa — banner dijadwalkan berdasarkan waktu lalu kembali ke default', 'Tidak bisa, banner hanya per tanggal', 'Bisa, tapi harus ganti manual setiap hari', 'Hanya untuk paket Enterprise'], 0, 'Banner bisa time-based atau date-based, lalu kembali otomatis ke default.'],
    ['Setelah connect Wi-Fi, bisakah tamu langsung diarahkan ke halaman Google Review?', ['Bisa, redirect bisa ke URL apa pun termasuk Google Review', 'Tidak bisa', 'Hanya ke website TMRW Labs', 'Hanya untuk paket Pro'], 0, 'Landing page redirect bisa diubah ke URL apa pun, termasuk Google Review.'],
    ['Bagaimana cara menambah user baru ke dashboard?', ['User Management → isi username, nama, email → user menerima undangan email', 'Kirim password lewat WhatsApp', 'Minta CTSO membuat akun', 'Daftar ulang paket'], 0, 'TMRW Labs mengirim invite ke email; user login setelah menerima.'],
    ['Apa yang dimaksud direct attribution?', ['Customer datang karena melihat iklan, dibuktikan lewat data matching', 'Customer datang karena rekomendasi teman', 'Customer datang tanpa connect Wi-Fi', 'Customer membayar langsung'], 0, 'Direct = karena iklan (data matching Meta); indirect = channel lain.'],
    ['Customer ingin tamu bisa connect tanpa mengisi form. Apa solusinya?', ['Matikan data collection — portal tetap tampil, tamu langsung connect', 'Hapus portal', 'Matikan Wi-Fi', 'Tidak bisa diubah'], 0, 'Data collection bisa dimatikan; portal tetap tampil tanpa form.'],
    ['Customer bertanya apakah review bisa tampil di platform eksternal. Jawaban yang tepat?', ['Belum terkonfirmasi — perlu dicek ke TMRW Labs', 'Bisa otomatis ke semua platform', 'Tidak mungkin sama sekali', 'Hanya bisa di Instagram'], 0, 'Berdasarkan onboarding, review dikumpulkan di platform; tampilan eksternal belum dikonfirmasi.'],
    ['Seorang tamu dihitung repeat visitor ketika…', ['Connect/submit lebih dari sekali dan dikenali dari riwayat koneksi', 'Mengisi form sekali', 'Membuka website', 'Membeli lebih dari Rp100.000'], 0, 'Repeat visitor dikenali dari riwayat koneksi.'],
  ]) });

/* ---------------- TV TRANSVISION — 2 halaman Notion digabung jadi 1 materi ---------------- */
put({ id: 'tv-transvision', cat: 'teknis', curated: true, title: 'TV Transvision — Add-On & Troubleshooting', src: N('2d69b0fbceac801e8367ff2d0ad96c80'), alsoSrc: [N('1e59b0fbceac8051b8a3fa63d22cbb0e')],
  summary: 'Layanan add-on TV (discontinued untuk langganan baru): syarat, harga & deposit, plus SOP kendala — cek administrasi dulu, teknis ke CTSO.',
  body: `> Transvision **tidak dijual lagi untuk langganan baru** — materi ini untuk pelanggan existing.
## 1. Tentang layanan
- Layanan **TV tambahan (add-on)** untuk pelanggan internet GlobalXtreme, sistem kabel atau wireless.
- Syarat: wajib berlangganan internet GX & status **aktif** (tidak suspend / tunggakan).
- Pembayaran **anniversary (prabayar)** 3/6/12 bulan mengikuti periode internet — internet 6 bulan di muka → TV juga 6 bulan.
- **Minimal kontrak 6 bulan**; berhenti sebelum kontrak selesai → deposit & sisa paket **tidak dikembalikan**.
## 2. Harga & deposit
- **Deposit Box TV Rp500.000** — kembali saat berhenti bila sudah min. 6 bulan & perangkat baik.
- **Basic** Rp80.000 (Rp88.800 incl. PPN) · **Standard** Rp130.000 (Rp144.300) · **Advanced** Rp220.000 (Rp244.200) per bulan.
- Total awal = (harga paket + PPN) × jumlah bulan + deposit. Contoh Standard 6 bulan: (144.300 × 6) + 500.000 = **Rp1.365.800**.
- Permintaan dulu lewat **formulir PandaDoc** + salinan **ID Card**.
## 3. SOP kendala — pengecekan awal (wajib)
- Pastikan administrasi aman: customer sudah **bayar / top up** (koordinasi **Team Leader Unni/Tiyo** bila perlu).
- Administrasi aman tapi masih bermasalah → kemungkinan **bug sistem Transvision** atau **STB** (mis. status RP masih terlihat).
## 4. Sudah bayar tapi TV belum bisa
1. CC/CSO konfirmasi status top up ke Team Leader.
2. TL kirim **SS bukti top up**.
3. Minta customer mencoba lagi.
4. Masih gagal → **Open Ticket ke CTSO** + lampirkan SS bukti top up; troubleshooting lanjutan oleh CTSO.
## 5. Kendala teknis
- Login–logout, penyesuaian **tanggal & jam STB**, bug sistem → **SEMUA langsung ke CTSO**, tidak ditangani di level CC/CSO.
## 6. Case berulang → migrasi Postpaid
- Boleh disarankan bila pembayaran lancar tapi Transvision sering terputus.
- **Wajib penjadwalan teknisi H-1** sebelum masa langganan berakhir.
- Edukasi wajib: terminasi diajukan **minimal 1 bulan sebelumnya** — kalau tidak, tetap ditagih; pastikan customer paham & setuju.`,
  quiz: QZ('tv-transvision', [
    ['Customer baru minta pasang TV Transvision. Respons yang tepat?', ['Layanan sudah tidak tersedia untuk langganan baru', 'Kirim form PandaDoc', 'Minta deposit Rp500.000', 'Buat WO instalasi'], 0, 'Transvision discontinued untuk new subscriptions.'],
    ['Berapa minimal kontrak TV Transvision?', ['6 bulan', '3 bulan', '12 bulan', '1 bulan'], 0, 'Minimal kontrak 6 bulan.'],
    ['Berapa deposit Box TV?', ['Rp500.000', 'Rp300.000', 'Rp1.000.000', 'Tidak ada'], 0, 'Deposit Rp500.000, kembali bila sudah min. 6 bulan & perangkat baik.'],
    ['Paket Standard 6 bulan — berapa total pembayaran awal termasuk deposit?', ['Rp1.365.800', 'Rp1.280.000', 'Rp865.800', 'Rp1.500.000'], 0, '(Rp144.300 × 6) + Rp500.000 = Rp1.365.800.'],
    ['Harga paket TV Advanced per bulan sebelum PPN?', ['Rp220.000', 'Rp244.200', 'Rp130.000', 'Rp80.000'], 0, 'Basic 80.000 · Standard 130.000 · Advanced 220.000 (sebelum PPN).'],
    ['Customer bilang sudah top up tapi TV masih tidak bisa. Langkah pertama CC/CSO?', ['Konfirmasi status top up ke Team Leader (Unni/Tiyo)', 'Langsung ganti STB', 'Refund', 'Tutup ticket'], 0, 'Konfirmasi top up ke TL, TL kirim SS bukti top up.'],
    ['Sudah ada bukti top up dan customer sudah coba lagi tapi masih gagal. Lalu?', ['Open Ticket ke CTSO + lampirkan SS bukti top up', 'Minta customer bayar lagi', 'Jadwalkan Wiredown', 'Tunggu 3 hari'], 0, 'Masih gagal → OT ke CTSO dengan SS bukti top up.'],
    ['Customer minta dipandu setting jam & tanggal STB. Siapa yang menangani?', ['CTSO', 'CC/CSO', 'Billing', 'Sales'], 0, 'Semua kendala teknis Transvision langsung ke CTSO.'],
    ['Pembayaran lancar tapi Transvision sering terputus. Apa yang boleh disarankan?', ['Migrasi ke sistem Postpaid', 'Berhenti berlangganan', 'Ganti paket internet', 'Tambah deposit'], 0, 'Case berulang boleh disarankan migrasi Postpaid.'],
    ['Kapan teknisi dijadwalkan untuk migrasi Postpaid?', ['H-1 sebelum masa langganan berakhir', 'Setelah masa langganan habis', 'H+7', 'Tidak perlu teknisi'], 0, 'Migrasi Postpaid wajib disertai penjadwalan teknisi H-1.'],
    ['Setelah Postpaid, terminasi harus diajukan…', ['Minimal 1 bulan sebelumnya', 'Kapan saja', '1 minggu sebelumnya', 'Tidak bisa terminasi'], 0, 'Tanpa pemberitahuan 1 bulan sebelumnya tetap ditagih.'],
    ['Customer berhenti di bulan ke-4 dari kontrak 6 bulan. Deposit & sisa paket?', ['Tidak dikembalikan', 'Dikembalikan penuh', 'Deposit saja yang kembali', 'Dialihkan ke tagihan internet'], 0, 'Berhenti sebelum kontrak selesai: deposit & sisa paket tidak dikembalikan.'],
  ]) });

/* ---------------- BOD, DIA & INTRACITY (update Notion 23 Nov 2026) ---------------- */
put({ id: 'bod-dia-intracity', curated: true, quiz: QZ('bod-dia-intracity', [
    ['Customer Signature 200 Mbps minta naik ke 400 Mbps hanya untuk event 3 hari. Layanan apa yang ditawarkan?', ['Bandwidth on Demand (BOD)', 'Upgrade paket permanen', 'Dedicated Internet Access', 'Lite+'], 0, 'BOD = penambahan bandwidth sementara untuk event, promo, meeting online.'],
    ['Rumus harga BOD per hari adalah…', ['(Harga paket ÷ jumlah hari dalam bulan) + 50%', 'Harga paket ÷ 30', 'Harga paket × 2', 'Rp75.000 per Mbps'], 0, 'BOD = (harga paket / jumlah hari 1 bulan) + 50%.'],
    ['Signature 400 Mbps Rp4.440.000 (incl. pajak), bulan 31 hari, BOD 3 hari. Totalnya?', ['Rp644.514', 'Rp429.676', 'Rp214.838', 'Rp1.332.000'], 0, '4.440.000 ÷ 31 = 143.225 → +50% = 214.838/hari → ×3 = Rp644.514.'],
    ['Email permohonan BOD ditujukan ke…', ['Billing Helpdesk & NA', 'Sales & Marketing', 'CTSO saja', 'Head CS'], 0, 'Subject "GX BALI – Permohonan BOD Akun ID [xxxxx]" ke Billing Helpdesk & NA.'],
    ['Setelah NA selesai memproses BOD, bagaimana CS memastikan limiter sudah sesuai?', ['Cek menu Check ONU di GX-One', 'Tanya customer speedtest saja', 'Tunggu invoice', 'Cek di Qiscus'], 0, 'Cek ulang limiter lewat menu Check ONU (GX-One).'],
    ['Pelanggan DIA mendapat BOD gratis berapa kali per bulan?', ['2 kali', '1 kali', '3 kali', 'Tidak ada'], 0, 'DIA free 2x/bulan; durasi maks. 3 hari per permintaan.'],
    ['Customer 300 Mbps minta BOD. Kapasitas total maksimal setelah BOD adalah…', ['1 Gbps total (termasuk 300 Mbps existing)', '1,3 Gbps', '300 Mbps + 1 Gbps', 'Tidak terbatas'], 0, 'Total kapasitas setelah BOD maks. 1 Gbps termasuk paket existing.'],
    ['Customer minta sewa router untuk event. Bagaimana responsnya?', ['GlobalXtreme tidak menyewakan router — arahkan ke pihak ketiga (mis. my.monis.rent)', 'Pinjamkan router kantor', 'Tambahkan biaya di invoice BOD', 'Buat WO pemasangan router'], 0, 'GX tidak menyediakan sewa router; arahkan ke pihak ketiga.'],
    ['BOD Intracity gratis untuk total maksimal berapa hari per bulan?', ['3 hari (akumulasi dalam sebulan)', '3 hari per pengajuan', '7 hari', 'Tidak terbatas untuk semua'], 0, 'Batas 3 hari dihitung akumulasi per bulan, bukan per pengajuan.'],
    ['Permintaan BOD Intracity akan membuat total bulan ini jadi 5 hari. Apa yang dilakukan tim?', ['Jangan approve langsung — eskalasi ke PIC Intracity (Putri)', 'Langsung approve', 'Tolak permintaan', 'Charge otomatis tanpa konfirmasi'], 0, 'Lebih dari 3 hari → konfirmasi PIC Intracity, yang lalu minta approval Head Sales.'],
    ['Pelanggan Intracity mana yang BOD gratisnya tidak terbatas hari?', ['CNI', 'Semua Intracity', 'Pelanggan DIA', 'Tidak ada'], 0, 'Pengecualian: BOD Intracity khusus CNI free tidak terbatas hari.'],
    ['Untuk BOD Intracity, besaran bandwidth-nya…', ['Bisa disesuaikan sampai batas kapasitas ONU pelanggan', 'Harus sama dengan paket aktif', 'Maksimal 100 Mbps', 'Hanya kelipatan 300 Mbps'], 0, 'Bandwidth BOD Intracity tidak harus mengikuti paket aktif — hingga kapasitas ONU.'],
    ['Harga DIA per Mbps (belum pajak) adalah…', ['Rp75.000', 'Rp5.000', 'Rp25.000', 'Rp100.000'], 0, 'DIA Rp75.000/Mbps; Intracity Rp5.000/Mbps.'],
    ['Customer retail pindah ke DIA. Apa yang diperlukan selain aktivasi NA?', ['Kunjungan teknisi untuk konfigurasi IP di sisi pelanggan', 'Ganti nomor akun', 'Tidak ada', 'Deposit router'], 0, 'Perubahan retail ↔ DIA perlu kunjungan teknisi untuk konfigurasi IP.'],
    ['Siapa yang menyiapkan proposal penawaran DIA bila diperlukan?', ['SPV Customer Service', 'Billing Helpdesk', 'NA', 'Teknisi'], 0, 'SPV CS menyiapkan & mengirim proposal penawaran resmi; kontrak oleh tim Administrasi.'],
  ]),
  body: `## 1. Bandwidth on Demand (BOD)
- **Penambahan bandwidth sementara** untuk event, promo, meeting online, dll. Hanya untuk **pelanggan existing**; setelah periode selesai bandwidth **kembali otomatis** ke paket semula.
- Rumus: **(Harga paket ÷ jumlah hari dalam 1 bulan) + 50%** per hari.
- Contoh Signature 400 Mbps Rp4.440.000 (incl. pajak), 3 hari: 4.440.000 ÷ 31 = 143.225 → +50% = 214.838/hari → × 3 = **Rp644.514**.
## Alur BOD
1. **Email** ke **Billing Helpdesk & NA** — subject *GX BALI – Permohonan BOD Akun ID [xxxxx]*: akun, paket, periode, total biaya (incl. PPN).
2. **Invoice**: copy subject email → ticket GXOne ke Billing Helpdesk; report invoice muncul di ticket.
3. **NA**: ticket baru **Send to NA** — remarks *"Mohon bantu proses permintaan BOD"* + subject email → otomatis masuk grup Telegram **CTSO–NA**.
4. Cek ulang limiter lewat **Check ONU (GX-One)**.
5. Info customer + lampirkan invoice; pastikan lunas sesuai jatuh tempo. Periode selesai → email penghentian BOD + ticket NA kembalikan ke paket normal.
## Ketentuan
- **DIA: free 2x/bulan** · **Intracity: free 1x/bulan** · maks. **3 hari per permintaan** · total kapasitas setelah BOD **maks. 1 Gbps** (termasuk paket existing — 300 Mbps → maks. 1 Gbps total, bukan +1 Gbps).
- GlobalXtreme **tidak menyewakan router** → arahkan ke pihak ketiga, mis. https://my.monis.rent/
## 2. BOD Intracity
- Gratis dengan total **maks. 3 hari per bulan (akumulasi)** — **khusus CNI free tidak terbatas hari**.
- Lebih dari 3 hari → berpotensi **charge**; bandwidth BOD bisa disesuaikan **sampai kapasitas ONU** pelanggan.
- Harga Intracity **Rp5.000/Mbps** (belum pajak) — contoh 400 Mbps × Rp5.000 = Rp2.000.000 → **Rp2.220.000 incl. PPN 11%**.
## Approval & alur pengajuan BOD Intracity
1. Customer mengajukan → 2. cek histori BOD bulan berjalan → 3. total ≤ 3 hari: proses tanpa biaya.
4. Akan > 3 hari: **jangan approve langsung** — eskalasi ke **PIC Intracity (Putri)** → 5. PIC koordinasi **Head Sales** terkait (approval & biaya) → 6. lanjut setelah disetujui.
- Pengecualian/kebijakan khusus hanya dengan persetujuan Head Sales yang menangani customer.
## 3. Dedicated Internet Access (DIA)
- Akses **dedicated 1:1** tanpa sharing, top priority service — untuk perusahaan, instansi pemerintah, hotel.
- Harga **Rp75.000/Mbps** (belum pajak) — 100 Mbps = **Rp7.500.000/bulan**.
- Alur: analisis kebutuhan → **penawaran oleh SPV CS** (bila perlu) → persetujuan & **kontrak oleh Administrasi** → **aktivasi NA** (retail ↔ DIA perlu **kunjungan teknisi** untuk konfigurasi IP) → **invoice Billing Helpdesk** & monitoring SLA.` });

/* ---------------- BASIC TECHNICAL KNOWLEDGE + animasi ISP side vs Customer side ---------------- */
put({ id: 'basic-technical', curated: true, title: 'Basic Technical Knowledge — ISP Side vs Customer Side', summary: 'Perjalanan internet dari NAP sampai HP pelanggan, batas tanggung jawab ISP vs customer, dan istilah perangkat FO yang wajib dipahami CS.',
  body: `## Peta koneksi — klik perangkat & coba simulasi gangguan
@anim isp-customer
## ISP side vs Customer side
- **ISP side** = semua jalur dari internet sampai **ONU**: NAP → OLT (NOC) → Joint Closure/Dome → ODC + Splitter → FDB → drop cable → OTB → ONU. Tanggung jawab GlobalXtreme; perbaikan Wiredown / Upgrading **tanpa biaya**.
- **Customer side** = mulai dari **port LAN ONU** ke dalam: kabel UTP, router, access point/mesh, dan perangkat pengguna. Kunjungan customer side paket Best Effort **Rp100.000/visit** (Signature free visit 1x/bulan, DIA unlimited).
- Cara cepat membedakan: **ONU LOS merah / mati padahal listrik normal → ISP side**. **ONU online tapi port Down, router hang, WiFi lemah di satu ruangan → customer side**.
## Jaringan inti
- **NAP (Network Access Point)** — "terminal pusat" tempat jaringan internet besar bertemu & bertukar data (ISP A ke server di ISP B lewat NAP).
- **ISP** — perusahaan penyedia internet (GlobalXtreme, Indihome, Biznet, First Media): menghubungkan ke internet global + layanan IP publik, hosting, domain.
- **Fiber Optic** — kabel kaca/plastik halus yang menghantar data dengan **cahaya**: cepat, jarak jauh tanpa kehilangan sinyal, tahan gangguan listrik.
## Distribusi fiber (ISP side)
- **Joint Closure (JC)** — pelindung sambungan antar kabel FO di jalur utama dari air, debu, tekanan; menjaga agar tidak loss.
- **Dome** — joint closure berbentuk kubah untuk sambungan **outdoor** (tahan air, panas, lembap).
- **ODC (Optical Distribution Cabinet)** — lemari pembagi kabel dari **feeder** ke beberapa jalur distribusi; memudahkan pemeliharaan & pengujian.
- **Splitter** — membagi satu sinyal optik ke banyak output tanpa mengubah kualitas (sistem **PON**).
- **FDB (Fiber Distribution Box) / Terminal Port** — kotak pembagi dari kabel utama ke kabel rumah pelanggan.
- **Pigtail** — potongan FO pendek berkonektor untuk menyambung ke OTB/ONU.
- **OTB (Optical Termination Box)** — terminasi FO luar ke dalam rumah; melindungi pigtail & patch cord; ada **gulungan untuk menjaga power FO**.
- **ONU (Optical Network Unit)** — box di rumah pelanggan yang **mengubah cahaya jadi data** dan terhubung ke main router.
## Customer side
- **UTP** — kabel tembaga dipilin **tanpa pelindung** (komputer, router, switch). **STP** — dengan **shield** untuk area banyak gangguan listrik (pabrik).
- **Router** — membagi koneksi ke banyak perangkat & memberi IP (LAN → internet). **Access Point** — memancarkan WiFi untuk area luas.
- **Switch** mengirim data hanya ke perangkat tujuan (efisien) · **Hub** mengirim ke semua port (kurang efisien).
## Alat teknisi
- **Joinkit** — perlengkapan sambung (pelindung sambungan, pigtail, sleeve).
- **Fusion Splicer** — menyambung serat secara permanen dengan panas listrik; loss sangat kecil.
- **Cleaver** — memotong serat agar rata sebelum splicing.
- **OTDR** — mengukur kualitas, panjang & **lokasi titik putus/redaman** fiber.`,
  quiz: QZ('basic-technical', [
    ['Lampu LOS ONU merah padahal listrik di rumah customer normal. Masalah ini ada di sisi mana?', ['ISP side', 'Customer side', 'Perangkat HP customer', 'Router customer'], 0, 'LOS merah = cahaya tidak sampai ke ONU → jalur FO (ISP side) → Wiredown/FO maintenance.'],
    ['ONU online (hijau) tapi status port Down. Di sisi mana masalahnya?', ['Customer side — UTP ONU ke router', 'ISP side — kabel FO putus', 'OLT', 'NAP'], 0, 'Port Down = kabel UTP ONU–router lepas/rusak → customer side.'],
    ['Batas akhir tanggung jawab GlobalXtreme (ISP side) ada di…', ['ONU (port LAN ONU)', 'Router customer', 'FDB di tiang', 'Laptop customer'], 0, 'ISP side sampai ONU; dari port LAN ONU ke dalam = customer side.'],
    ['Customer paket Lite minta teknisi karena router-nya sering hang. Biayanya?', ['Rp100.000/visit (customer side)', 'Gratis (ISP side)', 'Unlimited free', 'Rp300.000'], 0, 'Router = customer side; Lite/Lite+ Best Effort kena Rp100.000/visit.'],
    ['Kabel drop dari FDB ke rumah putus. Biaya perbaikannya?', ['Tanpa biaya — ISP side (Wiredown)', 'Rp100.000/visit', 'Customer beli kabel sendiri', 'Tergantung paket'], 0, 'Drop cable sampai ONU termasuk ISP side; visit Wiredown/Upgrading tanpa biaya.'],
    ['Perangkat di rumah pelanggan yang mengubah sinyal cahaya menjadi data adalah…', ['ONU', 'Router', 'ODC', 'Switch'], 0, 'ONU mengubah sinyal cahaya fiber menjadi sinyal data, lalu ke router.'],
    ['Alat untuk mendeteksi lokasi titik putus pada kabel fiber adalah…', ['OTDR', 'Cleaver', 'Splitter', 'Pigtail'], 0, 'OTDR mengukur panjang, kualitas & lokasi gangguan fiber.'],
    ['Lemari distribusi yang membagi kabel feeder ke beberapa jalur distribusi adalah…', ['ODC', 'OTB', 'FDB', 'Dome'], 0, 'ODC = Optical Distribution Cabinet.'],
    ['Kotak di tiang yang membagi kabel utama ke kabel tiap rumah (terminal port) adalah…', ['FDB', 'OTB', 'Joint Closure', 'NAP'], 0, 'FDB (Fiber Distribution Box) disebut juga Terminal Port.'],
    ['Alat yang membagi satu sinyal optik ke banyak pelanggan pada sistem PON adalah…', ['Splitter', 'Splicer', 'Switch', 'Access Point'], 0, 'Splitter membagi sinyal optik tanpa mengubah kualitas.'],
    ['Apa fungsi gulungan kabel di dalam OTB?', ['Menjaga power fiber optic sesuai ketentuan', 'Hiasan agar rapi saja', 'Menyimpan kabel cadangan untuk tetangga', 'Mempercepat WiFi'], 0, 'OTB punya gulungan untuk mendapatkan power FO sesuai ketentuan.'],
    ['Perbedaan switch dan hub adalah…', ['Switch mengirim data hanya ke perangkat tujuan; hub ke semua port', 'Hub lebih cepat dari switch', 'Switch tanpa kabel', 'Sama saja'], 0, 'Switch lebih efisien karena hanya ke port tujuan.'],
    ['Kabel LAN dengan pelindung (shield) untuk area pabrik yang banyak gangguan listrik adalah…', ['STP', 'UTP', 'Fiber optic', 'Pigtail'], 0, 'STP = Shielded Twisted Pair; UTP tanpa pelindung.'],
    ['Wadah sambungan FO berbentuk kubah untuk area outdoor disebut…', ['Dome', 'ODC', 'OTB', 'FDB'], 0, 'Dome = closure kubah, melindungi sambungan dari air, panas, kelembapan.'],
    ['Alat untuk menyambung dua serat optik secara permanen dengan panas listrik adalah…', ['Fusion Splicer', 'Cleaver', 'OTDR', 'Joinkit'], 0, 'Fusion splicer melelehkan ujung serat (fusi) — loss sangat kecil.'],
    ['WiFi customer lemah hanya di kamar lantai 2, perangkat di lantai 1 normal. Ini kemungkinan…', ['Customer side — jangkauan router/AP, edukasi atau perangkat tambahan', 'ISP side — kabel FO putus', 'Gangguan OLT', 'Mass-Problem'], 0, 'Jaringan sampai ONU normal; jangkauan WiFi adalah customer side.'],
  ]) });

/* ---------------- OBSERVATION — poin observasi terbaru (Helpdesk Performance Report Q3 2026) ---------------- */
put({ id: 'observation-hd-am', curated: true, title: 'Observation Helpdesk & Account Manager (Poin Q3 2026)', summary: '10 poin observasi Helpdesk & 10 poin Account Manager sesuai Helpdesk Performance Report Q3 2026, cara penilaian & link.',
  body: `> Poin di bawah sama dengan **Helpdesk Performance Report Q3 2026 → Observation**. Dinilai **2 kasus per bulan**, 10 kriteria, maks **100 poin** per kasus; bobot Observation **30%** di Best Employee.
## 10 poin observasi — Helpdesk
1. Menganalisis complaint dan menentukan tindak lanjut berdasarkan **riwayat case/tiket** dengan tepat.
2. Memastikan setiap tindakan pada case, **termasuk broadcast**, berjalan sesuai prosedur dan menindaklanjuti kendala/proses yang belum berhasil hingga tuntas.
3. Memastikan **UID/CID terisi di Customer Properties Qiscus** setiap melakukan broadcast.
4. Memastikan informasi yang diberikan **akurat, valid, dan sesuai SOP**.
5. Update case di **GX Connect** jelas, tanpa typo, istilah mudah dipahami semua pihak, dan mengikuti **interval update 3 jam**.
6. Membuat tiket dengan informasi & detail kebutuhan customer yang **lengkap dan akurat** sesuai prosedur.
7. Memastikan seluruh **detail, klasifikasi, dan closing update** case terisi lengkap tanpa terlewat.
8. **Monitoring H+1** untuk case **No Resp BC 2** dan **No Resp After Connected**; hasil investigasi & status case selalu diperbarui.
9. Case **lingering atau hard complaint segera dieskalasi** ke tim terkait.
10. Setiap percakapan ditangani optimal **< 5 menit**; bila delay karena overload wajib **acknowledgment** & info keterlambatan, serta **kirim CSAT** di setiap case yang ditangani end-to-end solved.
## 10 poin observasi — Account Manager
1. Menganalisis kebutuhan & kendala customer secara tepat serta memberi solusi yang sesuai.
2. **Memverifikasi identitas customer** sebelum memberi informasi pribadi/sensitif terkait akun & layanan.
3. Berkomunikasi **personal, natural, dan empatik** tanpa terkesan memakai template.
4. Menangani setiap case **sesuai SOP** dan prosedur yang berlaku.
5. Memenuhi **SLA response/update < 5 menit**; delay karena overload → wajib acknowledgment & info keterlambatan.
6. Menyebut **nama customer secara natural minimal 3 kali** dalam percakapan.
7. Membuat tiket dengan informasi & detail kebutuhan customer yang lengkap dan akurat.
8. **Proaktif** mengantisipasi kebutuhan customer dan memberi solusi/informasi yang relevan.
9. Mengawal kebutuhan customer **end-to-end**, termasuk koordinasi & follow-up dengan tim terkait hingga tuntas.
10. Percakapan ditangani optimal (< 5 menit atau pemberitahuan proaktif saat overload) dan **kirim CSAT** di setiap case end-to-end.
## Link
- **Penilaian Observation (Observation Audit Helpdesk Responses)**: https://docs.google.com/spreadsheets/d/1QdHBsPjKp_2Ma_9ZmKvl_CIRajAccSKI923Ep9R3FAU/edit?gid=1289126939#gid=1289126939
- **Kualifikasi Observasi Helpdesk**: https://digest-role-07712888.figma.site/
- Skor & poin per orang: **Helpdesk Performance Report** (klik Observation).`,
  quiz: QZ('observation-hd-am', [
    ['Observation menyumbang berapa persen skor Best Employee?', ['30%', '20%', '50%', '10%'], 0, 'Bobot Observation 30% (Productivity 50%, Attendance 20%).'],
    ['Berapa kasus per bulan yang diobservasi untuk tiap agent?', ['2 kasus', '1 kasus', '5 kasus', '10 kasus'], 0, 'Observation dinilai dari 2 kasus per bulan, 10 kriteria, maks 100 poin.'],
    ['Helpdesk melakukan broadcast di Qiscus. Data apa yang wajib dipastikan terisi?', ['UID/CID di Customer Properties Qiscus', 'Nomor KTP customer', 'Email pribadi agent', 'Nama teknisi'], 0, 'Poin HD #3: UID/CID wajib terisi di Customer Properties setiap broadcast.'],
    ['Berapa interval update case di GX Connect menurut poin observasi Helpdesk?', ['Setiap 3 jam', 'Setiap 15 menit', 'Sekali sehari', 'Setiap 6 jam'], 0, 'Poin HD #5: update jelas, tanpa typo, interval 3 jam.'],
    ['Case No Resp BC 2 dan No Resp After Connected harus dimonitor kapan?', ['H+1', 'H+3', 'Hari yang sama saja', 'Tidak perlu dimonitor'], 0, 'Poin HD #8: monitoring H+1 dan status/investigasi selalu diperbarui.'],
    ['Ada hard complaint yang mulai lingering. Sesuai poin observasi, apa yang dilakukan?', ['Segera eskalasi ke tim terkait', 'Tunggu customer menghubungi lagi', 'Tutup case', 'Kirim template saja'], 0, 'Poin HD #9: lingering/hard complaint segera dieskalasi.'],
    ['Chat masuk saat antrean sedang overload sehingga balasan akan > 5 menit. Apa yang wajib dilakukan?', ['Kirim acknowledgment dan info keterlambatan ke customer', 'Diamkan sampai sempat', 'Tutup chat', 'Alihkan ke email'], 0, 'SLA < 5 menit; saat overload wajib acknowledgment & info delay.'],
    ['Kapan CSAT wajib dikirim?', ['Setiap case yang ditangani end-to-end (solved)', 'Hanya untuk customer VIP', 'Sebulan sekali', 'Hanya jika customer minta'], 0, 'Poin #10 HD & AM: kirim CSAT di setiap case end-to-end.'],
    ['Account Manager sebaiknya menyebut nama customer minimal berapa kali secara natural?', ['3 kali', '1 kali', '5 kali', 'Tidak perlu'], 0, 'Poin AM #6: minimal 3 kali secara natural.'],
    ['Customer VIP menanyakan detail tagihan & data akun. Apa yang dilakukan AM sebelum memberi info?', ['Verifikasi identitas customer', 'Langsung kirim detail', 'Minta customer datang ke kantor', 'Teruskan ke Billing tanpa membalas'], 0, 'Poin AM #2: verifikasi identitas sebelum memberi informasi pribadi/sensitif.'],
    ['Menurut poin AM #3, gaya komunikasi yang diharapkan adalah…', ['Personal, natural, dan empatik tanpa terkesan template', 'Formal kaku dengan template', 'Singkat tanpa sapaan', 'Selalu memakai bahasa Inggris'], 0, 'AM: personal, natural, empatik — tidak terkesan template.'],
    ['Mengawal kebutuhan customer end-to-end termasuk…', ['Koordinasi dan follow-up dengan tim terkait hingga tuntas', 'Hanya membuat tiket', 'Hanya membalas chat pertama', 'Menunggu customer menanyakan progress'], 0, 'Poin AM #9: end-to-end termasuk koordinasi & follow-up hingga tuntas.'],
  ]) });
})();

/* ===== Quality pass Des 2026: soal hafalan/duplikat diganti studi kasus, opsi pengecoh disetarakan (jawaban benar tidak lagi ketahuan dari panjang kalimat) =====
   Format: [id materi, teks soal lama, [soal baru (atau null = tetap), opsi (urutan asli), index jawaban, penjelasan (null = tetap)]] */
(() => {
const mix = (seed, n) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ i, 16777619); const j = (h >>> 0) % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const FIX = [
  ['internet-package', 'Berapa harga Lite+ 500 Mbps per bulan?', ['Customer Lite 300 Mbps ingin pindah ke Lite+ 300 Mbps supaya CCTV-nya bisa diakses dari luar. Berapa selisih biaya bulanannya (sebelum PPN)?', ['IDR 400.000', 'IDR 300.000', 'IDR 700.000', 'IDR 200.000'], 0, 'Lite 300 Mbps = IDR 300.000, Lite+ 300 Mbps = IDR 700.000 → selisih IDR 400.000/bulan (belum PPN 11%).']],
  ['internet-package', 'Berapa harga Signature 400 Mbps per bulan?', ['Customer Signature 200 Mbps upgrade ke 400 Mbps. Berapa tagihan bulanan barunya setelah PPN 11%?', ['IDR 4.440.000', 'IDR 4.000.000', 'IDR 2.220.000', 'IDR 4.400.000'], 0, 'Signature 400 Mbps = IDR 4.000.000 + PPN 11% (IDR 440.000) = IDR 4.440.000.']],
  ['internet-package', 'Berapa harga Dedicated Intracity 1 Gbps per bulan?', ['Partner butuh Dedicated Intracity 1 Gbps, lokasinya 250 m dari ODP. Berapa total tagihan bulan pertama (bulanan + setup fee, sebelum PPN)?', ['Rp9.500.000', 'Rp8.000.000', 'Rp8.500.000', 'Rp10.000.000'], 0, 'Dedicated Intracity 1 Gbps Rp8.000.000 flat (VLAN terpisah sudah included) + setup In Coverage 0–300 m Rp1.500.000 = Rp9.500.000.']],
  ['internet-package', 'Customer Signature minta teknisi datang hari Minggu jam 10.00 dan bilang free visit-nya belum dipakai bulan ini. Apa yang benar?', [null, ['Bisa, free visit berlaku setiap hari termasuk Minggu', 'Tidak gratis — free visit hanya Senin–Sabtu 08.00–17.00', 'Bisa, Signature mendapat free visit tanpa batas', 'Tidak bisa, Signature tidak punya free visit'], 1, null]],
  ['internet-package', 'Customer Intracity existing (aktif 14 bulan) ingin pindah ke skema harga baru. Bisa?', [null, ['Tidak bisa, skema baru hanya untuk PO baru', 'Bisa, tapi harus terminasi lalu daftar ulang', 'Bisa langsung tanpa syarat apa pun', 'Bisa — sudah aktif ≥12 bulan, request lewat CS'], 3, null]],
  ['internet-package', 'Customer tipe VIP minta jadwal kunjungan di jam yang dia pilih sendiri. Bagaimana responsnya?', [null, ['Tidak bisa, VIP tetap ikut antrean biasa', 'Bisa, tapi hanya sekali dalam sebulan', 'Bisa, tapi dikenakan biaya 100K per visit', 'Bisa — VIP bebas pilih jadwal & unlimited free'], 3, null]],
  ['internet-package', 'SLA DIA 99,5%. Kalau tidak tercapai, kompensasinya…', [null, ['Free upgrade ke bandwidth berikutnya', 'Restitusi potongan di tagihan bulan berikutnya', 'Voucher pulsa senilai satu bulan', 'Free visit tambahan di bulan berikutnya'], 1, null]],
  ['cs-language', 'Kamu mengeja huruf "J" dari User ID customer lewat telepon. Ejaan NATO yang benar?', ['Saat menyebut User ID lewat telepon, customer salah dengar antara huruf "B" dan "D". Ejaan NATO yang benar untuk keduanya?', ['Bravo – Delta', 'Bali – Denpasar', 'Beta – Delta', 'Bravo – Dog'], 0, 'NATO phonetic alphabet: B = Bravo, D = Delta. Pakai ejaan baku, bukan nama kota atau kata bebas, supaya tidak salah tangkap.']],
  ['tv-transvision', 'Berapa minimal kontrak TV Transvision?', ['Customer existing Transvision sudah berlangganan 7 bulan, ingin berhenti, dan Box TV dalam kondisi baik. Bagaimana deposit Rp500.000-nya?', ['Dikembalikan — sudah lewat minimal 6 bulan & perangkat baik', 'Hangus, karena Transvision tidak menerima langganan baru', 'Dipotong 50% untuk biaya penarikan perangkat', 'Tidak kembali, dialihkan jadi saldo tagihan internet'], 0, 'Deposit Box TV dikembalikan bila sudah berlangganan minimal 6 bulan (sesuai kontrak) dan perangkat dalam kondisi baik.']],
  ['tv-transvision', 'Berapa deposit Box TV?', ['Customer existing paket Standard bertanya kenapa tagihannya Rp144.300, padahal harga paket Rp130.000. Penjelasan yang tepat?', ['Rp130.000 belum termasuk PPN 11% (Rp14.300)', 'Ada biaya sewa Box TV Rp14.300 per bulan', 'Ada denda keterlambatan dari bulan lalu', 'Harga paket Standard sudah naik jadi Rp144.300'], 0, 'Harga paket TV belum termasuk PPN 11%: Rp130.000 + Rp14.300 = Rp144.300.']],
  ['tv-transvision', 'Customer baru minta pasang TV Transvision. Respons yang tepat?', [null, ['Kirim form PandaDoc untuk pendaftaran', 'Layanan sudah tidak tersedia untuk langganan baru', 'Minta deposit Box TV Rp500.000 dulu', 'Buat WO instalasi Transvision ke teknisi'], 1, null]],
  ['basic-technical', 'Perbedaan switch dan hub adalah…', [null, ['Switch kirim ke port tujuan saja; hub ke semua port', 'Hub lebih cepat karena tanpa pengaturan apa pun', 'Keduanya sama, hanya berbeda merek', 'Switch hanya bisa dipakai tanpa kabel'], 0, null]],
  ['basic-technical', 'WiFi customer lemah hanya di kamar lantai 2, perangkat di lantai 1 normal. Ini kemungkinan…', [null, ['Customer side — jangkauan router/AP, perlu edukasi/perangkat tambahan', 'ISP side — kabel FO ke rumah customer putus', 'Gangguan OLT di area customer', 'Mass problem di jaringan backbone'], 0, null]],
  ['bod-dia-intracity', 'Rumus harga BOD per hari adalah…', [null, ['(Harga paket ÷ jumlah hari dalam bulan) + 50%', 'Rp75.000 per Mbps untuk setiap hari BOD', 'Harga paket bulanan × 2, dibagi 30 hari', 'Harga paket bulanan ÷ 30 tanpa tambahan'], 0, null]],
  ['bod-dia-intracity', 'Customer 300 Mbps minta BOD. Kapasitas total maksimal setelah BOD adalah…', [null, ['1 Gbps total (termasuk 300 Mbps existing)', 'Tidak terbatas, sesuai permintaan customer', '1,3 Gbps (300 Mbps + 1 Gbps BOD)', 'Tetap 300 Mbps, BOD hanya menambah kuota'], 0, null]],
  ['bod-dia-intracity', 'Customer minta sewa router untuk event. Bagaimana responsnya?', [null, ['Tambahkan biaya sewa router di invoice BOD', 'Buat WO pemasangan router untuk event', 'Pinjamkan router cadangan milik kantor', 'GX tidak menyewakan router — arahkan ke pihak ketiga'], 3, 'GlobalXtreme tidak menyewakan router; arahkan customer ke penyedia sewa pihak ketiga (mis. my.monis.rent).']],
  ['bod-dia-intracity', 'Customer retail pindah ke DIA. Apa yang diperlukan selain aktivasi NA?', [null, ['Deposit router baru khusus DIA', 'Ganti nomor akun customer', 'Tidak ada, cukup aktivasi NA saja', 'Kunjungan teknisi untuk konfigurasi IP di sisi pelanggan'], 3, null]],
  ['observation-hd-am', 'Helpdesk melakukan broadcast di Qiscus. Data apa yang wajib dipastikan terisi?', [null, ['Nama teknisi yang terakhir berkunjung', 'Email pribadi agent pengirim broadcast', 'Nomor KTP customer di catatan chat', 'UID/CID di Customer Properties Qiscus'], 3, null]],
  ['observation-hd-am', 'Chat masuk saat antrean sedang overload sehingga balasan akan > 5 menit. Apa yang wajib dilakukan?', [null, ['Kirim acknowledgment dan info keterlambatan ke customer', 'Alihkan customer ke email support', 'Diamkan dulu sampai antrean longgar', 'Tutup chat dan minta customer chat ulang'], 0, null]],
  ['tmrw-labs', 'Data apa saja yang bisa dikumpulkan otomatis lewat login Wi-Fi TMRW Labs?', [null, ['Nomor KTP, alamat rumah & tanggal lahir', 'Nomor kartu kredit & data pembayaran', 'Password media sosial milik tamu', 'Name, Email, Phone, Gender, Location + custom questions'], 3, null]],
  ['tmrw-journey', 'Setelah survey selesai, siapa yang menerbitkan Proforma Invoice?', [null, ['Billing, atas request TMRW Agent lewat Ticketing', 'CTSO, setelah menerima laporan survey', 'Teknisi yang melakukan site survey', 'Finance, langsung dikirim ke customer'], 0, null]],
  ['tmrw-faq', 'Kenapa staf tidak boleh memakai Wi-Fi tamu?', [null, ['Staf tidak punya email untuk login portal', 'Melanggar kontrak layanan internet', 'Wi-Fi tamu terlalu lambat untuk bekerja', 'Staf terhitung repeat visitor, analytics jadi tidak akurat'], 3, null]],
  ['tmrw-faq', 'Setelah connect Wi-Fi, bisakah tamu langsung diarahkan ke halaman Google Review?', [null, ['Bisa, tapi hanya untuk paket Pro', 'Tidak bisa, redirect tidak tersedia', 'Bisa — redirect ke URL apa pun, termasuk Google Review', 'Hanya bisa diarahkan ke website TMRW Labs'], 2, null]],
  ['tmrw-faq', 'Bagaimana cara menambah user baru ke dashboard?', [null, ['Lewat User Management — user baru menerima undangan email', 'Minta CTSO membuatkan akun baru', 'Kirim username & password lewat WhatsApp', 'Daftar ulang paket untuk setiap user baru'], 0, null]],
  ['tmrw-faq', 'Customer ingin tamu bisa connect tanpa mengisi form. Apa solusinya?', [null, ['Hapus captive portal sepenuhnya', 'Tidak bisa, form selalu wajib diisi', 'Matikan data collection — portal tampil, tamu langsung connect', 'Matikan Wi-Fi tamu untuk sementara'], 2, null]],
  ['tmrw-faq', 'Seorang tamu dihitung repeat visitor ketika…', [null, ['Connect lebih dari sekali, dikenali dari riwayat koneksi', 'Membuka website TMRW Labs dua kali', 'Mengisi form login satu kali saja', 'Belanja lebih dari Rp100.000 di lokasi'], 0, null]]
];
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
FIX.forEach(([id, oldQ, [q, o, a, e]]) => { const m = window.KB_MATERI.find(x => x.id === id); if (!m || !m.quiz) return; const i = m.quiz.findIndex(x => norm(x.q) === norm(oldQ)); if (i < 0) return;
  const Q = q || m.quiz[i].q, p = mix(id + Q, o.length); m.quiz[i] = { q: Q, o: p.map(k => o[k]), a: p.indexOf(a), e: e || m.quiz[i].e }; });
/* soal kembar (teks sama) dalam satu materi → simpan satu */
window.KB_MATERI.forEach(m => { if (!m.quiz) return; const seen = new Set(); m.quiz = m.quiz.filter(x => { const k = norm(x.q); if (seen.has(k)) return false; seen.add(k); return true; }); });
})();

/* ===== Des 2026: KPI & Observation mengikuti Helpdesk Performance Report Q3 2026 (isi KB ini yang dipakai, bukan halaman Notion lama) ===== */
(() => {
const M = window.KB_MATERI, ob = M.find(x => x.id === 'observation-hd-am');
if (ob) { ob.keep6 = 'helpdesk'; ob.local = true; }
const mix = (seed, n) => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ i, 16777619); const j = (h >>> 0) % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const Q = (q, o, a, e) => { const p = mix(q, o.length); return { q, o: p.map(k => o[k]), a: p.indexOf(a), e }; };
M.push({ id: 'kpi-q3', cat: 'helpdesk', keep6: 'helpdesk', local: true, curated: true, edited: '2026-12-23',
  title: 'KPI Helpdesk & Account Manager (Q3 2026)',
  summary: 'Cara skor Best Employee dihitung sesuai Helpdesk Performance Report Q3 2026: Produktivitas 50%, Observasi 30%, Kehadiran 20%, plus bonus & penalti.',
  body: `> Sama dengan **Helpdesk Performance Report Q3 2026**. Tiga komponen, satu skor akhir dari **100**.

## Rumus Skor Akhir
**Skor Akhir = (Produktivitas × 0.50) + (Observasi × 0.30) + (Kehadiran × 0.20) + Bonus back-up (maks +2.5)**

## 1. Produktivitas — 50%
- **Helpdesk:** CS Monitoring 38% + CS Handled 57%.
- **Account Manager:** VIP Handled 95%.
- Setiap metrik dinormalisasi **dalam divisinya sendiri** (Helpdesk dibandingkan dengan Helpdesk, AM dengan AM).
- **Core Score maks 95 + Assist Bonus maks +5 = 100.** Assist Bonus = (nilai agent ÷ nilai tertinggi divisi) × 5 poin, untuk performer terkuat di KPI utama divisinya.
- **Target resolution rate per bulan:** Helpdesk **90%**, Account Manager **95%** — di bawah target dikurangi **−1 poin per 1%** (maks −5).

## 2. Observasi — 30%
- **2 kasus diobservasi per bulan**, dinilai lewat Google Form.
- **10 kriteria**, maks **100 poin** per kasus — lihat materi **Observation Helpdesk & Account Manager (Poin Q3 2026)**.
- Nilai kuartal = rata-rata observasi bulanan.

## 3. Kehadiran — 20%
- **Tingkat Kehadiran × 0.70 + Ketepatan Waktu × 0.30.**
- Ketepatan waktu dihitung dari menit telat dibanding total menit kerja.
- Kredit ketidakhadiran: **Sakit 75% · Cuti Pribadi 50% · Alpha 0%**.
- Skor sempurna = 100.00.

## Bonus back-up (maks +2.5 di Skor Akhir)
Helpdesk yang ikut menangani VIP, atau AM yang ikut menangani CS, dinilai dengan skala divisi lain lalu dibandingkan dengan back-up terbesar di tim.

## Detail observasi
Rekap observasi lengkap: CSO Workspace › Observation Recap — https://cso-workspace.dps.globalxtreme.net/?tab=obsRecap`,
  quiz: [
    Q('Bobot komponen Skor Akhir Best Employee Q3 2026 adalah…', ['Produktivitas 50% · Observasi 30% · Kehadiran 20%', 'Produktivitas 40% · Observasi 40% · Kehadiran 20%', 'Produktivitas 30% · Observasi 50% · Kehadiran 20%', 'Produktivitas 50% · Observasi 20% · Kehadiran 30%'], 0, 'Skor Akhir = Produktivitas × 0.50 + Observasi × 0.30 + Kehadiran × 0.20, ditambah bonus back-up maks +2.5.'),
    Q('Resolution rate bulanan seorang Helpdesk 86%. Berapa pengurangan poin produktivitasnya?', ['−4 poin', '−5 poin', '−9 poin', 'Tidak ada pengurangan'], 0, 'Target Helpdesk 90%: kurang 4% × −1 poin = −4 (maksimal −5).'),
    Q('Seorang Account Manager resolution rate-nya 88% di satu bulan. Pengurangannya…', ['−5 poin (sudah maksimal)', '−7 poin', '−2 poin', 'Tidak ada, target AM 85%'], 0, 'Target AM 95%: kurang 7% → −7, tetapi penalti dibatasi maksimal −5.'),
    Q('Komponen Kehadiran dihitung dari…', ['Tingkat Kehadiran × 0.70 + Ketepatan Waktu × 0.30', 'Jumlah hari masuk saja', 'Ketepatan Waktu × 0.70 + Tingkat Kehadiran × 0.30', 'Jumlah shift malam'], 0, 'Kehadiran = Tingkat Kehadiran 70% + Ketepatan Waktu 30%.'),
    Q('Agent sakit 1 hari (dengan keterangan). Berapa kredit kehadiran untuk hari itu?', ['75%', '50%', '0%', '100%'], 0, 'Kredit: Sakit 75% · Cuti Pribadi 50% · Alpha 0%.'),
    Q('Helpdesk yang ikut menangani chat VIP saat AM overload mendapat…', ['Bonus back-up, maksimal +2.5 di Skor Akhir', 'Tambahan +5 di Observasi', 'Tidak ada tambahan apa pun', 'Penalti karena di luar jobdesk'], 0, 'Back-up lintas divisi dinilai dengan skala divisi lain dan masuk Skor Akhir sebagai bonus maks +2.5.'),
    Q('Berapa kasus yang diobservasi per agent setiap bulan?', ['2 kasus', '5 kasus', '1 kasus', '10 kasus'], 0, 'Observasi: 2 kasus per bulan, 10 kriteria, maks 100 poin per kasus.')
  ] });
})();
