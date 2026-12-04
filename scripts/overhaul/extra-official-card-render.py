"""Three original closed-mesh fictional card illustrations; Blender Cycles."""
import bpy as b,math,random,os
from pathlib import Path
from mathutils import Vector
R=Path(__file__).resolve().parents[2]
exec((R/'scripts/overhaul/counter-art.py').read_text().split('def mat(',1)[1].split('def scene(',1)[0].join(['def mat(', '']))
OUT=Path(os.environ.get('EXTRA_CARD_RENDER_DIR','/tmp/extra-official-art'));OUT.mkdir(exist_ok=True,parents=True)
def machine(loc,body,edge,glow,scale=1):
 x,y,z=loc
 # Volumetric original support/command machine in sci-fi game.
 box((x,y,z),(.94*scale,1.06*scale,.37*scale),body,be=.075*scale)
 sphere((x,y,z+.25*scale),(.42*scale,.49*scale,.33*scale),edge,20)
 for s in [-1,1]:
  box((x+s*.52*scale,y+.04*scale,z-.04*scale),(.31*scale,.83*scale,.30*scale),edge,(0,.10*s,.10*s),.055*scale)
  cyl((x+s*.55*scale,y-.22*scale,z+.14*scale),.13*scale,.14*scale,glow,10,(math.pi/2,0,0))
 for yy in [-.31,.25]:box((x,y+yy*scale,z+.40*scale),(.42*scale,.14*scale,.08*scale),glow,be=.025*scale)
 cyl((x,y,z+.51*scale),.19*scale,.10*scale,glow,12)
 ring((x,y,z+.56*scale),.22*scale,.025*scale,edge)
def platform(m,edge,glow):
 floor(m)
 for y in [-2.45,2.45]:
  for x in [-2.55,2.55]:
   box((x,y,.30),(.28,.28,.61),edge,be=.035)
   box((x,y,.65),(.21,.21,.10),glow,be=.02)
def stream(points,col,core,thickness=.06):
 pipe(points,col,thickness);pipe(points,core,thickness*.33)
 # A short chain of visible energy packets follows each path.
 for i in range(1,len(points)-1):
  v=points[i];sphere(v,(thickness*1.2,thickness*1.2,thickness*1.2),core,12)
def render(id,omega=False,trap=False):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete(use_global=False)
 for old in list(b.data.materials):
  if old.users==0:b.data.materials.remove(old)
 metal=mat((.12,.17,.24),.85,.30);silver=mat((.48,.60,.66),.83,.25);black=mat((.025,.040,.068),.68,.34);gold=mat((.5,.23,.09),.85,.26)
 cyan=mat((.08,.69,1),.18,.23,2.8);cyanWhite=mat((.52,.91,1),.10,.21,4.8)
 hy=mat((.98,.27,.055),.25,.22,3.8);hyWhite=mat((1,.76,.38),.12,.20,5.0)
 violet=mat((.52,.16,.96),.28,.22,3.2);vwhite=mat((.78,.55,1),.15,.23,4.0)
 platform(black,metal,hy if omega or trap else violet)
 if trap:
  machine((-1.52,0,.38),metal,silver,cyan,1.15);machine((1.52,0,.38),metal,gold,cyan,1.15)
  # Physical interlock partitions the two machines: amber hexagonal gate,
  # industrial clamps, two short broken light conduits. No merger occurs.
  box((0,0,.12),(0.62,2.60,.20),metal,be=.06)
  for y in [-1.0,1.0]:
   box((0,y,1.06),(.30,.34,1.92),gold,be=.065)
   box((0,y,1.06),(.40,.22,1.20),hy,be=.025)
  for zz in [.65,1.48]:box((0,0,zz),(.28,2.12,.16),gold,be=.04)
  # Luminous segmented shield with two angular diagonals around closed center.
  ring((0,-.04,1.13),.78,.062,hy,(math.pi/2,0,math.pi/6),segments=6)
  box((0,-.12,1.13),(.68,.12,.22),hyWhite,(0,.70,0),.045)
  box((0,-.15,1.13),(.68,.12,.22),hyWhite,(0,-.70,0),.045)
  for s in [-1,1]:
   stream([(s*1.48,.03,1.03),(s*.95,-.10,1.18),(s*.43,-.14,1.18)],cyan,cyanWhite,.075)
   for i in range(5):sphere((s*(.40+.08*i),-.2+.08*math.sin(i),1.18+.12*math.cos(i)),(.035,.035,.055),hyWhite,10)
  # Two intact docking beds reinforce separated support machines.
  for s in [-1,1]:
   cyl((s*1.52,0,.06),.89,.15,metal,8);ring((s*1.52,0,.17),.84,.034,cyan)
 else:
  # Foreground original supports donate their energy into a central converter.
  for x in [-1.65,1.65]:
   machine((x,-1.64,.38),metal,silver,cyan,.86)
   cyl((x,-1.64,.06),.70,.12,metal,8);ring((x,-1.64,.15),.65,.029,cyan)
   stream([(x,-1.64,.94),(x*.61,-.95,1.05),(x*.28,-.45,1.18),(0,-.22,1.18)],cyan,cyanWhite,.06)
  # The two rarities have physically different converter architecture, not recolor.
  out=hy if omega else violet;core=hyWhite if omega else vwhite
  if omega:
   cyl((0,0,.24),.84,.46,metal,12);cyl((0,0,.70),.60,.52,gold,12)
   ring((0,0,.93),.66,.10,out);sphere((0,0,1.26),(.42,.42,.47),core,24)
   for j in range(10):
    a=j*math.tau/10;box((math.cos(a)*.70,math.sin(a)*.70,.69),(.22,.20,.63),silver,(0,.16,a),.04)
  else:
   cyl((0,0,.27),.69,.50,metal,12);cyl((0,0,.72),.53,.38,silver,12)
   ring((0,0,.96),.49,.052,out);sphere((0,0,1.13),(.28,.28,.34),core,20)
   for j in range(3):
    a=j*math.tau/3;box((math.cos(a)*.53,math.sin(a)*.53,.70),(.26,.16,.45),gold,(0,.20,a),.04)
  # Three adversarial receivers (larger central Mother), with uniform split
  # paths for Epic and full-sized Omega streams at each destination.
  for i,x in enumerate([-1.67,0,1.67]):
   y=1.58 if i!=1 else 1.78;scale=1.06 if i==1 else .77
   machine((x,y,.39),black,gold,hy,scale)
   cyl((x,y,.06),.66*scale,.12,metal,8)
   stream([(0,.12,1.24),(x*.34,.65,1.37),(x*.80,1.15,1.14),(x,y,1.0*scale+.13)],out,core,.135 if omega else .047)
   ring((x,y,1.0*scale+.13),.27*scale,.036 if omega else .019,out)
  if omega:
   # Extra mechanical radial power collar only present at Omega rarity.
   ring((0,0,.52),.86,.065,out)
   for j in range(8):
    a=j*math.tau/8;box((math.cos(a)*.88,math.sin(a)*.88,.35),(.16,.18,.30),gold,(0,0,a),.035)
 s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=20;s.cycles.use_denoising=False
 s.render.resolution_x=1200;s.render.resolution_y=1050;s.render.resolution_percentage=100
 s.world.color=(.065,.083,.12);s.render.image_settings.file_format='PNG';s.render.film_transparent=False
 b.ops.object.camera_add(location=(3.6,-6.4,6.3) if not omega else (-3.8,-6.5,6.6));cam=b.context.object;look(cam,(0,0,.72));cam.data.type='ORTHO';cam.data.ortho_scale=6.30;s.camera=cam
 for pos,col,power,radius in [((-4,-5,6),(.92,.98,1),1200,3.0),((4,3,5),(1,.40,.16) if omega or trap else (.50,.21,1),1850,3.2),((2,-4,3),(.17,.70,1),680,2.2)]:
  b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;look(o,(0,0,.65));o.data.color=col;o.data.energy=power;o.data.shape='DISK';o.data.size=radius
 s.render.filepath=str(OUT/(id+'.png'));b.ops.render.render(write_still=True);print('EXTRA_DONE',id,flush=True)
for i,o,t in [('atk-siphon-e',False,False),('atk-siphon-l',True,False),('trap-fusion-denial',False,True)]:
 if os.environ.get('EXTRA_CARD_ONE') and os.environ['EXTRA_CARD_ONE']!=i:continue
 render(i,o,t)
