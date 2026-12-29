import bpy,sys,json
from pathlib import Path
D=Path(__file__).parent;A=D/'rocket'
for model in ['Construction_Female_01','Male_Adult_05']:
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.fbx(filepath=str(A/(model+'.fbx')))
 mesh=next(o for o in bpy.data.objects if o.type=='MESH');arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
 bpy.context.view_layer.update();mesh.data.calc_loop_triangles()
 print(model,[(m.name)for m in mesh.data.materials],flush=True)
 uv=mesh.data.uv_layers.active.data;tris=[]
 for tri in mesh.data.loop_triangles:
  mat=mesh.data.materials[tri.material_index].name.split('.')[0]
  if not (mat.endswith('_body')or mat.endswith('_head')):continue
  rows=[]
  for li,vi in zip(tri.loops,tri.vertices):
   v=mesh.data.vertices[vi];pos=mesh.matrix_world@v.co;uvp=uv[li].uv
   groups={mesh.vertex_groups[g.group].name:round(g.weight,4)for g in v.groups if g.weight>.05 and g.group<len(mesh.vertex_groups)}
   rows.append([list(uvp),list(pos),groups])
  tris.append([mat,rows])
 bones={b.name:[list(arm.matrix_world@b.head_local),list(arm.matrix_world@b.tail_local)]for b in arm.data.bones}
 (D/f'uv-wire-{model}.json').write_text(json.dumps({'triangles':tris,'bones':bones},separators=(',',':')))
