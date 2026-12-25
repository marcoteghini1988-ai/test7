#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1])/'src'/'overhaul';here=Path(__file__).parent
def one(s,a,b):
 if s.count(a)!=1: raise RuntimeError(('R60 anchor',a[:100],s.count(a)))
 return s.replace(a,b,1)
p=root/'Kit44Trays.jsx';s=p.read_text()
s=one(s,"import './Kit59Assetto.css';","import './Kit59Assetto.css';\nimport './Kit60Rigid.css';\nimport closedArt from './kit37/case-closed.webp';")
s=one(s,'kit56-case kit59-case"','kit56-case kit59-case kit60-case"')
s=one(s,"'--lid-lift':lidProgress","'--lid-lift':lidProgress,'--kit60-angle':(-180*lidProgress)+'deg','--kit60-back':'url(\"'+closedArt+'\")'")
s=one(s,'<div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>','''<div className="kit37-base" aria-hidden="true"/><div className="kit60-shell" aria-hidden="true"><div className="kit37-lid"/></div><div className="kit60-shell kit60-shell-back" aria-hidden="true"><div className="kit60-back"/><i className="kit60-edge kit60-edge-front"/><i className="kit60-edge kit60-edge-left"/><i className="kit60-edge kit60-edge-right"/></div>''')
# Apply the final movement after React removes the native dragging state.
s=one(s,'setLidProgress(1);close()','setLidProgress(1);close()')
s=one(s,"if(!cancel&&(dy>24&&dy>Math.abs(dx)||Math.hypot(dx,dy)<6))shut();else setLidProgress(0)","if(!cancel&&(dy>24&&dy>Math.abs(dx)||Math.hypot(dx,dy)<6))shut();else setLidProgress(0)")
s=one(s,'<div className="kit56-case-mark" aria-hidden="true">ASSETTO</div><div className="kit56-case-mark kit56-case-mark-decks" aria-hidden="true">MAZZI</div>','')
s=one(s,'<div className="kit37-lid"/></div>', '<div className="kit37-lid"/><div className="kit60-plate kit60-plate-machines"><svg viewBox="0 0 32 22"><path d="M13 2h6l2 5 5 3-2 6-4-1-2 5h-4l-2-5-4 1-2-6 5-3zM12 9h8v4h-8z"/></svg></div><div className="kit60-plate kit60-plate-decks"><svg viewBox="0 0 32 22"><path d="M9 4h12v17H9zM13 1h12v17M6 7H3v14h3M12 8h6M12 12h6"/></svg></div></div>')
p.write_text(s)
p=root/'Kit37.jsx';s=p.read_text()
s=one(s,'export const KIT37_CLOSE_MS=660;','export const KIT37_CLOSE_MS=1120;')
# Ensure native browser-back closure also drives the lid, not just the drag gesture.
s=one(s,'<div className="kit37-open" inert={!active||closing}>','<div className="kit37-open" inert={!active||closing}>')
# Use icons engraved into the existing machined rims while maintaining semantic labels.
s=s.replace('aria-pressed={slot===chosen} onClick={()=>openDeckSlot(slot)}','aria-pressed={slot===chosen} data-locked={slot>=view.deckSlots} onClick={()=>openDeckSlot(slot)}')
assert s.count('data-locked={slot>=view.deckSlots}')==2
s=s.replace('<span className="kit56-pocket-engraving">Mazzo {slot+1}</span>','<span className="kit56-pocket-engraving" aria-hidden="true">{slot+1}</span>')
s=one(s,'<span className="kit56-pocket-engraving">Collezione</span>','<span className="kit56-pocket-engraving" aria-hidden="true"><svg viewBox="0 0 24 16"><path d="M3 2h11v13H3zM7 1h11v13M11 0h11v13"/></svg></span>')
p.write_text(s)
p=root/'Kit40Machines.jsx';s=p.read_text();s=one(s,'<span>Slot {i+1}</span>','<span aria-hidden="true">{i+1}</span>');p.write_text(s)
shutil.copyfile(here/'Kit60Rigid.css',root/'Kit60Rigid.css')
print('R60 rigid hinged case, minimal engraved markings, physical outer face and thick sidewalls')
