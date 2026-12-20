Practice sketch. Not an official site of the project or its developer.

How the media gets here
- `assets.tsv` lists every picture, 360 panorama and flight film with its source address and how to convert it.
- The workflow `fetch-assets` downloads and converts them, commits them, then starts `deploy-site`.
  Modes: `jpg:<width>:<quality>`, `pano:<width>:<quality>`, `fly:<final picture>[:<seconds of the clip to use>[:<speed>]]`, `mp4:<width>:<crf>`, `copy`.
  Each flight film also gets a smaller `_m.mp4` copy for phones. Each 360 panorama (`pano` mode) also gets
  a 4096 px `_l.jpg` copy (shown on phones and tablets) and a 2048 px `_m.jpg` copy (small previews)
  Note: many day `_m.jpg` previews are 1536 px wide; they were made by hand before the workflow made them, and both sizes work.
- A line that starts with `#` is a comment and is not fetched.
  Lines that start with `#manual` list files that were made by hand or by a tool (not fetched), with how they were made.
- The four floor pictures (`img/floor*.jpg`) (day and night) were regenerated on 2026-12-16 from the earlier pictures, some of which
  had been edited by hand (spare lift bay covered, lift banks on the same side), with only the surroundings changed to the real
  inland location (Jumeirah Islands villas and lakes). Their lines in `assets.tsv` are live again.
  `tools/cap.py` is the old one-time edit script; do not run it on the new pictures.
  `img/apt_PA*.jpg` and `img/apt_PB*.jpg` (ER4, ER3; both penthouses are shown on `floor_ph`, north up, the other one dimmed) and `img/west/apt_10*`/`th_10` were deleted as duplicates: `IP()` maps apt_PA and apt_PB to `floor_ph`, `bld.js` maps West 10 to 09.
- All views (360 panoramas, cutaways, floor pictures) follow the real map: Serenia District at the north-west
  tip of Jumeirah Islands, next to JLT. No sea or beach next to the building.
- `img/th_*.jpg` are small copies of `img/apt_*.jpg` for the hover cards (480 px wide), made by hand:
  remake them after re-fetching an apartment picture. `img/lobby_th.jpg` is a hand-made small copy of the lobby panorama.
- `deploy-site` publishes only `index.html`, `privacy.html` (Hebrew privacy page, linked from the lead form), `robots.txt`, `phone.css`, `sales.js`, `sales.css`, `district.js`, `district.css`, `bld.js`, `project.json`, `units.json`, `img/`, `pano/`, `fly/`, `pdf/` and `vendor/`.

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
- `tools/mock-backend.js` runs `backend/Code.gs` against a fake sheet for local tests; `tools/make-pdfs.js` rebuilds `pdf/`
  (`node tools/make-pdfs.js http://localhost:8000/ [er3|er2|er1|west]`: no tower = ER4; run once per tower).
- `vendor/leaflet/`: Leaflet 1.9.4 (BSD-2). Map tiles are OpenStreetMap's public tiles: fine for a demo, a real client needs a tile plan.
