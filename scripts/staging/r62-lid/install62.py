#!/usr/bin/env python3
from pathlib import Path
import os,sys,shutil
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('stage-only installer')
root=Path(sys.argv[1])/'src'/'overhaul';here=Path(__file__).parent
p=root/'Kit44Trays.jsx';s=p.read_text();a="import './Kit60Rigid.css';"
if s.count(a)!=1 or 'kit60-edge-front' not in s:raise RuntimeError('R62 requires R60 rigid case')
p.write_text(s.replace(a,a+"\nimport './Kit62Lid.css';",1))
shutil.copyfile(here/'Kit62Lid.css',root/'Kit62Lid.css')
print('R62: volumetric chamfered suitcase lid fascia and true extruded side faces')
