#!/usr/bin/env python3
"""R158 exact approved Tessa / Rafi / Noran source and native motion.
Only source render resolution changes. All geometry, textures, mocap, clip
counts and camera registration stay byte-identical to their approved source."""
from pathlib import Path
import urllib.request,time,sys,subprocess
from PIL import Image,ImageFilter
import numpy as np
who=sys.argv[1]
D=Path.cwd();S=D/'source';S.mkdir(exist_ok=True)
R='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'
def get(name,path):
 for j in range(7):
  try:
   u=R+path+('' if not j else '?r158-hangar-retry='+str(j))
   d=urllib.request.urlopen(u,timeout=100).read();assert len(d)>100,name
   (S/name).write_bytes(d);print(name,len(d),flush=True);return
  except Exception:
   if j==6:raise
   time.sleep(min(12,2**j))
if who=='tessa':
 P='Assets/Avatars/Adults/Female_Adult_07/'
 get('adult07.fbx',P+'Export/Female_Adult_07.fbx')
 for n in ('body_color','body_normal','head_color','head_normal','opacity_color'):
  get('f007_'+n+'.tga',P+'Textures/f007_'+n+'.tga')
else:
 n,prefix={'rafi':('03','m102'),'noran':('06','m105')}[who]
 P='Assets/Avatars/Professions/Construction_Male_'+n+'/'
 get('character.fbx',P+'Export/Construction_Male_'+n+'.fbx')
 for k in ('body_normal','head_color','head_normal','tools_color','tools_normal'):
  get(prefix+'_'+k+'.tga',P+'Textures/'+prefix+'_'+k+'.tga')
 get('adult07.fbx','Assets/Avatars/Adults/Female_Adult_07/Export/Female_Adult_07.fbx')
M='Assets/Animations/all_animations_max_motextr_'
for x,path in [('work','static/f_work_table.max.fbx'),('turn','xyz/f_turn_right_180.max.fbx'),('start','xy/f_walk_start.max.fbx'),('walk','xy/f_walk_neutral.max.fbx'),('stop','xy/f_walk_stop.max.fbx')]:
 get(x+'.fbx',M+path)
get('LICENSE','LICENSE.md')
if who=='tessa':
 A=Path('../qa-r123-hangar-art')
 def fit(path,sz):return Image.open(path).convert('RGB').resize(sz,Image.Resampling.LANCZOS)
 def align(src,art,out,kind):
  orig=Image.open(S/src).convert('RGB'); authored=fit(A/art,orig.size)
  a=np.asarray(orig).astype(float);b=np.asarray(authored).astype(float)
  sm=a.max(2)>10;gm=b.max(2)>10;cov=(sm&gm).sum()/sm.sum();assert cov>.92,(kind,cov)
  repaired=np.asarray(authored.filter(ImageFilter.MaxFilter(7))).astype(float)
  b=np.where((sm&~gm)[...,None],repaired,b)
  if kind=='head':
   Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];X=X/(a.shape[1]-1);Y=Y/(a.shape[0]-1)
   interior=(X<.193)&(Y>.60);iris=(X>.19)&(X<.36)&(Y>.84);b[interior|iris]=a[interior|iris]
  Image.fromarray(np.uint8(np.clip(b,0,255)),'RGB').save(S/out)
 align('f007_body_color.tga','body-authored.webp','body-aligned.png','body')
 align('f007_head_color.tga','head-authored.png','head-aligned.png','head')
 hair=Image.open(S/'f007_opacity_color.tga').convert('RGBA');h=np.asarray(hair).astype(float);h[:,:,:3]*=[1.06,1.015,.96]
 Image.fromarray(np.uint8(np.clip(h,0,255)),'RGBA').save(S/'hair-aligned.png')
 renderer=A/'build_render.py'
else:
 A=Path('../qa-r124-hangar-art')
 subprocess.run([sys.executable,str(A/'align.py'),str(A/who),who],check=True)
 renderer=A/('render-rafi-original.py' if who=='rafi' else 'render.py')
s=renderer.read_text()
needle='sc.render.resolution_x=216;sc.render.resolution_y=288'
assert s.count(needle)==2,(renderer,s.count(needle))
s=s.replace(needle,'sc.render.resolution_x=288;sc.render.resolution_y=384')
(D/'render-r158-native.py').write_text(s)
print('R158 source exact preserve geometry, genuine dimensions 288 × 384',who)
