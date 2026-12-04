// Approved fictional support-machine reconstructions, actual volumetric PBR geometry.
// No battle decisions; movement and active emissive response are presentation only.
const TAU=Math.PI*2;
const rarityRank=s=>{s=String(s||'').toLowerCase();return /legend|leggend/.test(s)?3:/epic|epic[ao]/.test(s)?2:/rar/.test(s)?1:0;};
function toolkit(T,rarity){
 const rank=rarityRank(rarity),group=new T.Group(),body=new T.Group(),G=new Set(),M=[],moves=[],active=[];
 group.add(body);let seed=0;
 const own=g=>(G.add(g),g);
 const v=(x,y,z)=>new T.Vector3(x,y,z),V=a=>Array.isArray(a)?v(...a):a;
 const gold=rank>=3?0xb7914c:rank===2?0x8a7160:0x60788b;
 const metal=(color,metalness=.77,roughness=.32)=>{const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.26,clearcoatRoughness:.29,envMapIntensity:1.22});M.push(m);return m;};
 const light=(color,strength=1.0)=>{const m=new T.MeshPhysicalMaterial({color:new T.Color(color).multiplyScalar(.44),emissive:color,emissiveIntensity:strength,metalness:.12,roughness:.28,toneMapped:false});M.push(m);active.push([m,strength]);return m;};
 const shell=metal(0x9aabb8),dark=metal(0x1b2a32,.89,.34),trim=metal(gold,.86,.24),joint=metal(0x425464,.89,.31);
 const unit=own(new T.SphereGeometry(1,16,12)),cylG=own(new T.CylinderGeometry(1,1,1,12,1)),coneG=own(new T.CylinderGeometry(.12,1,1,12,1)),boxG=own(new T.BoxGeometry(1,1,1));
 const mesh=(g,m,p=body)=>{const o=new T.Mesh(g,m);p.add(o);return o;};
 const at=(o,x,y,z)=>{o.position.set(x,y,z);return o;};
 const ell=(x,y,z,sx,sy,sz,m,p=body)=>{const o=at(mesh(unit,m,p),x,y,z);o.scale.set(sx,sy,sz);return o;};
 const box=(x,y,z,sx,sy,sz,m,p=body)=>{const o=at(mesh(boxG,m,p),x,y,z);o.scale.set(sx,sy,sz);return o;};
 const bar=(a,b,r,m,p=body,cone=false)=>{a=V(a);b=V(b);const d=b.clone().sub(a),o=mesh(cone?coneG:cylG,m,p);o.position.copy(a).lerp(b,.5);o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o;};
 const ring=(x,y,z,r,thick,m,p=body,axis='z',arc=TAU)=>{const o=at(mesh(own(new T.TorusGeometry(r,thick,8,Math.max(9,Math.ceil(44*arc/TAU)),arc)),m,p),x,y,z);if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;return o;};
 const tube=(pts,r,m,p=body,closed=false)=>{const curve=new T.CatmullRomCurve3(pts.map(V),closed,'centripetal');return mesh(own(new T.TubeGeometry(curve,Math.max(10,pts.length*5),r,7,closed)),m,p);};
 // Beveled silhouette extruded along local +Z; can be rotated onto any hull face.
 const plate=(coords,depth,m,x,y,z,sx=1,sy=1,rot=[0,0,0],p=body,bevel=.025)=>{
  const s=new T.Shape();coords.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
  const g=own(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:4}));g.translate(0,0,-depth/2);
  const o=at(mesh(g,m,p),x,y,z);o.scale.set(sx,sy,1);o.rotation.set(...rot);return o;
 };
 const kite=([w,h])=>[[-w*.5,0],[-w*.28,h*.45],[0,h*.56],[w*.28,h*.45],[w*.5,0],[0,-h*.66]];
 // Faceted ridged armor leaf, not a flat badge. Outer bevel surrounds
 // a raised center spine, giving convincing metallic multi-surface highlights.
 const angular=(x,y,z,w,h,depth,m,rot=[0,0,0],p=body)=>{
  const pts=kite([w,h]),g=own(new T.BufferGeometry()),pos=[],ix=[];
  for(const layer of [{mul:1,z:-depth*.38},{mul:.93,z:depth*.18},{mul:.71,z:depth*.53}])for(const a of pts)pos.push(a[0]*layer.mul,a[1]*layer.mul,layer.z);
  const n=pts.length;pos.push(0,0,depth*.82);
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(i,j,n+i,j,n+j,n+i,n+i,n+j,2*n+i,n+j,2*n+j,2*n+i,2*n+i,2*n+j,3*n);}
  for(let i=1;i<n-1;i++)ix.push(0,i,i+1);
  for(let i=0;i<ix.length;i+=3){const a=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=a;}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const flat=own(g.toNonIndexed());flat.computeVertexNormals();
  // Both generated leaf winding directions are outward as visible on either side.
  const o=at(mesh(flat,m,p),x,y,z);o.rotation.set(...rot);return o;
 };
 const pivot=(x,y,z,fn,p=body)=>{const g=at(new T.Group(),x,y,z);p.add(g);moves.push([g,fn]);return g;};
 function merge(parent){
  // Merge static chunks by PBR material with preserved UV-independent normals.
  parent.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(parent.matrixWorld).invert(),list=new Map();
  parent.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;for(let p=o.parent;p&&p!==parent;p=p.parent)if(moves.some(x=>x[0]===p))return;const a=list.get(o.material)||[];a.push(o);list.set(o.material,a)});
  for(const [m,objects] of list){if(objects.length<=1)continue;const position=[],normal=[],index=[];let base=0;
   for(const o of objects){const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));const a=g.attributes.position,b=g.attributes.normal;for(let i=0;i<a.array.length;i++)position.push(a.array[i]);for(let i=0;i<b.array.length;i++)normal.push(b.array[i]);if(g.index){for(let i=0;i<g.index.count;i++)index.push(g.index.getX(i)+base)}else for(let i=0;i<a.count;i++)index.push(base+i);base+=a.count;g.dispose();o.removeFromParent();}
   const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(index);mesh(g,m,parent);
  }
 }
 function finish(name){
  group.name=name;merge(body);for(const [g] of moves)merge(g);
  const u=(t,intensity=0)=>{const a=Math.max(0,Math.min(1,+intensity||0));body.position.y=.017*Math.sin(t*2.1);for(const [o,fn] of moves)fn(o,t,a);for(const [m,s] of active)m.emissiveIntensity=s*(1+.12*Math.sin(t*4)+a*1.65);};u(0);
  return{group,update:u,dispose(){for(const g of G)g.dispose();for(const m of M)m.dispose();}};
 }
 return {T,rank,body,v,mesh,ell,bar,box,ring,tube,plate,angular,pivot,metal,light,shell,dark,trim,joint,finish,own};
}
function eliovetro(k){
 const {rank,body,v,ell,bar,box,tube,angular,plate,pivot,metal,light,dark,trim,joint,finish}=k;
 const bronze=metal(rank===2?0x3f2119:rank>=3?0xbca56e:0x573a24,.84,.28),warm=metal(rank===2?0x65220b:rank>=3?0xb57e29:0x824318,.68,.36),hot=light(rank===2?0xeb2910:0xf46607,rank>=3?1.2:.80),glass=metal(rank>=3?0xc1933b:0x995416,.62,.30);
 // Four-legged plated solar pangolin: the back is a domed carapace with
 // individually overlapping pointed thermal scales, never a generic sphere skin.
 ell(0,.03,-.12,.72,.39,1.01,dark);
 ell(0,.25,-.02,.84,.88,1.19,bronze);
 // Dome-shaped interlocking shingle armor, tangent to a true ellipsoid.
 for(let row=0;row<7;row++){
  const z=1.06-row*.348,frac=Math.sqrt(Math.max(.08,1-(z/1.20)**2));
  const count=Math.max(3,Math.round(7*frac));
  for(let n=0;n<count;n++){
   const sx=(n/(count-1)-.5)*1.54*frac,x=sx+(row%2?.035:-.035);
   const y=.18+Math.sqrt(Math.max(.015,1-(x/.84)**2-((z+.02)/1.22)**2))*.98;
   const normal=v(x/.84**2,(y-.18)/.98**2,z/1.22**2).normalize(),w=.34+.025*frac,h=.48;
   const center=v(x,y,z),base=angular(center.x,center.y,center.z,w,h,.075,hot);
   base.quaternion.setFromUnitVectors(v(0,0,1),normal);
   const top=center.clone().addScaledVector(normal,.045),leaf=angular(top.x,top.y,top.z,w*.88,h*.90,.13,n%3===1?glass:warm);
   leaf.quaternion.copy(base.quaternion);
  }
 }
 // Large scales lower along the shell rim, especially the shoulder guards.
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const z=.70-i*.50, x=s*(.77-.075*Math.abs(i-1.5));angular(x,.36,z,.44,.58,.13,warm,[.10,s*Math.PI/2,s*.12]);angular(x+s*.085,.37,z+.02,.30,.37,.065,glass,[.15,s*Math.PI/2,0]);}
 // Skull slopes down into a broad blunt beak with orange inner seams.
 ell(0,.04,1.01,.35,.29,.44,bronze);angular(0,.11,1.37,.54,.63,.19,warm,[.21,0,0]);
 angular(0,-.03,1.51,.24,.31,.15,trim,[.24,0,0]);for(const s of [-1,1]){ell(s*.24,.16,1.37,.075,.032,.045,hot);angular(s*.29,.36,1.20,.26,.36,.095,glass,[.05,s*.16,s*.18]);}
 for(const s of [-1,1])for(const z of [.65,-.75]){
  const g=pivot(s*.58,-.14,z,(o,t,a)=>{o.rotation.x=.037*Math.sin(t*1.7+z+s);o.rotation.z=s*.026*Math.cos(t*1.9+z)});
  ell(s*.12,-.04,0,.25,.34,.29,bronze,g);angular(s*.19,-.15,.11,.36,.44,.17,warm,[0,s*.40,0],g);
  angular(s*.12,-.11,.27,.35,.42,.14,warm,[.13,s*.15,s*.15],g);bar([s*.26,-.04,.04],[s*.31,-.43,.09],.055,bronze,g);ell(s*.18,-.40,.09,.22,.19,.35,joint,g);for(let i=0;i<3;i++){const x=s*.18+(i-1)*.126;ell(x,-.44,.33,.077,.10,.19,trim,g);ell(x,-.44,.46,.037,.054,.09,bronze,g);}
 }
 const tail=pivot(0,-.1,-1.0,(o,t)=>{o.rotation.y=.23+.15*Math.sin(t*1.8);o.rotation.z=.055*Math.sin(t*2.1)});
 for(let i=0;i<7;i++){const p=i/6,w=.285*(1-.72*p),x=-.49*p*p,y=-.09-.20*p+.09*p*p,z=-.07-i*.174;ell(x,y,z,w,w*.75,.19,bronze,tail);angular(x,y+w*.45,z,w*1.5,.30,.055,i%2?glass:warm,[-Math.PI/2,0,-p*.4],tail);if(rank>=2)bar([x,y+w*.75,z],[x-.04,y+w*.96,z-.10],.035,hot,tail,true);}
 return finish('Baluardo Eliovetro');
}
function mantis(k){
 const {rank,ell,bar,tube,angular,plate,pivot,metal,light,trim,joint,dark,finish}=k;
 const alloy=metal(rank===3?0xaaa282:0xaeb8bf,.83,.27),green=metal(0x216d62,.57,.27),mint=light(0x2affae,.83),wing=metal(0x258a78,.50,.25);
 // Elongated abdomen, pinched thorax, narrow head and two big curved sickles.
 ell(0,-.16,-.11,.27,.39,.88,dark);
 for(let i=0;i<5;i++){const z=-.25-i*.20,w=.29/(1+i*.17);angular(0,.08-i*.12,z,w*1.5,.42,.14,i%2?green:alloy,[-.9,0,0]);}
 ell(0,.25,.41,.27,.39,.36,alloy);angular(0,.30,.67,.36,.41,.16,green,[.05,0,0]);angular(0,.62,.66,.37,.34,.17,alloy);
 for(const s of [-1,1]){angular(s*.135,.65,.81,.18,.17,.07,mint,[0,s*.23,0]);tube([[s*.10,.77,.69],[s*.32,1.15,.50],[s*.62,1.26,.15],[s*1.02,1.08,-.12]],.016,trim);}
 // Four long articulated ground legs per silhouette (six including the two raptorial arms).
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const z=.20-j*.61,g=pivot(s*.22,.06,z,(o,t)=>{o.rotation.z=.04*s*Math.sin(t*2.4+j*1.5);o.rotation.y=.045*Math.sin(t*2+j);});
   const a=[0,0,0],b=[s*(.59+j*.13),.14,-.10],c=[s*(1.05+j*.19),-.51,.08],d=[s*(1.23+j*.18),-.72,.25];bar(a,b,.087,alloy,g);ell(...b,.086,.086,.086,joint,g);bar(b,c,.063,alloy,g);bar(c,d,.045,trim,g,true);angular(s*.38,.075,-.03,.23,.25,.055,green,[0,s*.4,-s*.7],g);
  }
  const claw=pivot(s*.22,.35,.44,(o,t,a)=>{o.rotation.y=s*(.08*Math.sin(t*2)+.18*a);o.rotation.z=s*.055*Math.sin(t*1.9)});
  bar([0,0,0],[s*.45,-.05,.50],.11,alloy,claw);ell(s*.45,-.05,.5,.12,.12,.13,joint,claw);
  // Blade cross section extruded: hooked profile tapers to a true sharp point.
  const coords=[[0,.17],[s*.19,.10],[s*.24,-.17],[s*.08,-.66],[-s*.05,-.89],[-s*.04,-.35]];
  plate(coords,.115,green,s*.46,-.08,.62,1,1,[.16,s*.24,0],claw,.022);tube([[s*.48,.05,.69],[s*.63,-.18,.70],[s*.56,-.47,.72],[s*.43,-.91,.64]],.028,mint,claw);
  if(rank>=1)for(let wingNo=0;wingNo<2;wingNo++){
   const w=pivot(s*.15,.32,wingNo?-.14:.10,(o,t,a)=>{o.rotation.z=s*(.08+.09*Math.sin(t*3.6+wingNo)+a*.12);o.rotation.y=s*.055*Math.sin(t*2+wingNo);});
   const c=[[0,0],[s*.49,.20],[s*1.15,.26],[s*1.42,.06],[s*.69,-.19],[s*.17,-.11]];
   const r=[(wingNo?.58:-.45),0,s*(wingNo?-.26:.44)];
   plate(c,.035,wing,0,0,0,wingNo?.77:1,1,r,w,.015);
   tube([[0,0,0],[s*.5,.028,-.04],[s*1.15,.03,-.20]],.025,rank>=2?trim:alloy,w);
  }
  if(rank>=3)tube([[s*.12,.75,.70],[s*.45,1.02,.67],[s*.53,1.33,.48],[s*.38,1.43,.34]],.054,trim);
 }
 return finish('Falce Spezzaterreni');
}
function binaria(k){
 const {rank,ell,bar,box,tube,ring,angular,pivot,metal,light,shell,dark,joint,trim,finish}=k;
 const steel=metal(0x87949e,.82,.28),armour=metal(0x41454a,.86,.28),bronze=metal(rank>=3?0xc1a064:0x806344,.76,.3),blue=light(0x06cfff,1.2),orange=light(0xff811b,1.2);
 // Four powerfully armored mechanical bovine legs and low muscular barrel.
 ell(0,.0,-.15,.76,.63,1.07,armour);
 for(let j=0;j<4;j++){
  const z=.60-j*.40;angular(0,.49,z,1.12,.54,.19,steel,[-Math.PI/2,0,0]);for(const s of [-1,1])angular(s*.59,.18,z,.59,.54,.15,rank>=2?bronze:steel,[0,s*Math.PI/2,0]);
 }
 for(const s of [-1,1])for(const z of [.65,-.72]){
  const leg=pivot(s*.55,-.17,z,(o,t)=>{o.rotation.x=.048*Math.sin(t*2.1+z+s);});
  ell(0,-.06,0,.25,.30,.31,armour,leg);angular(s*.02,-.19,.13,.48,.38,.16,steel,[0,s*.25,0],leg);
  ell(.01,-.38,0,.174,.24,.22,joint,leg);ring(.01,-.53,0,.19,.035,bronze,leg,'y');box(.01,-.62,.038,.35,.16,.43,steel,leg);
  box(.01,-.68,.10,.32,.045,.43,dark,leg);
 }
 // Broad ram head and helmet, with rare horns expanding into gold bull horns in L.
 ell(0,.05,.99,.52,.51,.44,dark);angular(0,.22,1.33,.64,.60,.17,steel);
 angular(0,-.18,1.41,.48,.43,.19,armour);angular(0,-.21,1.52,.26,.18,.12,steel);
 for(const s of [-1,1]){
  angular(s*.31,.29,1.26,.37,.53,.16,rank>=2?bronze:steel,[0,s*.35,s*.34]);box(s*.205,.09,1.44,.11,.054,.05,blue);
  const horn=rank>=3?[[s*.39,.32,1.04],[s*.83,.37,1.03],[s*.96,.59,1.15],[s*.90,.85,1.22]]:[[s*.40,.28,1.03],[s*.66,.40,1.00],[s*.77,.58,1.03],[s*.73,.67,1.13]];
  tube(horn,rank>=3?.105:.068,bronze);bar(horn[2],horn[3],rank>=3?.10:.057,bronze,undefined,true);
 }
 // Signature paired circular power cells on the back (cyan / copper-orange).
 for(const [s,em] of [[-1,blue],[1,orange]]){
  const x=s*.37,base=pivot(x,.72,-.24,(o,t,a)=>{o.rotation.z=s*.035*Math.sin(t*2.5);});
  ell(0,.02,0,.26,.22,.33,armour,base);
  box(0,.36,0,.43,.60,.48,bronze,base);ell(0,.39,0,.23,.34,.27,steel,base);
  for(const z of [-.27,.27]){ring(0,.40,z,.245,.054,armour,base);ring(0,.40,z*1.11,.192,.027,em,base);ell(0,.40,z*1.20,.14,.14,.048,em,base);}
  for(let i=0;i<4;i++){ring(0,.19+i*.125,0,.22,.022,em,base,'y',Math.PI*1.9);}
 }
 for(const s of [-1,1]){angular(s*.43,.02,-1.03,.42,.5,.17,steel,[0,Math.PI,0]);angular(s*.30,.36,-1.0,.43,.32,.12,bronze,[.1,Math.PI,s*.26]);angular(s*.23,-.20,-1.12,.35,.42,.15,rank>=2?bronze:steel,[0,Math.PI,s*.1]);}angular(0,-.08,-1.2,.38,.65,.17,armour,[0,Math.PI,0]);
 return finish('Armeria Binaria');
}
function prisma(k){
 const {rank,ell,bar,tube,ring,plate,angular,pivot,metal,light,trim,dark,joint,T,mesh,own,finish}=k;
 const alloy=metal(rank>=3?0xaf9b68:rank===2?0x655290:0x92b4c2,.82,.25),blue=metal(rank>=2?0x17407d:0x127a9b,.63,.18),cryo=light(0x16dbff,1.15),violet=light(rank>=2?0x7855ff:0x1895c8,.9);
 // Scuttling crab body with scalloped asymmetrical layered platework.
 ell(0,-.03,0,.62,.28,.52,dark);ell(0,.15,0,.56,.22,.47,alloy);
 angular(0,.22,.35,.62,.33,.14,blue,[0,0,0]);angular(0,.325,0,.58,.77,.09,blue,[-Math.PI/2,0,0]);
 angular(0,.37,0,.35,.51,.055,cryo,[-Math.PI/2,0,0]);
 for(const s of [-1,1]){
  angular(s*.46,.09,.16,.40,.40,.13,alloy,[0,s*.42,s*.26]);
  angular(s*.35,-.03,.47,.26,.17,.07,cryo);
 }
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const z=.31-i*.36,leg=pivot(s*.39,-.08,z,(o,t)=>{o.rotation.z=s*.05*Math.sin(t*2.1+i*1.9);o.rotation.y=.035*Math.cos(t+i)});
   const a=[0,0,0],b=[s*(.48+i*.055),.18,-.035],c=[s*(.70+i*.07),-.20,.07],d=[s*(.81+i*.07),-.64,.14];
   ell(...a,.115,.11,.12,joint,leg);bar(a,b,.117,alloy,leg);ell(...b,.13,.13,.15,joint,leg);
   bar(b,c,.09,blue,leg);plate([[0,.14],[s*.18,.18],[s*.22,-.10],[s*.09,-.48],[-s*.04,-.61],[-s*.08,-.23]],.11,alloy,b[0],b[1]-.03,b[2]+.04,1,1,[.08,s*.35,s*.13],leg,.022);bar(c,d,.06,alloy,leg,true);
  }
  // Signature gigantic upright crescent claws, beveled sculptural blade faces.
  const claw=pivot(s*.40,.12,.14,(o,t,a)=>{o.rotation.z=s*(.035*Math.sin(t*2.1)+.1*a);o.rotation.y=s*.035*Math.sin(t*1.4);});
  ell(s*.21,.11,0,.17,.17,.19,joint,claw);bar([0,0,0],[s*.31,.26,0],.12,alloy,claw);
  const crescent=[[s*.15,.13],[s*.39,.34],[s*.49,.60],[s*.46,.91],[s*.28,1.16],[s*.10,1.28],[s*.22,1.04],[s*.26,.80],[s*.20,.62],[s*.08,.50],[0,.48],[s*.08,.23]];
  plate(crescent,.14,alloy,s*.15,.13,.02,1,1,[0,0,0],claw,.032);
  plate(crescent,.05,blue,s*.15,.13,.105,.87,.93,[0,0,0],claw,.016);plate(crescent,.05,blue,s*.15,.13,-.105,.87,.93,[0,0,0],claw,.016);
  tube([[s*.32,.31,.114],[s*.56,.53,.114],[s*.61,.80,.112],[s*.48,1.13,.105],[s*.25,1.38,.085]],.018,cryo,claw);
  if(rank>=2)for(let i=0;i<3;i++)angular(s*(.32+i*.05),.51+i*.21,.09,.20,.28,.075,violet,[0,0,s*.53],claw);
 }
 // Suspended double-pointed diamond, independent three-dimensional volume.
 const prism=pivot(0,.93,.0,(o,t,a)=>{o.rotation.y=t*.55;o.position.y=.93+Math.sin(t*2.5)*.035;});
 const oct=own(new T.OctahedronGeometry(1,0)),core=mesh(oct,cryo,prism);core.scale.set(.19,.47,.19);
 const facets=mesh(own(new T.OctahedronGeometry(1,0)),blue,prism);facets.rotation.y=Math.PI/4;facets.scale.set(.136,.46,.136);
 if(rank>=3){
  for(let i=0;i<3;i++){const tor=pivot(0,.93,0,(o,t)=>{o.rotation.x=.30+i*.76+t*.21;o.rotation.z=.4+i*.21;});ring(0,0,0,.40+i*.11,.017,cryo,tor,'y');}
  for(let i=0;i<4;i++){const p=pivot(0,.93,0,(o,t)=>{o.rotation.y=t*.32+i*TAU/4;});let x=mesh(oct,cryo,p);x.position.set(.45,.10*(i%2?1:-1),0);x.scale.set(.057,.12,.057);}
 }
 return finish('Prisma Silente');
}
function cartasonda(k){
 const {rank,ell,bar,tube,plate,angular,pivot,metal,light,dark,trim,joint,finish}=k;
 const purple=metal(rank>=3?0x77546c:0x36203c,.84,.26),feather=metal(rank>=3?0xb18568:rank>=2?0x7044a1:0x67427e,.78,.24),indigo=metal(0x242239,.84,.28),luma=light(0xb65bfe,.8);
 // Real avian torso, pointed helm-beak and neck; tail fan behind.
 ell(0,.04,0,.34,.60,.45,purple);ell(0,.48,.14,.29,.29,.30,indigo);angular(0,.51,.41,.29,.38,.15,feather);
 plate([[0,.18],[-.10,.09],[-.065,-.14],[0,-.28],[.065,-.14],[.10,.09]],.20,indigo,0,.40,.52,1,1,[.22,0,0]);for(const s of [-1,1])ell(s*.145,.51,.42,.055,.031,.06,luma);
 for(let j=0;j<4;j++){angular(0,.27-j*.17,.40-j*.014,.40-j*.045,.36,.15,j%2?purple:feather);for(const s of [-1,1])angular(s*.20,.18-j*.13,.33,.21,.28,.085,purple,[0,s*.23,s*.31]);}
 // Feathered wings have articulated shoulders. Five layered fans of
 // individually tapered, beveled metal feathers reproduce the approved corvid.
 for(const s of [-1,1]){
  const g=pivot(s*.26,.25,-.06,(o,t,a)=>{const spread=rank>=2?.13:-.07;o.rotation.z=s*(spread+.09*Math.sin(t*2.1)+a*.12);o.rotation.y=s*.06*Math.sin(t*2.2);});
  ell(s*.30,.07,0,.41,.23,.22,indigo,g);bar([0,0,0],[s*.78,.14,-.05],.12,joint,g);
  const rise=rank>=2?.53:-.18;
  for(let j=0;j<10;j++){
   const p=j/9,x=s*(.19+p*1.02),y=.14+rise*p-.12*p*p;
   const featherLength=.71+.36*Math.sin(p*Math.PI*.93)+.13*(rank>=2?1:0);
   const shape=[[-.155,.20],[-.17,-.06],[-.080,-featherLength*.72],[0,-featherLength],[.092,-featherLength*.70],[.17,-.05],[.135,.18],[0,.25]];
   plate(shape,.06,j%3===0?feather:purple,x,y,-.05-.12*p,1,1,[.10*s,0,s*(.24+.31*p)],g,.020);

  }
  for(let j=0;j<8;j++){const p=j/8,x=s*(.15+p*.89),y=.31+rise*p-.12*p;
   angular(x,y,.09-p*.08,.28,.48,.06,j%2===0?feather:indigo,[.12,0,s*(-.37-p*.7)],g);
  }
  // Back layer is real feathers, not only a one-sided decorative front.
  for(let j=0;j<7;j++){const p=j/7;angular(s*(.20+p*.81),.24+rise*p,-.18,.29,.52,.058,j%2?indigo:feather,[0,Math.PI,s*(.36+.63*p)],g);}
 }
 for(let i=0;i<5;i++){const x=(i-2)*.12;angular(x,-.64,-.33,.24,.84+(.14*(1-Math.abs(i-2)/2)),.09,i%2?purple:feather,[.18,Math.PI,(i-2)*.20]);}
 for(let row=0;row<4;row++)for(let j=-1;j<=1;j++){angular(j*(.16-.018*row),.39-row*.25,-.39+row*.016,.24,.35,.10,j===0?feather:purple,[.05,Math.PI,j*-.17]);}
 // Talons suspend the one-to-four physical card-like scouting emblems on the front.
 for(const s of [-1,1]){
  tube([[s*.15,-.40,.13],[s*.23,-.62,.23],[s*.17,-.72,.31]],.044,joint);
  for(let i=0;i<2;i++)bar([s*.18,-.69,.22+i*.04],[s*.15,-.83,.29+i*.07],.027,trim,undefined,true);
 }
 const cards=pivot(0,-.73,.39,(o,t)=>{o.rotation.x=.065*Math.sin(t*2.6);o.rotation.z=.035*Math.sin(t*1.8);});
 for(let i=0;i<=rank;i++){
  const spread=i-rank/2,x=spread*.21;
  plate([[-.18,.25],[.18,.25],[.18,-.28],[-.18,-.28]],.026,purple,x,-.14,.015*i,1,1,[0,0,spread*.18],cards,.02);
  plate([[-.155,.224],[.155,.224],[.155,-.248],[-.155,-.248]],.012,indigo,x,-.14,.022+.015*i,1,1,[0,0,spread*.18],cards,.007);
  angular(x,-.14,.043+.015*i,.13,.26,.013,luma,[0,0,spread*.18],cards);
 }
 return finish('Corvo Cartasonda');
}
function relay(k){
 const {rank,ell,bar,box,tube,ring,angular,plate,pivot,metal,light,dark,trim,joint,finish}=k;
 const steel=metal(0x8796a9,.83,.26),black=metal(0x333a49,.83,.31),copper=metal(0xaa6732,.70,.24),orange=light(0xff8f23,1.05),cyan=light(0x279dff,1.15);
 // Slim quadruped robotic wolf: haunch, ribcage, forward neck collar.
 ell(0,.15,-.02,.36,.44,.92,black);ell(0,.16,.47,.44,.49,.43,dark);ell(0,.14,-.67,.36,.35,.33,dark);
 for(let i=0;i<6;i++){
  const z=.72-i*.25,y=.49+Math.sin(i/5*Math.PI)*.13,w=.54+Math.sin(i/5*Math.PI)*.15;
  angular(0,y,z,w,.34,.12,steel,[-Math.PI/2,0,0]);
  for(const s of [-1,1]){angular(s*.29,y-.16,z,.32,.40,.08,black,[0,s*Math.PI/2,0]);tube([[s*.15,y+.035,z-.085],[s*.31,y-.04,z],[s*.32,y-.23,z+.10]],.030,copper);}
  // bright copper ribs on the entire spine, strongest on higher rarities
  tube([[-.24,y+.04,z],[-.13,y+.14,z],[0,y+.177,z],[.13,y+.14,z],[.24,y+.04,z]],rank>=3?.055:.04,orange);
 }
 // Alert erect ears, tapered pointed muzzle, canted angular eye sockets.
 ell(0,.37,.91,.31,.38,.34,black);ell(0,.05,1.24,.25,.23,.42,black);
 angular(0,.30,1.22,.42,.39,.15,steel,[.13,0,0]);angular(0,-.07,1.53,.22,.26,.12,steel,[.10,0,0]);angular(0,.055,1.60,.18,.12,.065,black,[0,0,0]);
 for(const s of [-1,1]){
  plate([[s*-.12,-.08],[s*.11,-.08],[s*.055,.31],[s*-.045,.24]],.12,steel,s*.21,.66,.87,1,1,[0,s*.16,s*.12]);
  angular(s*.186,.08,1.43,.20,.18,.08,cyan,[.16,s*.32,-s*.32]);angular(s*.22,.31,1.11,.24,.46,.11,black,[0,s*.48,s*.23]);
  angular(s*.17,-.17,1.40,.24,.31,.12,steel,[.17,s*.28,0]);angular(s*.24,.37,.99,.24,.30,.11,steel,[0,s*.45,s*.25]);
  for(const z of [.62,-.67]){
   const leg=pivot(s*.28,-.04,z,(o,t)=>{o.rotation.x=.06*Math.sin(t*2.1+z+s);o.rotation.z=s*.025*Math.cos(t*2.4+z);});
   ell(s*.10,-.07,0,.16,.29,.20,joint,leg);angular(s*.10,-.17,.08,.28,.39,.09,steel,[0,s*.17,s*.08],leg);
   const knee=[s*.07,-.42,z>0?.02:-.10],foot=[s*.10,-.80,z>0?.12:.19];bar([s*.12,-.10,0],knee,.106,black,leg);ell(...knee,.114,.114,.12,joint,leg);bar(knee,foot,.077,steel,leg);
   ell(foot[0],foot[1],foot[2]+.03,.13,.09,.20,black,leg);for(let j=0;j<3;j++)ell(foot[0]+(j-1)*.071,foot[1]-.015,foot[2]+.15,.039,.060,.12,steel,leg);
  }
  if(rank>=2&&(s===-1||rank===3)){
   const g=pivot(s*.48,.45,.34,(o,t,a)=>{o.rotation.z=s*.04*Math.sin(t*2+a);});
   ell(0,-.06,0,.14,.42,.17,copper,g);for(let i=0;i<4;i++)ring(0,-.29+i*.125,0,.15,.03,orange,g,'y');ell(0,.28,0,.132,.12,.145,steel,g);
  }
 }
 // Pointed articulated tail: the rear art features layered blue illuminated
 // scales and twin electric stripes.
 const tail=pivot(0,.04,-.94,(o,t)=>{o.rotation.y=.13*Math.sin(t*1.8);o.rotation.x=.06*Math.cos(t*1.65);});
 for(let i=0;i<6;i++){const p=i/5,y=-.72*p,z=-.085-i*.14,w=.23*(1-.73*p);
  ell(0,y,z,w,w*.73,.145,black,tail);angular(0,y,z-.12,w*1.65,.28,.105,steel,[0,Math.PI,0],tail);angular(0,y,z-.18,w*.62,.22,.035,cyan,[0,Math.PI,0],tail);
 }
 return finish('Relè Ionico');
}
const models={C01:eliovetro,C02:prisma,C03:cartasonda,C04:mantis,R01:binaria,R02:relay};
export function createSupportA(THREE,id,rarity){
 const key=String(id||'').replace(/^support-model-/i,'').toUpperCase();
 return models[key]?models[key](toolkit(THREE,rarity)):null;
}
