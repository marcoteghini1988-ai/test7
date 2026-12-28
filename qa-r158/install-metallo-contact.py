#!/usr/bin/env python3
"""Metallo native workshop contact registration measured from actual 393/720 screenshots.
Only native Metallo workers modified; official assets, machine controls, economy and guide untouched."""
from pathlib import Path
import sys
base=Path(sys.argv[1]);p=base/'collaudo/officine/crew-r55/crew.mjs';s=p.read_text()
if 'R158_METALLO_CONTACT' not in s:
 def once(a,b):
  global s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 once("function resize(s){","""// R158_METALLO_CONTACT: painted left tool table/caged shelves and right
// forge worktop/orange service station. Grounded stature and hand approach
// measured on the actual native portrait and unfolded room, not canvas margins.
function metalloGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return mother?{lx:lerp(22.4,21.25),ly:lerp(60.4,60.4),rx:lerp(77.6,83.33),ry:lerp(60.4,60.4),bend:.28,h:lerp(155,200)*s.height/lerp(852,1080)}:
 {lx:lerp(21.9,18.6),ly:lerp(60.7,60.7),rx:lerp(77.4,77.1),ry:lerp(60.7,60.7),bend:.28,h:lerp(156,192)*s.height/lerp(852,1080)};
}
function r158WorkshopGeometry(s){
 if(s.node.dataset.r131Art!=='r158')return null;
 return s.node.dataset.city==='fulmine'?fulmineGeometry(s):s.node.dataset.city==='metallo'?metalloGeometry(s):null;
}
function resize(s){""")
 old="s.node.dataset.city==='fulmine'&&s.node.dataset.r131Art==='r158'?fulmineGeometry(s):null"
 assert s.count(old)==2;s=s.replace(old,"r158WorkshopGeometry(s)")
 once("if(s.node.dataset.city==='fulmine'&&result.art==='r158')resize(s);","if(result.art==='r158')resize(s);")
 # preserve native exact stature up to 206 px existing bound
 p.write_text(s)
