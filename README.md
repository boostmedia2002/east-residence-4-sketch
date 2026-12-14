Practice sketch. Not an official site of the project or its developer.

How the media gets here
- `assets.tsv` lists every picture, 360 panorama and flight film with its source address and how to convert it.
- The workflow `fetch-assets` downloads and converts them, commits them, then starts `deploy-site`.
  Each flight film also gets a smaller `_m.mp4` copy for phones.
- Lines that start with `#` are not fetched again. Four floor pictures were fetched once and then
  edited with `tools/cap.py` (it covers a spare lift bay so the core shows 2+2 lifts).
- `img/th_*.jpg` are small copies of `img/apt_*.jpg` for the hover cards (480 px wide).
- `deploy-site` publishes only `index.html`, `robots.txt`, `img/`, `pano/` and `fly/`.
