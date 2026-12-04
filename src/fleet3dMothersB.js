// Original solid-mesh interpretations of the six approved Mother silhouettes.
// Visuals only: no combat logic. +Z is front, Y up, all geometry local.
const TAU=Math.PI*2, PI=Math.PI;
const rarityRank=Object.freeze({Rara:1,Epica:2,Leggendaria:3,rare:1,epic:2,legendary:3});
const MOTHERS=new Set(['R04','E01','E02','L01','L03','L04']);

function workshop(T,id,tier){
 const group=new T.Group();group.name=id+' / '+tier;
 const body=new T.Group();body.name='solid hull';group.add(body);
 const mats=[],geos=new Set(),animated=[];
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 const own=g=>{geos.add(g);return g;};
 const phys=(name,color,metalness=.8,roughness=.3,extra={})=>{
  const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.42,clearcoatRoughness:.18,envMapIntensity:1.25,side:T.DoubleSide,...extra});
  m.name=name;mats.push(m);return m;
 };
 const energy=(name,color,intensity=1.9)=>phys(name,color,.05,.25,{emissive:color,emissiveIntensity:intensity,toneMapped:false,clearcoat:.16});
 const mesh=(geometry,material,parent=body)=>{const o=new T.Mesh(geometry,material);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const sphereGeo=own(new T.SphereGeometry(1,18,12));
 const cube=own(new T.BoxGeometry(1,1,1));
 const taper=own(new T.CylinderGeometry(.78,1,1,12,1));
 const tubeGeo=own(new T.CylinderGeometry(1,1,1,12,1));
 const oct=own(new T.OctahedronGeometry(1,0));
 const ico=own(new T.IcosahedronGeometry(1,0));
 function part(parent=body,x=0,y=0,z=0,name='articulation'){
  const p=new T.Group();p.name=name;p.position.set(x,y,z);parent.add(p);return p;
 }
 function ell(x,y,z,sx,sy,sz,m,p=body,geometry=sphereGeo){
  const o=mesh(geometry,m,p);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
 }
 function box(x,y,z,sx,sy,sz,m,p=body){
  return ell(x,y,z,sx,sy,sz,m,p,cube);
 }
 function link(a,b,r,m,p=body,kind=tubeGeo,r2=r){
  const A=v(...a),B=v(...b),d=B.clone().sub(A);
  const o=mesh(kind,m,p);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(v(0,1,0),d.clone().normalize());o.scale.set(r,d.length(),r2);return o;
 }
 function torus(x,y,z,r,thick,m,p=body,plane='xy',arc=TAU,start=0){
  const o=mesh(own(new T.TorusGeometry(r,thick,7,Math.max(12,Math.ceil(44*arc/TAU)),arc)),m,p);
  o.position.set(x,y,z);if(plane==='xz')o.rotation.x=PI/2;else if(plane==='yz')o.rotation.y=PI/2;o.rotation.z=start;return o;
 }
 function disc(x,y,z,r,h,m,p=body,axis='z',segments=18){
  const o=mesh(own(new T.CylinderGeometry(r,r,h,segments,1)),m,p);o.position.set(x,y,z);
  if(axis==='z')o.rotation.x=PI/2;else if(axis==='x')o.rotation.z=PI/2;return o;
 }
 function path(points,r,m,p=body,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(q=>v(...q)),closed,'centripetal');
  return mesh(own(new T.TubeGeometry(curve,Math.max(5,points.length*3),r,5,closed)),m,p);
 }
 // Convex three-dimensional armor tile: a beveled center ridge and a real back.
 function tile(vertices,depth,m,p=body,axis=[0,-1,0],ridge=.035){
  const q=vertices.map(a=>v(...a)),n=q.length,center=q.reduce((a,b)=>a.add(b),v(0,0,0)).multiplyScalar(1/n);
  const d=v(...axis).normalize().multiplyScalar(depth);
  const c=center.clone().addScaledVector(d,-ridge/Math.max(.0001,depth));
  const back=q.map(a=>a.clone().add(d)),positions=[],idx=[];
  for(const a of [...q,c,...back])positions.push(a.x,a.y,a.z);
  for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n,i,n+1+i,n+1+j,i,n+1+j,j);}
  for(let i=1;i<n-1;i++)idx.push(n+1,n+1+i+1,n+1+i);
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(idx);
  const flat=own(g.toNonIndexed());flat.computeVertexNormals();
  return mesh(flat,m,p);
 }
 function tileRim(vertices,r,m,p=body){return path(vertices,r,m,p,true);}
 // Closed, angular ellipsoid; visual panels sit on the solid core.
 function shell(x,y,z,sx,sy,sz,material,p=body,segments=14,rings=9){
  const o=mesh(own(new T.SphereGeometry(1,segments,rings)),material,p);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
 }
 // Segmented elliptical dorsal plates, with a thicker solid cap under them.
 function platedDome({x=0,y=0,z=0,rx,ry,rz,rows=3,columns=12,mat,edge,base,glow,facets=[],p=body,lower=1.48,upper=.13,overlap=.04}){
  const pt=(a,b,inset=1)=>[x+rx*inset*Math.sin(b)*Math.sin(a),y+ry*inset*Math.cos(b),z+rz*inset*Math.sin(b)*Math.cos(a)];
  shell(x,y,z,rx*.965,ry*.965,rz*.965,base,p,columns,10);
  for(let j=0;j<rows;j++){
   const b0=upper+(lower-upper)*j/rows,b1=upper+(lower-upper)*(j+1)/rows+overlap;
   for(let i=0;i<columns;i++){
    const a0=i*TAU/columns+.026+(j%2?TAU/columns*.5:0),a1=a0+TAU/columns-.052;
    const verts=[pt(a0,b0),pt(a1,b0),pt(a1,b1),pt((a0+a1)/2,b1+.022),pt(a0,b1)];
    tile(verts,.048,facets.length?facets[(i+3*j)%facets.length]:mat,p,[0,-1,0],.024);
    if(edge){path([verts[0],verts[1],verts[2]],.012,edge,p);path([verts[4],verts[3],verts[2]],.010,edge,p);}
    if(glow&&(i+j)%3===0){const q=pt(a0-.022,(b0+b1)/2,1.006);ell(...q,.025,.02,.025,glow,p);}
   }
  }
  return pt;
 }
 function jewel(x,y,z,r,m,p=body,sz=1,geometry=oct){return ell(x,y,z,r,r*1.32,r*sz,m,p,geometry);}
 function crystalCluster(x,y,z,scale,mats,p=body,tilt=0,count=5){
  for(let i=0;i<count;i++){
   const angle=tilt+(i-(count-1)/2)*.28;
   const q=ell(x+(i-(count-1)/2)*scale*.25,y+scale*(.18+i%3*.12),z+(i%2-.5)*scale*.17,
    scale*(.16+i%2*.035),scale*(.46+i%3*.10),scale*.16,mats[i%mats.length],p,oct);
   q.rotation.z=angle;q.rotation.x=(i%2-.5)*.22;
  }
 }
 // Fictional illuminated circular engine/aesthetic rotor. All parts are simply
 // 3-D geometry and decorative light, not a physical engineering model.
 function reactor(x,y,z,r,metal,dark,light,p=body,front=true,blades=10,spin=true){
  const g=part(p,x,y,z,'light impeller');if(!front)g.rotation.y=PI;
  disc(0,0,0,r*.99,.16,dark,g);torus(0,0,.095,r*.95,r*.088,metal,g);torus(0,0,.126,r*.75,r*.027,light,g);
  const rotor=part(g,0,0,.135,'rotating luminous impeller');
  for(let i=0;i<blades;i++){
   const a=i*TAU/blades;
   const polar=(rad,ang)=>[rad*Math.cos(ang),rad*Math.sin(ang),0];
   const verts=[polar(r*.18,a),polar(r*.57,a+.20),polar(r*.75,a+.13),polar(r*.55,a-.07),polar(r*.23,a-.13)];
   tile(verts,.035,light,rotor,[0,0,-1],.005);
  }
  jewel(0,0,.145,r*.23,light,g,.50,ico);
  if(spin)animated.push((t,intensity)=>{rotor.rotation.z=t*(.8+intensity*2.1);});
  return g;
 }
 // Batches direct static objects sharing one material. Articulations remain
 // independent transform groups, preserving coherent motion at low draw count.
 function compact(parent){
  const children=[...parent.children];for(const c of children)if(c.isGroup)compact(c);
  const bins=new Map();
  for(const o of children)if(o.isMesh){const a=bins.get(o.material)||[];a.push(o);bins.set(o.material,a);}
  for(const [material,objects] of bins){
   if(objects.length<2)continue;
   const pos=[],nor=[];
   for(const o of objects){
    o.updateMatrix();
    const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    geom.applyMatrix4(o.matrix);
    const a=geom.attributes.position,b=geom.attributes.normal;
    for(let i=0;i<a.count;i++){pos.push(a.getX(i),a.getY(i),a.getZ(i));nor.push(b.getX(i),b.getY(i),b.getZ(i));}
    geom.dispose();parent.remove(o);
   }
   const merged=own(new T.BufferGeometry());merged.setAttribute('position',new T.Float32BufferAttribute(pos,3));merged.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
   merged.computeBoundingSphere();mesh(merged,material,parent);
  }
 }
 function final(hover=.02,step=null){
  compact(group);
  const origin=body.position.y;
  function update(t,intensity=0){
   if(!Number.isFinite(t))t=0;intensity=Math.max(0,Math.min(1,Number(intensity)||0));
   body.position.y=origin+Math.sin(t*1.7)*hover;
   for(const fn of animated)fn(t,intensity);
   step?.(t,intensity);
  }
  function dispose(){for(const g of geos)g.dispose();for(const m of mats)m.dispose();}
  update(0,0);return {group,update,dispose};
 }
 return {T,group,body,phys,energy,mesh,ell,box,part,link,torus,disc,path,tile,tileRim,shell,platedDome,jewel,crystalCluster,reactor,animated,final,oct,ico,taper,tubeGeo};
}

// R04 Squalo del Vuoto: low armored shark/manta dome, asymmetrical
// crystal shoulder, swept dorsal blade, emerald forward eye, three violet aft lights.
function squalo(T,tier){
 const W=workshop(T,'R04',tier),{body,phys,energy,ell,part,link,torus,disc,path,tile,tileRim,shell,platedDome,jewel,crystalCluster,reactor,animated,final}=W;
 const legendary=tier===3, epic=tier>=2;
 const base=phys('Void graphite',0x151522,.84,.27), bronze=phys('Copper bronze edges',epic?0x92613d:0x755938,.92,.22);
 const plate=phys('Deep indigo plates',epic?0x332747:0x171d35,.85,.26), bright=phys('Silvery amethyst facet',0x807a93,.85,.21);
 const purple=energy('Purple reactor seams',0x8b16fa,1.25), green=energy('Emerald core',0x0fa649,1.8);
 const crystals=[phys('Quartz ice',0x9cb7d6,.32,.13,{iridescence:.35}),phys('Violet quartz',0xbf9de8,.53,.16,{iridescence:.4}),phys('Deep smoky quartz',0x4d496e,.54,.22)];
 const spectral=legendary?[0x562f75,0x304c96,0x7d387c,0x3b778e,0x54457f,0xb17a9b].map((c,i)=>phys('Prismatic alloy '+i,c,.82,.18,{iridescence:1,iridescenceIOR:1.45})):epic?[plate,bright,plate,plate]:[];
 platedDome({rx:1.63,ry:.76,rz:1.40,y:.02,rows:3,columns:14,mat:plate,edge:bronze,base,glow:purple,facets:spectral,lower:1.64});
 ell(0,-.15,0,1.48,.30,1.27,base);
 for(const s of [-1,1]){
  const flank=[[s*.82,.39,.74],[s*1.46,.18,.54],[s*1.98,-.08,-.10],[s*1.48,-.24,-.66],[s*.66,-.14,-.88]];
  tile(flank,.12,plate,body,[0,-1,0],.05);tileRim(flank,.032,bronze);
  const fin=[[s*.72,-.27,.22],[s*1.22,-.59,.02],[s*1.48,-.53,-.43],[s*.8,-.24,-.71]];
  tile(fin,.10,legendary?spectral[s>0?1:3]:plate,body,[0,-1,0],.05);tileRim(fin,.026,bronze);
 }
 const dorsal=[[-.16,.42,-.62],[-.06,.89,-.33],[.14,1.24,-.45],[.47,1.68,-.88],[.34,1.29,-1.13],[.17,.92,-1.28],[.07,.49,-1.27]];
 tile(dorsal,.16,legendary?spectral[2]:plate,body,[1,0,0],.065);tileRim(dorsal,.024,bronze);
 tile([[-.19,.40,-.60],[-.21,.88,-.44],[.11,1.22,-.78],[.02,.73,-1.15]],.08,plate,body,[-1,0,0],.04);
 path([[-.12,.60,-.65],[.02,1.03,-.77],[.23,1.35,-.94],[.40,1.59,-.89]],.026,purple);
 crystalCluster(-1.27,.32,.13,epic?.75:.68,crystals,body,.76,legendary?8:6);
 if(epic)crystalCluster(1.15,.34,-.17,.44,crystals,body,-.55,legendary?5:3);
 ell(0,-.03,1.30,.51,.47,.20,base);torus(0,-.03,1.45,.435,.065,bronze);
 torus(0,-.03,1.51,.34,.022,purple);ell(0,-.03,1.52,.31,.31,.20,green,body,W.ico);
 for(const s of [-1,1]){
  const maw=[[s*.40,.28,1.35],[s*.77,.15,1.13],[s*.63,-.31,1.26],[s*.36,-.39,1.39]];
  tile(maw,.12,plate,body,[0,0,-1],.05);tileRim(maw,.032,bronze);
  path([[s*.48,.24,1.43],[s*.65,-.04,1.40],[s*.47,-.30,1.45]],.028,purple);
 }
 reactor(0,.20,-1.28,.35,bronze,base,purple,body,false,12);
 reactor(-.40,-.20,-1.21,.295,bronze,base,purple,body,false,9);
 reactor(.40,-.20,-1.21,.295,bronze,base,purple,body,false,9);
 return final(.035,(t,a)=>{body.rotation.z=Math.sin(t*1.15)*.018;green.emissiveIntensity=1.8+.35*Math.sin(t*2.4)+a*.45;});
}

// E01 Nefelarca: broad feather-armored owl/ark, two glassy drive pods,
// faceted forward mask, red fan crest, crystal suspended in a vertical armillary.
function nefelarca(T,tier){
 const W=workshop(T,'E01',tier),{body,phys,energy,ell,part,torus,disc,path,tile,tileRim,shell,platedDome,jewel,reactor,animated,final}=W;
 const L=tier===3;
 const black=phys('Midnight armor underbody',0x151d2a,.82,.3),silver=phys('Pale titanium mask',0xb9bec4,.89,.26),gold=phys('Fine armillary trim',L?0xbb9267:0x555e67,.86,.24);
 const feather=phys('Blue-black alloy feathers',0x303f56,.86,.24), glass=phys('Glassy engine cockpit',L?0x513e77:0x173652,.68,.12,{clearcoat:1});
 const cyan=energy('Cyan drive light',0x10cef5,1.5),lime=energy('Lime eye seam',0xb0df30,1.5),red=energy('Red radiant mask crest',0xf93417,1.6);
 const cryst=phys('Iridescent faceted core',0x9bdcf6,.32,.12,{iridescence:1,iridescenceIOR:1.4,clearcoat:1,emissive:0x3582a9,emissiveIntensity:.5});
 const rainbow=L?[0x718aba,0x8c69aa,0x6795a8,0xb7a5cf,0x7765a3,0x9db5ce].map((c,i)=>phys('Prismatic feather '+i,c,.73,.18,{iridescence:1})): [feather,black,feather,feather];
 shell(0,-.05,0,1.30,.52,1.05,black);
 // Overlapping sharp feathers sweep outwards/downwards, layered as metal plates.
 for(let row=0;row<4;row++)for(let i=0;i<14;i++){
  const a=i*TAU/14+row*.12,rad=.53+row*.29,y=.43-row*.13;
  const x=Math.sin(a)*rad,z=Math.cos(a)*rad*.78;
  const outX=Math.sin(a),outZ=Math.cos(a),tx=Math.cos(a)*.19,tz=-Math.sin(a)*.19;
  const verts=[[x-tx,y,z-tz],[x+tx,y,z+tz],[x+outX*.44+tx*.55,y-.10,z+outZ*.39+tz*.55],[x+outX*.66,y-.30,z+outZ*.58],[x+outX*.44-tx*.55,y-.10,z+outZ*.39-tz*.55]];
  tile(verts,.05,rainbow[(i+row*3)%rainbow.length],body,[0,-1,0],.04);
  if(L||i%3===0)path([verts[0],verts[2],verts[3]],.009,gold);
 }
 // Cockpit/drive pods, cyan lower rings, angular folded mask.
 for(const s of [-1,1]){
  ell(s*1.10,-.03,.24,.50,.48,.54,silver);
  ell(s*1.10,.11,.43,.40,.35,.38,glass);
  path([[s*.77,.28,.53],[s*1.08,.46,.39],[s*1.43,.27,.50]],.025,silver);
  torus(s*1.10,-.36,.24,.29,.055,gold,body,'xz');disc(s*1.10,-.39,.24,.23,.08,cyan,body,'y');
  reactor(s*1.12,-.06,-.79,.20,silver,black,cyan,body,false,10);
 }
 const mask=[[-.45,.31,.96],[.45,.31,.96],[.63,.02,1.08],[.31,-.27,1.17],[0,-.86,1.22],[-.31,-.27,1.17],[-.63,.02,1.08]];
 tile(mask,.14,silver,body,[0,0,-1],.12);tileRim(mask,.019,gold);
 for(const s of [-1,1]){
  const eye=[[0,-.20,1.28],[s*.30,-.10,1.18],[s*.48,.02,1.12],[s*.29,-.25,1.23]];
  tile(eye,.035,lime,body,[0,0,-1],.013);
  path([[s*.49,.20,1.03],[s*.30,.34,1.02],[s*.16,.19,1.15]],.026,silver);
 }
 for(let i=0;i<9;i++){const a=(i-4)*.16;linkRed(a);}
 function linkRed(a){path([[0,.19,1.14],[Math.sin(a)*.49,.30+Math.cos(a)*.28,1.04]],.014,red);}
 const back=[[-.42,.30,-1.0],[.42,.30,-1.0],[.56,.13,-1.14],[.47,-.34,-1.16],[.27,-.51,-1.11],[-.27,-.51,-1.11],[-.47,-.34,-1.16],[-.56,.13,-1.14]];
 tile(back,.13,silver,body,[0,0,1],.04);tileRim(back,.036,gold);
 disc(0,-.08,-1.15,.16,.08,gold,body,'z',8);
 for(const s of [-1,1])for(let i=0;i<6;i++)boxVent(s,i);
 function boxVent(s,i){W.box(s*.69,.23-i*.075,-.93,.22,.035,.06,L?gold:cyan);}
 const crown=part(body,0,.81,-.11,'crystal crown');
 torus(0,0,0,.655,.060,gold,crown,'xy');torus(0,0,.05,.58,.028,L?silver:gold,crown,'xy');
 if(L){const orbit=part(crown);orbit.rotation.y=PI/3;torus(0,0,0,.66,.037,gold,orbit,'xy');const orbit2=part(crown);orbit2.rotation.y=-PI/3;torus(0,0,0,.66,.037,gold,orbit2,'xy');}
 for(let i=0;i<6;i++){const a=i*TAU/6;ell(.65*Math.cos(a),.65*Math.sin(a),0,.07,.07,.07,gold,crown,W.ico);}
 const gem=part(crown);jewel(0,0,0,.29,cryst,gem,.82);animated.push((t,a)=>{gem.rotation.y=t*.7;gem.position.y=Math.sin(t*2.1)*.04;});
 return final(.023,(t,a)=>{cyan.emissiveIntensity=1.5+a*.45+.15*Math.sin(t*2);});
}

// E02 Vortiluce: blade-like silver/black (or gold/pearl) body, vertical
// emerald sails, long ruby-lit forward keel and purple spinning tip vanes.
function vortiluce(T,tier){
 const W=workshop(T,'E02',tier),{body,phys,energy,ell,part,link,torus,disc,path,tile,tileRim,shell,jewel,reactor,animated,final}=W;
 const L=tier===3,metal=phys('Angular wing metal',L?0xc9c7b9:0x737f87,.88,.25);
 const dark=phys('Blade chassis',0x1b2831,.84,.28),gold=phys('Structural edges',L?0xb99b53:0x687b78,.93,.21);
 const jade=phys('Emerald membrane',0x087b51,.42,.21,{clearcoat:1,emissive:0x065d39,emissiveIntensity:.50});
 const jade2=phys('Emerald translucent facet',0x269c69,.40,.21,{clearcoat:1,emissive:0x0d7645,emissiveIntensity:.45});
 const ruby=energy('Magenta forward keel',0xc60069,1.85),purple=energy('Violet rotating vanes',0x8f25de,1.3),cyan=energy('Emerald rear drive',0x11dca0,1.5);
 shell(0,.02,0,.56,.46,1.22,dark);
 const keel=[[-.34,.36,.58],[.34,.36,.58],[.52,-.12,.77],[.27,-.39,1.29],[0,-.87,1.98],[-.27,-.39,1.29],[-.52,-.12,.77]];
 tile(keel,.18,metal,body,[0,0,-1],.12);tileRim(keel,.025,gold);
 const magenta=[[-.12,.05,1.12],[.12,.05,1.12],[.17,-.30,1.43],[0,-.81,1.97],[-.17,-.30,1.43]];
 tile(magenta,.035,ruby,body,[0,0,-1],.025);
 jewel(0,.46,.76,.22,cyan,body,.58);
 for(const s of [-1,1]){
  const wing=part(body,s*.39,.14,-.15,'flexible sail '+s);
  // Thick swept landing spar, visible under both sides of the vertical fins.
  const spar=[[0,.18,.30],[s*.58,.30,.16],[s*1.16,.19,-.05],[s*1.81,.05,-.30],[s*1.80,-.12,-.47],[s*.74,-.12,-.48],[0,-.03,.07]];
  tile(spar,.10,metal,wing,[0,-1,0],.08);tileRim(spar,.032,gold,wing);
  path([[0,.21,.23],[s*.6,.35,.12],[s*1.16,.27,-.14],[s*1.79,.11,-.34]],.039,metal,wing);
  // Curved leaf geometry with real back and visible bronze/silver frame.
  const tipY=L?1.68:1.54;
  const inner=[[s*.12,.19,-.32],[s*.21,.74,-.47],[s*.42,1.22,-.42],[s*.91,tipY,-.18],[s*.68,1.15,-.10],[s*1.18,.32,.05]];
  if(!L){tile(inner,.045,jade,wing,[0,0,-1],.045);tileRim(inner,.018,gold,wing);
   for(let j=0;j<5;j++){const y=.30+j*.22;path([[s*.19,y,-.28],[s*(.46+j*.045),y-.08,-.11],[s*(1.08-j*.13),y+.12,-.04]],.014,metal,wing);}
  }else{
   for(let j=0;j<3;j++){
    const y=.26+j*.42,w=1.31-j*.17;
    const leaf=[[s*.14,y,-.36],[s*.30,y+.41,-.43],[s*(w-.24),y+.73,-.20],[s*w,y+.45,-.03],[s*(w-.37),y+.22,.07],[s*.26,y-.03,.03]];
    tile(leaf,.052,j%2?jade2:jade,wing,[0,0,-1],.05);tileRim(leaf,.024,gold,wing);
    path([[s*.17,y,.002],[s*.63,y+.25,.07],[s*w,y+.45,-.03]],.012,gold,wing);
   }
  }
  // Fringed underwing energy feathers; each is a solid slanted taper.
  for(let i=0;i<11;i++){
   const x=s*(.23+i*.102),z=.06-i*.042,y=-.14-(i%2)*.028;
   const tooth=[[x-s*.045,y,z],[x+s*.045,y+.035,z],[x+s*.038,y-.28+(i*.012),z-.05]];
   tile(tooth,.033,jade2,wing,[0,0,-1],.009);
  }
  const rotor=part(wing,s*1.81,.05,-.31,'tip vane rotor');
  disc(0,0,0,.19,.20,dark,rotor);torus(0,0,.12,.17,.025,metal,rotor);jewel(0,0,.16,.09,purple,rotor,.66);
  const rotorHub=part(rotor,0,0,.018);
  for(let k=0;k<4;k++){
   const vane=part(rotorHub);vane.rotation.z=k*PI/2;
   const verts=[[.10,-.03,0],[.28,-.05,.04],[.57,.14,-.05],[.39,.07,.03],[.16,.16,0]];
   tile(verts,.06,purple,vane,[0,0,-1],.025);tileRim(verts,.010,metal,vane);
  }
  animated.push((t,a)=>{wing.rotation.z=s*Math.sin(t*1.7+.4)*(.027+.015*a);rotorHub.rotation.z=s*t*(1.7+a*2.2);});
 }
 reactor(0,-.11,-1.14,.45,gold,dark,cyan,body,false,18);
 for(const s of [-1,1])path([[s*.44,.30,-.71],[s*.27,.50,-.65],[0,.70,-.54]],.043,metal);
 return final(.035,(t,a)=>{ruby.emissiveIntensity=1.8+.25*Math.sin(t*3)+a*.65;body.rotation.z=Math.sin(t*1.3)*.018;});
}

// Mechanical paw + articulated sculpted limb used by the two ground poses.
// Shape and segmentation remain specific to each creature; this is visual only.
function armoredLeg(W,parent,s,x,y,z,style){
 const {part,ell,link,tile,path,torus,box,animated}=W;
 const leg=part(parent,x,y,z,'articulated '+style.name+' limb');
 const {armor,trim,dark,light,scale=1,fore=true,claw=trim}=style;
 const shoulder=ell(0,.06,0,.42*scale,.39*scale,.38*scale,armor,leg,W.ico);
 ell(0,-.07,0,.31*scale,.28*scale,.31*scale,dark,leg);
 const knee=part(leg,s*.12,-.35*scale,fore?.17:-.03,'knee');
 link([0,-.07,0],[s*.12,-.38*scale,fore?.18:-.03],.31*scale,armor,leg,W.taper);
 torus(s*.13,-.33*scale,fore?.17:-.03,.24*scale,.047*scale,trim,leg,'yz');
 ell(0,0,0,.27*scale,.23*scale,.28*scale,trim,knee,W.ico);
 const shin=part(knee,s*.04,-.10,fore?.06:-.02,'ankle');
 for(const a of [-1,1])link([a*.11*scale,.01,0],[a*.15*scale,-.44*scale,.13],.095*scale,dark,shin);
 const guard=[[s*.03,.02,.26],[s*.26,-.08,.20],[s*.25,-.42,.28],[-s*.09,-.48,.32],[-s*.22,-.10,.24]];
 tile(guard,.10*scale,armor,shin,[0,0,-1],.04);path([guard[0],guard[1],guard[2]],.022*scale,trim,shin);
 if(light)path([[s*.23,-.07,.29],[s*.15,-.22,.31],[s*.25,-.34,.32]],.013*scale,light,shin);
 const paw=part(shin,0,-.49*scale,.18,'paw');
 ell(0,0,.04,.35*scale,.20*scale,.40*scale,armor,paw,W.ico);
 for(let toe=0;toe<4;toe++){
  const tx=(toe-1.5)*.17*scale;
  const verts=[[tx-.076*scale,.10*scale,.20*scale],[tx+.076*scale,.10*scale,.20*scale],[tx+.074*scale,-.09*scale,.45*scale],[tx,-.16*scale,.53*scale],[tx-.074*scale,-.09*scale,.45*scale]];
  tile(verts,.09*scale,claw,paw,[0,-1,0],.04*scale);
 }
 animated.push((t,a)=>{leg.rotation.z=s*Math.sin(t*1.5+(fore?0:PI))*(.008+a*.018);knee.rotation.x=Math.sin(t*1.8+(fore?0:PI))*(.023+a*.045);shin.rotation.z=-leg.rotation.z*.65;});
 return leg;
}

// L01 Eclisse Reale: golden feline-like guardian crouched on four paws.
// Layered blade mane, solar corona, asymmetric luminous accents and rear eclipse.
function eclisse(T){
 const W=workshop(T,'L01',3),{body,phys,energy,ell,part,link,torus,disc,path,tile,tileRim,shell,jewel,reactor,animated,final}=W;
 const dark=phys('Blackened purple mechanical chassis',0x25182e,.88,.29);
 const gold=phys('Royal gold trim',0xc7933e,.95,.22),pale=phys('Champagne armor plate',0xc3a67b,.86,.25),bronze=phys('Copper joint alloy',0x755027,.87,.26);
 const magenta=energy('Amethyst mouth and seams',0x9a0bc6,1.65),sun=energy('Solar corona',0xffa20f,1.8),cyan=energy('Azure shoulder star',0x12c7ef,1.45),green=energy('Emerald forelimb circuit',0x42da25,1.4);
 shell(0,.18,-.12,1.04,.84,1.38,dark);
 shell(0,.30,-.50,.92,.63,.89,bronze);
 for(const s of [-1,1]){
  armoredLeg(W,body,s,s*.91,-.08,.76,{name:'royal forepaw',armor:pale,trim:gold,dark,light:s<0?cyan:green,claw:gold,scale:1.0,fore:true});
  armoredLeg(W,body,s,s*.75,-.18,-.93,{name:'royal hindpaw',armor:pale,trim:bronze,dark,light:magenta,claw:gold,scale:.78,fore:false});
  ell(s*.87,.35,.55,.60,.48,.58,pale,body,W.ico);
  const shoulder=[[s*.47,.95,.68],[s*.91,.88,.58],[s*1.34,.47,.52],[s*1.16,.19,.73],[s*.69,.22,.96]];
  tile(shoulder,.12,pale,body,[0,0,-1],.08);tileRim(shoulder,.024,gold);
  const r=part(body,s*1.0,.59,.87,'shoulder gemstone');jewel(0,0,0,.25,s<0?cyan:green,r,.52);
  torus(0,0,.04,.30,.039,gold,r,'xy');for(let i=0;i<8;i++){const a=i*TAU/8;path([[.25*Math.cos(a),.25*Math.sin(a),.10],[.35*Math.cos(a+.08),.35*Math.sin(a+.08),.02]],.018,s<0?cyan:green,r);}
 }
 // Mane is a crown of overlapping faceted metal leaves around the face,
 // not a painted plane; each plate has thickness and a central raised ridge.
 for(let row=0;row<2;row++)for(let i=0;i<14;i++){
  const a=i*TAU/14+row*.12,rr=.55+row*.30;
  const fx=(r,d=0)=>r*Math.sin(a+d),fy=(r,d=0)=>.60+r*Math.cos(a+d);
  const tipR=rr+.43+(i%3)*.05;
  const verts=[[fx(rr,-.19),fy(rr,-.19),.91-row*.11],[fx(rr,.19),fy(rr,.19),.93-row*.11],[fx(rr+.25,.27),fy(rr+.25,.27),1.03-row*.12],[fx(tipR,.09),fy(tipR,.09),.92-row*.18],[fx(rr+.22,-.25),fy(rr+.22,-.25),1.01-row*.12]];
  tile(verts,.095,i%3?pale:gold,body,[0,0,-1],.07);path([verts[0],verts[4],verts[3]],.015,bronze);
 }
 // Three-dimensional feline mask with angular brow, muzzle, violet mouth.
 ell(0,.47,1.10,.49,.49,.42,dark);
 const face=[[-.39,.79,1.32],[-.17,.98,1.37],[0,.89,1.46],[.17,.98,1.37],[.39,.79,1.32],[.36,.41,1.54],[0,.12,1.69],[-.36,.41,1.54]];
 tile(face,.14,pale,body,[0,0,-1],.075);tileRim(face,.022,gold);
 for(const s of [-1,1]){
  const eye=[[s*.06,.65,1.55],[s*.29,.76,1.43],[s*.36,.64,1.45],[s*.14,.56,1.59]];
  tile(eye,.034,magenta,body,[0,0,-1],.012);
  const brow=[[s*.03,.79,1.56],[s*.32,.92,1.34],[s*.46,.75,1.36],[s*.25,.71,1.57]];
  tile(brow,.085,gold,body,[0,0,-1],.035);
  ell(s*.15,.42,1.63,.18,.19,.14,bronze);
  const fang=[[s*.21,.32,1.75],[s*.32,.32,1.65],[s*.28,.03,1.68]];
  tile(fang,.05,gold,body,[0,0,-1],.02);
 }
 ell(0,.30,1.66,.22,.23,.10,magenta);jewel(0,.53,1.74,.075,dark,body,.6);
 // Solar ring rises above the mane; rear is its own eclipse shield.
 const crest=part(body,0,.96,-.28,'solar corona');
 torus(0,0,0,.89,.08,gold,crest,'xy');torus(0,0,.055,.82,.027,sun,crest,'xy');
 for(let i=0;i<18;i++){const a=i*TAU/18;
  const p=(r,d,z)=>[r*Math.sin(a+d),r*Math.cos(a+d),z];
  const verts=[p(.79,-.13,-.01),p(.98,.02,.04),p(1.25,.07,-.07),p(1.01,.18,.005)];
  tile(verts,.075,i%2?pale:gold,crest,[0,0,-1],.03);
 }
 const rear=[[-.80,.48,-1.05],[-.42,.93,-1.13],[0,1.07,-1.21],[.42,.93,-1.13],[.8,.48,-1.05],[.52,-.22,-1.32],[0,-.63,-1.52],[-.52,-.22,-1.32]];
 tile(rear,.14,pale,body,[0,0,1],.10);tileRim(rear,.042,gold);
 torus(0,.32,-1.31,.34,.060,gold);torus(0,.32,-1.38,.30,.025,sun);ell(0,.32,-1.39,.245,.24,.065,dark);
 for(let i=0;i<10;i++){const a=i*TAU/10;path([[.34*Math.sin(a),.32+.34*Math.cos(a),-1.38],[.57*Math.sin(a),.32+.57*Math.cos(a),-1.28]],.016,sun);}
 return final(.007,(t,a)=>{sun.emissiveIntensity=1.7+.35*Math.sin(t*1.8)+a*.45;});
}

// L03 Titano Ossidiana: broad basalt shell with orange seams and jagged
// three-dimensional stone spires, huge square paws and hexagonal lava core.
function titano(T){
 const W=workshop(T,'L03',3),{body,phys,energy,ell,part,link,torus,disc,path,tile,tileRim,shell,platedDome,jewel,reactor,animated,final}=W;
 const rock=phys('Glassy basalt',0x34312f,.62,.42),rock2=phys('Dark broken obsidian',0x1c2024,.65,.40);
 const steel=phys('Weathered bronze-grey frame',0x80736c,.84,.30),lightSteel=phys('Beveled steel edge',0xada096,.84,.28);
 const magma=energy('Molten orange seams',0xff5c0a,1.75),blue=energy('Cyan narrow eye',0x07bcce,1.3),dark=phys('Black chassis',0x171d1f,.83,.32);
 const pt=platedDome({rx:1.65,ry:1.02,rz:1.37,y:.12,rows:4,columns:14,mat:rock,edge:steel,base:rock2,glow:magma,facets:[rock,rock2,rock,steel],lower:1.40,overlap:.025});
 for(let j=0;j<3;j++)for(let i=0;i<14;i++){
  const a=i*TAU/14+j*.12,b=.45+j*.35,p=pt(a,b),x=p[0],y=p[1],z=p[2],h=.17+(i%4)*.065;
  const spike=ell(x,y+h*.44,z,.105+(i%3)*.018,h,.115,rock2,body,W.oct);
  spike.rotation.z=-Math.sin(a)*.22;spike.rotation.x=Math.cos(a)*.22;
  const p2=pt(a+.06,b+.16,1.012);
  path([[x*.99,y+h*.12,z],p2],.012,magma);
 }
 // Wide angular structural skirt in front and behind.
 for(const s of [-1,1]){
  const rim=[[s*.35,.45,1.25],[s*1.37,.44,.86],[s*1.78,.15,.39],[s*1.65,-.09,.08],[s*.68,-.08,1.28]];
  tile(rim,.12,steel,body,[0,-1,0],.05);tileRim(rim,.038,lightSteel);
  armoredLeg(W,body,s,s*1.16,-.12,.70,{name:'obsidian forefoot',armor:rock,trim:steel,dark,light:magma,claw:steel,scale:1.13,fore:true});
  armoredLeg(W,body,s,s*.94,-.12,-1.00,{name:'obsidian hindfoot',armor:rock,trim:steel,dark,light:magma,claw:steel,scale:.84,fore:false});
 }
 const hex=(r,cy,z)=>Array.from({length:6},(_,i)=>[r*Math.cos(i*TAU/6),cy+r*Math.sin(i*TAU/6),z]);
 const cy=.34;
 tile(hex(.65,cy,1.40),.15,lightSteel,body,[0,0,-1],.06);tile(hex(.53,cy,1.47),.10,dark,body,[0,0,-1],.02);
 tileRim(hex(.52,cy,1.53),.050,steel);tileRim(hex(.41,cy,1.57),.024,magma);
 disc(0,cy,1.56,.32,.09,magma,body,'z',6);torus(0,cy,1.65,.28,.022,magma);torus(0,cy,1.67,.18,.018,lightSteel);
 jewel(0,cy,1.68,.12,magma,body,.46,W.ico);
 for(let k=0;k<7;k++){const a=k*TAU/7;path([[.10*Math.cos(a),cy+.10*Math.sin(a),1.69],[.23*Math.cos(a+.23),cy+.23*Math.sin(a+.23),1.67]],.012,lightSteel);}
 for(const s of [-1,1]){
  const eye=[[s*.03,-.17,1.52],[s*.30,-.09,1.47],[s*.36,-.20,1.44],[s*.16,-.26,1.52]];
  tile(eye,.03,blue,body,[0,0,-1],.012);
 }
 const crest=part(body,0,1.19,.22,'dorsal lens capsule');
 ell(0,.04,0,.30,.26,.30,steel,crest);disc(0,.04,.18,.18,.14,dark,crest);
 torus(0,.04,.27,.18,.05,lightSteel,crest);torus(0,.04,.30,.125,.018,steel,crest);
 ell(0,.04,.31,.10,.10,.04,blue,crest);animated.push((t,a)=>{crest.rotation.y=Math.sin(t*.8)*(.055+.15*a);});
 reactor(-.63,.19,-1.30,.38,lightSteel,dark,magma,body,false,16);
 reactor(.63,.19,-1.30,.38,lightSteel,dark,magma,body,false,16);
 const spine=[[-.10,.80,-1.09],[.10,.80,-1.09],[.15,-.30,-1.44],[0,-.55,-1.42],[-.15,-.30,-1.44]];
 tile(spine,.10,lightSteel,body,[0,0,1],.04);
 return final(.004,(t,a)=>{magma.emissiveIntensity=1.6+.32*Math.sin(t*2.15)+a*.4;});
}

// L04 Arca Astrale: blue-and-ivory celestial whale, plated ribs, two
// long flexible front flippers and a rear pair of flukes under an astrolabe.
function arca(T){
 const W=workshop(T,'L04',3),{body,phys,energy,ell,part,link,torus,disc,path,tile,tileRim,shell,platedDome,jewel,reactor,animated,final}=W;
 const navy=phys('Deep celestial enamel',0x17375e,.80,.20,{clearcoat:1}),ivory=phys('Ivory-silver rib plate',0xc4c5bd,.84,.29),gold=phys('Fine celestial brass filigree',0xb68f49,.94,.23);
 const dark=phys('Shadow alloy',0x24303a,.82,.31),cyan=energy('Aqua seam and eyes',0x12cbeb,1.45),amber=energy('Amber celestial inlay',0xf5bd35,1.55);
 const red=energy('Red astrolabe star',0xee263a,1.7),green=energy('Green astrolabe star',0x25cf46,1.55),violet=energy('Violet astrolabe star',0x9e40e7,1.55);
 // Blue dorsal dome over a rounded white ribbed belly, a tapered rear stem.
 shell(0,.05,.22,1.18,.76,1.57,dark);
 platedDome({rx:1.20,ry:.79,rz:1.53,y:.10,z:.22,rows:3,columns:14,mat:navy,edge:gold,base:dark,glow:cyan,lower:1.46});
 ell(0,-.28,.68,1.01,.52,1.03,ivory);
 // The curved silver ribbing follows the real round belly front into depth.
 for(let i=-10;i<=10;i++){
  const x=i*.087;
  const h=Math.sqrt(Math.max(.08,1-x*x/.99));
  const p=[[x-.038,.04*h,1.37+.11*h],[x-.034,-.26*h,1.64-.15*Math.abs(x)],[x-.035,-.62*h,1.19+.10*h],
   [x+.035,-.62*h,1.19+.10*h],[x+.034,-.26*h,1.64-.15*Math.abs(x)],[x+.038,.04*h,1.37+.11*h]];
  tile(p,.035,ivory,body,[0,0,-1],.011);
  path([p[0],p[1],p[2]],.008,gold);
 }
 const brow=[[-.82,.28,1.23],[-.42,.62,1.21],[0,.49,1.48],[.42,.62,1.21],[.82,.28,1.23],[.66,.03,1.45],[.0,.11,1.62],[-.66,.03,1.45]];
 tile(brow,.085,navy,body,[0,0,-1],.055);tileRim(brow,.026,gold);
 jewel(0,.12,1.67,.13,amber,body,.54);torus(0,.12,1.65,.175,.029,gold);
 for(const s of [-1,1]){
  path([[s*.16,.18,1.64],[s*.49,.27,1.48],[s*.73,.17,1.37]],.028,cyan);
  // Golden shoulder joint and thick solid flippers, blue upper/ivory underside.
  const fin=part(body,s*.92,-.13,.54,'flipper '+s);
  ell(0,.03,0,.34,.30,.32,gold,fin,W.ico);torus(s*.17,.03,.08,.21,.037,gold,fin,'yz');
  const plate=[[0,.15,.06],[s*.48,.21,.04],[s*1.05,.04,-.15],[s*1.59,-.27,-.36],[s*1.82,-.60,-.62],[s*1.30,-.43,-.39],[s*.62,-.36,-.12],[s*.07,-.21,.04]];
  tile(plate,.12,ivory,fin,[0,-1,0],.07);tileRim(plate,.028,gold,fin);
  const top=plate.map((p,i)=>[p[0]*.83,p[1]+.045,p[2]-.035]);tile(top,.04,navy,fin,[0,-1,0],.037);tileRim(top,.013,gold,fin);
  for(let j=0;j<6;j++){
   const k=.26+j*.24;
   path([[s*k,.15-.21*k,.04-.31*k],[s*(k+.12),-.11-.27*k,.03-.28*k],[s*(k-.05),-.28-.18*k,-.02-.22*k]],.010,gold,fin);
  }
  animated.push((t,a)=>{fin.rotation.z=s*Math.sin(t*1.35+.3)*(.13+a*.04);fin.rotation.y=s*Math.sin(t*.9)*.024;});
  // Small amber/cyan side pods visible from both directions.
  ell(s*.73,.51,-.35,.47,.33,.41,gold);
  ell(s*.73,.54,-.31,.40,.23,.36,navy);
  for(let i=0;i<5;i++){const x=s*.73+(i-2)*.10;path([[x,.53,-.03],[x,.43,.00]],.014,cyan);}
  reactor(s*.75,.35,-.70,.20,gold,dark,amber,body,false,8);
 }
 const tail=part(body,0,-.13,-1.0,'articulated rear tail');
 ell(0,0,-.40,.49,.36,.77,navy,tail);ell(0,-.03,-.91,.24,.20,.46,ivory,tail);
 for(let j=0;j<5;j++){
  const z=-.10-j*.22;const width=.50-j*.065;
  torus(0,0,z,width,.034,gold,tail,'xy',PI*1.25,-.63);
 }
 for(const s of [-1,1]){
  const fluke=part(tail,0,-.04,-1.07,'rear fluke '+s);
  const plate=[[0,.05,.05],[s*.54,.11,-.09],[s*1.18,.05,-.31],[s*1.71,-.17,-.40],[s*1.81,-.43,-.58],[s*1.13,-.30,-.52],[s*.42,-.18,-.38]];
  tile(plate,.10,ivory,fluke,[0,-1,0],.08);tileRim(plate,.027,gold,fluke);
  const blue=plate.map(p=>[p[0]*.89,p[1]+.05,p[2]+.025]);tile(blue,.035,navy,fluke,[0,-1,0],.04);tileRim(blue,.014,gold,fluke);
  for(let i=0;i<3;i++){
   const x=s*(.42+i*.37),z=-.29-i*.09;
   torus(x,-.03-i*.045,z,.13,.012,gold,fluke,'xz');jewel(x,-.01-i*.04,z,.034,amber,fluke,.50);
  }
  path([[s*.15,.04,-.08],[s*.66,.05,-.22],[s*1.30,-.11,-.39],[s*1.65,-.28,-.47]],.012,gold,fluke);
  animated.push((t,a)=>{fluke.rotation.z=s*Math.sin(t*1.55-.5)*.035;});
 }
 animated.push((t,a)=>{tail.rotation.x=Math.sin(t*1.38+.9)*(.095+a*.03);});
 // Prominent gold orrery: real nested rings with four colored star jewels.
 const crown=part(body,0,1.04,-.45,'four-color astrolabe');
 torus(0,0,0,.77,.060,gold,crown,'xy');torus(0,0,.08,.69,.021,gold,crown,'xy');
 torus(0,0,-.07,.58,.021,gold,crown,'xy');
 for(let i=0;i<20;i++){
  const a=i*TAU/20,r=i%5===0?.97:.85;
  const a0=[.74*Math.cos(a),.74*Math.sin(a),0],a1=[r*Math.cos(a),r*Math.sin(a),0];
  link(a0,a1,i%5===0?.035:.017,gold,crown,W.taper);
  if(i%5===0){const q=jewel(a1[0],a1[1],0,.07,gold,crown,.55);q.rotation.z=a;}
 }
 const orbit=part(crown);
 const stones=[[0,.64,red],[.61,0,amber],[0,-.62,violet],[-.61,0,green]];
 for(const [x,y,m] of stones){torus(x,y,.07,.105,.025,gold,crown);jewel(x,y,.11,.085,m,crown,.72);}
 path([[-.61,0,.01],[0,.025,.01],[.61,0,.01]],.010,gold,crown);
 path([[0,-.62,.01],[.02,0,.01],[0,.64,.01]],.010,gold,crown);
 const orb=part(orbit);torus(0,0,0,.44,.014,gold,orb,'xy');torus(0,0,0,.44,.014,gold,orb,'yz');
 animated.push((t,a)=>{orb.rotation.y=t*.32;orb.rotation.z=Math.sin(t*.6)*.10;});
 return final(.033,(t,a)=>{cyan.emissiveIntensity=1.45+.25*Math.sin(t*1.9)+a*.4;});
}

export function createMotherB(THREE,id,rarity){
 if(!MOTHERS.has(id))return null;
 const tier=rarityRank[rarity]??(id[0]==='L'?3:id[0]==='E'?2:1);
 if((id==='R04'&&tier<1)||(['E01','E02'].includes(id)&&tier<2)||(['L01','L03','L04'].includes(id)&&tier!==3))return null;
 switch(id){
  case 'R04':return squalo(THREE,tier);
  case 'E01':return nefelarca(THREE,tier);
  case 'E02':return vortiluce(THREE,tier);
  case 'L01':return eclisse(THREE);
  case 'L03':return titano(THREE);
  case 'L04':return arca(THREE);
  default:return null;
 }
}
