#!/usr/bin/env python3
"""R25: static authored residents only, leaving game/environment motion intact."""
from pathlib import Path
import sys,os,re,shutil
assert os.getenv('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
mode,base=sys.argv[1:];root=Path(base)

def patch(path,old,new):
 p=root/path;s=p.read_text();assert s.count(old)==1,(str(p),old,s.count(old));p.write_text(s.replace(old,new,1));print('R25 static:',path)
def append(path,css):
 p=root/path;p.write_text(p.read_text()+'\n/* R25: fixed residents, not global reduced motion. */\n'+css+'\n')
if mode=='source':
 root=root/'src/overhaul'
 # Reuse the still artwork already supplied by each station. No animated canvas.
 patch('npcMotion.jsx','src={active?motion:still}','src={still}')
 patch('HangarTecniciLocali.jsx','if(reduce.matches)paint(1,4,index!==1,\'banco\');else if(!document.hidden)raf=requestAnimationFrame(tick);',"paint(1,4,index!==1,'banco');")
 patch('StageCryptCurator.js','function update(now,position,zoom,reveal,reduced){','function update(now,position,zoom,reveal,reduced){\n  reduced=true; // R25: resident remains at its physical station')
 append('StageHomeGuide.css','''
.shg-resident img,.shg-lookout img{animation:none!important;transition:none!important}
.shg-residents[data-speaking=true] .shg-resident:has(.npc-motion-picture) .shg-pose-a,.shg-residents .shg-resident .shg-pose-a{opacity:1!important;visibility:visible!important}
.shg-residents[data-speaking=true] .shg-resident:has(.npc-motion-picture) .shg-pose-b,.shg-residents .shg-resident .shg-pose-b{display:none!important}
''')
 append('HangarTecniciLocali.css','.hangar-tecnico-sagoma{animation:none!important;transition:none!important}')
 # Existing illustrated staff are stationed at their own 4 positions. Dialogues and tap targets retained.
 print('R25: four separate stationary shop clerks; native walking prototype not installed')
elif mode=='stage':
 patch('campagna/residenti-locali/scene.js','image(name,!!on&&!reduced.matches&&!document.hidden)','image(name,false)')
 patch('campagna/npc-motion/foundry.js','const playing=!reduced.matches&&!document.hidden&&d.dataset.chamber===pane.dataset.view;','const playing=false;')
 patch('fulmine/residenti/scene.js',"((speaking||wrap.hidden||doc.hidden||reduceMotion.matches)?'-still':'')","'-still'")
 patch('fulmine/residenti/scene.js',"const reduced=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');","const reduced={matches:true};")
 append('fulmine/residenti/scene.css','''
.vt-resident-sprite img,.vt-work-upper,.vt-centrale-pressione,.vt-centrale-step,.vt-resident-sprite{animation:none!important;transition:none!important}
.vt-resident-layer[data-raster-work=true][data-speaking=true] .vt-resident-sprite .vt-resident-a,.vt-resident-layer .vt-resident-sprite .vt-resident-a{display:block!important;opacity:1!important;visibility:visible!important}
.vt-resident-layer[data-raster-work=true][data-speaking=true] .vt-resident-sprite .vt-resident-b,.vt-resident-layer .vt-resident-sprite .vt-resident-b{display:none!important;opacity:0!important;visibility:hidden!important}
.vt-centrale-persona .vt-ct-0{opacity:1!important}
.vt-centrale-persona :is(.vt-ct-intermedia,.vt-ct-4,.vt-centrale-step){opacity:0!important}
''')
 patch('fulmine/torre/scene.js',"const reduced=matchMedia('(prefers-reduced-motion: reduce)'),steps=","const reduced={matches:true,addEventListener(){},removeEventListener(){}},steps=")
 append('fulmine/torre/scene.css','.tf-presenza .tf-azione,.tf-presenza .tf-presidio-atlante{animation:none!important;transition:none!important}')
 patch('collaudo/officine/voltera-officina-lavori.js',"side+(matchMedia('(prefers-reduced-motion: reduce)').matches?'-idle':'')+'.webp'","side+'-idle.webp'")
 # Replace only local guardian pose-selection expressions; no changes to reward or travel timing.
 num=0
 for p in (root/'campagna').rglob('*.js'):
  old=p.read_text();lines=old.splitlines(keepends=True)
  for i,line in enumerate(lines):
   if 'npc-custodi-r7/' in line:
    lines[i]=re.sub(r'!reduce(?:d)?\.matches', 'false',line);num+=lines[i]!=line
  new=''.join(lines)
  if new!=old:p.write_text(new);print('R25 guardian still:',p.relative_to(root))
 assert num>=4,('guardian still routes missing',num)
 # Ensure still assets are preferred on all NPC-only raster fallback paths; keep deliberately separate copies of the original images available in git history.
 for folder in ['campagna/npc-motion','campagna/residenti-locali/luce-r7']:
  for still in (root/folder).glob('*-still.webp'):
   animated=still.with_name(still.name.replace('-still.webp','.webp'))
   if animated.exists():shutil.copy2(still,animated)
 print('R25: static regional workers, tower guards, workshops and existing still landmark guardians')
else:raise ValueError(mode)
