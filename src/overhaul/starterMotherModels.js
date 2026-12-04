import {starterMotherDefinition} from './starterMotherData.js';

// Original fictional ground-machine geometry. +Z front, +Y up. The group
// never yaws or pitches itself; battlefield orientation stays with its owner.
const PI=Math.PI,TAU=PI*2;
function factory(T,id){
 const group=new T.Group();group.name='Starter Mother '+id;group.userData.starterMotherId=id;
 const body=new T.Group();body.name='Articulated machine';group.add(body);
 const materials=new Set(),geometries=new Set(),animated=[],moving=new Set();
 const own=g=>{geometries.add(g);return g;};
 function mat(name,color,metalness=.82,roughness=.26,extra={}){
  const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.38,clearcoatRoughness:.21,envMapIntensity:1.35,side:T.DoubleSide,...extra});m.name=name;materials.add(m);return m;
 }
 const glow=(name,color,power=1.6)=>mat(name,color,.10,.34,{emissive:color,emissiveIntensity:power,toneMapped:false,clearcoat:.12});
 const boxG=own(new T.BoxGeometry(1,1,1)),sphereG=own(new T.SphereGeometry(1,20,12)),icoG=own(new T.IcosahedronGeometry(1,0)),octG=own(new T.OctahedronGeometry(1,0)),cylG=own(new T.CylinderGeometry(1,1,1,16,1)),taperG=own(new T.CylinderGeometry(.74,1,1,10,1));
 function mesh(g,m,p=body){const o=new T.Mesh(g,m);p.add(o);o.castShadow=true;o.receiveShadow=true;return o;}
 function ell(x,y,z,sx,sy,sz,m,p=body,g=sphereG){
  const o=mesh(g,m,p);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
 }
 function box(x,y,z,w,h,d,m,p=body){return ell(x,y,z,w,h,d,m,p,boxG);}
 function part(p=body,x=0,y=0,z=0,name='articulation',dynamic=false){const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);if(dynamic)moving.add(o);return o;}
 function disc(x,y,z,r,d,m,p=body,axis='z',segments=16){
  const g=segments===16?cylG:own(new T.CylinderGeometry(1,1,1,segments,1)),o=ell(x,y,z,r,d,r,m,p,g);
  if(axis==='z')o.rotation.x=PI/2;else if(axis==='x')o.rotation.z=PI/2;return o;
 }
 function link(a,b,r,m,p=body,taper=false,r2=r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(taper?taperG:cylG,m,p);
  o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());o.scale.set(r,v.length(),r2);return o;
 }
 function ring(x,y,z,r,tube,m,p=body,plane='xy',arc=TAU,start=0){
  const o=mesh(own(new T.TorusGeometry(r,tube,8,Math.max(10,Math.ceil(42*arc/TAU)),arc)),m,p);
  o.position.set(x,y,z);if(plane==='xz')o.rotation.x=PI/2;else if(plane==='yz')o.rotation.y=PI/2;o.rotation.z=start;return o;
 }
 function tube(points,r,m,p=body,closed=false){const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),closed,'centripetal');return mesh(own(new T.TubeGeometry(curve,Math.max(7,points.length*5),r,7,closed)),m,p);}
 function bevel(w,h,d,corner,m,x,y,z,p=body){
  const c=Math.min(corner,w*.22,h*.22),hw=w*.5,hh=h*.5,S=new T.Shape();
  [[-hw+c,-hh],[hw-c,-hh],[hw,-hh+c],[hw,hh-c],[hw-c,hh],[-hw+c,hh],[-hw,hh-c],[-hw,-hh+c]].forEach((v,i)=>i?S.lineTo(...v):S.moveTo(...v));S.closePath();
  const b=Math.min(c*.28,d*.19),g=own(new T.ExtrudeGeometry(S,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:1,steps:1}));g.translate(0,0,-(d-2*b)*.5);
  const o=mesh(g,m,p);o.position.set(x,y,z);return o;
 }
 // Closed convex armor tile with raised face and solid chamfered depth.
 function tile(vertices,depth,m,p=body,axis=[0,-1,0],ridge=.035){
  const q=vertices.map(a=>new T.Vector3(...a)),n=q.length,center=q.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/n);
  const d=new T.Vector3(...axis).normalize().multiplyScalar(depth),c=center.clone().addScaledVector(d,-ridge/Math.max(depth,.0001)),back=q.map(v=>v.clone().add(d)),pos=[],idx=[];
  for(const v of [...q,c,...back])pos.push(v.x,v.y,v.z);
  for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n,i,n+1+i,n+1+j,i,n+1+j,j);}
  for(let i=1;i<n-1;i++)idx.push(n+1,n+1+i+1,n+1+i);
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const flat=own(g.toNonIndexed());flat.computeVertexNormals();return mesh(flat,m,p);
 }
 function rim(vertices,r,m,p=body){return tube(vertices,r,m,p,true);}
 function bolt(x,y,z,m,p=body,axis='z',r=.045){return disc(x,y,z,r,.043,m,p,axis,6);}
 function jewel(x,y,z,s,m,p=body){return ell(x,y,z,s,s*1.28,s,m,p,octG);}
 function edgePanel(vertices,mat,edge,p=body,axis=[0,-1,0],depth=.09){tile(vertices,depth,mat,p,axis,.035);rim(vertices,.017,edge,p);}
 // Batch static geometry by two-sided PBR material; animated subgroups are
 // compacted independently so we preserve articulation without hundreds of calls.
 function compact(root){
  const groups=new Map();root.updateWorldMatrix(true,true);
  const inv=new T.Matrix4().copy(root.matrixWorld).invert();
  const walk=o=>{
   if(o!==root&&moving.has(o))return;
   if(o.isMesh&&!Array.isArray(o.material)&&!o.material.transparent){
    if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o);
   }
   for(const c of o.children)walk(c);
  };walk(root);
  for(const [m,items] of groups){
   if(items.length<2)continue;
   const positions=[],normals=[];
   for(const o of items){
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    const pos=g.attributes.position,nor=g.attributes.normal;
    const mx=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx),P=new T.Vector3(),N=new T.Vector3();
    for(let i=0;i<pos.count;i++){
     P.fromBufferAttribute(pos,i).applyMatrix4(mx);N.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();positions.push(P.x,P.y,P.z);normals.push(N.x,N.y,N.z);
    }
    if(g!==o.geometry)g.dispose();
    o.removeFromParent();
   }
   const merged=own(new T.BufferGeometry());merged.setAttribute('position',new T.Float32BufferAttribute(positions,3));merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3));merged.computeBoundingSphere();mesh(merged,m,root);
  }
 }
 function done(idle=null){
  for(const p of moving)compact(p);compact(body);
  function update(t=0,intensity=0){t=Number.isFinite(t)?t:0;intensity=Math.max(0,Math.min(1,Number(intensity)||0));animated.forEach(fn=>fn(t,intensity));idle?.(t,intensity);}
  update(0,0);return {group,body,update,dispose(){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
 }
 return {T,group,body,mat,glow,mesh,ell,box,part,disc,link,ring,tube,bevel,tile,rim,bolt,jewel,edgePanel,animated,done,icoG,octG};
}

// S01 — Ember Vantage. Low six-roller crawler, red ceramic armor flanks,
// angular furnace face and staggered cooling fins. Entirely original silhouette.
function ember(T){
 const W=factory(T,'S01'),{body,mat,glow,ell,box,part,disc,link,ring,tube,bevel,tile,rim,bolt,jewel,edgePanel,animated,done}=W;
 const graphite=mat('Graphite undercarriage',0x171b21,.82,.33),steel=mat('Machined dark steel',0x424b52,.93,.22),silver=mat('Brushed warm titanium',0xb5b5ae,.9,.27),
 red=mat('Red ceramic armor',0x822e23,.62,.30),copper=mat('Copper ceramic bevel',0x9b5634,.89,.25),orange=glow('Amber furnace seams',0xff7b22,1.9),core=glow('Cinder crystal',0xffb534,2.9),rubber=mat('Carbon tread pads',0x24282b,.21,.65);
 bevel(2.44,.66,2.82,.18,graphite,0,.38,0);
 bevel(2.20,.42,3.10,.18,steel,0,.77,.12);
 // Four shaped front plates surround the visible orange furnace.
 const prow=[[-1.12,.95,.98],[-.83,1.14,1.28],[0,1.04,1.82],[.83,1.14,1.28],[1.12,.95,.98],[.75,.76,1.63],[-.75,.76,1.63]];
 tile(prow,.15,red,body,[0,-1,0],.07);rim(prow,.031,copper);
 for(const s of [-1,1]){
  const wing=[[s*.9,1.09,1.14],[s*1.39,.91,.78],[s*1.36,.80,-1.33],[s*.86,1.36,-.99],[s*.65,1.44,.15]];
  edgePanel(wing,red,copper,body,[0,-1,0],.14);
  for(let i=0;i<3;i++){
   const z=-.9+i*.65;edgePanel([[s*.98,1.27,z-.25],[s*1.40,.97,z-.25],[s*1.40,.97,z+.22],[s*.96,1.28,z+.22]],i===1?steel:red,copper,body,[0,-1,0],.065);
   bolt(s*1.37,.96,z,silver,body,'y',.043);
   tube([[s*.94,1.27,z-.14],[s*1.13,1.15,z-.10],[s*1.29,1.03,z-.07]],.019,orange);
  }
 }
 // Stabilized track assembly: individually shaped rollers and actual tread pads.
 for(const s of [-1,1]){
  const x=s*1.43;bevel(.42,.62,2.76,.13,graphite,x,.35,0);
  for(let i=0;i<3;i++){
   const z=-1.10+i*1.10,rot=part(body,x,.38,z,'track roller',true);
   disc(0,0,0,.335,.34,rubber,rot,'x',18);disc(s*.19,0,0,.28,.11,steel,rot,'x',14);disc(s*.255,0,0,.14,.07,copper,rot,'x',8);
   for(let k=0;k<6;k++){const a=k*TAU/6;bolt(s*.272,Math.sin(a)*.21,Math.cos(a)*.21,silver,rot,'x',.032);}
   animated.push((t,a)=>{rot.rotation.x=t*(.045+a*1.7)*s;});
  }
  for(let i=0;i<18;i++){
   const z=-1.25+i*(2.50/17);bevel(.49,.079,.125,.025,rubber,x,.065,z);bevel(.49,.079,.125,.025,steel,x,.70,z);
  }
  for(const sg of [-1,1])for(let i=1;i<=7;i++){
   const a=i*PI/8,cy=.38+Math.cos(a)*.335,cz=sg*(1.22+Math.sin(a)*.335);
   const pad=box(x,cy,cz,.49,.08,.13,rubber);pad.rotation.x=sg*a;
  }
  // Angular protective side rail with recessed glow.
  box(x+s*.20,.77,0,.11,.16,2.58,copper);
  tube([[x+s*.26,.74,-1.25],[x+s*.26,.74,0],[x+s*.26,.74,1.25]],.020,orange);
 }
 // Hexagonal amber front energy face recessed in titanium housing.
 disc(0,.79,1.64,.49,.25,steel,body,'z',6);disc(0,.79,1.81,.40,.13,copper,body,'z',6);disc(0,.79,1.895,.325,.075,graphite,body,'z',6);
 const furnace=part(body,0,.79,1.95,'crystal furnace',true);jewel(0,0,0,.24,core,furnace);ring(0,0,.08,.285,.028,orange,furnace,'xy');
 animated.push((t,a)=>{furnace.rotation.z=t*.19;core.emissiveIntensity=2.2+.25*Math.sin(t*2.1)+a*1.3;});
 for(const s of [-1,1]){
  bevel(.48,.16,.26,.04,steel,s*.64,.76,1.73);box(s*.64,.77,1.89,.34,.065,.025,orange);bolt(s*.83,.79,1.87,silver);
 }
 // Raised, layered furnace-back housing and staggered rear thermal fins.
 bevel(1.42,.60,1.75,.24,red,0,1.19,-.31);
 bevel(1.16,.25,1.48,.18,steel,0,1.62,-.32);
 const top=[[0,1.77,.43],[-.48,1.73,.13],[-.58,1.71,-.64],[-.38,1.96,-1.16],[.38,1.96,-1.16],[.58,1.71,-.64],[.48,1.73,.13]];
 edgePanel(top,graphite,copper,body,[0,-1,0],.06);
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const z=-1.10+i*.28;
   const fin=bevel(.18,.40,.16,.035,i%2?red:steel,s*.53,1.52+i*.022,z);fin.rotation.z=s*.33;
   box(s*.53,1.65+i*.022,z+.075,.095,.16,.025,orange);
  }
  disc(s*.51,.77,-1.54,.37,.20,steel,body,'z',12);disc(s*.51,.77,-1.68,.28,.075,graphite,body,'z',12);
  const fan=part(body,s*.51,.77,-1.74,'thermal vent',true);
  ring(0,0,0,.245,.032,copper,fan,'xy');disc(0,0,-.025,.09,.05,orange,fan);
  for(let k=0;k<8;k++){const a=k*TAU/8;const blade=bevel(.07,.15,.035,.02,orange,Math.sin(a)*.16,Math.cos(a)*.16,0,fan);blade.rotation.z=-a+.24;}
  animated.push((t,a)=>fan.rotation.z=s*t*(.25+a*1.8));
 }
 return done((t,a)=>{body.position.y=Math.sin(t*2)*.012+a*.015*Math.sin(t*11);orange.emissiveIntensity=1.75+.15*Math.sin(t*2.3)+a*1.1;});
}

// S02 — Frost Aegis. Heavy hexagonal walking bastion, white ceramic armor,
// blue ice shields and a suspended crystalline crown; six ground legs.
function frost(T){
 const W=factory(T,'S02'),{body,mat,glow,ell,box,part,disc,link,ring,tube,bevel,tile,rim,bolt,jewel,edgePanel,animated,done}=W;
 const navy=mat('Midnight cobalt frame',0x203044,.86,.34),titanium=mat('Pearl titanium',0xc1d4dc,.87,.22),blue=mat('Blue ceramic armor',0x5083a3,.68,.24),silver=mat('Cold milled aluminum',0x92a8b4,.94,.24),
 teal=glow('Glacial conduits',0x58dce9,1.75),white=glow('Ice crystal light',0xc5f8ff,1.4),glass=mat('Frosted prism',0x80d0e8,.32,.16,{iridescence:.65,iridescenceIOR:1.4,clearcoat:1});
 disc(0,.74,0,1.27,.51,navy,body,'y',6);disc(0,1.05,0,1.41,.22,silver,body,'y',6);disc(0,1.24,0,1.35,.18,blue,body,'y',6);
 // Six broad, layered armor petals converge around the crown.
 for(let i=0;i<6;i++){
  const a=i*TAU/6,at=(r,y,off)=>[Math.sin(a+off)*r,y,Math.cos(a+off)*r];
  const pts=[at(.64,1.55,-.46),at(.64,1.55,.46),at(1.35,1.26,.48),at(1.60,.97,.27),at(1.60,.97,-.27),at(1.35,1.26,-.48)];
  edgePanel(pts,i%2?titanium:blue,silver,body,[0,-1,0],.16);
  tube([at(.78,1.54,0),at(1.16,1.42,0),at(1.47,1.15,0)],.028,teal);
  for(const sg of [-1,1]){const b=at(1.25,1.30,sg*.30);bolt(...b,navy,body,'y',.045);}
 }
 // Symmetric independent leg articulations, sturdy feet with plated toes.
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const z=-.96+i*.96,g=part(body,s*1.0,.79,z,'Glacial walking leg',true);
  disc(0,0,0,.24,.27,navy,g,'x',12);disc(s*.17,0,0,.19,.08,silver,g,'x',12);
  link([s*.07,0,0],[s*.58,-.11,.04],.19,navy,g,false,.15);
  const panel=bevel(.60,.30,.43,.08,titanium,s*.32,-.04,.04,g);panel.rotation.z=s*.13;
  link([s*.52,-.08,.03],[s*.77,-.58,.17],.17,blue,g,true);
  link([s*.35,-.04,-.14],[s*.65,-.49,.02],.07,silver,g);
  const foot=bevel(.53,.25,.66,.11,navy,s*.77,-.69,.24,g);
  bevel(.50,.13,.61,.065,titanium,s*.77,-.53,.27,g);
  box(s*.77,-.50,.60,.32,.055,.05,teal,g);
  animated.push((t,a)=>{g.rotation.z=s*(Math.sin(t*2.6+i*1.05)*.013+Math.sin(t*6+i*1.5)*a*.09);});
 }
 // Main forward shield face, no flat sprite: concentric solid polygons.
 const face=[[-.76,1.36,1.19],[.76,1.36,1.19],[1.11,1.04,1.48],[.72,.58,1.63],[0,.40,1.66],[-.72,.58,1.63],[-1.11,1.04,1.48]];
 tile(face,.18,titanium,body,[0,0,-1],.10);rim(face,.027,silver);
 disc(0,.96,1.60,.42,.16,navy,body,'z',6);disc(0,.96,1.72,.34,.09,teal,body,'z',6);jewel(0,.96,1.82,.23,glass);
 for(const s of [-1,1])tube([[s*.37,1.20,1.52],[s*.62,1.02,1.57],[s*.40,.73,1.65]],.028,teal);
 // Suspended crown over a six-lobed base; visible from front and rear.
 disc(0,1.56,-.10,.61,.18,silver,body,'y',12);disc(0,1.69,-.10,.52,.16,navy,body,'y',12);
 const crown=part(body,0,2.14,-.10,'Frost prism crown',true);
 ring(0,0,0,.57,.045,silver,crown,'xy');ring(0,0,0,.50,.020,teal,crown,'yz');
 const crystal=part(crown,0,0,0,'levitating prism',true);jewel(0,0,0,.36,glass,crystal);jewel(0,0,.01,.16,white,crystal);
 for(let i=0;i<4;i++){const a=i*PI/2;const node=jewel(Math.sin(a)*.57,Math.cos(a)*.57,0,.065,teal,crown);node.rotation.z=a;}
 animated.push((t,a)=>{crown.rotation.y=t*.15;crystal.rotation.y=-t*.42;crystal.position.y=.035*Math.sin(t*1.9);});
 // Broad rear coolant opening and blue ribbed armor fins.
 bevel(1.34,.54,.28,.15,navy,0,.90,-1.40);bevel(1.14,.43,.10,.11,silver,0,.90,-1.59);
 for(let i=-3;i<=3;i++)box(i*.14,.90,-1.665,.075,.29,.045,teal);
 for(const s of [-1,1]){disc(s*.84,.86,-1.25,.25,.16,silver,body,'z');disc(s*.84,.86,-1.37,.16,.08,navy);ring(s*.84,.86,-1.44,.13,.023,teal);}
 return done((t,a)=>{body.position.y=.012*Math.sin(t*1.6);teal.emissiveIntensity=1.6+.12*Math.sin(t*2)+a*.6;});
}

// S03 — Tide Harrier. Double-hull amphibious roller machine: independent
// rounded ceramic pontoons, central water-cycle impeller, split rear vanes.
function tide(T){
 const W=factory(T,'S03'),{body,mat,glow,ell,box,part,disc,link,ring,tube,bevel,tile,rim,bolt,jewel,edgePanel,animated,done}=W;
 const deep=mat('Petrol-blue alloy frame',0x244856,.87,.31),pearl=mat('Ivory ceramic hull',0xc7d9d5,.73,.25),teal=mat('Teal anodized plating',0x247d80,.82,.23),silver=mat('Brushed aluminum ribs',0xa1b3b4,.92,.22),dark=mat('Carbon composite joints',0x171f2a,.55,.41);
 const cyan=glow('Hydro conduits',0x54f9e3,1.5),water=mat('Deep-sea prism',0x23aeb4,.28,.14,{iridescence:.7,clearcoat:1,emissive:0x13756c,emissiveIntensity:.55});
 bevel(1.72,.47,2.43,.17,deep,0,.52,0);
 bevel(1.25,.68,1.89,.16,pearl,0,1.04,-.17);
 // Twin independent convex pontoons, machined rib sections and roller feet.
 for(const s of [-1,1]){
  const pod=part(body,s*1.12,0,0,'amphibious pod',true);
  ell(0,.75,0,.58,.52,1.43,deep,pod);
  ell(0,.96,.05,.59,.45,1.35,pearl,pod);
  // Layered large longitudinal armor segments follow the rounded volume.
  for(let i=0;i<5;i++){
   const z=-1.06+i*.52,w=.50-Math.abs(i-2)*.045;
   const pts=[[-w,.97,z-.235],[-w*.65,1.24,z-.25],[w*.65,1.24,z-.25],[w,.97,z-.235],[w,.94,z+.235],[w*.66,1.23,z+.25],[-w*.66,1.23,z+.25],[-w,.94,z+.235]];
   tile(pts,.07,i===2?teal:pearl,pod,[0,-1,0],.045);
   tube([[-w*.96,.99,z-.25],[-w*.62,1.25,z-.25],[w*.62,1.25,z-.25],[w*.96,.99,z-.25]],.020,silver,pod);
  }
  const stripe=[[s*.51,.91,-1.17],[s*.59,.87,-.73],[s*.59,.87,.79],[s*.37,.96,1.22],[s*.44,.78,1.15],[s*.59,.69,.69],[s*.59,.69,-.79]];
  edgePanel(stripe,teal,silver,pod,[-s,0,0],.06);
  tube([[s*.594,.84,-.91],[s*.594,.84,0],[s*.594,.84,.91]],.024,cyan,pod);
  disc(0,.74,1.34,.25,.12,silver,pod,'z',12);disc(0,.74,1.43,.16,.08,water,pod,'z',12);
  disc(0,.74,-1.36,.27,.11,silver,pod,'z',12);disc(0,.74,-1.44,.17,.08,deep,pod);ring(0,.74,-1.49,.15,.024,cyan,pod);
  for(let i=0;i<2;i++){
   const z=-.78+i*1.56,arm=part(pod,s*.45,.50,z,'Pontoon roller arm',true);
   link([0,0,0],[s*.17,-.21,0],.11,silver,arm);
   const wheel=part(arm,s*.17,-.21,0,'ceramic roller',true);
   disc(0,0,0,.29,.23,dark,wheel,'x',18);disc(s*.13,0,0,.235,.07,silver,wheel,'x',14);disc(s*.18,0,0,.12,.05,teal,wheel,'x',8);
   for(let k=0;k<6;k++){const a=k*TAU/6;bolt(s*.20,Math.sin(a)*.18,Math.cos(a)*.18,pearl,wheel,'x',.026);}
   animated.push((t,a)=>{wheel.rotation.x=s*t*(.06+a*1.9);arm.rotation.z=s*.045*Math.sin(t*2+i*.9)*a;});
  }
  animated.push((t,a)=>{pod.rotation.z=s*(.012*Math.sin(t*1.6)+.025*a*Math.sin(t*3.2));});
 }
 // Central rounded flow chamber with cyan impeller, not a generic circle.
 ell(0,1.02,.68,.66,.60,.88,teal);
 disc(0,.95,1.28,.56,.28,deep,body,'z',16);disc(0,.95,1.49,.48,.12,silver,body,'z',16);
 ring(0,.95,1.58,.40,.036,cyan);disc(0,.95,1.57,.36,.06,deep);
 const wheel=part(body,0,.95,1.63,'Hydro-cycle impeller',true);
 disc(0,0,.03,.125,.12,silver,wheel);jewel(0,0,.12,.085,water,wheel);
 for(let i=0;i<9;i++){
  const a=i*TAU/9,P=(r,off,z)=>[Math.sin(a+off)*r,Math.cos(a+off)*r,z];
  const v=[P(.12,-.10,.035),P(.19,.28,.065),P(.355,.20,.035),P(.36,-.17,.025),P(.23,-.29,.039)];
  tile(v,.045,teal,wheel,[0,0,-1],.025);tube([v[0],v[1],v[2]],.014,silver,wheel);
 }
 animated.push((t,a)=>{wheel.rotation.z=t*(.36+a*2.8);});
 // Swept central bridge plate, tiny front aqua windows and split rear gills.
 const bridge=[[-.53,1.34,-.62],[.53,1.34,-.62],[.58,1.54,-.15],[.36,1.63,.40],[0,1.68,.61],[-.36,1.63,.40],[-.58,1.54,-.15]];
 edgePanel(bridge,pearl,silver,body,[0,-1,0],.12);
 for(const s of [-1,1]){
  const win=[[s*.08,1.63,.58],[s*.32,1.60,.42],[s*.42,1.44,.25],[s*.09,1.51,.35]];
  tile(win,.04,water,body,[0,-1,0],.01);rim(win,.014,cyan);
  const rear=[[s*.22,1.20,-.85],[s*.55,1.30,-1.28],[s*.95,1.14,-1.49],[s*.82,.86,-1.35],[s*.35,.80,-1.09]];
  edgePanel(rear,teal,silver,body,[0,-1,0],.09);
  for(let i=0;i<3;i++){const z=-.95-i*.13;box(s*(.38+i*.12),1.17-i*.035,z,.22,.065,.05,cyan);}
 }
 disc(0,.83,-1.25,.38,.26,deep,body,'z',12);ring(0,.83,-1.42,.28,.041,silver);disc(0,.83,-1.46,.23,.07,teal);
 for(let i=0;i<8;i++){const a=i*TAU/8;const vane=box(Math.sin(a)*.14,.83+Math.cos(a)*.14,-1.51,.046,.16,.025,cyan);vane.rotation.z=-a;}
 return done((t,a)=>{body.position.y=.018*Math.sin(t*1.4);cyan.emissiveIntensity=1.4+.15*Math.sin(t*2.1)+a*.9;});
}

export function createStarterMotherModel(THREE,id,rarity='Comune'){
 if(!starterMotherDefinition(id)||![0,'Comune','Common','common'].includes(rarity))return null;
 if(id==='S01')return ember(THREE);
 if(id==='S02')return frost(THREE);
 if(id==='S03')return tide(THREE);
 return null;
}
