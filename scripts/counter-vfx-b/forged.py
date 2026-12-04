"""Offline hero asset: machined exoshell with 4 articulated independent mounts.
blender -b -t 3 -P scripts/counter-vfx-b/forged.py
Frames have the same camera and center for pixel-perfect reassembly.
"""
import bpy, math, sys
from mathutils import Vector
from pathlib import Path
import tempfile
b=bpy; s=b.context.scene
b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
s.render.engine='CYCLES';s.cycles.samples=36;s.cycles.use_denoising=False
s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=320;s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=3
s.view_settings.view_transform='Filmic'
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.world.color=(.32,.37,.45)
def mat(name,c,m,rough,bump=False):
    a=b.data.materials.new(name); a.use_nodes=True;nt=a.node_tree; p=nt.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=rough
    if bump:
        coord=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeVectorMath');sep.operation='MULTIPLY';sep.inputs[1].default_value=(250,7,100);nt.links.new(coord.outputs['Generated'],sep.inputs[0])
        noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.5;noise.inputs['Detail'].default_value=3;nt.links.new(sep.outputs[0],noise.inputs[0]); ramp=nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color=(.58*c[0],.58*c[1],.58*c[2],1);ramp.color_ramp.elements[1].color=(min(1,c[0]*1.35),min(1,c[1]*1.35),min(1,c[2]*1.35),1);nt.links.new(noise.outputs['Fac'],ramp.inputs['Fac']);nt.links.new(ramp.outputs[0],p.inputs['Base Color']); bumpN=nt.nodes.new('ShaderNodeBump');bumpN.inputs['Strength'].default_value=.10;bumpN.inputs['Distance'].default_value=.015;nt.links.new(noise.outputs['Fac'],bumpN.inputs['Height']);nt.links.new(bumpN.outputs[0],p.inputs['Normal'])
    return a
steel=mat('Shot-peened titanium',(.36,.43,.48),.82,.29,True);rib=mat('Burnished edge',(.49,.53,.55),.91,.24,True)
dark=mat('Black tool steel',(.043,.06,.073),.79,.31);brass=mat('Phosphor bronze',(.39,.21,.08),.81,.27,True);cer=mat('Rubber gasket',(.012,.017,.021),.13,.53)
def bevel(o,amt=.024):
    mo=o.modifiers.new('Machined chamfer','BEVEL');mo.width=amt;mo.segments=3
    no=o.modifiers.new('Production face normals','WEIGHTED_NORMAL');no.keep_sharp=True
def ringgeom(a1,a2,ri,ro,z,th,material,bevelWidth=.02):
    # Sloped faceted shoulder: inner rim rides high toward dome; outer lip is lower.
    seg=4
    verts=[]
    for i in range(seg+1):
        a=a1+(a2-a1)*i/seg;rrin=ri+(.025 if i in (0,seg) else 0);rrout=ro-(.06 if i in (0,seg) else 0)
        for radius,zz in ((rrin,z+th),(rrout,z+th-.18),(rrout,z-.18),(rrin,z)):
            verts.append((radius*math.cos(a),radius*.80*math.sin(a),zz))
    faces=[(3,2,1,0),tuple(range(seg*4,seg*4+4))]
    for i in range(seg):
        for j in range(4):faces.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    mesh=b.data.meshes.new('Compound-formed panel');mesh.from_pydata(verts,[],faces);mesh.update()
    o=b.data.objects.new('Forged armor assembly',mesh);s.collection.objects.link(o);o.data.materials.append(material);bevel(o,bevelWidth);return o
def bolt(a,r,z,material):
    x=r*math.cos(a);y=.8*r*math.sin(a)
    for rad,h,zz,matl,num in ((.086,.034,z,cer,18),(.067,.041,z+.024,material,6),(.026,.013,z+.050,dark,6)):
        b.ops.mesh.primitive_cylinder_add(vertices=num,radius=rad,depth=h,location=(x,y,zz));o=b.context.object;o.data.materials.append(matl);bevel(o,.005)
def orient(obj,point):obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-6,9));cam=b.context.object;orient(cam,(0,0,.10));cam.data.type='ORTHO';cam.data.ortho_scale=3.35;s.camera=cam
for pos,c,wat,size,ysize in [((-3,-3,6),(.85,.94,1),950,4,1.3),((2.7,.5,4),(1,.84,.62),670,2.4,.85),((-.4,4,2),(.56,.79,1),1000,3.8,1),((0,-4,2),(.75,.80,1),200,1.6,.7)]:
    b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;orient(o,(0,0,0));o.data.energy=wat;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=ysize;o.data.color=c
dst=Path(tempfile.mkdtemp(prefix='vfx-b-forge-')); groups=[]
for idx,(st,en) in enumerate([(7,85),(95,173),(187,265),(275,353)]):
    objs=set(b.data.objects)
    rad=math.radians;a1=rad(st);a2=rad(en);mid=(a1+a2)/2
    ringgeom(a1,a2,.78,1.52,-.12,.17,dark,.035)
    ringgeom(a1+.012,a2-.012,.81,1.46,.035,.15,steel,.033)
    for q in range(3):
        stq=a1+(a2-a1)*q/3+.017;enq=a1+(a2-a1)*(q+1)/3-.017
        ringgeom(stq,enq,.78,1.19,.18,.07,steel if q==1 else rib,.018)
        ringgeom(stq+.018,enq-.015,1.26,1.42,.045,.085,steel,.018)
    # Bronze latch and protected slits crossing panel break; actual inset materials.
    ringgeom(mid-.074,mid+.074,.81,1.39,.245,.052,brass,.019)
    for delta in [-.09,.09]:ringgeom(mid+delta-.017,mid+delta+.017,.86,1.24,.249,.036,dark,.006)
    for a in (a1+.15,a2-.15):bolt(a,.995,.18,steel);bolt(a,1.3,.085,brass)
    groups.append(set(b.data.objects)-objs)
for i,g in enumerate(groups):
    for j in range(len(groups)):
        for o in groups[j]:o.hide_render=j!=i
    s.render.filepath=str(dst/('%d.png'%i));b.ops.render.render(write_still=True)
print('COUNTER_B_PLATE_DIR='+str(dst),flush=True)
