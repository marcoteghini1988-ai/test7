#!/usr/bin/env python3
"""Stage-only Crypt: actual Mother is loaded before its pedestal shows it."""
import os,sys
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'
def one(s,a,b):
    if s.count(a)!=1:raise RuntimeError(('Crypt visual anchor',a[:100],s.count(a)))
    return s.replace(a,b,1)

# Presentation rarity only: choose the highest owned approved 3D edition for
# every mother, including C01/C02/C03. Do not change owned, stage access,
# restoration, installation, or the real inventory.
p=root/'cryptProgression.js'; s=p.read_text()
s=one(s,"import {rarityIndex} from '../fleetNext/shipRarity.js';","import {rarityIndex} from '../fleetNext/shipRarity.js';\nimport {hasOfficialMachineModel} from './officialMachineModels.js';")
anchor=next((x for x in s.splitlines() if "const card=['N00','E02'].includes(g.motherId)?" in x and 'copies.reduce(' in x),None)
assert anchor, 'Crypt collection/card anchor missing'
s=one(s,anchor,anchor+"""
  const officialCopies=copies.filter(c=>hasOfficialMachineModel('mother',g.motherId,c.rarita));
  const visualCard=(officialCopies.length?officialCopies:copies).reduce((best,c)=>!best||rarityIndex(c.rarita)>rarityIndex(best.rarita)?c:best,null);
""".rstrip('\n'))
s=one(s,"motherRarity:['N00','R01','E01','E02'].includes(g.motherId)?card?.rarita:undefined","motherRarity:visualCard?.rarita")
p.write_text(s)

# The existing gallery mounted a 2D front image immediately on Posa, then
# hid it as the asynchronous GLB finished. Do not mount that billboard for
# any official 3D edition, including the first React paint before gallery RAF.
p=root/'CryptLab.jsx';s=p.read_text()
s=one(s,"import {gallery} from './cryptGallery.js';","import {gallery} from './cryptGallery.js';\nimport {hasOfficialMachineModel} from './officialMachineModels.js';")
s=one(s,"const art=stations.map(s=>motherMachineBattleArt(s.guardian.motherId,s.motherRarity||nativeMotherRarity(s.guardian.motherId),'enemy',ASSET_ROOT));",
"""const rarities=stations.map(s=>s.motherRarity||nativeMotherRarity(s.guardian.motherId));
 const art=stations.map((s,i)=>motherMachineBattleArt(s.guardian.motherId,rarities[i],'enemy',ASSET_ROOT));
 const hasModel=stations.map((s,i)=>hasOfficialMachineModel('mother',s.guardian.motherId,rarities[i]));""")
s=one(s,"{!flat?stations.map((s,i)=>s.motherPlaced&&art[i]?<img ref={el=>images.current[i]=el} key={i} src={art[i]} alt={s.guardian.name}/>:null):",
"{!flat?stations.map((s,i)=>s.motherPlaced&&!hasModel[i]&&art[i]?<img hidden ref={el=>images.current[i]=el} key={i} src={art[i]} alt={s.guardian.name}/>:null):")
p.write_text(s)

p=root/'cryptGallery.js';s=p.read_text()
# A per-request ticket handles A→B→A while a previous loader is still
# decoding. The correct model remains hidden until the real ledger says Posa.
s=one(s," function machine(unit,station){",
""" function releaseMother(unit){
  unit.modelTicket=(unit.modelTicket||0)+1;
  if(unit.model){unit.bay.remove(unit.model);dispose(unit.model,unit.model.userData.ram);unit.model=null;}
  unit.modelKey=null;unit.loading=false;unit.error=false;
 }
 function machine(unit,station){""")
s=one(s,"""  if(unit.modelKey!==key){
   if(unit.model){unit.bay.remove(unit.model);dispose(unit.model,unit.model.userData.ram);unit.model=null;}
   unit.modelKey=key;unit.error=false;unit.loading=false;
  }""",
"""  if(unit.modelKey!==key){releaseMother(unit);unit.modelKey=key;}""")
s=one(s,"  unit.loading=true;\n  loader.load(url,g=>{","  unit.loading=true;\n  const ticket=++unit.modelTicket;\n  loader.load(url,g=>{")
s=one(s,"if(stopped||unit.modelKey!==key){dispose(g.scene,id==='N00');return}","if(stopped||unit.modelKey!==key||unit.modelTicket!==ticket){dispose(g.scene,true);return}")
s=one(s,"   unit.loading=false;dirty=true;\n  },undefined,()=>{if(unit.modelKey===key){unit.error=true;unit.loading=false;dirty=true}});",
"""   // The loaded geometry is not the placed Mother until draw() confirms the
   // exact current station/rarity and ledger state. A stale completion is
   // discarded, including when a rapid swipe returns to the same rarity.
   unit.model.visible=false;
   unit.loading=false;dirty=true;
  },undefined,()=>{if(!stopped&&unit.modelKey===key&&unit.modelTicket===ticket){unit.error=true;unit.loading=false;dirty=true}});""")
s=one(s,"""   if(active&&st.motherPlaced)machine(unit,st);
   if(!active&&unit.model){unit.bay.remove(unit.model);dispose(unit.model,unit.model.userData.ram);unit.model=null;}
   if(unit.model){unit.model.visible=st.motherPlaced;""",
"""   const rarity=st.motherRarity||nativeMotherRarity(st.guardian.motherId);
   const id=st.guardian.motherId,key=id+':'+rarity;
   const near=Math.abs(((i-position)%10+15)%10-5)<.51;
   const shouldLoad=active&&(st.motherPlaced||(near&&(st.machineOwned??st.owned)&&!st.guardian.designPending));
   // Warm only the selected Mother before the player taps Posa, and keep the
   // nearby placed models in view. This avoids eagerly decoding all ten GLBs.
   if(shouldLoad)machine(unit,st);
   else if(unit.modelKey!==null&&unit.modelKey!==undefined)releaseMother(unit);
   if(unit.model){unit.model.visible=active&&st.motherPlaced&&unit.modelKey===key;""")
s=one(s,"   if(images[i])images[i].hidden=!active||!!unit.model||z*Math.cos((position-i)*step)>=eyeZ-.2;",
"""   if(images[i])images[i].hidden=!active||!st.motherPlaced||
    !!officialMachineModelPath('mother',id,rarity,base+'assets')||
    !!unit.model||z*Math.cos((position-i)*step)>=eyeZ-.2;""")
s=one(s,"  canvas.dataset.models=bays.filter(b=>b.model).length;",
"""  canvas.dataset.models=bays.filter(b=>b.model?.visible).length;
  canvas.dataset.motherModelKeys=bays.map(b=>b.model?.visible?b.modelKey:'-').join('|');
  canvas.dataset.motherPreparedKeys=bays.map(b=>b.model?b.modelKey:'-').join('|');""")
p.write_text(s)
print('Cripta R49: preload GLB della rarita posseduta, nessun flash delle vecchie immagini, salvataggi intatti')
