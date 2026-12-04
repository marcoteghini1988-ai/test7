"""Original textless cinematic sci-fi component art. All fantasy parts are
nonfunctional environment props. Run Blender headless; never modifies originals."""
import bpy,sys,math,random,os
from mathutils import Vector
OUT=sys.argv[sys.argv.index('--')+1];os.makedirs(OUT,exist_ok=True)
PI=math.pi
def mat(name,col,metal=.78,rough=.32,emit=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:
  key='Emission Color' if 'Emission Color' in p.inputs else 'Emission';p.inputs[key].default_value=(*col,1);p.inputs['Emission Strength'].default_value=emit
 return m
def use(o,m):
 o.data.materials.append(m);return o
def bevel(o,w=.05,s=3):
 b=o.modifiers.new('Machined rolled edges','BEVEL');b.width=w;b.segments=s
 n=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');return o
def cube(loc,scale,m,rot=(0,0,0),round=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);use(o,m);return bevel(o,round)
def cyl(loc,r,d,m,rot=(0,0,0),verts=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=d,location=loc,rotation=rot);o=bpy.context.object;use(o,m);bevel(o,.045);return o
def tor(loc,r,t,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=12,location=loc,rotation=rot,major_radius=r,minor_radius=t);return use(bpy.context.object,m)
def ball(loc,scale,m,sub=2):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=loc);o=bpy.context.object;o.scale=scale;return use(o,m)
def tube(pts,r,m):
 c=bpy.data.curves.new('Flexible conduit','CURVE');c.dimensions='3D';c.resolution_u=10;c.bevel_depth=r;c.bevel_resolution=3
 s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
 for p,co in zip(s.bezier_points,pts):p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new('Conduit',c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,p,color,power,size):
 d=bpy.data.lights.new(name,'AREA');d.color=color;d.energy=power;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=p;aim(o,(0,0,.8))
def setup(family,tier):
 bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
 w=bpy.data.worlds.new('Indigo studio');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.023,.038,.070,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7;sc.world=w
 palette={'weapons-plus':(.96,.38,.08),'weapons-minus':(.85,.09,.035),'generator-plus':(.035,.66,1),'generator-minus':(.86,.10,.04),'bridge-plus':(.13,.68,.78),'bridge-minus':(.63,.16,.68),'black-hole':(.42,.07,.88),'fusion-bay':(.20,.63,.91),'inheritance':(.10,.70,.84)}
 col=palette[family];dark=mat('Brushed graphite',(.055,.079,.104),.86,.30);steel=mat('Titanium',(.38,.45,.51),.82,.24);trim=mat('Copper accent',(.49,.245,.071),.86,.26);glow=mat('Ion light',col,.18,.28,3.5+tier*.45);ember=mat('Residual heat',(.91,.24,.035),.19,.27,2.2);black=mat('Dark aperture',(.004,.004,.009),.15,.35)
 cube((0,0,-.15),(200,200,.24),dark,round=.01)
 cyl((0,0,.02),2.15,.21,dark);cyl((0,0,.19),1.82,.17,steel);tor((0,0,.28),1.72,.045,glow)
 for j in range(16):
  a=j*PI/8;cube((1.96*math.cos(a),1.96*math.sin(a),.17),(.37,.10,.09),trim,(0,0,a+PI/2),.012)
  cyl((1.55*math.cos(a),1.55*math.sin(a),.31),.066,.10,steel,verts=12)
 for j in range(4):
  a=j*PI/2+.4
  tube([(2.04*math.cos(a),2.04*math.sin(a),.22),(2.48*math.cos(a),2.48*math.sin(a),.08),(4.2*math.cos(a),4.2*math.sin(a),.05)],.08,steel)
 # Mechanical chamber walls and practical lighting establish a real studio dimension.
 for j in range(8):
  a=j*PI/4; x=4.1*math.cos(a);y=4.1*math.sin(a)
  cube((x,y,1.0),(.35,.55,2.3),dark,(0,0,a),.04);cube((x,y,1.7),(.42,.61,.10),trim,(0,0,a),.02)
  cube((x*.96,y*.96,1.48),(.14,.29,.54),glow,(0,0,a),.02)
 light('Neutral warm key',(-3.0,-4.5,6.0),(1,.80,.65),950,4.6);light('Cool edge',(3,2.2,5.0),(.22,.61,1),900,3.4);light('Family practical',(0,-3,2.3),col,300+tier*65,2.0);light('Gold rim',(-3,3,3),(.95,.47,.14),350,3)
 sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=False;sc.render.resolution_x=640;sc.render.resolution_y=540;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
 d=bpy.data.cameras.new('Hero Camera');cam=bpy.data.objects.new('Hero Camera',d);sc.collection.objects.link(cam);sc.camera=cam;cam.location=(3.5,-6.1,4.1);aim(cam,(0,0,1.10));d.type='ORTHO';d.ortho_scale=5.3
 return sc,dark,steel,trim,glow,ember,black
def create(family,tier):
 sc,dark,steel,trim,glow,ember,black=setup(family,tier)
 plus=family.endswith('plus');z=.37
 if family.startswith('weapons'):
  # Stylized inert arsenal mechanisms, identifiable mechanical housing with
  # interlocking cartridges, ribs and light-conduits; not a real weapon.
  for k in range(2+(tier>=3)):
   x=(k-(1 if tier>=3 else .5))*.74;y=.10+.12*(k%2);z=1.0+.24*k
   cube((x,y,z),(.62,.88,1.17),dark,(0,.08*(-1)**k,0),.10)
   cube((x,y-.46,z),(.49,.10,.92),steel,(0,.08*(-1)**k,0),.04)
   for j in range(4+tier):cube((x,y-.53,z-.36+j*.14),(.36,.06,.06),glow if plus or j<2 else black,round=.012)
   cyl((x,y,z+.66),.24,.28,trim);tor((x,y,z+.82),.19,.04,glow if plus else ember)
   if not plus:
    for j in range(3):
     dx=(j-1)*.13;cube((x+dx,y-.6,z+.25-j*.17),(.14,.08,.19),ember,(0,.45*(j-1),0),.012)
  for s in [-1,1]:tube([(0,s*1.0,.35),(s*.73,s*.62,.48),(s*.88,s*.29,1.32)],.06,trim)
 elif family.startswith('generator'):
  ball((0,0,1.38),(.70,.70,.70),glow if plus else dark,3)
  cyl((0,0,.53),.86,.48,steel);tor((0,0,.81),.78,.09,glow if plus else ember)
  for i in range(8+tier*2):
   a=i*PI*2/(8+tier*2);r=.87
   cube((r*math.cos(a),r*math.sin(a),1.39),(.32,.29,1.25 if plus else .90),trim,(0,.15,a),.07)
   if plus:tor((0,0,1.07+i*.055),.79,.017,glow,(.3*math.cos(a),.3*math.sin(a),0))
   elif i%3==0:cube((r*math.cos(a),r*math.sin(a),1.83+i*.036),(.18,.2,.28),ember,(0,.43,a),.025)
  tor((0,0,1.56),.99,.06,steel,(PI/2,.08,0));tor((0,0,1.56),.87,.032,glow if plus else ember,(PI/2,.08,0))
 elif family.startswith('bridge'):
  # A dimensional navigation orrery: rotating gimbals, suspended crystalline
  # coordinate module, grounded console ribs. Sabotage is the fractured variant.
  cyl((0,0,.54),.84,.45,dark);cyl((0,0,.78),.68,.12,trim)
  ball((0,0,1.38),(.36,.36,.53),glow if plus else ember,1)
  for j in range(3+tier):
   a=j*PI/(3+tier)
   tor((0,0,1.43),.76+j*.082,.055,steel if j%2 else trim,(PI/2,a,.28*math.sin(j)))
   tor((0,0,1.43),.70+j*.082,.015,glow if plus else ember,(PI/2,a,.28*math.sin(j)))
  for side in [-1,1]:
   cube((side*1.03,-.32,.71),(.61,.65,.40),dark,(.25,0,side*.22),.08)
   for j in range(4):cube((side*1.03,-.58+j*.12,.94),(.40,.045,.024),glow if plus or j%2 else black,round=.01)
  if not plus:
   for j in range(7):
    a=j*2.4;ball((.85*math.cos(a),.85*math.sin(a),1.15+.20*j),(.10,.14,.05),trim,1)
 elif family=='black-hole':
  ball((0,0,1.55),(.78,.78,.78),black,3)
  for j in range(8):tor((0,0,1.55),.90+j*.07,.034 if j%2 else .047,glow if j%3 else ember,(PI/2,.13*j,.20*j))
  for j in range(12):
   a=j*2.399;rr=1.2+j*.035;cube((rr*math.cos(a),rr*math.sin(a),1.25+.38*math.sin(j)),(.45,.07,.65),steel,(.8,a,.5*j),.025)
 elif family=='inheritance':
  # Three archived inert cards feed their time into one recipient, expressed
  # by a physical hourglass and real metal cards. All illustration is textless.
  cyl((-.74,-.25,.51),.65,.34,dark);tor((-.74,-.25,.73),.60,.042,trim)
  for j in range(3):
   xx=-.91+j*.17;yy=-.29+j*.16;zz=.88+j*.18
   cube((xx,yy,zz),(.47,.057,.70),steel,(.39,0,-.24+j*.17),.025)
   cube((xx,yy-.042,zz),(.30,.018,.46),dark,(.39,0,-.24+j*.17),.008)
   # Engraved physical facets and edge light, not fake lettering.
   ball((xx,yy-.074,zz+.02),(.09,.025,.15),ember,1)
  cyl((.70,.11,.55),.63,.40,steel);tor((.70,.11,.78),.56,.06,glow)
  cube((.70,.04,1.25),(.68,.115,1.0),dark,(.13,-.08,-.10),.065)
  cube((.70,-.025,1.25),(.56,.035,.86),trim,(.13,-.08,-.10),.034)
  cube((.70,-.055,1.25),(.46,.025,.77),glow,(.13,-.08,-.10),.026)
  # Machined chronometric gimbal bridges both cradles.
  cyl((0,.60,1.67),.28,.085,trim)
  for i in range(2):
   o=ball((0,.60,1.55+i*.24),(.23,.23,.23),glow,1);o.rotation_euler=(0,0,i*.56)
  tor((0,.60,1.71),.43,.06,steel,(PI/2,.19,0));tor((0,.60,1.71),.35,.028,glow,(PI/2,.19,0))
  for j in range(3):
   tube([(-.7,-.05,.83+j*.09),(-.61,.31,1.30+j*.04),(0,.53,1.72),(.70,.31,1.50+j*.06)],.024,glow)
  for a in [0,PI/2,PI,PI*1.5]:
   cube((.40*math.cos(a),.60+.40*math.sin(a),1.71),(.11,.11,.11),trim,round=.025)
 elif family=='fusion-bay':
  # Preserve clear hero staging for compositing the already-approved machine.
  for s in [-1,1]:
   cyl((s*1.43,0,.62),.28,.73,steel);tor((s*1.43,0,1.02),.29,.045,glow)
   tube([(s*1.43,0,1.02),(s*1.35,.3,1.53),(s*1.15,.65,1.98)],.085,trim)
  tor((0,0,.44),1.21,.06,glow)
 sc.render.filepath=OUT+'/'+family+'-'+str(tier)+'.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
 selected=sys.argv[sys.argv.index('--')+2:]
 for family in selected or ['weapons-minus','weapons-plus','generator-minus','generator-plus','bridge-minus','bridge-plus','black-hole','fusion-bay','inheritance']:
  # Same original physical family art across grades; visible rarity variations
  # are generated by distinct hardware details and the official frame.
  grades=[3] if family in ('black-hole','fusion-bay','inheritance') else range(4)
  for tier in grades:
   path=OUT+'/'+family+'-'+str(tier)+'.png'
   if not os.path.exists(path):create(family,tier)
