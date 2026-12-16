import bpy,sys,math,bmesh,numpy as np
from pathlib import Path
src,atl,out=map(Path,sys.argv[-3:])
out.mkdir(exist_ok=True)
from mathutils import Vector
U,V=160,108
for i,f in enumerate(sorted(src.glob('*.glb'))):
 if __import__('os').environ.get('ONLY_LIRENA') and i!=4:continue
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(src/'character-general-09.glb' if i==4 else f))
 rig=next(o for o in bpy.data.objects if o.type=='ARMATURE')
 ob=next(o for o in bpy.data.objects if o.type=='MESH' and o.vertex_groups.get('head'))
 j=ob.vertex_groups['head'].index
 old=[v for v in ob.data.vertices if any(g.group==j and g.weight>.75 for g in v.groups)]
 anchor=rig.data.bones['head'].head_local
 zmin=min(z.co.z for z in old)
 width=max(abs(v.co.x) for v in old)
 width=min(.108,max(.061,width*.82)) if i!=5 else .128
 # Keep the seam inside the collar and retain all torso/shoulder geometry.
 cut=zmin-.011 if i==4 else zmin-.006
 bm=bmesh.new();bm.from_mesh(ob.data);layer=bm.verts.layers.deform.active
 if i==4:
  texnode=next((x for x in ob.data.materials[0].node_tree.nodes if x.type=='TEX_IMAGE'),None)
  if texnode and texnode.image:
   pi=texnode.image
   ar=np.array(pi.pixels[:],dtype=np.float32).reshape(-1,4)
   # Silver-haired engineer's tailored burgundy and gold outfit, preserving the
   # support garment's seams and fabric detail, not the broken original shell.
   r,g,b=ar[:,0].copy(),ar[:,1].copy(),ar[:,2].copy()
   blue=np.clip((b-r)*8+.19,0,1)*np.clip((b-g)*7+.30,0,1)
   tone=np.column_stack([r*.59+b*.65+.015,g*.39+r*.038,b*.44+r*.035])
   ar[:,:3]=np.clip(ar[:,:3]*(1-blue[:,None])+tone*blue[:,None],0,1)
   pi.pixels.foreach_set(ar.reshape(-1));pi.update();pi.pack()
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>cut and v[layer].get(j,0)>.53],context='VERTS')
 bm.to_mesh(ob.data);bm.free()
 tex=atl/(f'{i+1:02d}.jpg')
 allv=np.load(atl/f'{i+1:02d}.npz')['v'].reshape(V,U,3)
 ring=np.r_[np.arange(0,U,2),0]; rows=np.arange(0,V,1)
 rs=allv[rows][:,ring].copy()
 verts=[]
 # Source Y is Blender world depth. In the authored glTF these faces look +Z (Blender -Y).
 ycenter=[.027,.007,.024,.038,.025,.02,.028,.029,.03][i]
 depth=[.079,.077,.080,.079,.081,.105,.083,.086,.080][i]
 for t,rr in enumerate(rs):
  k=t/(len(rows)-1)
  top=1.0
  for v in rr:
   x=float(v[0])*width*top
   y=ycenter-float(v[1])*depth*top
   z=(zmin-(.047 if i==4 else .020))+(1.002-zmin+(.047 if i==4 else .020))*k
   verts.append((x,y,z))
 M=len(ring);N=len(rows)
 faces=[(r*M+c,(r+1)*M+c,(r+1)*M+c+1,r*M+c+1) for r in range(N-1) for c in range(M-1)]
 mesh=bpy.data.meshes.new('Viso scolpito da due viste');mesh.from_pydata(verts,[],faces);mesh.validate();mesh.update()
 obj=bpy.data.objects.new('Testa originale - revisione',mesh);bpy.context.collection.objects.link(obj)
 obj.matrix_world=ob.matrix_world.copy()
 vg=obj.vertex_groups.new(name='head');vg.add(list(range(len(verts))),1.0,'REPLACE')
 md=obj.modifiers.new('Scheletro originale','ARMATURE');md.object=rig
 uv=mesh.uv_layers.new(name='Volto: fronte e profilo')
 for poly in mesh.polygons:
  poly.use_smooth=True
  for li in poly.loop_indices:
   q=mesh.loops[li].vertex_index;r,c=divmod(q,M)
   uv.data[li].uv=(c/(M-1),r/(N-1))
 mat=bpy.data.materials.new('Pelle e capelli originali');mat.use_nodes=True
 nd=mat.node_tree.nodes;lk=mat.node_tree.links;bs=nd.get('Principled BSDF')
 im=nd.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(tex.resolve()),check_existing=False);im.image.pack()
 bs.inputs['Roughness'].default_value=.60;bs.inputs['Specular IOR Level'].default_value=.23
 lk.new(im.outputs['Color'],bs.inputs['Base Color']);mesh.materials.append(mat)
 # Normals must face outward around the wrap.
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free();mesh.update()
 details=[]
 if i==4:
  # Neck under the sculpted jaw, closed at the collar, with the original rig.
  Nv=42;rx=[.045,.044,.036,.038,.041];rz=[.040,.038,.033,.035,.037];zz=[.800,.815,.833,.850,.869]
  vv=[(rx[r]*math.sin(k*math.tau/Nv),.023+rz[r]*math.cos(k*math.tau/Nv),zz[r]) for r in range(len(zz)) for k in range(Nv)]
  ff=[(r*Nv+k,r*Nv+(k+1)%Nv,(r+1)*Nv+(k+1)%Nv,(r+1)*Nv+k) for r in range(len(zz)-1) for k in range(Nv)]
  nk=bpy.data.meshes.new('Raccordo anatomico del collo');nk.from_pydata(vv,[],ff);nk.update()
  no=bpy.data.objects.new('Collo di Lirena',nk);bpy.context.collection.objects.link(no);no.matrix_world=ob.matrix_world.copy()
  gm=no.vertex_groups.new(name='head');gm.add(list(range(len(vv))),1.,'REPLACE')
  mod=no.modifiers.new('Stesso scheletro','ARMATURE');mod.object=rig
  mt=bpy.data.materials.new('Pelle del collo');mt.diffuse_color=(.327,.149,.092,1.);nk.materials.append(mt)
  for face in nk.polygons:face.use_smooth=True
  details.append(no)
 if i in (0,4):
  shafts=[]
  def lock(points,thickness,color,phase):
   cv=bpy.data.curves.new('Ciocca scolpita','CURVE');cv.dimensions='3D';cv.bevel_depth=thickness;cv.bevel_resolution=1
   sp=cv.splines.new('POLY');sp.points.add(len(points)-1)
   for at,(x,y,z) in enumerate(points):
    sp.points[at].co=x,y,z,1
    sp.points[at].radius=max(.13,1.-at/(len(points)*1.12))
   o=bpy.data.objects.new('Ciocca',cv);bpy.context.collection.objects.link(o);o.matrix_world=ob.matrix_world.copy()
   mt=bpy.data.materials.new('Tono della ciocca');mt.diffuse_color=(*color,1.);cv.materials.append(mt)
   bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH')
   o=bpy.context.view_layer.objects.active
   gg=o.vertex_groups.new(name='head');gg.add(list(range(len(o.data.vertices))),1.,'REPLACE')
   mm=o.modifiers.new('Stesso rig','ARMATURE');mm.object=rig
   o.select_set(False);details.append(o)
  if i==4:
   for h in range(34):
    sid=-1 if h<22 else 1;phase=h*1.78
    pts=[]
    for qi in range(27):
     t=qi/26
     pts.append((sid*(.060+.024*t)+.009*math.sin(15*t+phase)+.0023*(h%11),.046+.018*t+.010*math.sin(10*t+phase+1)+.002*(h%6),.966-(.260 if sid<0 else .171)*t-.006*(h%4)*t))
    salt=(h%7)*.033
    lock(pts,.0021+.0005*(h%4),(.32+salt,.26+salt,.24+salt),phase)
 if len(details)>1:
  bpy.ops.object.select_all(action='DESELECT')
  for d in details:d.select_set(True)
  bpy.context.view_layer.objects.active=details[0]
  bpy.ops.object.join()
  details=[bpy.context.view_layer.objects.active]
 bpy.ops.object.select_all(action='DESELECT')
 for actor in [rig,ob,obj,*details]:actor.select_set(True)
 bpy.context.view_layer.objects.active=rig
 bpy.ops.export_scene.gltf(filepath=str((out/f.name).resolve()),export_format='GLB',use_selection=True,export_yup=True,export_animations=True)
 print('riscolpito',f.name,'zmin',zmin,'vert',len(verts),flush=True)
