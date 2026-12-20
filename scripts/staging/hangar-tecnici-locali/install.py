#!/usr/bin/env python3
"""Modifica reversibile soltanto dei tre vani nativi dell'Hangar della Home."""
import os, sys, shutil
from pathlib import Path
assert os.environ.get('STAGE_NATIVE_UNLOCKS')=='1', 'solo build nativa di collaudo'
root=Path(sys.argv[1])/'src'/'overhaul'
target=root/'VillagePanels.jsx'
here=Path(__file__).parent
text=target.read_text()
imp="import HangarTecniciLocali from './HangarTecniciLocali.jsx';\n"
anchor='  <img className="workshop-room" alt="" draggable="false" src={room}/>'
actor='\n  <HangarTecniciLocali index={index} selected={selected} phase={phase}/>'
if imp not in text:
    assert text.count(anchor)==1 and 'function WorkshopBay({index,unit,selected,label,actions,onTap,phase})' in text
    target.write_text(imp+text.replace(anchor,anchor+actor))
for name in ['HangarTecniciLocali.jsx','HangarTecniciLocali.css']:
    shutil.copyfile(here/name,root/name)
dest=root/'hangar-tecnici'
dest.mkdir(exist_ok=True)
for name in ['centrale','sinistra','destra']:
    for suffix in ['.webp','-ridotto.webp']:
        shutil.copyfile(here/'arte'/(name+suffix),dest/(name+suffix))
