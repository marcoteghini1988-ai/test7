#!/usr/bin/env python3
"""Stage-only R56: simultaneous physical Mother and Support compartments."""
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'/'overhaul';here=Path(__file__).parent
def one(s,a,b):
    if s.count(a)!=1: raise RuntimeError(('R56 Assetto anchor',a[:140],s.count(a)))
    return s.replace(a,b,1)
p=root/'Kit37.jsx';s=p.read_text()
s=one(s,"import {Kit40Machines} from './Kit40Machines.jsx';","import {Kit40Machines,RepairEmblem} from './Kit40Machines.jsx';")
s=one(s,"import {Kit44Trays,Kit44TrayContext,Kit44CloseContext,Kit46Rig} from './Kit44Trays.jsx';","import {Kit44Trays,Kit44TrayContext,Kit44CloseContext} from './Kit44Trays.jsx';")
s=one(s,"import assettoArt from './kit37/case-assetto.webp';","import assettoArt from './kit37/case-assetto-r56.webp';")
s=one(s,"const trays=React.useContext(Kit44TrayContext);","const trays=React.useContext(Kit44TrayContext);const [machineFocus,setMachineFocus]=useState('mother');")
a=s.index(' return <section className="kit37-assetto" aria-label={t.loadout}>')
b=s.index('  {notice&&<p className="kit37-notice"',a)
assert 'kit53-card-bays' in s[a:b] and 'kit37-cards-people' in s[a:b] and 'kit44-upper-region' in s[a:b]
s=s[:a]+''' return <section className="kit37-assetto kit56-layout" aria-label={t.loadout}>
  <div className="kit44-upper-region kit56-machines kit56-mothers" data-focused={machineFocus==='mother'}
   inert={!!trays.dragging||trays.closing} onPointerDownCapture={e=>{if(e.target.closest('.kit40-machine-area'))setMachineFocus('mother')}} onFocusCapture={e=>{if(e.target.closest('.kit40-machine-area'))setMachineFocus('mother')}}>
   <span className="kit56-tray-title kit56-title-mothers" aria-hidden="true">MADRI</span>
   <Kit40Machines key="mother" kind="mother" view={view} inventory={inventory} ships={ships} ids={ids} equip={equip} onChanged={onChanged} busy={busy} freeze={!!trays.dragging||trays.closing}/>
   {[0,1,2].map(slot=><button type="button" key={slot} className={'kit37-deck-slot kit37-deck-slot-'+slot+' kit56-deck-slot'}
    aria-label={'Mazzo '+(slot+1)+(slot>=view.deckSlots?' · Slot da sbloccare':slot===chosen?' · Attivo':'')}
    aria-pressed={slot===chosen} onClick={()=>openDeckSlot(slot)}>
    <img className="kit37-card-stack" src={ASSET_ROOT+'/deck-backs/neutral_starter.png'} alt="" draggable="false" aria-hidden="true"/>
    <span className="kit56-pocket-engraving">Mazzo {slot+1}</span><small>{slot>=view.deckSlots?'🔒':slot===chosen?'Attivo':'Disponibile'}</small>
   </button>)}
  </div>
  <div className="kit56-machines kit56-supports" data-focused={machineFocus==='support'}
   inert={!!trays.dragging||trays.closing} onPointerDownCapture={e=>{if(e.target.closest('.kit40-machine-area'))setMachineFocus('support')}} onFocusCapture={e=>{if(e.target.closest('.kit40-machine-area'))setMachineFocus('support')}}>
   <span className="kit56-tray-title kit56-title-supports" aria-hidden="true">SUPPORTI</span>
   <Kit40Machines key="support" kind="support" view={view} inventory={inventory} ships={ships} ids={ids} equip={equip} onChanged={onChanged} busy={busy} freeze={!!trays.dragging||trays.closing}/>
   <button type="button" className="kit56-collection" onClick={()=>openDeck('collection')} aria-label="Collezione carte"><img className="kit37-card-stack" src={ASSET_ROOT+'/deck-backs/neutral_starter.png'} alt="" draggable="false" aria-hidden="true"/><span className="kit56-pocket-engraving">Collezione</span></button>
   <div className="kit40-repairs-count kit56-shared-repair" title="Riparazioni disponibili" aria-label={'Riparazioni disponibili · '+(repair.units+(repair.bonus||0))}><span className="kit56-pocket-engraving">Riparazioni</span><RepairEmblem/><b>{repair.units+(repair.bonus||0)}</b></div>
  </div>
'''+s[b:]
p.write_text(s)
p=root/'Kit40Machines.jsx';s=p.read_text()
s=one(s,'function RepairEmblem(){','export function RepairEmblem(){')
s=one(s,'data-kit40-slot={i} data-drop={drop===i}','data-kit40-slot={i} data-kit40-kind={kind} data-drop={drop===i}')
s=one(s,"setDrop(slot?+slot.dataset.kit40Slot:null)","setDrop(slot?.dataset.kit40Kind===kind?+slot.dataset.kit40Slot:null)")
s=one(s,"if(slot&&g.longConfirmed&&g.stable&&Math.hypot(dx,dy)>=9)place(g.unit,+slot.dataset.kit40Slot);","if(slot?.dataset.kit40Kind===kind&&g.longConfirmed&&g.stable&&Math.hypot(dx,dy)>=9)place(g.unit,+slot.dataset.kit40Slot);")
s=one(s,'onClick={()=>{setPanel(\'info\');setConfirm(null)}}>Info</button>', 'onClick={()=>{setPanel(\'info\');setConfirm(null)}}>Info {kind===\'mother\'?\'madre\':\'supporto\'}</button>')
p.write_text(s)
for n in ('Kit44Trays.jsx','Kit56Assetto.css'):shutil.copyfile(here/n,root/n)
shutil.copyfile(here/'case-assetto-r56.webp',root/'kit37'/'case-assetto-r56.webp')
print('R56 Assetto: two simultaneous physical machine trays, right-side deck slots and collection, native repair count, kind-safe drag')
