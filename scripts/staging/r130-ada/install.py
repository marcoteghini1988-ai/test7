#!/usr/bin/env python3
from pathlib import Path
import os,sys,hashlib,shutil
if os.environ.get('ECLISSI_STAGE_ONLY')!='1':raise SystemExit('stage-only')
stage=Path(sys.argv[1])
src=Path(__file__).parent/'assets'
manifest={'ada-parla.webp':'ba97929a099c67b393344d7147d4147e7cc37c3410be87f598da1e8297e741a0','ada-osserva.webp':'8eefd5be654dad6a9d0ac120925f0a9e3a3605ec702a4d0b214e6551d0b6fb3a'}
for name,expected in manifest.items():
 p=src/name;target=stage/'r128-monitor'/name; data=p.read_bytes()
 if hashlib.sha256(data).hexdigest()!=expected or not data.startswith(b'RIFF') or data[8:12]!=b'WEBP' or not target.exists():raise RuntimeError(name)
 shutil.copyfile(p,target)
print('R130 Ada civilian clothing, same two poses and exact transparent sprite dimensions')
