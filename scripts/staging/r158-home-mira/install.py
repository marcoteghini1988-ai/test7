#!/usr/bin/env python3
"""R158 Biblioteca Mira: use exact approved original rear illustration rather than its downsampled derivative."""
from pathlib import Path
import os,sys,hashlib
assert os.environ.get("ECLISSI_STAGE_ONLY")=="1"
root=Path(sys.argv[1] if len(sys.argv)>1 else "dist-stage")
assert root.name in ("dist-stage","dist-staging","candidate")
p=root/"assets/index-4C3M3Nce.js"
s=p.read_text()
old='DZe="/test7/collaudo-gioco/assets/home-window-still-DbuAJ7Y2.webp"'
new='DZe="/test7/collaudo-gioco/assets/album-finestra-DK6PcEg-.webp"'
assert s.count(old)==1 and s.count(new)==0, "R158 Mira exact mapping drift"
assert 'function FO({name:e,active:t=!0,className:a="",fallback:i,alt:n=""}){const r=aV(e,!0)||i;' in s, "FO native static selection drift"
assert 'name:"home-window",active:!N&&!I,fallback:dP("album","finestra")' in s, "Mira native rear pose drift"
assert '"assets/album-finestra-DK6PcEg-.webp"' in (root/"asset-map.json").read_text()
s=s.replace(old,new)
p.write_text(s)
print("R158 Mira original HD 162x630, same alpha geometry; canonical app SHA256",hashlib.sha256(p.read_bytes()).hexdigest())
