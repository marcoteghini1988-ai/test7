import os,sys,bpy,math,json
from mathutils import Vector,Quaternion,Matrix
from math import sin,cos,pi,sqrt
D='/tmp/r189-reader-tech'
roles={'reader':dict(cx=285,sx=769,bx=1247,base=953,top=37,model=[
('torso',[(285,520,82,60,769),(285,490,98,68,768),(285,454,94,64,766),(285,410,85,58,764),(285,350,84,58,765),(285,290,98,65,766),(285,235,109,70,770),(285,195,66,48,772),(285,167,35,38,773)]),
('head',[(285,184,30,31,771),(285,166,35,39,770),(285,149,34,41,765),(285,135,40,49,768),(285,116,43,59,764),(285,96,44,55,768),(285,75,47,51,770),(285,54,39,43,774),(285,38,13,23,777)])],
arm=[(347,218,32,39,776),(372,215,34,40,780),(391,221,36,39,783),(421,287,28,30,781),(451,350,23,26,773),(483,413,21,24,759),(505,474,20,20,749),(510,515,21,17,741),(507,545,18,14,738),(500,570,9,10,736)],
leg=[(339,499,47,61,765),(345,549,47,61,769),(350,611,43,52,770),(350,673,40,40,765),(360,738,38,42,772),(372,807,41,43,782),(384,884,36,39,782),(388,909,30,39,781),(392,928,37,78,751),(392,950,39,76,752)],
joints={'pelvis':(285,503,768),'spine':(285,410,768),'chest':(285,237,770),'neck':(285,174,771),'head':(285,46,771),'shoulder':(391,223,781),'elbow':(451,350,773),'wrist':(505,474,749),'fingers':(505,560,736),'hip':(340,503,768),'knee':(350,673,765),'ankle':(386,900,782),'toe':(392,938,700)},
ranges=[(0,560),(590,930),(960,1536)]),
'tech':dict(cx=294,sx=765,bx=1245,base=980,top=26,model=[
('torso',[(294,501,92,60,768),(294,470,101,68,768),(294,424,100,67,768),(294,384,84,55,764),(294,335,66,51,758),(294,280,79,64,753),(294,226,96,61,759),(294,192,87,49,764),(294,166,38,37,765),(294,145,30,31,764)]),
('head',[(294,163,31,33,755),(294,145,30,38,751),(294,131,38,48,751),(294,115,41,65,752),(294,92,44,65,762),(294,72,48,63,768),(294,50,45,57,772),(294,28,21,35,774)]),
('ponytail',[(294,151,23,19,818),(294,130,27,24,821),(294,102,31,25,822),(294,81,27,20,814),(294,60,19,14,810)])],
arm=[(351,215,28,33,768),(370,207,31,32,773),(385,209,32,32,776),(407,279,25,27,780),(435,339,23,24,773),(459,393,21,22,759),(476,450,18,19,751),(482,487,19,17,754),(482,528,15,13,755),(480,550,7,8,755)],
leg=[(345,490,46,57,760),(353,542,47,58,761),(356,606,41,51,760),(358,676,42,46,759),(364,740,36,47,764),(364,798,42,50,770),(369,834,34,40,774),(370,902,26,39,775),(377,939,35,64,748),(377,978,34,72,750)],
joints={'pelvis':(294,485,765),'spine':(294,385,763),'chest':(294,230,765),'neck':(294,162,763),'head':(294,35,766),'shoulder':(385,209,775),'elbow':(435,339,773),'wrist':(476,450,751),'fingers':(481,540,755),'hip':(345,490,765),'knee':(358,676,759),'ankle':(370,902,775),'toe':(377,950,685)},
ranges=[(0,570),(600,940),(960,1536)])
}
def unit(spec,u,v,s):h=spec['base']-spec['top'];return Vector(((u-spec['cx'])/h,(s-spec['sx'])/h,(spec['base']-v)/h))
def build(role):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 s=roles[role];H=s['base']-s['top']
 allverts=[];faces=[]
 def rings(rows,side=1,axis='z'):
  start=len(allverts);N=32
  cs=[unit(s,x,y,depth) for x,y,rx,ry,depth in rows]
  if side<0:
   for c in cs:c.x*=-1
  for i,((x,y,rx,ry,depth),c) in enumerate(zip(rows,cs)):
   if axis=='z':d=Vector((0,0,1))
   else:
    # front plane bone-perpendicular width, fixed depth axis
    p=cs[max(0,i-1)];n=cs[min(len(cs)-1,i+1)];d=(n-p).normalized()
   A=Vector((d.z,0,-d.x)).normalized();B=Vector((0,1,0))
   for j in range(N):
    t=j*2*pi/N;v=c+A*((rx*(1.09 if axis!='z' else 1))/H*cos(t))+B*(ry/H*sin(t));allverts.append(tuple(v))
  for i in range(len(rows)-1):
   for j in range(N):a=start+i*N+j;b=start+i*N+(j+1)%N;faces.append((a,b,b+N,a+N))
  faces.append(tuple(reversed([start+j for j in range(N)])));faces.append(tuple(start+(len(rows)-1)*N+j for j in range(N)))
 for name,rows in s['model']:rings(rows)
 for side in (-1,1):
  rings(s['arm'],side,'axis');rings(s['leg'],side)
 mesh=bpy.data.meshes.new(role+' continuous sculpt');mesh.from_pydata(allverts,[],faces);mesh.update()
 ob=bpy.data.objects.new(role+' skinned character',mesh);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 mod=ob.modifiers.new('Continuous union','REMESH');mod.mode='VOXEL';mod.voxel_size=.0048;mod.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 mod=ob.modifiers.new('Subtle sculpt relax','SMOOTH');mod.factor=.6;mod.iterations=6;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in ob.data.polygons:p.use_smooth=True
 ob.data.update()
 # UV projection coordinates are frozen in rest pose. Blend weights use
 # rest-space normals and don't crawl during animation.
 UV=[]
 for view,(x0,x1) in zip(['front','side','back'],s['ranges']):
  uv=ob.data.uv_layers.new(name=view);UV.append(uv)
  for loop in ob.data.loops:
   v=ob.data.vertices[loop.vertex_index].co
   u=s['cx']+v.x*H if view=='front' else s['sx']+v.y*H if view=='side' else s['bx']-v.x*H
   z=s['base']-v.z*H;uv.data[loop.index].uv=((u-x0)/(x1-x0),1-z/1024)
 col=ob.data.color_attributes.new(name='projections',type='FLOAT_COLOR',domain='POINT')
 for v in ob.data.vertices:
  n=v.normal;f=max(-n.y,0)**3;b=max(n.y,0)**3;side=abs(n.x)**3; p=v.co
  if p.z<.55 and abs(p.x)<.21 and p.z>.39:side*=.005;f+=.08;b+=.08
  if abs(p.x)>.15 and p.z>.40 and p.z<.82:side*=.15;f+=.03;b+=.03
  total=f+b+side
  if total<1e-5:f=b=.5;side=0;total=1
  col.data[v.index].color=(f/total,b/total,side/total,1)
 mat=bpy.data.materials.new(role+' Original orthographic painting');mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial')
 tex=[]
 for view in ['front','side','back']:
  node=nt.nodes.new('ShaderNodeTexImage');node.image=bpy.data.images.load(f'{D}/{role}-{view}-texture.png',check_existing=True);uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map=view;nt.links.new(uv.outputs['UV'],node.inputs['Vector']);tex.append(node)
 attr=nt.nodes.new('ShaderNodeVertexColor');attr.layer_name='projections';sep=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(attr.outputs['Color'],sep.inputs['Color'])
 sumfb=nt.nodes.new('ShaderNodeMath');sumfb.operation='ADD';nt.links.new(sep.outputs[0],sumfb.inputs[0]);nt.links.new(sep.outputs[1],sumfb.inputs[1]);div=nt.nodes.new('ShaderNodeMath');div.operation='DIVIDE';nt.links.new(sep.outputs[1],div.inputs[0]);nt.links.new(sumfb.outputs[0],div.inputs[1])
 mix1=nt.nodes.new('ShaderNodeMixRGB');nt.links.new(div.outputs[0],mix1.inputs[0]);nt.links.new(tex[0].outputs['Color'],mix1.inputs[1]);nt.links.new(tex[2].outputs['Color'],mix1.inputs[2])
 mix2=nt.nodes.new('ShaderNodeMixRGB');nt.links.new(sep.outputs[2],mix2.inputs[0]);nt.links.new(mix1.outputs[0],mix2.inputs[1]);nt.links.new(tex[1].outputs['Color'],mix2.inputs[2])
 # Original illustrations include baked cloth detail and light. Keep image
 # appearance with 90% emission and a modest 10% physical shading.
 em=nt.nodes.new('ShaderNodeEmission');nt.links.new(mix2.outputs[0],em.inputs['Color']);diff=nt.nodes.new('ShaderNodeBsdfDiffuse');nt.links.new(mix2.outputs[0],diff.inputs['Color'])
 sh=nt.nodes.new('ShaderNodeMixShader');sh.inputs[0].default_value=.1;nt.links.new(em.outputs[0],sh.inputs[1]);nt.links.new(diff.outputs[0],sh.inputs[2]);nt.links.new(sh.outputs[0],out.inputs[0]);ob.data.materials.append(mat)
 # Bones with anatomical measured joints. Skin continuous fused body; weights
 # assigned by region and smoothly interpolated across actual joints.
 ja=s['joints'];J={k:unit(s,*t) for k,t in ja.items()}
 armdata=bpy.data.armatures.new(role+' anatomical armature');rig=bpy.data.objects.new(role+' rig',armdata);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True);ob.select_set(False);bpy.ops.object.mode_set(mode='EDIT')
 bones={}
 def bone(name,head,tail,parent=None):
  b=armdata.edit_bones.new(name);b.head=head;b.tail=tail
  if parent:b.parent=armdata.edit_bones[parent]
  bones[name]=(Vector(head),Vector(tail))
 def mirror(k,side):v=J[k].copy();v.x*=side;return v
 bone('pelvis',J['pelvis'],J['spine']);bone('spine',J['spine'],J['chest'],'pelvis');bone('head',J['neck'],J['head'],'spine')
 for tag,side in [('L',1),('R',-1)]:
  for name,k0,k1,parent in [('upper','shoulder','elbow','spine'),('fore','elbow','wrist','upper.'+tag),('hand','wrist','fingers','fore.'+tag),('thigh','hip','knee','pelvis'),('shin','knee','ankle','thigh.'+tag),('foot','ankle','toe','shin.'+tag)]:
   bone(name+'.'+tag,mirror(k0,side),mirror(k1,side),parent)
 bpy.ops.object.mode_set(mode='OBJECT')
 groups={name:ob.vertex_groups.new(name=name) for name in bones}
 def nearest(v,a,b):
  t=max(0,min(1,(v-a).dot(b-a)/max(1e-8,(b-a).length_squared)));return (v-(a+t*(b-a))).length
 for v in ob.data.vertices:
  p=v.co;side='L' if p.x>=0 else 'R';ax=abs(p.x)
  # Region gate prevents arm weights from influencing hips and vice versa.
  # Smooth proximity falls off by squared inverse distance around each joint.
  if p.z>.84:cand=['head','spine']
  elif p.z<.47:
   if ax>.145 and p.z>.385:cand=['upper.'+side,'fore.'+side,'hand.'+side]
   else:cand=['pelvis','thigh.'+side,'shin.'+side,'foot.'+side]
  else:cand=['spine','pelvis','head','thigh.'+side,'upper.'+side,'fore.'+side,'hand.'+side]
  scores=[]
  for k in cand:
   a,b=bones[k];d=nearest(p,a,b);scores.append((k,d))
  scores=sorted(scores,key=lambda a:a[1]);best=scores[0][1]
  weights=[(k,math.exp(-((d-best)/.051)**2)) for k,d in scores[:3]];tot=sum(w for _,w in weights)
  for k,w in weights:
   if w/tot>.0001:groups[k].add([v.index],w/tot,'REPLACE')
 ob.parent=rig;mod=ob.modifiers.new('Anatomical deformation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True
 return ob,rig,bones,J

def align(rig,bones,name,head,tail,roll=0):
 a,b=bones[name];rest=rig.data.bones[name].matrix_local.to_3x3();q=(b-a).rotation_difference(Vector(tail)-Vector(head));R=q.to_matrix()@rest
 if roll:R=Quaternion((Vector(tail)-Vector(head)).normalized(),roll).to_matrix()@R
 m=R.to_4x4();m.translation=Vector(head);rig.pose.bones[name].matrix=m;bpy.context.view_layer.update()
def solve(a,goal,L1,L2,pole):
 v=Vector(goal)-Vector(a);dist=min(max(v.length,abs(L1-L2)+.0001),L1+L2-.0001);d=v.normalized();p=Vector(pole)-d*d.dot(Vector(pole));p.normalize();along=(L1**2-L2**2+dist**2)/(2*dist);h=sqrt(max(0,L1**2-along**2));return Vector(a)+d*along+p*h,Vector(a)+d*dist
def pose_idle(rig,bones,J,role,phase=0):
 # Bring A pose arms into a relaxed stance, maintain shoulder/elbow/wrist
 # segment lengths and planted feet.
 for tag,side in [('L',1),('R',-1)]:
  upper='upper.'+tag;fore='fore.'+tag;hand='hand.'+tag
  a,b=bones[upper];c,d=bones[fore];e,f=bones[hand]
  L1=(b-a).length;L2=(d-c).length;L3=(f-e).length
  dest=a+Vector((side*.040,-.017,-(L1+L2)*.98))
  mid,end=solve(a,dest,L1,L2,(side*.4,.65,-.1))
  align(rig,bones,upper,a,mid);align(rig,bones,fore,mid,end);align(rig,bones,hand,end,end+Vector((side*.001,-.012,-L3)).normalized()*L3)
  thigh='thigh.'+tag;shin='shin.'+tag;foot='foot.'+tag
  a,b=bones[thigh];c,d=bones[shin];e,f=bones[foot];L1=(b-a).length;L2=(d-c).length
  dest=Vector((side*.062,e.y,e.z));goal=dest
  mid,end=solve(a,goal,L1,L2,(0,-1,.0))
  align(rig,bones,thigh,a,mid);align(rig,bones,shin,mid,end);align(rig,bones,foot,end,end+(f-e))
def look(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def set_scene():
 scene=bpy.context.scene
 scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=False;scene.cycles.max_bounces=1
 scene.render.resolution_x=384;scene.render.resolution_y=480;scene.render.resolution_percentage=100
 scene.render.film_transparent=True
 scene.world.color=(0.2,0.2,0.2)
 scene.view_settings.view_transform='Standard'
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
 bpy.ops.object.camera_add(location=(0,-4,2.090));camera=bpy.context.object;look(camera,(0,0,.474));camera.data.type='ORTHO';camera.data.ortho_scale=1.10;scene.camera=camera
 for loc,power,color,size in [((-3,-4,4),180,(1,.82,.65),3),((2,-4,2),90,(.73,.85,1),2),((1,2,4),100,(1,.65,.38),2)]:
  bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.color=color;l.data.shape='DISK';l.data.size=size;look(l,(0,0,.6))
 return scene
if __name__=='__main__':
 for role in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['reader','tech']:
  ob,rig,bones,J=build(role);scene=set_scene();pose_idle(rig,bones,J,role)
  for angle in [0,-45,-90,-135,180]:
   rig.rotation_euler.z=math.radians(angle);bpy.context.view_layer.update()
   scene.render.filepath=f'{D}/{role}-rig-{angle}.png';bpy.ops.render.render(write_still=True)
  bpy.ops.wm.save_as_mainfile(filepath=f'{D}/{role}-rig.blend')
