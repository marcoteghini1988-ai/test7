import {VILLAGE_LAMPS} from './worldCatalog.js';
// Original volumetric environmental objects. Geometry uses the world's shared
// material/instance batches; no textures, external assets, collisions or rules.
const TAU=Math.PI*2;
export const WORLD_DETAIL_IDENTITIES=Object.freeze({
 forest:'Irrigation bastion',canyon:'Terraced mineral foundry',toxic:'Sealed chemical gardens',
 clock:'Observatory clockworks',ionic:'Ion relay substations',ocean:'Abyssal habitat and vents',
 shadow:'Penumbra crypts',glacier:'Cryogenic core stations',solar:'Stellar collector fields',
 salvage:'Orbital reclamation yards',lava:'Magmatic conduits',prismatic:'Four-sigil sanctuaries'
});
function movePart(W,pos,parent,fn){const g=W.part(pos,parent);g.userData.worldAnimated=true;g.userData.detailMotion=true;W.animated.push(t=>fn(g,t));return g;}
function details(W,p,position,scale,variant,animated){
 const {material:m,mesh,part}=W;
 const dark=m(p.sky,{metalness:.48,roughness:.53}),ground=m(p.ground,{roughness:.85}),metal=m('#788892',{metalness:.64,roughness:.36}),trim=m('#263844',{metalness:.70,roughness:.38}),accent=m(p.accent,{metalness:.33,roughness:.33,glow:.55}),light=m(p.light,{glow:1.15,roughness:.32});
 const g=part([position.x,0,position.z]);g.scale.setScalar(scale);g.rotation.y=position.angle;
 const put=(kind,mat,x,y,z,a,b,c,rx=0,ry=0,rz=0,segments=12,parent=g)=>mesh(kind,mat,[x,y,z],[a,b,c],[rx,ry,rz],parent,segments);
 const box=(mat,x,y,z,a,b,c,rx=0,ry=0,rz=0,parent=g)=>put('box',mat,x,y,z,a,b,c,rx,ry,rz,12,parent);
 const cyl=(mat,x,y,z,r,h,segments=8,parent=g)=>put('disc',mat,x,y,z,r,h,r,0,0,0,segments,parent);
 const ring=(mat,x,y,z,r,depth=.7,horizontal=false,parent=g)=>put('ring',mat,x,y,z,r,r,depth,horizontal?Math.PI/2:0,0,0,24,parent);
 const globe=(mat,x,y,z,r,parent=g)=>put('sphere',mat,x,y,z,r,r,r,0,0,0,12,parent);
 const crystal=(mat,x,y,z,r,h,parent=g)=>put('crystal',mat,x,y,z,r,h,r,0,0,0,12,parent);
 const wheel=(mat,x,y,z,r)=>{
  const pivot=animated?movePart(W,[x,y,z],g,(o,t)=>{o.rotation.z=t*.32;}):part([x,y,z],g);
  ring(mat,0,0,0,r,1,false,pivot);
  for(let j=0;j<8;j++){const a=j*TAU/8;box(mat,Math.sin(a)*r*.52,Math.cos(a)*r*.52,0,.075,r*.86,.13,0,0,-a,pivot);}
  globe(accent,0,0,.04,r*.19,pivot);return pivot;
 };
 // Distinct designed systems: their construction tells the domain's story.
 switch(p.biome){
 case 'forest': {
  // Mossy aqueduct feeds a small turbine and irrigation basin.
  const moss=m('#436b49',{roughness:.95}),wood=m('#73583e',{roughness:.9}),water=m('#4fabba',{metalness:.25,roughness:.21});
  box(dark,0,.14,0,2.9,.28,2.1);box(water,0,.30,0,2.6,.09,1.76);
  for(const s of [-1,1]){box(moss,s*1.33,.49,0,.24,.52,2.06);box(ground,s*1.14,1.08,-.82,.39,1.55,.38);}
  box(ground,0,1.75,-.82,2.6,.30,.40);box(water,0,1.91,-.82,2.3,.065,.22);
  wheel(wood,0,.89,.3,.73);box(wood,0,.65,1.0,1.9,.13,.24);
  for(let i=0;i<5;i++){put('rock',moss,-1.17+i*.56,.29,-.92,.30,.22,.26,0,i,0);put('cone',moss,-1.17+i*.56,.55,.95,.15,.43,.15,0,i,0,6);}
  break;}
 case 'canyon': {
  // Furnace silo, scaffold with ore hopper, layered quarried rock.
  cyl(dark,-.76,.60,-.25,.62,1.2,8);cyl(metal,-.76,1.23,-.25,.70,.16,8);
  box(accent,-.76,.65,.31,.58,.28,.07);cyl(trim,-.76,1.50,-.25,.21,.55,8);
  for(let i=0;i<3;i++)box(ground,.88,.17+i*.22,-.55,.92-i*.09,.21,.88);
  for(const s of [-1,1])box(trim,s*.97,.92,.76,.12,1.84,.12);
  box(metal,0,1.78,.76,2.05,.17,.16);box(metal,.28,1.40,.76,.27,.4,.25);
  for(let i=0;i<4;i++)box(accent,-.65+i*.42,.32,.90,.13,.08,.21);
  put('cone',trim,.30,1.08,.76,.33,.43,.33,Math.PI,0,0,6);
  break;}
 case 'toxic': {
  // Hermetic filtration greenhouse, visibly piped rather than scattered spheres.
  const glass=m('#738e35',{roughness:.19,metalness:.2}),lime=m('#d7ed62',{glow:.58});
  for(const s of [-1,1]){cyl(trim,s*.78,.17,0,.63,.32,10);cyl(glass,s*.78,.90,0,.52,1.30,12);cyl(metal,s*.78,1.58,0,.60,.16,10);ring(lime,s*.78,.76,0,.55,.9,true);ring(trim,s*.78,1.28,0,.55,.9,true);}
  box(trim,0,1.36,0,.55,.18,.18);box(metal,0,1.01,.42,.20,.60,.16);box(lime,0,.69,.53,.22,.13,.10);
  const rotor=animated?movePart(W,[0,1.94,.2],g,(o,t)=>{o.position.y=1.88+.14*Math.sin(t*1.7);}):part([0,1.94,.2],g);
  globe(lime,0,0,0,.13,rotor);globe(lime,.18,.23,-.07,.09,rotor);
  break;}
 case 'clock': {
  cyl(trim,0,.21,0,1.05,.40,10);box(dark,0,1.02,0,1.20,1.55,.68);box(metal,0,1.83,0,1.45,.18,.82);
  const dial=animated?movePart(W,[0,2.20,.18],g,(o,t)=>{o.rotation.z=t*.11;}):part([0,2.20,.18],g);
  ring(metal,0,0,0,.82,1,false,dial);ring(accent,0,0,.06,.71,.6,false,dial);
  for(let j=0;j<12;j++){const a=j*TAU/12;box(light,Math.sin(a)*.64,Math.cos(a)*.64,.10,.07,.14,.06,0,0,-a,dial);}
  box(accent,0,.27,.14,.07,.57,.09,0,0,.28,dial);box(metal,.22,0,.14,.48,.07,.09,0,0,-.31,dial);
  wheel(trim,-.70,.76,.39,.40);wheel(metal,.52,.54,.39,.34);
  break;}
 case 'ionic': {
  for(const s of [-1,1]){cyl(trim,s*.88,.18,0,.55,.32);cyl(metal,s*.88,.99,0,.20,1.45);for(let i=0;i<5;i++)ring(i%2?metal:accent,s*.88,.50+i*.26,0,.38,.85,true);globe(light,s*.88,1.82,0,.26);}
  box(trim,0,.28,0,1.9,.53,.75);box(accent,0,.39,.39,.68,.10,.07);
  const carrier=animated?movePart(W,[0,1.90,0],g,(o,t)=>{o.rotation.y=t*.75;}):part([0,1.90,0],g);
  box(accent,0,0,0,1.44,.11,.10,0,0,0,carrier);globe(light,0,0,0,.18,carrier);
  break;}
 case 'ocean': {
  const coral=m('#507d9d',{roughness:.81}),reef=m('#75a0aa',{roughness:.78}),glass=m('#23799b',{roughness:.18,metalness:.42});
  cyl(trim,0,.18,-.30,1.18,.35,12);put('sphere',glass,0,.63,-.30,1.05,.67,.89,0,0,0,18);
  ring(accent,0,.62,-.3,.98,.55,true);for(const s of [-1,1]){cyl(reef,s*.98,.35,.82,.30,.65,7);for(let j=0;j<3;j++)put('cone',j%2?coral:reef,s*.98+(j-1)*.19,.72+j*.08,.83,.11,.75,.11,0,0,(j-1)*.32,7);}
  for(let i=0;i<3;i++)ring(light,-.45+i*.45,.70,.39,.16,.45,false);
  const bubbles=animated?movePart(W,[.85,.85,.35],g,(o,t)=>{o.position.y=.75+(t*.45)%1.2;}):part([.85,1.03,.35],g);
  for(let i=0;i<3;i++)globe(accent,(i-1)*.13,i*.29,.07*i,.06+i*.025,bubbles);
  break;}
 case 'shadow': {
  for(const s of [-1,1]){box(dark,s*.93,.18,0,.68,.34,.68);box(ground,s*.93,.98,0,.44,1.60,.49);box(dark,s*.93,1.81,0,.65,.24,.65);box(accent,s*.93,1.08,.27,.075,.65,.055);}
  box(dark,0,2.00,0,2.45,.32,.52);box(ground,-.47,2.23,0,.85,.17,.48,0,0,-.10);
  const gem=animated?movePart(W,[0,1.38,.06],g,(o,t)=>{o.rotation.y=t*.32;o.position.y=1.35+.10*Math.sin(t*1.1);}):part([0,1.38,.06],g);
  crystal(light,0,0,0,.32,.66,gem);ring(accent,0,0,0,.51,.44,false,gem);
  for(let i=0;i<3;i++)box(ground,-.65+i*.43,.13,.72,.31,.22,.46,0,i*.13,0);
  break;}
 case 'glacier': {
  cyl(trim,0,.25,0,1.00,.45,10);cyl(metal,0,.61,0,.67,.24,10);
  for(const s of [-1,1]){box(metal,s*.70,1.02,0,.17,1.12,.17);box(ground,s*.70,1.62,0,.34,.18,.42);put('crystal',ground,s*1.15,.50,.60,.36,.72,.43,0,0,s*.16);}
  const core=animated?movePart(W,[0,1.19,0],g,(o,t)=>{o.rotation.y=t*.37;}):part([0,1.19,0],g);
  crystal(light,0,0,0,.30,.66,core);ring(accent,0,0,0,.52,.45,true,core);
  box(trim,0,1.72,0,1.64,.18,.38);ring(metal,0,.84,0,.69,.8,true);
  break;}
 case 'solar': {
  const cells=m('#35445f',{metalness:.66,roughness:.29});
  for(const s of [-1,1]){
   cyl(trim,s*.78,.42,0,.18,.84);const tilt=animated&&s===1?movePart(W,[s*.78,1.10,0],g,(o,t)=>{o.rotation.x=.42+.12*Math.sin(t*.45);}):part([s*.78,1.10,0],g);
   tilt.rotation.x=.50;box(metal,0,0,0,1.09,.12,1.42,0,0,0,tilt);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(cells,i*.32,.074,j*.42,.29,.035,.385,0,0,0,tilt);
   box(accent,0,.10,-.62,.93,.025,.06,0,0,0,tilt);
  }
  cyl(metal,0,.25,.92,.32,.45);globe(light,0,.67,.92,.20);
  break;}
 case 'salvage': {
  cyl(trim,0,.32,0,.64,.60);put('disc',metal,0,.91,-.10,.72,1.02,.72,Math.PI/2,.20,0,12);
  ring(accent,0,.91,.54,.54,.68,false);wheel(metal,0,.91,.60,.48);
  for(const s of [-1,1]){box(ground,s*.91,.20,.53,.56,.36,.67,0,s*.16,0);box(trim,s*.91,.36,.53,.62,.08,.71);}
  box(metal,.65,.72,-.64,.96,.14,.40,0,.25,-.26);
  break;}
 case 'lava': {
  const molten=m('#f97423',{glow:.9,roughness:.35}),basalt=m('#362623',{roughness:.94});
  cyl(basalt,0,.27,0,1.20,.48,8);cyl(ground,0,.56,0,.86,.22,8);cyl(molten,0,.70,0,.71,.09,8);
  for(const s of [-1,1]){box(basalt,s*1.04,.16,.78,.38,.27,1.24);box(molten,s*1.04,.32,.78,.18,.05,1.18);}
  for(let i=0;i<5;i++){const a=i*TAU/5;put('rock',basalt,Math.sin(a)*.85,.75,Math.cos(a)*.85,.30,.48,.32,0,a,0);}
  const ember=animated?movePart(W,[0,.76,0],g,(o,t)=>{o.position.y=.76+(t*.37)%1.10;o.rotation.y=t*.6;}):part([0,1.10,0],g);
  for(let i=0;i<4;i++)crystal(molten,(i-1.5)*.15,.13*i,.06*i,.06,.12,ember);
  break;}
 case 'prismatic': {
  const colors=['#fa72b0','#56dfbb','#f7d36e','#9e9aff'];
  cyl(trim,0,.20,0,1.24,.38,8);cyl(metal,0,.41,0,1.09,.09,8);
  for(let i=0;i<4;i++){const a=(i+.5)*TAU/4,x=Math.sin(a)*.72,z=Math.cos(a)*.72,gem=m(colors[i],{metalness:.35,roughness:.24,glow:.82});cyl(dark,x,.62,z,.23,.40,6);crystal(gem,x,1.11,z,.21,.47);}
  const sigil=animated?movePart(W,[0,1.22,0],g,(o,t)=>{o.rotation.y=t*.40;}):part([0,1.22,0],g);
  ring(light,0,0,0,.61,.52,true,sigil);crystal(accent,0,.04,0,.25,.42,sigil);
  break;}
 }
 return g;
}
export function enrichBiome(W,p,points,nearRoute,{arena=false}={}){
 const locations=[];
 if(arena){for(const [x,z] of [[-12.9,-4.5],[12.9,-4.5],[-12.2,7.1],[12.2,7.1]])locations.push({x,z,angle:Math.atan2(-x,-z)});}
 else{
  // Anchor designed installations beside sectors 2/5/8, always beyond the
  // entire walkable corridor. Avoid duplicating any route or chest.
  for(const idx of [2,5,8]){
   const src=points[idx]??points.at(-2);let chosen=null;
   for(let radius=4.4;radius<=7.2&&!chosen;radius+=.7)for(let k=0;k<12;k++){
    const angle=(k+idx*.19+p.order*.13)*TAU/12,x=src[0]+Math.cos(angle)*radius,z=src[1]+Math.sin(angle)*radius;
    if(Math.abs(x)>13||z<-20||z>14||nearRoute(x,z,points,4.0)||locations.some(v=>Math.hypot(v.x-x,v.z-z)<4.0))continue;
    chosen={x,z,angle:Math.atan2(src[0]-x,src[1]-z)};break;
   }
   if(chosen)locations.push(chosen);
  }
 }
 locations.forEach((v,i)=>details(W,p,v,arena?1.15:1.03,i,i===0));
 W.group.userData.domainDetails={identity:WORLD_DETAIL_IDENTITIES[p.biome],sites:locations.map(x=>({x:x.x,z:x.z})),animatedSites:locations.length?1:0};
}
// Artisan village geometry based on the approved warm village reference. Meshes
// are solid architecture, NOT billboard renders of the old isometric images.
export const VILLAGE_TEXTURES=Object.freeze(['ground-warm','pavement-warm','ground-muted','pavement-muted','grass','sandstone','stucco','terracotta','copper','basalt','wood']);
export function createWarmVillageMaterials(W){
 const {T,material:m}=W,assetRoot=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/village-warm/';
 const textures=[];
 function textured(file,color,repeat=1,roughness=.8,metalness=0,bump=.02){
  const mat=m(color,{roughness,metalness});if(typeof document!=='undefined'){
   const tex=new T.TextureLoader().load(assetRoot+file+'.webp');tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,repeat);tex.anisotropy=8;mat.map=tex;mat.bumpMap=tex;mat.bumpScale=bump;mat.needsUpdate=true;textures.push(tex);
  }return mat;
 }
 const a={
  ground:textured('ground-muted','#c7c1ae',1,.98,0,.05),pave:textured('pavement-muted','#dddcd2',1,.93,0,.035),grass:textured('grass','#c7c9ad',1,.98,0,.03),roadEdge:m('#988b76',{roughness:.99}),
  stone:textured('sandstone','#d6ac85',1,.84,0,.03),stucco:textured('stucco','#dfc1a0',1,.83,0,.02),
  brick:textured('terracotta','#d0967c',1,.8,0,.025),copper:textured('copper','#9fbcb0',1,.43,.45,.025),
  basalt:textured('basalt','#af9385',1,.91,.03,.03),wood:textured('wood','#ba9578',1,.83,.02,.018),
  trim:m('#d5aa75',{roughness:.79}),sand:m('#bd8c60',{roughness:.8}),iron:m('#594b43',{metalness:.55,roughness:.48}),
  bronze:m('#a86b3e',{metalness:.64,roughness:.39}),gold:m('#c89954',{metalness:.55,roughness:.32}),dark:m('#322521',{roughness:.9}),
  glass:m('#589a90',{metalness:.38,roughness:.23}),glassDark:m('#375952',{metalness:.24,roughness:.26}),
  light:m('#ffd179',{glow:1.15,roughness:.45}),textile:m('#b64f36',{roughness:.99}),cloth:m('#e0b375',{roughness:.98}),
  leaf:m('#506339',{roughness:.95}),leafLight:m('#758b43',{roughness:.92}),leafDark:m('#324b32',{roughness:.95}),
  soil:m('#694a31',{roughness:1}),flow:m('#b8e5d7',{metalness:.09,roughness:.25}),water:m('#418f8b',{metalness:.32,roughness:.19}),aqua:m('#a3e7d2',{metalness:.24,roughness:.18,opacity:.5}),
  white:m('#f5e1b3',{roughness:.7}),red:m('#a34b31',{metalness:.1,roughness:.72}),teal:m('#4c887d',{roughness:.68}),
  shadow:m('#32241b',{roughness:1,opacity:.22,side:T.DoubleSide})
 };a.dispose=()=>textures.forEach(t=>t.dispose());return a;
}
function kit(W,A,parent,offset=[0,0,0]){
 const {mesh,part}=W;
 const p=part(offset,parent);const put=(type,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,n=12,par=p)=>mesh(type,mat,[x,y,z],[sx,sy,sz],[rx,ry,rz],par,n);
 const box=(mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,par=p)=>put('box',mat,x,y,z,sx,sy,sz,rx,ry,rz,12,par);
 const cyl=(mat,x,y,z,r,h,n=16,par=p)=>put('disc',mat,x,y,z,r,h,r,0,0,0,n,par);
 const sphere=(mat,x,y,z,sx,sy=sx,sz=sx,par=p)=>put('sphere',mat,x,y,z,sx,sy,sz,0,0,0,12,par);
 const ring=(mat,x,y,z,r,depth=.8,horizontal=false,par=p)=>put('ring',mat,x,y,z,r,r,depth,horizontal?Math.PI/2:0,0,0,24,par);
 const bar=(mat,x1,y1,z1,x2,y2,z2,width=.1,depth=width,par=p)=>{
  // Bars oriented along the endpoint pair using actual quaternion, with stable box geometry.
  const T=W.T,v=new T.Vector3(x2-x1,y2-y1,z2-z1),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());const el=box(mat,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,width,v.length(),depth,0,0,0,par);el.quaternion.copy(q);return el;
 };
 return {p,put,box,cyl,sphere,ring,bar};
}
function archWindow(K,A,x,y,z,w,h,{door=false,angle=0,accent=A.glass}={}){
 const {box,put,bar}=K,p=Math.min(w*.5,h*.43),bottom=y-h*.5,top=bottom+h-p;
 // Recessed arch-shaped glazing and solid masonry voussoirs; every wall fitting
 // has side columns, layered sill, lintel arch and dark reveal.
 box(A.dark,x,bottom+(h-p)*.5,z,w,h-p,.10,0,angle,0);
 for(let i=0;i<8;i++){const theta=(i+.5)*Math.PI/8,xx=Math.cos(theta)*p,yy=Math.sin(theta)*p;
  box(A.dark,x+Math.cos(angle)*xx,top+yy*.62,z-Math.sin(angle)*xx,w*.19,p*.70,.10,0,angle,0);
 }
 const rail=door?A.wood:accent;box(rail,x,bottom+(h-p)*.5,z+.064*Math.cos(angle),w*.77,h-p-.14,.095,0,angle,0);
 for(const s of [-1,1]){let xx=s*(w*.5+.075);box(A.trim,x+xx*Math.cos(angle),bottom+(h-p)*.5,z-xx*Math.sin(angle),.15,h-p+.09,.18,0,angle,0);}
 for(let i=0;i<9;i++){
  const t=(i+.5)*Math.PI/9,xx=(p+.08)*Math.cos(t),yy=(p+.08)*Math.sin(t);box(i===4?A.gold:A.trim,x+xx*Math.cos(angle),top+yy,z-xx*Math.sin(angle),.22,.15,.19,0,angle,-Math.PI/2+t);
 }
 if(!door){box(A.iron,x,bottom+.44*(h-p),z+.115*Math.cos(angle),w*.79,.07,.08,0,angle,0);box(A.gold,x,bottom+.42*(h-p),z+.12*Math.cos(angle),.045,.77*(h-p),.08,0,angle,0);box(A.trim,x,bottom-.06,z+.10*Math.cos(angle),w+.3,.13,.26,0,angle,0);}
 else{for(let q of [-1,1])box(A.gold,x+q*.12,bottom+.48*(h-p),z+.18,.07,.16,.08);box(A.bronze,x,bottom+.12,z+.12,w*.68,.095,.07);}
}
function steps(K,A,z,w=2.2){for(let j=0;j<3;j++){const d=.95-j*.23;K.box(j===2?A.trim:A.stone,0,.07+j*.11,z-.05-j*.075,w-j*.08,.14,d);}}
function roof(K,A,x,y,z,w,d,h,mat=A.brick){
 // Two fully volumetric sloping roofs, tile map on each, and solid gable ends.
 const {box,put,bar}=K,half=w/2,theta=Math.atan2(h,half),length=Math.hypot(half,h)+.25;
 for(const s of [-1,1]){box(mat,x+s*half*.50,y+h*.5,z,length,.16,d+.35,0,0,-s*theta);box(A.bronze,x+s*(half+.1),y-.03,z,.12,.18,d+.58);}
 put('gable',A.stucco,x,y,z-d*.5,w,h,d,0,0,0,12);
 box(A.bronze,x,y+h+.08,z,.22,.20,d+.52);
 for(const s of [-1,1])for(const end of [-1,1])bar(A.trim,x+s*(half+.09),y-.02,z+end*(d*.5+.22),x,y+h+.11,z+end*(d*.5+.22),.13,.14);
 // Gutters and downpipes with true cylindrical elbows.
 for(const s of [-1,1])box(A.iron,x+s*(half+.16),y-.10,z,.10,.10,d+.5);
}
function vault(K,A,x,y,z,w,d,h,mat=A.copper){
 const {box,bar}=K,n=14;const profile=t=>[x+w*.5*Math.cos(t),y+h*Math.sin(t)];
 for(let i=0;i<n;i++){const t=i*Math.PI/n,u=(i+1)*Math.PI/n,[x0,y0]=profile(t),[x1,y1]=profile(u),angle=Math.atan2(y1-y0,x1-x0);box(mat,(x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0)+.045,.115,d+.27,0,0,angle);
  for(let j=0;j<4;j++){const dz=z+(j/3-.5)*(d+.31);bar(A.bronze,x0,y0+.06,dz,x1,y1+.06,dz,.115,.14);}}
 for(const z1 of [z-d*.5-.15,z+d*.5+.15])for(let i=0;i<n;i++){const [x0,y0]=profile(i*Math.PI/n),[x1,y1]=profile((i+1)*Math.PI/n);bar(A.trim,x0,y0,z1,x1,y1,z1,.14,.17);}
}
function masonryCorner(K,A,x,z,h=3){for(let i=0;i<Math.ceil(h/.38);i++)K.box(i%2?A.trim:A.stone,x,.25+i*.38,z,.38,.34,.39);}
function chimney(K,A,x,y,z,h=.8){K.box(A.stone,x,y+h*.5,z,.56,h,.51);K.box(A.trim,x,y+h,z,.68,.13,.62);K.box(A.iron,x,y+h+.14,z,.47,.13,.43);}
function lamp(K,A,x,y,z){K.box(A.bronze,x,y+.50,z,.105,1,.10);K.box(A.bronze,x+.15,y+.94,z,.34,.08,.08);K.box(A.iron,x+.30,y+.76,z,.35,.085,.32);K.box(A.light,x+.30,y+.59,z,.25,.26,.24);K.box(A.bronze,x+.30,y+.41,z,.31,.08,.29);for(const sx of [-1,1])for(const sz of [-1,1])K.box(A.iron,x+.30+sx*.125,y+.59,z+sz*.12,.034,.29,.034);}
function facadeBelt(K,A,w,h,d){for(const s of [-1,1]){masonryCorner(K,A,s*(w*.5-.06),d*.5,h);masonryCorner(K,A,s*(w*.5-.06),-d*.5,h);}
 K.box(A.trim,0,.22,0,w+.19,.27,d+.19);K.box(A.trim,0,h-.15,0,w+.18,.16,d+.18);}
function gear(K,A,x,y,z,r=.54,animated=false,W=null){const p=animated?movePart(W,[x,y,z],K.p,(o,t)=>o.rotation.z=-t*.24):W?.part([x,y,z],K.p)||K.p;const offset=p===K.p?[x,y,z]:[0,0,0],a=offset;
 K.ring(A.bronze,...a,r,1.5,false,p);K.ring(A.gold,...a,r*.73,.85,false,p);K.put('disc',A.iron,a[0],a[1],a[2],r*.28,.10,r*.28,Math.PI/2,0,0,12,p);
 for(let i=0;i<10;i++){const t=i*2*Math.PI/10;K.box(A.bronze,a[0]+Math.cos(t)*r,a[1]+Math.sin(t)*r,a[2],r*.30,r*.20,.17,0,0,t,p);if(i%2===0)K.box(A.gold,a[0]+Math.cos(t)*r*.42,a[1]+Math.sin(t)*r*.42,a[2],r*.7,.07,.10,0,0,t,p);}}
export function buildWarmVillageLandmark(W,A,b){
 const K=kit(W,A,W.group,[b.x,0,b.z]),{box,cyl,put,sphere,ring,bar}=K,id=b.id;
 K.p.name='Warm artisan '+id;
 if(id==='arena'){
  // Open-air arena, stone ring wall, buttresses, red textile standards.
  cyl(A.basalt,0,.02,0,4.06,.23,40);cyl(A.pave,0,.155,0,2.9,.06,40);ring(A.bronze,0,.20,0,2.85,1.0,true);
  for(let i=0;i<24;i++){let t=i*TAU/24,front=Math.sin(t)>.90&&Math.abs(Math.cos(t))<.28;if(front)continue;let x=Math.cos(t)*3.50,z=Math.sin(t)*3.50;
   box(A.basalt,x,1.07,z,.98,1.92,.63,0,Math.PI/2-t,0);box(A.stone,x,.18,z,1.06,.24,.79,0,Math.PI/2-t,0);box(A.trim,x,2.05,z,1.04,.25,.72,0,Math.PI/2-t,0);box(A.basalt,x,2.29,z,.64,.42,.65,0,Math.PI/2-t,0);
   if(i%3===1){box(A.stone,x*1.11,1.36,z*1.11,.58,2.48,.59,0,-t,0);box(A.bronze,x*1.11,2.68,z*1.11,.72,.14,.73);box(A.textile,x*.94,1.4,z*.94,.51,.94,.06,0,Math.PI/2-t,0);}
  }
  for(const side of [-1,1]){box(A.basalt,side*1.04,1.35,3.48,1.05,2.69,.92);box(A.trim,side*1.04,2.77,3.48,1.18,.29,1.01);put('cone',A.brick,side*1.04,3.20,3.48,.76,.72,.76,0,Math.PI/4,0,4);lamp(K,A,side*1.00,1.29,3.94);}
  box(A.bronze,0,2.55,3.74,1.55,.26,.57);box(A.dark,0,1.20,3.76,1.10,2.15,.12);for(let i=0;i<7;i++)box(A.iron,(i-3)*.154,1.23,3.83,.055,2.15,.08);box(A.gold,0,1.23,3.9,1.2,.11,.10);steps(K,A,4.07,1.75);
 } else if(id==='hangar'){
  box(A.stone,0,1.72,0,8.6,3.24,6.65);facadeBelt(K,A,8.6,3.35,6.65);vault(K,A,0,3.15,0,8.8,6.9,1.7,A.copper);
  for(const s of [-1,1]){let x=s*2.06;box(A.dark,x,1.45,3.42,3.65,2.6,.20);for(let i=0;i<7;i++)box(A.iron,x+(i-3)*.48,1.44,3.55,.44,2.49,.13);box(A.iron,x,2.67,3.62,3.73,.18,.22);box(A.bronze,x,2.82,3.64,3.86,.20,.25);
   for(const k of [-1,1]){box(A.trim,x+k*1.88,1.48,3.63,.23,2.79,.31);box(A.gold,x+k*1.72,1.62,3.82,.075,2.08,.075);lamp(K,A,x+k*1.78,1.5,3.62);box(A.iron,x+k*.95,.21,4.02,.085,.065,1.36);}
   for(let j=0;j<6;j++)box(A.iron,x,.19,3.67+j*.19,2.45,.065,.07);}
  box(A.trim,0,1.38,3.66,.65,2.64,.45);box(A.dark,0,.92,3.90,.39,1.62,.11);box(A.light,0,2.58,3.90,.39,.17,.09);
  gear(K,A,0,4.17,3.64,.64,true,W);for(const s of [-1,1]){chimney(K,A,s*3.7,3.6,-1.8,.76);box(A.bronze,s*3.84,1.65,2.6,.22,2.38,.28);}
  steps(K,A,3.78,1.5);
 } else if(id==='shop'){
  box(A.stucco,0,1.46,0,8.0,2.76,5.75);facadeBelt(K,A,8,2.84,5.75);
  for(const s of [-1,1]){box(A.stone,s*2.83,1.51,0,2.48,2.85,5.84);roof(K,A,s*2.82,2.94,0,2.78,5.96,.83,A.brick);archWindow(K,A,s*2.57,1.42,2.98,1.33,1.83,{accent:A.light});
   // Copper-green market canopies with stripe textiles, open counter beneath.
   for(let i=0;i<5;i++)box(i%2?A.textile:A.cloth,s*2.5+(i-2)*.31,2.45,3.22,.33,.10,1.09,.22,0,0);box(A.wood,s*2.5,1.06,3.05,1.64,.14,.56);for(let j=0;j<3;j++){box(j%2?A.bronze:A.teal,s*2.5+(j-1)*.39,1.22,3.16,.25,.25,.25);}
   lamp(K,A,s*1.51,1.26,3.05);}
  box(A.stone,0,2.15,-.2,2.65,4.06,4.65);vault(K,A,0,3.85,-.1,2.80,5.05,1.02,A.glass);archWindow(K,A,0,1.64,2.96,1.63,2.75,{door:true});steps(K,A,3.18,2.15);
  archWindow(K,A,0,3.50,2.27,1.32,1.08,{accent:A.glass});box(A.bronze,0,2.99,2.75,2.17,.21,.20);
 } else if(id==='command'){
  box(A.stone,0,1.55,0,6.5,2.97,5.85);facadeBelt(K,A,6.5,3.0,5.85);box(A.trim,0,3.05,0,6.74,.24,6.08);
  for(const s of [-1,1]){box(A.stucco,s*2.33,1.62,-.15,1.68,3.17,5.96);roof(K,A,s*2.33,3.28,-.14,1.97,6.05,.61,A.brick);archWindow(K,A,s*2.28,1.55,3.0,1.15,1.97,{accent:A.light});lamp(K,A,s*1.20,1.31,3.03);}
  for(let i=0;i<12;i++){let t=i*TAU/12;box(A.stone,Math.cos(t)*1.34,3.68,Math.sin(t)*1.34,.78,1.12,.42,0,Math.PI/2-t,0);box(A.glass,Math.cos(t)*1.56,3.79,Math.sin(t)*1.56,.47,.76,.09,0,Math.PI/2-t,0);}
  cyl(A.trim,0,3.2,0,1.65,.22,24);cyl(A.bronze,0,4.27,0,1.60,.16,24);sphere(A.copper,0,4.42,0,1.52,1.12,1.52);for(let j=0;j<4;j++)ring(A.gold,0,4.49+j*.22,0,Math.sqrt(1-Math.pow(j*.22/1.13,2))*1.51,.43,true);
  cyl(A.gold,0,5.53,0,.25,.22);sphere(A.gold,0,5.72,0,.13,.18,.13);
  archWindow(K,A,0,1.50,3.06,1.69,2.60,{door:true});steps(K,A,3.27,2.21);
 } else {
  box(A.stucco,0,1.65,0,6.65,3.15,5.55);facadeBelt(K,A,6.65,3.2,5.55);roof(K,A,0,3.22,0,6.95,5.76,1.37,A.brick);
  for(const s of [-1,1]){box(A.stone,s*2.39,1.82,-.35,1.42,3.63,4.66);roof(K,A,s*2.39,3.66,-.35,1.68,4.80,.87,A.copper);archWindow(K,A,s*2.23,1.45,2.80,1.15,1.83,{accent:A.glass});archWindow(K,A,s*1.42,2.47,2.80,.64,.83,{accent:A.light});lamp(K,A,s*1.17,1.29,2.84);}
  archWindow(K,A,0,1.42,2.86,1.54,2.47,{door:true});steps(K,A,3.08,2.17);box(A.wood,0,3.42,2.95,1.69,.48,.13);box(A.gold,0,3.42,3.04,1.34,.14,.075);chimney(K,A,-2.44,4.0,-1.75,.72);
 }
 // Metal brackets and rows of small rivets unify the artisan technology motif.
 for(const s of [-1,1])for(let j=0;j<4;j++)box(A.bronze,s*(b.halfX-.18),.72+j*.32,b.halfZ-.45,.16,.08,.13);
}
export function buildWarmVillagePortal(W,A,p,unlocked){
 const K=kit(W,A,W.group,[p.x,0,p.z]),{box,cyl,put,ring,sphere}=K,accent=W.material(unlocked?p.accent:'#97765d',{glow:unlocked?.85:0,metalness:.44,roughness:.5});
 cyl(A.stone,0,.06,0,1.35,.19,24);cyl(A.bronze,0,.19,0,1.19,.08,24);cyl(A.basalt,0,.245,0,1.10,.06,24);
 for(const s of [-1,1]){box(A.stone,s*.88,.93,0,.46,1.63,.63);box(A.trim,s*.88,.26,0,.65,.22,.82);box(A.bronze,s*.88,1.24,.33,.14,1.08,.06);box(accent,s*.88,1.24,.38,.065,.82,.05);}
 for(let j=0;j<11;j++){const t=(j+.5)*Math.PI/11;box(j===5?A.gold:A.stone,Math.cos(t)*.89,1.72+Math.sin(t)*.89,.04,.37,.29,.61,0,0,t-Math.PI/2);}
 ring(A.bronze,0,1.72,.13,.80,.90);ring(accent,0,1.72,.18,.71,.6);
 if(unlocked){const glow=W.material(p.accent,{glow:.75,opacity:.24,side:W.T.DoubleSide});const orb=put('sphere',glow,0,1.52,0,.58,.88,.12,0,0,0,16);orb.userData.worldAnimated=true;W.animated.push(t=>{orb.scale.z=.12+.05*Math.sin(t*1.9+p.order);});}
 else{box(A.iron,0,1.06,.14,1.38,.10,.09);box(A.iron,0,1.52,.14,1.38,.10,.09);for(let i=0;i<7;i++)box(A.iron,(i-3)*.20,1.36,.12,.055,1.65,.09);}
 put('crystal',accent,0,2.86,0,.17,.29,.17,0,0,0);for(let i=0;i<3;i++)box(i<(p.order-1)%3+1?A.gold:A.bronze,(i-1)*.15,2.64,.44,.09,.075,.07);
}
export function buildWarmVillageCottage(W,A,c){const K=kit(W,A,W.group,[c.x,0,c.z]),{box}=K,w=c.halfX*1.77,d=c.halfZ*1.78,h=2.18+(c.style===1?.46:0);box(c.style===1?A.stone:A.stucco,0,h*.5,0,w,h,d);facadeBelt(K,A,w,h,d);roof(K,A,0,h,0,w+.1,d+.03,1.01,c.style===2?A.copper:A.brick);archWindow(K,A,0,.99,d/2+.03,1.07,1.84,{door:true});for(const s of [-1,1]){archWindow(K,A,s*w*.33,1.29,d/2+.035,.73,1.16,{accent:c.style===2?A.glass:A.light});box(A.wood,s*w*.33,.68,d/2+.12,.89,.20,.26);for(let j=0;j<3;j++)box(A.leaf,s*w*.33+(j-1)*.21,.84,d/2+.15,.17,.18,.19);}
 chimney(K,A,-w*.31,h+.72,-d*.24,.85);lamp(K,A,.72,.70,d/2+.10);
 if(c.style===1)archWindow(K,A,0,2.35,d/2+.05,.67,.71,{accent:A.light});
}
export function buildWarmVillageFountain(W,A,f){const K=kit(W,A,W.group,[f.x,0,f.z]),{box,cyl,put,sphere,ring,bar}=K,r=f.r*.84,scale=f.r/1.95;
 cyl(A.stone,0,.07,0,r,.24,24);cyl(A.stone,0,.30*scale,0,r*.97,.42*scale,24);cyl(A.water,0,.54*scale,0,r*.78,.07,32);
 for(let i=0;i<24;i++){const t=i*TAU/24;box(i%3===0?A.trim:A.stone,Math.cos(t)*r*.91,.52*scale,Math.sin(t)*r*.91,r*.25,.20*scale,.25,0,Math.PI/2-t,0);}
 cyl(A.stone,0,.67*scale,0,.40*scale,.45*scale,16);put('cone',A.stone,0,1.00*scale,0,.32*scale,.85*scale,.32*scale,0,0,Math.PI,12);cyl(A.trim,0,1.52*scale,0,.35*scale,.15*scale);sphere(A.bronze,0,1.67*scale,0,.41*scale,.24*scale,.41*scale);put('cone',A.bronze,0,1.95*scale,0,.28*scale,.34*scale,.28*scale,0,0,0,12);
 for(let j=0;j<4;j++){
  const a=j*TAU/4,from=[Math.cos(a)*.26*scale,1.45*scale,Math.sin(a)*.26*scale],to=[Math.cos(a)*.62*r,.56*scale,Math.sin(a)*.62*r];
  for(let q=0;q<5;q++){let u=q/5,v=(q+1)/5;const at=t=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t+Math.sin(Math.PI*t)*.25*scale,from[2]+(to[2]-from[2])*t];bar(A.flow,...at(u),...at(v),.026,.026);}
  const drop=sphere(A.aqua,...from,.045,.055,.045);drop.userData.worldAnimated=true;W.animated.push(t=>{const u=(t*1.7+j*.25)%1;drop.position.set(from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u+Math.sin(Math.PI*u)*.25*scale,from[2]+(to[2]-from[2])*u);});
 }
 ring(A.aqua,0,.59*scale,0,.64*r,.55,true);
}
export function buildWarmVillageGarden(W,A,g){const K=kit(W,A,W.group,[g.x,0,g.z]),{cyl,put,sphere}=K,r=g.r*.84;cyl(A.brick,0,.23,0,r*.73,.42,12);cyl(A.trim,0,.46,0,r*.82,.12,12);cyl(A.soil,0,.53,0,r*.70,.07,12);cyl(A.wood,0,.75,0,.09,.52,8);
 // sculpted cypresses with asymmetrical overlapping foliage, not cones.
 for(let i=0;i<7;i++){const y=.86+i*.24,rad=.49*(1-i*.105),x=.065*Math.sin(g.x+i*2.1),z=.06*Math.sin(g.z+i);sphere(i%3?A.leaf:A.leafLight,x,y,z,rad,.37,rad*.86);for(let j=0;j<3;j++){const a=j*TAU/3+i; sphere(j===0?A.leafDark:A.leaf,x+Math.cos(a)*rad*.49,y+.05,z+Math.sin(a)*rad*.45,rad*.57,.28,rad*.55);}}
 for(let i=0;i<5;i++){const a=i*TAU/5;sphere(i%2?A.leafLight:A.leaf,Math.cos(a)*r*.46,.63,Math.sin(a)*r*.46,.12,.18,.15);}
}
export function buildWarmVillageFurniture(W,A,f){const K=kit(W,A,W.group,[f.x,0,f.z]),{box,cyl,put,sphere,ring}=K;
 if(f.style==='bench'){for(const s of [-1,1]){box(A.iron,s*.58,.22,0,.12,.43,.39);box(A.bronze,s*.58,.53,-.20,.08,.57,.10);}for(let j=0;j<3;j++){box(A.wood,0,.44,(j-1)*.13,1.45,.10,.115);box(A.wood,0,.58+j*.11,-.20,1.47,.095,.08);}}
 else if(f.style==='gear'){cyl(A.stone,0,.19,0,.39,.31,12);box(A.bronze,0,.62,0,.16,.88,.18);gear(K,A,0,1.03,0,.40,true,W);}
 else if(f.style==='crates'){for(let i=0;i<3;i++){let x=(i-1)*.42,y=i===1?.5:.25,z=i===1?-.11:0;box(A.wood,x,y,z,.43,.48,.43);for(const s of [-1,1])box(A.bronze,x+s*.16,y,z+.22,.065,.45,.05);}}
 else if(f.style==='workbench'){for(const s of [-1,1])for(const z of [-.29,.29])box(A.wood,s*.58,.35,z,.11,.70,.11);box(A.wood,0,.77,0,1.43,.15,.81);box(A.wood,0,1.13,-.33,1.36,.57,.09);for(let j=0;j<4;j++){box(A.bronze,(j-1.5)*.27,1.12,-.27,.06,.31,.07,0,0,.25*(j%2?1:-1));}box(A.iron,.38,.92,.11,.24,.24,.31);cyl(A.bronze,-.39,.87,.09,.16,.16);}
 else{const market=f.style==='market';box(A.wood,0,.56,0,1.36,.50,.89);box(A.trim,0,.83,0,1.45,.10,.94);for(const s of [-1,1]){put('disc',A.iron,s*.72,.31,0,.34,.10,.34,0,0,Math.PI/2,16);put('disc',A.wood,s*.79,.31,0,.26,.10,.26,0,0,Math.PI/2,16);for(let j=0;j<6;j++){const a=j*TAU/6;box(A.bronze,s*.86,.31+Math.sin(a)*.15,Math.cos(a)*.15,.035,.29,.04,a,0,0);}}
 for(let j=0;j<3;j++){sphere(j%2?A.trim:A.cloth,(j-1)*.35,.97,0,.19,.24,.22);cyl(A.bronze,(j-1)*.35,1.15,0,.09,.09,10);}
 if(market){for(const sx of [-1,1])for(const sz of [-1,1])box(A.wood,sx*.64,1.27,sz*.37,.065,1.30,.065);for(let j=0;j<5;j++)box(j%2?A.textile:A.cloth,(j-2)*.28,1.96,0,.29,.08,1.01,.14,0,0);}
 else{for(const s of [-1,1])box(A.wood,s*.33,.48,.77,.08,.10,.70);}}
}
export function enrichVillage(W,buildings,A){
 // Brass street furniture, low bollards, lamps and railway cues kept clear of
 // the door thresholds and main navigation corridors.
 for(const {x,z} of VILLAGE_LAMPS){
  const K=kit(W,A,W.group,[x,0,z]);K.cyl(A.stone,0,.11,0,.19,.23,8);lamp(K,A,0,.18,0);
 }
 W.group.userData.villageDetails={buildings:buildings.map(x=>x.id),systems:['Stone voussoirs','Terracotta roof tiles','Copper vaults','Market canopies','Artisan workbenches','Water fountains','Cypress gardens','Working gears','Stone roads','Perimeter cottages','Portal terraces']};
}
