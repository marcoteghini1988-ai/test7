// Stage-only circular circulation gallery. All surfaces are solid meshes using
// the authored PBR-style raster atlas; no screen-aligned door/"sticker" art.
const T=Math.PI*2,N=128,RI=1.64,RO=2.65,FLOOR=-.62,SPRING=.28,HALF=6*T/N;
const wrap=(v,n)=>(v%n+n)%n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ray=(r,a,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
const sub=(a,b)=>a.map((x,i)=>x-b[i]), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), norm=a=>a.map(x=>x/Math.hypot(...a)), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const theme=(wall,metal,lamp,arch,industrial=false)=>({wall,metal,lamp,arch,industrial});
export const tunnelThemes={
 home:theme([1.13,1.08,1.02],[1.27,1.08,.78],[1.45,1.27,.79],'round'),
 fulmine:theme([.91,1.05,1.23],[1.21,1.03,.73],[.70,1.56,2.4],'bevel'),
 luce:theme([1.44,1.36,1.19],[1.39,1.20,.85],[1.62,1.52,1.18],'round'),
 acqua:theme([.90,1.20,1.22],[1.20,1.08,.80],[.83,1.85,1.75],'round'),
 ombra:theme([.68,.73,.92],[.91,.78,.76],[1.27,.90,2.16],'pointed'),
 metallo:theme([.96,1.01,1.09],[1.32,1.12,.85],[1.85,1.30,.65],'bevel',true),
 ghiaccio:theme([1.09,1.30,1.55],[1.14,1.37,1.61],[.75,1.65,2.2],'pointed'),
 vento:theme([1.35,1.28,1.13],[1.24,1.05,.75],[1.65,1.40,.90],'round'),
 fuoco:theme([1.03,.73,.59],[1.36,.88,.49],[2.5,1.10,.44],'bevel'),
 terra:theme([1.20,.96,.72],[1.22,.91,.62],[1.75,1.10,.55],'pointed'),
 gravita:theme([.83,.77,1.07],[1.05,1.04,1.27],[1.10,.92,2.30],'bevel',true)
};
const tierTints=[[.83,1.23,1.44],[1.42,1.24,.70],[1.46,.75,.53],[1.10,.85,1.55],[.75,1.40,1.09]];
const atlasUV={stone:[0,0],plate:[.5,0],floor:[0,.5],door:[.5,.5]};
const tex=(type,u,v)=>{const [x,y]=atlasUV[type];return[x+.002+.496*clamp(u,0,1),y+.002+.496*clamp(v,0,1)]};
function arch(p,x){
 const t=clamp(Math.abs(x),0,1);
 if(p.arch==='bevel')return .19-.13*Math.pow(Math.max(0,(t-.67)/.33),1.1);
 if(p.arch==='pointed')return -.015+.255*Math.pow(1-t,.80);
 return -.04+.255*Math.sqrt(Math.max(0,1-t*t));
}
const nearest=a=>Math.round(a/(T/4));
const rel=a=>a-nearest(a)*T/4;
export function makeTunnelGeo(slug,count=4){
 const p=tunnelThemes[slug]??tunnelThemes.home,tri=[],N=count===5?160:128,HALF=6*T/N;
 const nearest=a=>Math.round(a/(T/count)),rel=a=>a-nearest(a)*T/count;
 const V=(pos,type,u,v,shade=1,tint=p.wall)=>[...pos,...tex(type,u,v),shade*tint[0],shade*tint[1],shade*tint[2]];
 const quad=(a,b,c,d)=>tri.push(...a,...b,...c,...a,...c,...d);
 const face=(pts,type,shade,tint,us=[0,1,1,0],vs=[1,1,0,0])=>quad(...pts.map((q,i)=>V(q,type,us[i],vs[i],shade,tint)));
 const brighten=a=>.69+.24*Math.pow(Math.cos(rel(a)*2),2);
 function band(r1,y1,r2,y2,type,shade,tint,repeat=24,filter=()=>true){
  for(let i=0;i<N;i++){const a=i*T/N,b=(i+1)*T/N;if(!filter((a+b)*.5))continue;const j=i%(N/repeat),u=j/(N/repeat),v=Math.min(1,u+1/(N/repeat));const L=shade*brighten((a+b)*.5);
   face([ray(r1,a,y1),ray(r1,b,y1),ray(r2,b,y2),ray(r2,a,y2)],type,L,tint,[u,v,v,u]);
  }
 }
 // Floor rings in real perspective, tiled deck pavers and metal border bands.
 for(let j=0;j<4;j++)band(RI+(RO-RI)*j/4,FLOOR,RI+(RO-RI)*(j+1)/4,FLOOR,'floor',.86-j*.035,p.wall,32);
 band(RI+.045,FLOOR+.005,RI+.072,FLOOR+.005,'plate',.88,p.metal,32);
 band(RO-.072,FLOOR+.005,RO-.045,FLOOR+.005,'plate',.88,p.metal,32);
 // The outside continuous annular wall and a vaulted slab under the seating.
 band(RO,FLOOR,RO,SPRING,p.industrial?'plate':'stone',.72,p.wall,16);
 band(RO-.018,FLOOR+.010,RO-.018,FLOOR+.10,'stone',.48,p.wall,32);
 band(RO-.012,SPRING-.085,RO-.012,SPRING-.015,'plate',.90,p.metal,32);
 const roofY=t=>SPRING+.15*Math.sin(Math.PI*t);
 for(let j=0;j<8;j++){const a=j/8,b=(j+1)/8;
  band(RI+(RO-RI)*a,roofY(a),RI+(RO-RI)*b,roofY(b),p.industrial?'plate':'stone',.64,p.wall,32);
 }
 // Inner wall is truly perforated. Its arch opening has no quad drawn below
 // the arch; you can see down the passage and through its depth at all angles.
 for(let i=0;i<N;i++){
  const a=i*T/N,b=(i+1)*T/N,c=(a+b)/2,r=rel(c),k=nearest(c)*T/count,u=(i%8)/8,v=u+.125;
  const opening=Math.abs(r)<HALF-.0001;
  const ya=opening?arch(p,(a-k)/HALF):FLOOR,yb=opening?arch(p,(b-k)/HALF):FLOOR;
  face([ray(RI,a,ya),ray(RI,b,yb),ray(RI,b,SPRING),ray(RI,a,SPRING)],p.industrial?'plate':'stone',brighten(c),p.wall,[u,v,v,u]);
 }
 band(RI+.02,FLOOR+.005,RI+.02,FLOOR+.11,'stone',.53,p.wall,32,a=>Math.abs(rel(a))>HALF+.001);
 band(RI+.025,SPRING-.025,RI+.025,SPRING+.015,'plate',1.05,p.metal,32);
 // Radial boxes are actual extruded solids for buttresses, jambs and lights.
 function box(a,r,y,w,h,d,m,shade,tint){
  const P=(x,Y,z)=>[Math.sin(a)*(r+z)+Math.cos(a)*x,y+Y,Math.cos(a)*(r+z)-Math.sin(a)*x];
  const x=w/2,z=d/2;
  face([P(-x,0,z),P(x,0,z),P(x,h,z),P(-x,h,z)],m,shade,tint);
  face([P(x,0,-z),P(-x,0,-z),P(-x,h,-z),P(x,h,-z)],m,shade*.62,tint);
  face([P(-x,0,-z),P(-x,0,z),P(-x,h,z),P(-x,h,-z)],m,shade*.75,tint);
  face([P(x,0,z),P(x,0,-z),P(x,h,-z),P(x,h,z)],m,shade*.83,tint);
  face([P(-x,h,-z),P(x,h,-z),P(x,h,z),P(-x,h,z)],m,shade*1.14,tint);
 }
 // Vault ribs at tangential intervals provide structural continuity during
 // rotation: they connect inner/outer pillars through the curved ceiling.
 for(let k=0;k<16;k++){
  const a=(k+.5)*T/16;if(Math.abs(rel(a))<HALF+.035)continue;
  box(a,RI+.04,FLOOR,.09,SPRING-FLOOR,.09,p.industrial?'plate':'stone',.85,p.wall);
  box(a,RO-.04,FLOOR,.09,SPRING-FLOOR,.09,p.industrial?'plate':'stone',.70,p.wall);
  for(let j=0;j<8;j++){const f=j/8,g=(j+1)/8;const r=RI+(RO-RI)*f,s=RI+(RO-RI)*g;
   face([ray(r,a-.014,roofY(f)-.04),ray(r,a+.014,roofY(f)-.04),ray(s,a+.014,roofY(g)-.04),ray(s,a-.014,roofY(g)-.04)],'plate',.86,p.metal);
  }
 }
 // Each entry has a distinct color inlaid in thick arch voussoirs; its two
 // open leaf panels are physically anchored to the passage side walls.
 for(let n=0;n<count;n++){
  const a=n*T/count,tint=tierTints[n%tierTints.length],W=RI*Math.sin(HALF),A=RI*Math.cos(HALF);
  const P=(x,r,y)=>[Math.sin(a)*r+Math.cos(a)*x,y,Math.cos(a)*r-Math.sin(a)*x];
  for(const sign of [-1,1]){
   const ja=a+sign*(HALF+.024);
   box(ja,RI+.035,FLOOR,.083,SPRING-FLOOR-.035,.095,'plate',1,p.metal);
   box(ja,RI+.075,FLOOR+.025,.112,.09,.13,'plate',.9,p.metal);
   // Lantern housing, bright glass element, cap and lower cast bracket.
   box(ja+sign*.046,RI+.052,FLOOR+.40,.078,.20,.095,'plate',.98,p.metal);
   box(ja+sign*.046,RI+.108,FLOOR+.426,.048,.145,.023,'plate',2.4,p.lamp);
   box(ja+sign*.046,RI+.094,FLOOR+.61,.10,.018,.12,'plate',1.08,p.metal);
   box(ja+sign*.046,RI+.095,FLOOR+.394,.10,.018,.12,'plate',.70,p.metal);
   // Raised vertical color strip physically recessed within the jamb.
   box(ja,RI+.09,FLOOR+.16,.018,.43,.012,'plate',1.5,tint);
   // Each area's original architecture informs its side recess rather than
   // recoloring the same doorway alone: real solid rails, ducts and piers.
   const pa=ja+sign*.095;
   if(slug==='fulmine'){
    for(let k=0;k<2;k++)box(pa+sign*k*.045,RI+.052,FLOOR+.115,.034,.54-k*.16,.11,'plate',1.25,p.lamp);
    box(pa+sign*.020,RI+.09,FLOOR+.16,.15,.035,.075,'plate',.83,p.metal);
   }else if(slug==='luce'){
    box(pa,RI+.028,FLOOR,.16,.74,.12,'stone',1.27,p.wall);
    for(const y of [FLOOR+.13,FLOOR+.60,FLOOR+.72])box(pa,RI+.08,y,.19,.035,.14,'plate',1.12,p.metal);
   }else if(slug==='acqua'){
    box(pa,RI+.012,FLOOR+.07,.15,.57,.035,'stone',.59,p.wall);
    for(let k=0;k<2;k++)box(pa+sign*k*.035,RI+.05,FLOOR+.105,.025,.51,.025,'plate',1.13,p.lamp);
    box(pa,RI+.07,FLOOR+.08,.14,.045,.10,'plate',1.11,p.metal);
   }else if(slug==='ombra'){
    box(pa,RI+.034,FLOOR,.13,.74,.14,'stone',.65,p.wall);
    for(let k=0;k<3;k++)box(pa,RI+.11,FLOOR+.10+k*.21,.16-k*.025,.10,.045,'plate',.67,p.metal);
   }else if(slug==='metallo'){
    box(pa,RI+.048,FLOOR,.15,.815,.18,'plate',.95,p.metal);
    for(let k=0;k<5;k++)box(pa,RI+.147,FLOOR+.05+k*.151,.17,.025,.025,'plate',1.12,p.metal);
   }else if(slug==='ghiaccio'){
    // Broad faceted icy buttress; geometry catches cool blue reflected light.
    const r=RI+.085,y=FLOOR,x=.105,sp=(dx,Y,R)=>[Math.sin(pa)*R+Math.cos(pa)*dx,Y,Math.cos(pa)*R-Math.sin(pa)*dx];
    const tip=sp(sign*.045,y+.78,r-.022),left=sp(-x,y,r),right=sp(x,y,r),front=sp(0,y+.045,r+.135);
    tri.push(...V(left,'stone',0,1,.95,p.wall),...V(front,'stone',.5,1,1.30,p.wall),...V(tip,'stone',.5,0,1.28,p.wall));
    tri.push(...V(front,'stone',.5,1,1.12,p.wall),...V(right,'stone',1,1,.65,p.wall),...V(tip,'stone',.5,0,1.15,p.wall));
   }else if(slug==='vento'){
    box(pa,RI+.038,FLOOR+.17,.20,.42,.045,'stone',.56,p.wall);
    for(let k=0;k<6;k++)box(pa,RI+.078,FLOOR+.18+k*.063,.20,.018,.034,'plate',1.13,p.metal);
   }else if(slug==='fuoco'){
    box(pa,RI+.022,FLOOR+.09,.16,.61,.09,'plate',.73,p.metal);
    for(let k=0;k<5;k++)box(pa,RI+.081,FLOOR+.13+k*.105,.108,.023,.025,'plate',1.63,p.lamp);
   }else if(slug==='terra'){
    box(pa,RI+.036,FLOOR,.18,.77,.13,'stone',.92,p.wall);
    for(const [w,y] of [[.25,FLOOR],[.21,FLOOR+.14],[.17,FLOOR+.30]])box(pa,RI+.065,y,w,.105,.15,'stone',.96,p.wall);
   }else if(slug==='gravita'){
    box(pa,RI+.042,FLOOR+.10,.118,.63,.09,'plate',.93,p.metal);
    for(let k=0;k<3;k++)box(pa,RI+.095,FLOOR+.14+k*.205,.16,.035,.028,'plate',1.22,p.lamp);
   }
  }
  // Arch masonry and an inner reveal (the dark underside is a real surface).
  for(let j=0;j<16;j++){
   const f=j/16,g=(j+1)/16,x=(f*2-1),z=(g*2-1);
   const u=a+x*HALF,v=a+z*HALF,y=arch(p,x),Y=arch(p,z);
   face([ray(RI+.055,u,y),ray(RI+.055,v,Y),ray(RI+.055,v,Y+.064),ray(RI+.055,u,y+.064)],'plate',.99,p.metal,[f,g,g,f],[.95,.95,.18,.18]);
   face([ray(RI-.065,u,y),ray(RI-.065,v,Y),ray(RI+.055,v,Y),ray(RI+.055,u,y)],'stone',.54,p.wall);
  }
  // Thin bronze identification plaque is attached above arch (text from
  // accessible DOM hit target remains handled by controller, not an image).
  box(a,RI+.074,arch(p,0)+.017,.30,.055,.037,'plate',.98,p.metal);
  // Stone stair passage traverses the actual aperture, sidewalls go all the
  // way from vestibule to the open field. Doors remain visibly folded open.
  const S=9,outer=A+.075,inner=.94,step=(outer-inner)/S,top=FLOOR;
  for(const sign of [-1,1]){
   const edge=sign*(W-.018),out=edge+sign*.058;
   // Side-reveal wall thickness and an anchored open leaf running inward.
   face([P(edge,outer,FLOOR),P(edge,outer+.10,FLOOR),P(edge,outer+.10,SPRING-.03),P(edge,outer,SPRING-.03)],'stone',.72,p.wall);
   face([P(edge,outer,FLOOR),P(out,outer,FLOOR),P(out,outer,SPRING),P(edge,outer,SPRING)],'plate',.86,p.metal);
   face([P(edge-sign*.025,outer-.055,FLOOR+.015),P(edge-sign*.025,outer-.37,FLOOR+.015),P(edge-sign*.025,outer-.37,FLOOR+.69),P(edge-sign*.025,outer-.055,FLOOR+.69)],'door',.94,p.metal);
  }
  for(let j=0;j<S;j++){
   const r=outer-j*step,s=r-step,y=top+(j+1)*(-top)/S,y0=top+j*(-top)/S;
   face([P(-W,r,y),P(W,r,y),P(W,s,y),P(-W,s,y)],'floor',.94+j*.033,p.wall,[0,1,1,0],[.40,.40,.22,.22]);
   face([P(-W,r,y0),P(W,r,y0),P(W,r,y),P(-W,r,y)],'stone',.62+j*.017,p.wall,[0,1,1,0],[.47,.47,.35,.35]);
   for(const sign of [-1,1]){const x=sign*W;
    face([P(x,r,y0),P(x,s,y),P(x,s,y+.78),P(x,r,y0+.78)],'stone',.69+j*.030,p.wall);
    // Narrow rail on the stair wall in element-specific brass/steel.
    face([P(x-sign*.018,r,y0+.49),P(x-sign*.018,s,y+.49),P(x-sign*.018,s,y+.52),P(x-sign*.018,r,y0+.52)],'plate',1.03,p.metal);
   }
   if(j<5)face([P(-W,r,y0+.85),P(W,r,y0+.85),P(W,s,y+.85),P(-W,s,y+.85)],'stone',.62+j*.04,p.wall);
  }
 }
 return tri;
}

// Two genuine relief leaves close each passage, including its arch. They
// slide laterally into the masonry as a single synchronized action.
export function makeTunnelDoors(slug,count=4){
 const p=tunnelThemes[slug]??tunnelThemes.home,span=6*T/(count===5?160:128),W=RI*Math.sin(span),R=RI*Math.cos(span)-.045,result=[];
 for(let i=0;i<count;i++){
  const a=i*T/count;
  for(const sign of [-1,1]){
   const mesh=[],P=(x,r,y)=>[Math.sin(a)*r+Math.cos(a)*x,y,Math.cos(a)*r-Math.sin(a)*x];
   const v=(x,r,y,type,u,V,shade,tint)=>[...P(x,r,y),...tex(type,u,V),shade*tint[0],shade*tint[1],shade*tint[2]];
   const quad=(A,B,C,D)=>mesh.push(...A,...B,...C,...A,...C,...D);
   const tint=p.metal.map((x,k)=>x*(.79+.18*tierTints[i%tierTints.length][k]));
   const low=FLOOR+.022,edge=sign*.006;
   for(let j=0;j<12;j++){
    const x=edge+(sign*W-edge)*j/12,z=edge+(sign*W-edge)*(j+1)/12;
    const high=arch(p,x/W)-.013,H=arch(p,z/W)-.013;
    const U=(x+W)/(2*W),L=(z+W)/(2*W),uv=y=>1-(y-FLOOR)/(.90);
    quad(v(x,R,low,'door',U,uv(low),1.10,tint),v(z,R,low,'door',L,uv(low),1.10,tint),v(z,R,H,'door',L,uv(H),1.10,tint),v(x,R,high,'door',U,uv(high),1.10,tint));
    // Visible thickness and beveled arch cap, not a decaled rectangular cutout.
    quad(v(x,R-.04,high,'plate',.15,.85,.66,p.metal),v(z,R-.04,H,'plate',.22,.85,.66,p.metal),v(z,R,H,'plate',.22,.71,.86,p.metal),v(x,R,high,'plate',.15,.71,.86,p.metal));
   }
   const y=FLOOR+.43,x=sign*.05;
   // Handle relief shares the leaf motion; stone passage lies behind.
   quad(v(x-.014,R+.016,y-.065,'plate',.16,.90,1.35,p.metal),v(x+.014,R+.016,y-.065,'plate',.22,.90,1.35,p.metal),v(x+.014,R+.016,y+.065,'plate',.22,.10,1.35,p.metal),v(x-.014,R+.016,y+.065,'plate',.16,.10,1.35,p.metal));
   result.push({index:i,sign,mesh});
  }
 }
 return result;
}
export function moveDoorLeaf(vertices,index,sign,count,progress){
 const t=clamp(progress/.33,0,1),d=t*t*(3-2*t)*sign*.63,a=index*T/count,dr=-Math.abs(d)*.70,dx=Math.cos(a)*d+Math.sin(a)*dr,dz=-Math.sin(a)*d+Math.cos(a)*dr;
 const arr=new Float32Array(vertices);
 for(let i=0;i<arr.length;i+=8){arr[i]+=dx;arr[i+2]+=dz;}
 return arr;
}

// Home's actual arena-track and seat texture continue across the upper field.
// Five cuts in that bowl align with the physical passages in the gallery.
export function makeHomeFieldGeo(count=5){
 const floor=[],wall=[],N=160;
 function v(q,u,t,s=1){return [...q,u,t,s,s,s]}
 function quad(array,a,b,c,d){array.push(...a,...b,...c,...a,...c,...d)}
 for(let i=0;i<N;i++){
  const a=i*T/N,b=(i+1)*T/N,P=q=>v(ray(1.075,q,0),.5+.499*Math.sin(q),.5+.499*Math.cos(q),1.08);
  floor.push(...v(ray(0,0,0),.5,.5,1.1),...P(a),...P(b));
  const rel=(a+b)/2-Math.round((a+b)/2/(T/count))*T/count;
  if(Math.abs(rel)<.24)continue;
  const u=(i%8)/8,z=u+.125;
  for(let j=0;j<6;j++){
   const r=1.075+j*.117,s=r+.117,y=.018+j*.075,t=.86-j*.105;
   quad(wall,v(ray(r,a,y),u,t,1.08),v(ray(r,b,y),z,t,1.08),v(ray(s,b,y),z,t-.024,1.08),v(ray(s,a,y),u,t-.024,1.08));
   quad(wall,v(ray(s,a,y),u,t,.88),v(ray(s,b,y),z,t,.88),v(ray(s,b,y+.075),z,t-.09,.94),v(ray(s,a,y+.075),u,t-.09,.94));
  }
  quad(wall,v(ray(1.78,a,.46),u,.22,1),v(ray(1.78,b,.46),z,.22,1),v(ray(1.78,b,.76),z,.02,.94),v(ray(1.78,a,.76),u,.02,.94));
 }
 return {floor,wall};
}

// Keep the familiar outer arena silhouette and field, but trim four real
// access corridors in the stands for the restored state only.
export function arcadeFieldGeometry(vertices){
 const out=[];
 for(let i=0;i<vertices.length;i+=24){
  const p=[0,8,16].map(k=>[vertices[i+k],vertices[i+k+1],vertices[i+k+2]]);
  const hit=p.some(q=>{const r=Math.hypot(q[0],q[2]);return r>.99&&r<2.10&&q[1]<.81&&Math.abs(rel(Math.atan2(q[0],q[2])))<HALF*.80;});
  if(!hit)out.push(...vertices.slice(i,i+24));
 }
 return out;
}

export function tunnelCamera(position,travel,w,h,count=4){
 const target=position*T/count,HALF=6*T/(count===5?160:128),t=clamp(travel,0,1),step=clamp((t-.47)/.53,0,1);
 const a=target+.023*(1-clamp(t/.47,0,1)),r=2.52-(2.52-1.61)*clamp(t/.47,0,1)-.69*step;
 const y=FLOOR+.47+.62*step+.008*Math.sin(step*9*T)*Math.sin(step*Math.PI);
 const eye=ray(r,a,y),to=ray(r-.62,target,y-.10*(1-step)),forward=norm(sub(to,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
 const focal=Math.min(w*.72,h*.67),project=p=>{const delta=sub(p,eye),z=dot(delta,forward);return [.5+focal*dot(delta,right)/(w*z),.55-focal*dot(delta,up)/(h*z),z];};
 const P=(x,R,Y)=>[Math.sin(target)*R+Math.cos(target)*x,Y,Math.cos(target)*R-Math.sin(target)*x];
 const W=RI*Math.sin(HALF),corners=[P(-W,RI*Math.cos(HALF),FLOOR),P(W,RI*Math.cos(HALF),FLOOR),P(-W,RI*Math.cos(HALF),.28),P(W,RI*Math.cos(HALF),.28)].map(project);
 const L=clamp(Math.min(...corners.map(x=>x[0])),.01,.85),R=clamp(Math.max(...corners.map(x=>x[0])),L+.08,.99),T0=clamp(Math.min(...corners.map(x=>x[1])),.13,.77),B=clamp(Math.max(...corners.map(x=>x[1])),T0+.12,.84);
 return {eye,forward,right,up,focal,project,hit:[L,T0,R-L,B-T0],angle:target};
}
