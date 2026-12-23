#!/usr/bin/env node
/* Local stand-in for the Google Sheet + Apps Script, for testing the site without a Google account.
   It runs the real backend/Code.gs against a fake in-memory spreadsheet.
     node tools/mock-backend.js [port]          (default 8790)
   Then open the site with  ?backend=http://localhost:8790/
     GET  /                      what the site reads (doGet)
     POST /                      a lead (doPost)
     GET  /admin?unit=15-04&status=שמורה&price=1500000&show=1[&tab=מגדל West]     edit one row of a units tab (tab = מגדל ER4 / מגדל ER3 / מגדל ER2 / מגדל ER1 / מגדל West)
     GET  /admin?config=ga4_id&value=G-TEST12345                  edit one row of the Config tab
     GET  /dump                  all tabs as JSON
   Like Apps Script, it does not answer CORS preflight (OPTIONS) requests. */
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');

const sheets = {};
const chain = () => new Proxy(function () {}, { get: (t, p) => (p === 'then' ? undefined : chain()), apply: () => chain() });
function mkSheet(name) {
  const rows = [];
  const range = (r, c, nr, nc) => new Proxy({
    getValues: () => { const o = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push((rows[r - 1 + i] || [])[c - 1 + j] ?? ''); o.push(row); } return o; },
    setValues(v) { v.forEach((row, i) => { rows[r - 1 + i] = rows[r - 1 + i] || []; row.forEach((x, j) => { rows[r - 1 + i][c - 1 + j] = x; }); }); return this; },
    getValue: () => (rows[r - 1] || [])[c - 1] ?? '',
    setValue(v) { rows[r - 1] = rows[r - 1] || []; rows[r - 1][c - 1] = v; return this; },
    setFormula(v) { rows[r - 1] = rows[r - 1] || []; rows[r - 1][c - 1] = v; return this; },
    clear() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (rows[r - 1 + i]) rows[r - 1 + i][c - 1 + j] = ''; return this; }
  }, { get: (t, p, rcv) => (p in t ? t[p] : () => rcv) });
  const a1 = s => { const m = /^([A-Z])(\d+)/.exec(s); return m ? [+m[2], m[1].charCodeAt(0) - 64] : [1, 1]; };
  const sh = {
    rows,
    getLastRow: () => { let n = rows.length; while (n && !(rows[n - 1] || []).some(x => x !== '' && x != null)) n--; return n; },
    getRange: (r, c, nr, nc) => (typeof r === 'string' ? range(...a1(r), 1, 1) : range(r, c, nr || 1, nc || 1)),
    appendRow(row) { rows[sh.getLastRow()] = row.slice(); return sh; },
    getLastColumn: () => rows.reduce((m, r) => Math.max(m, (r || []).length), 0),
    getMaxRows: () => Math.max(1000, rows.length), getMaxColumns: () => 26,
    getName: () => sh._name, setName(n) { delete sheets[sh._name]; sh._name = n; sheets[n] = proxy; return proxy; },
    getSheetId: () => 1, getIndex: () => Object.keys(sheets).indexOf(sh._name) + 1, getFilter: () => null, getProtections: () => [], getBandings: () => [],
    copyTo() { return mkSheet('_copy' + Math.random()); }
  };
  const proxy = new Proxy(sh, { get: (t, p, rcv) => (p in t ? t[p] : () => rcv) });
  return proxy;
}
const ss = {
  getSheetByName: n => sheets[n] || null,
  insertSheet: n => { const s = mkSheet(n); s._name = n; return (sheets[n] = s); },
  getSheets: () => Object.values(sheets),
  deleteSheet(s) { delete sheets[s.getName()]; },
  setActiveSheet() {}, moveActiveSheet() {}
};
const cacheStore = new Map();
const cache = {
  get: k => { const e = cacheStore.get(k); if (!e || e.t < Date.now()) return null; return e.v; },
  put: (k, v, s) => cacheStore.set(k, { v: String(v), t: Date.now() + s * 1000 }),
  remove: k => cacheStore.delete(k)
};
const mails = [], hooks = [];
const ctx = {
  SpreadsheetApp: { getActiveSpreadsheet: () => ss, newDataValidation: chain, newConditionalFormatRule: chain, ProtectionType: { RANGE: 'RANGE', SHEET: 'SHEET' }, BorderStyle: { SOLID: 1, SOLID_THICK: 2 } },
  CacheService: { getScriptCache: () => cache },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ text: t, setMimeType() { return this; } }) },
  Utilities: { formatDate: d => d.toISOString().slice(0, 16).replace('T', ' ') },
  MailApp: { sendEmail: (to, subject, body) => mails.push({ to, subject, body }) },
  UrlFetchApp: { fetch: (url, opt) => hooks.push({ url, payload: opt.payload }) },
  console, Date, JSON, Math, Number, String, parseInt, isFinite, Object, Array, RegExp
};
ss.getSpreadsheetTimeZone = () => 'Asia/Jerusalem';
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'backend', 'Code.gs'), 'utf8'), ctx);
ctx.setup();

const port = +process.argv[2] || 8790;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') { res.writeHead(405); res.end(); return; }
  if (req.method === 'POST') {
    let body = ''; req.on('data', c => { body += c; });
    req.on('end', () => { const out = ctx.doPost({ postData: { contents: body, type: req.headers['content-type'] } }); res.writeHead(200, cors); res.end(out.text); });
    return;
  }
  if (u.pathname === '/dump') {
    res.writeHead(200, cors); res.end(JSON.stringify({ sheets: Object.fromEntries(Object.entries(sheets).map(([k, v]) => [k, v.rows])), mails, hooks }, null, 1)); return;
  }
  if (u.pathname === '/admin') {
    let done = false;
    if (u.searchParams.get('unit')) {
      const [f, k] = u.searchParams.get('unit').split('-');
      (sheets[u.searchParams.get('tab') || 'מגדל ER4'] || { rows: [] }).rows.forEach((r, i) => { if (i && String(r[0]) === f && String(r[1]) === k) {
        if (u.searchParams.has('status')) r[2] = u.searchParams.get('status');
        if (u.searchParams.has('price')) r[3] = Number(u.searchParams.get('price'));
        if (u.searchParams.has('show')) r[4] = u.searchParams.get('show') === '1';
        done = true; } });
    }
    if (u.searchParams.get('config')) sheets['הגדרות'].rows.forEach((r, i) => { if (i && r[0] === u.searchParams.get('config')) { r[1] = u.searchParams.get('value') || ''; done = true; } });
    if (u.searchParams.get('poi')) { const [name, type, lat, lng] = u.searchParams.get('poi').split('|'); sheets['נקודות עניין'].appendRow([name, type, Number(lat), Number(lng)]); done = true; }
    ctx.onEdit({});
    res.writeHead(200, cors); res.end(JSON.stringify({ ok: done })); return;
  }
  res.writeHead(200, cors); res.end(ctx.doGet({ parameter: {} }).text);
}).listen(port, '127.0.0.1', () => console.log('mock sales back end on http://localhost:' + port + '/'));
