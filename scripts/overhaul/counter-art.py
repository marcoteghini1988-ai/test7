"""Original closed-geometry Counter concept scenes. No text, logos or card frame.
Default 640px draft for visual review; use COUNTER_ART_SIZE=1536 for larger render.
Blender headless cycles; image creation can be re-run independently.
"""
import bpy as b, math, random, os, sys
from pathlib import Path
from mathutils import Vector
P=Path(os.environ.get('COUNTER_ART_OUTPUT',str(Path(__file__).resolve().parents[2]/'src/overhaul/counterArt')));P.mkdir(exist_ok=True,parents=True)
size=int(os.environ.get('COUNTER_ART_SIZE','640'));samples=int(os.environ.get('COUNTER_ART_SAMPLES','12'))
families=['D01','D02','D16','D20','D21','D24','D25']+[f'T{i:02d}' for i in range(1,27)]
motifs=['absorb','aegis','energy','person','fusion','discard','combo','exchange','absorb','heavy','rebound','fusion','terrain','scan','hand','theft','salvage','discard','false','cut','lock','reflect','imprint','response','boost','time','revive','cancel','terrain-morph','mother-response','advantage','duplicate','clone-boost']
palette=[(.15,.90,.62),(.18,.65,1),(.10,.82,1),(.62,.24,1),(.82,.38,1),(.95,.29,.1),(.13,.73,.93)]
def mat(c,metal=.68,rough=.32,emit=0):
 m=b.data.materials.new('Counter material');m.use_nodes=True;q=m.node_tree.nodes.get('Principled BSDF');q.inputs['Base Color'].default_value=(*c,1);q.inputs['Metallic'].default_value=metal;q.inputs['Roughness'].default_value=rough
 if emit:
  if 'Emission Color' in q.inputs:q.inputs['Emission Color'].default_value=(*c,1)
  else:q.inputs['Emission'].default_value=(*c,1)
  q.inputs['Emission Strength'].default_value=emit
 return m
def put(o,m):o.data.materials.append(m);return o
def bevel(o,w=.055):
 a=o.modifiers.new('Machined bevel','BEVEL');a.width=w;a.segments=3;o.modifiers.new('Panel normals','WEIGHTED_NORMAL')
def box(loc,sc,m,rot=None,be=.06):
 b.ops.mesh.primitive_cube_add(size=1,location=loc);o=b.context.object;o.scale=sc
 if rot:o.rotation_euler=rot
 b.ops.object.transform_apply(location=False,rotation=False,scale=True);put(o,m)
 if be:bevel(o,be)
 return o
def sphere(loc,sc,m,n=24):
 b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(8,n//2),location=loc);o=b.context.object;o.scale=sc;put(o,m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def pipe(points,m,r=.05):
 c=b.data.curves.new('Continuum','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3
 s=c.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for p,v in zip(s.bezier_points,points):p.co=v;p.handle_left_type=p.handle_right_type='AUTO'
 o=b.data.objects.new('Field streamer',c);b.context.collection.objects.link(o);o.data.materials.append(m);return o
def cyl(loc,r,depth,m,verts=16,rotation=None):
 b.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc,rotation=rotation or (0,0,0));o=b.context.object;put(o,m);bevel(o,min(.05,depth*.16));return o
def ring(loc,r,t,m,rotation=(0,0,0),segments=48):
 b.ops.mesh.primitive_torus_add(major_segments=segments,minor_segments=10,location=loc,rotation=rotation,major_radius=r,minor_radius=t);o=b.context.object;return put(o,m)
def look(o,pos):o.rotation_euler=(Vector(pos)-o.location).to_track_quat('-Z','Y').to_euler()
def artifact(x,y,z,m,edge,light,scale=1,turn=0):
 # Solid faceted sci-fi data capsule, all sides modeled; no textual display.
 box((x,y,z),(1.10*scale,.28*scale,1.48*scale),m,(0,.20,turn),.10)
 box((x,y-.16*scale,z),(.79*scale,.05*scale,1.17*scale),edge,(0,.20,turn),.04)
 for j in range(4):
  zz=z-.4*scale+j*.27*scale;box((x+.05*scale,y-.20*scale,zz),(.49*scale,.034*scale,.075*scale),light,(0,.20,turn),.014)
def turret(x,y,z,metal,edge,light,scale=1):
 # Visual-only mechanical machine fragment/capsule; no functioning weapon.
 sphere((x,y,z),(.70*scale,.56*scale,.52*scale),metal)
 for s in [-1,1]:
  box((x+s*.55*scale,y,z-.18*scale),(.52*scale,.90*scale,.24*scale),edge,(0,s*.12,.13*s),.08)
  cyl((x+s*.43*scale,y-.44*scale,z),.20*scale,.15*scale,light,12,(math.pi/2,0,0))
 sphere((x,y-.49*scale,z+.10*scale),(.25*scale,.13*scale,.22*scale),light)
def shell(z,m,edge,cx=0,cy=0,R=1.25):
 for i in range(9):
  a=i*math.pi*2/9;box((cx+math.cos(a)*R,cy+math.sin(a)*R,z+.16*math.sin(a)),(.52,.21,.61),m,(.12,.37,a-math.pi/2),.095)
  box((cx+math.cos(a)*R*.96,cy+math.sin(a)*R*.96,z+.26+.16*math.sin(a)),(.38,.073,.43),edge,(.12,.37,a-math.pi/2),.05)
def chains(point,m,glow,count=6):
 for i in range(count):
  q=point(i/(count-1));ring(q,.19,.048,m,(math.pi/2,(i%2)*math.pi/2,.30));sphere((q[0],q[1],q[2]),(.055,.06,.055),glow,12)
def sparks(m,rng,c=38,z=1.1):
 for j in range(c):
  r=rng.uniform(.3,2.1);a=rng.random()*math.pi*2;q=(math.cos(a)*r,math.sin(a)*r,z+rng.uniform(-.7,.8));s=rng.uniform(.015,.045)
  sphere(q,(s,s,s*rng.uniform(1,3)),m,10)
def floor(m):
 box((0,0,-.13),(7,7,.20),m,be=.01)
 for i in range(-3,4):
  for k in range(-3,4):box((i*.94,k*.94,-.005),(.86,.86,.09),m,be=.025)
def scene(fid,motif,index,element=None):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
 for old in list(b.data.materials):
  if old.users==0:b.data.materials.remove(old)
 rnd=random.Random(index*77+193);ec={'plasma':(.95,.12,.045),'refrigerant':(.04,.38,.97),'cryogenic':(.25,.84,1),'ionic':(.10,.69,1),'mineral':(.8,.45,.08),'aerial':(.40,.95,.78),'radiant':(1,.80,.17),'void':(.47,.10,.83),'metallic':(.75,.87,.95),'gravity':(.54,.17,1)};co=ec.get(element,palette[index%len(palette)]);metal=mat((.11,.17,.24),.82,.31);silver=mat((.39,.49,.58),.89,.27);black=mat((.025,.035,.046),.65,.38);edge=mat((.56,.34,.13),.86,.25);glow=mat(co,.24,.22,2.4);white=mat(tuple(min(1,v*.57+.42) for v in co),.25,.20,3.6);alt=mat((.9,.22,.06),.25,.30,2.0)
 floor(black);cyl((0,0,.07),1.63,.20,metal,12);ring((0,0,.20),1.33,.055,glow);ring((0,0,.21),1.53,.04,edge)
 if motif in ('absorb','aegis','heavy','rebound','false','revive','mother-response','response'):
  turret(0,.13,.64,silver,metal,glow,1.12)
  if motif in ('absorb','aegis','heavy','false'):
   shell(1.03,silver,glow,R=1.30);ring((0,.03,1.12),1.46,.055,glow,(math.pi*.16,0,.4))
   for k in range(3):
    pipe([(-2.5,-1+.6*k,1.5+k*.16),(-1.64,-.60+.45*k,1.24),(-.98,-.32+.27*k,1.20)],alt if motif=='heavy' else white,.055+(k*.018))
  elif motif=='revive':
   for i in range(5):ring((0,0,.43+i*.30),1.03-i*.1,.030,glow)
   sphere((0,0,1.51),(.30,.30,.40),white);shell(.38,metal,glow,R=1.18)
  else:
   turret(-1.40,.73,1.04,metal,edge,alt,.56)
   pipe([(-1.40,.15,1.25),(-.90,-.73,1.60),(.35,-.62,1.42),(1.25,.32,1.49)],glow,.095)
   if motif!='rebound':pipe([(1.25,.35,1.60),(.65,1.4,1.94),(-1.40,.73,1.35)],white,.045)
   if motif=='false':turret(.85,.27,.65,black,silver,glow,.75)
 elif motif in ('energy','person','fusion','lock','cancel','cut'):
  if motif=='person':
   sphere((0,0,.96),(.55,.42,.70),black);sphere((0,-.2,1.79),(.37,.32,.43),silver);box((0,-.46,1.79),(.58,.14,.16),glow,be=.035)
  elif motif=='energy':
   for i in range(3):
    xx=(i-1)*.62;cyl((xx,0,.97),.27,1.35,glow,24);cyl((xx,0,1.70),.34,.18,silver,12);cyl((xx,0,.33),.34,.18,silver,12)
    for k in range(4):ring((xx,0,.53+k*.31),.29,.032,edge)
  elif motif=='fusion':
   turret(-.70,.12,.65,silver,metal,glow,.8);turret(.71,.30,.74,silver,metal,alt,.8)
   ring((0,0,1.18),.71,.12,edge,(math.pi/2,0,0));sphere((0,0,1.18),(.14,.20,.18),white)
  elif motif=='cut':
   artifact(0,0,1.17,black,silver,glow);pipe([(-1.25,-.4,2.20),(0,-.75,1.23),(1.25,-.4,.62)],alt,.073)
  elif motif=='cancel':
   artifact(0,0,1.13,black,silver,alt)
   for s in [-1,1]:pipe([(-.78,-.4,1.25+s*.8),(0,-.56,1.25),(.78,-.4,1.25-s*.8)],glow,.105)
  else:artifact(0,0,1.11,black,silver,glow)
  chains(lambda u:(-1.1+2.2*u,-.43,.70+math.sin(u*math.pi)*.52),silver,glow,8)
  shell(.43,metal,silver,R=1.38)
 elif motif in ('discard','salvage','hand','scan','imprint','advantage','duplicate','exchange','clone-boost','combo','theft','reflect','boost','time'):
  if motif in ('discard','hand','scan','salvage','advantage'):
   for i in range(4):
    artifact((i-1.5)*.52,.13,.70+i*.24,silver,black,glow,.83,(i-1.5)*.16)
   if motif=='scan':
    pipe([(-1.57,-.55,.62),(0,-.85,1.26),(1.57,-.55,1.86)],white,.047)
   elif motif=='discard':chains(lambda u:(-1.13+2.26*u,-.64,1.17+.11*math.sin(u*math.pi)),edge,alt,8)
   elif motif=='hand':shell(.89,silver,glow,R=1.55)
   else:pipe([(-1.36,.3,.6),(-.55,-.18,1.4),(.25,-.48,2.1),(1.3,.0,2.0)],glow,.065)
  elif motif in ('time','imprint','duplicate','clone-boost','exchange','reflect','boost','theft','combo'):
   artifact(-.79,.18,1.17,metal,silver,glow,.95,-.27);artifact(.84,.20,1.04,black,edge,alt if motif=='exchange' else glow,.99,.27)
   if motif in ('time','imprint','duplicate','clone-boost'):
    ring((.73,.20,1.23),.83,.055,glow,(math.pi/2,0,0));ring((-.73,.10,1.35),.87,.045,silver,(math.pi/2,0,0))
   if motif in ('boost','clone-boost'):
    for k in range(3):pipe([(-1.15,-.3,1.15),(-.28,-.60,1.2+.36*k),(1.19,-.3,1.34+.15*k)],white,.048)
   elif motif=='time':
    for k in range(12):
     a=k*math.pi/6;sphere((.72+.82*math.cos(a),-.32,1.25+.82*math.sin(a)),(.055,.055,.055),white,12)
   elif motif=='combo':pipe([(-1.11,-.25,1.2),(-.60,-.70,1.8),(.05,-.30,1.16),(.60,-.70,.5),(1.16,-.3,1.2)],glow,.07);box((0,-.61,1.20),(.40,.22,.40),silver,be=.08)
   else:
    pipe([(-1.05,-.40,1.65),(-.25,-.85,2.0),(.64,-.65,1.86),(1.10,-.39,1.1)],glow,.065)
    if motif in ('exchange','reflect'):pipe([(1.05,-.41,.77),(.24,-.88,.44),(-.64,-.61,.67),(-1.10,-.43,1.15)],alt,.055)
 elif motif in ('terrain','terrain-morph'):
  for j in range(16):
   a=j*math.pi/8;r=.38+(j%4)*.32;loc=(r*math.cos(a),r*math.sin(a),.60+.12*(j%5));sc=(.42,.47,.5+.11*(j%4));box(loc,sc,silver if j%2 else edge,(rnd.uniform(-.42,.42),rnd.uniform(-.42,.42),a),.055)
  for i in range(4):ring((0,0,.32+i*.37),1.16-i*.13,.035,glow,(.09*i,.18*i,0))
  if motif=='terrain-morph':sphere((0,0,1.88),(.47,.47,.47),alt)
 if element:
  for i in range(10):
   a=i*math.tau/10;r=1.42;x=r*math.cos(a);y=r*math.sin(a);z=.79+.14*math.sin(a)
   if element in ('cryogenic','mineral','metallic'):
    cyl((x,y,z),.18,.44,edge if element=='mineral' else silver,5,(.18*math.cos(a),.17*math.sin(a),a))
    cyl((x,y,z+.28),.14,.24,glow,5,(.18*math.cos(a),.17*math.sin(a),a))
   elif element in ('gravity','void'):
    ring((x,y,z+.22),.23,.025,glow,(math.pi*.48,.30,a))
    sphere((x,y,z+.22),(.12,.12,.12),black)
   elif element in ('ionic','plasma','aerial','refrigerant','radiant'):
    pts=[(x*.77,y*.77,z),(x*.92,y*.92,z+.21),(x*1.12,y*1.12,z+.39)]
    pipe(pts,glow,.045 if element in ('ionic','aerial') else .082)
    sphere((x,y,z+.16),(.10,.07,.20),white)
 sparks(glow,rnd,35,z=1.15)
 s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=False;s.render.resolution_x=size;s.render.resolution_y=int(size*1.12);s.render.resolution_percentage=100
 s.world.color=(.10,.13,.19);s.render.image_settings.file_format='PNG';s.render.film_transparent=False
 b.ops.object.camera_add(location=(4.25,-6.2,4.1));cam=b.context.object;look(cam,(0,0,1.14));cam.data.type='ORTHO';cam.data.ortho_scale=5.3;s.camera=cam
 for pos,col,power,radius in [((-3.5,-4,6),(0.94,.97,1),950,3.4),((3,2,4),co,1300,3.8),((3.7,-3,2.7),(1,.58,.30),520,2.1)]:
  b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;look(o,(0,0,1));o.data.color=col;o.data.energy=power;o.data.shape='DISK';o.data.size=radius
 b.ops.object.light_add(type='POINT',location=(0,-1.1,2.2));o=b.context.object;o.data.energy=65;o.data.color=co;o.data.shadow_soft_size=.65
 s.render.filepath=str(P/(fid+('-'+element if element else '')+'.png'));b.ops.render.render(write_still=True)
 print('COUNTER_ART_DONE',fid,flush=True)
if os.environ.get('COUNTER_ART_D02_ELEMENTS'):
 for i,el in enumerate(['plasma','refrigerant','cryogenic','ionic','mineral','aerial','radiant','void','metallic','gravity']):scene('D02','aegis',40+i,el)
else:
 for i,(family,motif) in enumerate(zip(families,motifs)):
  if os.environ.get('COUNTER_ART_ONE') and os.environ['COUNTER_ART_ONE']!=family:continue
  if os.environ.get('COUNTER_ART_SELECTION') and family not in os.environ['COUNTER_ART_SELECTION'].split(','):continue
  scene(family,motif,i)
