// Original modular support fusion meshes, mounted on the primary model's real 3D chassis.
// Fusion pairs and their progression are presentation inputs; no engine mutation.
export const FUSION_3D_IDS=Object.freeze(['N00','C01','C02','C03','C04','R01','R02','E01','E03','L01','L02','L03','L04']);
const spec={
 N00:{name:'Risanestro',ability:'regeneration',col:0x00dffa,hull:0x475c88,kind:'hover',mount:.65,wide:.30,length:.31},
 C01:{name:'Eliovetro',ability:'last-shield',col:0xff7818,hull:0x966120,kind:'ground',mount:.64,wide:.33,length:.37},
 C02:{name:'Prisma Silente',ability:'trap-silence',col:0x14dafa,hull:0x324d92,kind:'legged',mount:.36,wide:.23,length:.29},
 C03:{name:'Cartasonda',ability:'extra-draw',col:0xc155ff,hull:0x53346e,kind:'bird',mount:.50,wide:.18,length:.32},
 C04:{name:'Falce',ability:'terrain-half',col:0x16f2a7,hull:0x3d7666,kind:'legged',mount:.38,wide:.21,length:.32},
 R01:{name:'Binaria',ability:'weapon-double',col:0x42d7ff,hull:0x596672,kind:'ground',mount:.51,wide:.40,length:.37},
 R02:{name:'Relè Ionico',ability:'energy-discount',col:0xff9224,hull:0x475f83,kind:'ground',mount:.61,wide:.36,length:.36},
 E01:{name:'Scudo Nebuloso',ability:'terrain-immunity',col:0x6bebff,hull:0x87a3ba,kind:'ground',mount:.58,wide:.33,length:.37},
 E03:{name:'Fenice',ability:'death-energy',col:0xff4b13,hull:0x91632e,kind:'bird',mount:.45,wide:.18,length:.32},
 L01:{name:'Eclisse',ability:'sacrifice',col:0xffda79,hull:0x9a803c,kind:'ground',mount:.44,wide:.31,length:.35},
 L02:{name:'Spina Gravitazionale',ability:'reactive-poison',col:0xd569ff,hull:0x654581,kind:'legged',mount:.28,wide:.26,length:.34},
 L03:{name:'Titano',ability:'death-storm',col:0x5eb5ff,hull:0x68564b,kind:'ground',mount:.57,wide:.37,length:.36},
 L04:{name:'Arca Condensatrice',ability:'capacitor',col:0x2ffaf1,hull:0x608486,kind:'hover',mount:.69,wide:.32,length:.29}
};
export const FUSION_3D_DESIGNS=Object.freeze(Object.fromEntries(Object.entries(spec).map(([k,v])=>[k,Object.freeze(v)])));
const norm=id=>String(id||'').replace(/^support-model-/i,'').toUpperCase();
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const TAU=2*Math.PI;
function kit(T,da,db){
 const body=new T.Group(),mats=new Set(),geo=new Set(),glow=[],motion=[],stages=[],mat=(color,metalness=.82,roughness=.31,em=null,power=0,channel='secondary')=>{
  const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.28,clearcoatRoughness:.27,envMapIntensity:1.12,...(em?{emissive:em,emissiveIntensity:power,toneMapped:false}:{})});mats.add(m);if(em)glow.push({m,power,channel});return m;
 };
 const steel=mat(0x8eabb8),dark=mat(0x233641,.86,.36),trim=mat(0xb69860,.86,.26),aHull=mat(da.hull,.83,.32),bHull=mat(db.hull,.78,.29);
 const aGlow=mat(new T.Color(da.col).multiplyScalar(.36),.22,.28,da.col,1.1,'primary'),bGlow=mat(new T.Color(db.col).multiplyScalar(.32),.26,.28,db.col,1.15,'secondary');
 const bright=mat(new T.Color(db.col).lerp(new T.Color(0xaac9dd),.45),.62,.26,db.col,.22,'secondary');
 const vec=a=>a.isVector3?a:new T.Vector3(...a),own=g=>(geo.add(g),g),sphereG=own(new T.SphereGeometry(1,14,10)),rodG=own(new T.CylinderGeometry(1,1,1,12,1)),coneG=own(new T.CylinderGeometry(.06,1,1,12,1)),oct=own(new T.OctahedronGeometry(1,0));
 const mesh=(g,m,pos=[0,0,0],scale=[1,1,1],p=body)=>{const o=new T.Mesh(g,m);o.position.copy(vec(pos));o.scale.copy(vec(scale));p.add(o);return o;};
 const ell=(p,s,m,par)=>mesh(sphereG,m,p,s,par),crystal=(p,s,m,par)=>mesh(oct,m,p,s,par);
 const axis=(a,b,r,m,par=body,taper=false)=>{a=vec(a);b=vec(b);const d=b.clone().sub(a);const o=mesh(taper?coneG:rodG,m,a.clone().lerp(b,.5),[r,d.length(),r],par);o.quaternion.setFromUnitVectors(vec([0,1,0]),d.normalize());return o;};
 const ring=(p,r,w,m,par=body,normal=[0,0,1],arc=TAU)=>{const o=mesh(own(new T.TorusGeometry(r,w,8,Math.max(10,Math.round(42*arc/TAU)),arc)),m,p,[1,1,1],par);o.quaternion.setFromUnitVectors(vec([0,0,1]),vec(normal).normalize());return o;};
 const cable=(points,r,m,par=body)=>{const c=new T.CatmullRomCurve3(points.map(vec));return mesh(own(new T.TubeGeometry(c,Math.max(10,points.length*4),r,7)),m,[0,0,0],[1,1,1],par);};
 // Sculpted beveled dimensional plates with a raised central spine.
 const blade=(p,w,h,depth,m,rotation=[0,0,0],par=body)=>{
  const coords=[[-w*.52,.04*h],[-w*.31,.45*h],[0,.57*h],[w*.31,.45*h],[w*.52,.04*h],[0,-h*.63]],verts=[],ix=[];
  for(const [mul,z] of [[1,-depth*.5],[.96,depth*.14],[.72,depth*.51]])for(const [a,b] of coords)verts.push(a*mul,b*mul,z);
  const n=coords.length;verts.push(0,0,depth*.87);
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(i,n+i,j,j,n+i,n+j,n+i,2*n+i,n+j,n+j,2*n+i,2*n+j,2*n+i,3*n,2*n+j);}
  for(let i=1;i<n-1;i++)ix.push(0,i,i+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);const non=own(g.toNonIndexed());g.dispose();non.computeVertexNormals();const o=mesh(non,m,p,[1,1,1],par);o.rotation.set(...rotation);return o;
 };
 const curved=(pts,depth,m,p,par=body,rot=[0,0,0])=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=own(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,steps:1,curveSegments:3}));g.translate(0,0,-depth*.5);const o=mesh(g,m,p,[1,1,1],par);o.rotation.set(...rot);return o;};
 const pivot=(pos,fn,par=body)=>{const g=new T.Group();g.position.copy(vec(pos));par.add(g);motion.push({g,fn});return g;};
 const stage=(pos,offset,par=body,delay=.1)=>{const g=new T.Group();g.position.copy(vec(pos));par.add(g);stages.push({g,end:vec(pos).clone(),offset:vec(offset).clone(),delay});return g;};
 const special=new Set();
 function instances(par){
  // Merge by material within articulated chunks; preserve per-stage transforms.
  par.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(par.matrixWorld).invert(),map=new Map();
  par.traverse(o=>{if(!o.isMesh)return;for(let p=o.parent;p&&p!==par;p=p.parent)if(special.has(p))return;const arr=map.get(o.material)||[];arr.push(o);map.set(o.material,arr)});
  for(const [m,os] of map){if(os.length<2)continue;const pos=[],nor=[],ids=[];let base=0;
   for(const o of os){const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)),a=g.attributes.position,b=g.attributes.normal;for(let i=0;i<a.array.length;i++)pos.push(a.array[i]);for(let i=0;i<b.array.length;i++)nor.push(b.array[i]);if(g.index){for(let i=0;i<g.index.count;i++)ids.push(base+g.index.getX(i))}else{for(let i=0;i<a.count;i++)ids.push(base+i);}
    base+=a.count;g.dispose();o.removeFromParent();}
   const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ids);par.add(new T.Mesh(g,m));
  }
 }
 function compile(){for(const {g} of stages)special.add(g);for(const {g} of motion)special.add(g);instances(body);for(const g of special)instances(g);}
 return{body,mat,steel,dark,trim,aHull,bHull,aGlow,bGlow,bright,ell,crystal,axis,ring,cable,blade,curved,pivot,stage,compile,
 update(t,a,b,p){for(const {g,fn} of motion)fn(g,t,a,b);for(const {g,end,offset,delay} of stages){const f=smooth((p-delay)/(1-delay));g.visible=p>delay*.72;g.position.copy(end).addScaledVector(offset,1-f);g.scale.setScalar(.23+.77*f);}
 for(const {m,power,channel} of glow)m.emissiveIntensity=power*(.82+.18*Math.sin(t*3.7+(channel==='primary'?0:1.9))+(channel==='primary'?a:b)*2);}
 ,dispose(){geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());}};
}
// Each donor contributes characteristic mechanical organs rather than a second body.
// All feature modules are closed 3D geometry, rear details included.
function donor(T,id,k,anchor,scale,spread,same){
 const {body,mat,steel,dark,trim,aHull,bHull,aGlow,bGlow,bright,ell,crystal,axis,ring,cable,blade,curved,pivot,stage}=k;
 const root=stage(anchor,[0,.65,0],body,.31);root.scale.setScalar(1);
 const module=new T.Group();root.add(module);module.scale.set(spread*scale,scale,scale);
 const sgn=[-1,1],V=(x,y,z)=>new T.Vector3(x,y,z);
 const orange=()=>mat(0x9f4918,.56,.28,0xff881e,1.0);
 const blue=()=>mat(0x175c8d,.55,.24,0x20adff,1.15);
 const feather=(p,s,rot,parent,m=bHull)=>{blade(p,.21*s,.66*s,.085*s,m,rot,parent);blade([p[0],p[1],p[2]+.046*s],.09*s,.51*s,.03*s,bright,rot,parent)};
 const coil=(p,r=.25,n=5,parent=module)=>{ell(p,[r*.67,r*.92,r*.78],dark,parent);for(let i=0;i<n;i++)ring([p[0],p[1]-.19+i*.095,p[2]],r,.023,bGlow,parent,[0,1,0]);};
 switch(id){
 case 'N00':{
  // Risanestro's characteristic silver dome, diamond lens, turbine and flexible healing strands.
  ell([0,.12,0],[.48,.31,.48],bHull,module);ring([0,.04,0],.45,.035,steel,module,[0,1,0]);ring([0,-.01,0],.43,.024,bGlow,module,[0,1,0]);
  for(let i=0;i<6;i++){const a=i*TAU/6;cable([[0,.43,0],[.25*Math.sin(a),.37,.25*Math.cos(a)],[.45*Math.sin(a),.09,.45*Math.cos(a)]],.019,trim,module);}
  crystal([0,.19,.43],[.115,.20,.065],bGlow,module);ring([0,.14,-.42],.17,.029,steel,module);ring([0,.14,-.46],.11,.022,bGlow,module);
  for(const s of sgn)for(let j=0;j<2;j++){const x=s*(.24+j*.18),z=j?.22:-.17,arm=pivot([x,.0,z],(o,t)=>{o.rotation.z=.09*s*Math.sin(t*2.7+j);},module);
   cable([[0,0,0],[s*.05,-.24,.04],[s*.15,-.42,.10],[s*.22,-.57,.17]],.043,steel,arm);ring([s*.10,-.35,.08],.048,.012,trim,arm,[0,1,0]);ell([s*.22,-.58,.17],[.047,.087,.04],bGlow,arm);
  }break;
 }
 case 'C01':{
  // Pangolin's interlocking amber armor wraps the existing primary chassis.
  for(let row=0;row<5;row++)for(let n=-2;n<=2;n++){
   const z=.53-row*.25,x=n*.18,y=.12+.30*Math.sqrt(Math.max(.04,1-(x/.56)**2-(z/.69)**2));
   const normal=V(x/.56,y-.06,z/.72).normalize(),p=V(x,y,z),base=blade(p,.27,.34,.05,bGlow,[-Math.PI/2,0,0],module);
   base.quaternion.setFromUnitVectors(V(0,0,1),normal);const q=p.clone().addScaledVector(normal,.032),sh=blade(q,.24,.31,.105,bHull,[0,0,0],module);sh.quaternion.copy(base.quaternion);
  }
  for(const s of sgn)blade([s*.48,.01,-.1],.35,.55,.13,trim,[0,s*Math.PI/2,0],module);
  break;
 }
 case 'C02':{
  // Pair of swept claws and a genuine floating geometric prism.
  const p=pivot([0,.52,0],(o,t)=>{o.rotation.y=t*.72;o.position.y=.52+.04*Math.sin(t*2.6);},module);crystal([0,0,0],[.13,.33,.13],bGlow,p);ring([0,0,0],.30,.012,bGlow,p,[.3,1,0]);
  for(const s of sgn){const horn=pivot([s*.25,.02,.12],(o,t,a,b)=>{o.rotation.z=s*(.04*Math.sin(t*1.9)+.12*b);},module),
   shape=[[0,.05],[s*.29,.17],[s*.42,.44],[s*.40,.71],[s*.21,.91],[s*.13,.96],[s*.22,.71],[s*.19,.50],[s*.10,.36],[-s*.03,.34]];
   curved(shape,.12,bHull,[0,0,0],horn);curved(shape,.037,bGlow,[0,0,.085],horn);curved(shape,.037,bright,[0,0,-.075],horn);ell([0,0,0],[.12,.12,.12],steel,horn);}
  break;
 }
 case 'C03':{
  // Mechanical raven wings, individually layered pointed feathers, and scout emblems.
  for(const s of sgn){const w=pivot([s*.27,.06,-.12],(o,t,a,b)=>{o.rotation.z=s*(.16+.08*Math.sin(t*2.3)+.10*b);},module);
   ell([s*.19,.07,0],[.29,.13,.12],dark,w);
   for(let i=0;i<8;i++){const f=i/7;feather([s*(.22+.10*i),.14+.24*f,.025-.04*f],.94+.21*f,[.10,0,s*(.28+.44*f)],w,i%2?bHull:trim);}
   for(let i=0;i<5;i++){const f=i/5;feather([s*(.17+.12*i),.25+.27*f,.11],.58,[0,0,s*.34],w,bHull);}
  }
  const cards=pivot([0,-.21,.28],(o,t)=>{o.rotation.x=.08*Math.sin(t*2.0);},module);
  for(let i=0;i<3;i++){const x=(i-1)*.16,sh=[[-.11,.16],[.11,.16],[.11,-.20],[-.11,-.20]];curved(sh,.027,bHull,[x,-.09,.02*i],cards,[0,0,(i-1)*.15]);crystal([x,-.09,.04+i*.02],[.048,.091,.015],bGlow,cards);}
  break;
 }
 case 'C04':{
  // Mantis raptorial crescent arms with actual moving hinge and two swept dorsal fins.
  for(const s of sgn){const o=pivot([s*.38,-.08,.28],(g,t,a,b)=>{g.rotation.z=s*(.07*Math.sin(t*2.1)+.19*b);},module);
   axis([0,0,0],[s*.20,.05,.24],.075,steel,o);ell([s*.20,.05,.24],[.10,.10,.10],dark,o);
   const shape=[[0,.14],[s*.13,.11],[s*.18,-.12],[s*.08,-.50],[-s*.06,-.69],[-s*.02,-.27]];
   curved(shape,.11,bHull,[s*.20,.02,.28],o);cable([[s*.24,.12,.34],[s*.36,-.10,.34],[s*.30,-.32,.34],[s*.14,-.60,.33]],.018,bGlow,o);
   const w=pivot([s*.14,.22,-.21],(g,t)=>{g.rotation.z=s*(.18+.07*Math.sin(t*3.8));},module);
   curved([[0,0],[s*.44,.23],[s*.80,.19],[s*.98,.03],[s*.47,-.11]],.035,bHull,[0,0,0],w,[.35,0,s*.33]);cable([[0,0,.04],[s*.45,.11,.05],[s*.83,.10,.04]],.016,bGlow,w);
  }break;
 }
 case 'R01':{
  // Binary paired shoulder cells: actual ring rotor geometry and independent blue/amber cores.
  const om=orange();
  for(const s of sgn){const em=s===-1?bGlow:om,p=stage([0,0,0],[s*.4,.35,0],module,.48),x=s*.35;ell([x,.06,0],[.29,.16,.31],dark,p);ell([x,.35,0],[.235,.32,.29],bHull,p);
   for(let i=0;i<3;i++)ring([x,.16+i*.17,0],.22,.026,em,p,[0,1,0]);for(const z of [-.28,.28]){
    ring([x,.34,z],.23,.04,trim,p);ring([x,.34,z*1.12],.175,.025,em,p);ell([x,.34,z*1.18],[.13,.13,.042],em,p);
    const rotor=pivot([x,.34,z*1.20],(o,t,a,b)=>{o.rotation.z=s*t*(1.1+b*1.8);},p);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;axis([Math.cos(a)*.06,Math.sin(a)*.06,0],[Math.cos(a+.25)*.17,Math.sin(a+.25)*.17,0],.014,steel,rotor);}
   }
  }break;
 }
 case 'R02':{
  // Ion wolf spine with copper cooling ribs and two dorsal accumulator columns.
  for(let j=0;j<6;j++){const z=.49-j*.19,y=.18+.10*Math.sin(j/5*Math.PI);blade([0,y,z],.55,.30,.09,bHull,[-Math.PI/2,0,0],module);cable([[-.25,y-.04,z],[-.14,y+.11,z],[0,y+.14,z],[.14,y+.11,z],[.25,y-.04,z]],.043,bGlow,module);}
  for(const s of sgn){coil([s*.37,.20,-.03],.15,5,module);ell([s*.37,.41,-.03],[.13,.11,.15],trim,module);}
  break;
 }
 case 'E01':{
  // Ice turtle's crown of irregular crystalline defense armor.
  ell([0,.04,0],[.54,.24,.57],bHull,module);ring([0,.13,0],.50,.022,bGlow,module,[0,1,0]);
  for(let i=0;i<9;i++){const a=i*TAU/9,r=.39+.06*Math.sin(i*3.1),h=.29+.20*((i*7)%5)/4,o=crystal([Math.cos(a)*r,.21+h*.42,Math.sin(a)*r],[.12,h,.13],i%2?bright:bGlow,module);
   o.rotation.z=.34*Math.cos(a);o.rotation.x=.35*Math.sin(a);blade([Math.cos(a)*.43,.08,Math.sin(a)*.43],.25,.33,.08,steel,[-.9,a,0],module);}
  crystal([0,.42,0],[.15,.30,.16],bGlow,module);break;
 }
 case 'E03':{
  // Phoenix paired flame-colored layered plume metal, plus a fiery reactor.
  const om=orange();ell([0,.19,.12],[.23,.20,.20],dark,module);crystal([0,.20,.31],[.12,.19,.10],om,module);
  for(const s of sgn){const p=pivot([s*.20,.12,-.05],(g,t,a,b)=>{g.rotation.z=s*(.28+.10*Math.sin(t*2.9)+.18*b);},module);
   for(let i=0;i<7;i++){const f=i/6;feather([s*(.17+.14*i),.25+.36*f,-.03],.83+.25*f,[.16,0,s*(.18+.55*f)],p,i%2?bHull:trim);}
   for(let j=0;j<4;j++)feather([s*(.10+j*.15),.14+j*.07,.09],.54,[0,0,s*.42],p,om);
  }break;
 }
 case 'L01':{
  // Eclipsing disc housed between articulated antlers and gold branches.
  const sun=pivot([0,.52,.03],(o,t)=>{o.rotation.y=.2*Math.sin(t*1.4);},module);ell([0,0,0],[.22,.22,.052],dark,sun);ring([0,0,0],.26,.036,bGlow,sun);ring([0,0,-.04],.31,.018,trim,sun);
  for(const s of sgn){const p=pivot([s*.23,.0,.05],(o,t)=>{o.rotation.z=s*.035*Math.sin(t*1.9);},module);const pts=[[0,0,0],[s*.22,.23,-.02],[s*.35,.51,0],[s*.21,.88,.08]];cable(pts,.059,trim,p);for(let i=1;i<=2;i++)axis(pts[i],[pts[i][0]+s*.22,pts[i][1]+.21,pts[i][2]+.04],.041,bHull,p,true);axis(pts[2],pts[3],.048,trim,p,true);}
  break;
 }
 case 'L02':{
  // Scorpion tail arches from the dorsal socket; individual segments and violet stinger.
  const p=pivot([.13,.15,-.48],(o,t,a,b)=>{o.rotation.y=.30+.16*Math.sin(t*1.8)+.14*b;o.rotation.z=-.12;},module),pts=[[0,0,0],[0,.14,-.20],[0,.40,-.32],[0,.68,-.27],[0,.87,-.04],[0,.90,.25],[0,.76,.42]];
  for(let i=0;i<pts.length-1;i++){const r=.13-i*.011;axis(pts[i],pts[i+1],r,bHull,p);ell(pts[i],[r*1.15,r*1.15,r*1.18],dark,p);ring(pts[i],r*.95,.018,bGlow,p,[0,1,0]);}
  axis(pts.at(-2),[0,.65,.46],.11,trim,p,true);crystal([0,.65,.46],[.068,.16,.065],bGlow,p);
  for(const s of sgn){const q=pivot([s*.36,.05,.20],(o,t,a,b)=>{o.rotation.y=s*(.08*Math.sin(t*2)+.20*b);},module);axis([0,0,0],[s*.19,0,.17],.10,bHull,q);cable([[s*.19,0,.17],[s*.30,.04,.32],[s*.24,.02,.44]],.065,trim,q);axis([s*.19,0,.17],[s*.03,.01,.40],.056,bHull,q,true);}
  break;
 }
 case 'L03':{
  // Mammoth bronze basalt plates and curved tusks; articulated downward forepart.
  for(const s of sgn){const o=stage([s*.39,0,.30],[s*.4,.15,.2],module,.42);ell([0,.12,0],[.23,.25,.26],bHull,o);blade([0,.20,.16],.38,.43,.13,trim,[0,s*.22,0],o);cable([[0,.08,.12],[s*.14,-.20,.28],[s*.24,-.24,.47],[s*.28,-.08,.65]],.065,trim,o);axis([s*.24,-.24,.47],[s*.28,-.08,.70],.064,steel,o,true);crystal([0,.12,.28],[.074,.095,.04],bGlow,o);}
  const trunk=pivot([0,.05,.43],(o,t)=>{o.rotation.z=.09*Math.sin(t*1.8);},module);
  cable([[0,0,0],[0,-.18,.06],[0,-.36,.15],[0,-.40,.30]],.096,bHull,trunk);for(let i=0;i<4;i++)ring([0,-.07-i*.10,.03+i*.06],.10,.019,trim,trunk,[0,1,0]);
  break;
 }
 case 'L04':{
  // Three charged condenser pods and segmented articulated octopus cables.
  for(let i=0;i<3;i++){const a=-.68+i*.68,x=(i-1)*.32,z=-.09+Math.abs(i-1)*.08,p=stage([x,.09,z],[x,.35,-.3],module,.44);
   ell([0,.17,0],[.20,.30,.20],dark,p);ring([0,.16,0],.20,.027,bGlow,p,[0,1,0]);ring([0,.34,0],.17,.022,trim,p,[0,1,0]);crystal([0,.38,0],[.11,.17,.11],bGlow,p);
  }
  for(const s of sgn)for(let j=0;j<3;j++){const d=pivot([s*(.29+.06*j),-.02,-.26+j*.23],(o,t)=>{o.rotation.z=s*.12*Math.sin(t*2.1+j);},module);
   const points=[[0,0,0],[s*.15,-.14,.05],[s*.24,-.32,.12],[s*.25,-.49,.29],[s*.17,-.56,.38]];
   cable(points,.056,bHull,d);for(let i=1;i<4;i++)ring(points[i],.06,.012,trim,d,[0,1,0]);ell(points.at(-1),[.05,.075,.045],bGlow,d);}
  break;
 }
 }
 if(same){
  // Same-model ordered pair is still a genuine fusion, not the unchanged L.
  for(const s of sgn){const p=[s*.56,.08,-.28];ell(p,[.13,.17,.18],trim,module);ring([p[0],p[1],p[2]-.15],.11,.023,bGlow,module);crystal([p[0],p[1],p[2]-.20],[.06,.09,.04],aGlow,module);}
 }
 return root;
}
/**
 * createSupport: (Three,id,rarity) => approved support model ({group,update,dispose})
 * progress=1 is the resting completed fusion. A real battle fusion event may set
 * progress from 0..1 over its existing animation; this module never fuses units.
 */
export function createFusion3D(T,primaryId,secondaryId,createSupport,options={}){
 const a=norm(primaryId),b=norm(secondaryId),A=spec[a],B=spec[b];
 if(!A||!B||typeof createSupport!=='function')return null;
 const primary=createSupport(T,a,'Leggendaria');if(!primary?.group)return null;
 const group=new T.Group(),chassis=new T.Group();group.name='Fused '+A.name+' / '+B.name;group.add(chassis);chassis.add(primary.group);
 primary.update?.(0,0);group.updateWorldMatrix(true,true);
 const raw=new T.Box3().setFromObject(primary.group),size=raw.getSize(new T.Vector3()),center=raw.getCenter(new T.Vector3()),factor=2.85/Math.max(.001,size.x,size.y,size.z);
 if(!Number.isFinite(factor)){primary.dispose?.();return null;}
 // Preserve the primary's anatomy. A secondary chassis coupling modifies its
 // proportions continuously; rails and body plates dock onto actual hull bounds.
 primary.group.scale.multiplyScalar(factor);
 primary.group.position.addScaledVector(center,-factor);
 const scaled=size.clone().multiplyScalar(factor),y=-scaled.y/2+scaled.y*A.mount,xRad=Math.max(.30,scaled.x*(A.kind==='ground'?Math.min(.46,A.wide+.05):A.kind==='hover'?A.wide+.055:A.wide)),zRad=Math.max(.29,scaled.z*A.length);
 const k=kit(T,A,B);group.add(k.body);
 const {steel,dark,trim,aHull,bHull,aGlow,bGlow,body,ell,axis,ring,blade,cable,crystal,stage,pivot}=k;
 // Junction geometry is adapted to the primary body rather than using one
 // universal backpack. Bird/legged bodies use narrower saddle and a broad fork.
 const kind=A.kind,sideScale=B.kind==='bird'?1.13:B.kind==='ground'?1.06:1.02;
 const hatY=y+(kind==='ground'?.19:kind==='hover'?.21:.16);
 const saddle=stage([0,hatY,0],[0,.57,0],body,.10);
 ell([0,-.04,0],[xRad*.76,.13,zRad*.82],dark,saddle);
 blade([0,.075,0],xRad*1.03,zRad*1.41,.13,aHull,[-Math.PI/2,0,0],saddle);
 blade([0,.139,0],xRad*.61,zRad*.97,.10,bHull,[-Math.PI/2,0,0],saddle);
 // Mechanical lateral hooks slide in and become part of the frame.
 for(const s of [-1,1]){
  const x=s*xRad*.76,rail=stage([x,y,0],[s*.55,.16,0],body,.17);
  ell([0,0,0],[.16,.14,zRad*.72],dark,rail);for(const dir of [-1,1]){
   const z=dir*zRad*.56;
   blade([0,.035,z],.30,.36,.11,steel,[-.85,s*.32,dir*.12],rail);
   axis([0,.02,z],[-s*xRad*.47,.18,z*.76],.08,trim,rail);
   cable([[.05*s,0,z],[.15*s,-.17,z*.81],[-s*.035,-.28,z*.48]],.046,dir===1?aGlow:bGlow,rail);
  }
  blade([s*.08,-.13,0],.30,zRad*.86,.105,bHull,[0,s*Math.PI/2,0],rail);
  // Two distinct emitter color channels, visible front and back, never labels.
  for(const dir of [-1,1]){const tip=[0,.03,dir*(zRad*.73)];ring(tip,.106,.025,trim,rail);ell(tip,[.071,.071,.052],s===-1?aGlow:bGlow,rail);crystal([tip[0],tip[1]+.035,tip[2]+dir*.045],[.047,.081,.045],s===-1?aGlow:bGlow,rail);}
 }
 const dockingHeight=hatY+(kind==='bird'?.12:.14);
 const donorScale=Math.max(.62,Math.min(1.15,(scaled.x*.30+scaled.z*.26+.26)));
 const shellDonor=b==='C01';
 const shellPrimary=['N00','C01','E01'].includes(a);
 const moduleAnchor=[0,shellDonor&&shellPrimary?Math.max(dockingHeight,scaled.y*.5-.31):dockingHeight,-zRad*.17];
 const spread=shellDonor&&shellPrimary?1.44:kind==='bird'?1.18:kind==='ground'?1.06:1;
 donor(T,b,k,moduleAnchor,donorScale,spread,a===b);
 // A solar shell is also wrapped into the primary's lateral hull, so the
 // amber scales remain legible even when its dorsal crest hides part of it.
 if(shellDonor)for(const s of [-1,1]){
  const g=stage([s*xRad*.92,y+.06,-zRad*.18],[s*.44,.27,0],body,.35);
  for(let j=0;j<3;j++){const off=-zRad*.48+j*zRad*.44;blade([0,.12,off],.33,.42,.08,bGlow,[0,s*Math.PI/2,0],g);blade([s*.036,.14,off],.29,.37,.13,bHull,[0,s*Math.PI/2,0],g);}
 }
 k.compile();
 // Pair-specific dimensions depend on both ingredients and physical chassis.
 // Primary and secondary abilities may pulse independently, including identical IDs.
 let transform=clamp(options.progress??1),pIntensity=0,sIntensity=0;
 const sx=sideScale+(a===b?.045:0),sy=B.kind==='ground'?1.04:B.kind==='hover'?1.075:1.025,sz=B.kind==='bird'?1.03:B.kind==='ground'?1.08:1.045;
 function update(t,activity=0){
  t=Number.isFinite(Number(t))?Number(t):0;
  const isObj=activity&&typeof activity==='object',p=clamp(isObj?(activity.primary??pIntensity):Math.max(pIntensity,activity)),s=clamp(isObj?(activity.secondary??sIntensity):Math.max(sIntensity,activity));
  const f=smooth(transform);chassis.scale.set(lerp(1,sx,f),lerp(1,sy,f),lerp(1,sz,f));
  primary.update?.(t,p);
  // Short formation response while pieces lock onto the primary, without a
  // separate second ship, unrelated projectile or unearned gameplay state.
  k.update(t,p,s,transform);
  k.body.rotation.z=(1-f)*.06*Math.sin(t*8);
  k.body.position.y=.018*Math.sin(t*2.1);
 }
 update(0);
 return {group,primaryId:a,secondaryId:b,fusionKey:a+'>'+b,
  abilityChannels:[A.ability,B.ability],update,
  setTransformation(p){transform=clamp(p);},
  setAbilityIntensity(p,s){pIntensity=clamp(p);sIntensity=clamp(s);},
  dispose(){primary.dispose?.();k.dispose();}
 };
}
