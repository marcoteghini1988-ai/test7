#!/usr/bin/env python3
"""Stage-only R158 Hangar HD native render bridge. Same R123/R124 actor
identities, timeline, body proportions, floor contact, all game actions and guides.
Only HD cel source/backing pixel count changes. Four 8x8 atlas pages per actor.
Retain approved original atlas as fallback on decode failure. Cache one selected
actor's HD pages; clear reference on deselection/room close."""
from pathlib import Path
import os,sys,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
p=root/'assets/index-4C3M3Nce.js';s=p.read_text()
tag='/* R158 Hangar exact native HD 2x; selected actor pages only */'
if tag in s:print('R158 HD already installed');sys.exit(0)
def one(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# Keep all motion ledgers and visible geometry in f6 exactly as before. Draw
# a high-resolution canvas only when the corresponding physical bank decoded.
old='const s=n.width,l=n.height,c=n.atlasCols;(t.width!==s||t.height!==l)&&(t.width=s,t.height=l),o.clearRect(0,0,s,l),o.save(),r.flip&&(o.translate(s,0),o.scale(-1,1)),o.drawImage(i,r.frame%c*s,Math.floor(r.frame/c)*l,s,l,0,0,s,l),o.restore();'
new='const hd=!!i?.pages,s=hd?i.width:n.width,l=hd?i.height:n.height,c=hd?i.cols:n.atlasCols,k=hd?r.frame%i.perPage:r.frame,bank=hd?i.pages[Math.floor(r.frame/i.perPage)]:i;if(!bank)return;(t.width!==s||t.height!==l)&&(t.width=s,t.height=l),o.clearRect(0,0,s,l),o.save(),r.flip&&(o.translate(s,0),o.scale(-1,1)),o.drawImage(bank,k%c*s,Math.floor(k/c)*l,s,l,0,0,s,l),o.restore();e.dataset.nativeHd=String(hd);'
one(old,new)
for who,art in [('tessa','QQe'),('rafi','YQe'),('noran','ZQe')]:
 a='art:'+art+',atlas:'
 b='art:"/test7/collaudo-gioco/assets/r158-hangar-hd/'+who+'-r158-fallback.webp",hd:"'+who+'",atlas:'
 one(a,b)
anchor='function r126HangarFirstAction(bay){'
bridge='''/* R158 Hangar exact native HD 2x; selected actor pages only */
const r158HangarHDBase="/test7/collaudo-gioco/assets/r158-hangar-hd/";
let r158HangarActive=null;
function r158HangarLoad(actor,active){
 if(!active)return uYe(actor.atlas);
 if(r158HangarActive?.key===actor.hd)return r158HangarActive.promise;
 const rec={key:actor.hd,promise:null};r158HangarActive=rec;
 rec.promise=Promise.all(Array.from({length:4},(_,j)=>{
   const image=new Image();image.decoding="async";image.src=r158HangarHDBase+actor.hd+"-r158-hd-"+j+".webp";
   return image.decode().then(()=>image);
 })).then(pages=>{
   if(!pages.every(im=>im.naturalWidth===2304&&im.naturalHeight===3072))throw Error("R158 Hangar atlas shape");
   return {pages,width:288,height:384,cols:8,perPage:64};
 }).catch(()=>{if(r158HangarActive===rec)r158HangarActive=null;return uYe(actor.atlas);});
 return rec.promise;
}
'''
one(anchor,bridge+anchor)
one('uYe(l.atlas).then(I=>{A||(v=I,x())})','r158HangarLoad(l,t).then(I=>{A||(v=I,x())})')
one('()=>{A=!0,V.disconnect(),cancelAnimationFrame(g),document.removeEventListener("visibilitychange",x),f.removeEventListener("change",x)}},[e,t,l])','()=>{A=!0;if(t&&r158HangarActive?.key===l.hd)r158HangarActive=null;v=null;V.disconnect(),cancelAnimationFrame(g),document.removeEventListener("visibilitychange",x),f.removeEventListener("change",x)}},[e,t,l])')
# Only install a complete, verified 3-character asset set.
if '--dry-run' not in sys.argv:
 for who in ('tessa','rafi','noran'):
  for f in [*(f'{who}-r158-hd-{j}.webp' for j in range(4)),f'{who}-r158-fallback.webp']:
   assert (root/'assets/r158-hangar-hd'/f).stat().st_size>1000,'missing complete HD art '+f
 p.write_text(s)
print('R158_HANGAR_HD_INSTALL',hashlib.sha256(s.encode()).hexdigest())
