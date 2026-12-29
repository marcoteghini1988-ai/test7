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
 'acqua':[[29,89,29,False],[61,89,29,True]],
 'ombra':[[20.5,69,34,False],[79.5,69,34,True]],
 'metallo':[[21,77,32,False],[79,77,32,True]],
 'ghiaccio':[[25,82,31,False],[26,82,31,False]],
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
  replacement="// R166: the resident remains alive during dialogue, after opening and at rest; pause only if genuinely obscured.\nconst blocked=(frame)=>!frame||!!frame.closest('[inert]')||[...(frame.closest('dialog')?.querySelectorAll('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||[])].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));\nconst studyGeometry="+json.dumps(GEOM,separators=(',',':'))+";\nconst studyRatio="+json.dumps(RATIO,separators=(',',':'))+";\n"+"""// Fit the requested scene-space left/right placement to the real visible crop (square Acqua plates, tall 9:16 plates and Fold differ).
function fitStudy(b){const f=b.parentElement,geo=studyGeometry[b.dataset.r134City]?.[Number(b.dataset.r134Room!=="0")];if(!f||!geo)return;const r=f.getBoundingClientRect(),panel=f.closest('.cc-pane,.f1-world'),dlg=f.closest('dialog'),offset=(panel?.getBoundingClientRect().left||0)-(dlg?.getBoundingClientRect().left||0),left=r.left-offset;if(!r.width||!r.height)return;const ratio=studyRatio[b.dataset.r134City+'-'+(b.dataset.r134Room==='0'?'comune':'speciale')];const h=r.height*geo[2]/100,half=h*(ratio?ratio[0]/ratio[1]:.35)/2;const guard=9;let lo=guard+half,hi=innerWidth-guard-half;const desired=left+r.width*geo[0]/100;const sock=(desired<lo||desired>hi)?f.querySelector('.cc-seat,.os-seat,.cv-seat,.ig-seat,.vw-seat,.fd-seat,.gv-seat,.f1-alloggio'):null;if(sock){const k=sock.getBoundingClientRect(),bottom=r.top+r.height*geo[1]/100;if(k.width>0&&k.height>0&&bottom>k.top&&bottom-h<k.bottom){if(geo[3]&&k.right-offset+5+half<=hi)lo=Math.max(lo,k.right-offset+5+half);else if(!geo[3]&&k.left-offset-5-half>=lo)hi=Math.min(hi,k.left-offset-5-half);}}const center=hi>=lo?Math.min(hi,Math.max(lo,desired)):innerWidth/2;const val=((center-left)/r.width*100).toFixed(3)+'%';if(b.style.getPropertyValue('--r134-x')!==val)b.style.setProperty('--r134-x',val);}
"""
  new=new.replace(old,replacement)
  old="||s.active!==i||s.open!==null||blocked("
  assert new.count(old)==1,rel
  new=new.replace(old,"||s.active!==i||blocked(")
  old="if(!im||im.dataset.r142Failed)continue;const still=";assert new.count(old)==1,rel;new=new.replace(old,"if(!im||im.dataset.r142Failed)continue;if(s.active===i)fitStudy(b);const still=")
  old="document.addEventListener('visibilitychange',refresh);";assert new.count(old)==1,rel;new=new.replace(old,old+"window.addEventListener('resize',refresh);dialog.addEventListener('transitionend',refresh);")
  old="document.removeEventListener('visibilitychange',refresh);";assert new.count(old)==1,rel;new=new.replace(old,old+"window.removeEventListener('resize',refresh);dialog.removeEventListener('transitionend',refresh);")
  old="const stamp=s.serial;requestAnimationFrame(()=>{";assert new.count(old)==1,rel;new=new.replace(old,"const stamp=s.serial;for(const delay of [550,1100,1700])setTimeout(()=>{if(s.serial===stamp&&s.active===index&&dialog.open)motionState(s);},delay);requestAnimationFrame(()=>{")
  old="b.style.setProperty('--r134-x',g[2]+'%');b.style.setProperty('--r134-y',g[3]+'%');b.style.setProperty('--r134-h',g[4]+'%');b.style.setProperty('--r134-ratio','.35');const img=node('img','r134-figure');img.alt='';img.draggable=false;"
  assert new.count(old)==1,rel
  replacement="const geo=studyGeometry[city]?.[Number(index!==0)]||[g[2],g[3],g[4],false],ratio=studyRatio[city+'-'+(index===0?'comune':'speciale')];b.style.setProperty('--r134-x',geo[0]+'%');b.style.setProperty('--r134-y',geo[1]+'%');b.style.setProperty('--r134-h',geo[2]+'%');b.style.setProperty('--r134-ratio',ratio?ratio.join('/'):'0.35');b.dataset.r166Facing=geo[3]?'left':'right';const img=node('img','r134-figure');img.alt='';img.draggable=false;img.style.transform=geo[3]?'scaleX(-1)':'none';"
  new=new.replace(old,replacement)
 if rel.startswith('fulmine/'):
  old="||!!room?.inert||guideCurrent!==null||!!room?.querySelector('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')||(room?.dataset.fase!=null&&room.dataset.fase!=='inizio');"
  assert new.count(old)==1;new=new.replace(old,"||!!room?.inert||[...el.querySelectorAll('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));")
  old=" function guideMotion(){";assert new.count(old)==1
  new=new.replace(old,""" // Keep an entire actor inside the visible cropped plate at any screen width.
 function fitGuide(b){const r=b.parentElement?.getBoundingClientRect(),world=b.closest('.f1-world'),offset=(world?.getBoundingClientRect().left||0)-(el.getBoundingClientRect().left||0);if(!r?.width||!r.height)return;const left=r.left-offset,half=r.height*.29*(356/650)/2,desired=left+r.width*(b.dataset.art==='common'?.26:.74),center=Math.min(innerWidth-9-half,Math.max(9+half,desired));b.style.left=((center-left)/r.width*100).toFixed(3)+'%';}
 function guideMotion(){""")
  old="const room=b.closest('.f1-world');const still=guideMedia";assert new.count(old)==1;new=new.replace(old,"const room=b.closest('.f1-world');if(!room?.inert)fitGuide(b);const still=guideMedia")
  old="document.addEventListener('visibilitychange',guideMotion);";assert new.count(old)==1;new=new.replace(old,old+"window.addEventListener('resize',guideMotion);el.addEventListener('transitionend',guideMotion);")
  old="document.removeEventListener('visibilitychange',guideMotion);";assert new.count(old)==1;new=new.replace(old,old+"window.removeEventListener('resize',guideMotion);el.removeEventListener('transitionend',guideMotion);")
  old="b.append(figure);plate.append(b);guideButtons.set(spec.id,b);guideMotion();";assert new.count(old)==1;new=new.replace(old,old+"for(const delay of [550,1100,1700])setTimeout(guideMotion,delay);")
  old="figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');figure.addEventListener('error'"
  assert new.count(old)==1
  new=new.replace(old,"figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');b.style.left=g.art==='common'?'26%':'74%';b.style.top='61%';b.style.height='29%';b.style.aspectRatio='356/650';b.dataset.r166Facing=g.art==='special'?'left':'right';figure.style.transform=g.art==='special'?'scaleX(-1)':'none';figure.addEventListener('error'")
 assert src!=new,rel
 t=out/rel;t.parent.mkdir(parents=True,exist_ok=True);t.write_text(new)
 patch.extend(difflib.unified_diff(src.splitlines(True),new.splitlines(True),'a/dist-stage/'+rel,'b/dist-stage/'+rel))
(D/'install.patch').write_text(''.join(patch))
print('R166 patch',len(paths),'files',len(''.join(patch)),'bytes')
