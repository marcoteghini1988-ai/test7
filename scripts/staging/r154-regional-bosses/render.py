# Render the original official decoded boss GLB skin using its full 1536² source UV artwork.
# No image-space reshaping, no speculative character generation. Orthographic arena-facing camera.
import bpy, math, sys, json, os
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
ids=[2,3,6,7,11,14,19]
mode=sys.argv[-1] if '--' in sys.argv else 'all'
if mode.isdigit():ids=[int(mode)]
out=D/'renders';out.mkdir(exist_ok=True)
for id in ids:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 scene=bpy.context.scene
 bpy.ops.import_scene.gltf(filepath=str(D/'decoded'/f'boss-{id}.glb'))
 meshes=[o for o in bpy.data.objects if o.type=='MESH']
 assert meshes and any(len(o.data.vertices)>1000 for o in meshes)
 arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
 # Keep the documented original source Idle stance, not a new character pose.
 for a in arm:
  if a.animation_data:
   idle=next((x for x in bpy.data.actions if 'Idle' in x.name),None)
   if idle:
    a.animation_data.use_nla=False
    a.animation_data.action=idle
    scene.frame_set(round(idle.frame_range[0]))
 for m in bpy.data.materials:
  if not m.use_nodes:continue
  p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if p is None:continue
  # The source texture contains the approved painted appearance. Preserve its
  # color detail while giving the actual curved 3D surfaces soft scene lighting.
  p.inputs['Roughness'].default_value=.82
  p.inputs['Metallic'].default_value=0
  if 'Specular IOR Level' in p.inputs:p.inputs['Specular IOR Level'].default_value=.20
  source=p.inputs['Base Color'].links[0].from_socket if p.inputs['Base Color'].is_linked else None
  if source is not None:
   m.node_tree.links.new(source,p.inputs['Emission Color'])
   p.inputs['Emission Strength'].default_value=.24
 bpy.context.view_layer.update()
 dep=bpy.context.evaluated_depsgraph_get();verts=[]
 for o in meshes:
  q=o.evaluated_get(dep);mesh=q.to_mesh();verts.extend(q.matrix_world@v.co for v in mesh.vertices);q.to_mesh_clear()
 assert verts and len(verts)>1000
 z0=min(v.z for v in verts);z1=max(v.z for v in verts);h=z1-z0;assert h>.1
 middle=Vector(tuple((min(v[i] for v in verts)+max(v[i] for v in verts))*.5 for i in range(3)))
 scene.render.engine='CYCLES';scene.cycles.samples=28;scene.cycles.use_denoising=False;scene.cycles.max_bounces=3;scene.cycles.transparent_max_bounces=8
 scene.render.resolution_x=850;scene.render.resolution_y=1150;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True
 scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=0;scene.view_settings.gamma=1
 world=bpy.data.worlds.new('Arena neutral ambient');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.82,.82,.82,1);world.node_tree.nodes['Background'].inputs[1].default_value=.55
 def light(name,delta,color,power,size):
  bpy.ops.object.light_add(type='AREA',location=middle+Vector(delta)*h);o=bpy.context.object;o.name=name;o.data.energy=power*h*h;o.data.color=color;o.data.shape='DISK';o.data.size=size*h;o.rotation_euler=(middle-o.location).to_track_quat('-Z','Y').to_euler()
 light('Broad front key',(-2.2,-4.2,3.8),(1,.95,.87),100,4)
 light('Front fill',(2.4,-3.1,1.8),(.84,.93,1),90,3.6)
 light('Soft edge',(1.1,2.7,3.2),(1,.93,.84),80,3)
 yaw=.10;pitch=math.atan(.38/.92)
 forward=Vector((-math.sin(yaw)*math.cos(pitch),-math.cos(yaw)*math.cos(pitch),math.sin(pitch)))
 q=(-forward).to_track_quat('-Z','Y');right=q@Vector((1,0,0));up=q@Vector((0,1,0))
 sx=[v.dot(right) for v in verts];sy=[v.dot(up) for v in verts]
 tx=(min(sx)+max(sx))*.5;ty=(min(sy)+max(sy))*.5
 target=right*tx+up*ty+forward*middle.dot(forward)
 bpy.ops.object.camera_add(location=target+forward*h*6);cam=bpy.context.object;cam.rotation_mode='QUATERNION';cam.rotation_quaternion=q;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1
 frame=cam.data.view_frame(scene=scene);unitw=max(v.x for v in frame)-min(v.x for v in frame);unith=max(v.y for v in frame)-min(v.y for v in frame)
 cam.data.ortho_scale=max((max(sx)-min(sx))/unitw,(max(sy)-min(sy))/unith)*1.045
 # Render one calibration pass, then physically tighten the same camera
 # to the observed alpha silhouette. This is a true second native render,
 # not a resampled thumbnail. Source model, pose, UVs and lens angle unchanged.
 import numpy as np
 probe=out/f'probe-{id}.png';scene.render.filepath=str(probe)
 bpy.ops.render.render(write_still=True)
 im=bpy.data.images.load(str(probe),check_existing=False);iw,ih=im.size
 buf=np.empty(iw*ih*4,dtype=np.float32);im.pixels.foreach_get(buf)
 alpha=buf.reshape((ih,iw,4))[:,:,3];yy,xx=np.where(alpha>.025)
 assert len(xx)>10000
 x0,x1=int(xx.min()),int(xx.max())+1;y0,y1=int(yy.min()),int(yy.max())+1
 frame=cam.data.view_frame(scene=scene);worldw=max(v.x for v in frame)-min(v.x for v in frame);worldh=max(v.y for v in frame)-min(v.y for v in frame)
 cam.location+=right*((x0+x1-iw)*.5/iw*worldw)+up*((y0+y1-ih)*.5/ih*worldh)
 cam.data.ortho_scale*=max((x1-x0+36)/iw,(y1-y0+36)/ih)
 bpy.data.images.remove(im);bpy.context.view_layer.update()
 scene.render.filepath=str(out/f'boss-{id}.png')
 bpy.ops.render.render(write_still=True)
 print('BOSS',id,'mesh',len(verts),'height',h,'ortho',cam.data.ortho_scale,'UV',[(i.name,list(i.size)) for i in bpy.data.images],flush=True)
