// Original adult fantasy-technological expedition characters. Closed sculpted
// surfaces, shaped garments and articulated anatomy; no billboard or toy rig.
// Coordinate system: +Y up, +Z forward; WorldStage controls global yaw.
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function gaussian(v,s){return Math.exp(-(v*v)/(s*s));}

export function createWorldAvatar(T,appearance='male'){
 const female=appearance==='female',group=new T.Group(),body=new T.Bone();
 group.name='Expedition explorer '+(female?'female':'male');group.add(body);
 const ownedG=new Set(),ownedM=new Set(),ownedTex=new Set(),joints=new Set([body]);
 const own=g=>{ownedG.add(g);return g;};
 // Compact original micro-surface maps generated on-device. No network
 // textures or expensive high-resolution assets; repeat in bind-space UVs.
 function grain(kind,seed){
  const size=128,data=new Uint8Array(size*size*4);
  let n=seed>>>0;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const noise=rand()-.5;let h;
   if(kind==='woven')h=.70+.15*Math.sin(x*PI/2)*Math.sin(y*PI/2)+.10*Math.sin((x+y)*PI/2)+noise*.12;
   else if(kind==='leather')h=.72+noise*.23+.065*Math.sin(x*.73+y*.64)*Math.sin(y*.77-x*.44);
   else if(kind==='metal')h=.83+.09*Math.sin(y*1.90)+.04*Math.sin(y*.48)+noise*.06;
   else h=.79+noise*.13;
   const v=Math.round(clamp(h,0,1)*255),i=(y*size+x)*4;data[i]=v;data[i+1]=v;data[i+2]=v;data[i+3]=255;
  }
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;ownedTex.add(t);return t;
 }
 const weave=grain('woven',31),hide=grain('leather',82),brushed=grain('metal',17),pores=grain('skin',54);
 // Neutral reflection gradient for alloy even in worlds without an HDRI.
 // Small local procedural texture; only three metallic materials sample it.
 function reflection(){
  const w=64,h=32,d=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=y/(h-1),u=x/w,sky=Math.pow(Math.max(0,1-v),.65);
   const soft=Math.exp(-Math.pow((u-.27)/.13,2)-Math.pow((v-.20)/.20,2));
   const i=(y*w+x)*4;d[i]=Math.round(65+sky*114+soft*55);d[i+1]=Math.round(72+sky*129+soft*38);d[i+2]=Math.round(82+sky*132+soft*30);d[i+3]=255;
  }
  const tex=new T.DataTexture(d,w,h,T.RGBAFormat);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;ownedTex.add(tex);return tex;
 }
 const alloyEnvironment=reflection();

 function mat(name,color,metalness=.05,roughness=.75,other={}){
  const m=new T.MeshStandardMaterial({color,metalness,roughness,...other});m.name=name;ownedM.add(m);return m;
 }
 const skin=mat('Warm natural complexion',female?'#b47d63':'#906046',.01,.78,{vertexColors:true,bumpMap:pores,bumpScale:.0010}),
 skinLight=mat('Natural ear and eyelid',female?'#a7735b':'#8a604c',.01,.83),
 lips=mat('Muted natural lips',female?'#895247':'#614138',.01,.82),
 crease=mat('Soft facial crease','#503830',0,.90),white=mat('Warm eye sclera','#bab6a9',0,.81),
 iris=mat('Iris',female?'#455b4b':'#563c2b',0,.79),pupil=mat('Pupil','#191d1b',0,.77),
 hair=mat('Sculpted hair',female?'#2f1c1b':'#251f1b',.03,.81,{bumpMap:brushed,bumpScale:.0008}),
 hairHigh=mat('Hair strand highlights',female?'#482c28':'#39302a',.03,.83),
 cloth=mat('Woven expedition undersuit',female?'#17222c':'#132429',.02,.96,{bumpMap:weave,bumpScale:.0025,roughnessMap:weave,emissive:female?'#17222c':'#132429',emissiveIntensity:.055}),
 clothShade=mat('Dark fabric panels',female?'#171b29':'#13202a',.02,.96,{bumpMap:weave,bumpScale:.0022}),
 fabric=mat('Tailored coat',female?'#3f2b48':'#244544',.04,.88,{bumpMap:weave,bumpScale:.0031,roughnessMap:weave,emissive:female?'#3f2b48':'#244544',emissiveIntensity:.055}),
 armor=mat('Enamelled alloy armour',female?'#544661':'#2f5557',.66,.43,{roughnessMap:brushed,bumpMap:brushed,bumpScale:.001,envMap:alloyEnvironment,envMapIntensity:.8}),
 armorDark=mat('Armour bevel',female?'#352b48':'#223e43',.66,.48,{roughnessMap:brushed,envMap:alloyEnvironment,envMapIntensity:.7}),
 trim=mat('Brushed decorative metal',female?'#92794e':'#8d897c',.78,.50,{roughnessMap:brushed,bumpMap:brushed,bumpScale:.0006,envMap:alloyEnvironment,envMapIntensity:.8}),
 leather=mat('Utility leather',female?'#36262b':'#34271c',.04,.85,{bumpMap:hide,bumpScale:.0030,roughnessMap:hide}),
 rubber=mat('Boot sole', '#1b222a',.05,.92),
 seam=mat('Stitched piping',female?'#76616e':'#69817f',.05,.88,{bumpMap:weave,bumpScale:.001}),
 tech=mat('Small expedition lights',female?'#6c9fbb':'#4bafa0',.10,.55,{emissive:female?'#457694':'#287b6c',emissiveIntensity:.35});
 const sphereG=own(new T.SphereGeometry(1,16,10)),boxG=own(new T.BoxGeometry(1,1,1));
 function joint(parent,x,y,z,name){
  const o=new T.Bone();o.position.set(x,y,z);o.name=name;parent.add(o);joints.add(o);return o;
 }
 function mesh(g,m,p,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;
 }
 const ell=(p,m,x,y,z,a,b,c)=>mesh(sphereG,m,p,x,y,z,a,b,c);
 const box=(p,m,x,y,z,a,b,c,rz=0)=>{const o=mesh(boxG,m,p,x,y,z,a,b,c);o.rotation.z=rz;return o;};
 // Anatomical ring loft: continuous shaped volume with shoulder, calf,
 // forearm, jaw and boot contours rather than exposed primitive joints.
 function loft(p,m,rings,segments=20,deform=null){
  const rr=[...rings].sort((a,b)=>a[0]-b[0]),positions=[],indices=[];
  for(const row of rr){
   const [y,rx,rz,cz=0,cx=0]=row;
   for(let j=0;j<segments;j++){
    const a=j*TAU/segments;
    let v=[cx+Math.sin(a)*rx,y,cz+Math.cos(a)*rz];
    if(deform)v=deform(v,a,row);
    positions.push(...v);
   }
  }
  for(let i=0;i<rr.length-1;i++)for(let j=0;j<segments;j++){
   const k=(j+1)%segments,a=i*segments+j,b=i*segments+k,c=(i+1)*segments+j,d=(i+1)*segments+k;
   indices.push(a,b,c,b,d,c);
  }
  const bot=positions.length/3,top=bot+1;positions.push(rr[0][4]||0,rr[0][0],rr[0][3]||0,rr.at(-1)[4]||0,rr.at(-1)[0],rr.at(-1)[3]||0);
  for(let j=0;j<segments;j++){const k=(j+1)%segments;indices.push(bot,k,j,top,(rr.length-1)*segments+j,(rr.length-1)*segments+k);}
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return mesh(g,m,p);
 }
 function curve(p,m,pts,r=.005,seg=16,rad=6){
  const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),false,'centripetal');
  return mesh(own(new T.TubeGeometry(path,seg,r,rad,false)),m,p);
 }
 // Tapered, flattened strand/crease: no blunt round tube endings.
 function strand(p,m,pts,r=.0025,seg=16,rad=6,flatten=.60){
  const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)),false,'centripetal'),g=own(new T.TubeGeometry(path,seg,r,rad,false)),a=g.attributes.position,center=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i<=seg;i++){path.getPointAt(i/seg,center);const taper=.18+.82*Math.pow(Math.sin(PI*i/seg),.55);
   for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;v.fromBufferAttribute(a,k).sub(center).multiplyScalar(taper);v.y*=flatten;v.add(center);a.setXYZ(k,v.x,v.y,v.z);}}
  a.needsUpdate=true;g.computeVertexNormals();return mesh(g,m,p);
 }
 // Closed beveled polygon plate sculpted directly to garment surface.
 function plate(p,m,vertices,depth=.012,ridge=.003,normal=[0,0,1]){
  const n=vertices.length,v=vertices.map(a=>new T.Vector3(...a)),N=new T.Vector3(...normal).normalize();
  const winding=new T.Vector3().subVectors(v[1],v[0]).cross(new T.Vector3().subVectors(v[2],v[0]));if(winding.dot(N)<0)v.reverse();
  const center=v.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(n);
  // Beveled inset ring and slightly curved center create rounded machined edges.
  const pos=[],ind=[],inner=v.map(q=>q.clone().lerp(center,.11).addScaledVector(N,ridge+.002));
  const back=v.map(q=>q.clone().addScaledVector(N,-depth));
  for(const q of [...v,...inner,...back])pos.push(...q.toArray());
  pos.push(...center.clone().addScaledVector(N,ridge+.003).toArray());
  for(let i=0;i<n;i++){
   const j=(i+1)%n;ind.push(i,j,n+i,j,n+j,n+i,n+i,n+j,3*n,i,2*n+i,2*n+j,i,2*n+j,j);
  }
  for(let i=1;i<n-1;i++)ind.push(2*n,2*n+i+1,2*n+i);
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return mesh(g,m,p);

 }
 function panel(p,m,verts,edge=trim,normal=[0,0,1],d=.012){
  plate(p,m,verts,d,.003,normal);
  if(edge)curve(p,edge,[...verts,verts[0]],.0018,Math.max(18,verts.length*4),5);
 }
 function band(p,m,y,rx,rz,cz,h=.022){return loft(p,m,[[y-h/2,rx*.96,rz*.96,cz],[y-h*.29,rx,rz,cz],[y+h*.29,rx,rz,cz],[y+h/2,rx*.96,rz*.96,cz]],20);}
 function tinyButton(p,x,y,z,r=.009){const o=ell(p,trim,x,y,z,r,r,.004);return o;}
 // Proportional body and fitted waist. Both characters are adults, clothing
 // covers the anatomical form. Different tailoring and hair, not stat roles.
 const hipY=.875,L1=.400,L2=.400,legX=female?.081:.085;
 const hips=joint(body,0,hipY,0,'pelvis');
 loft(hips,cloth,[[-.085,.111,.079,0],[-.035,female?.145:.139,.104,0],[.045,female?.151:.143,.109,-.006],[.108,female?.125:.133,.092,0]],24);
 const torso=joint(hips,0,.090,0,'tailored torso'),waist=female?.112:.132,shoulder=female?.194:.221;
 loft(torso,cloth,[[0,waist,.090,0],[.065,waist*.99,.09,0],[.14,waist*1.09,.105,0],[.23,female?.157:.180,.123,.006],[.31,female?.173:.201,.116,.004],[.39,shoulder,.094,-.004],[.432,shoulder*.75,.083,-.008],[.465,.072,.062,0]],28);
 // Tailored armoured jacket: split overlapping panels, leather sash, piping.
 loft(torso,fabric,[[.003,waist+.008,.102,0],[.07,waist+.009,.104,0],[.16,waist*1.12+.010,.112,0],[.24,female?.168:.191,.127,.006],[.33,female?.181:.204,.125,.002],[.40,shoulder*.94,.099,-.005],[.439,.105,.076,-.006]],26);
 const chestW=female?.157:.179,waistW=waist*.87;
 for(const s of [-1,1]){
  const pts=[[s*.023,.388,.105],[s*chestW*.74,.395,.088],[s*chestW,.315,.092],[s*chestW*.88,.235,.114],[s*.065,.200,.135],[s*.025,.242,.137]];
  panel(torso,armorDark,pts,trim);
  const inner=[[s*.041,.365,.117],[s*chestW*.66,.369,.103],[s*chestW*.82,.311,.108],[s*chestW*.69,.259,.130],[s*.061,.231,.142],[s*.042,.277,.143]];
  plate(torso,armor,inner,.011,.007);
  for(const y of [.157,.112]){
   const w=waistW+(y-.112)*.22;
   panel(torso,armorDark,[[s*.026,y+.032,.106],[s*w,y+.025,.071],[s*w*.90,y-.012,.082],[s*.027,y-.013,.111]],null);
  }
  curve(torso,seam,[[s*.07,.43,.055],[s*.103,.34,.126],[s*.062,.22,.138],[s*.035,.08,.109]],.0034,18,5);
  curve(torso,seam,[[s*shoulder*.84,.36,-.055],[s*.121,.23,-.097],[s*.102,.08,-.095]],.0032,15,5);
 }
 // Central etched motif and small enamel brooch. Not buttons floating on body.
 const brooch=[[0,.344,.147],[.031,.314,.145],[.021,.278,.145],[0,.264,.144],[-.021,.278,.145],[-.031,.314,.145]];
 panel(torso,trim,brooch,null,[0,0,1],.008);
 plate(torso,tech,[[0,.327,.157],[.014,.309,.157],[0,.283,.157],[-.014,.309,.157]],.003,.002);
 curve(torso,trim,[[-.085,.428,.074],[0,.407,.107],[.086,.428,.074]],.006,16,6);
 // Back plates, folded fabric seams and small navigation pack.
 loft(torso,leather,[[.11,.087,.025,-.120],[.13,.109,.042,-.129],[.28,.113,.049,-.133],[.34,.089,.037,-.129]],16);
 panel(torso,armorDark,[[-.083,.285,-.184],[.083,.285,-.184],[.097,.168,-.180],[0,.131,-.185],[-.097,.168,-.180]],trim,[0,0,-1],.010);
 for(const s of [-1,1]){
  curve(torso,leather,[[s*.092,.399,-.061],[s*.126,.28,-.095],[s*.092,.121,-.131]],.012,12,7);
  box(torso,tech,s*.051,.232,-.194,.052,.012,.008);
 }
 // Belt, sculpted buckle and useful pouches.
 band(hips,leather,.085,female?.155:.152,.116,0,.044);
 const buckle=[[-.035,.105,.119],[.035,.105,.119],[.040,.084,.119],[.035,.062,.119],[-.035,.062,.119],[-.040,.084,.119]];
 panel(hips,trim,buckle,null,[0,0,1],.009);
 box(hips,armorDark,0,.084,.128,.047,.020,.012);tinyButton(hips,0,.084,.139,.008);
 for(const s of [-1,1]){
  const pouch=joint(hips,s*.145,.055,-.019,'utility satchel '+s);
  loft(pouch,leather,[[-.105,.044,.035,0],[-.087,.055,.043,0],[.010,.055,.045,0],[.026,.044,.036,0]],12);
  panel(pouch,armorDark,[[-.048,.011,.044],[.048,.011,.044],[.047,-.04,.047],[0,-.054,.05],[-.047,-.04,.047]],seam);
  tinyButton(pouch,0,-.036,.055,.009);
 }
 // Split long coat tails attached at hip. Layered textile volumes are
 // closed panels with sculpted seams and move subtly during gait.
 const tails=[];
 for(const s of [-1,1]){
  const tail=joint(hips,s*.076,.043,-.085,'folded coat tail '+s);tails.push(tail);
  const h=female?.232:.185,w=female?.092:.083;
  panel(tail,fabric,[[-w,.020,0],[w,.019,0],[w*1.12,-h*.87,-.032],[s*w*.30,-h,-.046],[-w*.92,-h*.84,-.031]],seam,[0,0,-1],.013);
  curve(tail,seam,[[0,.010,-.012],[s*.012,-h*.43,-.033],[s*.025,-h*.88,-.045]],.003,10,5);
 }
 if(female){
  for(const s of [-1,1]){
   const drape=joint(hips,s*.143,.066,.041,'tailored side drape '+s);tails.push(drape);
   panel(drape,fabric,[[s*.012,.012,.035],[-s*.035,.006,.070],[-s*.018,-.183,.072],[s*.050,-.211,.035],[s*.078,-.113,-.018]],seam,[s*.32,0,.95],.012);
   curve(drape,trim,[[s*.026,.004,.045],[s*.038,-.098,.033],[s*.051,-.192,.035]],.0038,15,5);
  }
 }else{
  // Expedition sash and asymmetrical utility chest strap.
  curve(torso,leather,[[-.160,.389,.098],[-.088,.312,.151],[.016,.231,.151],[.112,.117,.090]],.012,20,7);
  box(torso,trim,-.065,.292,.163,.032,.045,.016,-.60);
 }
 // Layered neck and high standing collar.
 loft(torso,clothShade,[[.410,.087,.069,-.002],[.443,.089,.065,0],[.471,.068,.054,0]],20);
 loft(torso,skin,[[.447,.048,.047,0],[.492,.050,.048,0],[.527,.055,.052,-.002]],18);
 band(torso,trim,.451,.079,.062,0,.013);
 // Detailed sculpted head. Ring profile approximates adult human cranium;
 // nose, cheeks and sockets are continuous deformations of the same mesh.
 const head=joint(torso,0,.495,0,'head');
 const profile=[
  [0,.031,.038,.008],[.011,.047,.049,.012],[.027,.062,.060,.009],
  [.044,.071,.071,.004],[.065,.077,.076,.001],[.086,.083,.080,0],
  [.106,.087,.082,-.001],[.128,.087,.082,-.002],[.150,.086,.083,-.003],
  [.171,.086,.083,-.002],[.194,.083,.080,-.004],[.215,.072,.070,-.006],
  [.234,.053,.054,-.008],[.247,.024,.028,-.008],[.252,.004,.006,-.008]
 ];
 if(female){for(const r of profile){r[1]*=r[0]<.070?.86:r[0]<.125?.95:.93;r[2]*=.96;}}
 else for(const r of profile)if(r[0]>=.022&&r[0]<=.067)r[1]*=1.04;
 function profileAt(y){
  if(y<=profile[0][0])return profile[0];if(y>=profile.at(-1)[0])return profile.at(-1);
  const i=profile.findIndex(r=>r[0]>=y),a=profile[i-1],b=profile[i],t=(y-a[0])/(b[0]-a[0]);return a.map((v,j)=>mix(v,b[j],t));
 }
 function faceShape(v,a){
  const [x,y,z]=v;if(Math.cos(a)<.12)return v;
  const front=Math.max(0,Math.cos(a)),mid=gaussian(x,.021);
  const bridge=(female?.013:.016)*gaussian(y-.135,.043)*mid,tip=(female?.023:.029)*gaussian(y-.092,.014)*gaussian(x,.015),nostril=.004*gaussian(y-.081,.010)*(gaussian(x-.014,.008)+gaussian(x+.014,.008));
  const eyeSocket=-.010*gaussian(y-.146,.016)*(gaussian(x-.040,.021)+gaussian(x+.040,.021));
  const cheek=(female?.008:.004)*gaussian(y-.112,.022)*(gaussian(x-.059,.022)+gaussian(x+.059,.022));
  const mouth=.005*gaussian(y-.050,.014)*gaussian(x,.031),brow=(female?.0015:.004)*gaussian(y-.168,.014)*(gaussian(x-.039,.022)+gaussian(x+.039,.022));
  return [x,y,z+(bridge+tip+nostril+eyeSocket+cheek+mouth+brow)*front];
 }
 // Densify face rings for smooth anatomical transitions.
 const dense=Array.from({length:35},(_,i)=>profileAt(i*.252/34));
 const sculpt=loft(head,skin,dense,48,faceShape),faceColors=[],facePos=sculpt.geometry.attributes.position;
 for(let i=0;i<facePos.count;i++){
  const x=facePos.getX(i),y=facePos.getY(i),z=facePos.getZ(i),front=clamp((z+.015)/.093,0,1);
  const blush=front*gaussian(y-.11,.034)*(gaussian(x-.054,.025)+gaussian(x+.054,.025));
  const shade=front*(.055*gaussian(y-.145,.014)*(gaussian(x-.039,.019)+gaussian(x+.039,.019))+.035*gaussian(y-.034,.022));
  const shadow=(!female?front*.045*gaussian(y-.038,.023):0);faceColors.push(1-shade-shadow,1-shade-blush*.045-shadow,1-shade-blush*.075-shadow*.7);
 }
 sculpt.geometry.setAttribute('color',new T.Float32BufferAttribute(faceColors,3));
 // Facial surface features, recessed into the sculpted head, not a visor.
 const eyeY=.145,eyeX=female?.037:.040;
 for(const s of [-1,1]){
  const x=s*eyeX;
  ell(head,white,x,eyeY,.068,.0175,.0055,.010);
  ell(head,iris,x+s*.0008,eyeY,.079,.0068,.0053,.003);
  ell(head,pupil,x+s*.0008,eyeY,.082,.0031,.0032,.0017);
  ell(head,white,x-.0023,eyeY+.0021,.084,.0008,.0008,.0008);
  // Upper/lower lids follow the almond eye shape and obscure spherical edges.
  strand(head,skinLight,[[x-.020,eyeY-.001,.070],[x-.010,eyeY+.0058,.079],[x,eyeY+.007,.080],[x+.011,eyeY+.005,.078],[x+.020,eyeY-.0008,.069]],.0024,14,6);
  strand(head,skinLight,[[x-.019,eyeY-.001,.071],[x-.009,eyeY-.0048,.079],[x+.005,eyeY-.005,.080],[x+.020,eyeY-.001,.070]],.0018,12,6);
  strand(head,hair,[[x-.018,.165,.074],[x-.008,.169,.083],[x+.003,.170,.083],[x+.019,.165,.071]],female?.0018:.0023,14,5,.65);
  // Ears have a curved outer surface and internal fold.
  const ear=joint(head,s*(female?.074:.079),.113,-.010,'ear '+s);
  loft(ear,skinLight,[[-.030,.007,.009,-.001,s*.003],[-.018,.011,.013,0,s*.006],[.004,.012,.015,-.001,s*.008],[.024,.009,.011,-.005,s*.005],[.033,.004,.006,-.007,s*.002]],14);
  strand(ear,skin,[[s*.005,-.017,.010],[s*.013,.004,.014],[s*.009,.018,.010]],.0020,9,5);
  if(female){ell(ear,trim,s*.014,-.027,.012,.0065,.007,.006);ell(ear,tech,s*.014,-.037,.011,.004,.007,.004);}
 }
 // Nose tip and nostrils, subtle shaped lips (no painted texture).
 for(const s of [-1,1])ell(head,crease,s*.0108,.0785,.096,.0027,.00145,.0017);
 strand(head,lips,[[-.028,.050,.074],[-.016,.052,.080],[-.006,.0535,.083],[0,.0515,.085],[.006,.0535,.083],[.016,.052,.080],[.028,.050,.074]],female?.003:.0022,18,7,.8);
 strand(head,lips,[[-.026,.049,.075],[-.012,.047,.082],[0,.0458,.085],[.012,.047,.082],[.026,.049,.075]],female?.0032:.0026,17,7,.8);
 strand(head,crease,[[-.027,.050,.076],[-.012,.050,.083],[0,.049,.087],[.012,.050,.083],[.027,.050,.076]],.0009,15,5,.70);
 if(!female){
  // Trimmed jaw stubble: two very subtle sculpted sideburn strips.
  for(const s of [-1,1])curve(head,hair,[[s*.078,.137,.022],[s*.076,.112,.026],[s*.070,.087,.032]],.003,9,5);
 }
 // Hair cap follows the profile and a varying human hairline; separate
 // sculpted swept locks create silhouette and direction rather than helmet.
 function hairline(a){
  const f=Math.cos(a);
  if(female)return f>.53?.185+.020*Math.sin(a*2.0+.85):f>-.12?mix(.087,.167,(f+.12)/.65):.040;
  return f>.5?.184+.010*Math.sin(a*2.5+.3):f>-.15?mix(.112,.180,(f+.15)/.65):.091;
 }
 function hairShell(){
  const points=[],idx=[],rings=13,N=44;
  for(let k=0;k<rings;k++)for(let j=0;j<N;j++){
   const a=j*TAU/N,y0=hairline(a),u=k/(rings-1),y=mix(y0,.254,u),row=profileAt(Math.min(y,.252));
   const ripple=.0012*Math.sin(a*(female?7:9)+u*6)+.0006*Math.sin(a*17-u*4),thick=(female?.008:.007)+ripple;
   const rx=Math.max(.002,row[1]+thick*(1-u*.88)),rz=Math.max(.003,row[2]+thick*(1-u*.85));
   points.push(Math.sin(a)*rx,y+.009,Math.cos(a)*rz+row[3]);
  }
  for(let k=0;k<rings-1;k++)for(let j=0;j<N;j++){const q=(j+1)%N,a=k*N+j,b=k*N+q,c=(k+1)*N+j,d=(k+1)*N+q;idx.push(a,b,c,b,d,c);}
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,hair,head);
 }
 hairShell();
 // Flattened strands follow the crown; lane highlights don't expand into balls.
 function scalpPoint(a,y){
  const row=profileAt(Math.min(y,.252)),u=clamp((y-hairline(a))/(.254-hairline(a)),0,1);
  const thick=(female?.008:.007)+.0012*Math.sin(a*(female?7:9)+u*6)+.0006*Math.sin(a*17-u*4);
  return [Math.sin(a)*(Math.max(.002,row[1]+thick*(1-u*.88))+.001),
   y+.0097,Math.cos(a)*(Math.max(.003,row[2]+thick*(1-u*.85))+.001)+row[3]];
 }
 for(let i=0;i<(female?18:15);i++){
  const a=-1.13+i*(2.26/((female?18:15)-1)),bend=(female?.62:.44)+.08*Math.sin(i*2.4),start=hairline(a)+.008+.003*Math.sin(i*1.9);
  const pts=[];
  for(let j=0;j<7;j++){
   const u=j/6,angle=a+bend*Math.sin(u*PI*.73);
   const y=mix(start,.249-.004*(i%3),u);
   pts.push(scalpPoint(angle,y));
  }
  strand(head,i%5===0?hairHigh:hair,pts,.0017,20,6,.58);
 }
 const hairMoves=[];
 if(female){
  // Side locks and a low thick plait, with woven sections and a metal tie.
  for(const s of [-1,1]){
   const lock=joint(head,s*.075,.110,-.010,'long side hair '+s);hairMoves.push(lock);
   loft(lock,hair,[[-.180,.009,.010,-.018,s*.003],[-.131,.023,.019,-.019,s*.020],[-.059,.028,.025,-.010,s*.015],[.015,.029,.025,-.006,0],[.061,.021,.021,0,-s*.008]],16);
   for(let j=0;j<3;j++){
    strand(lock,hairHigh,[[s*(.006+j*.009),.035,.011],[s*(.021+j*.006),-.052,.014],[s*(.024+j*.003),-.127,.003],[s*.009,-.173,-.010]],.0018,15,5);
    strand(lock,hairHigh,[[s*(.006+j*.007),.035,-.020],[s*(.017+j*.006),-.052,-.034],[s*(.024+j*.003),-.127,-.035],[s*.009,-.173,-.022]],.0018,15,5);
   }
  }
  const braid=joint(head,0,.074,-.084,'articulated braid');hairMoves.push(braid);
  const braidRings=[];
  for(let j=0;j<=15;j++){
   const u=j/15,y=.006-.294*u,w=mix(.029,.009,u)*(1+.11*Math.sin(j*PI*.83));
   braidRings.push([y,w,w*.82,-Math.min(.027,u*.055),.0035*Math.sin(j*PI*.60)*(1-u)]);
  }
  loft(braid,hair,braidRings,18);
  for(let j=0;j<8;j++){
   const y=-.015-j*.032,w=.029-j*.0024,s=j%2?-1:1,cz=-Math.min(.027,(j+1)*.007);
   for(const f of [-1,1])strand(braid,j%3===0?hairHigh:hair,[
    [-s*w*.85,y,cz+f*w*.50],[0,y-.011,cz+f*w*.88],[s*w*.83,y-.024,cz+f*w*.48]
   ],.0028,12,6,.76);
  }
  band(braid,trim,-.254,.018,.015,-.026,.014);
 }else{
  for(let i=0;i<5;i++){
   const a=PI*.65+i*.34;
   curve(head,hairHigh,[[Math.sin(a)*.078,.115,Math.cos(a)*.078],[Math.sin(a)*.085,.160,Math.cos(a)*.082],[Math.sin(a)*.066,.217,Math.cos(a)*.063]],.0026,9,5);
  }
 }
 // Arms: tapered muscular cloth forms, overlapping shoulder guards,
 // glove palm and individual curled fingers. Every limb keeps a true joint.
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulderX=shoulder*.91+.016;
  const upper=joint(torso,s*shoulderX,.385,-.004,'upper arm '+s);
  loft(upper,cloth,[[-.297,.042,.047,0],[-.272,.048,.050,0],[-.214,.054,.054,0],[-.125,.066,.062,0],[-.045,.072,.067,0],[.021,.048,.050,0]],20);
  // Decorated compact pauldron follows the shoulder, not a spherical pad.
  loft(upper,armorDark,[[-.122,.067,.064,0],[-.096,.078,.071,0],[-.044,.081,.074,0],[.010,.062,.060,0],[.027,.041,.043,0]],18);
  panel(upper,armor,[[s*.005,.022,.050],[s*.062,.005,.056],[s*.076,-.071,.041],[s*.048,-.116,.048],[s*.005,-.083,.069]],trim,[s*.30,0,.94],.010);
  band(upper,trim,-.116,.070,.063,0,.012);
  for(const z of [-.044,.043])curve(upper,seam,[[s*.038,-.14,z],[s*.043,-.207,z],[s*.032,-.261,z]],.003,10,5);
  const elbow=joint(upper,0,-.288,0,'elbow '+s);
  loft(elbow,clothShade,[[-.262,.030,.033,0],[-.220,.035,.040,0],[-.151,.050,.047,0],[-.077,.052,.052,0],[-.021,.045,.048,0],[.022,.044,.044,0]],18);
  loft(elbow,armorDark,[[-.245,.037,.045,.004],[-.202,.045,.048,.004],[-.101,.054,.055,.004],[-.066,.046,.049,0]],18);
  panel(elbow,armor,[[-.032,-.089,.041],[.030,-.088,.041],[.041,-.143,.049],[.028,-.217,.045],[-.029,-.230,.043],[-.042,-.151,.048]],trim,[0,0,1],.008);
  box(elbow,tech,s*.008,-.149,.058,.027,.017,.006);band(elbow,trim,-.236,.040,.044,.004,.012);
  const wrist=joint(elbow,0,-.251,.002,'wrist '+s);
  loft(wrist,leather,[[-.092,.029,.019,.004],[-.075,.035,.024,.002],[-.038,.037,.027,0],[.007,.027,.027,0]],16);
  panel(wrist,armorDark,[[-.029,-.020,.026],[.028,-.021,.026],[.032,-.053,.027],[0,-.076,.025],[-.031,-.052,.027]],null);
  for(let f=0;f<4;f++){
   const x=(f-1.5)*.016,fl=[.045,.055,.052,.040][f],base=-.078;
   loft(wrist,leather,[[base-fl,.0058,.007,.015,x],[base-fl*.68,.0073,.009,.014,x],[base-fl*.29,.008,.010,.008,x],[base+.003,.0085,.010,.004,x]],10);
   curve(wrist,seam,[[x,base-.012,.016],[x,base-.025,.023]],.0018,5,4);
  }
  const thumb=loft(wrist,leather,[[-.081,.007,.009,.014,-s*.039],[-.064,.010,.013,.008,-s*.048],[-.043,.011,.013,.002,-s*.041],[-.029,.009,.010,-.001,-s*.030]],10);
  arms.push({upper,elbow,wrist,s});
  // Legs: pelvis-to-thigh and articulated knee concealed in tailored trousers.
  const thigh=joint(hips,s*legX,-.010,0,'thigh '+s);
  loft(thigh,cloth,[[-.405,.045,.051,0],[-.360,.054,.055,0],[-.275,.064,.065,-.004],[-.180,.076,.078,-.005],[-.067,.084,.082,-.002],[.030,.075,.078,0]],22);
  const thighPlate=[[s*.012,-.041,.082],[s*.066,-.058,.053],[s*.074,-.185,.045],[s*.049,-.251,.057],[s*.009,-.216,.075]];
  panel(thigh,armorDark,thighPlate,seam,[s*.15,0,.98],.010);
  for(const k of [-1,1])curve(thigh,seam,[[k*.042,-.070,.060],[k*.044,-.185,.059],[k*.031,-.330,.047]],.0033,13,5);
  band(thigh,leather,-.248,.071,.067,-.002,.023);
  const knee=joint(thigh,0,-L1,0,'knee '+s);
  loft(knee,clothShade,[[-.403,.032,.036,0],[-.335,.037,.042,-.001],[-.260,.049,.057,-.009],[-.151,.056,.060,-.011],[-.063,.050,.052,0],[.035,.046,.049,0]],20);
  // Boots extend along shin with shaped guards, layered toe box and sole.
  loft(knee,leather,[[-.405,.044,.052,.005],[-.344,.044,.052,-.002],[-.265,.054,.061,-.006],[-.175,.057,.061,-.007],[-.139,.053,.055,-.006]],20);
  panel(knee,armorDark,[[-.034,-.148,.041],[.033,-.148,.041],[.044,-.237,.046],[.034,-.332,.043],[0,-.368,.050],[-.034,-.332,.043],[-.044,-.237,.046]],trim,[0,0,1],.010);
  const kplate=[[-.041,.035,.040],[0,.058,.052],[.041,.035,.040],[.042,-.035,.045],[0,-.071,.056],[-.042,-.035,.045]];
  panel(knee,armor,kplate,trim,[0,0,1],.010);
  for(const y of [-.191,-.282]){band(knee,leather,y,.055,.062,-.005,.018);box(knee,trim,s*.048,y,.032,.012,.024,.013);}
  const ankle=joint(knee,0,-L2,0,'ankle '+s);
  loft(ankle,rubber,[[-.068,.057,.102,.033],[-.058,.061,.105,.033],[-.037,.059,.105,.033]],20);
  loft(ankle,leather,[[-.039,.059,.103,.035],[-.014,.059,.102,.034],[.013,.055,.092,.025],[.044,.043,.054,.001],[.065,.041,.045,-.002]],22);
  panel(ankle,armorDark,[[-.048,-.016,.121],[.048,-.016,.121],[.041,.006,.120],[.031,.025,.093],[-.031,.025,.093],[-.041,.006,.120]],trim,[0,0,1],.006);
  for(let f=0;f<3;f++)curve(ankle,seam,[[-.032,.024-f*.010,.060+f*.014],[0,.032-f*.010,.073+f*.014],[.032,.024-f*.010,.060+f*.014]],.003,7,4);
  legs.push({thigh,knee,ankle,s});
 }
 // Mobile-friendly GPU skinning: every locally sculpted garment/limb piece
 // contributes to one mesh per material, with its articulation bone index.
 // Closed overlapping garment surfaces hide joint transitions; the skeleton
 // preserves the original rig and reduces ~100 draws to <22.
 group.updateMatrixWorld(true);
 const bones=[...joints],boneMap=new Map(bones.map((o,i)=>[o,i])),batches=new Map(),allMeshes=[];
 body.traverse(o=>{if(o.isMesh)allMeshes.push(o);});
 const inverse=new T.Matrix4().copy(group.matrixWorld).invert();
 for(const o of allMeshes){
  let parent=o.parent;while(parent&&!boneMap.has(parent))parent=parent.parent;
  const bone=boneMap.get(parent)??0,material=o.material;
  if(!batches.has(material))batches.set(material,{pos:[],norm:[],idx:[],weights:[],colors:[],uv:[]});
  const d=batches.get(material),raw=o.geometry.index?o.geometry.toNonIndexed():o.geometry,positions=raw.attributes.position,normals=raw.attributes.normal;
  const mx=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx),P=new T.Vector3(),N=new T.Vector3();
  for(let i=0;i<positions.count;i++){
   P.fromBufferAttribute(positions,i).applyMatrix4(mx);N.fromBufferAttribute(normals,i).applyMatrix3(nm).normalize();
   d.pos.push(P.x,P.y,P.z);d.norm.push(N.x,N.y,N.z);
   const ax=Math.abs(N.x),ay=Math.abs(N.y),az=Math.abs(N.z),freq=material===skin?8:material===hair?12:4;
   if(az>=ax&&az>=ay)d.uv.push(P.x*freq,P.y*freq);
   else if(ax>=ay)d.uv.push(P.z*freq,P.y*freq);else d.uv.push(P.x*freq,P.z*freq);d.idx.push(bone,0,0,0);d.weights.push(1,0,0,0);if(material.vertexColors){const c=raw.attributes.color;d.colors.push(c?c.getX(i):1,c?c.getY(i):1,c?c.getZ(i):1);}
  }
  if(raw!==o.geometry)raw.dispose();o.removeFromParent();
 }
 const skeleton=new T.Skeleton(bones);
 for(const [material,d] of batches){
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(d.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));
  if(material.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(d.colors,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(d.idx,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(d.weights,4));
  g.computeBoundingSphere();g.computeBoundingBox();
  const o=new T.SkinnedMesh(g,material);o.name='Avatar skin '+material.name;group.add(o);o.bind(skeleton,group.matrixWorld);o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;
 }
 // Ground contact shadow is a separate inexpensive visual, never a sprite for
 // the person. A concentric graded disk softens contact without shadow maps.
 const shadowG=own(new T.CircleGeometry(.22,32)),shadowM=new T.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.22,depthWrite:false});
 ownedM.add(shadowM);const shadow=mesh(shadowG,shadowM,group,0,.01,.015,1.16,1,1);shadow.rotation.x=-PI/2;
 // Footfall-based two-bone inverse kinematics. Swing and stance trajectories
 // produce natural knee flexion and planted feet; body yaw remains external.
 let lastTime=null,phase=0,blend=0;
 function update(time=0,moving=false){
  if(!Number.isFinite(time))time=0;
  const dt=lastTime===null?.016:clamp(time-lastTime,0,.16);lastTime=time;
  const goal=typeof moving==='number'?clamp(moving,0,1):moving?1:0;
  blend=mix(blend,goal,1-Math.exp(-dt*12));phase=(phase+dt*1.55*TAU*Math.max(.25,blend))%TAU;
  const bob=blend*.012*(1-Math.cos(phase*2))*.5;
  hips.position.y=hipY+bob;
  hips.rotation.z=blend*Math.sin(phase)*.018;
  torso.rotation.z=-hips.rotation.z*.65;torso.rotation.y=blend*Math.sin(phase)*.055;
  torso.rotation.x=blend*.028;
  head.rotation.y=-torso.rotation.y*.42;head.rotation.z=-torso.rotation.z*.42;
  head.rotation.x=.007*Math.sin(time*1.7);
  for(const a of arms){
   const wave=Math.sin(phase+(a.s===1?PI:0));
   a.upper.rotation.x=blend*.25*wave;
   a.upper.rotation.z=a.s*(.105+blend*.025*Math.cos(phase));
   a.elbow.rotation.x=-.09-blend*(.10+.10*Math.max(0,-wave));a.wrist.rotation.x=.025*blend*wave;
  }
  for(const leg of legs){
   const cycle=((phase/TAU+(leg.s===1?.5:0))%1);
   const stance=.60,step=.143*blend;
   let z,lift,pitch;
   if(cycle<stance){const t=cycle/stance;z=mix(step,-step,t);lift=0;pitch=blend*(.11*Math.max(0,(t-.8)/.2));}
   else{const t=(cycle-stance)/(1-stance);z=mix(-step,step,t);lift=blend*.064*Math.sin(PI*t);pitch=-blend*.10*Math.sin(PI*t);}
   const targetY=.079+lift-(hipY+bob-.010);
   const distance=clamp(Math.hypot(targetY,z),.22,L1+L2-.001);
   const kneeAngle=Math.acos(clamp((distance*distance-L1*L1-L2*L2)/(2*L1*L2),-1,1));
   const hipAngle=Math.atan2(-z,-targetY)-Math.atan2(L2*Math.sin(kneeAngle),L1+L2*Math.cos(kneeAngle));
   leg.thigh.rotation.x=hipAngle;leg.knee.rotation.x=kneeAngle;leg.ankle.rotation.x=-(hipAngle+kneeAngle)+pitch;
  }
  for(let i=0;i<tails.length;i++){tails[i].rotation.x=blend*(.06+.075*Math.sin(phase+i*PI));tails[i].rotation.z=blend*.025*Math.sin(phase+i*.8);}
  for(let i=0;i<hairMoves.length;i++){hairMoves[i].rotation.x=blend*.045*Math.sin(phase+.4+i);hairMoves[i].rotation.z=blend*.035*Math.sin(phase*.5+i);}
 }
 update(0,false);
 group.userData.avatarDetails={appearance,style:'Original semi-realistic fantasy expedition',height:1.72,anatomy:['sculpted head','eyes and eyelids','nose and lips','ears','shaped torso','jointed hands and fingers','boot soles and toes','sculpted hair','tailored clothing','layered armour'],rig:'GPU-skinned two-bone footfall gait'};
 return {group,body,update,dispose(){skeleton.dispose();ownedTex.forEach(t=>t.dispose());ownedG.forEach(g=>g.dispose());ownedM.forEach(m=>m.dispose());}};
}
