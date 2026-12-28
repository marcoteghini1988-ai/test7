#!/usr/bin/env python3
'''R153/R154: move only the eight remaining preboss encounters onto each field's authored stone anchor.''' 
import os,sys,hashlib
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'campagna/arene-elementali/arena-annulus-r18.mjs';s=p.read_text()
# Acqua screenshot game viewport x 71..873 y 214..1962. Mark at ~455,1254.
# 941x1672 original field uses the same cover() as paint: scale 1748/1672,
# horizontally cropped (source 983px across), y=.595. X corresponds to .482.
# Remaining anchors are existing individually measured medallion/platform centers
# in the original field art. Confirmed visually in the source field contact sheet.
# Do not alter Fulmine/Luce authored floor anchors, encounter proportions, assets,
# yaw, model shadow/airborne conventions, challenge logic or restored galleries.
patches=[
 ('acqua:[.502,.560,.083]','acqua:[.482,.595,.083]'),
 ("// R150 Fulmine: the user marked the crossing of the front gold arc and center aisle.\n  // Luce and Fulmine anchors follow the authored floor under the same .55 cover crop.\n  // Other arenas retain their existing placement and geometry.\n  const x=(r.width-fw)*.5+mark[0]*fw,y=(slug==='luce'||slug==='fulmine')?(r.height-fh)*.55+mark[1]*fh:r.height*.75;", "// R153/R154: use the actual authored floor point, never a fixed screen-height offset.\n  // Acqua matches the user's marked stone inside the circular field. Each other\n  // region uses its individually measured center under the same cover crop.\n  // Fulmine/Luce retain their already approved source anchors byte-for-byte.\n  const x=(r.width-fw)*.5+mark[0]*fw,y=(r.height-fh)*.55+mark[1]*fh;")
]
for old,new in patches:
 if new in s:continue
 assert s.count(old)==1, f'R153 placement drift: {old[:90]}'
 s=s.replace(old,new)
p.write_text(s);print(p,hashlib.sha256(p.read_bytes()).hexdigest())
