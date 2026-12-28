#!/usr/bin/env python3
'''R150: Fulmine encounter ground plane at the user's exact X on the authored floor.''' 
import os,sys,hashlib
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'campagna/arene-elementali/arena-annulus-r18.mjs';s=p.read_text()
# User screenshot: viewport 562x1229, mark approx (296,706); cover
# width 691, source normalized x=.5217,y=.5744. Keep R145 sizes.
patches=[('fulmine:[.501,.450,.083]','fulmine:[.522,.574,.083]'),("// R147 Luce: feet centered on the measured gold star, at the exact same crop as the painted field. Other cities retain their approved R145 near placement.\n  const x=(r.width-fw)*.5+mark[0]*fw,y=slug==='luce'?(r.height-fh)*.55+mark[1]*fh:r.height*.75;", "// R150 Fulmine: the user marked the crossing of the front gold arc and center aisle.\n  // Luce and Fulmine anchors follow the authored floor under the same .55 cover crop.\n  // Other arenas retain their existing placement and geometry.\n  const x=(r.width-fw)*.5+mark[0]*fw,y=(slug==='luce'||slug==='fulmine')?(r.height-fh)*.55+mark[1]*fh:r.height*.75;")]
for old,new in patches:
 if new in s:continue
 assert s.count(old)==1, f'R150 drift: {old[:90]}'
 s=s.replace(old,new)
p.write_text(s);print(p,hashlib.sha256(p.read_bytes()).hexdigest())
