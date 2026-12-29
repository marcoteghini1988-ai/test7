import bpy,sys,json,math
from pathlib import Path
sys.path.insert(0,'/tmp/r189-reader-tech')
from animate import *
reports={}
for role in ('reader','tech'):
 ob,rig,bones,J=build(role);scene=set_scene()
 n=len(ob.data.vertices);adj=[[] for _ in range(n)]
 for e in ob.data.edges:a,b=e.vertices;adj[a].append(b);adj[b].append(a)
 visited=set();sizes=[]
 for i in range(n):
  if i in visited:continue
  stack=[i];visited.add(i);sz=0
  while stack:
   v=stack.pop();sz+=1
   for q in adj[v]:
    if q not in visited:visited.add(q);stack.append(q)
  sizes.append(sz)
 book=bookprop() if role=='reader' else None;meter=meterprop() if role=='tech' else None
 count=100 if role=='reader' else 116;plan,meta=plan_route(role,count)
 maxErr=0;bad=0;maxPlantDrift=0;sample=[]
 # Match actor height and the painted art width 2:3. Screen units are
 # normalized to room height and projected via the exact orthographic camera.
 h0,h1=(.328,.282) if role=='reader' else (.27,.235);x0,y0,x1,y1=(.56*2/3,.83,.42*2/3,.708) if role=='reader' else (.59*2/3,.71,.588*2/3,.558)
 prior={};lastPlanted={}
 for k in range(count):
  framepose(role,rig,bones,J,book,meter,'route',k,count,plan,meta)
  root,yaw,ar,feet=plan[k]
  # check actual pose bone lengths and target ankle endpoint positions
  for tag,side in [('L',1),('R',-1)]:
   for part in ('thigh','shin','foot'):
    b=rig.pose.bones[part+'.'+tag];rest=(bones[part+'.'+tag][1]-bones[part+'.'+tag][0]).length
    err=abs((b.tail-b.head).length-rest);maxErr=max(maxErr,err)
   b=rig.pose.bones['foot.'+tag];p,lo,fa=feet[side];e,f=bones['foot.'+tag]
   q=rig.matrix_world@b.head
   expected=p-root+R(yaw)@Vector((0,e.y,e.z+lo))
   err=(q-expected).length
   if err>0.005:bad+=1
   # Compare screen-space ankle motion during pairs of frames whose world
   # anchor is unchanged. This catches obvious sprite slide in the actual
   # configured root path; scene scale variation included.
   size=h0+(h1-h0)*ar;screenx=x0+(x1-x0)*ar+q.x*size/1.10;screeny=y0+(y1-y0)*ar-(q.z*math.cos(math.radians(22))+q.y*math.sin(math.radians(22)))*size/1.10
   if side in prior:
    prevp,prevlo,prevx,prevy=prior[side]
    if (p-prevp).length<1e-6 and lo<1e-5 and prevlo<1e-5:
     drift=math.hypot(screenx-prevx,screeny-prevy);maxPlantDrift=max(maxPlantDrift,drift)
   prior[side]=(p.copy(),lo,screenx,screeny)
 reports[role]={'meshComponents':sorted(sizes,reverse=True),'vertices':n,'routeFrames':count,'maxLegBoneLengthError':maxErr,'ankleTargetsOverPoint005BodyHeights':bad,'maxAdjacentPlantedAnkleScreenDriftPerRoomHeight':maxPlantDrift,'maxScreenDriftPixels852':maxPlantDrift*852}
 print(role,reports[role],flush=True)
Path('/tmp/r189-reader-tech/product/rig-diagnostics.json').write_text(json.dumps(reports,indent=2))
