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
export function enrichVillage(W,buildings){
 const {material:m,mesh,part}=W,steel=m('#607988',{metalness:.62,roughness:.38}),dark=m('#1e3443',{metalness:.53,roughness:.55}),glass=m('#416d88',{metalness:.46,roughness:.20}),light=m('#a0d8da',{glow:.62}),gold=m('#bf9b56',{metalness:.55,roughness:.38}),green=m('#597943',{roughness:.9});
 for(const b of buildings){
  const g=part([b.x,0,b.z]),accent=m(b.accent,{glow:.65}),wb=b.id==='command'?1.95:2.35;
  // Recessed façade fittings are inside the building's existing collision footprint.
  for(const s of [-1,1]){
   mesh('box',dark,[s*wb,1.01,.65],[.15,1.68,2.42],[0,0,0],g);
   for(let j=0;j<3;j++){mesh('box',glass,[s*(wb+.09),1.17,-.15+j*.68],[.055,.70,.48],[0,0,0],g);mesh('box',steel,[s*(wb+.12),1.53,-.15+j*.68],[.05,.075,.49],[0,0,0],g);}
   mesh('box',accent,[s*(wb+.12),.58,.52],[.04,.075,2.21],[0,0,0],g);
  }
  if(b.id==='hangar'){
   for(const s of [-1,1]){mesh('box',steel,[s*1.45,3.06,-.50],[.72,.35,1.42],[0,0,0],g);mesh('disc',dark,[s*1.45,3.29,-.50],[.31,.10,.31],[0,0,0],g,12);}
   const rotor=movePart(W,[1.45,3.36,-.50],g,(o,t)=>{o.rotation.y=t*.9;});
   for(let i=0;i<4;i++)mesh('box',gold,[0,0,0],[.52,.04,.09],[0,i*Math.PI/4,0],rotor);
  }else if(b.id==='shop'){
   for(const s of [-1,1])for(let j=0;j<3;j++){const x=s*(.97+j*.32);mesh('box',gold,[x,1.20,2.41],[.20,.29,.06],[0,0,-s*.16],g);mesh('box',accent,[x,1.2,2.45],[.14,.20,.025],[0,0,-s*.16],g);}
  }else if(b.id==='arena'){
   for(let j=0;j<8;j++){const a=j*TAU/8;mesh('box',accent,[Math.sin(a)*2.56,2.58,Math.cos(a)*2.56],[.17,.48,.065],[0,a,0],g);}
  }else if(b.id==='command'){
   for(const s of [-1,1]){mesh('box',steel,[s*1.25,2.67,-1.40],[.65,.12,.87],[.22,0,0],g);for(let j=0;j<3;j++)mesh('box',glass,[s*1.25,2.75,-1.67+.29*j],[.53,.035,.23],[.22,0,0],g);}
  }else{
   for(const s of [-1,1]){mesh('box',steel,[s*1.61,2.03,2.37],[.65,.88,.055],[0,0,0],g);mesh('box',accent,[s*1.61,2.04,2.41],[.46,.62,.03],[0,0,0],g);}
  }
 }
 // Substation and low botanical details outside the existing outer fence or inside gardens.
 for(const s of [-1,1]){
  for(const z of [-15.5,-6.4,7.2]){
   const x=s*14.5;mesh('box',dark,[x,.42,z],[1.45,.81,1.22]);mesh('box',steel,[x,.85,z],[1.56,.14,1.27]);for(let i=0;i<3;i++)mesh('box',light,[x-.38+i*.38,.51,z+.64],[.20,.085,.045]);
  }
  for(const z of [-6.7,3.4,11.8]){const x=s*5.2;for(let i=0;i<6;i++){const a=i*TAU/6;mesh('cone',green,[x+Math.cos(a)*.45,.48,z+Math.sin(a)*.45],[.09,.23,.09],[.12,a,.1],undefined,6);mesh('sphere',gold,[x+Math.cos(a)*.45,.60,z+Math.sin(a)*.45],[.065,.07,.065],[0,0,0],undefined,8);}}
 }
 // Fountain rim mosaic, within its already non-walkable footprint.
 for(let i=0;i<28;i++){const a=i*TAU/28;mesh('box',i%3===0?gold:steel,[Math.sin(a)*1.57,.525,3.3+Math.cos(a)*1.57],[.24,.08,.13],[0,-a,0]);}
 W.group.userData.villageDetails={buildings:buildings.map(x=>x.id),systems:['Showcase cards','Hangar ventilation','Arena lamps','Command solar collectors','Challenge boards','Perimeter substations','Garden foliage','Fountain mosaic']};
}
