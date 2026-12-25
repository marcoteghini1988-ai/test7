#!/usr/bin/env python3
"""Stage-only R59: two portrait deck wells per physical tray, repairs bottom left."""
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'/'overhaul';here=Path(__file__).parent
def one(s,a,b):
    if s.count(a)!=1: raise RuntimeError(('R59 Assetto anchor',a[:140],s.count(a)))
    return s.replace(a,b,1)
p=root/'Kit37.jsx';s=p.read_text()
s=one(s,"import assettoArt from './kit37/case-assetto-r56.webp';","import assettoArt from './kit37/case-assetto-r59.webp';")
# Reuse precisely the existing native editor callback and deck buttons.
a=s.index('   {[0,1,2].map(slot=><button type="button" key={slot}')
b=s.index('   </button>)}',a)+len('   </button>)}')
deck=s[a:b]
assert "openDeckSlot(slot)" in deck and 'aria-pressed={slot===chosen}' in deck
s=s[:a]+deck.replace('{[0,1,2].map','{[0,1].map',1)+s[b:]
a=s.index('   <button type="button" className="kit56-collection"')
s=s[:a]+deck.replace('{[0,1,2].map','{[2].map',1)+'\n'+s[a:]
# Count is the third lower-left recess. No storage/economy changes.
s=one(s,'className="kit40-repairs-count kit56-shared-repair"','className="kit40-repairs-count kit56-shared-repair kit59-repair-pocket"')
p.write_text(s)
p=root/'Kit44Trays.jsx';s=p.read_text()
s=one(s,"import './Kit56Assetto.css';","import './Kit56Assetto.css';\nimport './Kit59Assetto.css';")
s=one(s,'kit44-case kit56-case"','kit44-case kit56-case kit59-case"')
p.write_text(s)
shutil.copyfile(here/'Kit59Assetto.css',root/'Kit59Assetto.css')
shutil.copyfile(here/'case-assetto-r59.webp',root/'kit37'/'case-assetto-r59.webp')
print('R59 Assetto: 4 portrait deck wells, 3 native deck entries, collection, engraved labels, repair count lower left')
