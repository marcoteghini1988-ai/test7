#!/usr/bin/env python3
"""R158 geometry for four regional workshops; anchors are measured from the
exact original 1024x1536 authored room artwork and native frame 24 hand/sole.
No mechanics, machine, text, palette, render timeline or other city edits."""
from pathlib import Path
import sys
p=Path(sys.argv[1])/'collaudo/officine/crew-r55/crew.mjs';s=p.read_text()
tag='// R158_LATE_WORKSHOP_CONTACT'
if tag in s:sys.exit(0)
anchor='function r158WorkshopGeometry(s){'
assert s.count(anchor)==1,'apply after coordinated Metallo contact registry'
text="""// R158_LATE_WORKSHOP_CONTACT: measured ORIGINAL room art 1024x1536, not
// screen snapshots distorted by Fold. Each endpoint corresponds to an actual
// physical worktop, turbine valve, pipe manifold, stone grinder or gravimetric
// control. Body-native span/stance convert from real hand reach to foot center.
const r158LateWorkshops=Object.freeze({
 vento:{
  mother:{left:[130,862],right:[900,861],hand:[.277,-.363],height:[158,196],bend:2.5},
  support:{left:[138,846],right:[910,823],hand:[.330,-.332],height:[156,192],bend:2.0}},
 fuoco:{
  mother:{left:[110,862],right:[861,850],hand:[.330,-.359],height:[160,200],bend:1.6},
  support:{left:[120,830],right:[910,810],hand:[.277,-.363],height:[154,192],bend:1.6}},
 terra:{
  mother:{left:[190,800],right:[870,800],hand:[.277,-.363],height:[152,192],bend:1.3},
  support:{left:[165,850],right:[850,848],hand:[.330,-.332],height:[156,195],bend:1.5}},
 gravita:{
  mother:{left:[155,780],right:[851,808],hand:[.330,-.332],height:[155,195],bend:1.25},
  support:{left:[160,763],right:[900,800],hand:[.277,-.363],height:[152,192],bend:1.15}}
});
function r158LateGeometry(s){
 const p=r158LateWorkshops[s.node.dataset.city]?.[s.node.dataset.side];if(!p)return null;
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,h=lerp(...p.height)*s.height/lerp(852,1080);
 // Every room image fills the physical bay rectangle with original UV.
 // The existing timeline has a 90.0924% bottom-pivot and a 3:4 tile ratio.
 const handDx=p.hand[0]*h*.75/s.width*100,handDy=p.hand[1]*h/s.height*100;
 return {lx:p.left[0]/1024*100+handDx,ly:p.left[1]/1536*100-handDy,
 rx:p.right[0]/1024*100-handDx,ry:p.right[1]/1536*100-handDy,bend:p.bend,h};
}
"""
s=s.replace(anchor,text+anchor)
anchor2="if(s.node.dataset.r131Art!=='r158')return null;"
assert s.count(anchor2)==1
s=s.replace(anchor2,anchor2+"\n const regional=r158LateGeometry(s);if(regional)return regional;")
p.write_text(s)
print('R158 four native workshop geometry anchors installed')
