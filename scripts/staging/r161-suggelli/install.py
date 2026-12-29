#!/usr/bin/env python3
from pathlib import Path
import sys
p=Path(sys.argv[1])/'campagna/suggelli-ombra/scene.css'
data=p.read_text()
marker='/* R161 — Ombra only.'
assert '.os-frame' in data and '#sala-quattro-suggelli' in data
patch='/* R161 — Ombra only. The custodians inspect the physical suggello from the\n   side of its arch, standing on the floor beside the rails. Retain the native\n   R142 inspection sequence; mirror the second guide to face the lock. */\n#sala-quattro-suggelli .os-frame .r134-custode[data-r134-city="ombra"]{\n  left:max(20.5%,calc((100% - 100vw) / 2 + 5.7vh + 7px));\n  top:69%;\n  height:34%;\n  z-index:3;\n}\n#sala-quattro-suggelli .os-frame .r134-custode[data-r134-city="ombra"][data-r134-room="1"]{\n  left:min(79.5%,calc(100% - (100% - 100vw) / 2 - 5.7vh - 7px));\n}\n#sala-quattro-suggelli .os-frame .r134-custode[data-r134-city="ombra"][data-r134-room="1"] .r134-figure{\n  transform:scaleX(-1);\n}\n'
if marker in data:
    data=data[:data.index(marker)].rstrip()+'\n'
p.write_text(data+patch)
