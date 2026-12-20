"""Small night previews for the room hover cards (pano/**/*_night_s.jpg, 1128x564).
The deploy leaves out the big *_night_m.jpg files (size limit), so the hover card at night
reads these small copies. Run again after a night panorama changes:  python3 tools/make-night-pv.py"""
import glob, os
from PIL import Image
n = 0
for m in sorted(glob.glob('pano/**/*_night_m.jpg', recursive=True)):
    s = m[:-len('_m.jpg')] + '_s.jpg'
    if os.path.exists(s) and os.path.getmtime(s) >= os.path.getmtime(m):
        continue
    Image.open(m).convert('RGB').resize((1128, 564), Image.LANCZOS).save(s, 'JPEG', quality=75, optimize=True, progressive=True)
    n += 1
print('made', n)
