#!/usr/bin/env python3
"""Stage-only R58.1: exact final rail coordinates for clerk arrival and rest."""
from pathlib import Path
import os,sys,shutil
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
jsx=root/'HomeBarClerk.jsx';clock=root/'home-bar-r34'/'motion.mjs'; shop=root/'ShopTrialRoom.jsx'
assert 'r58Sleeping' in jsx.read_text() and 'advance(ms)' in clock.read_text(),'R58 required'
s=shop.read_text()
a="import {centers as barCenters} from './home-bar-r34/motion.mjs';"
b="import {centers as barCenters, WIDTH as barWorldWidth} from './home-bar-r34/motion.mjs';"
assert s.count(a)==1,'native R55 rail import';s=s.replace(a,b)
a='<HomeBarClerk stop={stations[position]} overlay={page} canTalk={()=>performance.now()>=ignore.current} regional='
b='<HomeBarClerk stop={stations[position]} parkBounds={{left:-offset/span*barWorldWidth,right:(width-offset)/span*barWorldWidth}} overlay={page} canTalk={()=>performance.now()>=ignore.current} regional='
assert s.count(a)==1,'native R55 clerk anchor';s=s.replace(a,b)
shop.write_text(s)
shutil.copy2(here/'HomeBarClerk.jsx',jsx);shutil.copy2(here/'motion.mjs',clock)
print('R58.1: stop and rest coordinates derive from actual selected rail destination; never intermediate.')
