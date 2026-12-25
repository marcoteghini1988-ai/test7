#!/usr/bin/env python3
"""Stage-only R53: physical Assetto, machines/repairs in lid, deck and cards fixed in the case base."""
from pathlib import Path
import os,sys,shutil
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=Path(sys.argv[1])/'src'/'overhaul'; here=Path(__file__).parent
def one(s,a,b):
    assert s.count(a)==1,(a[:120],s.count(a))
    return s.replace(a,b,1)
p=root/'Kit37.jsx';s=p.read_text()
# Keep all original machine state, repair and deck callbacks exactly as installed by R40.
s=one(s,'  {(trays.upper>0||trays.settling===\'upper\')&&<div className="kit44-support-tray"', '  <div className="kit53-rail kit53-rail-left" aria-hidden="true"><i/><b/></div><div className="kit53-rail kit53-rail-right" aria-hidden="true"><i/><b/></div>\n  {(trays.upper>0||trays.settling===\'upper\')&&<div className="kit44-support-tray"')
s=one(s,'{(trays.upper<1||trays.settling===\'upper\')&&<Kit40Machines key="mother"','{<Kit40Machines key="mother"')
s=one(s,'freeze={!!trays.dragging||!!trays.settling||trays.closing}/>}\n  </div>','freeze={trays.upper!==0||!!trays.dragging||!!trays.settling||trays.closing}/>}\n  </div>')
s=one(s,'  <div className="kit37-assetto kit44-cardtray" inert={trays.lower!==0||!!trays.dragging||!!trays.settling}>\n   <Kit46Rig kind="lower"/><div className="kit44-lower-skin" aria-hidden="true"/>','  <div className="kit37-assetto kit53-card-bays" inert={!!trays.dragging||!!trays.settling||trays.closing}>\n   <div className="kit53-card-divider" aria-hidden="true"><span>MAZZI</span><span>CARTE</span></div>')
# No additional view selector, no lower dummy hinged tray. Case remains on the original callback.
s=one(s,'return <Kit44Trays title={title} view={view} onView={onView} assetto={assetto} risorse={risorse} assettoArt={assettoArt} resourcesArt={resourcesArt}/>;', 'return <Kit44Trays title={title} assetto={assetto} assettoArt={assettoArt}/>;')
p.write_text(s)
for n in ('Kit44Trays.jsx','Kit53Assetto.css'):shutil.copyfile(here/n,root/n)
# Assetto-specific stylesheet is imported only by its case; do not touch resources or global HUD.
print('R53 Assetto: solid telescopic mother/support cassette; fixed deck and card bays; native repairs retained')
