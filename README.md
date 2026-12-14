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
- `deploy-site` publishes only `index.html`, `robots.txt`, `img/`, `pano/` and `fly/`.
