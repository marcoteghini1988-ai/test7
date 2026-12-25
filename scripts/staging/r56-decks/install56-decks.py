#!/usr/bin/env python3
"""Stage-only native deck editor and unified card collection in Assetto."""
import os,sys,shutil,re
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'
kit=root/'overhaul/Kit37.jsx';work=root/'FleetCollectionWorkshop.jsx'
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
s=kit.read_text()
a=s.index(' function chooseDeck(slot){')
b=s.index('\n }',a)+3
assert 'selectApprovedDeckSlot' in s[a:b]
s=s[:a]+""" function openDeckSlot(slot){
  setNotice('');
  if(slot>=view.deckSlots){setDrawer('deckSlots');return}
  setDrawer('deck-'+slot);
 }"""+s[b:]
# compatibility if a prior installer still names the callback chooseDeck
s=s.replace('()=>chooseDeck(slot)','()=>openDeckSlot(slot)')
# Physical layout may be installed independently; drawer unchanged in that patch.
a=s.index('  {drawer&&<Kit37Drawer title=')
b=s.index('  </Kit37Drawer>}',a)+len('  </Kit37Drawer>}')
assert 'renderDeck(drawer)' in s[a:b]
s=s[:a]+"""  {drawer&&<Kit37Drawer title={drawer==='mothers'?'Macchine madri':drawer==='motherSlots'?'Slot Madri':drawer==='deckSlots'?'Slot mazzi':drawer.startsWith('deck-')?'Mazzo '+(Number(drawer.slice(5))+1):'Collezione'} close={closeLabel} onBack={()=>setDrawer(null)}>
   {drawer==='mothers'?mothers:drawer==='motherSlots'||drawer==='deckSlots'?renderUpgrade(drawer):<Kit56Deck key={drawer} slot={drawer.startsWith('deck-')?Number(drawer.slice(5)):null}/>}
  </Kit37Drawer>}"""+s[b:]
kit.write_text("import {Kit56Deck} from './Kit56Deck.jsx';\n"+s)
s=work.read_text()
work.write_text(one(s,'function FleetCardArt({','export function FleetCardArt({'))
for f in ('Kit56Deck.jsx','Kit56Deck.css'):shutil.copyfile(Path(__file__).parent/f,root/'overhaul'/f)
print('R56: native independent deck slots and unified owned cards by category/element; stage only.')
