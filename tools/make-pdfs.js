#!/usr/bin/env node
/* Builds one PDF page per home type into pdf/ (the "download the unit page" button).
   Needs the site served locally and Playwright with Chrome:
     python3 -m http.server 8765 &      node tools/make-pdfs.js http://localhost:8765/
   Run it again after an apartment picture, a unit's numbers or the spec in project.json change.
   All towers: for b in '' er3 er2 er1 west; do node tools/make-pdfs.js http://localhost:8765/ $b; done */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://localhost:8765/';
const B = process.argv[3] || '';   /* e.g. er3: writes pdf/ER3-*.pdf with that tower's name, views and pictures */
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await b.newPage();
  /* the sheet's live data is not needed for the pages (no prices or status are printed): nothing leaves the local server */
  await p.route(u => !String(u).startsWith(base), r => r.abort());
  await p.goto(base + 'index.html' + (B ? '?b=' + B : '')); await p.waitForFunction(() => window.SALES && SALES.cfg && SALES.cfg.pdf && Object.keys(SALES.cfg.pdf).length);
  const d = await p.evaluate(() => { const h = document.createElement('div'); drawKP(h, null); const ip = {}; for (const k in UNITS) ip[k] = window.IP ? IP('img/apt_' + k + '.jpg') : 'img/apt_' + k + '.jpg'; const kps = {}, na = {}, up = {}; for (const k in UNITS) { const a = typeof naOf === 'function' ? naOf(k) : 0; na[k] = a; up[k] = typeof upOf === 'function' ? upOf(a) : 'צפון למעלה'; const e = document.createElement('div'); if (!UNITS[k].ph) drawKP(e, k, typeof KPN !== 'undefined' ? a - KPN : 0); else if (typeof drawPKP === 'function') drawPKP(e, k); kps[k] = e.innerHTML; } return { kps, na, up, U: UNITS, cfg: SALES.cfg, top: TOP, pht: PHT, kp: h.innerHTML, ip, dim: typeof DIM !== 'undefined' ? DIM : {}, dx: Object.fromEntries(Object.keys(UNITS).filter(k => UNITS[k].ph && typeof lobDim === 'function').map(k => [k, [lobDim(k), lobDim(k, 1)].filter(Boolean)])) }; });
  /* the PDF embeds the picture as it is; a 2000 px copy keeps each page near 0.5 MB (the Pages site must stay under 1 GB) */
  const pdfImg = p => { const src = path.join(__dirname, '..', p), dst = path.join(require('os').tmpdir(), 'pdfimg', p);
    if (!fs.existsSync(src)) return p; fs.mkdirSync(path.dirname(dst), { recursive: true });
    require('child_process').execFileSync('convert', [src, '-resize', '2000x>', '-quality', '82', dst]); return 'data:image/jpeg;base64,' + fs.readFileSync(dst).toString('base64'); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Latin names inside Hebrew text: kept in one piece (no line break inside "East Residence 2") and in their own direction */
  const lat = s => esc(s).replace(/[A-Za-z][A-Za-z0-9.'&;-]*(?:[ \u00a0][A-Za-z0-9][A-Za-z0-9.'&;-]*)*/g, m => '<bdi>' + m.replace(/ /g, '&nbsp;') + '</bdi>');
  const imgSize = p => { const src = path.join(__dirname, '..', p); try { const o = require('child_process').execFileSync('identify', ['-format', '%w %h', src]).toString().split(' ').map(Number); return o[0] > 0 ? o : [16, 9]; } catch (e) { return [16, 9]; } };
  fs.mkdirSync(path.join(__dirname, '..', 'pdf'), { recursive: true });
  for (const k of Object.keys(d.cfg.pdf)) {
    const u = d.U[k]; if (!u) continue;
    const ttl = u.ph ? (k === 'PA' ? 'פנטהאוז 1' : 'פנטהאוז 2') : 'דירה ' + k;
    /* the picture: an SVG so that, in a penthouse picture of the whole roof, the other penthouse can be dimmed exactly where the site dims it */
    const [W, H] = imgSize(d.ip[k]), dm = u.ph && d.dim[k];
    const pic = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><image href="${(x => x.startsWith('data:') ? x : base + x)(pdfImg(d.ip[k]))}" width="${W}" height="${H}" preserveAspectRatio="none"/>` +
      (dm ? [dm, ...(d.dx[k] || [])].map(a => `<polygon points="${a.map(q => (q[0] * W / 100).toFixed(1) + ',' + (q[1] * H / 100).toFixed(1)).join(' ')}" fill="rgba(12,12,16,.62)"/>`).join('') : '') + (u.ph ? `<g transform="translate(${(H * .06).toFixed(0)} ${(H * .06).toFixed(0)}) scale(${(H * .0016).toFixed(3)})"><circle r="24.5" fill="rgba(14,14,16,.78)" stroke="#fff" stroke-width="1"/><g transform="rotate(${d.na[k] || 0})"><path d="M0-23 7.5-10 0-13-7.5-10Z" fill="#f1ece2"/></g><text y="1.5" fill="#fff" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="central">צ</text></g>` : '') + '</svg>';
    /* north arrow over the picture's top corner: the picture keeps its own orientation, the arrow and the key plan say where north is */
    const na = `<svg class="na" viewBox="-26 -26 52 52"><circle r="24.5" fill="rgba(14,14,16,.78)" stroke="#fff" stroke-width="1"/><g transform="rotate(${d.na[k] || 0})"><path d="M0-23 7.5-10 0-13-7.5-10Z" fill="#f1ece2"/></g><text y="1.5" fill="#fff" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="central">צ</text></svg>`;
    const kp = d.kps[k] || '';
    const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${esc(d.cfg.name)} · ${ttl}</title><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{width:297mm;height:210mm;font-family:Heebo,Arial,"Liberation Sans","DejaVu Sans",sans-serif;color:#151517;background:#f6f2ea;display:grid;grid-template-columns:1fr 92mm;grid-template-rows:auto 1fr auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}
header{grid-column:1/-1;display:flex;justify-content:space-between;align-items:flex-end;padding:11mm 13mm 6mm}
header b{font-size:10pt;letter-spacing:.12em}header h1{font-size:25pt;line-height:1.1;margin-top:1.5mm}header span{font-size:10pt;color:#555}
.lc{margin:0 13mm 0 5mm;display:flex;flex-direction:column;gap:3.5mm;min-height:0}
.pic{aspect-ratio:16/9;width:100%;border-radius:4mm;overflow:hidden;background:#222;flex:none}.pic.ph{background:#1b1b1e}
.blw{flex:1;min-height:0;display:flex;gap:5mm;align-items:stretch}.blw .kp{flex:none;height:100%;max-width:95mm;display:flex;align-items:center;justify-content:center}.blw .kp svg{height:100%!important;max-height:none!important;width:auto!important;max-width:91mm}
.blw .bt{flex:1;display:flex;flex-direction:column;gap:2mm;justify-content:center}.blw h2{margin:0}.tw{font-size:10pt;font-weight:700;color:#7a4a2b}.pic{position:relative}.pic svg{display:block;width:100%;height:100%}.pic svg.na{position:absolute;top:4mm;left:4mm;width:11mm;height:11mm}
.note{font-size:8.5pt;line-height:1.45;color:#444}
aside{padding:0 0 0 13mm;display:flex;flex-direction:column;gap:4mm;min-height:0;overflow:hidden}
ul{list-style:none}li{display:flex;justify-content:space-between;gap:6mm;padding:2mm 0;border-top:.2mm solid #cfc8b9;font-size:10pt}li span{color:#666;flex:none}li b{text-align:left}
h2{font-size:10pt;letter-spacing:.06em;color:#666;font-weight:600;margin-top:1mm}
.kp{background:#1b1b1e;border-radius:3mm;padding:2mm}.kp svg{display:block;width:100%;height:auto}
.kp .ku{fill:rgba(241,236,226,.14);stroke:rgba(255,255,255,.6);stroke-width:5}.kp .ku.cur{fill:#c9832f;stroke:#fff}
.kp .kc{fill:rgba(0,0,0,.3);stroke:rgba(255,255,255,.3);stroke-width:2}.kp .kl{fill:#b98a5e;stroke:#fff;stroke-width:2}.kp .ks{fill:rgba(255,255,255,.2);stroke:rgba(255,255,255,.5);stroke-width:2}.kp .kd{display:none}
.kp text{font-family:inherit;font-size:72px;font-weight:700;fill:#fff;text-anchor:middle;dominant-baseline:central}.kp text.s{font-size:34px;font-weight:600}.kp text.d{font-size:40px;font-weight:600;fill:rgba(255,255,255,.75)}
.kpph .ku{stroke-width:.35}.kpph .kl{stroke-width:.25}.kpph .kd{display:none}.kp .kpph text{font-size:7px}
.sp{font-size:8.5pt;line-height:1.5;color:#333}.sp b{display:inline}
footer{grid-column:1/-1;padding:4mm 13mm 8mm;font-size:8pt;color:#666;display:flex;justify-content:space-between;gap:10mm}
</style></head><body>
<header><div><b>${esc(d.cfg.name).toUpperCase()}</b><h1>${ttl} · ${esc(u.name)}</h1></div><span><bdi>Serenia District</bdi> · ג׳ומיירה איילנדס, דובאי</span></header>
<div class="lc"><div class="pic${u.ph ? ' ph' : ''}">${pic}${u.ph ? '' : na}</div>
<div class="blw">${kp ? '<div class="kp">' + kp + '</div>' : ''}<div class="bt"><h2>${u.ph ? 'מיקום הפנטהאוז בקומה' : 'מיקום הדירה בקומה · ' + d.up[k]}</h2>${u.ph ? '<p class="note">' + (dm ? 'בתמונה כל הקומה העליונה: ' + ttl + ' מואר, הפנטהאוז השני מוחשך.' : 'הפנטהאוז תופס חצי מהקומה העליונה.') + '</p>' : ''}${u.tw ? '<p class="tw">התמונה היא ההדמיה של דירה ' + esc(u.tw) + ' (אותו תכנון). השטחים בדף הם של דירה ' + k + '.</p>' : ''}<p class="note">החץ בפינת התמונה מראה את הצפון.</p></div></div></div>
<aside><ul><li><span>חדרים</span><b>${esc(u.beds)}</b></li><li><span>שטח הדירה</span><b>${u.int} מ״ר</b></li><li><span>מרפסת</span><b>${u.ter} מ״ר</b></li><li><span>כיוון</span><b>${esc(u.face)}</b></li><li><span>נוף</span><b>${lat(u.view.replace('נוף ל', 'ל'))}</b></li><li><span>${u.ph ? 'קומה' : 'קומות'}</span><b>${u.ph ? d.top : '1 עד ' + (d.pht > 0 ? d.top - 1 : d.top)}</b></li>${u.tw ? '<li><span>תכנון</span><b>זהה לדירה ' + esc(u.tw) + '</b></li>' : ''}</ul>
<h2>מפרט טכני</h2><div class="sp">${(d.cfg.spec || []).map(g => '<b>' + esc(g.title) + ':</b> ' + (g.items || []).map(esc).join(' · ')).join('<br>')}</div></aside>
<footer><span>${esc(d.cfg.spec_note || '')} התמונה היא הדמיה להמחשה בלבד${u.ph ? ' של איחוד דירות, לא מתוכניות היזם' : ''}.</span><span>סקיצת תרגול פרטית · לא מסמך רשמי של הפרויקט</span></footer>
</body></html>`;
    const pg = await b.newPage(); await pg.setContent(html, { waitUntil: 'networkidle' });
    /* key plan: the plan may be turned so north matches the picture; its words stay upright */
    await pg.evaluate(() => document.querySelectorAll('.kp svg text').forEach(t => { const m = t.getCTM(), s = t.ownerSVGElement.getCTM(); if (!m || !s) return;
      const a = Math.atan2(m.b, m.a) - Math.atan2(s.b, s.a), deg = Math.round(a * 180 / Math.PI); if (!deg) return;
      const x = t.getAttribute('x') || 0, y = t.getAttribute('y') || 0; t.setAttribute('transform', ((t.getAttribute('transform') || '') + ' rotate(' + (-deg) + ' ' + x + ' ' + y + ')').trim()); }));
    /* a key plan turned to match the picture (east up) is tall and narrow: the picture steps down a little so the plan gets about twice the height */
    await pg.evaluate(() => { const kp = document.querySelector('.blw .kp svg'), lc = document.querySelector('.lc'), pic = document.querySelector('.pic'); if (!kp || !lc || !pic) return;
      const vb = kp.viewBox && kp.viewBox.baseVal, r = kp.getBoundingClientRect(), a = vb && vb.width ? vb.height / vb.width : r.height / r.width; if (!(a > 1.15)) return;
      const H = lc.getBoundingClientRect().height, ph = H * 0.53; pic.style.width = (ph * 16 / 9) + 'px'; pic.style.alignSelf = 'flex-start'; });
    /* the side column must end above the footer: make the spec text smaller until it fits */
    const fit = await pg.evaluate(() => { const a = document.querySelector('aside'), sp = document.querySelector('.sp'); let f = 8.5;
      while (a.scrollHeight > a.clientHeight + 1 && f > 6.4) { f -= 0.3; sp.style.fontSize = f + 'pt'; sp.style.lineHeight = '1.4'; }
      return { over: a.scrollHeight - a.clientHeight, f }; });
    if (fit.over > 1) console.warn('WARNING', k, 'side column still too long by', fit.over, 'px');
    const out = path.join(__dirname, '..', d.cfg.pdf[k]);
    await pg.pdf({ path: out, width: '297mm', height: '210mm', printBackground: true }); await pg.close();
    /* neutral file properties (no tool name in the PDF reader's "Properties") */
    require('child_process').execFileSync('python3', ['-I', '-c', "import sys,os\nfrom pypdf import PdfReader,PdfWriter\np=sys.argv[1];w=PdfWriter(clone_from=PdfReader(p));w.add_metadata({'/Creator':'Serenia District','/Producer':'Serenia District'})\nwith open(p+'.tmp','wb') as f: w.write(f)\nos.replace(p+'.tmp',p)", out]);
    console.log(d.cfg.pdf[k], fs.statSync(out).size);
  }
  await b.close();
})();
