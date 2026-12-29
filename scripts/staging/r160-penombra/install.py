#!/usr/bin/env python3
"""R160 Penumbra: calibrate native worker routes/contacts to the visible painted fixtures."""
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-stage/campagna/centrali/r134-crew.mjs')
s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1, a[:80]
 s=s.replace(a,b)
replace("  crediti:{x:[.198,.404,.608,.81],floor:.704,control:.614,role:'regolatori delle celle schermate'},\n  energia:{x:[.234,.412,.591,.769],floor:.709,control:.612,role:'alimentatori schermati'}},", "  // R160: the brass lower ring and the copper collars are actual reachable\n  // fittings, not the floor-level decorative vents. In both formats the\n  // foot line is just in front of the painted plinth (393: at 562/579,\n  // Fold: at 632/654); the existing native scale is retained.\n  crediti:{x:[.215,.421,.625,.827],floor:.660,control:.570,role:'giunti in ottone dell’anello inferiore'},\n  energia:{x:[.218,.396,.576,.754],floor:.680,control:.583,role:'collari in rame delle camere di energia'}},")
replace("  if(slug!=='luce'&&!waterHD)return target;", "  if(slug==='ombra'){\n   const {r,v,width:W}=dimensions();\n   const x=clamp((v.left-r.left)/W+.09,.07,.17);\n   return {...target,x,slot:-1,kind:'idle',zone:'corridoio dei macchinari'};\n  }\n  if(slug!=='luce'&&!waterHD)return target;")
replace("  const steps=waterHD?", "  // The Ombra worker inspects only powered deposits and never idles in\n  // the empty area at the opposite end of the hall. Upgrades continue to\n  // override this route and use the native tool action on the next cell.\n  const ombraSteps=slug==='ombra'?Array.from({length:lv},(_,j)=>geo((slot+j)%lv)).filter(Boolean).flatMap(site=>[move(site),action(level()>0?'work':'idle',site,level()>0?undefined:2200),action('idle',site,700)]):null;\n  const steps=ombraSteps|| (waterHD?")
replace("move(target),action('idle',target,400)];", "move(target),action('idle',target,400)]);")
p.write_text(s)
