// Original volumetric models reconstructed from the six official Mother
// turnaround sets. All geometry is local Three.js mesh data; no billboards,
// card-front textures or sprite planes. Coordinates are Y-up, +Z forward.
const TIER={common:0,comune:0,rare:1,rara:1,epic:2,epica:2,legendary:3,leggendaria:3};
const tierOf=r=>Math.max(0,Math.min(3,typeof r==='number'?r:TIER[String(r??'common').toLowerCase()]??0));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function kit(T,root){
 const mat=(color,metalness=.62,roughness=.37,emissive=0x000000,emissiveIntensity=0,extra={})=>
  new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity,...extra});
 const mesh=(g,m,x=0,y=0,z=0,parent=root)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 };
 const group=(x=0,y=0,z=0,parent=root)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 const box=(x,y,z,w,h,d,m,p=root)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const ell=(x,y,z,rx,ry,rz,m,p=root)=>{
  const o=mesh(new T.SphereGeometry(1,18,10),m,x,y,z,p);o.scale.set(rx,ry,rz);return o;
 };
 const cyl=(x,y,z,r1,r2,h,m,p=root,n=16,axis='y')=>{
  const o=mesh(new T.CylinderGeometry(r1,r2,h,n,1),m,x,y,z,p);
  if(axis==='z')o.rotation.x=Math.PI/2;
  if(axis==='x')o.rotation.z=Math.PI/2;return o;
 };
 const ring=(x,y,z,r,t,m,p=root,axis='z',arc=Math.PI*2)=>{
  const o=mesh(new T.TorusGeometry(r,t,6,16,arc),m,x,y,z,p);
  if(axis==='y')o.rotation.x=Math.PI/2;
  if(axis==='x')o.rotation.y=Math.PI/2;return o;
 };
 const bar=(a,b,r,m,p=root,n=9)=>{
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);
  const o=mesh(new T.CylinderGeometry(r,r,v.length(),n),m,0,0,0,p);
  o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
 };
 const tube=(points,r,m,p=root,segments=16)=>{
  const c=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  return mesh(new T.TubeGeometry(c,segments,r,6,false),m,0,0,0,p);
 };
 // X/Z polygon, extruded through Y with a real bevelled rim.
 const plate=(points,y,depth,m,p=root,bevel=.055)=>{
  const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1,curveSegments:4});
  g.rotateX(-Math.PI/2);g.translate(0,-depth/2,0);
  return mesh(g,m,0,y,0,p);
 };
 // A closed tapered fuselage built from ellipsoidal cross sections (z,y,w,h).
 const loft=(sections,m,parent=root,n=16)=>{
  const verts=[],ids=[];
  sections.forEach(([z,y,w,h])=>{for(let j=0;j<n;j++){
   const t=2*Math.PI*j/n;verts.push(w*Math.cos(t),y+h*Math.sin(t),z);
  }});
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){
   const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;
   ids.push(a,b,c,b,d,c);
  }
  // Both tips explicitly capped, not just an open shell.
  for(let j=1;j<n-1;j++){ids.push(0,j+1,j);const a=(sections.length-1)*n;ids.push(a,a+j,a+j+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ids);g.computeVertexNormals();
  return mesh(g,m,0,0,0,parent);
 };
 // Asymmetric curved armor "feather" with peaked spine and closed thickness.
 const feather=(x,y,z,len,width,thick,angle,m,p=root,curve=.22)=>{
  const g=group(x,y,z,p);g.rotation.y=angle;
  plate([[-width*.24,.12],[width*.28,.12],[width*.5,-len*.25],
   [width*.31,-len*.65],[curve*width,-len],[-width*.29,-len*.62],[-width*.46,-len*.25]],
   0,thick,m,g,Math.min(.05,width*.1));
  return g;
 };
 const glow=(x,y,z,r,m,p=root)=>ell(x,y,z,r,r,r,m,p);
 return {mat,mesh,group,box,ell,cyl,ring,bar,tube,plate,loft,feather,glow};
}

function voltillery(T,g,k,t){
 const {mat,group,box,ell,cyl,ring,bar,tube,plate,loft}=k;
 const silver=mat(t===3?0xc5beb1:0xc5cdd7,.84,.31),shell=mat(0x7b899b,.9,.36),
  graphite=mat(0x161e26,.76,.4),dark=mat(0x1a3659,.55,.24),
  blue=mat(0x1269dd,.44,.19,0x0a67ff,1.3),cyan=mat(0x43d7ff,.23,.18,0x06c8ff,1.8),
  gold=mat(0xb58a43,.89,.3);
 const wings=[],loops=[],rotors=[],exhaust=[];
 // Needle prow, broad shoulder, smooth aft tail: reference's iconic silver V.
 loft([[-1.53,.04,.12,.095],[-1.15,.1,.55,.26],[-.4,.18,.79,.39],
  [.3,.18,.74,.36],[1.14,.1,.38,.26],[1.67,.06,.18,.13],[1.93,0,.06,.06]],silver);
 loft([[-.9,.28,.10,.05],[-.55,.40,.30,.10],[.12,.41,.33,.13],
  [.67,.36,.22,.10],[.95,.26,.045,.04]],dark);
 ell(0,.5,.03,.28,.175,.68,blue);
 tube([[0,.62,-.56],[0,.68,.03],[0,.55,.57]],.022,cyan);
 // Ringed front section, fitted nose cap with blue luminous disk.
 for(let i=0;i<4+t;i++){
  const z=1.04+i*.15;const r=.19-(i*.012);
  ring(0,.075,z,r,.033,t===3?gold:shell);
 }
 cyl(0,.075,1.78,.13,.18,.28,graphite,g,20,'z');
 cyl(0,.075,1.94,.135,.135,.045,cyan,g,20,'z');
 ring(0,.075,1.97,.144,.027,t===3?gold:silver);
 for(const s of [-1,1]){
  const w=group(s*.42,.05,-.18);
  // Common full delta versus increasingly recurved, independently articulated blades.
  const p=t===0?[[0,1.36],[s*.5,.33],[s*1.75,-.98],[s*.9,-.62],[0,-.82]]:
   [[0,1.04],[s*.56,.46],[s*1.18,1.02],[s*1.48,.87],[s*1.65,.4],[s*1.64,-.27],[s*1.35,-.99],[s*.82,-1.18],[0,-.78]];
  plate(p,.02,.18,silver,w,.085);
  const inset=t===0?[[s*.12,.78],[s*.5,.27],[s*1.43,-.73],[s*.87,-.46],[s*.19,-.55]]:
   [[s*.15,.75],[s*.52,.37],[s*1.18,.73],[s*1.47,.42],[s*1.45,-.15],[s*1.19,-.8],[s*.83,-.89],[s*.18,-.47]];
  plate(inset,.145,.065,t<3?shell:gold,w,.028);
  if(t>0){
   plate([[s*.4,.35],[s*.94,.55],[s*1.24,.3],[s*1.22,-.36],[s*.95,-.55],[s*.74,-.12]],.21,.06,blue,w,.026);
   for(let j=0;j<3;j++)bar([s*(.58+j*.18),.24,-.12-j*.21],[s*(.95+j*.10),.24,-.48-j*.20],.025,silver,w);
   plate([[s*.2,.86],[s*.53,.52],[s*.72,-.21],[s*.42,-.08]],.24,.105,silver,w,.05);
  }
  if(t>=2){
   // Ringed raised lateral arms echo the epic/legendary official claw loops.
   const h=group(s*.83,.27,.07,w);const arm=group(0,0,0,h);
   bar([0,0,0],[s*.17,.37,.06],.095,t===3?gold:shell,arm);
   bar([s*.17,.37,.06],[s*.43,.55,.1],.08,silver,arm);
   ell(s*.19,.37,.07,.12,.12,.12,cyan,arm);
   const loop=ring(s*.47,.64,.13,.25,.048,t===3?gold:silver,arm,'z',Math.PI*1.8);
   loop.rotation.z=s*.38;const core=ell(s*.47,.64,.13,.13,.13,.13,cyan,arm);core.userData.animated=true;loops.push({h,arm,s,core});
  }
  wings.push({w,s});
  // Two rear exhausts, not flat markings.
  const e=group(s*.58,-.08,-1.13);
  cyl(0,0,0,.31,.38,.72,graphite,e,24,'z');
  cyl(0,0,-.24,.37,.37,.31,silver,e,24,'z');
  ring(0,0,-.42,.31,.055,t===3?gold:shell,e);
  ring(0,0,-.46,.25,.026,cyan,e);
  cyl(0,0,-.455,.205,.205,.05,blue,e,24,'z');
  const rotor=group(0,0,-.49,e);for(let j=0;j<6;j++){
   const a=j*Math.PI/3;const v=box(Math.sin(a)*.13,Math.cos(a)*.13,0,.035,.14,.035,cyan,rotor);v.rotation.z=-a;
  }rotors.push(rotor);
  const flame=ell(0,0,-.61,.19,.19,.31,cyan,e);flame.userData.animated=true;exhaust.push(flame);
 }
 for(const {w} of wings)w.userData.animated=true;for(const {h,arm} of loops){h.userData.animated=true;arm.userData.animated=true;}
 rotors.forEach(o=>o.userData.animated=true);
 return (time,a)=>{
  g.position.y=.13+Math.sin(time*2.8)*.07;g.rotation.z=Math.sin(time*1.25)*.035;
  for(const {w,s} of wings)w.rotation.z=s*(.045*Math.sin(time*2+s)+.1*a);
  for(const {h,arm,s,core} of loops){h.rotation.y=s*(.18+Math.sin(time*3)*.14);arm.rotation.z=s*a*.3;core.scale.setScalar(.13*(1+.13*Math.sin(time*8)));}
  rotors.forEach((v,i)=>v.rotation.z=time*(i?3:-3));exhaust.forEach((v,i)=>v.scale.z=.31+.11*Math.sin(time*11+i*2)+.25*a);
 };
}

function lince(T,g,k,t){
 const {mat,group,box,ell,cyl,ring,bar,tube,plate,loft}=k;
 const steel=mat(0x5f5552,.76,.42),silver=mat(t===3?0xd0c8c4:0xbcb4a5,.81,.34),
  black=mat(0x24272a,.72,.52),bronze=mat(0xad7b43,.83,.38),
  orange=mat(0xff8a16,.25,.26,0xff3b00,1.7),red=mat(0xf02e28,.35,.19,0xef0803,1.8),
  pearl=t===3?mat(0x9c9aca,.83,.24,0x201349,.16):silver;
 const torso=group(0,1.49,0),legs=[],disks=[];
 // Broad quadruped mechanical body and tapering front face.
 loft([[-1.05,0,.42,.33],[-.68,.1,.87,.54],[.12,.12,.91,.54],[.85,.02,.68,.43],[1.03,-.03,.26,.23]],black,torso);
 plate([[-.77,-.54],[.77,-.54],[.91,.26],[.4,.91],[-.4,.91],[-.91,.26]],.35,.15,steel,torso,.075);
 for(const side of [-1,1]){plate([[side*.12,-.52],[side*.67,-.50],[side*.78,.17],[side*.46,.73],[side*.22,.80]],.47,.13,silver,torso,.07);
 tube([[side*.19,.58,-.42],[side*.30,.62,.13],[side*.36,.52,.63]],.025,bronze,torso);}
 for(let i=0;i<4;i++)box(0,-.31+i*.13,.94,.4-i*.025,.065,.11,bronze,torso);
 box(0,.22,.90,.45,.68,.18,silver,torso);
 ell(0,.18,1.02,.18,.26,.10,black,torso);ring(0,.18,1.09,.145,.045,bronze,torso);
 ell(0,.18,1.16,.105,.145,.085,red,torso);
 for(let i=0;i<3;i++)box(0,.55-i*.081,.98,.23-i*.028,.033,.045,black,torso);
 for(const side of [-1,1]){const brow=box(side*.28,.22,.98,.12,.55,.17,bronze,torso);brow.rotation.z=-side*.20;
  tube([[side*.43,.48,.89],[side*.51,.13,1.02],[side*.44,-.20,.89]],.055,silver,torso);
  for(let i=0;i<3;i++)box(side*(.43+i*.065),-.24,.90-i*.045,.055,.13,.07,bronze,torso);}
 box(0,-.08,1.05,.32,.11,.10,black,torso);
 // Four piston limbs, each with articulated real lower shin and toe blocks.
 for(const side of [-1,1])for(const fore of [-1,1]){
  const hip=group(side*.75,1.70,fore*.68);hip.rotation.y=side*.03;
  ell(0,0,0,.29,.28,.3,steel,hip);
  cyl(0,.01,0,.17,.17,.58,bronze,hip,14,'x');
  const upper=group(0,0,0,hip);
  bar([0,0,0],[side*.18,-.61,fore*.08],.16,black,upper);
  const armor=box(side*.10,-.30,fore*.045,.33,.56,.36,silver,upper);
  for(let i=0;i<3;i++){const rib=box(side*.10,-.13-i*.14,fore*.24,.21,.063,.07,steel,upper);rib.rotation.z=side*.2;}
  ell(side*.10,-.09,fore*.22,.045,.045,.035,bronze,upper);
  armor.rotation.z=side*.22;
  for(let j=0;j<2;j++)bar([side*.12+j*.14,-.1,-.14],[side*.2+j*.14,-.56,-.11],.043,bronze,upper);
  const knee=group(side*.18,-.61,fore*.08,upper);
  ell(0,0,0,.21,.18,.23,black,knee);cyl(0,0,0,.13,.13,.46,bronze,knee,14,'x');
  bar([0,0,0],[side*.10,-.63,fore*.06],.16,black,knee);
  const splint=box(side*.06,-.33,.04,.35,.54,.29,silver,knee);splint.rotation.z=side*.1;
  box(side*.065,-.55,.10,.41,.12,.4,bronze,knee);
  for(let i=0;i<3;i++)box(side*.065,-.22-i*.13,.20,.21,.058,.075,steel,knee);
  bar([side*.19,-.10,-.19],[side*.21,-.53,-.17],.042,bronze,knee);
  const foot=group(side*.11,-.68,fore*.05,knee);
  plate([[-.22,-.22],[.22,-.22],[.39,.22],[.31,.43],[-.31,.43],[-.39,.22]],0,.25,steel,foot,.075);
  for(const side of [-1,1]){const toeRim=box(side*.31,.11,.22,.08,.19,.31,black,foot);toeRim.rotation.z=side*.2;}
  for(let i=-1;i<=1;i++){
   const toe=plate([[i*.20-.085,.04],[i*.20+.085,.04],[i*.20+.115,.4],[i*.20-.115,.4]],.16,.07,pearl,foot,.018);
   box(i*.20,.205,.24,.036,.045,.22,bronze,foot);
  }
  legs.push({hip,upper,knee,side,fore});
 }
 for(const s of [-1,1]){
  // Oversized glowing back reactor wheels with independently moving segmented rings.
  const e=group(s*.53,.65,-.48,torso);
  cyl(0,0,0,.44,.44,.34,steel,e,24,'z');
  for(const z of [-.19,.19]){
   ring(0,0,z,.37,.064,bronze,e);
   ring(0,0,z*1.15,.28,.044,orange,e);
   cyl(0,0,z*1.25,.23,.23,.06,steel,e,18,'z');
   ring(0,0,z*1.4,.19,.019,bronze,e);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;const w=box(Math.sin(a)*.26,Math.cos(a)*.26,z*1.4,.03,.11,.03,orange,e);w.rotation.z=-a;}
  }
  const disk=group(0,0,.25,e);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   const tooth=box(Math.sin(a)*.31,Math.cos(a)*.31,0,.075,.095,.06,orange,disk);tooth.rotation.z=-a;
  }disks.push(disk);
  // The curved ivory crescent over each shoulder is larger than the eye.
  tube([[s*.57,.12,.81],[s*.73,.65,.72],[s*.98,.75,.51],[s*1.13,.62,.2]],
   .12,pearl,torso);
  tube([[s*.68,.40,.73],[s*.79,.25,.92],[s*.79,-.25,1.21]],.09,pearl,torso);
  if(t>0)for(let i=0;i<3;i++)box(s*.85,.28-i*.14,-.1,.09,.05,.55,bronze,torso);
 }
 if(t>=2){
  const sidePod=group(.74,.26,.62,torso);
  cyl(0,0,0,.22,.25,.32,black,sidePod,20,'z');ring(0,0,.19,.19,.045,bronze,sidePod);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(Math.sin(a)*.115,Math.cos(a)*.115,.21,.043,.043,.03,orange,sidePod);}
  tube([[.48,.22,.55],[.57,.31,.7],[.62,.2,.83]],.042,orange,torso);
 }
 torso.userData.animated=true;for(const {hip,upper,knee} of legs){hip.userData.animated=true;upper.userData.animated=true;knee.userData.animated=true;}disks.forEach(o=>o.userData.animated=true);
 return (time,a)=>{
  const gait=time*1.4;torso.position.y=1.59+Math.sin(gait)*.012;
  for(const l of legs){const phase=gait+(l.fore===l.side?0:Math.PI);
   l.hip.rotation.x=(.015+.035*a)*Math.sin(phase);l.upper.rotation.x=.025*Math.sin(phase);
   l.knee.rotation.x=.022*Math.cos(phase);}
  disks.forEach((v,i)=>v.rotation.z=time*(i?-1.2:1.2)*(1+a));
 };
}

function vespa(T,g,k,t){
 const {mat,group,ell,cyl,ring,bar,tube,plate,loft}=k;
 const teal=mat(0x0d9a9c,.69,.29),dark=mat(0x084d60,.83,.32),ivory=mat(t===3?0xc6c7e4:0xded8ce,.57,.27),
  gold=mat(0xb4a174,.87,.31),pearl=mat(t===3?0x9bcdda:0xe4e4d4,.74,.23),
  glass=mat(0x0d9c9a,.42,.17,0x066b73,.65),glow=mat(0x76f8e5,.2,.16,0x18abb8,1.2);
 const wings=[],tail=[];
 loft([[-1.15,.03,.10,.07],[-.77,.09,.34,.16],[-.05,.14,.5,.22],[.62,.09,.37,.19],[.91,.02,.18,.11],[1.05,0,.05,.05]],dark);
 plate([[-.47,.28],[-.22,.75],[0,1.02],[.22,.75],[.47,.28],[0,-.83]],.29,.14,teal,g,.045);
 tube([[0,.35,-.9],[0,.40,-.3],[0,.42,.3],[0,.32,.85]],.037,gold);
 // Gem-bearing head and paired metallic mandibles.
 const gem=ell(0,.26,.85,.17,.17,.17,glass);gem.rotation.z=Math.PI/4;
 tube([[-.17,.18,.66],[-.27,.04,.91],[-.17,-.015,1.2],[-.10,.11,1.11]],.07,ivory);
 tube([[.17,.18,.66],[.27,.04,.91],[.17,-.015,1.2],[.10,.11,1.11]],.07,ivory);
 for(const s of [-1,1]){
  const w=group(s*.24,.08,-.03);wings.push({w,s});
  // Membrane: scalloped trailing edge, sweeping curled tip.
  const outline=[[0,.67],[s*.67,.48],[s*1.5,.27],[s*2.23,.44],[s*2.42,.86],[s*2.5,.51],
   [s*2.29,-.03],[s*1.63,-.52],[s*.93,-.73],[s*.33,-.74],[0,-.42]];
  plate(outline,0,.085,teal,w,.043);
  tube(outline.map(([x,z])=>[x,.078,z]),.025,gold,w,28);
  // Separate nacreous lenses with tiny gold struts between them.
  for(let i=0;i<4;i++){
   const x=s*(.41+i*.48),z=.03+i*.035;
   const cell=ell(x,.082,z,.24,.073,.44-i*.055,t===3?pearl:ivory,w);
   cell.rotation.y=s*(-.22+.11*i);
   ring(x,.11,z,.10,.013,gold,w,'y');
   bar([x,.08,z+.27],[x+s*.12,.085,z-.29],.016,gold,w);
  }
  if(t>=1){
   for(let i=0;i<7;i++){
    const x=s*(.3+i*.28),z=-.48+.065*i;
    const seg=plate([[x-s*.13,z+.08],[x+s*.13,z+.08],[x+s*.17,z-.18],[x-s*.09,z-.24]],-.01,.055,glass,w,.022);
    seg.rotation.z=s*.04;
   }
  }
  if(t>=2){
   plate([[0,.56],[s*.55,.6],[s*.91,.37],[s*.42,.18],[s*.08,-.12]],.19,.09,ivory,w,.055);
   tube([[s*.07,.28,.59],[s*.45,.24,.5],[s*.83,.18,.31]],.032,gold,w);
  }
  if(t===3)for(let i=0;i<3;i++){
   // The official legendary wings extend into luminous crescent lobes.
   plate([[s*(.73+i*.38),.43+i*.08],[s*(1.2+i*.39),.88+i*.10],
    [s*(1.51+i*.30),.79+i*.13],[s*(1.66+i*.28),.37+i*.06],
    [s*(1.26+i*.35),.15],[s*(.9+i*.38),.16]],
    .14+i*.025,.07,pearl,w,.04);
  }
 }
 for(let i=0;i<7;i++){
  const parent=i?tail[i-1]:g;
  const a=group(0,0,i?-.22:-.93,parent);
  ell(0,0,-.11,.11-i*.009,.11-i*.009,.17,teal,a);
  ring(0,0,-.22,.091-i*.007,.019,gold,a);
  tail.push(a);
 }
 if(t>=2){
  ell(0,.43,-.49,.16,.15,.17,pearl);ring(0,.40,-.49,.17,.022,gold,g,'y');
  ell(0,.49,-.49,.09,.095,.1,glow);
 }
 wings.forEach(({w})=>w.userData.animated=true);tail.forEach(o=>o.userData.animated=true);
 return (time,a)=>{
  g.position.y=.14+.08*Math.sin(time*2.4);g.rotation.x=.035*Math.sin(time*1.7);
  for(const {w,s} of wings){w.rotation.z=s*(.18*Math.sin(time*3.2)+.12*a);w.rotation.x=.055*Math.cos(time*3.2);}
  tail.forEach((v,i)=>{v.rotation.y=Math.sin(time*3.3-i*.34)*.12;v.rotation.x=Math.cos(time*2.7-i*.25)*.07;});
 };
}

function corvo(T,g,k,t){
 const {mat,group,box,ell,cyl,ring,bar,tube,plate,loft,feather}=k;
 const black=mat(0x171923,.83,.44),steel=mat(0x4a4653,.81,.36),edge=mat(0x716f7a,.78,.33),
  bronze=mat(0x8d6640,.76,.34),purple=mat(0x692ea1,.36,.19,0x7a18f9,1.1),
  green=mat(0x72e246,.24,.2,0x4fdc0e,1.4),blue=mat(0x288bea,.37,.23,0x1c71ff,1.2);
 const body=group(0,.69,0),wings=[],crown=[];
 loft([[-1.05,.0,.1,.13],[-.73,.05,.47,.36],[-.1,.17,.58,.51],
  [.36,.17,.6,.42],[.77,.16,.32,.22],[1.1,.03,.11,.1]],black,body);
 // Dark peaked beak built as three-faced sculpted plates, not a flattened decal.
 plate([[-.38,.52],[-.17,1.1],[0,1.46],[.17,1.1],[.38,.52],
  [.15,.32],[-.15,.32]],.32,.21,steel,body,.055);
 plate([[-.32,.47],[-.08,1.18],[0,1.29],[.02,.47]],.51,.055,edge,body,.026);
 plate([[.32,.47],[.08,1.18],[0,1.29],[-.02,.47]],.51,.055,steel,body,.026);
 for(const s of [-1,1]){
  const w=group(s*.49,.23,-.06,body);
  ell(s*.18,.07,.12,.35,.3,.31,black,w);
  const shoulder=feather(s*.19,.24,.28,1.16,.66,.16,s*.75,steel,w);shoulder.rotation.z=s*.19;
  // Multiple staggered overlapping rows create the reference crow's bowed wings.
  for(let row=0;row<3;row++)for(let j=0;j<4;j++){
   const len=.91+j*.19+(row===0?.35:0),width=.33+(row===0?.10:0);
   const p=feather(s*(.18+j*.29+row*.07),.17-row*.10-j*.019,
    .30-j*.23-row*.06,len,width,.105,s*(.75+j*.15),
    row===0?edge:row===1?steel:black,w,.11);
   p.rotation.z=s*(.25+j*.11);p.rotation.x=-.27-row*.11;
   if(t>0&&row===1)bar([0,.07,-.24],[.04,.07,-len*.72],.018,bronze,p);
  }
  if(t>=2){
   const slash=feather(s*1.06,.04,-.32,1.52,.31,.115,s*.93,edge,w);slash.rotation.z=s*.25;
   tube([[0,.08,-.1],[.01,.09,-.45],[.025,.085,-.95],[.055,.05,-1.35]],.028,blue,slash);
  }
  wings.push({w,s});
  // Unequal shoulder sensors: violet crescent on left; green trinity on right.
  const sensor=group(s*.56,.29,.72,body);
  cyl(0,0,0,.24,.27,.35,black,sensor,18,'z');ring(0,0,.2,.25,.055,steel,sensor);
  if(s<0){ring(0,0,.24,.15,.045,purple,sensor,'z',Math.PI*1.35).rotation.z=.53;ell(0,0,.25,.115,.12,.07,purple,sensor);}
  else for(let j=0;j<3;j++){const a=j*2*Math.PI/3;ell(Math.sin(a)*.085,Math.cos(a)*.085,.24,.045,.048,.04,green,sensor);}
  if(t>=1){
   const horn=feather(s*.22,.46,.14,.57,.17,.10,s*2.7,bronze,body,.12);horn.rotation.x=.8;
  }
  // Two small tucked segmented claws below the body.
  const foot=group(s*.29,-.23,.28,body);
  bar([0,0,0],[0,-.32,.17],.09,steel,foot);
  for(let i=-1;i<=1;i++)tube([[i*.08,-.28,.15],[i*.09,-.36,.28],[i*.12,-.28,.40]],.043,edge,foot);
 }
 for(let i=0;i<4;i++)feather(0,.34-i*.09,-.38-i*.17,.76,.48-i*.07,.10,0,i%2?black:steel,body);
 if(t===3){
  for(let i=-2;i<=2;i++){
   const f=feather(i*.27,.51,-.54,.98,.42,.12,-i*.35,i%2?steel:black,body);
   f.rotation.x=.85;crown.push(f);
   tube([[0,.07,-.2],[.02,.08,-.57],[.05,.08,-.86]],.021,i%2?blue:purple,f);
  }
 }
 body.userData.animated=true;wings.forEach(({w})=>w.userData.animated=true);crown.forEach(o=>o.userData.animated=true);
 return (time,a)=>{
  body.position.y=.69+.08*Math.sin(time*2.2);body.rotation.x=.02*Math.cos(time*2.2);
  for(const {w,s} of wings){w.rotation.z=s*(-.40+.20*Math.sin(time*3.4)+a*.15);w.rotation.y=s*.08*Math.cos(time*3.4);}
  crown.forEach((x,i)=>x.rotation.x=.85+.12*Math.sin(time*2.2+i*.3)+a*.15);
 };
}

function falco(T,g,k,t){
 const {mat,group,box,ell,cyl,ring,bar,tube,plate,loft,feather}=k;
 const teal=mat(0x264d52,.8,.35),dark=mat(0x1a2b33,.78,.43),bronze=mat(0x9e7855,.87,.34),
  bright=mat(0xc4ae91,.8,.37),red=mat(0xe92825,.26,.22,0xc91d16,1.4),
  cyan=mat(0x8ef0ef,.22,.18,0x23a8bc,1.3),orange=mat(0xebb258,.34,.23,0xcb691c,.8);
 const body=group(0,t===1?1.35:.75,0),wings=[],legs=[];
 loft([[-.95,0,.14,.15],[-.62,.06,.43,.35],[-.13,.12,.62,.53],
  [.36,.13,.5,.4],[.71,.20,.26,.23],[.89,.1,.08,.08]],teal,body);
 // Sculpted avian helmet with bronze beak and opposing luminous eye strip.
 ell(0,.46,.25,.32,.29,.35,teal,body);
 plate([[-.27,.47],[-.13,.88],[0,1.05],[.14,.88],[.27,.47],[0,.36]],.4,.12,bright,body,.05);
 for(const s of [-1,1]){
  bar([s*.08,.61,.69],[s*.23,.58,.55],.038,orange,body);
  const w=group(s*.45,.28,-.1,body);
  cyl(s*.08,.02,.02,.27,.27,.25,bronze,w,20,'x');
  for(let j=0;j<3;j++){
   const f=feather(s*(.21+j*.32),.16-j*.065,.47-j*.15,.95+j*.14,.55,.14,s*(.90+j*.12),teal,w,.17);
   f.rotation.z=s*(.18+j*.08);f.rotation.x=-.24;bar([0,.09,-.1],[.03,.09,-.6],.026,bright,f);
  }
  tube([[s*.04,.17,.2],[s*.27,.36,.1],[s*.58,.38,-.02],[s*.9,.13,-.3]],.095,bronze,w);
  if(t>=2){
   const panel=plate([[s*.08,-.03],[s*.62,.08],[s*1.28,-.38],[s*1.34,-.91],
    [s*.74,-.7],[s*.27,-.33]],-.17,.10,bright,w,.065);
   for(let j=0;j<3;j++)bar([s*(.29+j*.17),-.08,-.25-j*.14],[s*(.78+j*.13),-.08,-.46-j*.11],.038,dark,w);
  }
  wings.push({w,s});
  const sensor=group(s*.48,.05,.76,body);
  cyl(0,0,0,.19,.19,.23,bronze,sensor,18,'z');ring(0,0,.14,.154,.027,bright,sensor);
  ell(0,0,.17,.111,.111,.073,red,sensor);
  const leg=group(s*.35,-.36,.13,body);
  ell(0,0,0,.26,.31,.25,teal,leg);
  const knee=group(0,t===1?-.39:-.20,.08,leg);
  bar([0,.12,0],[0,-.28,.13],.10,bronze,knee);
  ell(0,-.22,.11,.14,.14,.16,bright,knee);
  for(let j=-1;j<=1;j++)tube([[j*.11,-.27,.1],[j*.16,-.37,.23],[j*.16,-.28,.38]],.062,bronze,knee);
  legs.push({leg,knee,s});
  // Round rear ring assemblies remain visible in the approved reverse angle.
  const rear=group(s*.45,.1,-.62,body);cyl(0,0,0,.19,.22,.24,bronze,rear,18,'z');
  cyl(0,0,-.16,.15,.15,.05,dark,rear,16,'z');
  box(0,0,-.195,.13,.027,.026,orange,rear);
 }
 for(let i=0;i<4;i++)plate([[-(.28-i*.04),-.18-i*.16],[.28-i*.04,-.18-i*.16],
  [.20-i*.035,-.49-i*.16],[0,-.61-i*.15],[-.20+i*.035,-.49-i*.16]],.36-i*.035,.09,teal,body);
 let rotor=null;
 if(t===3){
  rotor=group(0,.02,.76,body);ring(0,0,0,.31,.07,bronze,rotor);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;const v=plate([[0,0],[.10,.08],[.25,.04],[.15,-.08]],0,.085,bronze,rotor,.04);
   v.rotation.x=Math.PI/2;v.rotation.z=a;v.position.set(Math.cos(a)*.14,Math.sin(a)*.14,.08);}
  ell(0,0,.11,.105,.105,.085,cyan,rotor);
 }else{ring(0,.03,.78,.18,.05,bronze,body);ell(0,.03,.82,.12,.13,.08,cyan,body);}
 const baseline=body.position.y;body.userData.animated=true;wings.forEach(({w})=>w.userData.animated=true);
 legs.forEach(({leg,knee})=>{leg.userData.animated=true;knee.userData.animated=true;});if(rotor)rotor.userData.animated=true;
 return (time,a)=>{
  body.position.y=baseline+(t===1?.035:.09)*Math.sin(time*2.5);
  for(const {w,s} of wings){w.rotation.z=s*(-.30+.16*Math.sin(time*2.4)+.13*a);w.rotation.y=s*.08*Math.cos(time*2.4);}
  for(const {leg,knee,s} of legs){leg.rotation.x=.07*Math.sin(time*2+s);knee.rotation.x=.11*Math.cos(time*2+s);}
  if(rotor)rotor.rotation.z=time*.8;
 };
}

function manta(T,g,k,t){
 const {mat,group,box,ell,cyl,ring,bar,tube,plate,loft}=k;
 const blueSteel=mat(t===3?0x9aa9bc:0x364a61,.86,t===3?.23:.38),
  dark=mat(0x212b38,.82,.45),steel=mat(0x7e8797,.87,.31),
  copper=mat(0xc17a46,.85,.33),teal=mat(0x40c5c1,.43,.22,0x04adae,1.2),
  green=mat(0x69dd47,.3,.2,0x31c31f,1.22),purple=mat(0x772cdc,.33,.2,0x7223f9,1.3),
  amber=mat(0xfeb55c,.34,.2,0xe18820,1);
 const wings=[],coilRotors=[],tail=[];
 loft([[-1.13,.06,.15,.1],[-.78,.13,.68,.31],[-.13,.22,.87,.43],[.55,.14,.83,.36],
  [.88,.10,.51,.2],[1.1,.02,.16,.08]],dark);
 // Overlapping central shell scales with wide oblique copper traces.
 for(let i=0;i<4;i++){
  const z=.57-i*.43,y=[.45,.61,.55,.42][i],w=.66-i*.045;
  plate([[-w,z+.32],[w,z+.32],[w+.05,z-.10],[w*.73,z-.23],
   [0,z-.30],[-w*.73,z-.23],[-w-.05,z-.10]],y,.16,blueSteel,g,.07);
  tube([[-w+.04,y+.13,z+.2],[0,y+.17,z+.28],[w-.04,y+.13,z+.2]],.018,copper);
 }
 for(const s of [-1,1]){
  const w=group(s*.61,.07,-.04);wings.push({w,s});
  plate([[0,.78],[s*.5,.61],[s*1.06,.47],[s*1.40,.13],[s*1.52,-.18],[s*1.61,-.63],
   [s*1.13,-.44],[s*.81,-.4],[s*.29,-.64],[0,-.38]],0,.23,blueSteel,w,.075);
  tube([[0,.17,.69],[s*.59,.14,.55],[s*1.2,.13,.34],[s*1.49,.08,-.28],[s*1.6,.04,-.58]],.027,copper,w);
  for(let i=0;i<3;i++){bar([s*(.34+i*.25),.17,.37-i*.07],[s*(.56+i*.27),.17,-.30-i*.08],.025,steel,w);
   ell(s*(.36+i*.26),.20,.34-i*.07,.045,.026,.045,copper,w);}
  const pod=group(s*.66,-.12,.63);
  cyl(0,0,0,.24,.26,.43,dark,pod,18,'z');ring(0,0,.24,.23,.046,copper,pod);
  if(s===1){
   ring(0,0,.27,.16,.034,green,pod);ell(0,0,.29,.12,.12,.085,green,pod);
   for(let i=0;i<3;i++)ring(0,0,-.06+i*.1,.235,.027,copper,pod);
  }else{
   for(let j=0;j<3;j++)box((j-1)*.082,.02,.25,.035,.225,.06,purple,pod);
  }
  ell(s*.36,-.05,.98,.09,.043,.045,amber);
  const shoulder=group(s*.74,.38,-.47);
  cyl(0,0,0,.22,.24,.31,dark,shoulder,18,'x');
  for(let j=0;j<(t>=2?4:2);j++){
   ring(s*(j*.12-.1),0,0,.22+j*.008,.045,t>=2&&j%2?teal:steel,shoulder,'x');
  }
  if(t>=2){
   const spin=ring(0,0,0,.18,.031,teal,shoulder,'x');spin.userData.animated=true;coilRotors.push(spin);
   tube([[s*.66,.31,-.16],[s*.78,.25,.24],[s*.9,.08,.55]],.035,copper);
  }
 }
 // Short segmented spinal tail is visible clearly in rear official view.
 for(let i=0;i<5;i++){
  const parent=i?tail[i-1]:g;
  const seg=group(0,0,i?-.22:-1.03,parent);
  plate([[-.19+i*.02,.06],[.19-i*.02,.06],[.135-i*.012,-.21],
   [0,-.28],[-.135+i*.012,-.21]],0,.17,blueSteel,seg,.045);
  ring(0,0,-.18,.11-i*.011,.02,copper,seg);
  tail.push(seg);
 }
 wings.forEach(({w})=>w.userData.animated=true);tail.forEach(o=>o.userData.animated=true);
 return (time,a)=>{
  g.position.y=.14+.07*Math.sin(time*2.1);g.rotation.x=.035*Math.sin(time*1.35);
  for(const {w,s} of wings)w.rotation.z=s*(-.19+.15*Math.sin(time*2.8)+.08*a);
  for(const [i,c] of coilRotors.entries()){c.rotation.x=time*(1+i*.4);}
  tail.forEach((seg,i)=>{seg.rotation.y=.065*Math.sin(time*2.6-i*.4);seg.rotation.x=.045*Math.cos(time*2-i*.3);});
 };
}

// Batch immutable sibling objects by PBR material while preserving all articulated
// child groups and the few meshes whose transform is animated directly.
function collapseStaticGroups(THREE,root){
 for(const child of [...root.children]){
  if(child.isMesh)continue;
  collapseStaticGroups(THREE,child);
  if(child.userData.animated)continue;
  child.updateMatrix();
  for(const item of [...child.children]){
   item.updateMatrix();const local=new THREE.Matrix4().multiplyMatrices(child.matrix,item.matrix);
   local.decompose(item.position,item.quaternion,item.scale);root.add(item);
  }
  root.remove(child);
 }
}
function batchStaticMeshes(THREE,root){
 for(const child of [...root.children])if(!child.isMesh)batchStaticMeshes(THREE,child);
 const buckets=new Map();
 for(const o of [...root.children])if(o.isMesh&&!o.userData.animated&&!Array.isArray(o.material)&&!o.children.length){
  if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(o);
 }
 for(const [material,objects] of buckets){
  if(objects.length<2)continue;
  const positions=[],normals=[],indices=[];
  for(const o of objects){
   o.updateMatrix();
   const tmp=o.geometry.clone().applyMatrix4(o.matrix);
   const pos=tmp.getAttribute('position'),norm=tmp.getAttribute('normal'),base=positions.length/3;
   for(let i=0;i<pos.count;i++){positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));normals.push(norm.getX(i),norm.getY(i),norm.getZ(i));}
   if(tmp.index)for(let i=0;i<tmp.index.count;i++)indices.push(base+tmp.index.getX(i));
   else for(let i=0;i<pos.count;i++)indices.push(base+i);
   tmp.dispose();o.geometry.dispose();root.remove(o);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geo.setIndex(indices);
  geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
}
const BUILDERS={N00:voltillery,C01:lince,C02:vespa,C03:corvo,R01:falco,R02:manta};
export function createMotherA(THREE,id,rarity){
 const build=BUILDERS[id];if(!build)return null;
 const group=new THREE.Group();group.name='mother3d-'+id+'-'+rarity;
 const t=tierOf(rarity),k=kit(THREE,group),tick=build(THREE,group,k,t);
 collapseStaticGroups(THREE,group);batchStaticMeshes(THREE,group);
 return {group,update(timeSeconds,activityIntensity=0){tick(Number(timeSeconds)||0,clamp(Number(activityIntensity)||0,0,1));},
  dispose(){
   const gs=new Set(),ms=new Set();group.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);}});
   gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());group.clear();
  }};
}
