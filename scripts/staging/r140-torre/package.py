import json,sys,shutil,subprocess
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(sys.argv[1]);TMP=Path(sys.argv[2]);ASSETS=ROOT/'assets';ASSETS.mkdir(exist_ok=True)
reference=Path(sys.argv[3]).read_text()
import re
expected=json.loads(re.search(r'const R128=(\{.*?\});',reference).group(1))
meta=json.loads((TMP/'r128-motion.json').read_text())
assert meta==expected,(meta,expected)
roles=['reader','tech','window','roof']
for role in roles:
 for mode in meta[role]:
  for suffix in ['','-poster']:
   name=f'r128-{role}-{mode}{suffix}.webp'
   shutil.copyfile(TMP/name,ASSETS/name.replace('r128-','r140-'))
 shutil.copyfile(TMP/f'r128-{role}-portrait.webp',ASSETS/f'r140-{role}-portrait.webp')
 shutil.copyfile(TMP/f'r128-{role}-review.jpg',ROOT/f'r140-{role}-review.jpg')
# The exact already-corrected book contact cleanup continues after painting.
# Reuses the approved R131 geometry and retouch, not a new gesture.
B=TMP/'book-cleanup';(B/'assets').mkdir(parents=True,exist_ok=True)
for nm in ['reader-activity.webp','reader-activity-poster.webp','reader-route.webp','reader-route-poster.webp']:
 shutil.copyfile(ASSETS/('r140-'+nm),B/'assets'/('r131-'+nm))
subprocess.run([sys.executable,str(ROOT/'cleanup-book.py'),str(B)],check=True)
for nm in ['reader-activity.webp','reader-activity-poster.webp','reader-route.webp','reader-route-poster.webp']:
 shutil.copyfile(B/'assets'/('r131-'+nm),ASSETS/('r140-'+nm))
shutil.copyfile(B/'book-review.png',ROOT/'book-review.png')
shutil.copyfile(TMP/'r128-registration-report.json',ROOT/'registration-report.json')
shutil.copyfile(TMP/'r128-motion.json',ROOT/'motion.json')
assert len(list(ASSETS.glob('*.webp')))==24
print('R140: 10 registered complete body atlases, 10 matching posters, 4 matching original painted portraits, identical geometry')
