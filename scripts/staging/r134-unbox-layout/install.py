#!/usr/bin/env python3
"""Stage-only R134 unbox layout; presentation CSS only."""
import os,sys,hashlib
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging')
patch=(Path(__file__).parent/'layout.css').read_text()
files=['campagna/prismi/scene.css','fulmine/frammento/scene.css']
for name in files:
 p=root/name;s=p.read_text();assert 'R134 unbox layout:' not in s and '.f1-unbox' in s, name
for name in files:
 p=root/name;p.write_text(p.read_text()+patch);print(name,hashlib.sha256(p.read_bytes()).hexdigest())
