"""Blender validation of the actual exported procedural model; outputs only QA previews."""
import bpy,math,os,sys
from mathutils import Vector
root=os.path.abspath(sys.argv[sys.argv.index('--')+1]);out=sys.argv[sys.argv.index('--')+2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=root+'/public/assets/support-3d/risanestro-common.glb')
sc=bpy.context.scene
world=bpy.data.worlds.new('Studio charcoal');sc.world=world;world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.20,.28,.4,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.48
def point(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,energy,color,size):
 dat=bpy.data.lights.new(name,'AREA');dat.energy=energy;dat.shape='DISK';dat.size=size;dat.color=color;o=bpy.data.objects.new(name,dat);sc.collection.objects.link(o);o.location=loc;point(o,(0,0,-.1))
light('Pearl softbox',(-3,-4,5),500,(.78,.87,1),4)
light('Rim strip',(3,3,2),660,(.30,.69,1),3)
light('Front fill',(3,-3,1),380,(.83,1,1),4)
light('Underside equipment',(-2,-2,-2),100,(.18,.66,.73),3)
light('Rear neutral',(0,4,2),525,(.86,.92,1),3.2)
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.render.film_transparent=True
sc.render.resolution_x=560;sc.render.resolution_y=560;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
d=bpy.data.cameras.new('Orthographic verification');cam=bpy.data.objects.new('Camera',d);sc.collection.objects.link(cam);sc.camera=cam;d.type='ORTHO';d.ortho_scale=3.25
for name,loc in [('front',(0,-5.8,.30)),('rear',(0,5.8,.30)),('oblique',(3.6,-4.8,1.7))]:
 cam.location=loc;point(cam,(0,0,-.22));sc.render.filepath=out+'/'+name+'.png';bpy.ops.render.render(write_still=True)
