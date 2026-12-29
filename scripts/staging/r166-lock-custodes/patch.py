#!/usr/bin/env python3
from pathlib import Path
import difflib,re,json
D=Path(__file__).parent
base=D/'base';out=D/'candidate'
# x/y/height in the actual native room plate, mirrored only when right of
# the lock. Acqua stays on the accessible stone quay; Gravita has a small
# LEFT-wall keyhole (19/20%), so both residents approach from the right.
GEOM={
 'luce':[[27,68,31,False],[73,68,31,True]],
 'acqua':[[29,89,29,False],[71,89,29,True]],
 'ombra':[[20.5,69,34,False],[79.5,69,34,True]],
 'metallo':[[21,77,32,False],[79,77,32,True]],
 'ghiaccio':[[25,76,31,False],[76,76,31,True]],
 'vento':[[28,63,30,False],[73,63,30,True]],
 'fuoco':[[22,72,32,False],[78,72,32,True]],
 'terra':[[21,75,31,False],[79,75,31,True]],
 'gravita':[[43,73,30,True],[43,73,30,True]],
}
RATIO={p.stem.replace('-still',''):__import__('PIL.Image',fromlist=['Image']).open(p).size for p in (D/'existing').glob('*still.webp')}
# R134 module is embedded in the nine native building entry scripts. Replace
# only the presentation lines; reward code, guide dialogue, state untouched.
paths=['campagna/prismi/scene.js','campagna/dischi-rame/scene.js','campagna/conchiglia/conchiglia.js','campagna/suggelli-ombra/scene.js','campagna/caveau-metallo/scene.js','campagna/ghiaccio-interni/locks/scene.js','campagna/vento-interni/locks.js','campagna/terra-interiors/locks.js','campagna/cassaforte-gravita/scene.js','fulmine/frammento/scene.js']
# Confirm one copy per route; preserve original app code and shared text.
patch=[]
for rel in paths:
 p=base/rel;src=p.read_text();new=src
 if 'R134: scene-specific civilian custodians' in new:
  old="const blocked=(frame)=>!!frame.closest('[inert]')||!!frame.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||(frame.dataset.fase!=null&&frame.dataset.fase!=='inizio')||Number(frame.dataset.phase)>0;"
  assert new.count(old)==1,rel
  replacement="// R166: the resident remains alive during dialogue, after opening and at rest; pause only if genuinely obscured.\nconst blocked=(frame)=>!frame||!!frame.closest('[inert]')||[...(frame.closest('dialog')?.querySelectorAll('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||[])].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));\nconst studyGeometry="+json.dumps(GEOM,separators=(',',':'))+";\nconst studyRatio="+json.dumps(RATIO,separators=(',',':'))+";"
  new=new.replace(old,replacement)
  old="||s.active!==i||s.open!==null||blocked("
  assert new.count(old)==1,rel
  new=new.replace(old,"||s.active!==i||blocked(")
  old="b.style.setProperty('--r134-x',g[2]+'%');b.style.setProperty('--r134-y',g[3]+'%');b.style.setProperty('--r134-h',g[4]+'%');b.style.setProperty('--r134-ratio','.35');const img=node('img','r134-figure');img.alt='';img.draggable=false;"
  assert new.count(old)==1,rel
  replacement="const geo=studyGeometry[city]?.[Number(index!==0)]||[g[2],g[3],g[4],false],ratio=studyRatio[city+'-'+(index===0?'comune':'speciale')];b.style.setProperty('--r134-x',geo[0]+'%');b.style.setProperty('--r134-y',geo[1]+'%');b.style.setProperty('--r134-h',geo[2]+'%');b.style.setProperty('--r134-ratio',ratio?ratio.join('/'):'0.35');b.dataset.r166Facing=geo[3]?'left':'right';const img=node('img','r134-figure');img.alt='';img.draggable=false;img.style.transform=geo[3]?'scaleX(-1)':'none';"
  new=new.replace(old,replacement)
 if rel.startswith('fulmine/'):
  old="||!!room?.inert||guideCurrent!==null||!!room?.querySelector('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')||(room?.dataset.fase!=null&&room.dataset.fase!=='inizio');"
  assert new.count(old)==1;new=new.replace(old,"||!!room?.inert||[...el.querySelectorAll('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));")
  old="figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');figure.addEventListener('error'"
  assert new.count(old)==1
  new=new.replace(old,"figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');b.style.left=g.art==='common'?'26%':'74%';b.style.top='61%';b.style.height='29%';b.style.aspectRatio='356/650';b.dataset.r166Facing=g.art==='special'?'left':'right';figure.style.transform=g.art==='special'?'scaleX(-1)':'none';figure.addEventListener('error'")
 assert src!=new,rel
 t=out/rel;t.parent.mkdir(parents=True,exist_ok=True);t.write_text(new)
 patch.extend(difflib.unified_diff(src.splitlines(True),new.splitlines(True),'a/dist-stage/'+rel,'b/dist-stage/'+rel))
(D/'install.patch').write_text(''.join(patch))
print('R166 patch',len(paths),'files',len(''.join(patch)),'bytes')
