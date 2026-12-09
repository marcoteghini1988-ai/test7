import exhibits from './exhibits.json' with {type:'json'};
import entry from './entry.json' with {type:'json'};
import anchors from './rig.json' with {type:'json'};
const step=Math.PI/6,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,w)=>a+(b-a)*w;
function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x);}
const turn=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)];
export function galleryShot(room,p,aspect){
 const center=(room-1)*step,delta=Math.atan2(Math.sin(Math.atan2(p.x,p.z)-center),Math.cos(Math.atan2(p.x,p.z)-center));
 const f=clamp(delta/step+.5,0,1),t=f*20,i=Math.min(19,Math.floor(t)),u=t-i;
 const atRight=f>.5,neighbor=room+(atRight?1:-1);
 const w=neighbor>=1&&neighbor<=12?smooth(1-Math.min(f,1-f)/.19):0;
 const seam=center+(atRight?.5:-.5)*step,yaw=mix(center,seam,w);
 const a=anchors[i].eye.map((x,k)=>mix(x,anchors[i+1].eye[k],u)),bias=.43*Math.sin(Math.PI*f)**2;
 const [rx,rz]=turn(a[0]+bias*Math.cos(step),a[2]-bias*Math.sin(step),center-step);
 const eye=[mix(rx,11.80*Math.sin(seam),w),mix(a[1],.92,w),mix(rz,11.80*Math.cos(seam),w)];
 // The radial entrance and the final courtyard door have different approach depths.
 const radial=Math.hypot(p.x,p.z);
 if(room===1&&radial>12.3){
  const u=clamp((radial-12.3)/5.6,0,1)*14,i=Math.min(13,Math.floor(u));
  const blend=smooth(u/2)*(1-w);
  for(let j=0;j<3;j++)eye[j]=mix(eye[j],mix(entry[i][j],entry[i+1][j],u-i),blend);

 }
 if(room===12&&radial<12.3){
  const depth=12.3-radial;eye[0]-=Math.sin(center)*depth;eye[2]-=Math.cos(center)*depth;
 }
 const s=Math.sin(yaw),c=Math.cos(yaw),n=Math.hypot(1,.21),forward=[s/n,-.21/n,c/n];
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 function add(x,y,z){
  const X=x-eye[0],Y=y-eye[1],Z=z-eye[2],r=X*s+Z*c,depth=(r-.21*Y)/n;
  if(depth<=.02)return;
  const h=(-X*c+Z*s)/depth,v=(r*.21+Y)/(n*depth);
  xmin=Math.min(xmin,h);xmax=Math.max(xmax,h);ymin=Math.min(ymin,v);ymax=Math.max(ymax,v);
 }
 for(const y of [0,1.55])for(const k of [-.28,.28])add(p.x-k*c,p.y+y,p.z+k*s);
 const stat=ymax-ymin;
 for(const q of exhibits[room-1])add(...q);
 if(w>0){for(const q of exhibits[neighbor-1])add(mix(p.x,q[0],w),mix(p.y+.8,q[1],w),mix(p.z,q[2],w));}
 const H=Math.max((xmax-xmin)/aspect/.79,(ymax-ymin)/.68,stat/.355,.2);
 return {eye,yaw,forward,H,sx:(xmin+xmax)/(2*H),sy:clamp((ymin+ymax)/(2*H)-.04,ymax/H-.32,ymin/H+.36),neighbor:w?neighbor:null,weight:w};
}
export function createGalleryView(T,{surroundLayer=29}={}){
 const camera=new T.PerspectiveCamera(),local=new T.Vector3(),target=new T.Vector3();
 camera.layers.enable(surroundLayer);
 const shell=new T.Group(),stone=new T.MeshStandardMaterial({color:0x514941,side:T.DoubleSide}),brass=new T.MeshStandardMaterial({color:0x71523a,side:T.DoubleSide});
 function surface(g,y,m){const o=new T.Mesh(g,m);o.position.y=y;o.layers.set(surroundLayer);shell.add(o);return o;}
 surface(new T.CylinderGeometry(19,19,6.2,72,1,true),2.95,stone);
 for(const y of [-.12,5.92])surface(new T.CircleGeometry(19,72),y,stone).rotation.x=Math.PI/2;
 for(const r of [9,12,15,18])surface(new T.TorusGeometry(r,.075,6,72),5.84,brass).rotation.x=Math.PI/2;
 function update({room,indoor,courtyard,ringRoot,worldPosition,width,height}){
  shell.visible=false;if(!ringRoot||!indoor||courtyard||!Number.isInteger(room)||room<1||room>12||width<=0||height<=0)return null;
  if(shell.parent!==ringRoot)ringRoot.add(shell);shell.visible=true;
  ringRoot.updateWorldMatrix(true,false);ringRoot.worldToLocal(local.copy(worldPosition));
  const v=galleryShot(room,local,width/height);
  camera.clearViewOffset();camera.aspect=width/height;camera.fov=2*Math.atan(v.H/2)*180/Math.PI;camera.near=.025;camera.far=120;
  camera.setViewOffset(width,height,v.sx*height,-v.sy*height,width,height);
  camera.position.copy(ringRoot.localToWorld(target.fromArray(v.eye)));
  target.fromArray(v.eye);target.x+=v.forward[0];target.y+=v.forward[1];target.z+=v.forward[2];
  camera.up.set(0,1,0).transformDirection(ringRoot.matrixWorld);camera.lookAt(ringRoot.localToWorld(target));camera.updateMatrixWorld(true);
  return {camera,room:'Museo '+room,adjacentRoom:v.neighbor};
 }
 update.dispose=()=>{shell.removeFromParent();shell.traverse(o=>o.geometry?.dispose());stone.dispose();brass.dispose();};
 return update;
}

// Open the visual pass after the native museum update, restore before leaving render().
export function beginGalleryPass(ringRoot,view,avatarFeetWorld,T){
 // Both loaded shells contain Room01..Room12. Only the indoor branch renders.
 let interior=null;
 ringRoot.traverseVisible(node=>{
  if(!interior&&node.name==='Room01')interior=node.parent;
 });
 if(!interior)return ()=>{};
 const saved=new Map();
 const visible=(o,v)=>{if(o.visible!==v){if(!saved.has(o))saved.set(o,o.visible);o.visible=v;}};
 const id=Number(view.room.split(' ').pop());
 const point=ringRoot.worldToLocal(avatarFeetWorld.clone());
 for(const index of [id,view.adjacentRoom].filter(Boolean)){
  const node=interior.getObjectByName('Room'+String(index).padStart(2,'0'));
  if(!node)continue;
  node.traverse(o=>{if(o.isMesh||/PartitionUpperAssembly|RoomDoorArch/.test(o.name))visible(o,true);});
 }
 // Room 1 alone has an offset pedestal against the neighbouring partition.
 // Temporarily omit the six front-facing trim pieces only when they intercept
 // a sightline to its display. The rest of the doorway retains its depth.
 if(id===1){
  const panelNames=['PartitionUpperRecess008','PartitionUpperInlay002','PartitionUpper001','PartitionUpperRecess007','PartitionUpperPilaster002','PartitionUpperPilaster001'];
  const panels=panelNames.map(name=>interior.getObjectByName(name)).filter(Boolean);
  const ray=new T.Raycaster(),v=new T.Vector3(),eye=view.camera.getWorldPosition(new T.Vector3());
  const targets=exhibits[0];const hidden=new Set();
  for(let i=0;i<targets.length;i+=Math.max(1,Math.floor(targets.length/128))){
   ringRoot.localToWorld(v.fromArray(targets[i]));v.sub(eye);ray.far=v.length()-.025;ray.set(eye,v.normalize());
   for(const hit of ray.intersectObjects(panels,false))hidden.add(hit.object);
  }
  for(const o of hidden)visible(o,false);
 }
 if(id===1&&point.z>17.45){
  const panel=interior.getObjectByName('Room01')?.getObjectByName('Theme_presentation_backdrop');
  if(panel){if(!saved.has(panel))saved.set(panel,panel.visible);panel.visible=false;}
 }
 return ()=>{for(const [o,v] of saved)o.visible=v;};
}
