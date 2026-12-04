// Procedural, original 3D landscapes for the thirty official Terrain families.
// A landscape is shared by the four rarities; rarity affects only visual
// intensity, never combat stats, motion timing or target coordinates.
import {terrainOverhaulProfile,terrainOverhaulTier} from './terrainOverhaul.js';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const seedRandom=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)/16777216;};
const paletteColor=(T,p,key)=>new T.Color(p.element[key]);
function floorTexture(T,p,rand){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=512;c.height=768;const x=c.getContext('2d');if(!x)return null;
 const h=n=>'#'+n.toString(16).padStart(6,'0'),b=h(p.element.base),mid=h(p.element.mid),glow=h(p.element.glow);
 const grad=x.createLinearGradient(0,0,512,768);grad.addColorStop(0,b);grad.addColorStop(.5,mid);grad.addColorStop(1,b);x.fillStyle=grad;x.fillRect(0,0,512,768);
 const mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>t*t*(3-2*t);
 const hsh=(xx,yy)=>{let h=Math.imul(xx+311,374761393)^Math.imul(yy+917,668265263)^p.seed;
  h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 const noise=(xx,yy)=>{const i=Math.floor(xx),j=Math.floor(yy),a=smooth(xx-i),b=smooth(yy-j);
  return mix(mix(hsh(i,j),hsh(i+1,j),a),mix(hsh(i,j+1),hsh(i+1,j+1),a),b);};
 const fbm=(xx,yy)=>{let f=0,amp=.52;for(let k=0;k<4;k++){f+=noise(xx,yy)*amp;xx*=2.15;yy*=2.15;amp*=.5;}return f;};
 const rgb=n=>[(n>>16)&255,(n>>8)&255,n&255],base=rgb(p.element.base),midRGB=rgb(p.element.mid),glowRGB=rgb(p.element.glow);
 const img=x.getImageData(0,0,512,768),d=img.data;
 for(let py=0;py<768;py++)for(let px=0;px<512;px++){
  const i=(py*512+px)*4,co=fbm(px*.028,py*.028),fine=noise(px*.25,py*.25);
  // Coherent low-frequency substrate and fine pores make surfaces read as
  // mineral, basalt, sea, ice or dust rather than a flat synthetic gradient.
  let q=clamp((co-.17)*1.5,0,1),em=0;
  if(p.element.theme==='forge'){const ridge=Math.abs(co-.53);em=clamp(1-ridge*34,0,1)*.38;q*=.7;}
  if(p.element.theme==='glacier')q=.48+q*.44;
  if(p.element.theme==='void')q*=.45;
  if(p.element.theme==='rapids'||p.element.theme==='wind')q=clamp(q+.12*Math.sin(py*.075+noise(px*.022,py*.022)*4),0,1);
  for(let c=0;c<3;c++)d[i+c]=clamp(mix(mix(base[c],midRGB[c],q),glowRGB[c],em)+(fine-.5)*18,0,255);
  d[i+3]=255;
 }x.putImageData(img,0,0);
 // A second procedural pass makes actual material pores, seams and flows.
 x.lineCap='round';x.strokeStyle=glow;
 const path=(points,width,alpha=.6)=>{x.globalAlpha=alpha;x.lineWidth=width;x.beginPath();points.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();};
 const theme=p.element.theme;
 if(['forge','geology'].includes(theme)){
  const n=theme==='forge'?14:13;
  for(let k=0;k<n;k++){
   let px=rand()*512,py=rand()*768;const pts=[[px,py]];
   let angle=rand()*TAU;
   for(let j=0;j<8;j++){angle+=(rand()-.5)*1.1;px+=Math.cos(angle)*(22+rand()*27);py+=Math.sin(angle)*(22+rand()*27);pts.push([px,py]);}
   x.strokeStyle='#100c0c';path(pts,theme==='forge'?5:3,.73);x.strokeStyle=glow;path(pts,theme==='forge'?1.5:.8,theme==='forge'?.65:.35);
   for(let j=2;j<pts.length;j+=3){const [u,v]=pts[j],a=angle+.5+(rand()-.5)*1.4;
    path([[u,v],[u+Math.cos(a)*18,v+Math.sin(a)*18],[u+Math.cos(a+.4)*36,v+Math.sin(a+.4)*36]],.8,.45);}
  }
 }else if(['rapids','wind','glacier','void'].includes(theme)){
  for(let i=0;i<39;i++){
   const pts=Array.from({length:25},(_,k)=>[k*23, i*22+Math.sin(k*.47+i*.49)*12+(theme==='wind'?k*2:0)]);
   x.strokeStyle=i%3?glow:'#ffffff';path(pts,theme==='glacier'?.8:1.9,theme==='void'?.13:.22);
  }
 }else if(['metal','ionic'].includes(theme)){
  for(let y=-30;y<768;y+=72)for(let a=-40;a<512;a+=72){
   const o=(y/72%2)*36,pts=[[a+o,y],[a+o+36,y],[a+o+54,y+31],[a+o+36,y+62],[a+o,y+62],[a+o-18,y+31],[a+o,y]];
   x.strokeStyle='#0b1721';path(pts,4,.68);x.strokeStyle=glow;path(pts,1,.30);
  }
 }else if(['solar','orbit'].includes(theme)){
  for(let i=1;i<12;i++){x.globalAlpha=.18;x.lineWidth=i%3?1.5:4;x.beginPath();x.ellipse(256,384,i*38,i*51,0,0,TAU);x.stroke();}
  for(let i=0;i<18;i++){const a=i*TAU/18;path([[256,384],[256+Math.cos(a)*550,384+Math.sin(a)*550]],1,.16);}
 }
 x.globalAlpha=.2;
 for(let i=0;i<1600;i++){x.fillStyle=i%4?b:glow;const s=rand()*2.2+1;x.fillRect(rand()*512,rand()*768,s,s);}
 x.globalAlpha=1;
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,1);tex.anisotropy=4;
 return tex;
}
function toolkit(T,root,p,rand){
 const motion=[],owned=new Set();
 const mat=(color,roughness=.65,metalness=.1,emissive=0x000000,emissiveIntensity=0,extra={})=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity,...extra});owned.add(m);return m;
 };
 const mesh=(geo,m,x=0,y=0,z=0,parent=root)=>{
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;
 };
 const group=(x=0,y=0,z=0,parent=root)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;};
 const box=(x,y,z,w,h,d,m,o=root)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,o);
 const sphere=(x,y,z,r,m,o=root,segments=16)=>mesh(new T.SphereGeometry(r,segments,Math.max(8,segments/2)),m,x,y,z,o);
 const crystal=(x,y,z,r,height,m,o=root,sides=5)=>{
  const g=group(x,y,z,o);mesh(new T.CylinderGeometry(r*.58,r,height*.68,sides),m,0,height*.34,0,g);
  mesh(new T.ConeGeometry(r*.59,height*.32,sides),m,0,height*.84,0,g);return g;
 };
 const rock=(x,y,z,r,m,o=root)=>{
  const geo=new T.IcosahedronGeometry(r,1);const a=geo.getAttribute('position');
  for(let i=0;i<a.count;i++){const vx=a.getX(i),vy=a.getY(i),vz=a.getZ(i),n=.91+.13*Math.sin(vx*19+vy*11+vz*7);a.setXYZ(i,vx*n,vy*n,vz*n);}geo.computeVertexNormals();
  const o1=mesh(geo,m,x,y,z,o);o1.scale.set(.8+rand()*.75,.6+rand()*.85,.8+rand()*.72);o1.rotation.set(rand()*TAU,rand()*TAU,rand()*TAU);return o1;
 };
 const line=(pts,r,m,o=root,closed=false)=>{
  const c=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),closed);return mesh(new T.TubeGeometry(c,Math.max(8,pts.length*3),r,5,closed),m,0,0,0,o);
 };
 const ring=(x,y,z,r,t,m,o=root,rotX=Math.PI/2,arc=TAU)=>{
  const a=mesh(new T.TorusGeometry(r,t,5,Math.max(20,Math.min(100,Math.round(r*13))),arc),m,x,y,z,o);a.rotation.x=rotX;return a;
 };
 const col=(x,y,z,r1,r2,h,m,o=root,sides=8)=>mesh(new T.CylinderGeometry(r1,r2,h,sides),m,x,y+h/2,z,o);
 const boundary=(count=12,radiusX=5.2,radiusZ=7.7)=>Array.from({length:count},(_,i)=>{const a=i*TAU/count+rand()*.2;return [Math.cos(a)*radiusX,Math.sin(a)*radiusZ]});
 const drift=(o,fn)=>{o.userData.terrainDynamic=true;motion.push((time,entry)=>fn(o,time,entry));};
 const glowing=mat(p.element.glow,.35,.35,p.element.glow,.85),bright=mat(p.element.bright,.28,.22,p.element.glow,1.2);
 const stone=mat(new T.Color(p.element.base).lerp(new T.Color(p.element.mid),.28),.87,.12),mid=mat(p.element.mid,.64,.22);
 const translucent=mat(p.element.glow,.24,.14,p.element.glow,.4,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
 function dynamicParticles(type,count,spread=8){
  const positions=new Float32Array(count*3),defaults=[];
  for(let i=0;i<count;i++){const a=rand()*TAU,r=Math.sqrt(rand())*spread;defaults.push([Math.cos(a)*r,rand()*4+.1,Math.sin(a)*r,a,rand()*1.4+.4]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));
  const m=new T.PointsMaterial({color:p.element.bright,size:type==='snow'?.085:.042,transparent:true,opacity:.8,depthWrite:false,sizeAttenuation:true,blending:T.AdditiveBlending});
  owned.add(m);const o=new T.Points(g,m);root.add(o);
  motion.push((time,entry)=>{for(let i=0;i<count;i++){
   const [x,y,z,a,v]=defaults[i],r=i*3;
   if(type==='rain'){positions[r]=x+time*v*.11;positions[r+1]=(y+5-time*v*1.4+500)%5;positions[r+2]=z;}
   else if(type==='orbit'){const w=a+time*v*.1;positions[r]=Math.cos(w)*Math.hypot(x,z);positions[r+1]=y;positions[r+2]=Math.sin(w)*Math.hypot(x,z);}
   else if(type==='snow'){positions[r]=x+Math.sin(time*v+a)*.5;positions[r+1]=(y-time*v*.35+500)%4;positions[r+2]=z+time*.2%2;}
   else {positions[r]=x+Math.sin(time*v+a)*.22;positions[r+1]=(y+time*v*.3)%4;positions[r+2]=z+Math.cos(time*v+a)*.22;}
  }g.attributes.position.needsUpdate=true;m.opacity=.42+.38*entry;});
 }
 return {mat,mesh,group,box,sphere,crystal,rock,line,ring,col,boundary,drift,glowing,bright,stone,mid,translucent,motion,owned,dynamicParticles};
}
const diagonal=(i,n)=>[-4.5+(i/(n-1))*9,-7+(i/(n-1))*14];
function arcPoints(x,y,z,r,span=TAU,count=20,offset=0){
 return Array.from({length:count},(_,i)=>{const a=offset+i*span/(count-1);return[x+Math.cos(a)*r,y,z+Math.sin(a)*r];});
}
function helix(cx,cz,r,h,turns,phase=0,count=36){
 return Array.from({length:count},(_,i)=>{const t=i/(count-1),a=t*turns*TAU+phase;return[cx+Math.cos(a)*r*(.6+.4*t),.1+t*h,cz+Math.sin(a)*r*(.6+.4*t)];});
}
function dome(T,k,x,z,r){
 const g=k.group(x,.02,z);
 const o=k.mesh(new T.SphereGeometry(r,26,14,0,TAU,0,Math.PI/2),k.translucent,0,0,0,g);
 o.scale.y=.45;
 for(let i=0;i<3;i++){const a=i*2.1;const pts=Array.from({length:18},(_,n)=>{const t=n*Math.PI/17;return[Math.cos(t)*r*Math.cos(a),Math.sin(t)*r*.45,Math.cos(t)*r*Math.sin(a)];});k.line(pts,.025,k.glowing,g);}
 k.ring(0,.06,0,r,.045,k.glowing,g);
 return g;
}
// Volumetric element-specific surface primitives. Animated geometries carry
// real deformed vertices; they do not rely on a painted line/particle decal.
function waterWave(T,k,profile,x,z,width,height,depth,phase=0){
 const g=new T.PlaneGeometry(width,depth,28,7);g.rotateX(-Math.PI/2);
 const pos=g.getAttribute('position'),colors=new Float32Array(pos.count*3);
 const original=new Float32Array(pos.array),base=new T.Color(profile.element.mid),crest=new T.Color(profile.element.bright);
 const material=k.mat(0xffffff,.21,.18,profile.element.glow,.10,{vertexColors:true,transparent:true,opacity:.84,side:T.DoubleSide});
 const obj=k.mesh(g,material,x,.045,z);
 function update(t){
  for(let i=0;i<pos.count;i++){
   const xx=original[i*3],zz=original[i*3+2],envelope=Math.pow(Math.max(0,Math.cos((zz/depth)*Math.PI)),2);
   const wave=Math.sin(xx*.9+t*1.35+phase+zz*2.7)*.22+Math.sin(zz*2.2+t*1.15+phase)*.45+.48;
   const y=Math.max(.015,height*envelope*wave);
   pos.setY(i,y);
   const c=base.clone().lerp(crest,Math.pow(clamp(y/height,0,1),2)*.86);
   colors.set([c.r,c.g,c.b],i*3);
  }pos.needsUpdate=true;g.computeVertexNormals();g.getAttribute('color').needsUpdate=true;
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));k.drift(obj,(_,t)=>update(t));update(0);return obj;
}
function radialWaterWave(T,k,profile,x,z,r,width,height,phase=0){
 const a=[],indices=[],colors=[],n=48,m=5;const base=new T.Color(profile.element.mid),crest=new T.Color(profile.element.bright);
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const theta=i*TAU/n,rr=r+(j/m-.5)*width;
  a.push(Math.cos(theta)*rr,0,Math.sin(theta)*rr);
  const q=Math.sin(j*Math.PI/m),c=base.clone().lerp(crest,q*q*.8);colors.push(c.r,c.g,c.b);
  if(i<n&&j<m){const at=i*(m+1)+j;indices.push(at,at+1,at+m+1,at+1,at+m+2,at+m+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const mat=k.mat(0xffffff,.24,.15,profile.element.glow,.12,{vertexColors:true,transparent:true,opacity:.8,side:T.DoubleSide});
 const o=k.mesh(g,mat,x,.035,z);const attr=g.getAttribute('position');
 function update(t){for(let i=0;i<attr.count;i++){const j=i%(m+1),angle=Math.floor(i/(m+1))*TAU/n;
    attr.setY(i,Math.max(.015,height*Math.sin(j*Math.PI/m)*(.65+.35*Math.sin(angle*3-t+phase))));}
  attr.needsUpdate=true;g.computeVertexNormals();}
 k.drift(o,(_,t)=>update(t));update(0);return o;
}
function cycloneVolume(T,k,p,x,z,r,h,phase=0){
 const root=k.group(x,0,z);
 const fog=k.mat(p.element.glow,.5,.04,p.element.glow,.10,{transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false});
 const cone=k.mesh(new T.CylinderGeometry(r,.20,h,24,5,true),fog,0,h*.5,0,root);
 // Twisted ribbons run along the broadening wind funnel.
 for(let j=0;j<3;j++){
  const verts=[],ids=[],segments=60;
  for(let i=0;i<=segments;i++){
   const t=i/segments,a=t*TAU*2.3+j*TAU/3,rad=.24+t*(r-.24);
   for(const side of [-1,1]){
    verts.push(Math.cos(a+side*.15)*rad,t*h+side*.075,Math.sin(a+side*.15)*rad);
   }if(i<segments){const q=i*2;ids.push(q,q+1,q+2,q+1,q+3,q+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(ids);geo.computeVertexNormals();
  const material=k.mat(p.element.bright,.5,.05,p.element.glow,.35,{transparent:true,opacity:.30,side:T.DoubleSide,depthWrite:false});
  k.mesh(geo,material,0,0,0,root);
 }
 k.drift(root,(o,t)=>o.rotation.y=t*.68+phase);return root;
}
function crater(T,k,p,x,z,r,h){
 const g=k.group(x,.05,z);
 const basalt=k.mat(new T.Color(p.element.base).lerp(new T.Color(p.element.mid),.3),.9,.05);
 const outer=k.mesh(new T.CylinderGeometry(r*.53,r,h,10,2,true),basalt,0,h*.5,0,g);
 const inner=k.mesh(new T.CylinderGeometry(r*.48,r*.27,h*.24,10,1,true),k.mid,0,h*.9,0,g);
 k.mesh(new T.CircleGeometry(r*.46,14),k.glowing,0,h*.9,0,g).rotation.x=-Math.PI/2;
 k.ring(0,h*.98,0,r*.50,.045,k.glowing,g);return g;
}
function darkFog(T,k,p,x,z,scale){
 const g=k.group(x,.2,z);
 const mat=k.mat(p.element.base,.9,0,p.element.glow,.13,{transparent:true,opacity:.22,depthWrite:false});
 for(let i=0;i<5;i++){const a=i*TAU/5,o=k.sphere(Math.cos(a)*scale*.3,.10+i*.045,Math.sin(a)*scale*.29,scale*.52,mat,g,12);
  o.scale.set(1,.3+.07*i,.86);}
 k.drift(g,(o,t)=>{o.position.y=.16+.10*Math.sin(t*.55+x+z);o.rotation.y=t*.035;});return g;
}
function forge(T,p,k,rand){
 const {boundary,col,rock,line,ring,group,drift,stone,mid,glowing,bright,dynamicParticles}=k;
 if(p.mode==='ATT'){
  for(let s=0;s<2;s++){
   const pts=Array.from({length:13},(_,i)=>{const [x,z]=diagonal(i,13);return[x+(s?2:-1.5)+Math.sin(i*1.7)*.6,.035,z];});line(pts,.074,glowing);for(let j=2;j<pts.length;j+=4){const [x,y,z]=pts[j];line([[x,y,z],[x+(s?1:-1)*.55,.025,z+.42],[x+(s?1:-1)*1.15,.035,z+.91]],.031,bright);}
  }
  for(const [x,z] of boundary(15)){rock(x,.35,z,.7+rand()*.45,stone);if(rand()>.55){crater(T,k,p,x,z,.56+rand()*.24,.9+rand()*1.0);}}
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<7;i++){const x=s*(4.5+Math.sin(i)*.24),z=-6.6+i*2.2;
   const h=1.1+Math.sin(i*.7)**2*1.0;col(x,0,z,.53,.8,h,stone);ring(x,h*.72,z,.58,.043,glowing);rock(x,h,z,.31,mid);}
  for(let s of [-1,1])line([[-4.8,.15,s*7],[0,.15,s*7.8],[4.8,.15,s*7]],.17,glowing);
 }else{
  const crown=group(0,.15,0);for(let i=0;i<3;i++)ring(0,i*.04,0,2.4+i*1.25,.06,i===1?bright:glowing,crown);
  for(const [x,z] of boundary(10,4.9,7.1)){crater(T,k,p,x,z,.67,1.3);rock(x,1.38,z,.30,glowing);}
  for(let j=0;j<4;j++)line(arcPoints(0,.18,0,3.6,Math.PI*.7,16,j*Math.PI/2),.1,bright,crown);
  drift(crown,(o,t)=>o.rotation.y=t*.055);
 }
 dynamicParticles('ember',170);
}
function rapids(T,p,k,rand){
 const {boundary,rock,line,ring,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 if(p.mode==='ATT'){
  for(let s=0;s<8;s++)waterWave(T,k,p,0,-7+s*2.0,11.3,.46+.08*(s%2),1.35,s*.76);
  for(const [x,z] of boundary(12))rock(x,.1,z,.6+rand()*.6,stone);
 }else if(p.mode==='DEF'){
  const d=dome(T,k,0,0,5);d.scale.z=1.42;drift(d,(o,t)=>o.rotation.y=Math.sin(t*.18)*.025);
  for(const [x,z] of boundary(16)){rock(x,.2,z,.55+rand()*.55,mid);for(let j=0;j<3;j++){const a=j*2.1,dx=Math.cos(a)*.38,dz=Math.sin(a)*.38;line([[x,.25,z],[x+dx*.5,.62,z+dz*.5],[x+dx,1.0+rand()*.5,z+dz]],.07,glowing);k.sphere(x+dx,1.05,z+dz,.09,bright);}}
 }else{
  for(let s of [-1,1])for(let i=0;i<4;i++)radialWaterWave(T,k,p,0,s*3.5,.85+i*.69,.45,.20+i*.025,s*i);
  for(const [x,z] of boundary(12,5,7.1)){rock(x,.1,z,.65,mid);k.crystal(x,.4,z,.18,.9+rand()*.4,translucent);}
 }
 dynamicParticles('orbit',135);
}
function glacier(T,p,k,rand){
 const {boundary,crystal,rock,col,line,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 const ice=k.mat(0x8acada,.21,.18,0x4686aa,.14,{transparent:false});
 if(p.mode==='ATT'){
  for(const [x,z] of boundary(17)){const q=crystal(x,0,z,.24+rand()*.52,1.8+rand()*2.5,ice);q.rotation.z=(rand()-.5)*.34;}
  for(let i=0;i<4;i++)line([[-5.3,.08,-6+i*4],[0,.11,-5+i*4],[5.5,.08,-4+i*4]],.045,bright);
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<9;i++){const z=-7+i*1.7,h=1.45+Math.sin(i*.8)**2*1.9;crystal(s*4.65,0,z,.48,h,ice,undefined,6);crystal(s*4.3,0,z+.48,.26,h*.65,translucent);}
  for(let s of [-1,1])line(arcPoints(0,.12,s*6.4,3.4,Math.PI*.7,18,s>0?-.4:2.7),.075,bright);
 }else{
  for(const [x,z] of boundary(13)){const g=group(x,0,z);rock(0,.1,0,.58,mid,g);for(let j=0;j<5;j++){const a=j*TAU/5;const c=crystal(Math.cos(a)*.44,0,Math.sin(a)*.44,.22,.9+rand()*1.95,ice,g);c.rotation.z=(rand()-.5)*.3;}}
  for(let s of [-1,1])k.ring(0,.025,s*3.2,2.65,.055,glowing);
 }
 dynamicParticles('snow',220);
}
function ionic(T,p,k,rand){
 const {boundary,crystal,col,line,ring,group,drift,stone,mid,glowing,bright,dynamicParticles}=k;
 const arc=(x,z,x2,z2,h=.8)=>line(Array.from({length:18},(_,i)=>{const t=i/17;return[x+(x2-x)*t+(i%2?.12:-.16)+(rand()-.5)*.24,Math.sin(t*Math.PI)*h+.14+(i%2?.13:-.07),z+(z2-z)*t+(rand()-.5)*.32];}),.046,bright);
 if(p.mode==='ATT'){
  for(let j=0;j<6;j++){arc(-5.3+j*.4,-6.8+j*2.2,5.1-j*.4,-2+j*1.45,1.6+rand()*1.4);}
  for(const [x,z] of boundary(10)){col(x,0,z,.14,.35,1.5,mid);k.sphere(x,1.55,z,.17,glowing);}
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<6;i++){const z=-7+i*2.8;col(s*4.8,0,z,.12,.3,2.35,stone);ring(s*4.8,1.8,z,.25,.045,glowing,undefined,0);k.sphere(s*4.8,2.4,z,.17,bright);}
  for(let i=0;i<5;i++){const z=-6.8+i*3.4;line([[-4.8,2.25,z],[-2.5,3.1,z],[0,3.35,z],[2.5,3.1,z],[4.8,2.25,z]],.026,glowing);}
  for(let s of [-1,1])line([[s*4.8,1,-7],[s*4.8,1,0],[s*4.8,1,7]],.035,bright);
 }else{
  const hub=group(0,.06,0);for(let i=0;i<3;i++)ring(0,i*.16,0,1.8+i*.60,.045,i===1?bright:glowing,hub);
  drift(hub,(o,t)=>o.rotation.y=t*.13);
  for(const [x,z] of boundary(8)){col(x,0,z,.34,.58,.65,stone);k.sphere(x,.77,z,.31,glowing);arc(0,0,x,z,.9);}
 }
 dynamicParticles('ember',145);
}
function geology(T,p,k,rand){
 const {boundary,col,rock,line,ring,group,drift,stone,mid,glowing,bright,dynamicParticles}=k;
 if(p.mode==='ATT'){
  for(let i=0;i<11;i++){const [x,z]=diagonal(i,11);line([[x-1,.05,z-1],[x+.1,.08,z],[x+.6,.05,z+1.1]],.13,stone);rock(x-.6,.2,z,.7+rand()*.55,mid);}
  for(const [x,z] of boundary(13)){rock(x,.3,z,1+rand()*.5,stone);rock(x,.55,z,.44,mid);}
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<8;i++){const x=s*4.7,z=-7+i*2.05,h=.9+rand()*.8;col(x,0,z,.63,.78,h,stone,undefined,6);col(x,h,z,.42,.61,.26,mid,undefined,6);ring(x,.55,z,.65,.025,glowing);}
  for(let s of [-1,1])for(let i=0;i<4;i++)rock(-4.1+i*2.7,.48,s*7.5,.9,mid);
 }else{
  for(let i=0;i<4;i++)ring(0,.06,0,1.1+i*1.2,.09,i%2?mid:glowing);
  for(const [x,z] of boundary(12,4.7,6.9)){const o=rock(x,.35,z,.9,stone);k.crystal(x,.3,z,.24,1+rand()*.7,bright);o.rotation.y=rand()*TAU;}
 }
 dynamicParticles('snow',100);
}
function wind(T,p,k,rand){
 const {boundary,rock,line,ring,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 if(p.mode==='ATT'){
  for(let j=0;j<3;j++)cycloneVolume(T,k,p,j===1?3.6:-3.6,-6+j*5.6,1.55,3.4,j*2);
  boundary(10).forEach(([x,z])=>rock(x,.1,z,.4+rand()*.4,mid));
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<4;i++){const pts=Array.from({length:21},(_,j)=>[s*(4.8+Math.sin(j*.37+i*.45)*.25),.28+i*.42,-8+j*.8]);line(pts,.04,i%2?glowing:translucent);}
  for(let s of [-1,1]){const m=k.mat(p.element.glow,.5,.04,p.element.glow,.12,{transparent:true,opacity:.15,side:T.DoubleSide,depthWrite:false});
   const wall=k.mesh(new T.CylinderGeometry(5.2,5.2,2.0,32,4,true,Math.PI/2+s*Math.PI/2,Math.PI*.38),m,0,1,0);wall.scale.z=1.45;}
  for(let s of [-1,1])line(arcPoints(0,.4,s*5.0,3.8,Math.PI,25,s>0?0:Math.PI),.07,bright);
 }else{
  for(let s of [-1,1])cycloneVolume(T,k,p,s*4.1,s*3.3,1.24,2.4,s*2);
  for(let i=0;i<6;i++)line(Array.from({length:17},(_,j)=>[-5.6+j*.7,.10,-6+i*2.2+Math.sin(j*.5+i)*.5]),.034,glowing);
 }
 dynamicParticles('snow',190);
}
function solar(T,p,k,rand){
 const {boundary,col,crystal,line,ring,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 if(p.mode==='ATT'){
  for(let i=0;i<7;i++){const [x,z]=diagonal(i,7);crystal(x,0,z,.28,1.8+rand()*1.2,bright,undefined,6);ring(x,.075,z,.51,.04,glowing);}
  for(const [x,z] of boundary(10)){crystal(x,0,z,.25,.65+rand()*.7,mid);}
 }else if(p.mode==='DEF'){
  const dom=dome(T,k,0,0,5);dom.scale.z=1.35;
  for(let i=0;i<4;i++)ring(0,.15+i*.08,0,3.6+i*.45,.038,i%2?translucent:bright);
  for(const [x,z] of boundary(8)){col(x,0,z,.19,.42,1.15,mid);crystal(x,1.1,z,.28,.85,bright,undefined,6);}
 }else{
  const star=group(0,2,-6.0);k.sphere(0,0,0,.52,bright,star);for(let i=0;i<3;i++)ring(0,0,0,.85+i*.26,.032,glowing,star,.25+i*.45);drift(star,(o,t)=>o.rotation.y=t*.19);
  for(let s of [-1,1])for(let i=0;i<4;i++){const z=-5+i*3.3;line([[s*4.7,.1,z],[s*3.7,1.3,z],[s*2.8,1.8,z]],.055,glowing);crystal(s*4.8,0,z,.3,1.05,bright,undefined,6);}
 }
 dynamicParticles('ember',170);
}
function darkness(T,p,k,rand){
 const {boundary,col,crystal,rock,line,ring,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 if(p.mode==='ATT'){
  const g=group(0,.14,0);for(let i=0;i<4;i++){const path=Array.from({length:28},(_,j)=>{const t=j/27,a=t*TAU*1.3+i*Math.PI/2;return[Math.cos(a)*(1+t*4.6),.04+t*.7,Math.sin(a)*(1+t*6.5)];});line(path,.07,i===0?bright:glowing,g);}
  drift(g,(o,t)=>o.rotation.y=t*.13);
  for(const [x,z] of boundary(10)){rock(x,.20,z,.7,stone);darkFog(T,k,p,x,z,.76);}
 }else if(p.mode==='DEF'){
  const g=group(0,.1,0);for(let i=0;i<4;i++){const a=ring(0,.3+i*.44,0,4.7,.055,translucent,g);a.scale.z=1.35;}drift(g,(o,t)=>o.rotation.y=Math.sin(t*.2)*.035);
  for(const [x,z] of boundary(13)){crystal(x,0,z,.34,1.2+rand()*.8,stone);k.sphere(x,.8,z,.14,glowing);darkFog(T,k,p,x,z,.88);}
 }else{
  const eclipse=group(0,2.1,-5.7);k.sphere(0,0,0,.73,k.mat(0x090613,.9,.03),eclipse);
  ring(0,0,0,.83,.08,glowing,eclipse,0);ring(0,0,0,1.01,.035,bright,eclipse,0);
  for(let i=0;i<3;i++)ring(0,.05,0,2.3+i*1.2,.035,glowing);
  for(const [x,z] of boundary(8)){rock(x,.45,z,.85+rand()*.3,mid);darkFog(T,k,p,x,z,.65);}
 }
 dynamicParticles('orbit',200);
}
function metallurgy(T,p,k,rand){
 const {boundary,col,box,crystal,rock,line,ring,group,drift,stone,mid,glowing,bright,dynamicParticles}=k;
 const alloy=k.mat(0x8ba6b8,.31,.84),dark=k.mat(0x2d3846,.42,.85);
 if(p.mode==='ATT'){
  for(let i=0;i<30;i++){const x=(rand()-.5)*11,z=(rand()-.5)*15,h=rand()*4+.2;const a=crystal(x,h,z,.045+rand()*.07,.22+rand()*.48,i%4?alloy:bright);a.rotation.z=.35+rand()*.3;drift(a,(o,t)=>{o.position.y=(h+5-t*(.5+i%4*.17)+500)%5;});}
  for(const [x,z] of boundary(10))box(x,.17,z,.9,.34,.8,dark);
 }else if(p.mode==='DEF'){
  for(let s of [-1,1])for(let i=0;i<8;i++){const x=s*4.7,z=-7+i*2.1;box(x,.55,z,1.25,1.1,1.64,dark);box(x,1.15,z,1.06,.18,1.35,alloy);
  box(x,.34,z,1.37,.20,1.53,alloy);for(let j=0;j<3;j++)box(x-s*.64,.5+j*.18,z,.08,.10,1.12,dark);line([[x-.38,.57,z-.62],[x-.38,.57,z+.62]],.032,glowing);}
  for(let s of [-1,1])line([[s*4.5,.15,-8],[s*4.5,.15,0],[s*4.5,.15,8]],.09,bright);
 }else{
  const g=group(0,.09,0);for(let i=0;i<3;i++)ring(0,0,0,1.3+i*1.35,.085,i===1?glowing:alloy,g);
  for(let i=0;i<16;i++){const a=i*TAU/16,o=box(Math.cos(a)*3.95,0,Math.sin(a)*3.95,.40,.13,.76,alloy,g);o.rotation.y=-a;}
  drift(g,(o,t)=>o.rotation.y=t*.04);
  for(const [x,z] of boundary(8)){const mech=group(x,.05,z);col(0,0,0,.3,.65,.9,dark,mech);ring(0,.91,0,.51,.11,alloy,mech);for(let j=0;j<8;j++){const a=j*TAU/8;const d=box(Math.cos(a)*.56,.91,Math.sin(a)*.56,.23,.15,.25,alloy,mech);d.rotation.y=-a;}drift(mech,(o,t)=>o.rotation.y=t*.24+z);}
 }
 dynamicParticles('rain',130);
}
function gravity(T,p,k,rand){
 const {boundary,rock,line,ring,group,drift,stone,mid,glowing,bright,translucent,dynamicParticles}=k;
 if(p.mode==='ATT'){
  const spiral=group(0,.08,0);for(let i=0;i<4;i++)line(helix(0,0,1.5+i*.75,1.2,1.5,i*1.6),.045,glowing,spiral);
  drift(spiral,(o,t)=>o.rotation.y=t*.16);
  for(let i=0;i<20;i++){const a=rand()*TAU,r=2.5+rand()*3.2,h=.35+rand()*1.8,o=rock(Math.cos(a)*r,h,Math.sin(a)*r*.9,.22+rand()*.52,mid);drift(o,(m,t)=>{m.position.y=h+Math.sin(t*.8+a)*.21;m.rotation.x=t*.2+a;});}
 }else if(p.mode==='DEF'){
  const shield=group(0,.1,0);for(let i=0;i<3;i++){const r=ring(0,.18+i*.31,0,4.75,.045,i%2?bright:glowing,shield);r.scale.z=1.36;r.rotation.z=i*.15;}drift(shield,(o,t)=>o.rotation.y=t*.055);
  for(const [x,z] of boundary(11)){const o=rock(x,1.65,z,.62+rand()*.30,mid);drift(o,(m,t)=>m.position.y=1.65+Math.sin(t+z)*.3);k.ring(x,.06,z,.59,.034,glowing);}
 }else{
  const core=group(0,1.9,-5.3);k.sphere(0,0,0,.57,k.mat(0x0a0512,.9,0),core);
  for(let i=0;i<4;i++)ring(0,0,0,.8+i*.39,.035,i%2?bright:glowing,core,.25+i*.65);
  drift(core,(o,t)=>{o.rotation.y=t*.16;o.rotation.z=.25*Math.sin(t*.7);});
  for(let i=0;i<18;i++){const a=i*TAU/18,r=3.8,g=group(0,.28,0);rock(Math.cos(a)*r,.30,Math.sin(a)*r,.19+rand()*.25,mid,g);drift(g,(o,t)=>o.rotation.y=t*.075);}
  for(let i=0;i<3;i++)ring(0,.05,0,2.3+i*1.15,.03,translucent);
 }
 dynamicParticles('orbit',180);
}
// Merge immutable siblings by material, preserving all moving assemblies.
function batchStaticTerrain(T,root){
 for(const c of [...root.children]){
  if(!c.isGroup)continue;
  batchStaticTerrain(T,c);
  if(c.userData.terrainDynamic)continue;
  c.updateMatrix();
  for(const v of [...c.children]){v.updateMatrix();const m=new T.Matrix4().multiplyMatrices(c.matrix,v.matrix);m.decompose(v.position,v.quaternion,v.scale);root.add(v);}
  root.remove(c);
 }
 const groups=new Map();
 for(const o of root.children)if(o.isMesh&&!o.userData.terrainDynamic&&!o.material.transparent&&!o.children.length){
  if(!groups.has(o.material))groups.set(o.material,[]);
  groups.get(o.material).push(o);
 }
 for(const [material,meshes] of groups){
  if(meshes.length<2)continue;
  const pos=[],norm=[],uv=[],index=[];
  for(const o of meshes){
   o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),p=g.getAttribute('position'),n=g.getAttribute('normal'),u=g.getAttribute('uv'),base=pos.length/3;
   for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(u?.getX(i)||0,u?.getY(i)||0);}
   if(g.index)for(let i=0;i<g.index.count;i++)index.push(base+g.index.getX(i));else for(let i=0;i<p.count;i++)index.push(base+i);
   g.dispose();o.geometry.dispose();root.remove(o);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeBoundingSphere();
  root.add(new T.Mesh(geo,material));
 }
}
const THEMES={forge,rapids,glacier,ionic,geology,wind,solar,void:darkness,metal:metallurgy,orbit:gravity};
export function createTerrainScene(T,terrainId,{art=false}={}){
 const p=terrainOverhaulProfile(terrainId);if(!p)return null;
 const tier=terrainOverhaulTier(terrainId),rand=seedRandom(p.seed);
 const scene=new T.Scene();scene.background=paletteColor(T,p,'base');scene.fog=new T.FogExp2(p.element.base,art?.027:.045);
 const camera=art?new T.PerspectiveCamera(43,1,0.1,80):new T.OrthographicCamera(-7,7,11,-11,.1,80);
 const root=new T.Group();root.name='terrain-3d-'+p.key;scene.add(root);
 const key=new T.DirectionalLight(p.element.bright,1.8);key.position.set(-5,9,5);scene.add(key);
 const rim=new T.DirectionalLight(p.element.glow,1.35);rim.position.set(6,4,-6);scene.add(rim);
 scene.add(new T.HemisphereLight(p.element.bright,0x111522,1.25));
 const neutral=new T.DirectionalLight(0xcfe4ff,.65);neutral.position.set(-4,7,-5);scene.add(neutral);
 const k=toolkit(T,root,p,rand);
 const tex=floorTexture(T,p,rand);
 const floorMat=k.mat(tex?0xffffff:p.element.mid,p.element.theme==='metal'?.4:.84,p.element.theme==='metal'?.72:.08,0x000000,0,{map:tex,bumpMap:tex,bumpScale:p.element.theme==='rapids'?.035:.10});
 const geo=new T.PlaneGeometry(26,38,52,76);geo.rotateX(-Math.PI/2);
 const v=geo.getAttribute('position');
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i),edge=clamp((Math.abs(x)-3.8)*.35,0,1)+clamp((Math.abs(z)-6.3)*.25,0,.65);
  const wave=Math.sin(x*2.2+z*.55)*Math.cos(z*.9-x*.3);
  v.setY(i,(wave*.055+Math.sin(z*1.7+x*1.3)*.03)*(1+edge*2.2)-.16);
 }geo.computeVertexNormals();k.mesh(geo,floorMat,0,0,0);
 THEMES[p.element.theme](T,p,k,rand);
 batchStaticTerrain(T,root);
 // Upper atmospheric corners ensure full-arena transformation, while the
 // center remains legible behind Mother/Support objects and HP overlays.
 const halo=k.mesh(new T.PlaneGeometry(26,38),k.mat(p.element.glow,.8,0,p.element.glow,.12,{transparent:true,opacity:.035,depthWrite:false}),0,-.02,0);
 halo.rotation.x=-Math.PI/2;
 function resize(width,height){
  const aspect=Math.max(.25,width/Math.max(1,height));
  if(art){camera.aspect=aspect;camera.position.set(5.6,11.5,12.8);camera.lookAt(0,.2,0);}
  else{
   const halfH=10.7,halfW=Math.max(6.35,halfH*aspect);
   camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;
   camera.position.set(0,16.2,11.5);camera.lookAt(0,0,0);
  }camera.updateProjectionMatrix();
 }
 resize(9,16);
 let disposed=false;
 return {scene,camera,profile:p,tier,root,resize,
  update(time,entry=1,intensity=1){if(disposed)return;scene.background.set(p.element.base);
   for(const fn of k.motion)fn(time,entry);key.intensity=(2.0+.14*tier)*clamp(intensity,.25,1.5);rim.intensity=(1.0+.11*tier);
   halo.material.opacity=.035+.018*Math.sin(time*.7)+tier*.009;},
  dispose(){if(disposed)return;disposed=true;const gs=new Set(),ms=new Set(k.owned);scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());tex?.dispose();scene.clear();}
 };
}
