Practice sketch. Not an official site of the project or its developer.

How the media gets here
- `assets.tsv` lists every picture, 360 panorama and flight film with its source address and how to convert it.
- The workflow `fetch-assets` downloads and converts them, commits them, then starts `deploy-site`.
  Modes: `jpg:<width>:<quality>`, `pano:<width>:<quality>`, `fly:<final picture>[:<seconds of the clip to use>]`, `mp4:<width>:<crf>`, `copy`.
  Each flight film also gets a smaller `_m.mp4` copy for phones. Each 360 panorama (`pano` mode) also gets
  a 4096 px `_l.jpg` copy (shown on phones and tablets) and a 2048 px `_m.jpg` copy (small previews).
- Lines that start with `#` are not fetched again. Four floor pictures were fetched once and then
  edited with `tools/cap.py` (it covers a spare lift bay so the core shows 2+2 lifts). In `img/floor.jpg`
  and `img/floor_n.jpg` the two lift banks were also mirrored by hand (boxes 1534,559-1771,674 and
  1540,750-1790,825 of the 2720 px picture) so the lifts sit on the same side as in the other floor pictures.
- `img/th_*.jpg` are small copies of `img/apt_*.jpg` for the hover cards (480 px wide), made by hand:
  remake them after re-fetching an apartment picture. `img/lobby_th.jpg` is a hand-made small copy of the lobby panorama.
- `deploy-site` publishes only `index.html`, `robots.txt`, `sales.js`, `sales.css`, `project.json`, `img/`, `pano/`, `fly/`, `pdf/` and `vendor/`.

Sales layer (everything a sales team needs on top of the tour)
- `sales.js` + `sales.css`: live availability (free / on hold / sold), search with filters shown on the tower,
  favourites and compare, WhatsApp share and "talk to us", lead form, GA4 behind a cookie banner, project page
  (about, map, gallery), unit card (price, spec, PDF), agent links (`?agent=<id>`), sales-office mode (`?kiosk=1`),
  and a 360 view with clickable markers for a future drone panorama (`"drone"` in `project.json`:
  `{"key":"<file in pano/ without .jpg>","hotspots":[{"yaw":0.2,"pitch":0,"label":"...","go":"#f15"}]}`).
- `project.json`: the project's settings and texts (WhatsApp number, GA4 id, `backend_url`, about, map points, gallery, spec, PDFs).
  The homes' own data (sizes, views, positions on the pictures) is still inside `index.html`.
- `backend/`: the Google Sheet + Apps Script behind `backend_url` (Hebrew guide in `backend/README.md`).
  Without `backend_url` the site runs in demo mode: demo availability, and the form sends nothing and says so.
- `tools/mock-backend.js` runs `backend/Code.gs` against a fake sheet for local tests; `tools/make-pdfs.js` rebuilds `pdf/`.
- `vendor/leaflet/`: Leaflet 1.9.4 (BSD-2). Map tiles are OpenStreetMap's public tiles: fine for a demo, a real client needs a tile plan.
