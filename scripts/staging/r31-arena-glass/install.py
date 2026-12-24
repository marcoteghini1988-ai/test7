#!/usr/bin/env python3
"""Stage only. Separate fixed field from sliding translucent Home glass panels."""
from pathlib import Path
import os,sys
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'Sandbox only'
p=Path(sys.argv[1])/'src/overhaul/arena-annulus-r13.mjs'
s=p.read_text()
anchor=' const gates=Array.from({length:count},()=>({open:-1,bitmap:gateCanvas()}));\n'
code=""" // Keep the original graphite photograph only for the door's solid mullions.
 // The photographed stadium behind the glazing must never travel with a leaf.
 // Each window is calibrated on the approved R29 door at its native 1254x1254.
 // Cut optical apertures inside the actual seals, then add neutral translucent
 // glazing. All stadium pixels are drawn exactly once, in buildGate below.
 const leafTexture=document.createElement('canvas');
 leafTexture.width=door.width;leafTexture.height=door.height;
 {
  const lx=leafTexture.getContext('2d',{alpha:true});lx.drawImage(door,0,0);
  lx.save();lx.scale(door.width/1254,door.height/1254);
  const glazing=(l,t,r,b)=>{
   lx.clearRect(l,t,r-l,b-t);
   const tint=lx.createLinearGradient(0,t,0,b);
   tint.addColorStop(0,'rgba(118,132,142,.17)');
   tint.addColorStop(.24,'rgba(105,119,128,.11)');
   tint.addColorStop(1,'rgba(84,101,111,.15)');
   lx.fillStyle=tint;lx.fillRect(l,t,r-l,b-t);
   lx.fillStyle='rgba(195,210,217,.16)';lx.fillRect(l,t,r-l,1);
  };
  glazing(131,207,607,340);glazing(649,207,1123,340);
  for(const [a,b] of [[131,275],[293,443],[459,607],[649,795],[813,963],[979,1123]]){
   glazing(a,379,b,816);glazing(a,837,b,1147);
  }
  lx.restore();
 }
"""
assert s.count(anchor)==1
s=s.replace(anchor,anchor+code)
for a,b in [('x.drawImage(door,ds,dy,dw,dh,px-shift,py,pw*.5,ph);','x.drawImage(leafTexture,ds,dy,dw,dh,px-shift,py,pw*.5,ph);'),('x.drawImage(door,door.width*.5,dy,dw,dh,px+pw*.5+shift,py,pw*.5,ph);','x.drawImage(leafTexture,door.width*.5,dy,dw,dh,px+pw*.5+shift,py,pw*.5,ph);')]:
 assert s.count(a)==1
 s=s.replace(a,b)
p.write_text(s)
print('Home optical layering: static arena field, real translucent panes, original mullions slide only.')
