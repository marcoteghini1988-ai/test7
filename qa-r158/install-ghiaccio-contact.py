#!/usr/bin/env python3
"""Metallo's calibrated native workshop geometry patch is required first.
Ghiaccio-only contact at real left shelves/benches and right forge/service cabinet."""
from pathlib import Path
import sys
base=Path(sys.argv[1]);p=base/'collaudo/officine/crew-r55/crew.mjs';s=p.read_text()
if 'R158_GHIACCIO_CONTACT' not in s:
 def once(a,b):
  global s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 once("function r158WorkshopGeometry(s){","""// R158_GHIACCIO_CONTACT: cold-room shelf and worktops, not the void
// beside the forge. Explicit native stature/foot registration by viewport.
function ghiaccioGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return mother?{lx:lerp(22.2,18.4),ly:lerp(63.1,63.1),rx:lerp(77.8,81.5),ry:lerp(63.05,63.05),bend:.28,h:lerp(160,205)*s.height/lerp(852,1080)}:
 {lx:lerp(22.0,19.8),ly:lerp(60.05,60.05),rx:lerp(77.2,76.5),ry:lerp(60.05,60.05),bend:.28,h:lerp(156,194)*s.height/lerp(852,1080)};
}
function r158WorkshopGeometry(s){""")
 once("s.node.dataset.city==='metallo'?metalloGeometry(s):null;","s.node.dataset.city==='metallo'?metalloGeometry(s):s.node.dataset.city==='ghiaccio'?ghiaccioGeometry(s):null;")
 p.write_text(s)
