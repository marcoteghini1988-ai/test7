import bpy,bmesh,math,sys,json
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view
D=Path.cwd(); S=D/'source'; sc=bpy.context.scene
mode=sys.argv[-1] if '--' in sys.argv else 'preview'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def imp(path):
 old=set(bpy.data.objects)
 bpy.ops.import_scene.fbx(filepath=str(path))
 new=[o for o in bpy.data.objects if o not in old]
 a=max((o for o in new if o.type=='ARMATURE'),key=lambda o:len(o.data.bones))
 meshes=[o for o in new if o.type=='MESH'];m=max(meshes,key=lambda o:len(o.data.vertices)) if meshes else None
 return a,m,new
rig,body,objects=imp(S/'adult07.fbx')
print('TESSA_ORIGINAL',rig.name,body.name,len(body.data.vertices),[(i,m.name) for i,m in enumerate(body.data.materials)],flush=True)
assert len(rig.data.bones)==80,len(rig.data.bones)
assert len(body.data.materials)>=3
rig.name='Tessa_Adult07_original_80bone'
rig.animation_data_clear()
for o in objects:
 if o not in (rig,body):o.hide_render=True
bpy.context.view_layer.update()
baseInv=rig.matrix_world.inverted().copy()
def subset(ob,keep):
 bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index not in keep],context='FACES')
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
 bm.to_mesh(ob.data);bm.free();ob.data.update()
head=body.copy();head.data=body.data.copy();sc.collection.objects.link(head)
hair=body.copy();hair.data=body.data.copy();sc.collection.objects.link(hair)
body.name='Tessa physically tailored work clothing';head.name='Tessa mature original head';hair.name='Tessa individual brunette hair cards'
subset(body,{0});subset(head,{1});subset(hair,{2})
for o in (body,head,hair):
 for f in o.data.polygons:f.use_smooth=True
 for m in o.modifiers:
  if m.type=='ARMATURE':m.object=rig;m.use_deform_preserve_volume=True
def find(k):return next(p for p in S.iterdir() if k.lower() in p.name.lower())
def pbr(name,col,norm,rough=.7,alpha=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;pr=n.get('Principled BSDF')
 pr.inputs['Roughness'].default_value=rough
 if 'Specular IOR Level' in pr.inputs:pr.inputs['Specular IOR Level'].default_value=.23
 if 'skin' in name and 'Subsurface Weight' in pr.inputs:pr.inputs['Subsurface Weight'].default_value=.028
 if 'canvas' in name and 'Sheen Weight' in pr.inputs:pr.inputs['Sheen Weight'].default_value=.13
 c=n.new('ShaderNodeTexImage');c.image=bpy.data.images.load(str(col));l.new(c.outputs['Color'],pr.inputs['Base Color'])
 if norm:
  nm=n.new('ShaderNodeTexImage');nm.image=bpy.data.images.load(str(norm));nm.image.colorspace_settings.name='Non-Color'
  nn=n.new('ShaderNodeNormalMap');nn.inputs['Strength'].default_value=.7;l.new(nm.outputs['Color'],nn.inputs['Color']);l.new(nn.outputs['Normal'],pr.inputs['Normal'])
 if alpha:l.new(c.outputs['Alpha'],pr.inputs['Alpha'])
 if 'canvas' in name:
  gray=n.new('ShaderNodeRGBToBW');l.new(c.outputs['Color'],gray.inputs[0]);bump=n.new('ShaderNodeBump')
  bump.inputs['Strength'].default_value=.12;bump.inputs['Distance'].default_value=.0015;l.new(gray.outputs[0],bump.inputs['Height'])
  if norm:l.new(nn.outputs['Normal'],bump.inputs['Normal'])
  l.new(bump.outputs['Normal'],pr.inputs['Normal'])
 return m
body.data.materials[0]=pbr('Tessa authored graphite canvas UV',find('body-aligned'),find('f007_body_normal'),.82)
head.data.materials[1]=pbr('Tessa mature illustrated skin and eye UV',find('head-aligned'),find('f007_head_normal'),.57)
hair.data.materials[2]=pbr('Tessa real individual brunette strand alpha',find('hair-aligned'),None,.65,True)
for o,n in [(body,'Cloth silhouette refined'),(head,'Face silhouette refined')]:
 m=o.modifiers.new(n,'SUBSURF');m.levels=1;m.render_levels=1
bpy.context.view_layer.update()
def mat(name,col,metal=0,rough=.5,alpha=1):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
 p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 p.inputs['Alpha'].default_value=alpha
 if alpha<1 and 'Transmission Weight' in p.inputs:p.inputs['Transmission Weight'].default_value=.85
 return m
frameMat=mat('Dark brass fine safety glasses',(.16,.12,.08),.65,.32)
lensMat=mat('Clear safety glass subtle',(.75,.88,1),.05,.10,.045)
rubber=mat('Radio graphite textured polymer',(.026,.034,.036),.08,.67)
brass=mat('Muted tool bronze',(.23,.115,.035),.58,.4)
leather=mat('Tool leather',(.045,.030,.018),.02,.76)
def boneAttach(ob,name):
 mw=ob.matrix_world.copy();ob.parent=rig;ob.parent_type='BONE';ob.parent_bone='Bip01 '+name;ob.matrix_world=mw
 return ob
def curve(name,pts,material,bevel=.0012,close=False,bone='Head'):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1;cu.bevel_depth=bevel;cu.bevel_resolution=3
 sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 sp.use_cyclic_u=close
 ob=bpy.data.objects.new(name,cu);sc.collection.objects.link(ob);cu.materials.append(material);bpy.context.view_layer.update();return boneAttach(ob,bone)
# Fit the actual eyewear to UV-mapped anatomical eye corners of the original head.
def uvpoint(ob,uv):
 me=ob.data;me.calc_loop_triangles();layer=me.uv_layers.active.data;u=Vector(uv);best=(1e9,None)
 for tri in me.loop_triangles:
  loops=tri.loops;pa,pb,pc=[Vector(layer[i].uv) for i in loops]
  e0=pb-pa;e1=pc-pa;v=u-pa;den=e0.x*e1.y-e0.y*e1.x
  if abs(den)<1e-10:continue
  t=(v.x*e1.y-v.y*e1.x)/den;q=(e0.x*v.y-e0.y*v.x)/den;s=1-t-q
  if min(s,t,q)>=-.001:
   ans=me.vertices[tri.vertices[0]].co*s+me.vertices[tri.vertices[1]].co*t+me.vertices[tri.vertices[2]].co*q
   return ob.matrix_world@ans
  for li,vi in zip(loops,tri.vertices):
   d=(Vector(layer[li].uv)-u).length
   if d<best[0]:best=(d,ob.matrix_world@me.vertices[vi].co)
 assert best[1] is not None,uv;return best[1]
# Use face UV eye corner skin, not detached eyeball island. Coordinates are normalized
# from the official f007 texture; physical geometry follows head skeleton.
p1=uvpoint(head,(.402,.716));p2=uvpoint(head,(.457,.716))
p3=uvpoint(head,(.543,.716));p4=uvpoint(head,(.598,.716))
L=(p1+p2)/2;R=(p3+p4)/2
side=(R-L).normalized();up=Vector((0,0,1));front=side.cross(up).normalized()
headbone=rig.matrix_world@rig.pose.bones['Bip01 Head'].head
if front.dot((L+R)/2-headbone)<0:front=-front
spacing=(R-L).length
print('GLASSES_ANATOMY',tuple(L),tuple(R),'spacing',spacing,'front',tuple(front),flush=True)
assert .025<spacing<.12,spacing
# Build each real rounded lens rim at the eye skin plane, gently in front.
lensWidth=max(.017,min(.027,spacing*.36));lensHeight=.013
centres=[L+front*.009+up*.002,R+front*.009+up*.002]
for slot,center in enumerate(centres):
 pts=[]
 for j in range(32):
  t=j*2*math.pi/32;c=math.cos(t);s=math.sin(t)
  pts.append(center+side*(lensWidth*math.copysign(abs(c)**.72,c))+up*(lensHeight*math.copysign(abs(s)**.78,s)))
 curve('Safety eyewear real lens rim '+str(slot),pts,frameMat,.0011,True)
 verts=[tuple(center+front*.0005)]+[tuple(p+front*.0005) for p in pts]
 faces=[(0,j+1,(j+1)%len(pts)+1) for j in range(len(pts))]
 me=bpy.data.meshes.new('Clear lens');me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new('Clear diagnostic safety lens',me);sc.collection.objects.link(ob);me.materials.append(lensMat);bpy.context.view_layer.update();boneAttach(ob,'Head')
bridgeA=centres[0]+side*lensWidth;bridgeB=centres[1]-side*lensWidth
curve('Real glasses bridge',[bridgeA,(bridgeA+bridgeB)/2+up*.003,bridgeB],frameMat,.00115)
for slot,sg,earuv in [(0,-1,(.242,.65)),(1,1,(.758,.65))]:
 e=uvpoint(head,earuv)
 start=centres[slot]+side*(lensWidth*sg)
 curve('Side temple arm '+str(slot),[start,start+side*(sg*.007),e+front*.007+up*.013,e+up*.008],frameMat,.00125)
def roundbox(name,center,dimensions,material,bone,bevel=.003):
 bpy.ops.mesh.primitive_cube_add(size=1,location=center);ob=bpy.context.object;ob.name=name;ob.dimensions=dimensions
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 m=ob.modifiers.new('Physical rounded edge','BEVEL');m.width=bevel;m.segments=3
 ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL');ob.data.materials.append(material)
 bpy.context.view_layer.update();return boneAttach(ob,bone)
# Body accessory placement uses original evaluated surface, not screen stickers.
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();bvh=BVHTree.FromObject(body,dg);inv=body.matrix_world.inverted()
def surf(x,z,offset=.007):
 hit=bvh.ray_cast(inv@Vector((x,-.55,z)),(inv.to_3x3()@Vector((0,1,0))).normalized(),200)[0]
 if hit is None:return None
 w=body.matrix_world@hit;w.y-=offset;return w
p=surf(.095,1.28,.012)
if p:
 roundbox('Actual diagnostic radio body',p,(.035,.021,.058),rubber,'Spine2',.005)
 roundbox('Radio bronze control strip',p+Vector((0,-.013,.018)),(.022,.003,.009),brass,'Spine2',.001)
 curve('Radio short antenna',[p+Vector((.008,0,.027)),p+Vector((.009,0,.059))],rubber,.0017,False,'Spine2')
q=surf(-.13,.99,.014)
if q:
 roundbox('Real small tool holster',q,(.042,.029,.080),leather,'Pelvis',.007)
 roundbox('Tool holster clasp',q+Vector((0,-.017,.018)),(.015,.005,.012),brass,'Pelvis',.002)
# Rich warm workshop light and cold skylight match the confirmed Home Hangar.
def aim(ob,p):ob.rotation_euler=(Vector(p)-ob.location).to_track_quat('-Z','Y').to_euler()
def lamp(n,loc,e,col,sz):
 l=bpy.data.lights.new(n,'AREA');l.energy=e;l.color=col;l.shape='DISK';l.size=sz;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=loc;aim(o,(0,0,1))
lamp('Copper workshop warm window',(-3,1.5,4.7),580,(1,.79,.51),3.7)
lamp('Workbench warm key',(3,-1,3.8),460,(1,.91,.72),2.6)
lamp('Cool skylight fill',(1.5,-4,4),220,(.65,.83,1),3)
lamp('Warm hair rim',(-2,-.4,3.0),100,(1,.64,.34),2.1)
sc.world=bpy.data.worlds.new('Hangar room ambient');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.23,.21,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.32
c=bpy.data.cameras.new('Native Hangar orthographic');c.type='ORTHO';c.ortho_scale=2.15;cam=bpy.data.objects.new('Native Hangar orthographic',c);sc.collection.objects.link(cam);sc.camera=cam
cam.location=(0,-6,1.69);aim(cam,(0,0,.87))
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=10;sc.cycles.use_denoising=False;sc.cycles.max_bounces=4
sc.render.resolution_x=216;sc.render.resolution_y=288;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.10
try:sc.view_settings.look='AgX - Medium High Contrast'
except:pass
# Exact original R33 capture names and frame counts. Rendered with native Adult07
# proportions; runtime's original path, frame numbers, sound cue and layout unchanged.
motions={};ranges={}
for n in ('work','turn','start','walk','stop'):
 sr,_,o=imp(S/(n+'.fbx'));sr.name='capture_'+n;motions[n]=sr
 ac=sr.animation_data.action;assert ac is not None,n
 ranges[n]=tuple(float(x) for x in ac.frame_range)
 for elem in o:elem.hide_render=True
 print('SOURCE_MOCAP',n,ranges[n],len(sr.data.bones),flush=True)
sourceYaw={}
for n,sr in motions.items():
 lo,_=ranges[n];sc.frame_set(int(lo),subframe=lo-int(lo));bpy.context.view_layer.update()
 heads=sr.pose.bones;mw=sr.matrix_world
 direction=Vector((0,0,0))
 for sideName in ('L','R'):
  foot=heads.get('Bip01 '+sideName+' Foot');toe=heads.get('Bip01 '+sideName+' Toe0')
  if foot and toe:direction+=(mw@toe.head)-(mw@foot.head)
 direction.z=0
 if direction.length<.01:
  left=mw@heads['Bip01 L Thigh'].head;right=mw@heads['Bip01 R Thigh'].head
  direction=(right-left).cross(Vector((0,0,1)));direction.z=0
 heading=math.atan2(direction.y,direction.x)
 sourceYaw[n]=-round(heading/(math.pi/2))*(math.pi/2)
 print('NATIVE_HEADING',n,tuple(direction),heading,sourceYaw[n],flush=True)
def source_pose(name,frame,angle=math.pi/2):
 lo,hi=ranges[name];frame=min(hi,max(lo,frame))
 sc.frame_set(int(frame),subframe=frame-int(frame));bpy.context.view_layer.update()
 sr=motions[name];mw=sr.matrix_world.copy();p=mw@sr.pose.bones['Bip01 Pelvis'].head
 root=Vector((p.x,p.y,0));rot=Matrix.Rotation(sourceYaw[name]+angle-math.pi/2,4,'Z');result={}
 for b in rig.pose.bones:
  if b.name in sr.pose.bones:
   w=mw@sr.pose.bones[b.name].matrix.copy();w.translation-=root;result[b.name]=baseInv@rot@w
 return result,rot@p
def local_pose(m):
 out={}
 for b in rig.pose.bones:
  if b.name not in m:continue
  p=b.parent
  out[b.name]=b.bone.convert_local_to_pose(m[b.name],b.bone.matrix_local,**(dict(parent_matrix=m[p.name],parent_matrix_local=p.bone.matrix_local) if p and p.name in m else {}),invert=True)
 return out
def mix(a,b,t):
 o={}
 for n in a:
  al,aq,asc=a[n].decompose();bl,bq,bsc=b[n].decompose()
  o[n]=Matrix.LocRotScale(al.lerp(bl,t),aq.slerp(bq,t),asc.lerp(bsc,t))
 return o
def apply(p):
 for b in rig.pose.bones:
  if b.name in p:b.matrix_basis=p[b.name]
 bpy.context.view_layer.update()
def pose(name,i,N,angle=math.pi/2):
 lo,hi=ranges[name]
 m,root=source_pose(name,lo+(hi-lo)*i/max(1,N-1),angle)
 return local_pose(m),root
# Source FBX is 30Hz (confirmed by clip length vs R33), R33 work table
# trim exact at 2.8 and 26 seconds with same 24fps bridge.
fps=30
if (ranges['work'][1]-ranges['work'][0])<28.2*fps:
 rf=(ranges['work'][1]-ranges['work'][0])/29.0
 if 22<rf<31:fps=rf
print('WORK_SOURCE_FPS',fps,flush=True)
def work(i,angle=math.pi/2):
 t=i/24;lo,hi=ranges['work']
 if t<2.8:m,h=source_pose('work',lo+fps*t,angle);return local_pose(m),h
 if t<3.12:
  a,h1=source_pose('work',lo+fps*2.8,angle);b,h2=source_pose('work',lo+fps*26,angle)
  v=(t-2.8)/.32;return mix(local_pose(a),local_pose(b),v),h1.lerp(h2,v)
 m,h=source_pose('work',lo+fps*(26+(t-3.12)*1.75),angle);return local_pose(m),h
def render(fn):
 sc.render.filepath=str(D/fn);bpy.ops.render.render(write_still=True)
frames=D/'frames';frames.mkdir(exist_ok=True)
counts={'work':105,'turn':43,'start':23,'walk':31,'stop':43}
if mode=='preview':
 # Actual high-res face and full body, not another concept. Camera portrait faces
 # original neutral Tessa from 3/4 and is independent of native game sprites.
 p,_=work(0,0);apply(p)
 cam.location=(3.1,-6.8,2.65);aim(cam,(0,0,.92));c.ortho_scale=2.05
 sc.render.resolution_x=640;sc.render.resolution_y=826;sc.cycles.samples=52
 render('portrait-full.png')
 cam.location=(3.1,-6.8,2.65);aim(cam,(0,0,1.52));c.ortho_scale=.63
 render('face-detail.png')
 cam.location=(0,-6,1.69);aim(cam,(0,0,.87));c.ortho_scale=2.15
 sc.render.resolution_x=216;sc.render.resolution_y=288;sc.cycles.samples=10
fi=0;measured={}
for n,N in counts.items():
 roots=[]
 for i in range(N):
  if mode=='preview' and not fi in (0,36,105,147,148,171,179,195,201,244):fi+=1;continue
  p,h=work(i) if n=='work' else pose(n,i,N)
  apply(p);render(f'frames/{fi:04d}.png')
  roots.append((i,h.x,h.y));print('FRAME',fi,n,i,flush=True);fi+=1
 if roots:measured[n]=roots
(D/'measured-mocap.json').write_text(json.dumps({'mode':mode,'counts':counts,'roots':measured},separators=(',',':')))
print('HANGAR_TESSA_DONE',fi,'BONES',len(rig.data.bones),'MODE',mode,flush=True)
if mode=='preview':
 packed=[]
 for im in list(bpy.data.images):
  if im.source=='FILE' and im.filepath and Path(bpy.path.abspath(im.filepath)).is_file():
   try:im.pack();packed.append(im.name)
   except RuntimeError as e:print('Skipped obsolete image',im.name,str(e))
 print('PACKED_ACTUAL_MATERIALS',packed,flush=True)
 bpy.ops.wm.save_as_mainfile(filepath=str(D/'reusable-tessa.blend'))
