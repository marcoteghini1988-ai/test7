#!/usr/bin/env python3
"""R132 only: reliable native short-touch seal/tray and viewport-safe instruction."""
from pathlib import Path
import os,sys,hashlib
if os.getenv('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('stage-only opt-in missing')
root=Path(sys.argv[1])
if root.name not in ('dist-stage','dist-staging'): raise SystemExit('stage destination required')
room=root/'fulmine/frammento'
js=room/'scene.js'
style=room/'scene.css'
a="      if(!cancel&&p>=.66)complete();else if(cancel||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}"
b="      const delta=Math.hypot(e.clientX-x,e.clientY-y);\n      // A genuine short touch completes on release; Chromium can suppress the\n      // subsequent synthetic click after pointer capture. Long/sideways and\n      // cancelled gestures still require the native directional threshold.\n      if(!cancel&&(p>=.66||delta<=8))complete();else if(cancel||delta>10)noClickUntil=performance.now()+360;}"
source=js.read_text()
if source.count(a)!=1: raise RuntimeError('Expected once: native release')
newcss=style.read_text()+"\n/* R132 pack gestures: the scene art is wider than a closed phone viewport.\n   Keep the native instruction inside the actual screen, not the art plate. */\n.f1-room .f1-unbox footer{width:min(100%,calc(100vw - 24px));left:50%;transform:translateX(-50%);white-space:normal;text-wrap:balance;line-height:1.28;min-height:48px;display:flex;align-items:center;text-align:center;padding:0 5px}\n"
js.write_text(source.replace(a,b,1))
style.write_text(newcss)
for f in (js,style): print(f.relative_to(root),hashlib.sha256(f.read_bytes()).hexdigest())
