# R189 tower watchers. Authored, continuous UV-textured mesh and fixed bone skeleton.
# No interpolation or warping of painted poses.
import bpy, math, sys, os, json, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from pathlib import Path
from math import sin,cos,pi,sqrt
ROOT=Path('/tmp/r189-watchers')
role=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'window'
mode=sys.argv[sys.argv.index('--')+2] if '--' in sys.argv and len(sys.argv)>sys.argv.index('--')+2 else 'preview'
isRoof=role=='roof'
# Full-resolution aligned painted orthographic source atlas. Pixel-space measurement.
D={
'window':dict(cx=288,cs=775,cb=1250,ybot=993,ytop=27,shoulder=(107,222,775),elbow=(173,355,775),wrist=(230,472,766),hand=(250,532,762),hips=(57,530,775),knee=(67,720,770),ankle=(72,928,782),
# [source y, horizontal halfwidth, side front, side back], x center fixed
torso=[[157,35,750,811],[177,57,739,825],[201,102,728,837],[222,105,715,846],[247,102,703,851],[280,98,690,850],[320,94,687,843],[360,88,685,837],[399,83,682,832],[420,89,683,838],[451,100,683,847],[480,104,681,851],[511,110,678,855],[538,111,680,857],[551,103,709,834],[573,99,708,833]],
head=[[28,9,751,775],[35,28,727,797],[50,41,709,818],[67,48,705,821],[82,51,706,823],[101,52,707,823],[116,48,708,822],[138,44,712,820],[152,37,727,812],[165,28,741,804],[180,30,749,810]],
leg=[[524,63,59,710,836],[550,62,54,708,835],[590,55,49,705,830],[630,51,47,711,824],[680,48,44,715,821],[720,44,43,722,822],[760,43,43,733,831],[800,43,40,737,834],[850,44,39,736,834],[900,43,37,738,832],[932,40,35,719,830]],
arm=[[217,105,32,755,812],[250,119,38,749,811],[285,139,37,741,803],[320,158,37,734,797],[350,176,35,729,789],[380,190,33,727,790],[420,212,29,730,785],[456,231,25,734,782],[477,231,23,731,779],[492,243,21,730,778],[511,251,20,724,774],[531,259,13,724,772],[550,257,5,732,762]],
shoe=[[923,72,35,736,829],[940,74,37,706,828],[955,78,40,665,830],[972,80,42,657,831],[986,80,39,660,831],[992,78,27,673,830]]),
'roof':dict(cx=309,cs=774,cb=1226,ybot=1002,ytop=17,shoulder=(94,212,774),elbow=(150,350,775),wrist=(217,465,758),hand=(244,539,751),hips=(53,500,771),knee=(52,720,775),ankle=(55,934,779),
torso=[[155,30,750,810],[180,52,743,821],[200,83,731,827],[218,92,719,834],[245,88,702,837],[273,87,689,833],[309,76,687,825],[347,69,695,813],[373,68,693,812],[400,77,693,817],[439,95,689,833],[480,108,687,847],[494,108,693,844],[520,100,700,835],[550,99,701,824]],
head=[[18,12,751,783],[27,29,731,811],[47,50,710,834],[65,57,707,843],[88,62,711,847],[111,62,711,846],[133,58,715,841],[151,49,719,829],[165,30,743,820],[185,27,756,821]],
leg=[[490,53,53,702,839],[519,55,51,700,835],[550,54,51,700,823],[600,52,46,705,815],[650,48,42,711,810],[700,47,39,720,814],[750,48,38,730,820],[800,48,37,737,823],[850,47,34,738,823],[900,45,30,740,822],[935,25+31,28,736,823]],
arm=[[207,94,24,756,806],[234,108,30,749,806],[260,122,31,745,803],[300,143,29,742,796],[350,166,29,738,790],[400,194,26,734,792],[447,213,23,731,786],[469,220,21,728,778],[487,226,16,729,776],[512,240,13,724,773],[535,249,8,728,765],[557,250,3,736,758]],
shoe=[[930,55,29,740,821],[945,55,31,724,823],[958,58,35,687,823],[976,61,36,670,823],[990,62,34,666,823],[1000,60,25,674,822]])}[role]
H=1.74;S=H/(D['ybot']-D['ytop'])
def P(x,v,depth):return Vector((x*S,(depth-D['cs'])*S,(D['ybot']-v)*S))
# Ring loft: cross-section of the actual painted plate. Round flattened ellipses
# retain real depth. Dense interpolation within each range, no animated sprite warps.
vtx=[];faces=[]
def ringvol(rows,N=40,power=.8):
 start=len(vtx); rr=[]
 for i in range(len(rows)-1):
  a,b=rows[i],rows[i+1]; cnt=max(1,int((b[0]-a[0])/7))
  for j in range(cnt):rr.append([a[k]+(b[k]-a[k])*j/cnt for k in range(5)])
 rr.append(rows[-1])
 for v,x,rx,f,b in rr:
  cy=(f+b)/2;ry=(b-f)/2
  for i in range(N):
   t=2*pi*i/N;X=math.copysign(abs(cos(t))**power,cos(t));Y=math.copysign(abs(sin(t))**power,sin(t))
   vtx.append(P(x+rx*X,v,cy+ry*Y))
 for j in range(len(rr)-1):
  a=start+j*N
  for i in range(N): faces.append((a+i,a+(i+1)%N,a+N+(i+1)%N,a+N+i))
 faces.append(tuple(start+i for i in range(N-1,-1,-1)))
 a=start+(len(rr)-1)*N;faces.append(tuple(a+i for i in range(N)))
# Body close overlapped arm/leg roots, watertight voxel union below.
ringvol([[v,0,w,f,b] for v,w,f,b in D['torso']],power=.72)
ringvol([[v,0,w,f,b] for v,w,f,b in D['head']],power=.79)
for sign in [-1,1]:
 for k in ['leg','arm','shoe']:
  ringvol([[v,sign*x,w*.95 if k=='shoe' else w,f+10 if k=='shoe' and v>D['ybot']-46 else f,b] for v,x,w,f,b in D[k]],power=.8)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mesh=bpy.data.meshes.new(role+' continuous sculpt');mesh.from_pydata(vtx,[],faces);mesh.update()
obj=bpy.data.objects.new(role+' painted skin',mesh);bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free()
obj.data.remesh_voxel_size=.005
bpy.ops.object.voxel_remesh()
m=obj.modifiers.new('smooth union joints','SMOOTH');m.factor=.65;m.iterations=3;bpy.ops.object.modifier_apply(modifier=m.name)
for f in obj.data.polygons:f.use_smooth=True
# Exact stationary UV texture projection frozen to rest vertices. Front/back
# source photos retained; profile gives ear, nose, boot tips and hair volume.
data=obj.data
im=bpy.data.images.load(str(ROOT/(role+'-texture.png')),check_existing=True)
uvs=[data.uv_layers.new(name=n) for n in ['Front','Back','Profile']]
weights=data.color_attributes.new(name='ProjectWeights',type='FLOAT_COLOR',domain='CORNER')
for f in data.polygons:
 for li in f.loop_indices:
  vi=data.loops[li].vertex_index;v=data.vertices[vi];x,y,z=v.co
  ix=x/S; iy=D['ybot']-z/S; px=D['cs']+y/S
  armRegion=iy>205 and iy<560 and abs(ix)>110
  armPx=px+14*max(0,1-(iy-205)/330) if armRegion else px
  coords=[(D['cx']+ix,iy),(D['cb']-ix,iy),(armPx,iy)]
  # Profile plate includes the arm obscuring torso. On arm surfaces use
  # front/back plates instead, and constrain profile to central head + trunk/legs.
  n=v.normal; nx=abs(n.x); ny=n.y
  profile=nx**3
  if armRegion:profile*=1.08
  elif 190<iy<550:profile*=.28
  front=max(0,-ny)**2+.04
  back=max(0,ny)**2+.04
  # At toe tip the profile projection depicts full shoe and is best.
  total=front+back+profile
  weights.data[li].color=(front/total,back/total,profile/total,1)
  for layer,(a,b) in zip(uvs,coords): layer.data[li].uv=(a/1536,1-b/1024)
mat=bpy.data.materials.new('original painted multiview');mat.use_nodes=True
N=mat.node_tree.nodes;L=mat.node_tree.links;N.clear()
A=N.new('ShaderNodeVertexColor');A.layer_name='ProjectWeights';sep=N.new('ShaderNodeSeparateColor');L.new(A.outputs['Color'],sep.inputs[0]); colors=[]
for ch,name in zip('RGB',['Front','Back','Profile']):
 uv=N.new('ShaderNodeUVMap');uv.uv_map=name
 tex=N.new('ShaderNodeTexImage');tex.image=im;tex.extension='EXTEND';L.new(uv.outputs[0],tex.inputs['Vector'])
 mul=N.new('ShaderNodeVectorMath');mul.operation='SCALE';L.new(tex.outputs['Color'],mul.inputs[0]);L.new(sep.outputs[['Red','Green','Blue']['RGB'.index(ch)]],mul.inputs['Scale']);colors.append(mul.outputs[0])
def add(a,b):
 x=N.new('ShaderNodeVectorMath');x.operation='ADD';L.new(a,x.inputs[0]);L.new(b,x.inputs[1]);return x.outputs[0]
color=add(add(colors[0],colors[1]),colors[2])
bs=N.new('ShaderNodeBsdfPrincipled');L.new(color,bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.79;L.new(color,bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=0
em=N.new('ShaderNodeEmission');L.new(color,em.inputs['Color']);em.inputs['Strength'].default_value=1;mix=N.new('ShaderNodeMixShader');mix.inputs[0].default_value=.78;L.new(bs.outputs[0],mix.inputs[1]);L.new(em.outputs[0],mix.inputs[2]);out=N.new('ShaderNodeOutputMaterial');L.new(mix.outputs[0],out.inputs[0]);obj.data.materials.append(mat)
# Fixed anatomical skeleton. All dimensions taken from the same orthographic
# plate. Bone transforms drive one single closed mesh. No part disappears.
adata=bpy.data.armatures.new(role+' skeleton')
arm=bpy.data.objects.new(role+' rig',adata);bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active=arm;arm.select_set(True);obj.select_set(False)
bpy.ops.object.mode_set(mode='EDIT')
bones={}
def bone(name,head,tail,parent=None):
 b=adata.edit_bones.new(name);b.head=head;b.tail=tail
 if parent:b.parent=adata.edit_bones[parent]
 bones[name]=(Vector(head),Vector(tail))
 return b
bone('pelvis',P(0,525,775),P(0,404,775))
bone('spine',P(0,404,775),P(0,206,775),'pelvis')
bone('neck',P(0,206,775),P(0,166,780),'spine')
bone('head',P(0,166,780),P(0,47,782),'neck')
for sign,suf in [(-1,'L'),(1,'R')]:
 Suf=lambda n:n+'.'+suf
 def samp(k):x,z,d=D[k];return P(sign*x,z,d)
 sh,el,wr,ha=samp('shoulder'),samp('elbow'),samp('wrist'),samp('hand')
 hip,knee,ank=samp('hips'),samp('knee'),samp('ankle')
 toe=P(sign*D['ankle'][0],D['ybot']-14,D['cs']-82)
 bone(Suf('upper'),sh,el,'spine');bone(Suf('fore'),el,wr,Suf('upper'));bone(Suf('hand'),wr,ha,Suf('fore'))
 bone(Suf('thigh'),hip,knee,'pelvis');bone(Suf('shin'),knee,ank,Suf('thigh'));bone(Suf('foot'),ank,toe,Suf('shin'))
bpy.ops.object.mode_set(mode='OBJECT')
# Use weights from a heat solve over the continuous watertight surface.
bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);arm.select_set(True);bpy.context.view_layer.objects.active=arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
mod=next(m for m in obj.modifiers if m.type=='ARMATURE');mod.use_deform_preserve_volume=True
# Ensure every vertex has skeletal assignment (fallback only where heat fails).
groups={g.name:g for g in obj.vertex_groups}
def distance(p,a,b):
 t=max(0,min(1,(p-a).dot(b-a)/(b-a).length_squared))
 return (p-a-(b-a)*t).length
missing=0
for v in obj.data.vertices:
 if not v.groups:
  missing+=1; name=min(bones,key=lambda n:distance(v.co,*bones[n])); groups[name].add([v.index],1,'REPLACE')
print('RIG',role,'vertices',len(obj.data.vertices),'unweighted repaired',missing,flush=True)
rest={n:arm.pose.bones[n].bone.matrix_local.copy() for n in bones}
# Pose in armature coordinates. This sets the bone's entire rigid matrix;
# arbitrary bone lengths are impossible. Knee is solved analytically from
# the ankle target. Torso uses a fixed pivot and no per-frame scaling.
targetMatrices={}
def setBone(name,h,t,twist=0):
 a,b=bones[name];q=(b-a).rotation_difference(t-h)
 if twist:q=Quaternion((t-h).normalized(),twist)@q
 matrix=(q.to_matrix().to_4x4()@rest[name])
 matrix.translation=h;pb=arm.pose.bones[name];parent=pb.parent
 if parent:pb.matrix_basis=pb.bone.convert_local_to_pose(matrix,pb.bone.matrix_local,parent_matrix=targetMatrices[parent.name],parent_matrix_local=parent.bone.matrix_local,invert=True)
 else:pb.matrix_basis=pb.bone.convert_local_to_pose(matrix,pb.bone.matrix_local,invert=True)
 targetMatrices[name]=matrix
def rot(v,x=0,y=0,z=0):return Quaternion((0,0,1),z)@Quaternion((0,1,0),y)@Quaternion((1,0,0),x)@v
def smooth(t):return t*t*(3-2*t)
def stride_path(t):
 # trapezoidal speed profile with a soft 10% acceleration/deceleration.
 t=max(0,min(1,t)); a=.10
 if t<a:return t*t/(2*a*(1-a))
 if t>1-a:return 1-(1-t)**2/(2*a*(1-a))
 return (t-a/2)/(1-a)
def targets(side,t):
 # Foot contact anchors along the exact path in body-forward metres.
 D=2.88
 anchors=[(0,0)]
 steps=[(0,0,.145,.54),(1,.145,.305,1.05),(0,.305,.465,1.57),(1,.465,.625,2.08),(0,.625,.785,2.59),(1,.785,.945,2.88),(0,.945,1.0,2.88)]
 index=0 if side>0 else 1
 foot=0;lift=0
 for who,a,b,end in steps:
  if who!=index:continue
  if t>=b:foot=end;continue
  if t>a:
   f=(t-a)/(b-a);foot+=(end-foot)*smooth(f);lift=(.115 if b-a>.1 else .045)*sin(pi*f)**1.3
  break
 return D*stride_path(t)-foot,lift
def pivot_target(side,angle0,angle1,t,restp):
 # Plant one foot during each of three small steps for a 135-degree turn.
 # Last 45-degree turn is one two-step pivot.
 turns=3 if abs(angle1-angle0)>1.4 else 2
 step=min(turns-1,int(t*turns));u=min(1,max(0,t*turns-step))
 idx=0 if side>0 else 1
 prev=0
 for j in range(step):
  if j%2==idx:prev=(j+1)/turns
 a0=angle0+(angle1-angle0)*prev
 if step%2==idx:
  goal=(step+1)/turns; a1=angle0+(angle1-angle0)*goal
  angle=a0+(a1-a0)*smooth(u);lift=.025*sin(pi*u)
 else:angle=a0;lift=0
 # Both feet end facing the final body direction without a discontinuity:
 # the last quarter subtly settles any remaining stance foot.
 if t>.90:angle=angle+(angle1-angle)*smooth((t-.90)/.10)
 local=rot(restp,z=angle-(angle0+(angle1-angle0)*smooth(t)))
 return local, lift, angle-(angle0+(angle1-angle0)*smooth(t))
def pose(yaw=0,gait=None,idle=0,look=0,reach=0,turn=None,motion=0,fixedYaw=None,lookUp=0):
 targetMatrices.clear()
 arm.rotation_euler=(0,0,yaw)
 # subtle grounded breathing, pelvis always translated, never stretched
 bob=0.0 if gait is None else (.015*(1-cos(14*pi*gait))-.012)*sin(pi*gait)**.5
 if gait is None:bob=.003*sin(idle)
 sway=(.026 if fixedYaw is not None else .012)*sin(idle) if gait is None else .014*sin(7*pi*gait)*sin(pi*gait)**.5
 shift=Vector((sway,0,bob))
 footTargets={}
 for side,suf in [(-1,'L'),(1,'R')]:
  hip,knee=bones['thigh.'+suf];ank=bones['shin.'+suf][1]
  lift=toeYaw=0
  if gait is not None:
   stepY,lift=targets(side,gait);an=ank+Vector((0,stepY,lift))
  elif turn is not None:
   a0,a1,t=turn
   xy,lift,toeYaw=pivot_target(side,a0,a1,t,Vector((ank.x,ank.y,0)))
   an=Vector((xy.x,xy.y,ank.z+lift))
  elif fixedYaw is not None:
   xy=rot(Vector((ank.x,ank.y,0)),z=fixedYaw-yaw);an=Vector((xy.x,xy.y,ank.z));toeYaw=fixedYaw-yaw
  else:an=ank.copy()
  reachLen=(knee-hip).length+(ank-knee).length-.003
  horiz=Vector((an.x-(hip.x+shift.x),an.y-hip.y,0)).length
  # Natural pelvis descent of a weight-bearing stride; exact foot targets.
  feasible=an.z+sqrt(max(.001,reachLen**2-horiz**2))-hip.z
  shift.z=min(shift.z,feasible)
  footTargets[suf]=(an,lift,toeYaw)
 pelvisH,pelvisT=bones['pelvis'];setBone('pelvis',pelvisH+shift,pelvisT+shift)
 spineH,spineT=bones['spine']; spinal=rot(spineT-spineH,x=.025*sin(idle)+.035*(gait is not None)+.075*reach,y=.018*sin(idle),z=.025*sin(2*pi*(gait or 0)))
 sh=spineH+shift; st=sh+spinal;twist=.105*sin(idle) if fixedYaw is not None else 0;setBone('spine',sh,st,twist)
 # neck/head motion: look left-right deliberately, without length changes.
 nh=st; nt=nh+rot(bones['neck'][1]-bones['neck'][0],x=.04*sin(idle)-lookUp*.25,y=.04*sin(idle))
 setBone('neck',nh,nt)
 hh=nt; ht=hh+rot(bones['head'][1]-bones['head'][0],x=.07*sin(idle)-lookUp,y=.06*sin(idle),z=0)
 setBone('head',hh,ht,look+twist)
 spineRot=Quaternion((st-sh).normalized(),twist)@(spineT-spineH).rotation_difference(st-sh)
 for side,suf in [(-1,'L'),(1,'R')]:
  u,f,h='upper.'+suf,'fore.'+suf,'hand.'+suf
  A,B=bones[u];C=bones[f][1];E=bones[h][1]
  uh=st+spineRot@(A-spineT)
  # Grounded arm swing, natural elbow bend; return to one hand studying the window.
  osc=0 if gait is None else side*.37*sin(7*pi*gait)*sin(pi*gait)**.5
  # body forward is -Y. near-vertical relaxed hang; reach raises one forearm.
  armDir=Vector((side*(.09+reach*(.32 if fixedYaw is not None and side>0 else .02)),osc*.68-reach*(.32 if side>0 else .13),-1)).normalized()
  ut=uh+armDir*(B-A).length
  elbowBend=0.12+(reach*1.10 if side>0 else reach*.38)
  foreDir=Vector((side*(.065+reach*(.26 if fixedYaw is not None and side>0 else .02)),-elbowBend+osc*.42,-1+elbowBend*.44)).normalized()
  ft=ut+foreDir*(C-B).length
  handDir=Vector((side*.04,foreDir.y*.85,foreDir.z)).normalized()
  ht=ft+handDir*(E-C).length
  setBone(u,uh,ut);setBone(f,ut,ft);setBone(h,ft,ht)
  thigh,shin,foot='thigh.'+suf,'shin.'+suf,'foot.'+suf
  H0,K0=bones[thigh];A0=bones[shin][1];F0=bones[foot][1]
  ph=H0+shift
  an,lift,toeYaw=footTargets[suf]
  l1=(K0-H0).length;l2=(A0-K0).length
  d=an-ph;dist=min(l1+l2-.001,d.length); n=d.normalized()
  a=(l1*l1-l2*l2+dist*dist)/(2*dist);height=sqrt(max(0,l1*l1-a*a))
  plane=Vector((0,-1,0));bend=(plane-n*plane.dot(n)).normalized()
  kn=ph+n*a+bend*height
  an=ph+n*dist
  setBone(thigh,ph,kn);setBone(shin,kn,an)
  # Feet stay level in stance; gentle toe pitch in swing.
  footdir=rot(F0-A0,z=toeYaw)
  if lift>.002:footdir=rot(footdir,x=-.12*sin(pi*min(1,lift/.105)))
  setBone(foot,an,an+footdir)
 bpy.context.view_layer.update()
# Camera matching old 384×480 sprites, with stable full-body height.
sc=bpy.context.scene
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-6,H/2+6*math.tan(math.radians(22))))
cam=bpy.context.object;aim(cam,(0,0,H/2));cam.data.type='ORTHO';cam.data.ortho_scale=1.87*(520/480 if mode=='route-safe' else 1);sc.camera=cam
for loc,pwr,size,col in [((-3,-4,4),140,4,(1,.86,.66)),((3,-2,2),100,4,(.67,.8,1)),((0,4,3),75,4,(1,.8,.58))]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=pwr;l.data.size=size;l.data.color=col;aim(l,(0,0,.9))
sc.world.color=(.12,.12,.12)
sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False;sc.cycles.max_bounces=2
sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.12
sc.render.resolution_x=384;sc.render.resolution_y=520 if mode=='route-safe' else 480;sc.render.resolution_percentage=100
sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
def render(f,**p):
 pose(**p);sc.render.filepath=str((ROOT/'final22-safe' if mode=='route-safe' else ROOT/'final22' if mode=='final' else ROOT/'scan' if mode=='activity-only' else ROOT)/f);bpy.ops.render.render(write_still=True)
print('READY',flush=True)
if mode=='activity-preview':
 for i,p in enumerate([0,.25,.5,.75]):
  render(f'{role}-scan{i}.png',yaw=pi+.32*sin(2*pi*p),fixedYaw=pi,idle=2*pi*p,look=.55*sin(2*pi*p),reach=.86*(1-cos(2*pi*p))/2)
elif mode=='preview':
 for i,yaw in enumerate([0,-pi/4,-pi/2,-7*pi/8,pi]):
  render(f'{role}-preview{i}.png',yaw=yaw,idle=.3,look=0)
 if role=='window':
  for i,g in enumerate([.0,.125,.25,.375,.5,.625,.75,.875,1]):
   render(f'{role}-gait{i}.png',yaw=-7*pi/8,gait=g)
 else: 
  for i,p in enumerate([0,.25,.5,.75]):
   render(f'{role}-look{i}.png',yaw=pi+.32*sin(2*pi*p),fixedYaw=pi,idle=2*pi*p,look=.55*sin(2*pi*p),reach=.86*(1-cos(2*pi*p))/2)
else:
 # Exactly the existing runtime counts. All frames share one rig, no dissolve.
 def smooth(t):return t*t*(3-2*t)
 modes=['activity'] if isRoof else ['guard','route','activity']
 if mode=='activity-only':modes=['activity']
 if mode=='route-safe':modes=['route']
 for kind in modes:
  count={'guard':43,'route':90,'activity':97}[kind]
  for k in range(count):
   p=k/(count-1)
   if kind=='guard': kws=dict(yaw=0,idle=2*pi*p,look=.075*sin(2*pi*p),lookUp=.22)
   elif kind=='activity':kws=dict(yaw=pi+.32*sin(2*pi*p),fixedYaw=pi,idle=2*pi*p,look=.55*sin(2*pi*p),reach=.86*(1-cos(2*pi*p))/2)
   elif k<24:kws=dict(yaw=-7*pi/8*smooth(k/23),turn=(0,-7*pi/8,k/23),idle=0,lookUp=.22*(1-smooth(k/23)))
   elif k<78:kws=dict(yaw=-7*pi/8,gait=(k-24)/53,idle=0)
   else:kws=dict(yaw=-7*pi/8-pi/8*smooth((k-78)/11),turn=(-7*pi/8,-pi,(k-78)/11),idle=0)
   render(f'{role}-{kind}-{k:03}.png',**kws)
