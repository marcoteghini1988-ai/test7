import bpy,sys,os,math,json
from mathutils import Vector,Matrix,Quaternion
from pathlib import Path
p=Path('/tmp/r190-custode')
mode=os.environ.get('MODE','preview');out=p/'final';out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
bpy.ops.import_scene.fbx(filepath=str(p/'model/Male_Adult_12.fbx'),use_anim=True)
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
mesh=next(o for o in bpy.data.objects if o.type=='MESH')
arm.animation_data_clear()
for m in mesh.data.materials:
 n=m.node_tree.nodes; l=m.node_tree.links; bs=n.get('Principled BSDF')
 stem=m.name
 for k in list(n):
  if k.type=='TEX_IMAGE':n.remove(k)
 for ty in ['color','normal','specular']:
  path=p/'model'/f'{stem}_{ty}.tga'
  if ty=='color' and stem=='m007_body':path=p/'model/fulmine_body.png'
  im=bpy.data.images.load(str(path));t=n.new('ShaderNodeTexImage'); t.image=im
  if ty=='color':l.new(t.outputs['Color'],bs.inputs['Base Color'])
  if ty=='normal':
   im.colorspace_settings.name='Non-Color';no=n.new('ShaderNodeNormalMap');no.inputs['Strength'].default_value=.65;l.new(t.outputs['Color'],no.inputs['Color'])
  if ty=='specular':
   im.colorspace_settings.name='Non-Color';l.new(t.outputs['Color'],bs.inputs['Specular IOR Level'])
 bs.inputs['Roughness'].default_value=.68
for f in mesh.data.polygons:f.use_smooth=True
sub=mesh.modifiers.new('Smooth surface','SUBSURF');sub.levels=1;sub.render_levels=1
S.render.engine='BLENDER_EEVEE_NEXT';S.eevee.taa_render_samples=6;S.render.resolution_x=384;S.render.resolution_y=480;S.render.resolution_percentage=100;S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.world=bpy.data.worlds.new('World');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.22,.21,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.35
S.view_settings.view_transform='AgX';S.render.fps=30
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,loc,energy,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);S.collection.objects.link(o);o.location=loc;aim(o,(0,0,.9))
lamp('key',(2,-3,4),500,(1,.82,.62),3);lamp('fill',(-3,-2,2),250,(.63,.8,1),3);lamp('rim',(1,2,3),350,(1,.72,.48),2)
d=bpy.data.cameras.new('Cam');cam=bpy.data.objects.new('Cam',d);S.collection.objects.link(cam);cam.location=(0,-5,2.7);aim(cam,(0,0,.86));d.type='ORTHO';d.ortho_scale=2.16;S.camera=cam
base=arm.matrix_world.copy()
def render(name):S.render.filepath=str(out/name);bpy.ops.render.render(write_still=True)
clips={}
for name,f in {'idle':'m_idle_neutral_01','turn':'m_turn_right_180_to_walk','stop':'m_walk_stop','return':'m_turn_left_180','docs':'m_documents_take'}.items():
 before=set(bpy.data.objects);bpy.ops.import_scene.fbx(filepath=str(p/'actions'/(f+'.max.fbx')),use_anim=True)
 src=next(o for o in set(bpy.data.objects)-before if o.type=='ARMATURE');clips[name]=src
# sample a mocap pose. Rotation transforms the whole breathing/step pose; source positions
# are kept in the original human rig, not blended 2D silhouettes.
def sample(name,frame,angle=0):
 src=clips[name];fi=math.floor(frame);S.frame_set(fi,subframe=frame-fi);bpy.context.view_layer.update()
 aw=src.matrix_world.copy();root=aw.translation.copy();root.z=0;rot=Matrix.Rotation(angle,4,'Z');t=Matrix.Translation(-root)
 return {b.name:base.inverted()@rot@t@aw@src.pose.bones[b.name].matrix for b in arm.pose.bones if b.name in src.pose.bones},rot@root
def pose(mats):
 # Matrix_basis is computed against the desired parent pose directly, avoiding accumulated
 # transforms and preserving the imported bind weights.
 for b in arm.pose.bones:
  if b.name not in mats:continue
  mat=mats[b.name]
  kwargs={}
  if b.parent and b.parent.name in mats:kwargs=dict(parent_matrix=mats[b.parent.name],parent_matrix_local=b.parent.bone.matrix_local)
  b.matrix_basis=b.bone.convert_local_to_pose(mat,b.bone.matrix_local,invert=True,**kwargs)
 bpy.context.view_layer.update()
def mix(a,b,t):
 out={}
 for k,x in a.items():
  if k not in b:out[k]=x;continue
  p,r,s=x.decompose();q,u,v=b[k].decompose();out[k]=Matrix.LocRotScale(p.lerp(q,t),r.slerp(u,t),s.lerp(v,t))
 return out
# physical book: two covers, spine, page blocks and one independently hinged leaf.
def material(name,color,rough=.65):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;bs=m.node_tree.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough;return m
leather=material('Brown leather binding',(.055,.024,.009));paper=material('Parchment',(.68,.53,.31));ink=material('Ink',(.11,.07,.045));brass=material('Copper binding',(.43,.22,.07),.36)
book=bpy.data.objects.new('Physical book spine',None);S.collection.objects.link(book)
def cube(name,loc,scale,mat,parent=book):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0));o=bpy.context.object;o.name=name;o.parent=parent;o.location=loc;o.scale=scale;o.data.materials.append(mat);return o
leftPivot=bpy.data.objects.new('Left cover hinge',None);S.collection.objects.link(leftPivot);leftPivot.parent=book
left=cube('Left leather cover',(-.086,0,0),(.17,.225,.012),leather,leftPivot)
right=cube('Right leather cover',(.086,0,0),(.17,.225,.012),leather)
cube('Spine',(0,0,0),(.018,.23,.016),leather)
lp=cube('Left block',(-.082,0,.012),(.16,.215,.014),paper,leftPivot);rp=cube('Right block',(.082,0,.012),(.16,.215,.014),paper)
hinge=bpy.data.objects.new('Page hinge',None);S.collection.objects.link(hinge);hinge.parent=book;hinge.location=(0,0,.024)
leaf=cube('Turning page',(.080,0,0),(.16,.212,.0025),paper,hinge)
# fine non-readable printed marks, physically part of the turning leaf and page blocks
for j in range(10):
 yy=-.081+j*.016
 for xx,pr in [(-.082,leftPivot),(.082,book)]:cube('Ink line',(xx,yy,.020),(.11-(j%3)*.008,.0018,.0006),ink,pr)
 cube('Ink on turning leaf',(.080,yy,.0018),(.11-(j%3)*.008,.0018,.0006),ink,hinge)
# Closed book for carrying. Hinge whole left block with actual volume.
closed=bpy.data.objects.new('Closed book',None);S.collection.objects.link(closed)
cube('Closed cover front',(0,0,.014),(.17,.225,.008),leather,closed)
cube('Closed pages',(0,0,0),(.16,.215,.02),paper,closed)
cube('Closed cover rear',(0,0,-.014),(.17,.225,.008),leather,closed)
cube('Closed binding spine',(-.082,0,0),(.018,.226,.041),leather,closed)
for sy in [-.09,.09]:cube('Copper spine band',(-.083,sy,.001),(.020,.009,.044),brass,closed)
for xx in [-.072,.072]:cube('Embossed cover edge',(xx,0,.019),(.002,.190,.0015),brass,closed)
for yy in [-.094,.094]:cube('Embossed cover edge',(0,yy,.019),(.145,.002,.0015),brass,closed)
def vis(obj,on):
 for c in obj.children: c.hide_render=not on;vis(c,on)
def boneworld(n):return base@arm.pose.bones[n].head
def prop(opened,page=0):
 frac=float(opened)
 vis(book,True);vis(closed,False)
 L=boneworld('Bip01 L Hand');R=boneworld('Bip01 R Hand')
 pel=base@arm.pose.bones['Bip01 Pelvis'].matrix
 v=pel.to_3x3()@Vector((0,1,0));yaw=math.atan2(v.y,v.x)+math.pi/2
 rv=Matrix.Rotation(yaw,3,'Z')
 closedpos=L+rv@Vector((.004,-.006,-.098));closedrot=(rv@Matrix.Rotation(math.pi/2,3,'X')).to_quaternion()
 openpos=L+Vector((-.155,-.035,.035));openrot=Matrix.Rotation(math.radians(24),3,'X').to_quaternion()
 book.location=closedpos.lerp(openpos,frac);book.rotation_mode='QUATERNION';book.rotation_quaternion=closedrot.slerp(openrot,frac)
 leftPivot.rotation_euler=(0,math.pi*(1-frac),0);leftPivot.location.z=.037*(1-frac)
 hinge.rotation_euler=(0,-math.pi*page,0);vis(hinge,frac>.95)
def deform_arm_to_page(mats,t):
 # Target pose built in world space with same bone lengths.
 # Real motion capture raises the book; right arm executes a controlled page turn.
 x=max(0,min(1,(t-.28)/.38));move=math.sin(math.pi*x)
 if move<.001:return mats
 W={k:base@v for k,v in mats.items()}
 names=['Bip01 R UpperArm','Bip01 R Forearm','Bip01 R Hand']
 if not all(n in W for n in names):return mats
 u,f,h=names;A=W[u].translation.copy();B=W[f].translation.copy();C=W[h].translation.copy();L=W['Bip01 L Hand'].translation.copy()
 # Turn the right-hand leaf across the central spine; target is never farther
 # than the anatomy of the original rig permits.
 target=C+Vector((.19*move,-.035*move,.09*move))
 l1=(B-A).length;l2=(C-B).length;ab=target-A;dist=min(ab.length,l1+l2-.001);direction=ab.normalized();p=(B-A)-direction*(B-A).dot(direction);p.normalize()
 along=(l1*l1-l2*l2+dist*dist)/(2*dist);perp=math.sqrt(max(0,l1*l1-along*along));B1=A+direction*along+p*perp;C1=A+direction*dist
 qr=(B-A).rotation_difference(B1-A);qf=(C-B).rotation_difference(C1-B1)
 def transform(mat,q,loc):
  n=q.to_matrix().to_4x4()@mat;n.translation=loc;return n
 W[u]=transform(W[u],qr,A);W[f]=transform(W[f],qf,B1)
 # Hand rotates smoothly; move its finger bones in the same rigid local frame.
 hand0=W[h].copy();hand1=transform(hand0,qf,C1);delta=hand1@hand0.inverted();W[h]=hand1
 for b in arm.pose.bones:
  anc=b.parent
  while anc:
   if anc.name==h:
    if b.name in W:W[b.name]=delta@W[b.name]
    break
   anc=anc.parent
 return {k:base.inverted()@v for k,v in W.items()}
# For activity, the source documents take gives real two-hand raise and downward gaze.
# Rigid book roots are tied to the hand centers. Adapt right hand to the leaf for turning.
def read_pose(t):
 a,_=sample('docs',75+8*math.sin(2*math.pi*t));return deform_arm_to_page(a,t)
# durations at 24fps. Turn to walk and stop use actual recorded root motion.
heading=.23
turnlen=33;stoplen=30;returnlen=33;setuplen=20;total=turnlen+stoplen+returnlen+setuplen
route=[]
# root path: actual MOCAP displacement along room depth, normalize to existing route endpoints
samples=[]
for i in range(turnlen):
 f=1+(62*i/max(1,turnlen-1));a,r=sample('turn',f,heading*min(1,i/32));samples.append((a,r.y,False,0))
for i in range(stoplen):
 f=1+44*i/max(1,stoplen-1);a,r=sample('stop',f,math.pi+heading);samples.append((a,.35+r.y,False,0))
a0=samples[-1][0]; travel=samples[-1][1]
for i in range(returnlen):
 f=1+64*i/max(1,returnlen-1);a,_=sample('return',f,math.pi+heading*(1-i/max(1,returnlen-1)))
 if i<5:a=mix(a0,a,(i+1)/5)
 samples.append((a,travel,False,0))
r0=samples[-1][0]
for i in range(setuplen):
 f=1+74*i/max(1,setuplen-1);a,_=sample('docs',f)
 if i<5:a=mix(r0,a,(i+1)/5)
 pf=max(0,min(1,(i-6)/(setuplen-7)));pf=pf*pf*(3-2*pf);samples.append((a,travel,pf,0))
# keep external route monotonic but preserve physical start/stop and turn pivot inside the raster
path=[max(0,min(1,r/max(.1,travel))) for _,r,_,_ in samples]
# For route pose continuity use actual source clip first/last positions; no 2D interpolations.
idle_n=32;act_n=72
meta={'guard':{'count':idle_n,'duration':3.0,'w':192,'h':240,'cols':8,'rows':math.ceil(idle_n/8)},'route':{'count':total,'duration':total/24,'path':path,'turnN':turnlen,'walkN':stoplen,'endN':returnlen,'setupN':setuplen,'w':192,'h':240,'cols':8,'rows':math.ceil(total/8)},'activity':{'count':act_n,'duration':act_n/24,'w':192,'h':240,'cols':8,'rows':math.ceil(act_n/8)}}
(p/'route_meta.json').write_text(json.dumps(meta))
if mode=='preview':
 for kind,idx in [('guard',0),('route',12),('route',52),('route',100),('activity',0),('activity',42)]:
  if kind=='guard':a,_=sample('idle',1);pose(a);prop(False)
  elif kind=='route':a,_,op,page=samples[idx];pose(a);prop(op,page)
  else:a=read_pose(idx/120);pose(a);prop(True,.5 if idx==55 else 0)
  render(f'{kind}-{idx:03d}.png')
else:
 for kind,frames in [('guard',range(idle_n)),('route',range(total)),('activity',range(act_n))]:
  for i in frames:
   global_idx=({'guard':0,'route':idle_n,'activity':idle_n+total}[kind])+i
   if global_idx%int(os.environ.get('WORKERS','1'))!=int(os.environ.get('WORKER','0')):continue
   f=out/f'{kind}-{i:03d}.png'
   if f.exists():continue
   if kind=='guard':a,_=sample('idle',1+80*math.sin(math.pi*i/max(1,idle_n-1))**2);pose(a);prop(False)
   elif kind=='route':a,_,op,page=samples[i];pose(a);prop(op,page)
   else:
    t=i/(act_n-1);a=read_pose(t);pose(a);pg=max(0,min(1,(t-.28)/.38));pg=pg*pg*(3-2*pg);prop(True,pg)
   render(f.name)
