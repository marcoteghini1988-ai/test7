#!/usr/bin/env python3
"""Stage-only second, distinct inventory case; never modifies Assetto/overlay or HUD."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
for n in ('Inventory53Case.jsx','Inventory53Case.css','Inventory53Objects.mjs'):
 shutil.copyfile(here/n,root/n)
# R37 already supplies live native balances; inject only the third receptacle.
p=root/'Kit37.jsx';s=p.read_text()
a=s.index('export function Kit37Resources(')
head=s[:a];block=s[a:]
old=' const [detail,setDetail]=useState(null);'
assert block.count(old)==1, 'Kit37Resources state anchor'
block=block.replace(old,old+'\n const objectPocket=React.useContext(Inventory53ObjectContext);\n const shownGeneral=objectPocket?general.filter(([kind])=>kind!==\'repair\'):general;',1)
old="{general.map(([id,label,value])=>"
assert block.count(old)==1,'resource map anchor'
block=block.replace(old,"{shownGeneral.map(([id,label,value])=>",1)
old='''   </button>)}
  </div>
  <div className="kit37-centrals"'''
assert block.count(old)==1,'object pocket anchor'
block=block.replace(old,'''   </button>)}
   {objectPocket&&<Inventory53ObjectsPocket {...objectPocket}/>}
  </div>
  <div className="kit37-centrals"''',1)
p.write_text("import {Inventory53ObjectContext,Inventory53ObjectsPocket} from './Inventory53Case.jsx';\n"+head+block)
print('R53: separate live inventory with resource drawers, item wells, native map/diary archive and hinged enclosure')
