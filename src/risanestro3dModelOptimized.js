// Original procedural 3D reconstruction of approved common Risanestro artwork.
// Geometry only. No gameplay state, no external resources or texture cards.
export function createRisanestroModel(THREE) {
 const T=THREE, group=new T.Group();group.name='Risanestro — common';
 const body=new T.Group();group.add(body);
 const materials=[],geometries=[];
 const pMat=(name,parameters)=>{const m=new T.MeshPhysicalMaterial(parameters);m.name=name;materials.push(m);return m;};
 const enamel=pMat('Polished pearl titanium',{color:0xb9c9da,metalness:.78,roughness:.24,clearcoat:1,clearcoatRoughness:.14,envMapIntensity:1.35});
 const dark=pMat('Blue-black rib metal',{color:0x243041,metalness:.84,roughness:.24,clearcoat:.65,envMapIntensity:1.3});
 const edge=pMat('Machined bevels',{color:0x7f99b1,metalness:.92,roughness:.21,clearcoat:.8,envMapIntensity:1.4});
 const gunmetal=pMat('Underside graphite alloy',{color:0x192e33,metalness:.76,roughness:.37});
 const steel=pMat('Tentacle chrome',{color:0x8aa0a9,metalness:.89,roughness:.21,clearcoat:.5});
 const brass=pMat('Socket rings',{color:0x8a7655,metalness:.88,roughness:.29});
 const cyan=pMat('Cyan energized conductor',{color:0x007eaa,emissive:0x0099ce,emissiveIntensity:1.3,metalness:.04,roughness:.26,clearcoat:.2,specularIntensity:.28,toneMapped:false});
 const gemMat=pMat('Faceted cyan crystal',{color:0xffffff,vertexColors:true,emissive:0x004b70,emissiveIntensity:.82,metalness:.12,roughness:.18,clearcoat:.24,specularIntensity:.25,toneMapped:false});
 const gemColors=[0x0886b0,0x11bbdf,0x003d71,0x006d98,0x85edf8].map(x=>new T.Color(x));
 const own=g=>{geometries.push(g);return g;};
 const mesh=(g,m,parent=body)=>{const o=new T.Mesh(g,m);parent.add(o);return o;};
 const pi=Math.PI,ta=pi*2,R=1.14, H=.93;
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const ball=own(new T.SphereGeometry(1,14,10));const tube=own(new T.CylinderGeometry(1,1,1,10,1));const taper=own(new T.CylinderGeometry(.75,1,1,12,1));
 function sphere(x,y,z,sx,sy,sz,m,p=body){const o=mesh(ball,m,p);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;}
 function cylinder(x,y,z,rad,len,m,p=body,g=tube){const o=mesh(g,m,p);o.position.set(x,y,z);o.scale.set(rad,len,rad);return o;}
 function ring(radius,thick,y,m,parent=body,arc=ta,start=0){const g=own(new T.TorusGeometry(radius,thick,8,Math.max(5,Math.ceil(64*arc/ta)),arc));const o=mesh(g,m,parent);o.rotation.x=pi/2;o.rotation.z=start;o.position.y=y;return o;}
 function curve(points,rad,m,p=body,closed=false){const c=new T.CatmullRomCurve3(points,closed,'centripetal');const g=own(new T.TubeGeometry(c,Math.max(10,points.length*3),rad,6,closed));return mesh(g,m,p);}
 function dom(a,b,r=R,h=H){return vec(r*Math.sin(b)*Math.sin(a),.17+h*Math.cos(b),r*Math.sin(b)*Math.cos(a));}
 function shell(a0,a1,b0,b1,r,h){
  const vs=[],ids=[],nu=14,nv=12;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=dom(a0+(a1-a0)*i/nu,b0+(b1-b0)*j/nv,r,h);vs.push(p.x,p.y,p.z);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i;ids.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2);}
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ids);g.computeVertexNormals();
  return g;
 }
 // Solid dome beneath seven-millimetre individual overlapping shell plates.
 const core=mesh(shell(0,ta,.001,pi*.51,R*.976,H*.98),dark);core.material.side=T.DoubleSide;
 // Eight silver overlapping armor leaves, individually beveled at the radial joins.
 for(let i=0;i<8;i++){
  const a0=i*ta/8+.029,a1=(i+1)*ta/8-.029;
  const s=mesh(shell(a0,a1,.048,pi*.488,R,H),enamel);s.material.side=T.DoubleSide;
  for(const a of [a0,a1]){
   const pts=Array.from({length:12},(_,j)=>dom(a,.04+(pi*.488-.04)*j/11,R*1.002,H*1.002));curve(pts,.014,edge);
  }
  curve(Array.from({length:16},(_,j)=>dom(a0+(a1-a0)*j/15,pi*.486,R,H)),.024,edge);
  for(let j=0;j<3;j++){
   const a=a0+(a1-a0)*(.16+.34*j),v=dom(a,1.438,R*1.006,H);sphere(v.x,v.y,v.z,.021,.021,.021,gunmetal);
   const n=v.clone();n.y=0;n.normalize();n.multiplyScalar(.014).add(v);sphere(n.x,n.y,n.z,.012,.012,.012,cyan);
  }
 }
 // Dark ribs, polished sculpted metal runs, pointed crest at front and back.
 for(let i=0;i<8;i++){
  const a=i*ta/8;curve(Array.from({length:16},(_,j)=>dom(a,.02+(pi*.498-.02)*j/15,R*1.009,H*1.008)),i%4===0?.035:.021,dark);
  curve(Array.from({length:13},(_,j)=>dom(a+.014,.035+(pi*.45-.035)*j/12,R*1.018,H*1.013)),.0085,edge);
 }
 const crown=mesh(own(new T.OctahedronGeometry(1,0)),edge);crown.position.y=1.111;crown.scale.set(.068,.106,.065);
 // Heavy tapered skirt, machined stacked underside and separate light windows.
 cylinder(0,.11,0,1.139,.10,gunmetal);ring(1.12,.043,.109,edge);ring(1.098,.039,.018,dark);
 for(let i=0;i<48;i++){const a=i*ta/48+.013;ring(1.13,.021,.060,cyan,body,ta/48-.027,a);}
 sphere(0,-.025,0,1.05,.21,1.05,gunmetal);
 ring(.97,.035,-.119,edge);ring(.973,.019,-.151,cyan);ring(.79,.048,-.209,dark);
 cylinder(0,-.212,0,.58,.10,gunmetal);ring(.56,.033,-.271,edge);ring(.52,.023,-.289,cyan);
 cylinder(0,-.305,0,.34,.07,gunmetal);ring(.315,.026,-.35,brass);sphere(0,-.36,0,.19,.09,.19,edge);
 // Tangential underside machinery, turbine slats and radial metal blocks.
 for(let i=0;i<12;i++){
  const a=i*ta/12,o=new T.Group();o.position.set(.89*Math.sin(a),-.104,.89*Math.cos(a));o.rotation.y=a;body.add(o);
  const block=mesh(own(new T.BoxGeometry(.21,.105,.105)),dark,o);block.rotation.x=-.13;
  const strip=mesh(own(new T.BoxGeometry(.142,.025,.017)),cyan,o);strip.position.set(0,-.032,.061);
 }
 // Sculpted front blossom housing: two layered closed teardrop perimeter rims.
 const outline=[vec(0,.86,.82),vec(-.11,.62,1.01),vec(-.25,.38,1.125),vec(-.22,.19,1.178),vec(-.1,.045,1.187),vec(0,-.21,1.14),vec(.10,.045,1.187),vec(.22,.19,1.178),vec(.25,.38,1.125),vec(.11,.62,1.01)];
 curve(outline,.055,dark,body,true);curve(outline.map(v=>v.clone().add(vec(0,0,.025))),.022,edge,body,true);
 const housing=sphere(0,.30,1.045,.245,.402,.147,gunmetal);housing.rotation.x=-.08;
 // Faceted elongated cyan gemstone, triangular surfaces with a real protruding centre ridge.
 const jewelPos=[0,.71,1.104,-.101,.55,1.18,-.135,.37,1.233,-.10,.20,1.257,0,.025,1.173,.10,.20,1.257,.135,.37,1.233,.101,.55,1.18,0,.38,1.348,0,.38,1.112];
 const gi=[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8,0,9,1,1,9,2,2,9,3,3,9,4,4,9,5,5,9,6,6,9,7,7,9,0];
 const jewel=own(new T.BufferGeometry());jewel.setAttribute('position',new T.Float32BufferAttribute(jewelPos,3));jewel.setIndex(gi);const j=own(jewel.toNonIndexed());j.computeVertexNormals();const cols=[1,0,3,4,1,0,2,3,2,2,2,2,2,2,2,2];const color=[];for(let k=0;k<16;k++)for(let v=0;v<3;v++)color.push(...gemColors[cols[k]].toArray());j.setAttribute('color',new T.Float32BufferAttribute(color,3));mesh(j,gemMat);
 // Rear power impeller exactly opposite the faceted front core.
 const reactor=new T.Group();reactor.position.set(0,.273,-1.083);reactor.rotation.y=pi;body.add(reactor);
 const RR=.363;
 function axial(rad,thick,z,mat){const o=mesh(own(new T.TorusGeometry(rad,thick,8,52)),mat,reactor);o.position.z=z;return o;}
 sphere(0,0,.008,.43,.43,.106,dark,reactor);
 axial(RR,.055,.074,edge);axial(.317,.024,.092,gunmetal);axial(.292,.013,.101,cyan);
 const rotor=new T.Group();reactor.add(rotor);rotor.position.z=.091;
 for(let i=0;i<12;i++){
  const a=i*ta/12;const q=[vec(.09*Math.cos(a),.09*Math.sin(a),0),vec(.19*Math.cos(a+.37),.19*Math.sin(a+.37),.011),vec(.285*Math.cos(a+.25),.285*Math.sin(a+.25),0)];
  curve(q,.022,cyan,rotor);
 }
 sphere(0,0,.116,.128,.128,.072,cyan,reactor);axial(.148,.028,.129,edge);axial(.113,.014,.152,cyan);
 // Six articulated servo tentacles. Each section is a real cylinder on a
 // ball-joint with collars; joints follow coherent low-amplitude traveling waves.
 const tendrils=[];
 for(let k=0;k<6;k++){
  // Ordered as seen in front orthographic art, front/back alternating.
  const a=[-1.07,-.62,-.23,.23,.62,1.07][k],rx=Math.sin(a)*.91,rz=Math.cos(a)*(.64+(k%2)*.15)*(k%2===0?1:-1);
  const x=rx,y=-.145,z=rz;
  cylinder(x,y,z,.103,.13,dark);cylinder(x,-.23,z,.075,.14,brass);
  const root=vec(x,-.28,z),seg=[],joints=[],collars=[];
  for(let n=0;n<6;n++){
   const s=cylinder(0,0,0,1,1,steel),b=cylinder(0,0,0,1,1,n%2?gunmetal:brass);
   seg.push(s);collars.push(b);joints.push(sphere(0,0,0,1,1,1,gunmetal));
  }
  const tip=sphere(0,0,0,.048,.092,.048,cyan);
  const cap=cylinder(0,0,0,.058,.09,brass);
  tendrils.push({root,seg,joints,collars,tip,cap,k});
 }
 // Batch immutable meshes by material to keep the moving 3D unit efficient on mobile.
 const animated=new Set([rotor,...tendrils.flatMap(o=>[...o.seg,...o.joints,...o.collars,o.tip,o.cap])]);
 function ancestorAnimated(o){for(let p=o;p&&p!==body;p=p.parent)if(animated.has(p))return true;return false;}
 function batch(parent,select){
  parent.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(parent.matrixWorld).invert(),sets=new Map();
  parent.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&select(o)){if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(o);}});
  for(const [mat,list] of sets){if(list.length<=1)continue;
   const pos=[],normal=[],inds=[];let offset=0;
   for(const o of list){
    const transform=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),geo=o.geometry.clone();geo.applyMatrix4(transform);
    const p=geo.attributes.position,n=geo.attributes.normal;
    for(let k=0;k<p.array.length;k++)pos.push(p.array[k]);for(let k=0;k<n.array.length;k++)normal.push(n.array[k]);
    if(geo.index){for(let k=0;k<geo.index.count;k++)inds.push(geo.index.getX(k)+offset);}else{for(let k=0;k<p.count;k++)inds.push(k+offset);}
    offset+=p.count;geo.dispose();o.removeFromParent();
   }
   const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(inds);mesh(g,mat,parent);
  }
 }
 batch(body,o=>!ancestorAnimated(o));batch(rotor,()=>true);
 // Retain the mutable local transforms for the procedural solver, but draw
 // the repeated joints, collar rings, rods and glowing caps in six GPU pools.
 const byGeo=new Map(), pools=[];
 for(const d of tendrils)for(const o of [...d.seg,...d.joints,...d.collars,d.tip,d.cap]){
  let byMat=byGeo.get(o.geometry);if(!byMat){byMat=new Map();byGeo.set(o.geometry,byMat)}
  if(!byMat.has(o.material))byMat.set(o.material,[]);byMat.get(o.material).push(o);
 }
 for(const [geo,byMat] of byGeo)for(const [mat,objects] of byMat){
  const instances=new T.InstancedMesh(geo,mat,objects.length);
  instances.name='Articulated '+mat.name;instances.instanceMatrix.setUsage(T.DynamicDrawUsage);
  instances.frustumCulled=false;
  for(const o of objects)o.removeFromParent();
  body.add(instances);pools.push({instances,objects});
 }
 
 const up=vec(0,1,0),tmp=vec(0,0,0),mid=vec(0,0,0);
 function update(t,healingIntensity=0){
  const time=Number.isFinite(t)?t:0;
  body.position.y=.035*Math.sin(time*2.2);body.rotation.z=.02*Math.sin(time*1.8);body.rotation.x=.018*Math.cos(time*1.5);
  rotor.rotation.z=-time*2.1;
  const heal=Math.max(0,Math.min(1,Number(healingIntensity)||0));
  cyan.emissiveIntensity=1.22+.16*Math.sin(time*3.4)+1.4*heal;
  gemMat.emissiveIntensity=.82+1.35*heal;
  for(const {root,seg,joints,collars,tip,cap,k} of tendrils){
   const side=k<3?-1:1,outer=Math.abs(k-2.5)/2.5,reach=1.05+.20*(1-outer),spread=.20+.24*outer;
   const points=Array.from({length:7},(_,n)=>{
    const p=n/6;
    return vec(root.x+side*spread*(p*p)+.055*Math.sin(4.4*p-time*2.5+k*.8)*p,root.y-reach*p+.035*Math.cos(time*2.3+k)*p,root.z+.08*Math.sin(p*4.2+k*.8)+.075*Math.cos(time*2.2-p*3+k)*p);
   });
   for(let n=0;n<6;n++){
    const a=points[n],b=points[n+1],rad=.047-.013*n/5;tmp.subVectors(b,a);const length=tmp.length();mid.copy(a).lerp(b,.5);
    const s=seg[n],c=collars[n],q=joints[n];s.position.copy(mid);s.quaternion.setFromUnitVectors(up,tmp.normalize());s.scale.set(rad,length*.98,rad);
    c.position.copy(a).lerp(b,.15);c.quaternion.copy(s.quaternion);c.scale.set(rad*1.20,.034,rad*1.20);
    q.position.copy(a);q.scale.setScalar(rad*1.05);
   }
   const last=points[6],prev=points[5];tip.position.copy(last).addScaledVector(tmp,-.0);tip.quaternion.copy(seg[5].quaternion);
   cap.quaternion.copy(seg[5].quaternion);cap.position.copy(prev).lerp(last,.83);
  }
  for(const {instances,objects} of pools){
   for(let i=0;i<objects.length;i++){objects[i].updateMatrix();instances.setMatrixAt(i,objects[i].matrix);}
   instances.instanceMatrix.needsUpdate=true;
  }
 }
 update(0);
 return {group,body,update,dispose(){for(const {instances} of pools)instances.dispose();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
