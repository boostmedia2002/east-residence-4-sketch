#!/usr/bin/env node
/* Writes units.json: the fixed facts of every home type of every tower (name, rooms, size, direction, view, thumbnail).
   The favourites drawer and the compare page use it for homes of other towers that arrived through a shared link
   (they have no copy saved on this device). Run again after a unit's facts change:
     python3 -m http.server 8765 &   PLAYWRIGHT=/opt/node-tools/node_modules/playwright CHROME=/usr/bin/google-chrome node tools/make-units.js http://localhost:8765/ */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await b.newPage(); await p.route(u => !String(u).startsWith(base), r => r.abort());
  const out = {};
  for (const t of ['er4', 'er3', 'er2', 'er1', 'west']) {
    await p.goto(base + 'index.html' + (t === 'er4' ? '#f12' : '?b=' + t + '#f12')); await p.waitForFunction(() => window.SALES && typeof UNITS === 'object');
    out[t] = await p.evaluate(() => { const o = {}; for (const k in UNITS) { const U = UNITS[k]; o[k] = { name: U.name, sh: U.sh, beds: U.beds, int: U.int, ter: U.ter, face: U.face, view: U.view, ph: U.ph ? 1 : 0, tw: U.tw || undefined, o: ORDER.indexOf(k), th: window.IP ? IP('img/th_' + k + '.jpg') : 'img/th_' + k + '.jpg' } } return { top: TOP, u: o } });
  }
  fs.writeFileSync(path.join(__dirname, '..', 'units.json'), JSON.stringify(out));
  console.log('units.json', Object.keys(out).map(t => t + ':' + Object.keys(out[t].u).length).join(' '));
  await b.close();
})();
