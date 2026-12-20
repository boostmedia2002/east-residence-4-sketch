/**
 * Sales back end for the building site: one Google Sheet + this script.
 * The sheet is the developer's admin panel. Sales staff edit each tower's Units tab (Units, Units ER3, Units ER2, Units ER1, Units West), the site reads it.
 * Leads from the site's form are written to the "Leads" tab.
 *
 * First time: run setup() once from the editor, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone) and put the web app URL in the site's project.json (backend_url).
 * See README.md (Hebrew) in this folder.
 *
 * The next line keeps Google's permission request to this one spreadsheet instead of all the owner's spreadsheets.
 * @OnlyCurrentDoc
 */

/* ---- the building (change for another project) ---- */
var FLOORS = 20;                                             // number of residential floors
var UNIT_KEYS = ['01', '02', '03', '04', '05', '06', '07', '08']; // homes on a regular floor
var TOP_KEYS = ['PA', 'PB'];                                 // homes on the top floor (empty array = same as the other floors)
/* the other towers of the site: each one has its own tab, built by setup(). key = the site's ?b= name */
function keys_(n) { var a = []; for (var i = 1; i <= n; i++) a.push((i < 10 ? '0' : '') + i); return a; }
var TOWERS = {
  er3:  { tab: 'Units ER3',  name: 'East Residence 3', floors: 20, keys: keys_(8),  top: ['PA', 'PB'] },
  er2:  { tab: 'Units ER2',  name: 'East Residence 2', floors: 20, keys: keys_(5),  top: ['PA', 'PB'] },
  er1:  { tab: 'Units ER1',  name: 'East Residence 1', floors: 20, keys: keys_(5),  top: ['PA', 'PB'] },
  west: { tab: 'Units West', name: 'West Residence',   floors: 30, keys: keys_(10), top: ['PA', 'PB'] }
};
var CACHE_SECONDS = 30;                                      // how long the public answer is kept
var MAX_LEADS_PER_PHONE_PER_HOUR = 3;                        // more than this from one number in an hour: still saved, marked "פנייה חוזרת"
var MAX_SAVED_PER_PHONE_PER_HOUR = 10;                       // beyond this a number is refused (the site says so honestly)
var MAX_LEADS_PER_HOUR = 120;                               // for the whole site, against a flood
var MAX_BODY_CHARS = 4000;                                   // a lead is small; anything bigger is refused

var STATUS = { 'פנויה': 'free', 'פנוי': 'free', 'free': 'free', '': 'free',
               'שמורה': 'hold', 'שמור': 'hold', 'hold': 'hold', 'on hold': 'hold', 'reserved': 'hold',
               'נמכרה': 'sold', 'נמכר': 'sold', 'sold': 'sold' };
var PUBLIC_CONFIG = ['sales_whatsapp', 'ga4_id', 'privacy_url'];  // the only settings the site may see

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function out_(obj) {
  return ContentService.createTextOutput(typeof obj === 'string' ? obj : JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function unitKey_(v) {
  var s = String(v == null ? '' : v).trim().toUpperCase();
  if (/^\d$/.test(s)) s = '0' + s;
  return s;
}
function config_() {
  var sh = ss_().getSheetByName('Config'), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    var k = String(r[0]).trim();
    if (k) o[k] = String(r[1] == null ? '' : r[1]).trim();
  });
  return o;
}

/* ---- what the site reads: availability, prices that may be shown, points of interest, public settings ---- */
function build_() {
  var ss = ss_(), poi = [], cfg = config_(), pub = {}, towers = {};
  var units = readUnits_(ss.getSheetByName('Units')) || {};
  Object.keys(TOWERS).forEach(function (t) { var u = readUnits_(ss.getSheetByName(TOWERS[t].tab)); if (u) towers[t] = u; });
  var ps = ss.getSheetByName('POI');
  if (ps && ps.getLastRow() > 1) {
    ps.getRange(2, 1, ps.getLastRow() - 1, 4).getValues().forEach(function (r) {
      var lat = Number(r[2]), lng = Number(r[3]);
      if (String(r[0]).trim() && r[2] !== '' && r[3] !== '' && isFinite(lat) && isFinite(lng)) {
        poi.push({ name: String(r[0]).trim(), type: String(r[1] || '').trim(), lat: lat, lng: lng });
      }
    });
  }
  PUBLIC_CONFIG.forEach(function (k) { if (cfg[k]) pub[k] = cfg[k]; });
  return { ok: true, ts: Date.now(), units: units, towers: towers, poi: poi, config: pub };
}
/* one tower's tab -> { "floor-home": {s: status, p: price if it may be shown} }; null when the tab is missing or empty */
function readUnits_(us) {
  if (!us || us.getLastRow() < 2) return null;
  var units = {}, n = 0;
  us.getRange(2, 1, us.getLastRow() - 1, 5).getValues().forEach(function (r) {
    var f = parseInt(r[0], 10), k = unitKey_(r[1]);
    if (!f || !k) return;
    var word = String(r[2] == null ? '' : r[2]).trim().toLowerCase();
    var st = Object.prototype.hasOwnProperty.call(STATUS, word) ? STATUS[word] : 'free';
    var u = { s: st }, price = Number(r[3]);
    if ((r[4] === true || String(r[4]).toUpperCase() === 'TRUE') && price > 0) u.p = price;
    units[f + '-' + k] = u; n++;                    // the "notes" column is never sent to the site
  });
  return n ? units : null;
}

function doGet(e) {
  var cache = CacheService.getScriptCache(), j = cache.get('pub');
  if (!j) { j = JSON.stringify(build_()); cache.put('pub', j, CACHE_SECONDS); }
  return out_(j);
}

/* an edit in the sheet shows on the site at its next check (up to a minute) */
function onEdit(e) { CacheService.getScriptCache().remove('pub'); }

/* ---- a lead from the site's form ---- */
function safe_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;          // never let a visitor's text become a formula
}
function doPost(e) {
  var d, body = e && e.postData && e.postData.contents;
  if (typeof body !== 'string' || body.length > MAX_BODY_CHARS) return out_({ ok: false, error: 'invalid' });
  try { d = JSON.parse(body); } catch (x) { return out_({ ok: false, error: 'invalid' }); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return out_({ ok: false, error: 'invalid' });
  if (d.hp) return out_({ ok: true });              // a robot filled the hidden field: answer politely, save nothing
  var name = String(d.name || '').trim(), phone = String(d.phone || '').trim(), digits = phone.replace(/\D/g, '');
  if (!name || name.length > 80 || !/^[0-9+()\-\s]{7,20}$/.test(phone) || digits.length < 7 || d.consent !== true) {
    return out_({ ok: false, error: 'invalid' });
  }
  /* limits: per phone number (the same number written in different ways counts as one) and for the whole site */
  var cache = CacheService.getScriptCache(), rk = 'rl_' + digits.replace(/^(00)?972|^0/, '').slice(-12);
  var hk = 'all_' + Math.floor(Date.now() / 3600000);
  var u = d.utm && typeof d.utm === 'object' ? d.utm : {};
  var now = new Date();
  /* everything a visitor typed goes through safe_ once, and only these cleaned values are used below */
  var L = { name: safe_(name, 80), phone: safe_(phone, 20), tower: safe_(d.tower, 40), unit: safe_(d.unit, 60), floor: safe_(d.floor, 4),
            agent: safe_(d.agent, 32), path: safe_(d.path, 200), source: safe_(u.source, 80), medium: safe_(u.medium, 80),
            campaign: safe_(u.campaign, 80), favs: safe_(d.favs, 400), context: safe_(d.context, 160) };
  /* which tower the lead came from: the tower field, or the start of the context (district screen = "Serenia District") */
  var where = L.tower || (/^(East Residence \d|West Residence|Serenia District)/.exec(L.context) || [''])[0] || 'Serenia District';
  /* the limits are read, checked and raised inside the lock, and only after the row was really saved:
     two leads at the same moment cannot both pass on the same count, and a lead that failed does not count */
  var repeat = false, lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var n = Number(cache.get(rk)) || 0, all = Number(cache.get(hk)) || 0;
    if (n >= MAX_SAVED_PER_PHONE_PER_HOUR) return out_({ ok: false, error: 'rate' });   // far too many from one number: not saved
    repeat = n >= MAX_LEADS_PER_PHONE_PER_HOUR;                                         // saved, but marked for the sales team
    if (all >= MAX_LEADS_PER_HOUR) return out_({ ok: false, error: 'busy' });           // flood guard: the site asks to try again
    var row = [now, L.name, L.phone, L.unit, L.floor, L.agent, L.path, L.source, L.medium, L.campaign, L.favs, L.context, 'כן', where, repeat ? 'כן' : ''];
    ss_().getSheetByName('Leads').appendRow(row);
    cache.put(rk, String(n + 1), 3600);
    cache.put(hk, String(all + 1), 3700);
  } catch (x) {
    return out_({ ok: false, error: 'busy' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }

  var cfg = config_();
  if (cfg.sales_email) {
    try {
      var when = Utilities.formatDate(now, ss_().getSpreadsheetTimeZone(), 'dd/MM/yyyy HH:mm');
      MailApp.sendEmail(cfg.sales_email, 'פנייה חדשה מהאתר · ' + (L.unit || L.context || where) + (repeat ? ' · פנייה חוזרת' : ''),
        'שם: ' + L.name + '\nטלפון: ' + phone + '\nמגדל: ' + where + '\nדירה: ' + (L.unit || '-') + '\nקומה: ' + (L.floor || '-') +
        '\nמה הלקוח ראה: ' + (L.context || '-') + (repeat ? '\nפנייה חוזרת מאותו מספר בשעה האחרונה' : '') +
        '\nאיש מכירות: ' + (L.agent || '-') + '\nעמוד: ' + (L.path || '-') + '\nמקור: ' + (L.source || '-') +
        '\nדירות שנשמרו: ' + (L.favs || '-') + '\nזמן: ' + when);
    } catch (x) {}
  }
  if (/^https:\/\//.test(cfg.crm_webhook_url || '')) {
    try {
      UrlFetchApp.fetch(cfg.crm_webhook_url, { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ time: now.toISOString(), name: L.name, phone: phone, tower: where, repeat: repeat, unit: L.unit, floor: L.floor,
          agent: L.agent, path: L.path, utm: { source: L.source, medium: L.medium, campaign: L.campaign },
          favourites: L.favs, context: L.context }) });
    } catch (x) {}
  }
  return out_({ ok: true });
}

/* ---- run once: builds the tabs. Safe to run again: it never deletes rows that already have data ---- */
function setup() {
  var ss = ss_();
  function tab(name, headers, widths) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1f1f23').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
    (widths || []).forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
    return sh;
  }

  function unitsTab(name, floors, keys, top) {
    var us = tab(name, ['קומה', 'דירה', 'סטטוס', 'מחיר', 'להציג מחיר באתר', 'הערות (פנימי, לא מוצג באתר)'], [70, 70, 110, 120, 130, 320]);
    if (us.getLastRow() >= 2) return;              // a tab that already has rows is never touched
    var rows = [];
    for (var f = floors; f >= 1; f--) {
      (f === floors && top.length ? top : keys).forEach(function (k) { rows.push([f, k, 'פנויה', '', false, '']); });
    }
    us.getRange(2, 2, rows.length, 1).setNumberFormat('@');
    us.getRange(2, 1, rows.length, 6).setValues(rows);
    us.getRange(2, 3, rows.length, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['פנויה', 'שמורה', 'נמכרה'], true).setAllowInvalid(false).build());
    us.getRange(2, 5, rows.length, 1).insertCheckboxes();
    us.getRange(2, 4, rows.length, 1).setNumberFormat('#,##0');
    var rng = us.getRange(2, 3, rows.length, 1);
    us.setConditionalFormatRules([
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('פנויה').setBackground('#d9f2dd').setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('שמורה').setBackground('#fbe7b5').setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('נמכרה').setBackground('#f6c9c4').setRanges([rng]).build()]);
  }
  unitsTab('Units', FLOORS, UNIT_KEYS, TOP_KEYS);   // tower 4
  Object.keys(TOWERS).forEach(function (t) { var T = TOWERS[t]; unitsTab(T.tab, T.floors, T.keys, T.top); });

  /* the tower and "repeat" columns are added at the end, so the rows that are already in the tab keep their columns */
  var ls = tab('Leads', ['זמן', 'שם', 'טלפון', 'דירה', 'קומה', 'איש מכירות', 'עמוד', 'מקור', 'מדיום', 'קמפיין', 'דירות שנשמרו', 'הקשר', 'אישור לחזרה', 'מגדל', 'פנייה חוזרת'],
    [150, 140, 120, 150, 60, 110, 220, 100, 100, 120, 200, 240, 90, 140, 90]);
  ls.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm');
  ls.getRange('B2:O').setNumberFormat('@');

  var ps = tab('POI', ['שם', 'סוג', 'קו רוחב (lat)', 'קו אורך (lng)'], [200, 160, 120, 120]);

  var cs = tab('Config', ['הגדרה', 'ערך', 'הסבר'], [170, 280, 460]);
  if (cs.getLastRow() < 2) {
    cs.getRange(2, 2, 5, 1).setNumberFormat('@');
    cs.getRange(2, 1, 5, 3).setValues([
      ['sales_whatsapp', '', 'מספר הוואטסאפ של המכירות, בפורמט בינלאומי בלי פלוס. לדוגמה 972501234567'],
      ['sales_email', '', 'לכאן נשלח מייל על כל פנייה חדשה. ריק = בלי מייל'],
      ['ga4_id', '', 'מזהה המדידה של Google Analytics, מתחיל ב-G-'],
      ['crm_webhook_url', '', 'כתובת Webhook (Make / Zapier) שמעבירה כל פנייה למערכת ה-CRM. ריק = לא מעבירים'],
      ['privacy_url', '', 'קישור למדיניות הפרטיות, מוצג בטופס הפנייה']]);
  }

  var ds = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard');
  ds.setRightToLeft(true);
  /* the stock block counts every tower's tab (rewritten on every run, so an older sheet that counted only tower 4 is corrected) */
  var tabs = ['Units'].concat(Object.keys(TOWERS).map(function (t) { return TOWERS[t].tab; }));
  var sumOf = function (word) { return '=' + tabs.map(function (t) { return 'COUNTIF(\'' + t + '\'!C2:C,"' + word + '")'; }).join('+'); };
  ds.getRange('A1').setValue('מצב המלאי · כל המגדלים').setFontWeight('bold');
  ds.getRange('A2:A5').setValues([['פנויות'], ['שמורות'], ['נמכרו'], ['סך הכול פניות']]);
  ds.getRange('B2').setFormula(sumOf('פנויה'));
  ds.getRange('B3').setFormula(sumOf('שמורה'));
  ds.getRange('B4').setFormula(sumOf('נמכרה'));
  ds.getRange('B5').setFormula('=COUNTA(Leads!A2:A)');
  if (ds.getRange('D1').getValue() === '') {
    ds.getRange('D1').setValue('פניות לפי דירה').setFontWeight('bold');
    ds.getRange('D2').setFormula('=IFERROR(QUERY(Leads!A2:O,"select D, count(A) where A is not null group by D order by count(A) desc label D \'דירה\', count(A) \'פניות\'",0),"אין פניות עדיין")');
    ds.getRange('G1').setValue('פניות לפי איש מכירות').setFontWeight('bold');
    ds.getRange('G2').setFormula('=IFERROR(QUERY(Leads!A2:O,"select F, count(A) where A is not null group by F order by count(A) desc label F \'איש מכירות\', count(A) \'פניות\'",0),"אין פניות עדיין")');
    ds.getRange('J1').setValue('פניות לפי יום').setFontWeight('bold');
    ds.getRange('J2').setFormula('=IFERROR(QUERY(Leads!A2:O,"select toDate(A), count(B) where A is not null group by toDate(A) order by toDate(A) desc label toDate(A) \'יום\', count(B) \'פניות\'",0),"אין פניות עדיין")');
    ds.setColumnWidths(1, 11, 120);
  }
  if (String(ds.getRange('M1').getValue()) === '') {
    ds.getRange('M1').setValue('פניות לפי מגדל').setFontWeight('bold');
    ds.getRange('M2').setFormula('=IFERROR(QUERY(Leads!A2:O,"select N, count(A) where A is not null group by N order by count(A) desc label N \'מגדל\', count(A) \'פניות\'",0),"אין פניות עדיין")');
  }
  if (String(ds.getRange('A8').getValue()) === '') {
    ds.getRange('A8:D8').setValues([['מגדל', 'פנויות', 'שמורות', 'נמכרו']]).setFontWeight('bold');
    var list = [['East Residence 4', 'Units']];
    Object.keys(TOWERS).forEach(function (t) { list.push([TOWERS[t].name, TOWERS[t].tab]); });
    list.forEach(function (x, i) {
      var r = 9 + i, q = "'" + x[1] + "'!C2:C";
      ds.getRange(r, 1).setValue(x[0]);
      ds.getRange(r, 2).setFormula('=COUNTIF(' + q + ',"פנויה")');
      ds.getRange(r, 3).setFormula('=COUNTIF(' + q + ',"שמורה")');
      ds.getRange(r, 4).setFormula('=COUNTIF(' + q + ',"נמכרה")');
    });
  }
  var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('גיליון1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  CacheService.getScriptCache().remove('pub');
}
