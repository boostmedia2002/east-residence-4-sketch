/**
 * Sales back end for the building site: one Google Sheet + this script.
 * The sheet is the developer's admin panel. Sales staff edit each tower's tab (מגדל ER4, מגדל ER3, מגדל ER2, מגדל ER1, מגדל West), the site reads it.
 * Leads from the site's form are written to the "פניות" tab. setup() builds and designs every tab (older names such as Units / Leads are still read).
 *
 * First time: run setup() once from the editor, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone) and put the web app URL in the site's project.json (backend_url).
 * See README.md (Hebrew) in this folder.
 *
 * The next line keeps Google's permission request to this one spreadsheet instead of all the owner's spreadsheets.
 * @OnlyCurrentDoc
 */

/* ---- the towers: each one has its own tab. key = the site's ?b= name (er4 is read as "units", the others as "towers") ----
   tab = the tab's name now; old = names it had before (still found, so a renamed tab never breaks the site) */
function keys_(n) { var a = []; for (var i = 1; i <= n; i++) a.push((i < 10 ? '0' : '') + i); return a; }
var TOWERS = {
  er4:  { tab: 'מגדל ER4',  old: ['Units'],      name: 'East Residence 4', floors: 20, keys: keys_(8),  top: ['PA', 'PB'], color: '#c8a45d' },
  er3:  { tab: 'מגדל ER3',  old: ['Units ER3'],  name: 'East Residence 3', floors: 20, keys: keys_(8),  top: ['PA', 'PB'], color: '#8fa9c9' },
  er2:  { tab: 'מגדל ER2',  old: ['Units ER2'],  name: 'East Residence 2', floors: 20, keys: keys_(5),  top: ['PA', 'PB'], color: '#9cc3a8' },
  er1:  { tab: 'מגדל ER1',  old: ['Units ER1'],  name: 'East Residence 1', floors: 20, keys: keys_(5),  top: ['PA', 'PB'], color: '#c9a7c7' },
  west: { tab: 'מגדל West', old: ['Units West'], name: 'West Residence',   floors: 30, keys: keys_(10), top: ['PA', 'PB'], color: '#d4b48c' }
};
/* the other tabs, with their old names */
var TABS = {
  dash:   { tab: 'לוח בקרה',     old: ['Dashboard'] },
  leads:  { tab: 'פניות',        old: ['Leads'] },
  poi:    { tab: 'נקודות עניין', old: ['POI'] },
  config: { tab: 'הגדרות',       old: ['Config'] }
};
/* what each home is (from the site's units.json): name, rooms, inside m², balcony m², facing. Shown in the tab as information only */
var INFO = {"er4":{"01":["הגן","2 חדרי שינה",120,11,"מזרח"],"02":["האגם","2 חדרי שינה",112,14,"דרום"],"03":["האיים","2 חדרי שינה",115,14,"דרום"],"04":["המגדל","2 חדרי שינה + שירותי אורחים",135,15,"דרום-מערב"],"05":["השקיעה","חדר שינה אחד",72,9,"צפון-מערב"],"06":["האופק","חדר שינה אחד",72,7,"צפון"],"07":["המגדלים","2 חדרי שינה + חדר עבודה",123,12,"צפון"],"08":["המדוז","2 חדרי שינה + שירותי אורחים",121,12,"צפון-מזרח"],"PA":["הפנורמה","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",482,54,"דרום"],"PB":["האורות","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",388,40,"צפון"]},"er3":{"01":["הגן","2 חדרי שינה",120,11,"מזרח"],"02":["האגם","2 חדרי שינה",112,14,"דרום"],"03":["האיים","2 חדרי שינה",115,14,"דרום"],"04":["המגדל","2 חדרי שינה + שירותי אורחים",135,15,"דרום-מערב"],"05":["השקיעה","חדר שינה אחד",72,9,"צפון-מערב"],"06":["האופק","חדר שינה אחד",72,7,"צפון"],"07":["המגדלים","2 חדרי שינה + חדר עבודה",123,12,"צפון"],"08":["המדוז","2 חדרי שינה + שירותי אורחים",121,12,"צפון-מזרח"],"PA":["הפנורמה","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",482,54,"דרום"],"PB":["האורות","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",388,40,"צפון"]},"er2":{"01":["שפת האגם","2 חדרי שינה + חדר משפחה",189,20,"מזרח"],"02":["הלגונות","4 חדרי שינה + חדר עזרה",231,32,"דרום-מזרח"],"03":["אפטאון","2 חדרי שינה + חדר ארונות",197,17,"דרום-מערב"],"04":["השקיעה","2 חדרי שינה",114,11,"מערב"],"05":["המגדלים","2 חדרי שינה",116,16,"צפון-מזרח"],"PA":["האגם","סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית",418,46,"דרום"],"PB":["קו הרקיע","סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית",402,44,"צפון"]},"er1":{"01":["המדוז","2 חדרי שינה + חדר משפחה",189,20,"מזרח"],"02":["הלגונות","4 חדרי שינה + חדר עזרה",231,32,"דרום-מזרח"],"03":["שפת האגם","2 חדרי שינה + חדר ארונות",197,17,"דרום-מערב"],"04":["השכונה","2 חדרי שינה",114,11,"מערב"],"05":["האופק","2 חדרי שינה",116,16,"צפון-מזרח"],"PA":["האיים","סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית",418,46,"דרום"],"PB":["הכתר","סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית",402,44,"צפון"]},"west":{"01":["מגדלי השכונה","3 חדרי שינה",222,22,"מזרח"],"02":["המועדון","2 חדרי שינה",108,17,"דרום"],"03":["האיים","2 חדרי שינה",112,16,"דרום"],"04":["אפטאון","2 חדרי שינה",122,9,"דרום-מערב"],"05":["אלמס","חדר שינה אחד",75,8,"צפון"],"06":["הכיכר","חדר שינה אחד",70,8,"צפון"],"07":["המרינה","חדר שינה אחד",70,9,"צפון"],"08":["המגדלים","חדר שינה אחד",70,8,"צפון"],"09":["העיר","חדר שינה אחד",71,6,"צפון"],"10":["האורות","חדר שינה אחד",73,8,"צפון"],"PA":["השקיעה","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",496,58,"מערב"],"PB":["הזריחה","סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית",488,56,"מזרח"]}};
var CACHE_SECONDS = 30;                                      // how long the public answer is kept
var MAX_LEADS_PER_PHONE_PER_HOUR = 3;                        // more than this from one number in an hour: still saved, marked "פנייה חוזרת"
var MAX_SAVED_PER_PHONE_PER_HOUR = 10;                       // beyond this a number is refused (the site says so honestly)
var MAX_LEADS_PER_HOUR = 120;                               // for the whole site, against a flood
var MAX_BODY_CHARS = 4000;                                   // a lead is small; anything bigger is refused

var STATUS = { 'פנויה': 'free', 'פנוי': 'free', 'free': 'free', '': 'free',
               'שמורה': 'hold', 'שמור': 'hold', 'hold': 'hold', 'on hold': 'hold', 'reserved': 'hold',
               'נמכרה': 'sold', 'נמכר': 'sold', 'sold': 'sold' };
var PUBLIC_CONFIG = ['sales_whatsapp', 'ga4_id', 'privacy_url'];  // the only settings the site may see

/* a tab by its current name, or by one of its old names */
function sheet_(def) {
  var ss = ss_(), names = [def.tab].concat(def.old || []);
  for (var i = 0; i < names.length; i++) { var s = ss.getSheetByName(names[i]); if (s) return s; }
  return null;
}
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
  var sh = sheet_(TABS.config), o = {};
  if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) {
    var k = String(r[0]).trim();
    if (k) o[k] = String(r[1] == null ? '' : r[1]).trim();
  });
  return o;
}

/* ---- what the site reads: availability, prices that may be shown, points of interest, public settings ---- */
function build_() {
  var poi = [], cfg = config_(), pub = {}, towers = {}, units = {};
  Object.keys(TOWERS).forEach(function (t) {
    var u = readUnits_(sheet_(TOWERS[t]));
    if (t === 'er4') units = u || {}; else if (u) towers[t] = u;
  });
  var ps = sheet_(TABS.poi);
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

/* where the columns are: the row whose cells say "קומה", "דירה" and "סטטוס" (row 1 in an old tab, lower in the designed one).
   Columns are found by their header, so moving or adding a column never breaks the site. */
function cols_(us) {
  var lc = Math.max(5, us.getLastColumn()), n = Math.min(12, us.getLastRow());
  if (n < 1) return null;
  var v = us.getRange(1, 1, n, lc).getValues();
  for (var i = 0; i < v.length; i++) {
    var c = {};
    v[i].forEach(function (x, j) {
      var h = String(x == null ? '' : x).trim();
      var key = h === 'קומה' ? 'floor' : h === 'דירה' ? 'unit' : h === 'סטטוס' ? 'status' : /^להציג מחיר/.test(h) ? 'show' :
                /^מחיר/.test(h) ? 'price' : /^עודכן/.test(h) ? 'stamp' : /^הערות/.test(h) ? 'notes' : '';
      if (key && c[key] == null) c[key] = j;        // the first column with that header wins (a column added later never takes over)
    });
    if (c.floor != null && c.unit != null && c.status != null) { c.row = i + 1; c.width = lc; return c; }
  }
  return null;
}
/* one tower's tab -> { "floor-home": {s: status, p: price if it may be shown} }; null when the tab is missing or empty */
function readUnits_(us) {
  if (!us) return null;
  var c = cols_(us);
  if (!c || us.getLastRow() <= c.row) return null;
  var units = {}, n = 0;
  us.getRange(c.row + 1, 1, us.getLastRow() - c.row, c.width).getValues().forEach(function (r) {
    var f = parseInt(r[c.floor], 10), k = unitKey_(r[c.unit]);
    if (!f || !k || !/^\d{1,2}$/.test(String(r[c.floor]).trim())) return;
    var word = String(r[c.status] == null ? '' : r[c.status]).trim().toLowerCase();
    var st = Object.prototype.hasOwnProperty.call(STATUS, word) ? STATUS[word] : 'free';
    var u = { s: st }, price = c.price == null ? 0 : Number(r[c.price]), sh = c.show == null ? false : r[c.show];
    if ((sh === true || String(sh).toUpperCase() === 'TRUE') && price > 0 && st !== 'sold') u.p = price;   // a sold home's price never leaves the sheet
    units[f + '-' + k] = u; n++;                    // the notes column is never sent to the site
  });
  return n ? units : null;
}

function doGet(e) {
  var cache = CacheService.getScriptCache(), j = cache.get('pub');
  if (!j) { j = JSON.stringify(build_()); cache.put('pub', j, CACHE_SECONDS); }
  return out_(j);
}

/* an edit in the sheet shows on the site at its next check (up to a minute).
   A change of status, price or "show price" in a tower's tab also writes the time into "עודכן לאחרונה". */
function onEdit(e) {
  CacheService.getScriptCache().remove('pub');
  try {
    if (!e || !e.range) return;
    var sh = e.range.getSheet(), name = sh.getName(), tower = false;
    Object.keys(TOWERS).forEach(function (t) { if ([TOWERS[t].tab].concat(TOWERS[t].old).indexOf(name) >= 0) tower = true; });
    if (!tower) return;
    var c = cols_(sh);
    if (!c || c.stamp == null) return;
    var r0 = Math.max(e.range.getRow(), c.row + 1), r1 = e.range.getLastRow(), c0 = e.range.getColumn() - 1, c1 = e.range.getLastColumn() - 1;
    var hit = [c.status, c.price, c.show].some(function (x) { return x != null && x >= c0 && x <= c1; });
    if (!hit || r1 < r0) return;
    var now = new Date(), rows = [];
    for (var i = r0; i <= r1; i++) rows.push([now]);
    sh.getRange(r0, c.stamp + 1, rows.length, 1).setValues(rows);
  } catch (x) {}
}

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
    var row = [now, L.name, L.phone, L.unit, L.floor, L.agent, L.path, L.source, L.medium, L.campaign, L.favs, L.context, 'כן', where, repeat ? 'כן' : '', 'חדש'];   // the last cell = the sales team's "טיפול" column
    sheet_(TABS.leads).appendRow(row);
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


/* ======================================================================================
   setup(): builds the whole sheet, and redesigns an older one. Safe to run again:
   every status, price, "show price", note and lead that is already there is kept.
   Before it changes a tower's tab it keeps a hidden copy of it ("גיבוי ...").
   ====================================================================================== */
var C = {
  ink: '#0f1b2d', ink2: '#1d2b45', gold: '#c8a45d', paper: '#f7f5f0', line: '#e3e6ea', soft: '#5f6368', mute: '#9aa0a6',
  band: '#f5f7fa', freeBg: '#e2f3e7', freeTx: '#1e7a3c', holdBg: '#fdf0d3', holdTx: '#946200', soldBg: '#f8dcdc', soldTx: '#a12a2a',
  font: 'Heebo'
};
var UCOLS = [ // the tower tab, from the right: the first five are what the site reads
  ['קומה', 64], ['דירה', 60], ['סטטוס', 112], ['מחיר (AED)', 130], ['להציג מחיר באתר', 96],
  ['מספר באתר', 96], ['שם הדירה', 112], ['חדרים', 250], ['שטח פנים (מ״ר)', 92], ['מרפסת (מ״ר)', 86], ['כיוון', 92],
  ['עודכן לאחרונה', 128], ['הערות פנימיות (לא מוצגות באתר)', 280]];
var HEAD = 5;                                                 // the header row of a tower tab; homes start on row 6
var ST_WORDS = ['פנויה', 'שמורה', 'נמכרה'];
var LEAD_STAGES = ['חדש', 'בטיפול', 'נקבעה פגישה', 'נסגרה עסקה', 'לא רלוונטי'];

function setup() {
  var ss = ss_();
  /* first make sure every tower's tab can be read, before anything is changed */
  Object.keys(TOWERS).forEach(function (t) {
    var sh = sheet_(TOWERS[t]);
    var c = sh && sh.getLastRow() > 0 ? cols_(sh) : null;
    if (sh && sh.getLastRow() > 0 && !c) throw new Error('בלשונית "' + sh.getName() + '" לא נמצאה שורת הכותרות (קומה / דירה / סטטוס). מחזירים את הכותרות ומריצים שוב. שום דבר לא שונה.');
    /* a designed tab whose columns moved (a column was inserted inside the table): stop, so nothing the team typed is lost */
    if (c && c.row === HEAD && (c.floor !== 0 || c.unit !== 1 || c.status !== 2 || c.price !== 3 || c.show !== 4 || c.stamp !== 11 || c.notes !== 12))
      throw new Error('בלשונית "' + sh.getName() + '" נוספה או זזה עמודה בתוך הטבלה. מעבירים אותה אחרי עמודת ההערות ומריצים שוב. שום דבר לא שונה.');
  });
  var order = [];
  var dash = sheet_(TABS.dash) || ss.insertSheet(TABS.dash.tab);
  Object.keys(TOWERS).forEach(function (t) { order.push(towerTab_(t)); });
  var leads = leadsTab_(), poi = poiTab_(), cfg = configTab_();
  dashTab_(dash);
  [dash].concat(order, [leads, poi, cfg]).forEach(function (sh, i) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); });
  ss.setActiveSheet(dash);
  var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('גיליון1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  CacheService.getScriptCache().remove('pub');
}

/* a plain tab with a dark header row (leads, points of interest, settings) */
function plainTab_(def, headers, widths) {
  var ss = ss_(), sh = sheet_(def) || ss.insertSheet(def.tab);
  if (sh.getName() !== def.tab) sh.setName(def.tab);
  sh.setRightToLeft(true);
  sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getMaxColumns(), headers.length)).setFontFamily(C.font).setFontSize(10).setVerticalAlignment('middle');
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground(C.ink2).setFontColor('#ffffff')
    .setHorizontalAlignment('center').setWrap(true);
  sh.setRowHeight(1, 36);
  sh.setFrozenRows(1);
  widths.forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  return sh;
}

function towerTab_(t) {
  var T = TOWERS[t], ss = ss_(), sh = sheet_(T), keep = {}, extra = [], added = {}, addW = 0;
  /* 1. read what is already there (any layout), and keep a hidden copy */
  if (sh) {
    var c = cols_(sh);
    if (!c && sh.getLastRow() > 0) throw new Error('בלשונית "' + sh.getName() + '" לא נמצאה שורת הכותרות (קומה / דירה / סטטוס). מחזירים את הכותרות ומריצים שוב. שום דבר לא שונה.');
    if (c && sh.getLastRow() > c.row) {
      sh.getRange(c.row + 1, 1, sh.getLastRow() - c.row, c.width).getValues().forEach(function (r) {
        var f = parseInt(r[c.floor], 10), k = unitKey_(r[c.unit]);
        if (!f || !k) return;
        keep[f + '-' + k] = { s: String(r[c.status] || '').trim(), p: c.price == null ? '' : r[c.price], sh: c.show == null ? false : (r[c.show] === true || String(r[c.show]).toUpperCase() === 'TRUE'),
                              n: c.notes == null ? '' : r[c.notes], d: c.stamp == null ? '' : r[c.stamp] };
      });
      /* columns the team added after the designed ones: their values move with their home when the rows are written again */
      addW = c.row === HEAD ? sh.getLastColumn() - (UCOLS.length + 1) : 0;
      if (addW > 0) {
        var cv = sh.getRange(c.row + 1, 1, sh.getLastRow() - c.row, c.width).getValues().map(function (r) { return [r[c.floor], r[c.unit]]; }), av = sh.getRange(c.row + 1, UCOLS.length + 2, sh.getLastRow() - c.row, addW).getValues();
        cv.forEach(function (r, i) { var f = parseInt(r[0], 10), k = unitKey_(r[1]); if (f && k) added[f + '-' + k] = av[i]; });
      }
    }
    /* a dated hidden copy; the 3 newest copies of each tower are kept */
    var pre = 'גיבוי ' + T.name, bname = pre + ' ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'dd.MM.yy HH:mm:ss');
    var olds = ss.getSheets().filter(function (x) { return x.getName().indexOf(pre) === 0; }).sort(function (a, b) { return a.getIndex() - b.getIndex(); });
    var dup = ss.getSheetByName(bname); if (dup) ss.deleteSheet(dup);
    while (olds.length >= 3) { var o = olds.shift(); if (o.getName() !== bname) ss.deleteSheet(o); }
    sh.copyTo(ss).setName(bname).hideSheet();
    sh.getFilter() && sh.getFilter().remove();
    sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (p) { if (p.canEdit()) p.remove(); });
    sh.getBandings().forEach(function (b) { b.remove(); });
    sh.setConditionalFormatRules([]);
    sh.setFrozenRows(0); sh.setFrozenColumns(0);
    sh.getRange(1, 1, sh.getMaxRows(), Math.min(sh.getMaxColumns(), UCOLS.length + 1)).breakApart().clear().clearDataValidations();   // columns added after these are left as they are
    if (sh.getName() !== T.tab) sh.setName(T.tab);
  } else {
    sh = ss.insertSheet(T.tab);
  }
  sh.setRightToLeft(true);
  sh.setTabColor(T.color);

  /* 2. one row per home, top floor first */
  var rows = [], info = INFO[t] || {}, seen = {};
  for (var f = T.floors; f >= 1; f--) {
    (f === T.floors && T.top.length ? T.top : T.keys).forEach(function (k) {
      var o = keep[f + '-' + k] || {}, I = info[k] || ['', '', '', '', ''], ph = /^P/.test(k);
      seen[f + '-' + k] = 1;
      rows.push([f, k, ST_WORDS.indexOf(o.s) >= 0 ? o.s : (STATUS[String(o.s || '').toLowerCase()] === 'hold' ? 'שמורה' : STATUS[String(o.s || '').toLowerCase()] === 'sold' ? 'נמכרה' : 'פנויה'),
        o.p === 0 || o.p ? o.p : '', o.sh === true, ph ? (k === 'PA' ? 'פנטהאוז 1' : 'פנטהאוז 2') : String(f) + k,
        I[0], I[1], I[2], I[3], I[4], o.d || '', o.n || '']);
    });
  }
  Object.keys(keep).forEach(function (key) { if (!seen[key]) extra.push(key); });   // a row that is not in the list above is kept at the end
  extra.forEach(function (key) { var o = keep[key], p = key.split('-');
    rows.push([+p[0], p[1], o.s || 'פנויה', o.p, o.sh === true, String(p[0]) + p[1], '', '', '', '', '', o.d || '', o.n || '']); });

  var W = UCOLS.length, N = rows.length, need = HEAD + N + 20;
  if (sh.getMaxRows() < need) sh.insertRowsAfter(sh.getMaxRows(), need - sh.getMaxRows());
  if (sh.getMaxColumns() < W) sh.insertColumnsAfter(sh.getMaxColumns(), W - sh.getMaxColumns());
  if (sh.getMaxRows() > need + 40) sh.deleteRows(need + 1, sh.getMaxRows() - need);
  var all = sh.getRange(1, 1, sh.getMaxRows(), W + 1);
  all.setFontFamily(C.font).setFontSize(10).setVerticalAlignment('middle').setFontColor('#202124');
  UCOLS.forEach(function (x, i) { sh.setColumnWidth(i + 1, x[1]); });
  sh.setColumnWidth(W + 1, 24);

  /* 3. the top band: title, how to use, counters */
  var first = HEAD + 1, last = HEAD + N, st = 'C' + first + ':C' + last;
  sh.getRange(1, 1, 1, W).merge().setValue(T.name + '  ·  מלאי דירות').setBackground(C.ink).setFontColor('#ffffff')
    .setFontSize(18).setFontWeight('bold').setHorizontalAlignment('right');
  sh.getRange(2, 1, 1, W).merge().setValue('איך מעדכנים: בוחרים סטטוס מהרשימה  ·  כותבים מחיר ומסמנים ✓ ב"להציג מחיר באתר" כדי שיופיע באתר  ·  האתר מתעדכן לבד תוך כדקה  ·  העמודות עם הכותרת האפורה הן מידע על הדירה ולא משנים אותן')
    .setBackground(C.ink).setFontColor('#c9d1dc').setFontSize(10).setHorizontalAlignment('right').setWrap(true);
  sh.getRange(1, 1, 2, W).setBorder(null, null, true, null, null, null, C.gold, SpreadsheetApp.BorderStyle.SOLID_THICK);
  sh.setRowHeight(1, 48); sh.setRowHeight(2, 30); sh.setRowHeight(3, 22); sh.setRowHeight(4, 40); sh.setRowHeight(HEAD, 40);
  var tiles = [
    [1, 2, 'פנויות', '=COUNTIF(' + st + ',"פנויה")', C.freeTx, C.freeBg, '0'],
    [3, 1, 'שמורות', '=COUNTIF(' + st + ',"שמורה")', C.holdTx, C.holdBg, '0'],
    [4, 2, 'נמכרו', '=COUNTIF(' + st + ',"נמכרה")', C.soldTx, C.soldBg, '0'],
    [6, 1, 'נמכר מתוך הכול', '=IFERROR(COUNTIF(' + st + ',"נמכרה")/COUNTA(B' + first + ':B' + last + '),0)', C.ink, C.paper, '0.0%'],
    [7, 1, 'סך הכול דירות', '=COUNTA(B' + first + ':B' + last + ')', C.ink, C.paper, '0'],
    [8, 1, 'מה האתר מציג', '=IF(COUNTIF(' + st + ',"שמורה")+COUNTIF(' + st + ',"נמכרה")+COUNTIFS(D' + first + ':D' + last + ',">0",E' + first + ':E' + last + ',TRUE)>0,"✓ האתר מציג את הגיליון","מצב הדגמה: סטטוסים לדוגמה, עד שתשנו לפחות דירה אחת")', C.ink, C.paper, '@'],
    [9, 4, 'עדכון אחרון', '=IF(MAX(L' + first + ':L' + last + ')=0,"עוד לא עודכן",MAX(L' + first + ':L' + last + '))', C.ink, C.paper, 'dd/MM/yyyy HH:mm']];
  tiles.forEach(function (x) {
    var lab = sh.getRange(3, x[0], 1, x[1]), val = sh.getRange(4, x[0], 1, x[1]);
    if (x[1] > 1) { lab.merge(); val.merge(); }
    lab.setValue(x[2]).setBackground(x[5]).setFontColor(C.soft).setFontSize(9).setHorizontalAlignment('center');
    val.setFormula(x[3]).setBackground(x[5]).setFontColor(x[4]).setFontSize(x[0] === 8 ? 10 : 16).setFontWeight('bold')
      .setHorizontalAlignment('center').setNumberFormat(x[6]).setWrap(true);
  });
  sh.getRange(3, 1, 2, W).setBorder(true, true, true, true, true, null, '#ffffff', SpreadsheetApp.BorderStyle.SOLID_THICK);

  /* 4. header row and the homes */
  sh.getRange(HEAD, 1, 1, W).setValues([UCOLS.map(function (x) { return x[0]; })]).setBackground(C.ink2).setFontColor('#ffffff')
    .setFontWeight('bold').setHorizontalAlignment('center').setWrap(true);
  sh.getRange(HEAD, 6, 1, 6).setBackground('#8a9099');                       // information columns: a lighter header
  sh.getRange(first, 2, N, 1).setNumberFormat('@');
  sh.getRange(first, 6, N, 1).setNumberFormat('@');
  sh.getRange(first, 1, N, W).setValues(rows);
  sh.getRange(first, 1, N, W).setHorizontalAlignment('center').setBorder(null, null, null, null, null, true, C.line, SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(first, 7, N, 2).setHorizontalAlignment('right');
  sh.getRange(first, 13, N, 1).setHorizontalAlignment('right').setWrap(true);
  sh.getRange(first, 1, N, 2).setFontWeight('bold');
  sh.getRange(first, 3, N, 1).setFontWeight('bold');
  sh.getRange(first, 6, N, 6).setFontColor(C.soft).setFontSize(9);
  sh.getRange(first, 4, N, 1).setNumberFormat('#,##0');
  sh.getRange(first, 12, N, 1).setNumberFormat('dd/MM/yyyy HH:mm').setFontColor(C.soft).setFontSize(9);
  sh.getRange(first, 3, N, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ST_WORDS, true)
    .setAllowInvalid(false).setHelpText('בוחרים: פנויה / שמורה / נמכרה').build());
  sh.getRange(first, 4, N, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0)
    .setAllowInvalid(false).setHelpText('כותבים רק מספר, לדוגמה 2450000. הפסיקים מופיעים לבד').build());
  sh.getRange(first, 5, N, 1).insertCheckboxes();
  var vals = rows.map(function (r) { return [r[4] === true]; });
  sh.getRange(first, 5, N, 1).setValues(vals);
  if (addW > 0) {
    var blank = []; for (var b = 0; b < addW; b++) blank.push('');
    sh.getRange(first, W + 2, N, addW).setValues(rows.map(function (r) { return added[r[0] + '-' + r[1]] || blank; }));
  }

  /* 5. colours: status chip, sold rows grey, every other floor lightly shaded, a ✓ with no price in red */
  var R = function (a1) { return sh.getRange(a1); }, rowR = R('A' + first + ':M' + last), stR = R(st);
  var rule = SpreadsheetApp.newConditionalFormatRule;
  sh.setConditionalFormatRules([
    rule().whenTextEqualTo('פנויה').setBackground(C.freeBg).setFontColor(C.freeTx).setRanges([stR]).build(),
    rule().whenTextEqualTo('שמורה').setBackground(C.holdBg).setFontColor(C.holdTx).setRanges([stR]).build(),
    rule().whenTextEqualTo('נמכרה').setBackground(C.soldBg).setFontColor(C.soldTx).setRanges([stR]).build(),
    rule().whenFormulaSatisfied('=AND($E' + first + '=TRUE,N($D' + first + ')<=0)').setBackground('#fbd5d5').setRanges([R('D' + first + ':E' + last)]).build(),
    rule().whenFormulaSatisfied('=$C' + first + '="נמכרה"').setFontColor(C.mute).setBackground('#f1f2f4').setRanges([rowR]).build(),
    rule().whenFormulaSatisfied('=ISEVEN($A' + first + ')').setBackground(C.band).setRanges([rowR]).build()]);

  /* 6. frozen header, filter, and a gentle warning on the columns that must not change */
  sh.setFrozenRows(HEAD);
  sh.getRange(HEAD, 1, N + 1, addW > 0 ? W + 1 + addW : W).createFilter();   // sorting moves added columns with their home too
  sh.getRange(1, 1, HEAD, W).protect().setDescription('כותרות הלשונית: האתר מוצא את העמודות לפי השמות האלה').setWarningOnly(true);
  [sh.getRange(first, 1, N, 2), sh.getRange(first, 6, N, 6)].forEach(function (r) {
    r.protect().setDescription('מידע קבוע על הדירה: האתר מזהה את הדירה לפי הקומה ומספר הדירה').setWarningOnly(true);
  });
  return sh;
}

function leadsTab_() {
  var sh = plainTab_(TABS.leads, ['זמן', 'שם', 'טלפון', 'דירה', 'קומה', 'איש מכירות', 'עמוד', 'מקור', 'מדיום', 'קמפיין', 'דירות שנשמרו', 'הקשר', 'אישור לחזרה', 'מגדל', 'פנייה חוזרת', 'טיפול', 'הערות מכירות'],
    [128, 130, 112, 130, 56, 100, 200, 90, 90, 110, 160, 220, 80, 130, 80, 120, 240]);
  sh.setTabColor('#4f7cac');
  if (sh.getMaxRows() < 5000) sh.insertRowsAfter(sh.getMaxRows(), 5000 - sh.getMaxRows());
  var n = sh.getMaxRows() - 1;
  sh.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange('B2:O').setNumberFormat('@');
  sh.getRange(1, 16, 1, 2).setBackground(C.gold).setFontColor(C.ink);        // the two columns the sales team fills in
  sh.getRange(2, 16, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(LEAD_STAGES, true).setAllowInvalid(true).build())
    .setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(2, 17, n, 1).setWrap(true);
  var p = sh.getRange(2, 16, n, 1), rule = SpreadsheetApp.newConditionalFormatRule;
  sh.setConditionalFormatRules([
    rule().whenTextEqualTo('חדש').setBackground('#dbe8f7').setFontColor('#1f4e85').setRanges([p]).build(),
    rule().whenTextEqualTo('בטיפול').setBackground(C.holdBg).setFontColor(C.holdTx).setRanges([p]).build(),
    rule().whenTextEqualTo('נקבעה פגישה').setBackground('#e9e0f7').setFontColor('#5b3a99').setRanges([p]).build(),
    rule().whenTextEqualTo('נסגרה עסקה').setBackground(C.freeBg).setFontColor(C.freeTx).setRanges([p]).build(),
    rule().whenTextEqualTo('לא רלוונטי').setBackground('#eeeeee').setFontColor(C.mute).setRanges([p]).build(),
    rule().whenFormulaSatisfied('=$O2="כן"').setBackground('#fff4e0').setRanges([sh.getRange(2, 1, n, 15)]).build(),
    rule().whenFormulaSatisfied('=AND(ISEVEN(ROW()),$A2<>"")').setBackground(C.band).setRanges([sh.getRange(2, 1, n, 15)]).build()]);
  return sh;
}

function poiTab_() {
  var sh = plainTab_(TABS.poi, ['שם', 'סוג', 'קו רוחב (lat)', 'קו אורך (lng)'], [220, 160, 130, 130]);
  sh.setTabColor('#9aa0a6');
  return sh;
}

function configTab_() {
  var sh = plainTab_(TABS.config, ['הגדרה', 'ערך', 'הסבר'], [170, 280, 520]);
  sh.setTabColor('#5f6368');
  var want = [
    ['sales_whatsapp', 'מספר הוואטסאפ של המכירות, בפורמט בינלאומי בלי פלוס. לדוגמה 972501234567'],
    ['sales_email', 'לכאן נשלח מייל על כל פנייה חדשה. ריק = בלי מייל'],
    ['ga4_id', 'מזהה המדידה של Google Analytics, מתחיל ב-G-'],
    ['crm_webhook_url', 'כתובת Webhook (Make / Zapier) שמעבירה כל פנייה למערכת ה-CRM. ריק = לא מעבירים'],
    ['privacy_url', 'קישור למדיניות הפרטיות, מוצג בטופס הפנייה']];
  var have = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  want.forEach(function (w) { if (have.indexOf(w[0]) < 0) { var r = sh.getLastRow() + 1; sh.getRange(r, 2).setNumberFormat('@'); sh.getRange(r, 1, 1, 3).setValues([[w[0], '', w[1]]]); } });
  var n = sh.getLastRow() - 1;
  sh.getRange(2, 1, n, 1).setFontWeight('bold').setFontColor(C.ink2);
  sh.getRange(2, 2, n, 1).setBackground('#fffdf5');
  sh.getRange(2, 3, n, 1).setFontColor(C.soft).setWrap(true);
  sh.getRange(2, 1, n, 3).setBorder(null, null, null, null, null, true, C.line, SpreadsheetApp.BorderStyle.SOLID);
  return sh;
}

function dashTab_(ds) {
  if (ds.getName() !== TABS.dash.tab) ds.setName(TABS.dash.tab);
  ds.getFilter() && ds.getFilter().remove();
  ds.setConditionalFormatRules([]);
  ds.setFrozenRows(0);
  ds.getRange(1, 1, ds.getMaxRows(), ds.getMaxColumns()).breakApart().clear().clearDataValidations();
  if (ds.getMaxColumns() < 12) ds.insertColumnsAfter(ds.getMaxColumns(), 12 - ds.getMaxColumns());
  if (ds.getMaxColumns() > 12) ds.deleteColumns(13, ds.getMaxColumns() - 12);
  if (ds.getMaxRows() < 60) ds.insertRowsAfter(ds.getMaxRows(), 60 - ds.getMaxRows());
  ds.setRightToLeft(true);
  ds.setTabColor(C.ink);
  ds.setHiddenGridlines(true);
  ds.getRange(1, 1, ds.getMaxRows(), 12).setFontFamily(C.font).setFontSize(10).setVerticalAlignment('middle').setBackground(C.paper);
  [150, 104, 104, 104, 104, 92, 170, 190, 90, 24, 300, 24].forEach(function (w, i) { ds.setColumnWidth(i + 1, w); });

  var towers = Object.keys(TOWERS), L = "'" + TABS.leads.tab + "'";
  var col = function (t, c) { return "'" + TOWERS[t].tab + "'!" + c + (HEAD + 1) + ':' + c; };
  var sum = function (w) { return '=' + towers.map(function (t) { return 'COUNTIF(' + col(t, 'C') + ',"' + w + '")'; }).join('+'); };
  var tot = '(' + towers.map(function (t) { return 'COUNTA(' + col(t, 'B') + ')'; }).join('+') + ')';

  ds.getRange('A1:L1').merge().setValue('לוח בקרה  ·  מכירות').setBackground(C.ink).setFontColor('#ffffff').setFontSize(20).setFontWeight('bold').setHorizontalAlignment('right');
  ds.getRange('A2:L2').merge().setValue('הכול מתעדכן לבד מהלשוניות של המגדלים ומהפניות שמגיעות מהאתר. לא כותבים בלשונית הזאת.')
    .setBackground(C.ink).setFontColor('#c9d1dc').setHorizontalAlignment('right');
  ds.getRange('A1:L2').setBorder(null, null, true, null, null, null, C.gold, SpreadsheetApp.BorderStyle.SOLID_THICK);
  ds.setRowHeight(1, 52); ds.setRowHeight(2, 28); ds.setRowHeight(3, 14); ds.setRowHeight(4, 22); ds.setRowHeight(5, 46);

  var tiles = [
    ['A', 'A', 'פנויות', sum('פנויה'), C.freeTx, C.freeBg, '0'],
    ['B', 'C', 'שמורות', sum('שמורה'), C.holdTx, C.holdBg, '0'],
    ['D', 'E', 'נמכרו', sum('נמכרה'), C.soldTx, C.soldBg, '0'],
    ['F', 'F', 'נמכר מתוך הכול', '=IFERROR((' + sum('נמכרה').slice(1) + ')/' + tot + ',0)', C.ink, '#ffffff', '0.0%'],
    ['G', 'G', 'פניות מהאתר (סך הכול)', '=COUNTA(' + L + '!A2:A)', C.ink, '#ffffff', '0'],
    ['H', 'I', 'פניות ב-7 הימים האחרונים', '=COUNTIF(' + L + '!A2:A,">="&(TODAY()-7))', C.ink, '#ffffff', '0']];
  tiles.forEach(function (x) {
    var a = ds.getRange(x[0] + '4:' + x[1] + '4'), b = ds.getRange(x[0] + '5:' + x[1] + '5');
    if (x[0] !== x[1]) { a.merge(); b.merge(); }
    a.setValue(x[2]).setBackground(x[5]).setFontColor(C.soft).setFontSize(9).setHorizontalAlignment('center');
    b.setFormula(x[3]).setBackground(x[5]).setFontColor(x[4]).setFontSize(20).setFontWeight('bold').setHorizontalAlignment('center').setNumberFormat(x[6]);
  });
  ds.getRange('A4:I5').setBorder(true, true, true, true, true, null, C.paper, SpreadsheetApp.BorderStyle.SOLID_THICK);

  /* per tower */
  ds.getRange('A7').setValue('מצב לפי מגדל').setFontSize(13).setFontWeight('bold').setFontColor(C.ink);
  ds.getRange('A8:I8').setValues([['מגדל', 'דירות', 'פנויות', 'שמורות', 'נמכרו', 'נמכר %', 'התקדמות מכירות', 'מה האתר מציג', 'לשונית']])
    .setBackground(C.ink2).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  ds.setRowHeight(8, 32);
  towers.forEach(function (t, i) {
    var r = 9 + i, T = TOWERS[t], sh = sheet_(T), q = "'" + T.tab + "'!";
    ds.getRange(r, 1, 1, 9).setFormulas([[
      '="' + T.name + '"', '=COUNTA(' + col(t, 'B') + ')', '=COUNTIF(' + col(t, 'C') + ',"פנויה")', '=COUNTIF(' + col(t, 'C') + ',"שמורה")',
      '=COUNTIF(' + col(t, 'C') + ',"נמכרה")', '=IFERROR(E' + r + '/B' + r + ',0)',
      '=SPARKLINE({E' + r + ',D' + r + '},{"charttype","bar";"color1","' + C.soldTx + '";"color2","#e0a526";"max",MAX(1,B' + r + ')})',
      '=' + q + 'H4', '=HYPERLINK("#gid=' + (sh ? sh.getSheetId() : 0) + '","פתיחה ›")']]);
    ds.setRowHeight(r, 30);
  });
  var tb = ds.getRange(9, 1, towers.length, 9);
  tb.setBackground('#ffffff').setHorizontalAlignment('center').setBorder(true, true, true, true, null, true, C.line, SpreadsheetApp.BorderStyle.SOLID);
  ds.getRange(9, 1, towers.length, 1).setFontWeight('bold').setHorizontalAlignment('right');
  ds.getRange(9, 3, towers.length, 1).setFontColor(C.freeTx).setFontWeight('bold');
  ds.getRange(9, 4, towers.length, 1).setFontColor(C.holdTx).setFontWeight('bold');
  ds.getRange(9, 5, towers.length, 1).setFontColor(C.soldTx).setFontWeight('bold');
  ds.getRange(9, 6, towers.length, 1).setNumberFormat('0.0%');
  ds.getRange(9, 8, towers.length, 1).setFontSize(9).setWrap(true);
  ds.getRange(9 + towers.length, 7).setValue('אדום = נמכרו · כתום = שמורות · ריק = פנויות').setFontSize(8).setFontColor(C.soft).setHorizontalAlignment('center');

  /* the newest leads, and leads by tower / by sales person */
  var r0 = 9 + towers.length + 2;
  ds.getRange(r0, 1).setValue('הפניות האחרונות').setFontSize(13).setFontWeight('bold').setFontColor(C.ink);
  ds.getRange(r0 + 1, 1, 1, 6).setValues([['זמן', 'שם', 'טלפון', 'מגדל', 'דירה', 'טיפול']]).setBackground(C.ink2).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  ds.getRange(r0 + 2, 1).setFormula('=IFERROR(QUERY(' + L + '!A2:P,"select A, B, C, N, D, P where A is not null order by A desc limit 8",0),"אין פניות עדיין")');
  ds.getRange(r0 + 2, 1, 8, 6).setFontSize(9).setWrap(true).setBackground('#ffffff').setHorizontalAlignment('center').setBorder(true, true, true, true, null, true, C.line, SpreadsheetApp.BorderStyle.SOLID);
  ds.getRange(r0 + 2, 1, 8, 1).setNumberFormat('dd/MM HH:mm');
  ds.getRange(r0 + 2, 3, 8, 1).setNumberFormat('@');
  var r1 = r0 + 11;
  ds.getRange(r1, 1).setValue('פניות לפי מגדל').setFontSize(13).setFontWeight('bold').setFontColor(C.ink);
  ds.getRange(r1, 4).setValue('פניות לפי איש מכירות').setFontSize(13).setFontWeight('bold').setFontColor(C.ink);
  ds.getRange(r1, 7).setValue('פניות לפי יום').setFontSize(13).setFontWeight('bold').setFontColor(C.ink);
  ds.getRange(r1 + 1, 1).setFormula('=IFERROR(QUERY(' + L + '!A2:O,"select N, count(A) where A is not null group by N order by count(A) desc label N \'מגדל\', count(A) \'פניות\'",0),"אין פניות עדיין")');
  ds.getRange(r1 + 1, 4).setFormula('=IFERROR(QUERY(' + L + '!A2:O,"select F, count(A) where A is not null and F <> \'\' group by F order by count(A) desc label F \'איש מכירות\', count(A) \'פניות\'",0),"אין פניות עדיין")');
  ds.getRange(r1 + 1, 7).setFormula('=IFERROR(QUERY(' + L + '!A2:O,"select toDate(A), count(B) where A is not null group by toDate(A) order by toDate(A) desc limit 14 label toDate(A) \'יום\', count(B) \'פניות\'",0),"אין פניות עדיין")');
  ds.getRange(r1 + 1, 7, 15, 1).setNumberFormat('dd/MM/yyyy');

  /* how to work with the sheet */
  var help = [
    ['איך עובדים עם הגיליון'],
    ['1. לכל מגדל יש לשונית משלו. שורה = דירה.'],
    ['2. סטטוס: בוחרים מהרשימה פנויה / שמורה / נמכרה.'],
    ['3. מחיר: כותבים מספר ומסמנים ✓ ב"להציג מחיר באתר". בלי ✓ המחיר נשאר פנימי.'],
    ['4. דירה שנמכרה לא מציגה מחיר באתר, גם אם יש ✓.'],
    ['5. כל שינוי מופיע באתר לבד, תוך כדקה.'],
    ['6. "עודכן לאחרונה" נכתב לבד כשמשנים סטטוס או מחיר.'],
    ['7. פניות מהאתר נכנסות ללשונית "פניות". בעמודה "טיפול" מסמנים מה נעשה.'],
    ['8. קומה, דירה והעמודות עם הכותרת האפורה הן מידע קבוע: לא משנים אותן.'],
    ['9. שורה בכתום בלשונית "פניות" = אותו מספר שלח כמה פניות בשעה.']];
  var hr = 7;
  ds.getRange(hr, 11, help.length, 1).setValues(help).setWrap(true).setBackground('#ffffff').setFontColor(C.ink).setVerticalAlignment('top');
  ds.getRange(hr, 11).setFontWeight('bold').setFontSize(12).setBackground(C.gold).setFontColor(C.ink);
  ds.getRange(hr, 11, help.length, 1).setBorder(true, true, true, true, null, null, C.line, SpreadsheetApp.BorderStyle.SOLID);
  ds.getRange(hr + help.length, 11).setFormula('=HYPERLINK("https://boostmedia2002.github.io/east-residence-4-sketch/","פתיחת האתר ›")').setFontWeight('bold');
  ds.setFrozenRows(2);
  ds.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach(function (p) { if (p.canEdit()) p.remove(); });
  ds.protect().setDescription('לוח הבקרה מתעדכן לבד').setWarningOnly(true);
  return ds;
}
