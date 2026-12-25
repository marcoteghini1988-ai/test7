#!/usr/bin/env python3
"""Stage only: raised counter and Lia's measured motion, four arrivals."""
from pathlib import Path
import shutil, os, sys
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
base=Path(__file__).parent
root=Path(sys.argv[1])/'src'/'overhaul'; assets=root/'home-bar-r34'
f=root/'ShopTrialRoom.jsx'; s=f.read_text()
old='const [position,move]=useState(stations.indexOf(station));'
assert s.count(old)==1, ('R44 native station anchor',s.count(old))
s=s.replace(old,'const [position,move]=useState(globalThis.__eclissiStageStorage===true&&!market&&!shopTrial&&!pending?0:stations.indexOf(station));',1)
f.write_text(s)
for name in ('HomeBarClerk.jsx','HomeBarClerk.css'):shutil.copy2(base/name,root/name)
for p in assets.glob('atlas-*.webp'):p.unlink()
for p in base.glob('atlas-*.webp'):shutil.copy2(p,assets/p.name)
assert len(list(assets.glob('atlas-*.webp')))==2
for name in ('motion.mjs','native-motion.json','shop-bar-r34.webp','bar-foreground.webp','portrait.webp','clerk-still.webp'):shutil.copy2(base/name,assets/name)
print('R44 native Home shop, four sides, one clerk, raised counter; regional and official untouched')
