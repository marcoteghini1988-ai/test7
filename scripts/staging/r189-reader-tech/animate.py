import os,sys,math,json,bpy
from mathutils import Vector,Matrix,Quaternion
from math import sin,cos,pi,sqrt
sys.path.insert(0,'/tmp/r189-reader-tech')
from rig import *
D='/tmp/r189-reader-tech';out=f'{D}/finalframes2';os.makedirs(out,exist_ok=True)
smooth=lambda t: max(0,min(1,t))**2*(3-2*max(0,min(1,t)))
def displacement(t):
 t=max(0,min(1,t));r=.15
 return t*t/(2*r*(1-r)) if t<r else 1-(1-t)**2/(2*r*(1-r)) if t>1-r else (t-r/2)/(1-r)
def mix(a,b,t):return a+(b-a)*t
def R(t):return Matrix.Rotation(t,3,'Z')
def material(name,color,rough=.7,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emit if emit else .65
 return m
def cuboid(name,dim,mat):
 bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 b=o.modifiers.new('Physical edge bevel','BEVEL');b.width=min(dim)*.18;b.segments=2
 return o
def empty(name):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);return o
def bookprop():
 leather=material('Book heavy brown leather',(.10,.038,.015));paper=material('Ivory page edges',(.72,.64,.48));gold=material('Aged brass trim',(.43,.23,.055),.45);ink=material('Page fine printed rows',(.20,.13,.06))
 root=empty('Physical articulated book');size=(.073,.122,.009)
 # two hinged covers and page stacks, separate thin flexible moving page.
 groups=[]
 for tag,side in [('left',-1),('right',1)]:
  hinge=empty('Book '+tag+' hinge');hinge.parent=root;groups.append(hinge)
  cover=cuboid('Leather cover '+tag,(.079,.130,.006),leather);cover.parent=hinge;cover.location=(side*.0395,0,-.004)
  for z in (-1,1):
   trim=cuboid('Cover brass line '+tag+str(z),(.061,.002,.0018),gold);trim.parent=hinge;trim.location=(side*.0395,z*.054,-.008)
  stack=cuboid('Paper stack '+tag,(.072,.121,.011),paper);stack.parent=hinge;stack.location=(side*.036,0,.004)
  # Thin readable rows on book page face; not lettering.
  for i in range(6):
   line=cuboid('Page print '+tag+str(i),(.048,.0011,.0003),ink);line.parent=hinge;line.location=(side*.036,-.038+i*.014,.010)
 # Actual turning page rotates about center spine, with a folded bend.
 flap=empty('Physical turning leaf hinge');flap.parent=root
 for i in range(3):
  leaf=cuboid('Turning leaf '+str(i),(.024,.121,.0012),paper);leaf.parent=flap;leaf.location=(.012+i*.024,0,.012)
 spine=cuboid('Bound book spine',(.012,.13,.022),leather);spine.parent=root
 return root,groups,flap
def meterprop():
 root=empty('Handheld lightning voltmeter')
 mat=material('Meter graphite rubber',(.04,.04,.05));edge=material('Meter bronze',(.29,.16,.05),.35);screen=material('Meter cyan illuminated screen',(.015,.23,.36),.35,.35)
 box=cuboid('Voltmeter case',(.055,.078,.025),mat);box.parent=root
 bezel=cuboid('Voltmeter face',(.048,.059,.005),edge);bezel.parent=root;bezel.location=(0,0,.016)
 face=cuboid('Voltmeter display',(.039,.032,.004),screen);face.parent=root;face.location=(0,.009,.019)
 return root
def yaw_at(role,k,n,turnN,walkN,endN):
 walk=-pi*.906 if role=='reader' else -pi
 final=0 if role=='reader' else -pi*.65
 if k<turnN:return walk*smooth(k/max(1,turnN-1))
 if k<turnN+walkN:return walk
 if k<turnN+walkN+endN:return mix(walk,final,smooth((k-turnN-walkN)/max(1,endN-5)))
 return final
def plan_route(role,n):
 # Initial pivot and final orientation use two alternating foot placements;
 # each non-moving foot is held exactly at its world anchor.
 turnN=20;walkN=44 if role=='reader' else 60;endN=20;setupN=n-turnN-walkN-endN
 yaw=[yaw_at(role,k,n,turnN,walkN,endN) for k in range(n)]
 path=[]
 for k in range(n):path.append(displacement((k-turnN+1)/walkN))
 # path distance is measured relative to body height, matching a few shorter
 # steps. Runtime screen path uses same progress values.
 direction=R(yaw[turnN])@Vector((0,-1,0));distance=1.11 if role=='reader' else 1.61
 roots=[direction*distance*p for p in path]
 feet={1:[], -1:[]}
 anchors={side:Vector((side*.062,.008,0)) for side in feet};lifts={side:0 for side in feet}
 schedules=[]
 # Rotating in place needs 3 short steps, not sliding two feet as a unit.
 # Every swing sequence moves just one foot with a smooth arc.
 cuts=[0,7,13,20]
 for z,side in enumerate([1,-1,1]):schedules.append((cuts[z],cuts[z+1]-1,side,'turn'))
 steps=5 if role=='reader' else 7; start=turnN;end=turnN+walkN
 for z in range(steps):
  a=start+round((end-start)*z/steps);b=start+round((end-start)*(z+1)/steps)-1
  schedules.append((a,b,-1 if z%2==0 else 1,'walk'))
 start=end;end=end+endN
 for z,side in enumerate([-1,1,-1,1]):
  a=start+round((end-start)*z/4);b=start+round((end-start)*(z+1)/4)-1;schedules.append((a,b,side,'settle'))
 scheduleByStart={a:(b,side,kind) for a,b,side,kind in schedules}
 active=None;angles={1:0.,-1:0.}
 plans=[]
 for k in range(n):
  if k in scheduleByStart:
   b,side,kind=scheduleByStart[k];u=min(n-1,b)
   # A walking foot contacts slightly forward of center. During rotation use
   # the final yaw of this step for its planted foot orientation.
   forward=.13 if kind=='walk' and u<turnN+walkN-3 else 0
   goal=roots[u]+R(yaw[u])@Vector((side*.062,-forward+.008,0))
   active=(k,b,side,kind,anchors[side].copy(),goal,angles[side],yaw[u])
  for side in feet:
   p=anchors[side].copy();lo=0;ang=angles[side]
   if active and active[2]==side:
    a,b,_,kind,origin,goal,old,new=active;t=(k-a)/max(1,b-a)
    p=origin.lerp(goal,smooth(t));lo=(.042 if kind=='walk' else .025)*sin(pi*t)**1.4;ang=mix(old,new,smooth(t))
    if k==b:anchors[side]=goal.copy();angles[side]=new
   feet[side].append((p.copy(),lo,ang))
  if active and k==active[1]:active=None
  plans.append((roots[k],yaw[k],path[k],{side:feet[side][-1] for side in feet}))
 return plans,dict(count=n,duration=n/24,path=path,turnN=turnN,walkN=walkN,endN=endN,setupN=setupN,w=192,h=240,cols=8,rows=(n+7)//8)
def arm_pose(rig,bones,tag,side,head,goal,handdir,pole):
 u='upper.'+tag;f='fore.'+tag;h='hand.'+tag
 L1=(bones[u][1]-bones[u][0]).length;L2=(bones[f][1]-bones[f][0]).length;L3=(bones[h][1]-bones[h][0]).length
 mid,end=solve(head,goal,L1,L2,pole);align(rig,bones,u,head,mid);align(rig,bones,f,mid,end);align(rig,bones,h,end,end+Vector(handdir).normalized()*L3)
 return end
def framepose(role,rig,bones,J,book,meter,mode,k,n,plan=None,meta=None):
 ar=0;root=Vector((0,0,0));yaw=0;feet={}
 final=-pi*.65 if role=='tech' else 0
 for side in [-1,1]:feet[side]=(Vector((side*.062,.008,0)),0,0.)
 if mode=='route':
  root,yaw,ar,feet=plan[k]
  u=smooth((k-meta['turnN']-meta['walkN']-meta['endN'])/max(1,meta['setupN']-1))
  phase=(k-meta['turnN'])/meta['walkN']*(5 if role=='reader' else 7)*pi
 elif mode=='activity':
  yaw=final;u=1;phase=k/(n-1)*2*pi
  for side in feet:feet[side]=(R(yaw)@Vector((side*.062,.008,0)),0,yaw)
 else:
  u=0;phase=k/(n-1)*2*pi
 rig.rotation_euler.z=yaw
 # Stable skeleton, one body mesh. Pelvis height complies with leg span
 # throughout the planted stance; tiny weight transfer only.
 walking=mode=='route' and meta['turnN']<=k<meta['turnN']+meta['walkN']
 bob=.003*sin(phase*2) if walking else .002*sin(phase)
 sway=.003*sin(phase)
 shift=Vector((sway,0,bob))
 # One shared pelvis translation satisfies *both* ankle reach limits.
 maxShift=shift.z
 for tag0,side0 in [('L',1),('R',-1)]:
  a0,b0=bones['thigh.'+tag0];c0,d0=bones['shin.'+tag0];e0,f0=bones['foot.'+tag0];length=(b0-a0).length+(d0-c0).length-.001
  p0,lo0,fa0=feet[side0];local0=R(-yaw)@(p0-root);goal0=Vector((local0.x,local0.y+e0.y,e0.z+lo0));horizontal=(Vector((goal0.x-a0.x-shift.x,goal0.y-a0.y,0))).length
  maxShift=min(maxShift,goal0.z+sqrt(max(.001,length*length-horizontal*horizontal))-a0.z)
 shift.z=maxShift
 pelvis=J['pelvis']+shift;spine=J['spine']+shift
 chest=J['chest']+shift+Vector((.002*sin(phase),-.005 if walking else 0,.001*cos(phase)))
 align(rig,bones,'pelvis',pelvis,spine);align(rig,bones,'spine',spine,chest)
 neck=J['neck']+(chest-J['chest']);headLook=.037 if mode=='guard' else .037*(1-smooth(k/meta['turnN'])) if mode=='route' and k<meta['turnN'] else 0
 head=J['head']+(chest-J['chest'])+Vector((.001*sin(phase),headLook+(-.024*u if role=='reader' else -.004*u),0))
 align(rig,bones,'head',neck,head,roll=.022*sin(phase))
 hands={}
 for tag,side in [('L',1),('R',-1)]:
  # Lower limbs: convert world anchor into character local space. No broken
  # pieces, no pose swapping, no stretching beyond fixed-length IK.
  thigh='thigh.'+tag;shin='shin.'+tag;foot='foot.'+tag
  a,b=bones[thigh];c,d=bones[shin];e,f=bones[foot];L1=(b-a).length;L2=(d-c).length
  p,lo,fa=feet[side];local=R(-yaw)@(p-root);goal=Vector((local.x,local.y+e.y,e.z+lo))
  hip=a+shift
  # Foot contact constraint: if necessary reduce pelvis height to keep the
  # planted endpoint inside the chain's reach (never lengthen the bones).
  mid,end=solve(hip,goal,L1,L2,(0,-1,0))
  align(rig,bones,thigh,hip,mid);align(rig,bones,shin,mid,end)
  fv=R(fa-yaw)@(f-e);align(rig,bones,foot,end,end+fv)
  # Arms: local reaching and carry posture; lively shoulder and forearm
  # motion follows opposing leg. Separate rigid prop stays attached to hand.
  a,b=bones['upper.'+tag];c,d=bones['fore.'+tag];L1=(b-a).length;L2=(d-c).length
  shoulder=a+(chest-J['chest'])
  swing=(.043*sin(phase+side*pi/2)) if walking else .003*sin(phase+side*pi/2)
  idle_goal=shoulder+Vector((side*.010,-.014+swing,-(L1+L2)*.975))
  if role=='reader':
   if side==1:idle_goal=shoulder+Vector((side*.005,-.026,-(L1+L2)*.97))
   target=Vector((side*.069,-.143,.60))
   if side==-1 and mode=='activity':
    t=k/(n-1);reach=smooth((t-.18)/.18)*(1-smooth((t-.64)/.16));flip=smooth((t-.36)/.27);target.x=mix(target.x,.046-.10*flip,reach);target.z+=reach*(.012+.042*sin(pi*flip));target.y-=.018*reach
   goal=idle_goal.lerp(target,u)
   handdir=Vector((0,-.30,-.95)).lerp(Vector((-side*.12,-.9,.26)),u)
  else:
   if side==1:target=Vector((.045,-.145,.61));target.y-=.037*max(0,sin(phase)) if mode=='activity' else 0;target.z+=.014*sin(phase) if mode=='activity' else 0
   else:target=Vector((-.058,-.126,.58))
   goal=idle_goal.lerp(target,u);handdir=Vector((0,-.30,-.95)).lerp(Vector((0,-.91,.16)),u)
  hands[side]=arm_pose(rig,bones,tag,side,shoulder,goal,handdir,(side*.10,.42,-.75))
 # props follow true rigged wrists with geometry intact
 if role=='reader':
  b,g,flap=book;carry=hands[1]+Vector((-.034,-.012,-.028));read=hands[1]+Vector((-.069,-.035,.004))
  b.location=R(yaw)@carry.lerp(read,u)
  rot=(R(yaw)@Matrix.Rotation(mix(pi/2,.20,u),3,'X')@Matrix.Rotation(mix(pi/2,0,u),3,'Y')).to_euler();b.rotation_euler=rot
  g[0].rotation_euler.y=mix(pi/2,-.20,u);g[1].rotation_euler.y=mix(-pi/2,.20,u)
  g[0].location.x=-.008*(1-u);g[1].location.x=.008*(1-u)
  leaf=0
  if mode=='activity':
   t=(k/(n-1));leaf=pi*smooth((t-.36)/.27)
  for ch in flap.children:ch.hide_render=not(mode=='activity' and .36<t<.635)
  flap.rotation_euler.y=-leaf*u
 else:
  meter.location=R(yaw)@Vector((-.085,-.04,.55)).lerp(hands[-1]+Vector((0,-.036,.016)),u);meter.rotation_euler=(R(yaw)@Matrix.Rotation(mix(pi/2,.25,u),3,'X')).to_euler()
 bpy.context.view_layer.update()
if __name__=='__main__':
 role=sys.argv[sys.argv.index('--')+1];modearg=sys.argv[sys.argv.index('--')+2] if len(sys.argv)>sys.argv.index('--')+2 else 'preview'
 ob,rig,bones,J=build(role);scene=set_scene();scene.cycles.samples=4
 book=bookprop() if role=='reader' else None;meter=meterprop() if role=='tech' else None
 modes={'guard':43,'route':100 if role=='reader' else 116,'activity':121}
 plan,meta=plan_route(role,modes['route'])
 Path=None
 with open(f'{D}/{role}-route.json','w') as f:json.dump(meta,f,separators=(',',':'))
 for mode,n in modes.items():
  if modearg=='guardroute' and mode=='activity':continue
  indices=([0,8,15,23,31,40] if mode=='guard' else [0,4,8,15,22,30,39,47,51,60,67,75,n-1] if mode=='route' else [0,25,48,60,80,105,120]) if modearg=='preview' else range(n)
  for k in indices:
   framepose(role,rig,bones,J,book,meter,mode,k,n,plan,meta)
   scene.render.filepath=f'{out}/{role}-{mode}-{k:03d}.png';bpy.ops.render.render(write_still=True)
