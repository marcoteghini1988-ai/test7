// Real small 3D cue volumes on the official board, complementing physical
// card faces. No fake card IDs, hit/damage calculation or gameplay updates.
const cap=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const u=cap(x);return u*u*(3-2*u)};
const hash=n=>{const x=Math.sin(n*547.17+131.61)*42758.53;return x-Math.floor(x);};
const pulse=(t,c,w)=>Math.exp(-((t-c)**2)/(w*w));
const fieldP=p=>[p[0]-225,400-p[1],0];
function eventAnchor(p,anchors){
 const profile=p.profile,side=p.targetSide||p.who;
 if(profile.motion==='fusion')return anchors.escort?.(p.who,p.escortSlot||0)||anchors.mother?.(p.who)||[225,p.who==='A'?480:270];
 if(profile.system)return anchors.component?.(side,profile.system)||anchors.mother?.(side)||[225,side==='A'?485:265];
 if(profile.motion==='energy'||profile.motion==='drain')return (profile.motion==='drain'?(p.who==='A'?anchors.energy?.('B'):anchors.energy?.('A')):anchors.energy?.(p.who))||p.p.energy;
 if(['fracture','deploy','collapse'].includes(profile.motion))return anchors.terrain||[225,400];
 if(profile.motion==='unlock')return anchors.hand?.(p.who)||p.p.hand;
 if(profile.motion==='boost'||profile.motion==='inherit')return p.routes.find(r=>r.selected)?.to||p.p.ownSlots[0];
 return p.routes.find(r=>r.selected)?.via||p.routes[0]?.via||[225,400];
}
export function createStrategyMeshCue(T,plan,anchors={}){
 const group=new T.Group(),g=new Set(),mats=new Set(),ph=plan.profile,center=eventAnchor(plan,anchors);
 const own=x=>(g.add(x),x),mat=(color,params={})=>{const a=new T.MeshStandardMaterial({color,metalness:.45,roughness:.32,transparent:true,opacity:.85,depthWrite:false,...params});mats.add(a);return a;};
 const glow=mat(ph.color,{emissive:ph.color,emissiveIntensity:1.5,metalness:.12,toneMapped:false,opacity:.9}),steel=mat(0x697b90,{metalness:.86,roughness:.23,opacity:.95}),dark=mat(0x12202d,{metalness:.75,opacity:.95}),foil=mat(0xd6edff,{metalness:.65,roughness:.16,emissive:ph.color,emissiveIntensity:.17,opacity:.86});
 const v=(p,z=0)=>new T.Vector3(p[0]-225,400-p[1],z);
 const mesh=(geo,m,pos,par=group)=>{const x=new T.Mesh(geo,m);x.position.copy(v(pos));par.add(x);return x;};
 const rig=[],animated=[];
 const box=own(new T.BoxGeometry(1,1,1)),chip=own(new T.TetrahedronGeometry(1,0)),cyl=own(new T.CylinderGeometry(1,1,1,8,1));
 const createShards=(count,starts)=>{
  const particles=new T.InstancedMesh(chip,foil,count);particles.frustumCulled=false;particles.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(particles);const dummy=new T.Object3D();
  return t=>{for(let i=0;i<count;i++){const s=starts[i%starts.length],f=hash(i+7),life=cap((t-.12-f*.12)/.65),angle=hash(i+51)*Math.PI*2,z=hash(i+86)*13,velocity=8+hash(i+97)*42;
   const swirl=ph.motion==='collapse'?-1:1,dist=velocity*life*swirl,base=v(s,z);
   dummy.position.set(base.x+Math.cos(angle+life*.38)*dist,base.y+Math.sin(angle+life*.38)*dist-life*life*12,base.z+18*life);
   const sz=(.6+hash(i+4)*1.9)*Math.sin(Math.PI*life);
   dummy.scale.set(sz,sz*.38,sz*.85);dummy.rotation.set(i+life*5,life*8+i*2,f*2);dummy.updateMatrix();particles.setMatrixAt(i,dummy.matrix);}
   particles.instanceMatrix.needsUpdate=true;};
 };
 const createBars=(positions)=>{
  const n=positions.length*6,inst=new T.InstancedMesh(box,steel,n),dummy=new T.Object3D();inst.frustumCulled=false;group.add(inst);
  animated.push(t=>{let k=0;for(const p of positions)for(const sign of [-1,1])for(let q=0;q<3;q++){
   const u=smooth((t-.36)/.20),r=plan.returning?1-u:u,open=ph.motion==='unlock'?1-r:r;
   const z=10+q*8,x=(20+15*(1-open))*sign,y=(q-1)*30;
   dummy.position.copy(v(p)).add(new T.Vector3(x,y,z));
   dummy.rotation.set(.08,sign*.32*(1-open),sign*(1-open)*.44);dummy.scale.set(q===1?4:17, q===1?44:4,6);
   dummy.updateMatrix();inst.setMatrixAt(k++,dummy.matrix);
  }inst.instanceMatrix.needsUpdate=true;steel.opacity=.76*Math.sin(Math.PI*cap(t/.99));});
 };
 const coil=(p,r,h)=>{
  const tor=mesh(own(new T.TorusGeometry(r,h,8,32)),glow,p);tor.rotation.set(.46,.1,.02);rig.push(t=>{tor.scale.setScalar(.65+.40*smooth((t-.2)/.28)+.05*Math.sin(t*16));tor.rotation.z=t*2;tor.visible=t>.19&&t<.83;});
 };
 const bolt=(a,b,salt,begin=.43,end=.77,radius=1.2)=>{
  const points=[];for(let i=0;i<=13;i++){const t=i/13,w=Math.sin(Math.PI*t);points.push(v([a[0]+(b[0]-a[0])*t+(hash(i+salt)*2-1)*w*11,a[1]+(b[1]-a[1])*t+(hash(i+salt+140)*2-1)*w*13],Math.sin(t*Math.PI)*18));}
  const geo=own(new T.TubeGeometry(new T.CatmullRomCurve3(points),30,radius,5,false));
  const o=new T.Mesh(geo,glow);group.add(o);rig.push(t=>{o.visible=(t>begin&&t<end)&&Math.sin(t*52+salt)>.12;});
 };
 if(!plan.revealOnly){
  if(ph.motion==='siphon'){
   const hub=anchors.mother?.(plan.who)||center,foe=plan.who==='A'?'B':'A';
   for(const d of plan.donors){const at=anchors.escort?.(plan.who,d.slot);if(!at)continue;const count=2+(d.cost>25?1:0);for(let i=0;i<count;i++)bolt(at,hub,160+d.slot*11+i*7,.22,.51,1.0+i*.35);}
   for(const [i,hit] of plan.impacts.entries()){
    const at=hit.kind==='mother'?anchors.mother?.(foe):anchors.escort?.(foe,hit.slot);if(!at||!hit.nominalDamage)continue;
    const radius=hit.damage>0?Math.min(3.6,1.1+Math.sqrt(hit.damage)*.18):.85;
    for(let j=0;j<(ph.family==='siphon-each'?3:2);j++)bolt(hub,at,200+i*17+j*5,.49,.82,radius);
    if(hit.blocked||hit.damage<=0){const shield=mesh(own(new T.SphereGeometry(1,16,10)),mat(0x68b5f2,{emissive:0x4d89bc,emissiveIntensity:.7,metalness:.1,opacity:.15,wireframe:false}),at);rig.push(t=>{shield.scale.set(25+8*t,17+5*t,10);shield.material.opacity=.20*pulse(t,.70,.10);shield.visible=t>.5&&t<.85;});}
    else animated.push(createShards(24,[at]));
   }
  }else if(ph.motion==='fusion-denial'){
   const foe=plan.who==='A'?'B':'A',source=anchors.slot?.(plan.who,plan.sourceSlot)||center;
   const target=Number.isInteger(plan.escortSlot)?anchors.escort?.(foe,plan.escortSlot):anchors.mother?.(foe);
   if(target){bolt(source,target,255,.28,.72,2.1);createBars([target]);animated.push(createShards(36,[target]));}
  }else if(ph.motion==='storm'){
   const targets=(plan.timerChanges||[]).map(x=>anchors.component?.(x.side,x.component)||anchors.mother?.(x.side)).filter(Boolean);
   targets.forEach((p,i)=>{bolt([225,400],p,121+i*3);bolt([225+(i?18:-18),403],p,88+i*17);coil(p,14,1.8);});
   animated.push(createShards(34,targets.length?targets:[center]));
  }else if(ph.motion==='stasis'){
   const pts=plan.routes.map(r=>r.via);if(ph.tier!=='l')createBars(pts);else animated.push(createShards(50,pts.length?pts:[center]));
  }else if(ph.motion==='unlock'){
   const p=anchors.hand?.(plan.who)||plan.p.hand;createBars([[p[0]-53,p[1]-18],[p[0]+53,p[1]-18]]);
  }else if(ph.motion==='neutral'){
   for(const side of ['A','B']){const p=anchors.mother?.(side)||[225,side==='A'?485:265],o=mesh(own(new T.SphereGeometry(1,20,12)),mat(0x9ac9da,{emissive:0x5ba2b8,emissiveIntensity:.17,opacity:.1,metalness:.05,side:T.DoubleSide}),p);
    o.scale.set(69,42,32);rig.push(t=>{o.material.opacity=.12*pulse(t,.54,.23);o.scale.set(64+9*t,40+4*t,32);});}
  }else if(ph.motion==='collapse'){
   const orb=mesh(own(new T.SphereGeometry(1,28,20)),mat(0x060715,{metalness:.33,roughness:.6,opacity:.87}),center);orb.position.z=-8;
   const sh=mesh(own(new T.TorusGeometry(1,.10,8,38)),mat(0x434c7e,{emissive:0x422157,emissiveIntensity:.4,opacity:.65}),center);sh.position.z=-5;rig.push(t=>{const size=47*pulse(t,.56,.27);orb.scale.set(size,size*.53,size*.6);sh.scale.set(size*1.02,size*.54,size*.62);sh.rotation.z=t*2.1;});
   animated.push(createShards(50,[center]));
  }else if(ph.motion==='fracture'){
   animated.push(createShards(66,[center,[center[0]-35,center[1]+10],[center[0]+36,center[1]-7]]));
  }else if(ph.motion==='fusion'){
   createBars([center]);animated.push(createShards(64,[center]));
  }else if(ph.motion==='evolve'){
   const points=plan.routes.filter(r=>['duplicate','original'].includes(r.key)).map(r=>r.via);animated.push(createShards(65,points.length?points:[center]));
  }else if(ph.system){
   if(ph.system==='command'){
    const me=anchors.mother?.(plan.targetSide)||center;
    for(let i=0;i<2;i++){const dest=anchors.escort?.(plan.targetSide,i);if(dest)bolt(me,dest,100+i*17);}
   }else if(ph.system==='weapons'){
    const dest=anchors.mother?.(plan.targetSide)||center;bolt(center,dest,75);animated.push(createShards(25,[dest]));
   }else if(ph.system==='generator'){coil(center,27,2.2);coil(center,17,1.4);}
   else if(ph.system==='bridge'){createBars([center]);}
   animated.push(createShards(27,[center]));
  }else if(['energy','drain','boost','inherit'].includes(ph.motion)){
   const points=plan.routes.filter(r=>r.selected).map(r=>r.to);if(ph.motion==='energy'||ph.motion==='drain'){coil(center,24,2);coil(center,13,1.4);}
   animated.push(createShards(32,points.length?points:[center]));
  }else{
   // Small directional physical foil flecks at the true destination of each
   // card, not an unrelated 3D emblem replacing the card movement.
   const ends=plan.routes.map(r=>r.to);animated.push(createShards(ph.motion==='recycle'?35:18,ends.length?ends:[center]));
  }
 }
 return{group,update(p){const t=cap(p);group.visible=t>.04&&t<.99;glow.opacity=.72*pulse(t,.52,.26);foil.opacity=.85*pulse(t,.64,.28);for(const f of animated)f(t);for(const f of rig)f(t);},dispose(){g.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});}};
}
