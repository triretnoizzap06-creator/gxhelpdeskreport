// /api/todo — To-do list SPV Helpdesk + dokumen (Report H1) di Supabase.
// SPV (login dashboard):
//   GET    /api/todo?month=2026-11          → { tasks, months }
//   GET    /api/todo?from=2026-07&to=2026-12 → { tasks } (Management Report H2)
//   POST   /api/todo        { task }        → simpan / tambah task          → { task }
//   POST   /api/todo        { copy:{from,to} } → salin task rutin ke bulan baru
//   POST   /api/todo        { import:[tasks] } → import awal (Monthly Tracker)
//   DELETE /api/todo?id=…
//   GET    /api/todo?doc=spv-h1-2026        → { data, revision }   ·   POST { doc, data, revision }
//   GET    /api/todo?doc=knowledge-base     → dibaca tim tanpa login (Knowledge Base, team-tools); POST tetap wajib login
//   GET/POST /api/todo?vip=1&s=vip|intracity|billing25|dia → Dashboard VIP (tim / SPV) · GET &sync=<sheetId> → .xlsx terbaru dari Google Sheets
//   GET    /api/todo?secrets=HD             → password tools tim (SPV / cookie tim GX_TEAM_PASSWORD)
//   GET    /api/todo?board=HD|AM           → { board:{ roster, tasks, notes }, revision } — dashboard tim (publik)
//   POST   /api/todo?board=HD|AM  { op, … } → task/notes tim (publik) · roster.add/roster.del (password tim / SPV)
//          assignee / to = 'SPV' → task review / catatan untuk SPV · reply & note.seen hanya SPV
//   GET/POST /api/todo?desk=HD|AM  → desk per orang: foto, tagline, template message (POST: password tim / SPV)
//   GET    /api/todo?kb=notion          → daftar halaman Knowledge Base hasil sinkron Notion (publik)
//   GET    /api/todo?kb=page&id=…       → isi 1 halaman · GET ?kb=search&q=… → cari di judul + isi semua halaman
//   POST   /api/todo?kb=sync[&full=1]   → crawl ulang halaman Notion publik (tanpa token; tim / SPV) · &auto=1 publik, hanya jika cache > 3 jam
// Tim (tanpa login, hanya task yang di-assign ke timnya):
//   GET    /api/todo?team=HD|AM             → { tasks }
//   PATCH  /api/todo?id=…&team=HD  { status, team_note, team_by }
import { randomUUID } from 'node:crypto';
import { AppError, configured, db, dbError } from './_store.js';
import { authed, teamAuthed } from './_auth.js';
import { memberOf, DEF as MDEF, DEF_NICK } from './_members.js';
import { syncStep, searchPages, notionConfigured, ROOT, SOURCE, clean as nclean } from './_notion.js';
import './mom-parse.js';   // sets globalThis.GXMOMP (same parser/classifier the browser uses)

const STATUS = ['NOT STARTED', 'PLAN', 'IN PROGRESS', 'DONE'];
const PRIO = ['High', 'Medium', 'Low'];
const SECTIONS = ['DAILY', 'WEEKLY', 'MONTHLY', 'FERRE', 'ONEOFF'];
const RECURRING = ['DAILY', 'MONTHLY', 'FERRE'];   // Weekly is not routine — its load changes month to month, so it is never copied
const TEAMS = ['HD', 'AM'];
const PUBLIC_DOCS = ['knowledge-base', 'team-tools'];
/* Snapshot Management Report (mr-h2-2026, mr-h1-2026, …) dibaca lewat link viewer tanpa login */
const isPublicDoc = k => PUBLIC_DOCS.includes(k) || (typeof k === 'string' && (/^mr-[a-z0-9-]{3,30}$/.test(k) || /^react-\d{4}$/.test(k)));   // react-YYYY = Recap Reactivation viewer
/* due date ikut bergeser 1 bulan saat task rutin disalin (tgl 31 → akhir bulan) */
const shiftDue = (d, to) => {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const [y, m] = to.split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${to}-${String(Math.min(+d.slice(8, 10), last)).padStart(2, '0')}`;
};
const okMonth = m => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const okDoc = k => typeof k === 'string' && /^[a-z0-9-]{3,40}$/.test(k);
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const TEAM_COLS = 'id,month,section,category,title,links,priority,status,remarks,assignee,team,due,team_note,team_by,updated_at';

const json = (res, obj, status = 200) => {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
};
async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  let buf;
  if (req.body != null) buf = Buffer.isBuffer(req.body) ? req.body : Buffer.from(String(req.body));
  else { const c = []; for await (const x of req) c.push(Buffer.isBuffer(x) ? x : Buffer.from(x)); buf = Buffer.concat(c); }
  if (buf.length > 2 * 1024 * 1024) throw new AppError('too-large', 413, 'Data terlalu besar.');
  try { return JSON.parse(buf.toString('utf8') || '{}'); } catch { throw new AppError('bad-payload', 400, 'JSON tidak valid.'); }
}
function cleanLinks(a) {
  return (Array.isArray(a) ? a : []).slice(0, 12).map(l => ({ label: str(l && l.label, 120), url: str(l && l.url, 1000).trim() }))
    .filter(l => /^https?:\/\/[^\s]+$/i.test(l.url));
}
function clean(t) {
  const team = TEAMS.includes(t.team) ? t.team : null;
  const out = {
    month: okMonth(t.month) ? t.month : null,
    section: SECTIONS.includes(t.section) ? t.section : 'ONEOFF',
    sort: Number.isFinite(+t.sort) ? Math.round(+t.sort) : 0,
    category: str(t.category, 40),
    title: str(t.title, 500).trim(),
    links: cleanLinks(t.links),
    priority: PRIO.includes(t.priority) ? t.priority : 'Medium',
    status: STATUS.includes(t.status) ? t.status : 'NOT STARTED',
    remarks: str(t.remarks, 4000),
    assignee: str(t.assignee, 80),
    team,
    due: /^\d{4}-\d{2}-\d{2}$/.test(t.due || '') ? t.due : null,
  };
  if (!out.month) throw new AppError('bad-month', 400, 'Bulan tidak valid.');
  if (!out.title) throw new AppError('bad-title', 400, 'Judul task wajib diisi.');
  return out;
}
const must = ({ data, error }) => { if (error) throw dbError(error); return data; };

/* ---------- roster: pindah tim / arsip + jadwal (gx_docs team-roster-schedule) ---------- */
const docOf = async k => { const row = must(await db().from('gx_docs').select('data,revision').eq('key', k).maybeSingle()); return { d: (row && row.data) || {}, rev: row ? row.revision : null }; };
const saveDoc = async (k, fn) => { for (let t = 0; t < 6; t++) { const { d, rev } = await docOf(k); const r0 = fn(d); if (r0 === false) return false; const r = must(await db().rpc('gx_doc_save', { p_key: k, p_data: d, p_revision: rev })); if (!r || !r.conflict) return true; } throw new AppError('busy', 503, 'Server sibuk, coba lagi.'); };
/* Due time (HH:MM) for gx_tasks lives in a side doc (gx_tasks.due is a date column) — map task id → time */
const DT_KEY = 'task-due-time', okTime = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');
const dueTimes = async () => { const { d } = await docOf(DT_KEY); const m = { ...((d && d.map) || {}) }; Object.defineProperty(m, '__rep', { value: (d && d.rep) || {} }); return m; };
/* Repeat rule (like Google Calendar) for tasks: { f: daily|weekdays|weekly|monthly|yearly, n: every N, d: [weekdays 0-6] (weekly), a: day of month (monthly/yearly), end: 'YYYY-MM-DD' }.
   gx_tasks keep it in the same side doc (d.rep[id]); team board tasks keep it on the task. When a repeating task is set to DONE the next one is created. */
const RFREQ = ['daily', 'weekdays', 'weekly', 'monthly', 'yearly'];
const okRule = r => { if (!r || typeof r !== 'object' || !RFREQ.includes(r.f)) return null; const o = { f: r.f, n: Math.min(99, Math.max(1, Math.round(+r.n) || 1)) };
  if (r.f === 'weekly') { const d = [...new Set((Array.isArray(r.d) ? r.d : []).map(Number).filter(x => Number.isInteger(x) && x >= 0 && x <= 6))].sort(); if (d.length) o.d = d; }
  if ((r.f === 'monthly' || r.f === 'yearly') && +r.a >= 1 && +r.a <= 31) o.a = Math.round(+r.a);
  if (/^\d{4}-\d{2}-\d{2}$/.test(r.end || '')) o.end = r.end; return o; };
function nextDue(rule, from) {
  if (!rule) return null; from = /^\d{4}-\d{2}-\d{2}$/.test(from || '') ? from : todayWita();
  const D = x => new Date(x + 'T00:00:00Z'), b = D(from), n = rule.n || 1; let out = null;
  if (rule.f === 'daily') { b.setUTCDate(b.getUTCDate() + n); out = b; }
  else if (rule.f === 'weekdays') { do { b.setUTCDate(b.getUTCDate() + 1); } while (b.getUTCDay() === 0 || b.getUTCDay() === 6); out = b; }
  else if (rule.f === 'weekly') { const days = rule.d && rule.d.length ? rule.d : [b.getUTCDay()], ws = x => { const y = new Date(x); y.setUTCDate(y.getUTCDate() - ((y.getUTCDay() + 6) % 7)); return y.getTime(); }, w0 = ws(b);
    for (let i = 1; i <= 7 * n + 7 && !out; i++) { const c = D(from); c.setUTCDate(c.getUTCDate() + i); if (days.includes(c.getUTCDay()) && Math.round((ws(c) - w0) / 6048e5) % n === 0) out = c; } }
  else { const add = rule.f === 'monthly' ? n : 12 * n, day = rule.a || +from.slice(8, 10), y = b.getUTCFullYear(), m = b.getUTCMonth() + add, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); out = new Date(Date.UTC(y, m, Math.min(day, last))); }
  if (!out) return null; const s = out.toISOString().slice(0, 10); return rule.end && s > rule.end ? null : s;
}
const withMeta = (rows, tm) => { (rows || []).forEach(r => { if (r) { r.due_time = (r.due && tm[r.id]) || ''; r.repeat = (tm.__rep && tm.__rep[r.id]) || null; } }); return rows; };
const withTimes = async rows => { if (!rows || !rows.length) return rows || []; return withMeta(rows, await dueTimes()); };
/* pairs: [id, time, rule?] — rule undefined = leave the repeat as it is, null = remove it */
const setTimes = async pairs => { pairs = pairs.filter(p => p[0]); if (!pairs.length) return; const m = await dueTimes(), R = m.__rep, same = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null);
  if (pairs.every(([id, t, r]) => (m[id] || '') === (t || '') && (r === undefined || same(R[id], r)))) return;
  await saveDoc(DT_KEY, d => { d.map = d.map || {}; d.rep = d.rep || {}; pairs.forEach(([id, t, r]) => { if (t) d.map[id] = t; else delete d.map[id]; if (r !== undefined) { if (r) d.rep[id] = r; else delete d.rep[id]; } }); }); };
/* a repeating gx_task was just set to DONE → create the next one (month follows its due date) and move the repeat rule to it */
async function spawnNext(row, tm) {
  const rule = tm.__rep && tm.__rep[row.id]; if (!rule) return null; const due = nextDue(rule, row.due); if (!due) { await setTimes([[row.id, tm[row.id] || '', null]]); return null; }
  const nx = must(await db().from('gx_tasks').insert({ ...clean({ ...row, month: due.slice(0, 7), status: 'NOT STARTED', due }) }).select('*').single());
  await setTimes([[nx.id, tm[row.id] || '', rule], [row.id, tm[row.id] || '', null]]); nx.due_time = tm[row.id] || ''; nx.repeat = rule; return nx;
}
const rosterOf = (d, tm) => Array.isArray(d.roster) && d.roster.length ? d.roster : (MDEF[tm] || []).map(n => ({ name: n, nick: DEF_NICK[n] || n.split(' ')[0] }));
const TEAM_L = t => t === 'AM' ? 'Account Manager' : 'Helpdesk';
async function rosterMove(team, name, to, reason, by) {
  const now = new Date().toISOString(); let moved = null; const log = { name, from: team, to: to || 'ARCHIVE', reason: reason || '', at: now, by };
  const ok = await saveDoc('team-board-' + team.toLowerCase(), d => { const R = rosterOf(d, team), x = R.find(y => y.name === name); if (!x) return false; moved = x; d.roster = R.filter(y => y.name !== name);
    (d.transfers = Array.isArray(d.transfers) ? d.transfers : []).unshift(log);
    if (!to) { d.archived = (Array.isArray(d.archived) ? d.archived : []).filter(y => y.name !== name); d.archived.unshift({ name, nick: x.nick || name.split(' ')[0], at: now, reason: reason || '' }); }
    d.notes = Array.isArray(d.notes) ? d.notes : [];
    d.notes.unshift({ id: randomUUID(), by: 'SPV', to: '', text: to ? `🔁 ${x.nick || name} pindah ke ${TEAM_L(to)}. Task & catatan lama tetap tersimpan di sini.` : `🗄 ${x.nick || name} diarsipkan${reason ? ' — ' + reason : ''}. Task, catatan & riwayatnya tetap tersimpan.`, at: now, pinned: false }); });
  if (!ok) return null;
  if (!to) { await saveDoc('team-desk-' + team.toLowerCase(), d => { const x = d.desks && d.desks[name]; if (!x) return false; x.archived = true; x.archivedAt = now; }); return log; }
  await saveDoc('team-board-' + to.toLowerCase(), d => { const R = rosterOf(d, to); if (!R.some(y => y.name === name)) R.push({ name, nick: moved.nick || name.split(' ')[0] }); d.roster = R; (d.transfers = Array.isArray(d.transfers) ? d.transfers : []).unshift(log);
    d.notes = Array.isArray(d.notes) ? d.notes : []; d.notes.unshift({ id: randomUUID(), by: 'SPV', to: '', text: `👋 Welcome ${moved.nick || name}! Pindahan dari ${TEAM_L(team)}.`, at: now, pinned: false }); });
  let desk = null; await saveDoc('team-desk-' + team.toLowerCase(), d => { const x = d.desks && d.desks[name]; if (!x) return false; desk = JSON.parse(JSON.stringify(x)); x.movedTo = to; x.movedAt = now; });
  if (desk) { delete desk.movedTo; await saveDoc('team-desk-' + to.toLowerCase(), d => { d.desks = d.desks || {}; d.desks[name] = { ...desk, ...(d.desks[name] || {}), tpls: [...(desk.tpls || []), ...((d.desks[name] || {}).tpls || [])].filter((t, i, a) => a.findIndex(z => z.id === t.id) === i) }; }); }
  return log;
}
const SCHED = 'team-roster-schedule';
const readSchedule = async () => { const { d } = await docOf(SCHED); return { list: Array.isArray(d.list) ? d.list : [], done: Array.isArray(d.done) ? d.done : [] }; };
const saveSchedule = sc => saveDoc(SCHED, d => { d.list = sc.list; d.done = (sc.done || d.done || []).slice(0, 50); });
const todayWita = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
async function runSchedule(sc0) {
  const sc = sc0 || await readSchedule(), due = sc.list.filter(x => x.at <= todayWita()); if (!due.length) return false;
  for (const x of due) { try { await rosterMove(x.team, x.name, x.to === 'ARCHIVE' ? null : x.to, x.reason, 'SPV (jadwal ' + x.at + ')'); } catch (e) { continue; } sc.done.unshift({ ...x, ranAt: new Date().toISOString() }); }
  sc.list = sc.list.filter(x => !due.includes(x)); await saveSchedule(sc); return true;
}

export default async function handler(req, res) {
  const q = new URL(req.url, 'http://x').searchParams;
  try {
    if (!configured()) return json(res, { error: 'storage-not-configured', detail: 'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diisi di Vercel.' }, 501);
    const team = q.get('team');

    /* ---------- akses tim (tanpa login) ---------- */
    if (team) {
      if (!TEAMS.includes(team)) return json(res, { error: 'bad-team' }, 400);
      if (req.method === 'GET') {
        const since = new Date(Date.now() - 62 * 864e5).toISOString();
        const [rq, tm] = await Promise.all([db().from('gx_tasks').select(TEAM_COLS).eq('team', team).or(`status.neq.DONE,updated_at.gte.${since}`).order('due', { ascending: true, nullsFirst: false }).order('updated_at', { ascending: false }).limit(300), dueTimes()]);
        const rows = withMeta(must(rq) || [], tm); return json(res, { tasks: rows });
      }
      if (req.method === 'PATCH') {
        const id = q.get('id'); if (!id) return json(res, { error: 'bad-id' }, 400);
        const b = await readJson(req);
        const cur = must(await db().from('gx_tasks').select('id,team').eq('id', id).maybeSingle());
        if (!cur || cur.team !== team) return json(res, { error: 'not-found' }, 404);
        const upd = { team_note: str(b.team_note, 2000), team_by: str(b.team_by, 80) };
        if (STATUS.includes(b.status)) upd.status = b.status;
        const prev = must(await db().from('gx_tasks').select('status').eq('id', id).single());
        const row = must(await db().from('gx_tasks').update(upd).eq('id', id).select('*').single()), tm = await dueTimes();
        const next = row.status === 'DONE' && prev.status !== 'DONE' ? await spawnNext(row, tm) : null;
        withMeta([row], await dueTimes()); return json(res, { task: row, next });
      }
      return json(res, { error: 'method' }, 405);
    }

    /* ---------- Board tim (anggota, task & notes buatan tim) — gx_docs team-board-hd / team-board-am ---------- */
    if (q.get('board') != null) {
      const team = String(q.get('board')).toUpperCase(); if (!TEAMS.includes(team)) return json(res, { error: 'bad-team' }, 400);
      const key = 'team-board-' + team.toLowerCase();
      const read = async () => { const row = must(await db().from('gx_docs').select('data,revision').eq('key', key).maybeSingle()); const d = (row && row.data) || {};
        return { data: { roster: Array.isArray(d.roster) ? d.roster : null, tasks: Array.isArray(d.tasks) ? d.tasks : [], notes: Array.isArray(d.notes) ? d.notes : [], eos: Array.isArray(d.eos) ? d.eos : [], tcm: d.tcm && typeof d.tcm === 'object' && !Array.isArray(d.tcm) ? d.tcm : {}, presence: d.presence && typeof d.presence === 'object' && !Array.isArray(d.presence) ? d.presence : {}, transfers: Array.isArray(d.transfers) ? d.transfers.slice(0, 100) : [], archived: Array.isArray(d.archived) ? d.archived.slice(0, 100) : [] }, revision: row ? row.revision : null }; };
      if (req.method === 'GET' && q.get('att')) { const id = String(q.get('att')); if (!/^a[a-z0-9]{8,30}$/.test(id)) return json(res, { error: 'not-found' }, 404);
        const { d } = await docOf('bd-att-' + id); if (!d || !d.data || d.team !== team) return json(res, { error: 'not-found' }, 404); res.setHeader('cache-control', 'private, max-age=86400'); return json(res, { data: d.data, name: d.name, type: d.type }); }
      if (req.method === 'GET') { let [sc, r] = await Promise.all([readSchedule(), read()]); if (await runSchedule(sc)) [sc, r] = await Promise.all([readSchedule(), read()]); return json(res, { board: r.data, revision: r.revision, canRoster: authed(req) || teamAuthed(req), schedule: sc.list.filter(x => x.team === team || x.to === team) }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), op = str(b.op, 20), now = new Date().toISOString();
      const nm = v => str(v, 60).replace(/\s+/g, ' ').trim(), spv = authed(req), mem = memberOf(req);
      if (mem && nm(b.by) !== 'SPV') b.by = mem.name;   // sudah login per orang → tercatat atas nama orang itu (tidak bisa mengaku orang lain)
      const forWho = spv && b.for ? nm(b.for) : '';   // SPV boleh mengatur status siapa saja
      if (op === 'presence' && !forWho && !(mem && nm(b.by) === mem.name) && !(spv && nm(b.by) === 'SPV')) return json(res, { error: 'member-login-required', detail: 'Login pakai nickname-mu dulu untuk set status.' }, 401);
      /* pindah subdivisi (Helpdesk ⇄ AM) atau arsipkan (keluar tim, mis. pindah ke CC) — riwayat task/notes tetap di board lama */
      if (op === 'roster.transfer' || op === 'roster.archive') {
        if (!spv) return json(res, { error: 'spv-login-required', detail: 'Hanya SPV yang bisa memindahkan / mengarsipkan anggota.' }, 401);
        const to = op === 'roster.archive' ? null : String(b.to || '').toUpperCase(), name = nm(b.name);
        if (!name || (to !== null && (!TEAMS.includes(to) || to === team))) return json(res, { error: 'invalid', detail: 'Tujuan tidak valid.' }, 400);
        const log = await rosterMove(team, name, to, str(b.reason, 120), 'SPV');
        if (!log) return json(res, { error: 'not-found', detail: 'Anggota tidak ditemukan di tim ini.' }, 404);
        const cur = await read(); return json(res, { board: cur.data, revision: cur.revision, transferred: log });
      }
      /* jadwalkan pindah / arsip pada tanggal tertentu (berjalan otomatis saat dashboard dibuka pada/ setelah tanggal itu) */
      if (op === 'roster.schedule' || op === 'roster.unschedule') {
        if (!spv) return json(res, { error: 'spv-login-required', detail: 'Hanya SPV yang bisa menjadwalkan.' }, 401);
        const sc = await readSchedule();
        if (op === 'roster.unschedule') sc.list = sc.list.filter(x => x.id !== b.id);
        else { const at = String(b.at || ''), to = b.to === 'ARCHIVE' ? 'ARCHIVE' : String(b.to || '').toUpperCase(), name = nm(b.name);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(at) || !name || !(to === 'ARCHIVE' || (TEAMS.includes(to) && to !== team))) return json(res, { error: 'invalid', detail: 'Tanggal / tujuan tidak valid.' }, 400);
          sc.list = sc.list.filter(x => !(x.name === name && x.team === team)).concat([{ id: randomUUID(), team, name, to, at, reason: str(b.reason, 120), by: 'SPV', created: now }]); }
        await saveSchedule(sc); await runSchedule(); const cur = await read();
        return json(res, { board: cur.data, revision: cur.revision, schedule: (await readSchedule()).list.filter(x => x.team === team || x.to === team) });
      }
      if (nm(b.by) === 'SPV' && !spv) return json(res, { error: 'spv-login-required', detail: 'Hanya SPV yang bisa menulis sebagai SPV.' }, 401);
      /* lampiran task (gambar / PDF, sudah dikecilkan di browser) — disimpan terpisah, task hanya menyimpan id + nama */
      if (op === 'att.add') { if (!spv && !mem) return json(res, { error: 'member-login-required', detail: 'Login dulu untuk melampirkan file.' }, 401);
        const data = String(b.data || ''), m = data.match(/^data:(image\/(?:png|jpeg|webp|gif)|application\/pdf);base64,[A-Za-z0-9+/=]+$/);
        if (!m) return json(res, { error: 'bad-file', detail: 'Hanya gambar (PNG/JPG/WebP/GIF) atau PDF.' }, 400); if (data.length > 1900000) return json(res, { error: 'too-large', detail: 'File maksimal ±1,4 MB.' }, 413);
        const id = 'a' + randomUUID().replace(/-/g, '').slice(0, 20); await saveDoc('bd-att-' + id, d => { Object.assign(d, { data, type: m[1], name: str(b.name, 80) || 'attachment', team, by: mem ? mem.name : 'SPV', at: now }); });
        return json(res, { ok: true, att: { id, name: str(b.name, 80) || 'attachment', type: m[1] } }); }
      if ((op === 'note.seen' || op === 'eos.seen') && !spv) return json(res, { error: 'spv-login-required' }, 401);
      if (/^roster\./.test(op) && !authed(req) && !teamAuthed(req)) return json(res, { error: 'team-login-required', detail: 'Masukkan password tim untuk mengubah anggota.' }, 401);
      const xtra = o => ({ links: (Array.isArray(o.links) ? o.links : []).map(l => ({ label: str(l && l.label, 80).trim(), url: str(l && l.url, 600).trim() })).filter(l => /^https?:\/\/[^\s]+$/i.test(l.url)).slice(0, 8),
        atts: (Array.isArray(o.atts) ? o.atts : []).map(a => ({ id: str(a && a.id, 40), name: str(a && a.name, 80), type: str(a && a.type, 40) })).filter(a => /^a[a-z0-9]{8,30}$/.test(a.id)).slice(0, 6) });
      for (let t = 0; t < 6; t++) {
        const cur = await read(), D = cur.data;
        /* roster bawaan baru disimpan saat anggota diubah — operasi lain (task, notes, status) tidak boleh mengosongkan roster */
        if (!D.roster && /^roster\./.test(op)) { const dr = Array.isArray(b.defaultRoster) ? b.defaultRoster.slice(0, 40).map(x => ({ name: nm(x && x.name), nick: nm(x && x.nick) })).filter(x => x.name) : [];
          D.roster = dr.length ? dr : (MDEF[team] || []).map(name => ({ name, nick: DEF_NICK[name] || name.split(' ')[0] })); }
        let err = null;
        if (op === 'roster.add') { const name = nm(b.name), nick = nm(b.nick) || name.split(' ')[0]; if (name.length < 2) err = 'Nama minimal 2 huruf.'; else if (D.roster.some(x => x.name.toLowerCase() === name.toLowerCase())) err = 'Nama sudah ada.'; else D.roster.push({ name, nick }); }
        else if (op === 'roster.del') { const name = nm(b.name); D.roster = D.roster.filter(x => x.name !== name); }
        else if (op === 'roster.edit') { const x = D.roster.find(y => y.name === nm(b.name)); if (x) x.nick = nm(b.nick) || x.nick; }
        else if (op === 'task.add') { const title = str(b.title, 300).trim(); if (!title) err = 'Judul task wajib diisi.';
          else D.tasks.unshift({ id: randomUUID(), title, by: nm(b.by), assignee: nm(b.assignee), ...xtra(b), due: /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') ? b.due : '', due_time: /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') && okTime(b.due_time) ? b.due_time : '', note: str(b.note, 2000), status: 'NOT STARTED', at: now, updated_at: now, upd_by: nm(b.by), ...(okRule(b.repeat) ? { repeat: okRule(b.repeat) } : {}) }); }
        else if (op === 'task.upd') { const x = D.tasks.find(y => y.id === b.id); if (!x) err = 'Task tidak ditemukan.'; else { if (['NOT STARTED', 'PLAN', 'IN PROGRESS', 'DONE'].includes(b.status)) { const was = x.status; x.status = b.status; x.doneAt = b.status === 'DONE' ? now : null;
              if (b.status === 'DONE' && was !== 'DONE' && x.eos) { const e = (D.eos || []).find(y => y.id === x.eos); if (e && (e.to || []).includes(x.assignee)) e.ack = { ...(e.ack && typeof e.ack === 'object' ? e.ack : {}), [x.assignee]: now }; }
              if (b.status === 'DONE' && was !== 'DONE' && x.repeat) { const nd = nextDue(x.repeat, x.due); if (nd) D.tasks.unshift({ id: randomUUID(), title: x.title, by: x.by, assignee: x.assignee, links: x.links || [], atts: x.atts || [], due: nd, due_time: x.due_time || '', note: '', status: 'NOT STARTED', at: now, updated_at: now, upd_by: nm(b.by), repeat: x.repeat }); delete x.repeat; } }
            if ('repeat' in b) { const r = okRule(b.repeat); if (r) x.repeat = r; else delete x.repeat; } if ('links' in b || 'atts' in b) Object.assign(x, xtra(b)); if (b.note != null) x.note = str(b.note, 2000); if (b.assignee != null) x.assignee = nm(b.assignee); if (b.due != null) { x.due = /^\d{4}-\d{2}-\d{2}$/.test(b.due) ? b.due : ''; x.due_time = x.due && okTime(b.due_time) ? b.due_time : ''; } if (b.title != null && str(b.title, 300).trim()) x.title = str(b.title, 300).trim();
            if (b.reply != null && spv) { x.spvReply = str(b.reply, 2000); x.spvAt = now; }   // balasan / hasil review SPV
            x.updated_at = now; x.upd_by = nm(b.by); } }
        else if (op === 'task.del') D.tasks = D.tasks.filter(y => y.id !== b.id);
        else if (op === 'note.add') { const text = str(b.text, 3000).trim(); if (!text) err = 'Catatan kosong.'; else D.notes.unshift({ id: randomUUID(), by: nm(b.by), to: nm(b.to), text, at: now, pinned: false }); }
        else if (op === 'note.seen') { const x = D.notes.find(y => y.id === b.id); if (x) { x.seen = true; if (b.reply != null) { x.spvReply = str(b.reply, 2000); x.spvAt = now; } } }
        else if (op === 'note.pin') { const x = D.notes.find(y => y.id === b.id); if (x) x.pinned = !x.pinned; }
        else if (op === 'note.del') D.notes = D.notes.filter(y => y.id !== b.id);
        /* End-of-shift report: always goes to the SPV, plus any teammates picked for the next shift */
        else if (op === 'eos.add') { const text = str(b.text, 4000).trim(), by = nm(b.by), R = rosterOf(D, team).map(x => x.name);
          if (!text) err = 'Update harian kosong.'; else if (!by || by === 'SPV') err = 'Pilih nama kamu dulu.';
          else { D.eos = Array.isArray(D.eos) ? D.eos : []; const eid = randomUUID(), RR = rosterOf(D, team), nk = (RR.find(x => x.name === by) || {}).nick || by.split(' ')[0];
            const to = (Array.isArray(b.to) ? b.to : []).map(nm).filter(n => n && n !== by && R.includes(n)).slice(0, 12);
            /* 🤝 serah terima (@mention di kolom Hand Over) → langsung jadi task untuk orang itu; ✓ Done di task = handover selesai */
            const ho = (Array.isArray(b.ho) ? b.ho : []).map(h => ({ to: nm(h && h.to), text: str(h && h.text, 260).trim() })).filter(h => h.to && h.to !== by && R.includes(h.to) && h.text).slice(0, 12);
            const hoDue = /^\d{4}-\d{2}-\d{2}$/.test(b.ho_due || '') ? b.ho_due : '';
            /* hand-over lines without an @mention → one Team Task for the whole team */
            /* …but if the update is sent to specific people (Send To / @), the hand-over goes to each of them instead of the whole team */
            const hoTo = b.all ? [''] : (to.length ? to : ['']);
            (Array.isArray(b.hoAll) ? b.hoAll : []).map(x => str(x, 260).trim()).filter(Boolean).slice(0, 12).forEach(tx => hoTo.forEach(asg => D.tasks.unshift({ id: randomUUID(), title: str('🤝 Handover from ' + nk + ': ' + tx, 300), by, assignee: asg, due: hoDue, due_time: '', note: 'Auto-created from ' + nk + "'s daily update", status: 'NOT STARTED', at: now, updated_at: now, upd_by: by, eos: eid })));
            ho.forEach(h => { if (!to.includes(h.to)) to.push(h.to); D.tasks.unshift({ id: randomUUID(), title: str('🤝 Handover from ' + nk + ': ' + h.text, 300), by, assignee: h.to, due: hoDue, due_time: '', note: 'Auto-created from ' + nk + "'s daily update", status: 'NOT STARTED', at: now, updated_at: now, upd_by: by, eos: eid }); });
            D.eos.unshift({ id: eid, by, at: now, date: /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : now.slice(0, 10), shift: str(b.shift, 40),
            text, to, all: !!b.all, seen: false, ...(ho.length ? { ho: ho.map(h => h.to) } : {}) }); } }
        else if (op === 'eos.seen') { const x = (D.eos || []).find(y => y.id === b.id); if (x) { x.seen = true; const tx = str(b.reply, 2000).trim(); if (tx) (x.comments = Array.isArray(x.comments) ? x.comments : []).push({ id: randomUUID(), by: 'SPV', at: now, text: tx }); } }
        /* comments on a daily update — anyone in the team (or the SPV) */
        /* 💬 comments on tasks the SPV assigned to the team (Daily Task / Monthly) — kept per task id; @Putri → 'SPV' gets it in the 🔔 */
        else if (op === 'tc.add' || op === 'tc.upd' || op === 'tc.del') { const by = nm(b.by), tid = str(b.id, 60); D.tcm = D.tcm && typeof D.tcm === 'object' ? D.tcm : {};
          const L = Array.isArray(D.tcm[tid]) ? D.tcm[tid] : [], R3 = rosterOf(D, team).map(y => y.name), c = L.find(y => y.id === b.cid);
          if (!tid || !by) err = 'Pilih nama kamu dulu.';
          else if (op === 'tc.add') { const text = str(b.text, 2000).trim(); if (!text) err = 'Komentar kosong.';
            else { const to = (Array.isArray(b.to) ? b.to : []).map(nm).filter(n => n && n !== by && (n === 'SPV' || R3.includes(n))).slice(0, 12);
              D.tcm[tid] = L.concat({ id: randomUUID(), by, at: now, text, tt: str(b.tt, 160), asg: str(b.asg, 80), ...(to.length ? { to } : {}) }).slice(-80); } }
          else if (!c) err = 'Komentar tidak ditemukan.';
          else if (c.by !== by && !spv) err = 'Hanya bisa mengubah komentar sendiri.';
          else if (op === 'tc.upd') { const text = str(b.text, 2000).trim(); if (!text) err = 'Komentar kosong.'; else { c.text = text; c.editedAt = now; } }
          else D.tcm[tid] = L.filter(y => y.id !== b.cid);
          const ks = Object.keys(D.tcm); if (ks.length > 400) ks.sort((x, y) => String((D.tcm[x].slice(-1)[0] || {}).at).localeCompare(String((D.tcm[y].slice(-1)[0] || {}).at))).slice(0, ks.length - 400).forEach(k => delete D.tcm[k]); }
        else if (op === 'eos.cmt') { const x = (D.eos || []).find(y => y.id === b.id), text = str(b.text, 2000).trim(), by = nm(b.by);
          if (!x) err = 'Update tidak ditemukan.'; else if (!text) err = 'Komentar kosong.'; else if (!by) err = 'Pilih nama kamu dulu.';
          else { const R2 = rosterOf(D, team).map(y => y.name), cto = (Array.isArray(b.to) ? b.to : []).map(nm).filter(n => n && n !== by && R2.includes(n)).slice(0, 12);
            x.comments = (Array.isArray(x.comments) ? x.comments : []).concat({ id: randomUUID(), by, at: now, text, ...(cto.length ? { to: cto } : {}) }).slice(-60); if (by === 'SPV') x.seen = true; } }
        /* yang di-@mention menandai titipan / handover sudah ditangani → hilang dari "Handover for You" di dashboard-nya */
        else if (op === 'eos.ack') { const x = (D.eos || []).find(y => y.id === b.id), by = nm(b.by);
          if (!x) err = 'Update tidak ditemukan.'; else if (!by || !(x.to || []).includes(by)) err = 'Hanya yang di-mention yang bisa menandai.'; else { x.ack = { ...(x.ack && typeof x.ack === 'object' ? x.ack : {}), [by]: b.undo ? undefined : now };
            if (!b.undo) D.tasks.forEach(t => { if (t.eos === x.id && t.assignee === by && t.status !== 'DONE') { t.status = 'DONE'; t.doneAt = now; t.updated_at = now; t.upd_by = by; } }); } }
        else if (op === 'eos.del') { const x = (D.eos || []).find(y => y.id === b.id); if (x && (spv || x.by === nm(b.by))) D.eos = D.eos.filter(y => y.id !== b.id); }
        else if (op === 'presence') { const who = forWho || nm(b.by), st = String(b.status || ''); if (!who) err = 'Nama wajib.'; else if (!/^(work|break|meet|izin|sick|cuti)$/.test(st)) err = 'Status tidak valid.';
          else { D.presence[who] = { s: st, at: now, by: forWho ? 'SPV' : who }; for (const k of Object.keys(D.presence)) if (Date.now() - Date.parse(D.presence[k].at) > 864e5) delete D.presence[k]; } }   // status Virtual Office
        else return json(res, { error: 'bad-op' }, 400);
        if (err) return json(res, { error: 'invalid', detail: err }, 400);
        /* batasi ukuran: task DONE > 90 hari & notes > 300 dibuang */
        const cut = Date.now() - 90 * 864e5; D.tasks = D.tasks.filter(x => x.status !== 'DONE' || !x.doneAt || Date.parse(x.doneAt) > cut).slice(0, 500); D.notes = D.notes.slice(0, 300); if (Array.isArray(D.eos)) D.eos = D.eos.slice(0, 400);
        const r = must(await db().rpc('gx_doc_save', { p_key: key, p_data: D, p_revision: cur.revision }));
        if (!r || !r.conflict) return json(res, { board: D, revision: r.revision, canRoster: authed(req) || teamAuthed(req) });
      }
      return json(res, { error: 'busy', detail: 'Server sibuk, coba lagi.' }, 503);
    }
    /* ---------- Knowledge Base ← Notion ---------- */
    if (q.get('kb') != null) {
      const mode = q.get('kb'), KEY = 'kb-notion';
      const read = async () => { const row = must(await db().from('gx_docs').select('data,revision').eq('key', KEY).maybeSingle()); return { D: (row && row.data) || {}, rev: row ? row.revision : null }; };
      if (mode === 'search') { const { D } = await read(); return json(res, { hits: searchPages(D, String(q.get('q') || '').slice(0, 120)) }); }
      if (mode === 'page') { const { D } = await read(), pg = (D.pages || {})[nclean(q.get('id'))]; return pg ? json(res, { page: pg }) : json(res, { error: 'not-found' }, 404); }
      if (mode === 'notion') { const { D } = await read(), P = D.pages || {};
        return json(res, { configured: notionConfigured(), source: SOURCE(), root: D.root || ROOT(), syncedAt: D.syncedAt || null, remaining: (D.queue || []).length,
          pages: Object.fromEntries(Object.entries(P).map(([id, p]) => [id, { t: p.t, i: p.i, p: p.p, o: p.o || [], e: p.e, u: p.u, x: String(p.x || '').slice(0, 1500), n: (p.b || []).filter(b => b.t !== 'page' && !(b.t === 'p' && !(b.r || []).length)).length }])) }); }
      if (mode === 'sync') {
        if (!notionConfigured()) return json(res, { error: 'not-configured', detail: 'Link Notion (NOTION_PUBLIC_URL) tidak valid.' }, 400);
        const auto = q.get('auto') === '1', can = authed(req) || teamAuthed(req);
        let { D, rev } = await read();
        if (!can) { if (!auto) return json(res, { error: 'team-login-required' }, 401);
          const age = D.syncedAt ? Date.now() - Date.parse(D.syncedAt) : Infinity; if (age < 3 * 3600e3 && !(D.queue || []).length) return json(res, { done: true, skipped: true, syncedAt: D.syncedAt }); }
        try { const st = await syncStep(D, { full: q.get('full') === '1' && can });
          const r = must(await db().rpc('gx_doc_save', { p_key: KEY, p_data: D, p_revision: rev }));
          if (r && r.conflict) return json(res, { done: false, busy: true, remaining: (D.queue || []).length });
          return json(res, { ...st, syncedAt: D.syncedAt || null });
        } catch (e) { return json(res, { error: e.code || 'notion-error', detail: e.message }, e.status === 401 ? 400 : 502); }
      }
      return json(res, { error: 'bad-kb' }, 400);
    }

    /* ---------- Desk per orang (foto, tagline, template message) — gx_docs team-desk-hd / team-desk-am
       GET publik (dibaca tim) · POST butuh password tim / SPV. Jangan simpan data customer di template. */
    if (q.get('desk') != null) {
      const team = String(q.get('desk')).toUpperCase(); if (!TEAMS.includes(team)) return json(res, { error: 'bad-team' }, 400);
      const key = 'team-desk-' + team.toLowerCase(), mem = memberOf(req), can = authed(req) || teamAuthed(req);
      const read = async () => { const row = must(await db().from('gx_docs').select('data,revision').eq('key', key).maybeSingle()); const d = (row && row.data) || {};
        return { data: { desks: d.desks && typeof d.desks === 'object' && !Array.isArray(d.desks) ? d.desks : {} }, revision: row ? row.revision : null }; };
      if (req.method === 'GET') { const r = await read(); return json(res, { desk: r.data, revision: r.revision, canEdit: can, me: mem ? mem.name : null }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), op = str(b.op, 20), now = new Date().toISOString(), who = str(b.name, 60).replace(/\s+/g, ' ').trim();
      if (!can && !(mem && mem.name === who)) return json(res, { error: 'member-login-required', detail: mem ? 'Kamu hanya bisa mengubah desk milikmu sendiri.' : 'Login pakai nickname-mu untuk mengubah desk.' }, 401);
      if (!who) return json(res, { error: 'invalid', detail: 'Nama wajib.' }, 400);
      if (who === 'SPV' && !authed(req)) return json(res, { error: 'spv-login-required', detail: 'Desk SPV hanya bisa diubah SPV.' }, 401);
      for (let t = 0; t < 6; t++) {
        const cur = await read(), D = cur.data, me = D.desks[who] = D.desks[who] || { tpls: [] }; me.tpls = Array.isArray(me.tpls) ? me.tpls : [];
        let err = null;
        const tplIn = x => ({ title: str(x.title, 120).trim(), cat: str(x.cat, 40).trim(), text: str(x.text, 4000) });
        if (op === 'photo') { const ph = String(b.photo || ''); if (ph && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(ph)) err = 'Format foto tidak valid.'; else if (ph.length > 150000) err = 'Foto terlalu besar.'; else me.photo = ph; }
        else if (op === 'profile') { me.tagline = str(b.tagline, 80); me.emoji = str(b.emoji, 8); me.color = /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : (me.color || '');
          if (Array.isArray(b.props)) me.props = [...new Set(b.props.map(String).filter(x => /^(window|clock|shelf|lamp|coffee|plant|headset|cat|frame|sticky|books|trophy|duck)$/.test(x)))];
          const pick = (v, re) => re.test(String(v || '')) ? String(v) : undefined; const st = { dk: pick(b.dk, /^(oak|maple|walnut|cherry|white|grey|black|pink|lilac|sky|mint|sage|sunny|coral|navy)$/), ch: pick(b.ch, /^#[0-9a-f]{6}$/i), sc: pick(b.sc, /^(1|2|laptop)$/), sh: pick(b.sh, /^#[0-9a-f]{6}$/i) };
          for (const k in st) if (st[k] !== undefined) me[k] = st[k]; }
        else if (op === 'tpl.add') { const x = tplIn(b); if (!x.title || !x.text.trim()) err = 'Judul & isi template wajib.'; else if (me.tpls.length >= 200) err = 'Maks. 200 template per orang.'; else me.tpls.unshift({ id: randomUUID(), ...x, at: now, updated_at: now, uses: 0 }); }
        else if (op === 'tpl.upd') { const y = me.tpls.find(z => z.id === b.id); if (!y) err = 'Template tidak ditemukan.'; else { const x = tplIn(b); if (!x.title || !x.text.trim()) err = 'Judul & isi template wajib.'; else Object.assign(y, x, { updated_at: now }); } }
        else if (op === 'tpl.del') me.tpls = me.tpls.filter(z => z.id !== b.id);
        else if (op === 'tpl.use') { const y = me.tpls.find(z => z.id === b.id); if (y) y.uses = (y.uses || 0) + 1; }
        else if (op === 'tpl.pin') { const y = me.tpls.find(z => z.id === b.id); if (!y) err = 'Template tidak ditemukan.'; else y.pin = !!b.pin; }
        else if (op === 'tpl.order') { const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).slice(0, 300); me.tpls.forEach(t => { const i = ids.indexOf(t.id); t.ord = i >= 0 ? i : 1000 + (t.ord || 0); }); }   /* urutan manual (tekan & geser) */
        else return json(res, { error: 'bad-op' }, 400);
        if (err) return json(res, { error: 'invalid', detail: err }, 400);
        if (Object.keys(D.desks).length > 60) return json(res, { error: 'invalid', detail: 'Terlalu banyak desk.' }, 400);
        const r = must(await db().rpc('gx_doc_save', { p_key: key, p_data: D, p_revision: cur.revision }));
        if (!r || !r.conflict) return json(res, { desk: D, revision: r.revision, canEdit: can, me: mem ? mem.name : null });
      }
      return json(res, { error: 'busy', detail: 'Server sibuk, coba lagi.' }, 503);
    }

    /* ---------- Dashboard VIP: 4 sub-dashboard (Masterlist VIP, Masterlist Intracity, Billing Reminder 25, DIA Outstanding)
       — tim (GX_TEAM_PASSWORD) atau SPV. Data di gx_docs; sync = server mengambil .xlsx dari Google Sheets ("Anyone with the link"). ---------- */
    /* ---------- shift schedule (synced from CSO Workspace by the SPV, read by the team dashboards) ---------- */
    /* ---------- GX Live Sync (relay dari tab CSO Workspace yang terbuka) ----------
       Kunci relay hanya bisa menulis status PC/break & jadwal shift; dibuat/diganti oleh SPV. Password/token CSO tidak pernah disimpan. */
    const CSO_ORIGIN = 'https://cso-workspace.dps.globalxtreme.net';
    const relayOk = async k => { if (!k || String(k).length < 20) return false; const { d } = await docOf('relay-key'); return !!(d && d.key && d.key === String(k)); };
    if ((q.get('pc') != null || q.get('shift') != null) && req.headers.origin === CSO_ORIGIN) { res.setHeader('access-control-allow-origin', CSO_ORIGIN); res.setHeader('vary', 'origin'); }
    if (req.method === 'OPTIONS' && (q.get('pc') != null || q.get('shift') != null)) { res.setHeader('access-control-allow-methods', 'GET,POST'); res.setHeader('access-control-allow-headers', 'content-type'); res.statusCode = 204; return res.end(); }
    if (q.get('pc') != null) {
      const KEY = 'pcroom-live';
      if (req.method === 'GET') {
        if (q.get('pc') === 'key') { if (!authed(req)) return json(res, { error: 'spv-login-required' }, 401);
          let { d } = await docOf('relay-key'); if (!d || !d.key || q.get('reset') === '1') { const key = randomUUID().replace(/-/g, '') + randomUUID().replace(/-/g, '').slice(0, 8); await saveDoc('relay-key', x => { x.key = key; x.at = new Date().toISOString(); }); d = { key }; }
          return json(res, { key: d.key }); }
        /* one-click ↻ Sync: the open GX Live Sync tab asks every few seconds whether the SPV pressed Sync */
        if (q.get('pc') === 'want') { const { d } = await docOf(KEY); return json(res, { want: !!(d && d.shiftReq && Date.now() - Date.parse(d.shiftReq) < 10 * 6e4) }); }
        const { d } = await docOf(KEY); return json(res, { pc: d && d.people ? { people: d.people, at: d.at || null } : null });
      }
      if (req.method === 'POST' && q.get('pc') === 'req') { if (!authed(req)) return json(res, { error: 'spv-login-required' }, 401);
        const now = new Date().toISOString(); let at = null; await saveDoc(KEY, d => { d.shiftReq = now; at = d.at || null; });
        return json(res, { ok: true, req: now, live: !!(at && Date.now() - Date.parse(at) < 3 * 6e4), liveAt: at }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req);
      if (!authed(req) && !(await relayOk(b.key))) return json(res, { error: 'no-access', detail: 'Kunci GX Live Sync tidak valid — ambil bookmark baru di /shift-sync.' }, 401);
      const people = {}; (Array.isArray(b.people) ? b.people : []).slice(0, 80).forEach(x => { const n = str(x && x.name, 80).trim(); if (!n || !['pc', 'break', 'out', 'none'].includes(x.s)) return;
        people[n] = { s: x.s, nick: str(x.nick, 40), team: x.team === 'AM' ? 'AM' : 'HD', since: /^\d{4}-\d{2}-\d{2}T/.test(x.since || '') ? String(x.since).slice(0, 30) : null, pc: str(x.pc, 30) }; });
      const now = new Date().toISOString(); await saveDoc(KEY, d => { d.people = people; d.at = now; d.shiftReq = d.shiftReq || null; });
      return json(res, { ok: true, at: now, n: Object.keys(people).length });
    }
    /* 🔄 versi deploy — dipakai gx-nav.js untuk memberi tahu tim kalau dashboard baru diperbarui (minta refresh) */
    if (req.method === 'GET' && q.get('ver') != null) { res.setHeader('cache-control', 'no-store'); return json(res, { v: process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_URL || process.env.VERCEL_GIT_COMMIT_SHA || 'local' }); }
    /* 📄 Customer Visit Report history — saved per CID, editable, auto-deleted after 7 days (team members / SPV only) */
    /* 📒 personal notes + calendar — private per person (member session = own notes; SPV session = SPV notes) */
    if (q.get('pnote') != null) {
      const mv = memberOf(req), who = mv ? (mv.team || 'T') + '-' + mv.name : authed(req) ? 'SPV' : '';
      if (!who) return json(res, { error: 'login-required', detail: 'Log in with your own name + member password to use your personal notes.' }, 401);
      const KEY = 'pnote-' + String(who).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80);
      if (req.method === 'GET') { const { d } = await docOf(KEY); return json(res, { who: mv ? mv.name : 'SPV', notes: d && d.notes && typeof d.notes === 'object' ? d.notes : {} }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), day = String(b.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(day) && day !== 'pad') return json(res, { error: 'bad-date' }, 400);
      const text = str(b.text, 8000); let out;
      await saveDoc(KEY, d => { d.notes = d.notes && typeof d.notes === 'object' ? d.notes : {}; if (text.trim()) d.notes[day] = { t: text, at: new Date().toISOString() }; else delete d.notes[day];
        const ks = Object.keys(d.notes).sort(); while (ks.length > 800) delete d.notes[ks.shift()]; out = d.notes; });
      return json(res, { ok: true, notes: out });
    }
    /* 🏢 Org chart CS Division + foto (disalin dari CSO Workspace › Organizational Chart) — hanya untuk yang login (tim / anggota / SPV); simpan = SPV */
    if (q.get('orgchart') != null) {
      if (!authed(req) && !teamAuthed(req) && !memberOf(req)) return json(res, { error: 'login-required', detail: 'Login dulu di dashboard tim untuk melihat org chart.' }, 401);
      if (req.method === 'GET') { const { d } = await docOf('org-chart'); return json(res, { org: d && d.org ? d.org : null, heads: d && d.heads && typeof d.heads === 'object' ? d.heads : {} }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      if (!authed(req)) return json(res, { error: 'spv-only' }, 403);
      const b = await readJson(req), o = b && b.org;
      if (b && b.head && typeof b.head === 'object') {   // 📸 foto Head Division (materi Divisi GX) — upload SPV, key = nama head
        const nm = str(b.head.name, 80).trim(), ph = String(b.head.photo || ''); if (!nm) return json(res, { error: 'bad-name' }, 400);
        if (ph && !(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(ph) && ph.length < 60000)) return json(res, { error: 'bad-photo', detail: 'Foto tidak valid / terlalu besar.' }, 400);
        let heads = {}; await saveDoc('org-chart', d => { d.heads = d.heads && typeof d.heads === 'object' ? d.heads : {}; if (ph) d.heads[nm] = ph; else delete d.heads[nm]; const ks = Object.keys(d.heads); while (ks.length > 60) delete d.heads[ks.shift()]; heads = d.heads; });
        return json(res, { ok: true, heads });
      }
      const P = x => x && typeof x === 'object' ? { name: str(x.name, 80), nick: str(x.nick, 40), role: str(x.role, 60), photo: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(x.photo || '')) && String(x.photo).length < 40000 ? String(x.photo) : '' } : null;
      if (!o || !o.head || !Array.isArray(o.cols)) return json(res, { error: 'bad-org' }, 400);
      const org = { updatedAt: new Date().toISOString(), source: str(o.source, 80), head: P(o.head), cols: o.cols.slice(0, 20).map(c => ({ sup: P(c.sup), teams: (Array.isArray(c.teams) ? c.teams : []).slice(0, 20).map(t => ({ name: str(t.name, 60), members: (Array.isArray(t.members) ? t.members : []).slice(0, 80).map(P) })) })) };
      await saveDoc('org-chart', d => { d.org = org; });
      return json(res, { ok: true, org });
    }
    if (q.get('visit') != null) {
      const KEY = 'visit-history', mv = memberOf(req); if (!authed(req) && !teamAuthed(req) && !mv) return json(res, { error: 'login-required', detail: 'Login dulu (nama + password anggota) untuk memakai History.' }, 401);
      const cut = Date.now() - 7 * 864e5, live = L => (Array.isArray(L) ? L : []).filter(x => Date.parse(x.updated_at || x.at || 0) > cut);
      const cidKey = v => String(v || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(0, 40);
      if (req.method === 'GET') { const { d } = await docOf(KEY); return json(res, { items: live(d && d.items).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))) }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), now = new Date().toISOString(), cid = cidKey(b.cid), by = mv ? mv.name : authed(req) ? 'SPV' : str(b.by, 80);
      if (b.op === 'import') {   // 🔄 sync dari CSO Workspace (SPV): laporan tim yang dibuat di CSO ikut masuk History
        const L0 = (Array.isArray(b.items) ? b.items : []).slice(0, 200).map(x => ({ cid: cidKey(x.cid), cidRaw: str(x.cid, 60), F: x.F && typeof x.F === 'object' && JSON.stringify(x.F).length < 30000 ? x.F : null, style: str(x.style, 20), lang: str(x.lang, 4), mask: true, prep: str(x.by, 80), by: str(x.by, 80), at: str(x.at, 40), updated_at: str(x.updated_at || x.at, 40), upd_by: str(x.by, 80), src: 'cso', ext: str(x.ext, 60) })).filter(x => x.cid && x.F && Date.parse(x.updated_at) > cut);
        let added = 0; await saveDoc(KEY, d => { const L = live(d.items); L0.forEach(x => { const o = L.find(y => y.cid === x.cid); if (o && String(o.updated_at) >= x.updated_at) return; if (o) L.splice(L.indexOf(o), 1); L.push(x); added++; });
          d.items = L.sort((a, c) => String(c.updated_at).localeCompare(String(a.updated_at))).slice(0, 300); });
        return json(res, { ok: true, added });
      }
      if (!cid) return json(res, { error: 'cid-required', detail: 'Isi Circuit ID (CID) dulu.' }, 400);
      if (b.op === 'del') { await saveDoc(KEY, d => { d.items = live(d.items).filter(x => x.cid !== cid); }); return json(res, { ok: true }); }
      const F = b.F && typeof b.F === 'object' ? b.F : null; if (!F) return json(res, { error: 'bad' }, 400);
      if (JSON.stringify(F).length > 30000) return json(res, { error: 'too-large' }, 413);
      let item = null;
      await saveDoc(KEY, d => { const L = live(d.items), x = L.find(y => y.cid === cid);
        item = { cid, cidRaw: str(b.cid, 60), F, style: str(b.style, 20), lang: str(b.lang, 4), mask: b.mask !== false, prep: str(b.prep, 80), by: x ? x.by : by, at: x ? x.at : now, updated_at: now, upd_by: by };
        d.items = [item, ...L.filter(y => y.cid !== cid)].slice(0, 300); });
      return json(res, { ok: true, item });
    }
    /* 🤖 AI Report — salinan read-only dari CSO Workspace (?tab=aireport), disinkron oleh scheduled task */
    if (q.get('aireport') != null) {
      const KEY = 'ai-report-cso', mv = memberOf(req); if (!authed(req) && !teamAuthed(req) && !mv) return json(res, { error: 'login-required', detail: 'Login dulu untuk melihat AI Report.' }, 401);
      if (req.method === 'GET') { const { d } = await docOf(KEY); return json(res, { items: d && Array.isArray(d.items) ? d.items : [], syncedAt: d && d.syncedAt || null }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req); if (b.op !== 'import' || !Array.isArray(b.items)) return json(res, { error: 'bad' }, 400);
      const L = b.items.slice(0, 500).map(x => ({ code: str(x.code, 30), report_no: Number(x.report_no) || 0, created_at: str(x.created_at, 40), last_activity_at: str(x.last_activity_at, 40), status: str(x.status, 30), category: str(x.category, 30), category_note: str(x.category_note, 200), issue: str(x.issue, 6000), feedback: str(x.feedback, 6000), reporter: str(x.reporter, 80), division: str(x.division, 80), location_id: str(x.location_id, 120), source: str(x.source, 20), same_count: Number(x.same_count) || 0, photo_count: Number(x.photo_count) || 0 })).filter(x => x.code);
      if (!L.length) return json(res, { error: 'no-data' }, 400);
      L.sort((a, c) => String(c.created_at).localeCompare(String(a.created_at)) || c.report_no - a.report_no);
      await saveDoc(KEY, d => { d.items = L; d.syncedAt = new Date().toISOString(); });
      return json(res, { ok: true, count: L.length });
    }
    /* 📑 RFO Report history — 7 hari, bersama tim (dashboard AM); isi field RFO tanpa foto */
    if (q.get('rfo') != null) {
      const KEY = 'rfo-history', mv = memberOf(req); if (!authed(req) && !teamAuthed(req) && !mv) return json(res, { error: 'login-required', detail: 'Login dulu (nama + password anggota) untuk memakai History.' }, 401);
      const cut = Date.now() - 7 * 864e5, live = L => (Array.isArray(L) ? L : []).filter(x => Date.parse(x.updated_at || x.at || 0) > cut);
      if (req.method === 'GET') { const { d } = await docOf(KEY); return json(res, { items: live(d && d.items).sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))) }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), now = new Date().toISOString(), id = String(b.id || '').replace(/[^0-9A-Za-z-]/g, '').slice(0, 60), by = mv ? mv.name : authed(req) ? 'SPV' : str(b.by, 80);
      if (!id) return json(res, { error: 'id-required' }, 400);
      if (b.op === 'del') { await saveDoc(KEY, d => { d.items = live(d.items).filter(x => x.id !== id); }); return json(res, { ok: true }); }
      const F = b.F && typeof b.F === 'object' ? b.F : null; if (!F) return json(res, { error: 'bad' }, 400);
      if (JSON.stringify(F).length > 20000) return json(res, { error: 'too-large' }, 413);
      let item = null;
      await saveDoc(KEY, d => { const L = live(d.items), x = L.find(y => y.id === id);
        item = { id, F, lang: str(b.lang, 4), design: str(b.design, 20), mask: b.mask !== false, nk: str(b.nk, 20), res: !!b.res, prep: str(b.prep, 80), by: x ? x.by : by, at: x ? x.at : now, updated_at: now, upd_by: by };
        d.items = [item, ...L.filter(y => y.id !== id)].slice(0, 300); });
      return json(res, { ok: true, item });
    }
    if (q.get('shift') != null) {
      const KEY = 'team-shift-schedule';
      if (req.method === 'GET') { const { d } = await docOf(KEY); const cl = n => String(n || '').replace(/\s*[●•·].*$/, '').trim(); if (d && d.months) Object.values(d.months).forEach(m => ['HD', 'AM'].forEach(t => Array.isArray(m && m[t]) && m[t].forEach(x => { if (x) x.name = cl(x.name); }))); return json(res, { shift: d && d.months ? { months: d.months, codes: d.codes || {}, updatedAt: d.updatedAt || null, changes: Array.isArray(d.changes) ? d.changes : [] } : null }); }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), now = new Date().toISOString();
      if (!authed(req) && !(await relayOk(b.key))) return json(res, { error: 'spv-login-required', detail: 'Login sebagai SPV untuk sync jadwal.' }, 401);
      const months = (Array.isArray(b.months) ? b.months : []).filter(m => m && /^\d{4}-\d{2}$/.test(m.month)).slice(0, 3);
      if (!months.length) return json(res, { error: 'no-data', detail: 'Tidak ada data jadwal.' }, 400);
      const person = p => { const days = {}; Object.entries((p && p.days) || {}).forEach(([k, v]) => { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) days[k] = str(v, 8); }); return { name: str(p && p.name, 120).replace(/\s*[●•·].*$/, '').trim().slice(0, 80), nick: str(p && p.nick, 30), days }; };
      const codes = {}; Object.entries(b.codes || {}).slice(0, 80).forEach(([k, v]) => { codes[str(k, 8)] = { label: str(v && v.label, 40), time: str(v && v.time, 20), type: str(v && v.type, 10), bg: /^#[0-9a-f]{3,8}$/i.test(v && v.bg) ? v.bg : '', fg: /^#[0-9a-f]{3,8}$/i.test(v && v.fg) ? v.fg : '' }; });
      let fresh = [];
      await saveDoc(KEY, d => { const old = d.months && typeof d.months === 'object' ? d.months : {}, today = new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); fresh = [];
        /* 🔔 what changed since the last sync (shown in the bell & on /shift-sync): per person per day, today onwards; a month seen for the first time = "schedule published" */
        months.forEach(m => { const o = old[m.month]; if (!o) { fresh.push({ id: randomUUID(), at: now, kind: 'month', month: m.month }); return; }
          ['HD', 'AM'].forEach(tm => { const N = (m.teams && Array.isArray(m.teams[tm]) ? m.teams[tm] : []).map(person), O = Array.isArray(o[tm]) ? o[tm] : [];
            N.forEach(p => { const q = O.find(x => x.name === p.name), dates = new Set([...Object.keys(p.days), ...Object.keys((q && q.days) || {})]);
              [...dates].sort().forEach(dt => { if (dt < today) return; const a = (q && q.days[dt]) || '', b = p.days[dt] || ''; if (q && a !== b) fresh.push({ id: randomUUID(), at: now, team: tm, name: p.name, nick: p.nick, date: dt, from: a, to: b }); }); }); }); });
        const lim = Date.now() - 14 * 864e5; d.changes = fresh.slice(0, 150).concat((Array.isArray(d.changes) ? d.changes : []).filter(c => Date.parse(c.at) > lim)).slice(0, 300);
        d.months = {};   // keep only the active month(s) just synced
        months.forEach(m => { d.months[m.month] = { HD: (m.teams && Array.isArray(m.teams.HD) ? m.teams.HD : []).slice(0, 40).map(person), AM: (m.teams && Array.isArray(m.teams.AM) ? m.teams.AM : []).slice(0, 40).map(person), syncedAt: now }; });
        d.codes = codes; d.updatedAt = now; });
      await saveDoc('pcroom-live', d => { d.shiftReq = null; }).catch(() => {});   // a pending ↻ Sync request is now done
      return json(res, { ok: true, months: months.map(m => m.month), updatedAt: now, changes: fresh.slice(0, 150) });
    }
    /* ---------- Meetings · MoM (SPV only) ----------
       mom-notes   { meetings:[{id,date,title,blocks}], at, src }   ← Notulen Google Docs (synced via /mom-sync)
       mom-state   { items:{key:{s,todo,at}}, ai:{key:{s,pic,why,due}}, aiUntil }   ← SPV decisions / Claude triage
       GET ?mom=1 → all · GET ?mom=sum → counts for the To-Do strip · POST ?mom=1 { op:notes|set|ai } */
    if (q.get('mom') != null) {
      /* 👀 read-only viewer link: GET ?mom=view&k=KEY (key lives in mom-state.viewKey, SPV can reset it) */
      if (q.get('mom') === 'view') {
        const k = String(q.get('k') || ''), [n, st] = await Promise.all([docOf('mom-notes'), docOf('mom-state')]);
        if (!k || k.length < 16 || !st.d || !st.d.viewKey || k !== st.d.viewKey) return json(res, { error: 'invalid-link', detail: 'This viewer link is not valid (anymore). Ask Putri Izza for the latest link.' }, 403);
        const vstate = d => { const it = d.items && typeof d.items === 'object' ? d.items : {}, items = {}; Object.keys(it).forEach(x => { if (it[x] && it[x].s) items[x] = { s: it[x].s, ...(it[x].vby ? { vby: it[x].vby } : {}) }; });
          return { items, ai: d.ai && typeof d.ai === 'object' ? d.ai : {}, aiAt: d.aiAt || null }; };
        if (req.method === 'GET') return json(res, { notes: n.d.meetings ? { meetings: n.d.meetings, at: n.d.at || null } : null, state: vstate(st.d), viewer: true });
        if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
        /* viewer can only tick done / reopen a line (no To-Do, no info, no sync) */
        const b = await readJson(req), okKey = x => typeof x === 'string' && /^(x-)?[a-z0-9-]{3,48}:[a-z0-9]{1,9}$/.test(x);
        if (b.op !== 'set' || !okKey(b.key) || !['done', 'follow'].includes(b.s)) return json(res, { error: 'bad-request' }, 400);
        const by = str(b.by, 40).trim() || 'Viewer', now = new Date().toISOString(); let out;
        await saveDoc('mom-state', d => { if (d.viewKey !== k) return false; d.items = d.items || {}; const cur = d.items[b.key] || {};
          d.items[b.key] = { ...cur, s: b.s, at: now, vby: b.s === 'done' ? by : undefined }; if (!d.items[b.key].vby) delete d.items[b.key].vby; out = vstate(d); });
        if (!out) return json(res, { error: 'invalid-link' }, 403);
        return json(res, { ok: true, state: out });
      }
      if (!authed(req)) return json(res, { error: 'login-required', detail: 'Log in as SPV first (/spv).' }, 401);
      const M = globalThis.GXMOMP, okKey = k => typeof k === 'string' && /^(x-)?[a-z0-9-]{3,48}:[a-z0-9]{1,9}$/.test(k), ST3 = ['follow', 'done', 'info'];
      const stateOf = d => ({ items: d.items && typeof d.items === 'object' ? d.items : {}, ai: d.ai && typeof d.ai === 'object' ? d.ai : {}, aiUntil: d.aiUntil || null, aiAt: d.aiAt || null });
      if (req.method === 'GET') {
        const [n, st] = await Promise.all([docOf('mom-notes'), docOf('mom-state')]);
        const state = stateOf(st.d);
        if (q.get('mom') === 'sum') {
          const since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10); let open = 0;
          const pend = m => (m.blocks || []).filter(b => { const k = M.keyOf(m.id, b.x), s = (state.items[k] && state.items[k].s) || (state.ai[k] && state.ai[k].s) || M.classify(b); return s === 'follow'; }).length;
          (n.d.meetings || []).filter(m => m.date && m.date >= since).forEach(m => { open += pend(m); });
          const byDate = (n.d.meetings || []).filter(m => m.date).sort((a, b) => b.date.localeCompare(a.date)), last = byDate[0];
          const last3 = byDate.slice(0, 3).map(m => ({ id: m.id, date: m.date, title: m.title, open: pend(m) }));
          return json(res, { open, last3, last: last ? { id: last.id, date: last.date, title: last.title } : null, notesAt: n.d.at || null });
        }
        let viewKey = st.d && st.d.viewKey; if (!viewKey) { viewKey = randomUUID().replace(/-/g, '').slice(0, 24); await saveDoc('mom-state', d => { if (!d.viewKey) d.viewKey = viewKey; else viewKey = d.viewKey; }); }
        return json(res, { notes: n.d.meetings ? { meetings: n.d.meetings, at: n.d.at || null, src: n.d.src || null } : null, state, viewKey });
      }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), now = new Date().toISOString();
      if (b.op === 'viewkey.reset') { const key = randomUUID().replace(/-/g, '').slice(0, 24); await saveDoc('mom-state', d => { d.viewKey = key; }); return json(res, { ok: true, viewKey: key }); }
      if (b.op === 'notes') {
        const T = ['h', 'p', 'li', 'tr'];
        const meetings = (Array.isArray(b.meetings) ? b.meetings : []).slice(0, 800).map(m => ({ id: str(m && m.id, 48), date: /^\d{4}-\d{2}-\d{2}$/.test(m && m.date || '') ? m.date : null, title: str(m && m.title, 120),
          blocks: (Array.isArray(m && m.blocks) ? m.blocks : []).slice(0, 600).filter(x => x && T.includes(x.t) && x.x).map(x => { const o = { t: x.t, x: str(x.x, 2000) }; if (x.l > 0) o.l = Math.min(6, Math.round(+x.l) || 0); if (Array.isArray(x.c) && x.c.length) o.c = x.c.slice(0, 6).map(c => str(c, 600)); return o; }) }))
          .filter(m => /^(x-)?[a-z0-9-]{3,48}$/.test(m.id) && m.title);
        if (!meetings.length) return json(res, { error: 'no-data', detail: 'No meetings found in the notulen.' }, 400);
        await saveDoc('mom-notes', d => { d.meetings = meetings; d.at = now; d.src = { doc: str(b.src && b.src.doc, 80), title: str(b.src && b.src.title, 160) }; });
        return json(res, { ok: true, at: now, n: meetings.length, blocks: meetings.reduce((a, m) => a + m.blocks.length, 0) });
      }
      if (b.op === 'set') {
        if (!okKey(b.key)) return json(res, { error: 'bad-key' }, 400);
        const s = ST3.includes(b.s) ? b.s : '', todo = /^[A-Za-z0-9-]{1,40}$/.test(String(b.todo == null ? '' : b.todo)) ? String(b.todo) : undefined; let out;
        await saveDoc('mom-state', d => { d.items = d.items || {}; const cur = d.items[b.key] || {};
          const nx = { ...cur, at: now }; if (b.s !== undefined) { if (s) nx.s = s; else delete nx.s; } if (todo !== undefined) nx.todo = todo; if (b.todo === null) delete nx.todo;
          if (!nx.s && !nx.todo) delete d.items[b.key]; else d.items[b.key] = nx; out = stateOf(d); });
        return json(res, { ok: true, state: out });
      }
      if (b.op === 'ai') {   // Claude triage of the newest meetings (scheduled Tue/Sat sync)
        let out; const list = (Array.isArray(b.items) ? b.items : []).slice(0, 1500).filter(x => x && okKey(x.key) && ST3.includes(x.s));
        await saveDoc('mom-state', d => { d.ai = d.ai || {}; list.forEach(x => { d.ai[x.key] = { s: x.s, pic: str(x.pic, 60), why: str(x.why, 240), due: /^\d{4}-\d{2}-\d{2}$/.test(x.due || '') ? x.due : '' }; });
          if (/^\d{4}-\d{2}-\d{2}$/.test(b.until || '')) d.aiUntil = b.until; d.aiAt = now; out = stateOf(d); });
        return json(res, { ok: true, n: list.length, state: out });
      }
      return json(res, { error: 'bad-op' }, 400);
    }
    /* ---------- Change Requests (GX Connect tickets for the software team) ----------
       doc cr-board { key, title, to, tickets:[{id,no,status,title,body,imgs[],comments[]}] }, images in cr-img-<id>.
       SPV edits everything; whoever holds the viewer key (?k=) must join with a name, then can read, comment (with images) and edit/delete their own comments.
       Viewer identity = random browser id (vid) — never returned to others; comments carry mine:true for their author. */
    if (q.get('cr') != null) {
      const CRKEY = { gx: 'cr-board', tmrw: 'cr-board-tmrw', gxone: 'cr-board-gxone' }, BID = CRKEY[q.get('cr')] ? q.get('cr') : 'gx', CRK = CRKEY[BID], spv = authed(req), k = String(q.get('k') || ''), okVid = v => /^[a-z0-9]{16,40}$/.test(String(v || ''));
      const DEF_T = { gx: 'GX Connect Improvement', tmrw: 'TMRW Labs Improvement', gxone: 'GX One Improvement' }[BID];
      /* statuses follow the to-do list: Not Started / In Progress / Hold / Done (old SOLVED → DONE, PLAN → NOT_STARTED) */
      const ST4 = ['NOT_STARTED', 'PROGRESS', 'HOLD', 'DONE'], PRI = ['HIGH', 'NORMAL', 'LOW'];
      const normT = t => { if (t.status === 'SOLVED') t.status = 'DONE'; if (t.status === 'PLAN') t.status = 'NOT_STARTED'; if (!ST4.includes(t.status)) t.status = 'NOT_STARTED'; if (!PRI.includes(t.priority)) t.priority = 'NORMAL'; return t; };
      const { d: CB } = await docOf(CRK); const hasKey = !!(CB && CB.key && k && k.length >= 16 && k === CB.key);
      if (!spv && !hasKey) return json(res, { error: 'no-access', detail: 'Link viewer tidak valid.' }, 403);
      const pub = (D, vid) => { const o = { ...D, board: BID, title: (D && D.title) || DEF_T, tickets: ((D && D.tickets) || []).map(normT).map(t => ({ ...t, comments: (t.comments || []).map(c => { const { vid: cv, ...r } = c; r.mine = spv ? !!c.spv : !!(vid && cv && cv === vid); return r; }) })),
        viewers: ((D && D.viewers) || []).map(x => ({ name: x.name, at: x.at, last: x.last })) }; if (!spv) delete o.key; return o; };
      if (req.method === 'GET') {
        const img = q.get('img');
        if (img) { if (!/^i[a-z0-9]{1,20}$/.test(img) || (!spv && !(CB.tickets || []).some(t => (t.imgs || []).includes(img) || (t.comments || []).some(c => (c.imgs || []).includes(img))))) return json(res, { error: 'not-found' }, 404);
          const { d } = await docOf('cr-img-' + img); if (!d || !d.data) return json(res, { error: 'not-found' }, 404); res.setHeader('cache-control', 'private, max-age=86400'); return json(res, { data: d.data, w: d.w, h: d.h }); }
        return json(res, { board: pub(CB || {}, okVid(q.get('v')) ? q.get('v') : ''), spv });
      }
      if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
      const b = await readJson(req), op = b.op, now = new Date().toISOString(), vid = okVid(b.vid) ? b.vid : '';
      if (!spv && !['join', 'comment', 'cmt.upd', 'cmt.del', 'img.add'].includes(op)) return json(res, { error: 'spv-login-required', detail: 'Viewers can only comment.' }, 401);
      if (!spv && !vid) return json(res, { error: 'join-required', detail: 'Please join with your name first.' }, 401);
      if (op === 'img.add') {   // SPV uploads a screenshot (already resized in the browser)
        const data = String(b.data || ''); if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(data) || data.length > 1600000) return json(res, { error: 'bad-image', detail: 'Gambar tidak valid / terlalu besar.' }, 400);
        const id = 'i' + randomUUID().replace(/-/g, '').slice(0, 12);
        await saveDoc('cr-img-' + id, d => { d.data = data; d.w = +b.w || 0; d.h = +b.h || 0; d.at = now; }); return json(res, { ok: true, id });
      }
      /* SPV: move a ticket (with its comments & screenshots) to another board · one-time: GX One requests on GX Connect → GX One Improvement */
      if (op === 'ticket.move' || op === 'migrate.gxone') {
        const to = op === 'migrate.gxone' ? 'gxone' : String(b.to || ''); if (!CRKEY[to] || to === BID) return json(res, { error: 'bad-request', detail: 'Pilih board tujuan.' }, 400);
        const isOne = t => /^\s*gx\s*-?\s*one\s+request/i.test(String(t.title || ''));   // only tickets titled "GX One Request…"
        let moved = [];
        await saveDoc(CRK, D => { D.tickets = Array.isArray(D.tickets) ? D.tickets : [];
          if (op === 'migrate.gxone') { if (BID !== 'gx' || D.gxoneMoved) return false; moved = D.tickets.filter(isOne); D.gxoneMoved = now; }
          else moved = D.tickets.filter(t => t.id === b.id);
          const ids = new Set(moved.map(t => t.id)); D.tickets = D.tickets.filter(t => !ids.has(t.id)); D.updatedAt = now; });
        if (moved.length) await saveDoc(CRKEY[to], D => { D.tickets = Array.isArray(D.tickets) ? D.tickets : []; if (!D.key) D.key = randomUUID().replace(/-/g, '').slice(0, 24); if (!D.title) D.title = { gx: 'GX Connect Improvement', tmrw: 'TMRW Labs Improvement', gxone: 'GX One Improvement' }[to];
          let no = D.tickets.reduce((a, t) => Math.max(a, +t.no || 0), 0); moved.forEach(t => { D.tickets.push({ ...t, no: ++no, movedFrom: BID, movedAt: now, updated_at: now }); }); D.updatedAt = now; });
        const { d: NB2 } = await docOf(CRK); return json(res, { ok: true, moved: moved.length, board: pub(NB2 || {}, vid) });
      }
      let err = '', out = null, NB = null;
      await saveDoc(CRK, D => { NB = D;
        D.tickets = Array.isArray(D.tickets) ? D.tickets : []; if (!D.key) D.key = randomUUID().replace(/-/g, '').slice(0, 24); if (!D.title) D.title = DEF_T; D.tickets.forEach(normT);
        const T = D.tickets.find(t => t.id === b.id);
        const imgs = a => (Array.isArray(a) ? a : []).filter(x => /^i[a-z0-9]{1,20}$/.test(x)).slice(0, 20);
        const join = nm => { D.viewers = Array.isArray(D.viewers) ? D.viewers : []; let x = D.viewers.find(y => y.vid === vid); if (!x) { x = { vid, name: nm, at: now }; D.viewers.push(x); D.viewers = D.viewers.slice(-100); } x.name = nm; x.last = now; };
        const cmt = () => T && (T.comments || []).find(c => c.id === b.cid), own = c => spv || (c && c.vid && c.vid === vid);
        if (op === 'join') { const nm = str(b.by, 60).trim(); if (!nm || spv) { err = 'Name is required.'; return false; } join(nm); out = { name: nm }; }
        else if (op === 'comment') { if (!T) { err = 'Tiket tidak ditemukan.'; return false; } const text = str(b.text, 3000).trim(), by = spv ? 'Putri Izza' : str(b.by, 60).trim(), im = imgs(b.imgs).slice(0, 8);
          if ((!text && !im.length) || !by) { err = 'Name and a comment (or image) are required.'; return false; }
          if (!spv) join(by);
          (T.comments = T.comments || []).push(out = { id: 'm' + randomUUID().replace(/-/g, '').slice(0, 10), by, text, at: now, spv: !!spv, ...(im.length ? { imgs: im } : {}), ...(spv ? {} : { vid }) }); T.comments = T.comments.slice(-200); T.updated_at = now; }
        else if (op === 'cmt.upd') { const c = cmt(); if (!c) { err = 'Comment not found.'; return false; } if (!own(c)) { err = 'You can only edit your own comments.'; return false; }
          const text = b.text != null ? str(b.text, 3000).trim() : c.text, im = b.imgs != null ? imgs(b.imgs).slice(0, 8) : (c.imgs || []);
          if (!text && !im.length) { err = 'A comment cannot be empty.'; return false; } c.text = text; if (im.length) c.imgs = im; else delete c.imgs; c.editedAt = now; T.updated_at = now; out = c; }
        else if (op === 'ticket.add') { const title = str(b.title, 200).trim(); if (!title) { err = 'Judul wajib diisi.'; return false; }
          const no = D.tickets.reduce((a, t) => Math.max(a, +t.no || 0), 0) + 1;
          D.tickets.push(out = { id: 'c' + randomUUID().replace(/-/g, '').slice(0, 10), no, status: ST4.includes(b.status) ? b.status : 'NOT_STARTED', priority: PRI.includes(b.priority) ? b.priority : 'NORMAL', title, body: str(b.body, 8000), imgs: imgs(b.imgs), comments: [], at: now, updated_at: now }); }
        else if (op === 'ticket.upd') { if (!T) { err = 'Tiket tidak ditemukan.'; return false; }
          if (b.title != null && str(b.title, 200).trim()) T.title = str(b.title, 200).trim(); if (b.body != null) T.body = str(b.body, 8000);
          if (ST4.includes(b.status) && b.status !== T.status) { T.status = b.status; T.statusAt = now; if (b.status === 'DONE') T.solvedAt = now; }
          if (PRI.includes(b.priority)) T.priority = b.priority;
          if (b.imgs != null) T.imgs = imgs(b.imgs); T.updated_at = now; out = T; }
        else if (op === 'ticket.del') { D.tickets = D.tickets.filter(t => t.id !== b.id); }
        else if (op === 'cmt.del') { const c = cmt(); if (c && !own(c)) { err = 'You can only delete your own comments.'; return false; } if (T) T.comments = (T.comments || []).filter(x => x.id !== b.cid); }
        else if (op === 'meta') { if (b.title != null) D.title = str(b.title, 120).trim() || D.title; if (b.to != null) D.to = str(b.to, 120); if (b.resetKey) D.key = randomUUID().replace(/-/g, '').slice(0, 24); }
        else { err = 'Unknown op.'; return false; }
        D.updatedAt = now;
      });
      if (err) return json(res, { error: 'bad-request', detail: err }, 400);
      return json(res, { ok: true, item: out && out.vid ? (({ vid: _, ...r }) => ({ ...r, mine: true }))(out) : out, board: pub(NB, vid) });
    }
    if (q.get('vip') != null) {
      if (!authed(req) && !teamAuthed(req) && !memberOf(req)) return json(res, { error: 'team-login-required' }, 401);
      const VIPDOC = { vip: 'vip-masterlist', intracity: 'vip-intracity', billing25: 'vip-billing25', dia: 'vip-dia' };
      const sec = VIPDOC[q.get('s')] ? q.get('s') : 'vip', key = VIPDOC[sec];
      if (req.method === 'GET' && q.get('sync')) {   // ambil file Google Sheets terbaru (hanya ID spreadsheet, URL dibangun di server)
        const id = String(q.get('sync'));
        if (!/^[A-Za-z0-9_-]{20,80}$/.test(id)) return json(res, { error: 'bad-id' }, 400);
        const urls = [`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`, `https://drive.google.com/uc?export=download&id=${id}`];
        for (const u of urls) {
          try {
            const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'GX-CS-Dashboard' } });
            const ct = r.headers.get('content-type') || '';
            if (!r.ok || /text\/html/i.test(ct)) continue;
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length < 100 || buf.slice(0, 2).toString() !== 'PK') continue;   // xlsx = zip
            if (buf.length > 3 * 1024 * 1024) return json(res, { error: 'too-large', detail: 'File spreadsheet terlalu besar untuk sync (> 3 MB) — pakai Import .xlsx.' }, 413);
            return json(res, { b64: buf.toString('base64'), size: buf.length });
          } catch (e) { /* coba URL berikutnya */ }
        }
        return json(res, { error: 'sync-failed', detail: 'Spreadsheet tidak bisa diambil. Pastikan akses share "Anyone with the link — Viewer", atau pakai Import .xlsx.' }, 502);
      }
      if (req.method === 'GET') {
        const row = must(await db().from('gx_docs').select('data,revision,updated_at').eq('key', key).maybeSingle());
        return json(res, row ? { ...row, spv: authed(req) } : { data: null, revision: null, spv: authed(req) });
      }
      if (req.method === 'POST') {
        const b = await readJson(req);
        if (!b.data || typeof b.data !== 'object' || !Array.isArray(b.data.tabs)) return json(res, { error: 'bad-payload' }, 400);
        const r = must(await db().rpc('gx_doc_save', { p_key: key, p_data: b.data, p_revision: b.revision ?? null }));
        if (r && r.conflict) return json(res, { error: 'conflict', revision: r.revision }, 409);
        return json(res, { ok: true, revision: r.revision });
      }
      return json(res, { error: 'method' }, 405);
    }
    /* ---------- Password tools tim: hanya SPV atau tim yang sudah memasukkan password tim ---------- */
    if (req.method === 'GET' && q.get('secrets')) {
      const team = q.get('secrets');
      if (!TEAMS.includes(team)) return json(res, { error: 'bad-team' }, 400);
      const mm = memberOf(req);   // anggota yang login hanya melihat Tools & Access timnya sendiri
      if (!authed(req) && !teamAuthed(req) && !(mm && (!mm.team || mm.team === team))) return json(res, { error: 'team-login-required' }, 401);
      const row = must(await db().from('gx_docs').select('data').eq('key', 'team-secrets').maybeSingle());
      return json(res, { secrets: (row && row.data && row.data[team]) || {} });
    }
    /* ---------- Knowledge Base: boleh dibaca tim tanpa login (edit tetap wajib login SPV) ---------- */
    if (req.method === 'GET' && isPublicDoc(q.get('doc'))) {
      const row = must(await db().from('gx_docs').select('data,revision,updated_at').eq('key', q.get('doc')).maybeSingle());
      return row ? json(res, { ...row, canEdit: authed(req) }) : json(res, { error: 'empty', canEdit: authed(req) }, 404);
    }

    /* ---------- SPV (wajib login) ---------- */
    if (!authed(req)) return json(res, { error: 'login-required' }, 401);

    if (req.method === 'GET') {
      const doc = q.get('doc');
      if (doc) {
        if (!okDoc(doc)) return json(res, { error: 'bad-doc' }, 400);
        const row = must(await db().from('gx_docs').select('data,revision,updated_at').eq('key', doc).maybeSingle());
        return row ? json(res, row) : json(res, { error: 'empty' }, 404);
      }
      const from = q.get('from'), to = q.get('to');
      if (okMonth(from) && okMonth(to)) {
        if (from > to) return json(res, { error: 'bad-month' }, 400);
        const [rq, tm] = await Promise.all([db().from('gx_tasks').select('*').gte('month', from).lte('month', to).order('month').order('section').order('sort').order('created_at').limit(3000), dueTimes()]);
        const rows = withMeta(must(rq) || [], tm); return json(res, { tasks: rows });
      }
      const month = q.get('month');
      /* parallel: daftar bulan, task bulan ini & jam due dibaca sekaligus (lebih cepat) */
      const [mq, rq, tm] = await Promise.all([db().from('gx_tasks').select('month').limit(5000),
        okMonth(month) ? db().from('gx_tasks').select('*').eq('month', month).order('section').order('sort').order('created_at') : Promise.resolve({ data: [] }), dueTimes()]);
      const months = [...new Set((must(mq) || []).map(r => r.month))].sort();
      if (!okMonth(month)) return json(res, { tasks: [], months });
      const rows = withMeta(must(rq) || [], tm);
      return json(res, { tasks: rows, months });
    }
    if (req.method === 'DELETE') {
      const id = q.get('id'); if (!id) return json(res, { error: 'bad-id' }, 400);
      must(await db().from('gx_tasks').delete().eq('id', id)); await setTimes([[id, '', null]]);
      return json(res, { ok: true });
    }
    if (req.method === 'POST') {
      const b = await readJson(req);
      if (b.doc) {
        if (!okDoc(b.doc) || !b.data || typeof b.data !== 'object') return json(res, { error: 'bad-doc' }, 400);
        const r = must(await db().rpc('gx_doc_save', { p_key: b.doc, p_data: b.data, p_revision: b.revision ?? null }));
        if (r && r.conflict) return json(res, { error: 'conflict', revision: r.revision }, 409);
        return json(res, r);
      }
      if (b.copy) {
        const { from, to } = b.copy;
        if (!okMonth(from) || !okMonth(to) || from === to) return json(res, { error: 'bad-month' }, 400);
        /* bulan tujuan boleh sudah berisi task (mis. task bulanan yang dibuat duluan) — task dengan section + judul sama tidak disalin dua kali */
        const exist = must(await db().from('gx_tasks').select('section,title').eq('month', to)) || [], has = new Set(exist.map(t => t.section + '|' + String(t.title).trim().toLowerCase()));
        /* ids = tasks picked in the "Copy from last month" dialog (any section); without ids only the routine sections are copied */
        const ids = Array.isArray(b.copy.ids) ? b.copy.ids.map(String).filter(Boolean).slice(0, 300) : null;
        const src = ids ? (ids.length ? must(await db().from('gx_tasks').select('*').eq('month', from).in('id', ids)) : []) : must(await db().from('gx_tasks').select('*').eq('month', from).in('section', RECURRING));
        const rows = (src || []).filter(t => !has.has(t.section + '|' + String(t.title).trim().toLowerCase())).map(t => ({ ...clean({ ...t, month: to, status: 'NOT STARTED', due: shiftDue(t.due, to), remarks: b.copy.clearRemarks ? '' : t.remarks }), team_note: '', team_by: '' }));
        if (rows.length) { const made = must(await db().from('gx_tasks').insert(rows).select('id,section,title,due')) || [], tm = await dueTimes(), K = t => t.section + '|' + String(t.title).trim().toLowerCase();
          await setTimes(made.filter(r => r.due).map(r => { const o = (src || []).find(x => K(x) === K(r)); return [r.id, (o && tm[o.id]) || '']; }).filter(p => p[1])); }
        return json(res, { ok: true, copied: rows.length, skipped: (src || []).length - rows.length });
      }
      if (Array.isArray(b.import)) {
        const rows = b.import.slice(0, 500).map(clean);
        const months = [...new Set(rows.map(r => r.month))];
        const exist = must(await db().from('gx_tasks').select('id').in('month', months).limit(1));
        if (exist && exist.length) return json(res, { error: 'target-not-empty', detail: 'Bulan ini sudah punya task — import dibatalkan supaya tidak dobel.' }, 409);
        if (rows.length) must(await db().from('gx_tasks').insert(rows));
        return json(res, { ok: true, imported: rows.length });
      }
      if (b.task) {
        const t = clean(b.task), tm = t.due && okTime(b.task.due_time) ? b.task.due_time : '', rule = 'repeat' in b.task ? okRule(b.task.repeat) : undefined;
        const prev = b.task.id ? must(await db().from('gx_tasks').select('status').eq('id', b.task.id).maybeSingle()) : null;
        const row = b.task.id ? must(await db().from('gx_tasks').update(t).eq('id', b.task.id).select('*').single()) : must(await db().from('gx_tasks').insert(t).select('*').single());
        await setTimes([[row.id, tm, rule]]); const M = await dueTimes(); withMeta([row], M);
        const next = row.status === 'DONE' && (!prev || prev.status !== 'DONE') ? await spawnNext(row, M) : null;
        if (next) row.repeat = null;
        /* Monthly Task selesai → task yang sama di bulan berikutnya langsung pakai due date bulan depan (dibuat kalau belum ada) */
        let carry = null;
        if (!next && row.section === 'MONTHLY' && row.status === 'DONE' && (!prev || prev.status !== 'DONE') && okMonth(row.month)) {
          const [yy, mm] = row.month.split('-').map(Number), nm = mm === 12 ? `${yy + 1}-01` : `${yy}-${String(mm + 1).padStart(2, '0')}`, key = String(row.title).trim().toLowerCase();
          const ex = (must(await db().from('gx_tasks').select('*').eq('month', nm).eq('section', 'MONTHLY')) || []).find(x => String(x.title).trim().toLowerCase() === key);
          if (ex) { const nd = shiftDue(row.due || ex.due, nm); if (nd && ex.due !== nd && (!ex.due || !ex.due.startsWith(nm))) carry = must(await db().from('gx_tasks').update({ due: nd }).eq('id', ex.id).select('*').single()); else carry = ex; }
          else { carry = must(await db().from('gx_tasks').insert({ ...clean({ ...row, id: undefined, month: nm, status: 'NOT STARTED', due: shiftDue(row.due, nm) }), team_note: '', team_by: '' }).select('*').single());
            if (carry && carry.due && tm) await setTimes([[carry.id, tm, null]]); }
          if (carry) withMeta([carry], await dueTimes());
        }
        return json(res, { task: row, next, carry });
      }
      return json(res, { error: 'bad-payload' }, 400);
    }
    return json(res, { error: 'method' }, 405);
  } catch (e) {
    const err = e instanceof AppError ? e : dbError(e);
    return json(res, { error: err.code || 'error', detail: err.detail || String(e.message || e) }, err.status || 500);
  }
}
