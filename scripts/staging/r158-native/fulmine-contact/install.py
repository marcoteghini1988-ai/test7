#!/usr/bin/env python3
"""R158 follow-up: Fulmine workshop visual contact only. Uses native R158 workers
and actual painted bench/aisle registration measured at 393 and 720. No mechanic,
guide, machine, orientation, other city, or existing pose timeline edits."""
from pathlib import Path
import sys
base=Path(sys.argv[1]);p=base/'collaudo/officine/crew-r55/crew.mjs';s=p.read_text()
def once(s,a,b):
 assert s.count(a)==1,a;return s.replace(a,b)
if 'R158_FULMINE_CONTACT' not in s:
 a="function resize(s){"
 b="""// R158_FULMINE_CONTACT: left tool workbench and right tool/spool shelf.
// Phone and Fold coordinates measured from actual native screenshots. Foot
// stays on the dry aisle in front of furniture; hand reaches painted worktop.
function fulmineGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return {lx:lerp(30.2,29.3),ly:lerp(59.4,59.15),rx:lerp(71.3,73.0),ry:lerp(59.2,58.9),bend:.28,h:lerp(mother?146:143,mother?180:176)*s.height/lerp(852,1080)};
}
"""+a
 s=once(s,a,b)
 s=once(s,"const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null;\n const h=aq?aq.h:","const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null,fl=s.node.dataset.city==='fulmine'&&s.node.dataset.r131Art==='r158'?fulmineGeometry(s):null;\n const h=fl?fl.h:aq?aq.h:")
 s=once(s,"w=rect.width*(aq?aq.rx-aq.lx:","w=rect.width*(fl?fl.rx-fl.lx:aq?aq.rx-aq.lx:")
 # Recalculate actual gait repetitions for shorter real bench span, no foot slide.
 s=once(s,"metres('walk')),aq?0:1,7);","metres('walk')),(aq||fl)?0:1,7);")
 a="const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null;\n if(aq){({lx,ly,rx,ry,bend}=aq);}"
 b="const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null,fl=s.node.dataset.city==='fulmine'&&s.node.dataset.r131Art==='r158'?fulmineGeometry(s):null;\n if(aq){({lx,ly,rx,ry,bend}=aq);}\n if(fl){({lx,ly,rx,ry,bend}=fl);}"
 s=once(s,a,b)
 s=once(s,"const tileHeight=aq?clamp(aq.h*(1+depth*.006),130,264):","const tileHeight=fl?clamp(fl.h*(1+depth*.006),115,206):aq?clamp(aq.h*(1+depth*.006),130,264):")
 s=once(s,"s.node.style.setProperty('--tech-height',aq?tileHeight.toFixed(2)+'px':","s.node.style.setProperty('--tech-height',(aq||fl)?tileHeight.toFixed(2)+'px':")
 a="if(aq){s.node.style.height=tileHeight.toFixed(2)+'px';s.node.style.transform='translate(-50%,-91.3%)';}"
 b=a+"\n if(fl){s.node.style.height=tileHeight.toFixed(2)+'px';s.node.style.transform='translate(-50%,-90.0924%)';}"
 s=once(s,a,b)
 # Initial geometry was measured before atlas ready; resize immediately after
 # changing r131Art so first route adopts correct stride count.
 a="s.node.dataset.r131Art=result.art;s.ready=true;paint(s);wake();"
 b="s.node.dataset.r131Art=result.art;s.ready=true;if(s.node.dataset.city==='fulmine'&&result.art==='r158')resize(s);paint(s);wake();"
 s=once(s,a,b)
 p.write_text(s)
