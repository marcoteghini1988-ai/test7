import bpy, math, sys, os
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.45,metal=.4,grain=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if grain:
  coord=n.new('ShaderNodeTexCoord');mapping=n.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(.85,3.8,8.5) if ('wood' in name or 'lacquer' in name) else (1.3,1.3,1.3)
  m.node_tree.links.new(coord.outputs['Object'],mapping.inputs[0]); pat=n.new('ShaderNodeTexNoise');pat.inputs['Scale'].default_value=12;pat.inputs['Detail'].default_value=5;m.node_tree.links.new(mapping.outputs[0],pat.inputs['Vector'])
  ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.16;ramp.color_ramp.elements[0].color=(*[x*.29 for x in c],1);ramp.color_ramp.elements[1].position=.83;ramp.color_ramp.elements[1].color=(*[x*1.08 for x in c],1);m.node_tree.links.new(pat.outputs['Fac'],ramp.inputs[0]);m.node_tree.links.new(ramp.outputs['Color'],p.inputs['Base Color'])
  rm=n.new('ShaderNodeMapRange');rm.inputs['To Min'].default_value=min(.8,rough+.07);rm.inputs['To Max'].default_value=min(.94,rough+.28);m.node_tree.links.new(pat.outputs['Fac'],rm.inputs['Value']);m.node_tree.links.new(rm.outputs['Result'],p.inputs['Roughness'])
 if grain:
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=55;tex.inputs['Detail'].default_value=4
  b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.12;b.inputs['Distance'].default_value=.040;m.node_tree.links.new(tex.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
 return m
bronze=mat('Antique bronze',(.24,.128,.057),.49,.72,1);edge=mat('Burnished brass',(.37,.22,.076),.47,.72,1);dark=mat('Obsidian wood',(.043,.027,.049),.66,.25,1);purple=mat('Ombra lacquered chest',(.063,.033,.077),.64,.21,1);inner=mat('Black velvet lining',(.025,.013,.028),.85,.02,1);rivet=mat('Dark brass',(.12,.059,.022),.42,.85)
gem=mat('Amber seal',(.85,.29,.035),.22,.55)
def cube(name,loc,dimensions,material,bevel=.025,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dimensions;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(material)
 if bevel:
  mod=o.modifiers.new('Rounded forged metal','BEVEL');mod.width=bevel;mod.segments=3;mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
 if parent:o.parent=parent
 return o
def bolt(loc,parent=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.035,location=loc);o=bpy.context.object;o.scale=(1,.45,1);o.data.materials.append(edge)
 if parent:o.parent=parent
def tube(name,pts,mat,r=.021,parent=None):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=12;cu.bevel_depth=r;cu.bevel_resolution=2;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
 if parent:o.parent=parent
 return o
# Chest body: actual hollow walls and bottom; foot corners grounded at Z=0.
W,D,H=2.40,1.30,1.05
cube('Floor',(0,0,.135),(W,D,.22),dark,.045)
for x in [-1,1]:
 cube('Side', (x*(W/2-.075),0,.57),(.15,D,.95),purple,.035)
for y in [-1,1]:cube('Wall',(0,y*(D/2-.075),.57),(W-.25,.15,.95),purple,.035)
cube('Velvet bottom',(0,0,.27),(W-.29,D-.29,.06),inner)
for x in [-1,1]:
 for y in [-1,1]:
  cube('Foot',(x*1.04,y*.50,.105),(.30,.30,.21),bronze,.035)
  cube('Corner vertical',(x*1.125,y*.59,.60),(.145,.145,.83),edge,.026)
for z in [.26,1.03]:
 for y in [-1,1]:cube('Front/back lip',(0,y*.65,z),(W,.10,.115),bronze,.024)
 for x in [-1,1]:cube('Side lip',(x*1.2,0,z),(.10,D,.115),bronze,.024)
for x in [-.61,.61]:
 cube('Inset front panel',(x,-.659,.64),(.94,.048,.55),dark,.025)
 # engraved paired scrollwork inside each rectangular panel
 for sign in [-1,1]:
  pts=[(x+sign*(.40-.044*t)*cos(t*.55),-.691,.64+(.22-.021*t)*sin(t*.55)) for t in [i*.25 for i in range(32)]]
  tube('Scroll',pts,bronze,.018)
 for z in [.4,.87]:
  for dx in [-.42,.42]:bolt((x+dx,-.701,z))
cube('Central strap',(0,-.674,.65),(.16,.074,.78),bronze,.025)
cube('Lock plate',(0,-.725,.91),(.31,.1,.31),edge,.055)
cube('Inset lock',(0,-.785,.91),(.16,.035,.16),gem,.026)
# Lid pivot at rear physical hinge: local y from 0 to -D, z from 0 upward.
pivot=bpy.data.objects.new('Actual rear hinge pivot',None);bpy.context.collection.objects.link(pivot);pivot.location=(0,.65,1.06)
# hollow domed canopy as extruded cross section; closed rear pivot to front edge.
verts=[];faces=[];N=20
for x in [-1.22,1.22]:
 for i in range(N+1):
  t=i/N;y=-D*t;z=.10+.34*sin(pi*t)
  verts.append((x,y,z))
for i in range(N):faces.append((i,i+1,N+2+i,N+1+i))
faces+=[tuple(range(N+1)),tuple(range(2*N+1,N,-1))]
mesh=bpy.data.meshes.new('Domed canopy');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Lid canopy',mesh);bpy.context.collection.objects.link(o);o.parent=pivot;o.data.materials.append(purple);o.data.materials.append(dark);sol=o.modifiers.new('Physical thickness','SOLIDIFY');sol.thickness=.055;sol.material_offset=1;sol.material_offset_rim=1;bev=o.modifiers.new('Soft cast edges','BEVEL');bev.width=.025;bev.segments=3
for y in [0,-D]:cube('Lid rim',(0,y,.045),(2.47,.10,.13),bronze,.026,pivot)
for x in [-1.16,-.72,0,.72,1.16]:
 pts=[(x,-D*i/N,.12+.34*sin(pi*i/N)) for i in range(N+1)]
 tube('Forged band',pts,edge,.035,pivot)
for x in [-.72,.72]:
 for i in [3,9,15]:bolt((x,-D*i/N,.14+.34*sin(pi*i/N)),pivot)
cube('Lid latch',(0,-D-.04,.087),(.21,.105,.18),edge,.03,pivot)
for x in [-.77,.77]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.09,depth=.34,location=(x,.66,1.055),rotation=(0,pi/2,0));o=bpy.context.object;o.data.materials.append(bronze)
# lighting replicates warm torch overhead, violet reflected rock.
def area(name,loc,power,color,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
area('Amber lantern',(-3,-4,6),520,(1,.70,.42),4)
area('Rock violet fill',(3,3,5),340,(.60,.55,1),3)
area('Front softbox',(1,-5,2.4),180,(1,.84,.68),4)
bpy.ops.object.camera_add(location=(1.15,-8.5,4.4));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.22))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.62
sc=bpy.context.scene;sc.camera=cam;sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=False;sc.render.resolution_x=360;sc.render.resolution_y=360;sc.render.resolution_percentage=100;sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.world.color=(.18,.18,.18)
sc.view_settings.view_transform='AgX';sc.render.threads_mode='FIXED';sc.render.threads=6
os.makedirs('renders-v2',exist_ok=True)
for f in ([0,17,35] if '--preview' in sys.argv else range(36)):
 pivot.rotation_euler.x=-math.radians(104*f/35)
 sc.render.filepath=f'//renders-v2/{f:02d}.png';bpy.ops.render.render(write_still=True)
