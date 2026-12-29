import bpy, math, sys, os, json, time
from mathutils import Vector, Quaternion
from pathlib import Path
D=Path(__file__).resolve().parent; A=D/'rocket'; role=sys.argv[-2]; mode=sys.argv[-1]
profiles=json.loads((D/'profiles.json').read_text()); profile=profiles[role]
female=profile['gender']=='female';fbx=profile['model']; family=role.split('-')[0]
assert family=='central'

bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(A/'native.glb'))
source=next(o for o in bpy.data.objects if o.type=='ARMATURE');source.animation_data.use_nla=False
for o in bpy.data.objects:
 if o.type=='MESH':o.hide_render=True
before=set(bpy.data.objects)
bpy.ops.import_scene.fbx(filepath=str(A/(fbx+'.fbx')))
added=set(bpy.data.objects)-before;target=next(o for o in added if o.type=='ARMATURE');skin=next(o for o in added if o.type=='MESH')
source.name='Motion source';target.name='Worker rig';target.animation_data_clear();scene=bpy.context.scene
# Optional native head and hair mesh from the compatible Rocketbox rest skeleton.
# Match the original actor's hairstyle/complexion to the occupation body. The
# entire combined character is skinned and rendered as one native mesh.
if profile.get('headModel'):
 import bmesh
 before=set(bpy.data.objects);bpy.ops.import_scene.fbx(filepath=str(A/(profile['headModel']+'.fbx')))
 donorObjs=set(bpy.data.objects)-before
 donorRig=next(o for o in donorObjs if o.type=='ARMATURE')
 donor=next(o for o in donorObjs if o.type=='MESH')
 for k in ('Bip01 Head','Bip01 Neck'):
  assert ((target.matrix_world@target.data.bones[k].head_local)-(donorRig.matrix_world@donorRig.data.bones[k].head_local)).length<.004,k
 def keep(obj,fn):
  bm=bmesh.new();bm.from_mesh(obj.data)
  bmesh.ops.delete(bm,geom=[f for f in bm.faces if not fn(obj.data.materials[f.material_index].name)],context='FACES')
  bm.to_mesh(obj.data);bm.free();obj.data.update()
 keep(skin,lambda n:not(n.endswith('_head') or n.endswith('_helmet') or n.endswith('_opacity')))
 keep(donor,lambda n:n.endswith('_head') or n.endswith('_opacity'))
 for mod in list(donor.modifiers):donor.modifiers.remove(mod)
 mw=donor.matrix_world.copy();donor.parent=None;donor.matrix_world=mw
 bpy.ops.object.select_all(action='DESELECT');skin.select_set(True);donor.select_set(True);bpy.context.view_layer.objects.active=skin;bpy.ops.object.join()
 bpy.data.objects.remove(donorRig,do_unlink=True)

# Whole mesh, no screen-space texture transfer. Grade materials directly in UV space.
# Retain intact head UV and native shading, build Luce textile colors using actual body texture pixel masks.
for mat in skin.data.materials:
 if mat.name.endswith('_helmet'):
  import bmesh
  bm=bmesh.new();bm.from_mesh(skin.data);bmesh.ops.delete(bm,geom=[p for p in bm.faces if p.material_index==list(skin.data.materials).index(mat)],context='FACES');bm.to_mesh(skin.data);bm.free();continue
 name=mat.name.split('.')[0]; nodes=mat.node_tree.nodes; links=mat.node_tree.links; p=nodes.get('Principled BSDF')
 for n in list(nodes):
  if n!=p and n.type!='OUTPUT_MATERIAL':nodes.remove(n)
 color=nodes.new('ShaderNodeTexImage');authored=A/(name+'_ombra_detail.png' if role.startswith('workshop-ombra-') else role+'-'+name+'_detail.png');color.image=bpy.data.images.load(str(authored if authored.exists() else A/(name+'_color.tga')),check_existing=True);color.image.colorspace_settings.name='sRGB';color.interpolation='Linear';links.new(color.outputs['Color'],p.inputs['Base Color'])
 p.inputs['Roughness'].default_value=.72 if name.endswith('_head') else .84 if name.endswith('_opacity') else .71;p.inputs['Specular IOR Level'].default_value=.20 if name.endswith('_head') else .12 if name.endswith('_opacity') else .25
 if name.endswith('_head'):
  p.inputs['Subsurface Weight'].default_value=.055;p.inputs['Subsurface Scale'].default_value=.008
 if name.endswith('_opacity'):
  mat.surface_render_method='DITHERED'
  # Native M002 short hair is already fully textured on the scalp. Its obsolete
  # auxiliary hair cards carry hard black edge ribbons; omitting only that layer
  # restores the same identity and naturally textured short-hair silhouette.
  if name in ('m002_opacity','m006_opacity','f004_opacity'):p.inputs['Alpha'].default_value=0.
  else:links.new(color.outputs['Alpha'],p.inputs['Alpha'])
  if profile.get('hairTint'):
   shade=nodes.new('ShaderNodeVectorMath');shade.operation='MULTIPLY';links.new(color.outputs['Color'],shade.inputs[0]);shade.inputs[1].default_value=tuple(profile['hairTint']);links.new(shade.outputs[0],p.inputs['Base Color'])
 if (A/(name+'_normal.tga')).exists():
  tx=nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(A/(name+'_normal.tga')),check_existing=True);tx.image.colorspace_settings.name='Non-Color'; n=nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.85 if name.endswith('_head') else .82;links.new(tx.outputs['Color'],n.inputs['Color']);links.new(n.outputs['Normal'],p.inputs['Normal'])
 if name.endswith('_body') and authored.exists() and role.startswith('workshop-ombra-'):
  # Fine true-scale thread relief, under native seams and folds.
  uv=nodes.new('ShaderNodeTexCoord');tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=430;tex.inputs['Detail'].default_value=1.5;links.new(uv.outputs['UV'],tex.inputs['Vector']);bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.17;bump.inputs['Distance'].default_value=.0007;links.new(tex.outputs['Fac'],bump.inputs['Height'])
  if p.inputs['Normal'].is_linked:
   original=p.inputs['Normal'].links[0].from_socket;links.new(original,bump.inputs['Normal'])
  links.new(bump.outputs['Normal'],p.inputs['Normal']);continue
 if not name.endswith('_body'):continue
 # Preserve original textile grain, stitching, shadows and warm skin. Only grade the existing cloth color island.
 sep=nodes.new('ShaderNodeSeparateColor');links.new(color.outputs['Color'],sep.inputs[0]);r,g,b=[sep.outputs[x] for x in ('Red','Green','Blue')]
 def mathn(op,x,y):
  n=nodes.new('ShaderNodeMath');n.operation=op
  for i,val in enumerate((x,y)):
   if isinstance(val,(float,int)):n.inputs[i].default_value=val
   else:links.new(val,n.inputs[i])
  return n.outputs[0]
 def val(x,a,b):return mathn('MINIMUM',mathn('MAXIMUM',mathn('DIVIDE',mathn('SUBTRACT',x,a),b-a),0),1)
 grey=nodes.new('ShaderNodeRGBToBW');links.new(color.outputs['Color'],grey.inputs[0]);l=grey.outputs[0]
 # Palette remains anchored in actual UV material pixels. Native skin/eye/hair are not warped.
 blue=val(mathn('SUBTRACT',b,r),.008,.055)
 warm=mathn('MULTIPLY',val(mathn('SUBTRACT',r,b),.001,.018),val(mathn('SUBTRACT',g,b),.0005,.010))
 contrast=mathn('SUBTRACT',1,val(l,.13,.29))
 brown=mathn('MULTIPLY',warm,contrast)
 # Native adult jacket is leather; native uniform is blue. Both keep every UV detail.
 primary=brown if female and fbx.startswith('Female_Adult') else blue
 secondary=blue if female and fbx.startswith('Female_Adult') else mathn('MULTIPLY',val(mathn('SUBTRACT',r,b),.04,.2),val(mathn('SUBTRACT',g,b),.03,.12))
 # Only use safety yellow secondary color on a uniform; on adult meshes avoid skin.
 if fbx.startswith('Male_Adult'):
  primary=mathn('MAXIMUM',brown,blue);secondary=0.0
 if profile.get('mask')=='brown':primary=brown;secondary=blue
 if profile.get('mask')=='fire':
  # Native padded industrial workwear. Grade all cloth UVs, not head or skin; neutralizes existing red service insignia.
  primary=1.0;secondary=val(l,.18,.50)
 if profile.get('darkUniform'):
  # All reflective safety textile, including light-gray stripes, remains local to body UV.
  neutral=mathn('SUBTRACT',1,val(mathn('SUBTRACT',mathn('MAXIMUM',r,mathn('MAXIMUM',g,b)),mathn('MINIMUM',r,mathn('MINIMUM',g,b))),.012,.12))
  secondary=mathn('MAXIMUM',secondary,mathn('MULTIPLY',neutral,val(l,.20,.43)))
 tint=nodes.new('ShaderNodeVectorMath');tint.operation='MULTIPLY';links.new(l,tint.inputs[0]);tint.inputs[1].default_value=tuple(profile['tint'])
 mix=nodes.new('ShaderNodeMixRGB');
 if isinstance(primary,float):mix.inputs[0].default_value=primary
 else:links.new(primary,mix.inputs[0])
 links.new(color.outputs['Color'],mix.inputs[1]);links.new(tint.outputs[0],mix.inputs[2])
 acc=nodes.new('ShaderNodeVectorMath');acc.operation='MULTIPLY';links.new(l,acc.inputs[0]);acc.inputs[1].default_value=tuple(profile['accent'])
 m2=nodes.new('ShaderNodeMixRGB')
 if isinstance(secondary,float):m2.inputs[0].default_value=secondary
 else:links.new(secondary,m2.inputs[0])
 links.new(mix.outputs[0],m2.inputs[1]);links.new(acc.outputs[0],m2.inputs[2]);links.new(m2.outputs[0],p.inputs['Base Color'])
 uv=nodes.new('ShaderNodeTexCoord');tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=430;tex.inputs['Detail'].default_value=1.5;links.new(uv.outputs['UV'],tex.inputs['Vector']);bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.11;bump.inputs['Distance'].default_value=.0005;links.new(tex.outputs['Fac'],bump.inputs['Height'])
 if p.inputs['Normal'].is_linked:
  original=p.inputs['Normal'].links[0].from_socket;links.new(original,bump.inputs['Normal'])
 links.new(bump.outputs['Normal'],p.inputs['Normal'])
# The F004 bun is part of the original weighted head mesh, but the original UV
# gutter maps a hard black ribbon across its curved surface. Keep native topology
# and hairstyle; assign only the bun rest-space faces a coherent hair-fibre material.
if role in ('central-fuoco-energia','central-vento-crediti'):
 hairMat=bpy.data.materials.new('F004 native bun hair fibres');hairMat.use_nodes=True
 ns=hairMat.node_tree.nodes;ls=hairMat.node_tree.links;bs=ns.get('Principled BSDF')
 bs.inputs['Roughness'].default_value=.78;bs.inputs['Specular IOR Level'].default_value=.20
 tex=ns.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=170;tex.inputs['Detail'].default_value=3.0
 uv=ns.new('ShaderNodeTexCoord');ls.new(uv.outputs['Generated'],tex.inputs['Vector'])
 ramp=ns.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.15;ramp.color_ramp.elements[0].color=(.27,.15,.06,1);ramp.color_ramp.elements[1].position=.85;ramp.color_ramp.elements[1].color=(.62,.45,.22,1)
 ls.new(tex.outputs['Fac'],ramp.inputs[0])
 image=ns.new('ShaderNodeTexImage');image.image=bpy.data.images.load(str(A/'f004_bun_tile.png'),check_existing=True);image.image.colorspace_settings.name='sRGB';ls.new(uv.outputs['UV'],image.inputs['Vector'])
 mix=ns.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.16;ls.new(image.outputs['Color'],mix.inputs[1]);ls.new(ramp.outputs['Color'],mix.inputs[2]);ls.new(mix.outputs[0],bs.inputs['Base Color'])
 bump=ns.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.0008;ls.new(tex.outputs['Fac'],bump.inputs['Height']);ls.new(bump.outputs['Normal'],bs.inputs['Normal'])
 # Reconstruct only the tiny bun shell, preserving exact native role face and rest location.
 import bmesh
 bm=bmesh.new();bm.from_mesh(skin.data)
 delete=[]
 for face in bm.faces:
  mat=skin.data.materials[face.material_index];v=skin.matrix_world@face.calc_center_median()
  if mat.name.split('.')[0]=='f004_opacity' or (mat.name.split('.')[0]=='f004_head' and v.y>.09 and v.z>1.63):delete.append(face)
 bmesh.ops.delete(bm,geom=delete,context='FACES');bm.to_mesh(skin.data);bm.free();skin.data.update()
 # Native-rest tied hair knot: coiled hair tube and compact core, not a featureless sphere.
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=20,location=(-.006,.145,1.692),rotation=(math.pi/2,0,0),major_radius=.032,minor_radius=.025)
 bun=bpy.context.object;bun.name='Native rest coiled bun'
 for v in bun.data.vertices:
  p=v.co;phi=math.atan2(p.y,p.x);rad=1+.082*math.sin(5*phi+.8);p.x*=rad*.97;p.y*=rad*.86;p.z*=.96
 for layer in bun.data.uv_layers:layer.name=skin.data.uv_layers.active.name
 bun.data.materials.append(hairMat)
 for poly in bun.data.polygons:poly.use_smooth=True
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=1,location=(-.006,.142,1.691))
 knot=bpy.context.object;knot.name='Clipped bun core'
 for v in knot.data.vertices:v.co.x*=.022;v.co.y*=.027;v.co.z*=.021
 for layer in knot.data.uv_layers:layer.name=skin.data.uv_layers.active.name
 knot.data.materials.append(hairMat)
 for poly in knot.data.polygons:poly.use_smooth=True
 bpy.ops.object.select_all(action='DESELECT');bun.select_set(True);knot.select_set(True);bpy.context.view_layer.objects.active=bun;bpy.ops.object.join()
 vg=bun.vertex_groups.new(name='Bip01 Head');vg.add(list(range(len(bun.data.vertices))),1.0,'REPLACE')
 bpy.ops.object.select_all(action='DESELECT');skin.select_set(True);bun.select_set(True);bpy.context.view_layer.objects.active=skin;bpy.ops.object.join()
# Use native rest rotations and 3D skinning. The source glTF is identical compatible skeleton,
# except target limb dimensions. Rotation changes are transferred in world space, not translations/scale.
scene.render.fps=24
sourceRest={b.name:(source.matrix_world@b.matrix_local).to_quaternion() for b in source.data.bones}
targetRest={b.name:(target.matrix_world@b.matrix_local).to_quaternion() for b in target.data.bones}
origT=target.matrix_world.copy();origM=skin.matrix_world.copy()
# both model and armature placed as rigid group (native character side view), never squashed.
rig=bpy.data.objects.new('Stage placement',None);bpy.context.collection.objects.link(rig)
for o in [target,skin]:
 if o.parent==target:continue
 mw=o.matrix_world.copy();o.parent=rig;o.matrix_world=mw
# no animation scaling
for b in target.pose.bones:b.rotation_mode='QUATERNION';b.location=(0,0,0);b.scale=(1,1,1)
scene.render.engine='CYCLES';scene.render.use_persistent_data=True;scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.cycles.max_bounces=3;scene.cycles.transparent_max_bounces=6
scene.render.resolution_x=480;scene.render.resolution_y=576;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True;scene.view_settings.view_transform='AgX'
world=bpy.data.worlds.new('Optical ambient');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.38,.47,.49,1);world.node_tree.nodes['Background'].inputs[1].default_value=.74
# Soft warm sunlight and cool reflection from optical glass, stable across all movement frames.
def area(name,loc,energy,color,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
area('Finestroni',(-3,1.5,4.7),580,(.91,.99,1),3.7);area('Banco',(3,-1,3.8),460,(1,.94,.84),2.6);area('Rimbalzo',(1.5,-4,4),330,(.73,.95,1),3);area('Volto',(0,-4,2.4),165,(1,.98,.92),2.4)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1.98 if female else 2.12
center=.86 if female else .92;cam.location=(0,-6,center+.86);cam.rotation_euler=(Vector((0,0,center))-cam.location).to_track_quat('-Z','Y').to_euler()
bpy.context.view_layer.update(); src_pelv='Bip01 Pelvis'
def pose_source(name,f):
 source.animation_data.action=bpy.data.actions[name+'_Bip01'];scene.frame_set(int(f),subframe=f-int(f));bpy.context.view_layer.update()
 return {b.name:(source.matrix_world@b.matrix).to_quaternion() for b in source.pose.bones}
def blend_pose(name,f1,f2,u):
 a=pose_source(name,f1);b=pose_source(name,f2);return {k:a[k].slerp(b[k],u) for k in a}
def transfer(rot,yaw):
 rig.rotation_euler.z=0;rig.location=(0,0,0);bpy.context.view_layer.update()
 desired={k:rot[k]@sourceRest[k].inverted()@v for k,v in targetRest.items() if k in rot}
 for b in target.pose.bones:
  if b.name not in desired:continue
  q0=targetRest[b.name];p=b.parent
  if p is None: basis=q0.inverted()@desired[b.name]
  else:
   pr=targetRest[p.name]; pp=desired.get(p.name,pr); local=pr.inverted()@q0;basis=local.inverted()@pp.inverted()@desired[b.name]
  b.rotation_quaternion=basis.normalized()
 # Native pelvis elevation only: ground-correct lowest shoe sole by rigid translation.
 rig.rotation_euler.z=yaw;bpy.context.view_layer.update()
 dep=bpy.context.evaluated_depsgraph_get();o=skin.evaluated_get(dep);mesh=o.to_mesh();minz=min((o.matrix_world@v.co).z for v in mesh.vertices);o.to_mesh_clear()
 pelv=target.matrix_world@target.pose.bones[src_pelv].head
 rig.location=(-pelv.x,-pelv.y,-minz);bpy.context.view_layer.update()

# R151: coherent native rig registry. Turns use continuously rotating 3D root and
# same contact/native rest pose at both endpoints. No 2D interpolation or resizing.
from bpy_extras.object_utils import world_to_camera_view
def qs(a,b,t):return {k:a[k].slerp(b[k],t) for k in a}
def posesh(name,t):
 action=bpy.data.actions[name+'_Bip01'];a,b=action.frame_range
 return pose_source(name,a+(b-a)*t)
idle=posesh('walk_start',0)
walk=[posesh('walk_neutral',i/48) for i in range(48)]
# Capture a true manual inspection movement and blend its endpoints to exact
# common stationary pose. Thus the stop → turn → inspect boundary is continuous.
pivot=[]
for i in range(24):
 q=posesh('turn_right_180',i/23);delta=q['Bip01 Pelvis']@idle['Bip01 Pelvis'].inverted();inv=Quaternion((0,0,1),-delta.to_euler('XYZ').z);pivot.append({k:inv@v for k,v in q.items()})
# Work_table has native step movements; select first 2.8 seconds and smoothly
# return without a cut; tool uses another genuine forward-time activity.
def workpose(t,tool=False):
 name='work_mid'; f0=24*11.4 if tool else 0; span=24*(6.35 if tool else 6.0)
 a=pose_source(name,f0+span*t); ramp=min(1.,t/.18,(1-t)/.18);ramp=ramp*ramp*(3-2*ramp)
 return qs(idle,a,max(0.,ramp))
# facing 2/6 are true opposed profiles; facing 3 is rear oblique toward the rack.
# The same underlying model is used, not mirrored sprites.
yaw={2:-math.pi/2,3:-3*math.pi/4,6:math.pi/2}
# sample permits inspecting actual orientations before committing the full ledger
out=D/('frames-'+role);out.mkdir(exist_ok=True)
if mode=='portrait':
 transfer(idle,0)
 # Camera remains locked and unchanged for all animation cels; only portrait crop uses a close camera.
 head=target.matrix_world@target.pose.bones['Bip01 Head'].head
 scene.render.resolution_x=512;scene.render.resolution_y=640;scene.cycles.samples=48
 c=Vector((0,0,head.z-.13));cam.data.ortho_scale=.66
 cam.location=(0,-6,c.z+.13);cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/'portrait-native.png');bpy.ops.render.render(write_still=True);sys.exit(0)
if mode=='sample':
 for i,y in enumerate([0,math.pi/2,math.pi,-math.pi/2]):
  for j,q in enumerate([idle,walk[13],workpose(.5),workpose(.5,True)]):
   transfer(q,y);scene.render.filepath=str(out/f'sample-{i}-{j}.png');bpy.ops.render.render(write_still=True)
 sys.exit(0)
# R151 keeps existing atlas cell layout and indices exactly. 3 unused old turns
# are populated from the correct 3D rotation as well.
frames=[]
def add(name,count,fn):
 for i in range(count):frames.append((name,i,*fn(i/(count-1) if count>1 else 0,i)))
for direction in [2,3,6]:add('idle-'+str(direction),16,lambda t,i,di=direction:(idle,yaw[di]))
for direction in [2,6]:add('walk-'+str(direction),48,lambda t,i,di=direction:(walk[i],yaw[di]))
def turning(a,b,t):
 # A real two-step pivot: native gait position is blended in/out under a
 # smooth yaw curve. Near-stationary end frames exactly equal idle.
 u=t*t*(3-2*t); strength=math.sin(math.pi*t)**2*.78
 q=qs(idle,pivot[min(23,int(t*24))],strength)
 d=(yaw[b]-yaw[a]+math.pi)%(2*math.pi)-math.pi
 return q,(yaw[a] if t==0 else yaw[b] if t>=1 else yaw[a]+d*u)
for name,a,b in [('turn-minus-3',3,2),('turn-plus-3',3,6),('turn-plus-2',2,3),('turn-minus-6',6,3),('turn-plus-6',6,2)]:
 add(name,24,lambda t,i,a=a,b=b:turning(a,b,t))
add('work',142,lambda t,i:(workpose(t),yaw[3]))
add('tool',148,lambda t,i:(workpose(t,True),yaw[3]))
for direction in [2,6]:
 for phase in range(16):
  q=walk[(phase*3)%48]
  for i in range(4):frames.append(('stop-'+str(direction),phase*4+i,qs(q,idle,i/3),yaw[direction]))
assert len(frames)==682
start=time.monotonic(); tips={};cache={}
# Real hand-held service spanner, rigid steel geometry attached to the native finger chain.
metal=bpy.data.materials.new('Ottone e acciaio');metal.diffuse_color=(.42,.42,.37,1);metal.use_nodes=True
pr=metal.node_tree.nodes.get('Principled BSDF');pr.inputs['Base Color'].default_value=(.29,.31,.32,1);pr.inputs['Metallic'].default_value=.82;pr.inputs['Roughness'].default_value=.34
toolroot=bpy.data.objects.new('Service wrench',None);bpy.context.collection.objects.link(toolroot)
def part(op,location,scale):
 op(location=location);o=bpy.context.object;o.scale=scale;o.data.materials.append(metal);o.parent=toolroot;return o
handle=part(bpy.ops.mesh.primitive_cube_add,(0,.07,0),(.011,.078,.007))
bpy.ops.mesh.primitive_torus_add(major_radius=.018,minor_radius=.004,major_segments=24,minor_segments=8,location=(0,.151,0));head=bpy.context.object;head.data.materials.append(metal);head.parent=toolroot
def wrench(on):
 for o in toolroot.children:o.hide_render=not on
 if not on:return None
 b=target.pose.bones['Bip01 L Hand'];p=target.matrix_world@b.tail;rot=(target.matrix_world@b.matrix).to_quaternion()
 toolroot.location=p;toolroot.rotation_mode='QUATERNION';toolroot.rotation_quaternion=rot;return p+rot@Vector((0,.151,0))

for n,(name,i,q,y) in enumerate(frames):
 transfer(q,y)
 endpoint=wrench(name=='tool' and 16<=i<=131);bpy.context.view_layer.update()
 if name in ('work','tool'):
  bone=target.pose.bones['Bip01 L Hand'];p=endpoint if endpoint is not None else target.matrix_world@bone.tail
  uv=world_to_camera_view(scene,cam,p);tips.setdefault(name,[]).append([round(uv.x*160,3),round((1-uv.y)*192,3)])
 p=out/f'{n:04d}.png'
 if mode=='fix' and name in ('work','tool'):p.unlink(missing_ok=True)
 # Exact identical poses get a byte-identical cel, not needless rerendering.
 key=(tuple(round(v,6) for b in sorted(q) for v in q[b]),round(y,6),endpoint is not None)
 if not p.is_file():
  if key in cache:
   import shutil
   shutil.copyfile(cache[key],p)
  else:
   scene.render.filepath=str(p);bpy.ops.render.render(write_still=True)
 cache[key]=p
 if n%25==0:print('FRAME',n,'sec',round(time.monotonic()-start,1),flush=True)
(out/'tips.json').write_text(json.dumps(tips))

