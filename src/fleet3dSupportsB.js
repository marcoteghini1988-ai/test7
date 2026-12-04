// Original articulated, dimensional support-machine models based on the official
// front/rear concept assets. All surfaces are closed geometry, not view cards.
// Each moving assembly is batch-merged by material to remain affordable on mobile.
export function createSupportB(T,id,rarity='Leggendaria'){
 const ids={'support-model-e01':'E01','nebula-shield':'E01','support-model-e03':'E03','energy-phoenix':'E03','support-model-l01':'L01','sacrificial-eclipse':'L01','support-model-l02':'L02','gravity-thorn':'L02','support-model-l03':'L03','storm-titan':'L03','support-model-l04':'L04','capacitor-ark':'L04'};
 id=ids[String(id).toLowerCase()]||String(id).toUpperCase();if(!['E01','E03','L01','L02','L03','L04'].includes(id))return null;
 const legendary=!['epica','epic','e'].includes(String(rarity).toLowerCase()),group=new T.Group(),body=new T.Group();group.add(body);const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI,clock=[];
 let mats=[],batches=new Map(),glow=[];
 const material=(color,metalness=.78,roughness=.30,emissive=null,power=0,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,...(emissive!=null?{emissive,emissiveIntensity:power}:{}),...extra});mats.push(m);if(power>0)glow.push([m,power]);return m;};
 const colors={
 E01:[legendary?0xc4b9a3:0xa9bbc5,legendary?0xb78939:0x446e8f,0x162c36,0x27dfee],
 E03:[legendary?0xe1bc82:0x95725d,legendary?0xc67f30:0x8d3617,0x291a15,0xff7216],
 L01:[0xd9ccae,0xc89b49,0x21180c,0xffd07b],
 L02:[0x594b69,0x8965b0,0x211926,0xca31ff],
 L03:[0x705343,0xc2945b,0x30221e,0x5aa6ff],
 L04:[0xb7bec3,0xaa7640,0x202e3b,0x14e6f7]
 }[id];
 const sm=material(colors[0],.74,.39),edge=material(colors[1],.84,.30),dark=material(colors[2],.73,.38),lit=material(colors[3],.37,.22,colors[3],2.1),black=material(0x0b1016,.76,.32),bright=material(0xdfecf5,.84,.22),violet=material(0x93e900,.28,.24,0x94f20b,1.9),warm=material(0xe37f23,.50,.26,0xff5e12,1.35);
 const add=(parent,geo,mat,pos=V(0,0,0),quat=null,scale=null)=>{
  const key=parent.uuid+'-'+mat.uuid;if(!batches.has(key))batches.set(key,{parent,mat,geos:[]});
  const matrix=new T.Matrix4().compose(pos,quat||new T.Quaternion(),scale||V(1,1,1));geo.applyMatrix4(matrix);batches.get(key).geos.push(geo);
 };
 const joint=(p,parent=body,axis='y',amp=.1,phase=0,freq=1.6)=>{const g=new T.Group();g.position.copy(p);parent.add(g);clock.push([g,axis,amp,phase,freq]);return g;};
 const sphere=(p,r,mat=sm,par=body,segs=20)=>add(par,new T.SphereGeometry(1,segs,Math.max(8,segs/2)),mat,p,null,V(...r));
 const ico=(p,r,mat=dark,par=body)=>add(par,new T.IcosahedronGeometry(1,1),mat,p,null,V(...r));
 const axis=(a,b,rx,ry,mat=sm,par=body,n=10)=>{const d=b.clone().sub(a);add(par,new T.CylinderGeometry(ry,rx,d.length(),n,1,false),mat,a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));};
 const curve=(ps)=>new T.CatmullRomCurve3(ps.map(p=>Array.isArray(p)?V(...p):p));
 // Closed elliptical/superelliptic tube swept normal to a true 3D curve.
 // A series of stepped radii makes beveled, mechanical shoulders and edges.
 function swept(par,ps,widths,thicks,mat=sm,n=10,steps=Math.max(8,ps.length*3),flat=V(0,0,1),crease=1){
  const path=curve(ps),pos=[],idx=[],sample=(seq,t)=>{let u=t*(seq.length-1),i=Math.min(seq.length-2,Math.floor(u));return seq[i]+(seq[i+1]-seq[i])*(u-i);};
  for(let j=0;j<=steps;j++){
   const t=j/steps,p=path.getPoint(t),dir=path.getTangent(t).normalize();let u=flat.clone().cross(dir);if(u.lengthSq()<1e-4)u=V(1,0,0).cross(dir);u.normalize();const v=dir.clone().cross(u).normalize(),w=sample(widths,t),h=sample(thicks,t);
   for(let i=0;i<n;i++){const a=i/n*pi*2,cos=Math.cos(a),sin=Math.sin(a);const q=p.clone().addScaledVector(u,w*Math.sign(cos)*Math.pow(Math.abs(cos),crease)).addScaledVector(v,h*Math.sign(sin)*Math.pow(Math.abs(sin),crease));pos.push(...q.toArray());}
  }
  for(let j=0;j<steps;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n);}
  const beg=pos.length/3;pos.push(...path.getPoint(0).toArray(),...path.getPoint(1).toArray());for(let i=0;i<n;i++){idx.push(beg,(i+1)%n,i);idx.push(beg+1,steps*n+i,steps*n+(i+1)%n);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();add(par,geo,mat);
 }
 const taper=(par,ps,w,h,mat=sm,flat=V(0,0,1))=>swept(par,ps,w,h,mat,10,Math.max(12,ps.length*4),flat,.72);
 const cable=(par,ps,width,mat=lit)=>{const c=curve(ps);add(par,new T.TubeGeometry(c,Math.max(12,ps.length*4),width,6,false),mat);};
 const ring=(p,r,t,mat=edge,parent=body,normal=V(0,0,1),arc=pi*2)=>{const quat=new T.Quaternion().setFromUnitVectors(V(0,0,1),normal.clone().normalize());add(parent,new T.TorusGeometry(r,t,8,36,arc),mat,p,quat);};
 const panel=(par,a,b,w,h,mat=sm,up=V(0,1,0))=>{const d=b.clone().sub(a),points=[a,a.clone().addScaledVector(d,.13),a.clone().addScaledVector(d,.56),b.clone().addScaledVector(d,-.12),b];taper(par,points,[w*.55,w,w*.93,w*.62,.017],[h*.62,h,h*.9,h*.72,.014],mat,up);};
 const armor=(par,a,b,w,h,accent=edge)=>{panel(par,a,b,w*1.04,h,accent);const d=b.clone().sub(a);panel(par,a.clone().addScaledVector(d,.055).add(V(0,.012,0)),b.clone().addScaledVector(d,-.075).add(V(0,.012,0)),w*.87,h*1.01,sm);};
 const bolt=(p,r=.055,mat=edge,par=body)=>ico(p,[r,r*.65,r],mat,par);
 const lamp=(p,r,par=body,mat=lit,normal=V(0,0,1))=>{const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),normal);add(par,new T.SphereGeometry(1,16,10),dark,p,q,V(r*1.16,r*1.16,r*.47));add(par,new T.SphereGeometry(1,16,10),mat,p.clone().addScaledVector(normal,r*.18),q,V(r*.83,r*.83,r*.53));ring(p.clone().addScaledVector(normal,r*.18),r*.98,r*.075,edge,par,normal);};
 function feet(parent,p,w=.29,l=.43,hoof=false){
  sphere(p,[w,.21,l],dark,parent,14);sphere(p.clone().add(V(0,.06,.02)),[w*.98,.20,l*.92],sm,parent,14);
  for(let k=0;k<(hoof?2:3);k++){const dx=(k-(hoof?.5:1))*w*.64;panel(parent,p.clone().add(V(dx,.055,l*.10)),p.clone().add(V(dx,-.05,l*.98)),w*.32,.11,edge,V(0,1,0));}
 }
 function fourLeg(s,x,z,y,wide=.35,hoof=false,heavy=false){
  const hip=V(x,y,z),par=joint(hip,body,'x',heavy?.038:.065,z>0?s*.9+2:s*.9,1.45);
  const knee=V(s*(heavy?.18:.23),-.51,z>0?.08:-.13),ank=V(s*.24,-1.10,z>0?.22:-.04),base=V(s*.27,-1.17,ank.z+.02);
  sphere(V(0,0,0),[wide*1.13,wide,wide],dark,par);ring(V(s*wide*.84,0,0),wide*.66,.06,edge,par,V(s,0,0));
  axis(V(0,0,0),knee,wide*.72,wide*.58,black,par);armor(par,V(0,.08,0),knee,wide,wide*.72);
  sphere(knee,[wide*.76,wide*.76,wide*.76],dark,par);ring(knee.clone().add(V(s*wide*.61,0,0)),wide*.48,.04,edge,par,V(s,0,0));
  axis(knee,ank,wide*.50,wide*.37,dark,par);for(let i=0;i<3;i++){const a=knee.clone().lerp(ank,i/3),b=knee.clone().lerp(ank,(i+1)/3+.08);armor(par,a,b,wide*(.83-i*.09),wide*(.67-i*.08));}
  feet(par,base.add(V(0,-.04,0)),wide*.80,heavy?.42:.30,hoof);return par;
 }
 const seam=(p,r,parent=body)=>{for(let i=0;i<8;i++){const a=i*pi/4;bolt(p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),.045,edge,parent);}};
 function nebula(){
  sphere(V(0,.94,-.08),[1.14,.58,1.15],dark);sphere(V(0,1.22,-.11),[1.18,.55,1.2],sm);
  for(let s of [-1,1])for(let z of [-.70,.70])fourLeg(s,s*.81,z,1.13,.29,false,true);
  const head=joint(V(0,.89,1.02),body,'y',.11,.2,1.1);sphere(V(0,.10,.11),[.33,.30,.47],dark,head);armor(head,V(0,.31,-.10),V(0,.06,.55),.30,.22);
  for(let s of [-1,1]){lamp(V(s*.23,.08,.40),.075,head,lit,V(s*.5,.05,.85).normalize());cable(head,[V(s*.27,.17,.18),V(s*.30,.02,.31),V(s*.22,-.03,.47)],.02,edge);}
  if(!legendary){
   const glass=material(0x17657d,.45,.17,0x038eac,.39),inner=material(0x2bc3cf,.32,.16,0x11a8d4,.94);
   sphere(V(0,1.39,-.15),[1.025,1.0,1.09],glass);
   for(let i=0;i<8;i++){const a=i*pi/4;const pts=[];for(let j=0;j<=10;j++){let t=j/10*pi*.52;pts.push(V(Math.sin(t)*Math.cos(a)*1.049,1.39+Math.cos(t)*1.02,-.15+Math.sin(t)*Math.sin(a)*1.12));}cable(body,pts,.068,bright);cable(body,pts.map(p=>p.clone().add(V(.016,-.045,.016))),.025,lit);}
   for(let j=0;j<20;j++){
    const sector=j%8,a=sector*pi/4+.18+(j>7?.09:0),u=.21+(j%5)*.11,pts=[];
    for(let k=0;k<=5;k++){const t=u+k*.064,phi=a+Math.sin(k*2.1+j)*.030;pts.push(V(Math.sin(t)*Math.cos(phi)*1.032,1.39+Math.cos(t)*1.006,-.15+Math.sin(t)*Math.sin(phi)*1.102));}
    cable(body,pts,.015+(j%2)*.005,lit);
   }
   ring(V(0,1.43,-.15),1.10,.063,edge,body,V(0,1,0));ring(V(0,1.50,-.15),1.04,.035,lit,body,V(0,1,0));sphere(V(0,2.40,-.15),[.19,.065,.19],inner);
  }else{
   for(let i=0;i<8;i++){const a=i*pi/4,d=V(Math.cos(a),0,Math.sin(a)),p=V(0,1.56,-.08).addScaledVector(d,.91),q=p.clone().add(V(0,.45,0)).addScaledVector(d,.21),e=q.clone().add(V(0,.39,0)).addScaledVector(d,-.15),tip=e.clone().add(V(0,.46,0)).addScaledVector(d,-.37);
    const glass=material(0x70c6d7,.52,.20,0x156c94,.52);taper(body,[p,q,e,tip],[.20,.24,.16,.009],[.19,.17,.10,.008],edge,d);
    taper(body,[p.clone().add(V(0,.07,0)),q.clone().addScaledVector(d,.04),e.clone().addScaledVector(d,.065),tip.clone().add(V(0,-.025,0))],[.12,.175,.11,.006],[.205,.18,.11,.005],glass,d);
    lamp(p.clone().addScaledVector(d,.18),.13,body,lit,d);armor(body,V(0,1.69,-.08).addScaledVector(d,.33),p.clone().addScaledVector(d,.14),.32,.15);
   }
   const orb=joint(V(0,2.65,-.13),body,'y',1.6,0,.9);sphere(V(0,0,0),[.32,.32,.32],material(0x36bace,.42,.19,0x14a7be,1.12),orb);
   for(let i=0;i<12;i++){let a=i*pi/6; cable(orb,[V(.32*Math.cos(a),0,.32*Math.sin(a)),V(.23*Math.cos(a+.30),.20,.23*Math.sin(a+.30)),V(.08*Math.cos(a+.64),.305,.08*Math.sin(a+.64))],.009,lit);}
   for(let j=0;j<3;j++){let a=j*pi/3;ring(V(0,0,0),.328,.019,lit,orb,V(Math.cos(a),.26,Math.sin(a)).normalize());}ring(V(0,1.87,-.13),.50,.045,edge,body,V(0,1,0));
   lamp(V(0,1.48,1.06),.19,body,lit);lamp(V(0,1.47,-1.18),.17,body,lit,V(0,0,-1));
  }
 }
 function feather(par,a,b,width,thick,accent=sm){
  const d=b.clone().sub(a),p=a.clone().addScaledVector(d,.48).add(V(0,.045,.055)),q=a.clone().addScaledVector(d,.79).add(V(0,-.017,-.035));
  taper(par,[a,p,q,b],[width*.30,width,width*.65,.004],[thick*.74,thick,thick*.7,.005],dark,V(0,0,1));
  taper(par,[a.clone().add(V(0,0,.026)),p.clone().add(V(0,0,.052)),q.clone().add(V(0,0,.036)),b.clone().add(V(0,0,.013))],[width*.20,width*.79,width*.45,.005],[thick*.67,thick*.75,thick*.56,.004],accent,V(0,0,1));
  cable(par,[a.clone().add(V(0,0,thick)),p.clone().add(V(0,0,thick+.055)),q.clone().add(V(0,0,thick*.8+.022))],Math.max(.009,width*.07),edge);
 }
 function phoenix(){
  sphere(V(0,1.42,0),[.48,.82,.42],dark);
  for(let s of [-1,1]){
   for(let i=0;i<5;i++){const y=1.98-i*.24;feather(body,V(s*.09,y,.35),V(s*.43,y-.37,.25),.18,.095,i%2?edge:sm);}
   const leg=joint(V(s*.25,.97,0),body,'x',.08,s,1.2);
   axis(V(0,0,0),V(s*.11,-.55,.06),.14,.07,dark,leg);armor(leg,V(0,.05,0),V(s*.11,-.48,.06),.155,.12);
   for(let j=0;j<3;j++){const x=(j-1)*.11;taper(leg,[V(s*.11,-.55,.04),V(s*.11+x,-.66,.29),V(s*.11+x*1.3,-.73,.37)],[.075,.049,.006],[.084,.044,.006],edge);}
   const w=joint(V(s*.30,1.85,-.05),body,'z',legendary?.23:.25,s*.7,1.85);
   const n=legendary?12:9;
   for(let i=0;i<n;i++){
    const u=i/(n-1),ang=legendary?(-.68+u*1.93):(-1.30+u*1.15);
    const a=V(s*(.13+u*.40),-.12+u*.38,-.02-u*.03);
    const b=V(s*((legendary?1.13:.56)+((legendary?.45:.30)*Math.sin(u*pi))),legendary?1.15*Math.sin(ang)+.30:-1.10+u*1.25,-.08+Math.sin(u*pi)*.20);
    feather(w,a,b,legendary?.17:.15,.071,i%4===0?edge:sm);
    if(legendary)feather(w,b.clone().lerp(a,.35).add(V(0,.05,.025)),b.clone().add(V(s*.12,.22,0)),.095,.05,warm);
   }
   for(let i=0;i<7;i++){let u=i/6;feather(w,V(s*(.06+u*.34),.16+u*.27,.11),V(s*(.42+u*.64),-.53+u*1.07,.17),.17,.09,sm);}
   for(let i=0;i<5;i++)feather(body,V(s*.11,1.15,-.30),V(s*(.18+i*.15),.43-i*.045,-.75-i*.09),.12,.08,i%2?edge:warm);
  }
  for(let y=1.11;y<1.95;y+=.18){panel(body,V(-.07,y,.41),V(-.07,y-.13,.48),.071,.05,warm,V(0,0,1));panel(body,V(.07,y,.41),V(.07,y-.13,.48),.071,.05,warm,V(0,0,1));}
  const head=joint(V(0,2.22,.03),body,'y',.15,.0,.75);sphere(V(0,0,.08),[.26,.31,.29],dark,head);armor(head,V(0,.25,.26),V(0,-.03,.34),.185,.105);
  for(let s of [-1,1]){feather(head,V(s*.12,.04,.05),V(s*.32,.28,-.18),.12,.08,sm);lamp(V(s*.14,.08,.28),.057,head,warm,V(s*.3,0,.95));}
  taper(head,[V(0,.04,.20),V(0,-.03,.46),V(0,-.19,.35)],[.125,.10,.005],[.13,.085,.005],edge);
  for(let i=0;i<5;i++){let a=(i-2)*.40;feather(head,V(Math.sin(a)*.10,.16,.04),V(Math.sin(a)*.33,.53,-.12),.082,.06,i%2?edge:warm);}
  lamp(V(0,1.72,.47),.112,body,warm);
 }
 function eclipse(){
  sphere(V(0,1.39,-.22),[.66,.67,1.03],dark);for(let i=0;i<5;i++){let z=.38-i*.35;sphere(V(0,1.59,z),[.63-i*.035,.42,.29],sm);ring(V(0,1.59,z),.43-i*.019,.035,edge,body,V(0,0,1));}
  for(let s of [-1,1])for(let z of [-.75,.57])fourLeg(s,s*.48,z,1.48,.22,true);
  taper(body,[V(0,1.31,.40),V(0,1.89,.66),V(0,2.21,.82)],[.49,.40,.19],[.43,.30,.18],sm);
  for(let s of [-1,1]){
   for(let i=0;i<5;i++){const y=1.4+i*.14;armor(body,V(s*.33,y,.82),V(s*.09,y-.30,.96),.18,.077);}
   lamp(V(s*.12,2.06,1.06),.07,body,lit,V(s*.30,.05,.95));
  }
  lamp(V(0,1.6,.98),.22);const antler=joint(V(0,2.28,.59),body,'y',.045,.5,.95);
  sphere(V(0,0,.13),[.25,.28,.34],dark,antler);for(let s of [-1,1]){armor(antler,V(s*.16,.14,.16),V(s*.10,-.26,.50),.125,.09);lamp(V(s*.13,.02,.38),.059,antler,lit,V(s*.46,0,.89));}sphere(V(0,-.22,.45),[.12,.09,.13],edge,antler);armor(antler,V(0,.19,.15),V(0,-.23,.42),.19,.14);
  for(let s of [-1,1]){
   const a=V(s*.16,.13,0),b=V(s*.61,.29,-.03),c=V(s*.93,.47,-.015),d=V(s*1.30,.81,.06),tip=V(s*1.38,1.08,.08);
   taper(antler,[a,b,c,d,tip],[.109,.123,.113,.074,.006],[.103,.103,.08,.06,.005],edge);
   for(let i=0;i<4;i++){const u=i/3,p=V(s*(.29+.76*u),.18+u*.45,-.01),q=p.clone().add(V(s*(.18-u*.04),.30+.08*u,.085)),r=q.clone().add(V(s*(-.15-.04*u),.25+.10*u,0));taper(antler,[p,q,r],[.118-.045*u,.075,.005],[.085,.064,.006],edge);taper(antler,[p.clone().add(V(0,.015,.02)),q.clone().add(V(0,.02,.025)),r],[.064,.043,.005],[.06,.045,.004],bright);}
  }
  const sun=joint(V(0,1.0,-.03),antler,'z',.17,1.7,.9);
  sphere(V(0,0,0),[.38,.38,.091],black,sun);ring(V(0,0,.005),.385,.021,lit,sun);ring(V(0,0,-.03),.451,.012,edge,sun);for(let j=0;j<8;j++){let a=j*pi/4;bolt(V(Math.cos(a)*.452,Math.sin(a)*.452,0),.025,edge,sun);}
 }
 function thorn(){
  sphere(V(0,.72,-.10),[.65,.44,.85],dark);for(let k=0;k<6;k++){let z=.51-k*.255;let w=.57-.023*k;armor(body,V(0,.95,z+.20),V(0,.82,z-.29),w,.26);lamp(V(0,.99,z),.07,body,lit,V(0,1,0));}
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){const hip=joint(V(s*.46,.68,.44-j*.32),body,'z',s*.035,j*.70+s,1.85),p=V(s*(.59+.10*j),.23,.12-j*.035),q=V(s*(.89+.09*j),-.04,-.14-j*.055),tip=V(s*(1.12-.025*j),-.62,.20-j*.10);
    sphere(V(0,0,0),[.19,.18,.19],edge,hip,12);armor(hip,V(0,0,0),p,.20,.19);armor(hip,p,q,.176,.17);taper(hip,[q,q.clone().lerp(tip,.51),tip],[.15,.105,.001],[.12,.077,.002],edge);
    cable(hip,[V(s*.08,.10,.02),p.clone().add(V(0,.11,.02)),q.clone().add(V(0,.04,.02))],.021,lit);
   }
   const clamp=joint(V(s*.49,.63,.46),body,'y',s*.08,3.2+s,1.1);const wrist=V(s*.55,-.07,.59);
   armor(clamp,V(0,0,0),wrist,.29,.19);sphere(wrist,[.32,.22,.38],dark,clamp);armor(clamp,wrist.clone().add(V(0,.07,-.19)),wrist.clone().add(V(0,.06,.26)),.35,.19);
   for(let k=0;k<2;k++){
    const claw=joint(wrist.clone().add(V(s*(k===0?.09:-.09),0,.18)),clamp,'y',s*(k===0?.13:-.10),2.3,1.3);
    const sign=k===0?s:-s;const pcs=[V(0,0,0),V(sign*.32,.08,.23),V(sign*.26,.02,.52),V(sign*.03,-.05,.81)];
    taper(claw,pcs,[.20,.23,.125,.003],[.13,.125,.077,.004],sm,V(0,1,0));
    taper(claw,[V(0,.07,.02),V(sign*.32,.15,.23),V(sign*.26,.08,.54),V(sign*.03,-.04,.80)],[.115,.14,.08,.003],[.09,.08,.051,.004],edge,V(0,1,0));
    lamp(V(sign*.20,.15,.14),.10,claw,violet,V(0,1,0));
   }
  }
  const tail=joint(V(0,.72,-.62),body,'x',.085,1,1.25);
  const ps=[V(0,0,0),V(0,.28,-.46),V(0,.79,-.68),V(0,1.23,-.62),V(0,1.62,-.30),V(0,1.68,.13),V(0,1.44,.42),V(0,1.19,.46)];
  for(let i=0;i<ps.length-1;i++){
   const a=ps[i],b=ps[i+1],w=.36-i*.024;axis(a,b,w*.71,w*.65,dark,tail);armor(tail,a,b,w,w*.79);lamp(a.clone().lerp(b,.52).add(V(0,0,-w*.68)),w*.25,tail,lit,V(0,0,-1));
  }
  taper(tail,[ps[6],ps[7],ps[7].clone().add(V(0,-.17,-.03))],[.15,.11,.006],[.13,.083,.008],violet);
  lamp(V(0,.84,.65),.16,body,lit);for(let s of [-1,1])lamp(V(s*.24,.7,.66),.063);
 }
 function titan(){
  sphere(V(0,1.52,-.19),[1.03,.92,1.21],dark);for(let i=0;i<6;i++){let z=.64-i*.33;armor(body,V(0,2.03,z+.23),V(0,1.77,z-.30),.95-i*.038,.41);}
  for(let s of [-1,1])for(let z of [-.82,.62])fourLeg(s,s*.69,z,1.51,.39,false,true);
  const head=joint(V(0,1.57,.83),body,'y',.058,2,1.2);sphere(V(0,.10,.14),[.62,.69,.63],dark,head);armor(head,V(0,.76,.03),V(0,.03,.63),.52,.29);
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){armor(head,V(s*.40,.46-j*.18,.34),V(s*.80-j*.05,.18-j*.19,.02),.30,.15);}
   const tusk=[V(s*.33,-.14,.36),V(s*.55,-.59,.70),V(s*.82,-.68,.92),V(s*1.0,-.45,1.03),V(s*1.04,-.10,.99),V(s*.99,.14,.91)];
   const bone=material(0xe1c1a0,.42,.29);taper(head,tusk,[.24,.24,.19,.16,.096,.003],[.20,.20,.17,.14,.087,.005],bone,V(0,0,1));
   taper(head,[tusk[0],tusk[0].clone().lerp(tusk[1],.5),tusk[1]],[.255,.237,.199],[.22,.21,.18],edge);
   for(let k=1;k<4;k++){let cp=curve(tusk),t=k*.17,pt=cp.getPoint(t),tan=cp.getTangent(t);ring(pt,.23-.023*k,.021,edge,head,tan);}lamp(V(s*.31,.32,.59),.07,head,lit,V(s*.36,0,.91));
  }
  for(let s of [-1,1])for(let j=0;j<4;j++){armor(head,V(s*.12,.41-j*.13,.70),V(s*(.48+j*.025),.24-j*.13,.46),.17,.095);}
  lamp(V(0,.49,.69),.18,head,lit);
  const trunk=joint(V(0,-.12,.69),head,'x',.09,.3,1.3);
  let trunkPts=[V(0,0,0),V(0,-.28,.17),V(0,-.61,.25),V(0,-.98,.27),V(0,-1.23,.37),V(0,-1.36,.49)];
  for(let j=0;j<10;j++){const c=curve(trunkPts),a=c.getPoint(j/10),b=c.getPoint((j+1)/10);let r=.28-j*.013;axis(a,b,r*.74,r*.74,dark,trunk);armor(trunk,a,b,r,r*.90);ring(b,r*.80,.025,edge,trunk,V(0,1,.1));}
  for(let ix=-2;ix<=2;ix++)for(let j=0;j<5;j++){
   const x=ix*.34,z=.61-j*.35,y=2.15+.12*(1-Math.abs(ix)/3)-Math.abs(z)*.10,H=.16+.54*(.30+.70*Math.sin((j+.7)/5*pi))*(1-Math.abs(ix)*.23);
   axis(V(x,y,z),V(x,y+H,z),.11,.085,sm,body,6);
   axis(V(x,y+H-.075,z),V(x,y+H,z),.095,.086,edge,body,6);ico(V(x,y+H+.018,z),[.065,.036,.065],lit);
  }
  for(let i=0;i<5;i++){
   const z=.61-i*.35,y=2.38+.08*Math.sin(i);cable(body,[V(-.55,y,z),V(-.21,y+.31,z+.03),V(.12,y+.39,z-.06),V(.47,y+.12,z)],.020,lit);
  }
 }
 function ark(){
  sphere(V(0,1.12,0),[.93,.71,.86],dark);sphere(V(0,1.29,0),[.94,.53,.86],sm);
  for(let s of [-1,1]){
   for(let a=0;a<3;a++){const z=.50-a*.47;armor(body,V(s*.14,1.65,z),V(s*.83,1.03,z+.09),.27,.15);}
   armor(body,V(s*.74,1.38,.48),V(s*.17,1.06,.87),.24,.12);lamp(V(s*.36,1.11,.82),.16,body,lit,V(s*.20,0,.98));
  }
  lamp(V(0,1.39,.79),.22,body,lit);lamp(V(0,1.32,-.82),.17,body,lit,V(0,0,-1));
  const glass=material(0x33c6da,.53,.13,0x12bcd7,.92),crystal=material(0x72e9ff,.24,.16,0x1ccfea,1.15);
  for(let j=-1;j<=1;j++){
   const x=j*.60,z=j===0?-.14:-.24,bottom=1.62,r=j===0?.34:.26,H=j===0?.91:.68;
   const cy=bottom+H*.50;axis(V(x,bottom,z),V(x,bottom+H,z),r,r,glass,body,28);axis(V(x,bottom+.06,z),V(x,bottom+H-.06,z),r*.75,r*.75,crystal,body,14);
   for(let k=0;k<=2;k++){const y=bottom+(k===1?.12:k===2?H:0);ring(V(x,y,z),r*.99,.038,edge,body,V(0,1,0));}
   sphere(V(x,bottom+H,z),[r*1.08,r*.37,r*1.08],sm);sphere(V(x,bottom+H+.11,z),[r*.60,.10,r*.60],edge);axis(V(x,bottom+H+.1,z),V(x,bottom+H+.31,z),.055,.002,edge);
   for(let k=0;k<8;k++){let a=k*pi/4;const dx=Math.cos(a)*r,dz=Math.sin(a)*r;
    axis(V(x+dx,bottom,z+dz),V(x+dx,bottom+H,z+dz),.020,.020,edge,body,7);bolt(V(x+dx,bottom+.08,z+dz),.043,edge);
   }
   for(let k=0;k<8;k++){let a=k*pi/4,pts=[];for(let q=0;q<8;q++){const t=q/7,aa=a+.16*Math.sin(q*3.1+k);pts.push(V(x+r*Math.cos(aa),bottom+.08+t*(H-.16),z+r*Math.sin(aa)))}cable(body,pts,.017,lit);}
   const rotor=joint(V(x,cy,z),body,'y',1.4,j,1.1);ring(V(0,0,0),r*.93,.025,lit,rotor,V(0,1,0));
   cable(rotor,[V(r*.92,-H*.40,0),V(r*.7,-H*.14,r*.6),V(r*.2,0,r*.92),V(-r*.55,H*.15,r*.7),V(-r*.88,H*.40,-.02)],.014,lit);
  }
  for(let i=0;i<8;i++){
   const angle=i*pi/4,v=V(Math.sin(angle),0,Math.cos(angle)),side=V(Math.cos(angle),0,-Math.sin(angle));
   const j=joint(V(v.x*.59,.82,v.z*.59),body,'y',.08,1.6*i,1.35);
   const ps=[V(0,0,0),v.clone().multiplyScalar(.43).add(V(0,-.20,0)),v.clone().multiplyScalar(.96).addScaledVector(side,.17).add(V(0,-.20,0)),v.clone().multiplyScalar(1.39).addScaledVector(side,.30).add(V(0,.02,0)),v.clone().multiplyScalar(1.42).addScaledVector(side,.54).add(V(0,.25,0)),v.clone().multiplyScalar(1.15).addScaledVector(side,.67).add(V(0,.43,0)),v.clone().multiplyScalar(.95).addScaledVector(side,.49).add(V(0,.35,0))];
   const cc=curve(ps),count=12;for(let k=0;k<count;k++){
    let u=k/count,a=cc.getPoint(u),b=cc.getPoint((k+1)/count),rad=.259*(1-u*.78);axis(a,b,rad*.72,rad*.64,dark,j,9);
    armor(j,a,b,rad,rad*.88);const mid=a.clone().lerp(b,.55);sphere(mid.clone().add(V(0,-rad*.71,0)),[rad*.64,rad*.39,rad*.64],edge,j,8);sphere(mid.clone().add(V(0,-rad*.81,0)),[rad*.39,rad*.26,rad*.39],dark,j,8);
    if(k%2===0)panel(j,a.clone().add(V(0,rad*.61,0)),b.clone().add(V(0,rad*.61,0)),rad*.52,rad*.21,glass,V(0,1,0));
   }
  }
 }
 ({E01:nebula,E03:phoenix,L01:eclipse,L02:thorn,L03:titan,L04:ark})[id]();
 // Merge the indexed and unindexed components while preserving smooth normals.
 // Every animated part remains a true independent rigid assembly.
 for(const {parent,mat,geos} of batches.values()){
  const verts=[],normals=[],indices=[];let count=0;
  for(const geo of geos){const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),ind=geo.index,L=ind?ind.count:p.count;for(let k=0;k<p.count;k++){verts.push(p.getX(k),p.getY(k),p.getZ(k));normals.push(n.getX(k),n.getY(k),n.getZ(k));}for(let i=0;i<L;i++)indices.push(count+(ind?ind.getX(i):i));count+=p.count;geo.dispose();}
  const buf=new T.BufferGeometry();buf.setAttribute('position',new T.Float32BufferAttribute(verts,3));buf.setAttribute('normal',new T.Float32BufferAttribute(normals,3));buf.setIndex(indices);buf.computeBoundingSphere();
  const mesh=new T.Mesh(buf,mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 }
 batches.clear();
 // Center in x/z, and normalize bottom to y=0; retains actual proportions.
 group.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(group);body.position.set(-(bounds.min.x+bounds.max.x)/2,-bounds.min.y,-(bounds.min.z+bounds.max.z)/2);let base=body.position.y;
 function update(timeSeconds,intensity=0){const t=Number.isFinite(timeSeconds)?timeSeconds:0,i=Math.min(1,Math.max(0,intensity||0));
  for(const [p,axis,amp,phase,freq] of clock)p.rotation[axis]=amp*Math.sin(t*freq+phase)*(1+.35*i);
  for(const [m,p] of glow)m.emissiveIntensity=p*(.90+.12*Math.sin(t*2.1)+.36*i);
  body.position.y=base+Math.sin(t*1.05)*.020;
 }
 function dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});for(const m of mats)m.dispose();group.clear();}
 return {group,update,dispose};
}
