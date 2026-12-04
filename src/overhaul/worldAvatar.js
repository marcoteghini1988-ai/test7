// Original articulated explorer. A real mesh rig (no sprites), animated in
// local axes. Male and female are visual choices only; no stat differences.
export function createWorldAvatar(T,appearance='male'){
 const female=appearance==='female',group=new T.Group(),body=new T.Group();group.name='Explorer '+appearance;group.add(body);
 const allG=new Set(),allM=new Set();
 const mat=(color,metal=.12,rough=.7,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness:metal,roughness:rough,...extra});allM.add(m);return m;};
 const skin=mat('#c79572'),dark=mat('#152132',.35),armor=mat(female?'#8569bd':'#3c779a',.53,.35),trim=mat('#b8c6c5',.66,.3),hair=mat(female?'#392731':'#382b29'),visor=mat('#152b3b',.6,.18),eye=mat('#a4eefb',.1,.3,{emissive:'#67bcd3',emissiveIntensity:.8});
 const geos={sphere:new T.SphereGeometry(1,14,9),box:new T.BoxGeometry(1,1,1),caps:new T.CylinderGeometry(.8,1,1,10,1)};Object.values(geos).forEach(g=>allG.add(g));
 function part(p,x,y,z){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;}
 function mesh(p,k,m,x,y,z,a,b,c,rotation=0){const o=new T.Mesh(geos[k],m);p.add(o);o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.z=rotation;o.castShadow=true;return o;}
 const waist=part(body,0,.87,0),torso=part(waist,0,.24,0),width=female?.25:.31;
 mesh(waist,'sphere',dark,0,0,0,.25,.21,.17);mesh(waist,'box',trim,0,.08,.1,.40,.10,.30);
 mesh(torso,'caps',armor,0,.22,0,width,.46,.20);mesh(torso,'sphere',armor,0,.30,.09,width,.20,.18);
 mesh(torso,'box',trim,0,.20,.20,.31,.21,.055);mesh(torso,'box',eye,0,.22,.235,.15,.055,.021);
 mesh(torso,'box',dark,0,.20,-.22,.39,.40,.17);mesh(torso,'box',trim,0,.20,-.33,.29,.25,.045);
 const head=part(torso,0,.54,0);
 mesh(head,'sphere',skin,0,.14,0,.17,.22,.16);
 mesh(head,'sphere',hair,0,.26,-.025,.177,.145,.17);
 mesh(head,'box',visor,0,.17,.132,.255,.10,.045);mesh(head,'box',eye,0,.17,.158,.15,.029,.013);
 if(female){
  mesh(head,'sphere',hair,0,.13,-.14,.18,.26,.10);
  const tail=part(head,0,.15,-.17);mesh(tail,'sphere',hair,0,-.15,-.03,.08,.26,.08);
 }else mesh(head,'sphere',hair,0,.21,-.10,.171,.145,.10);
 mesh(head,'box',trim,0,.045,.007,.21,.045,.19);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const a=part(torso,side*(width+.04),.35,0);arms.push(a);
  mesh(a,'sphere',trim,0,-.02,0,.135,.13,.144);
  mesh(a,'caps',armor,0,-.17,0,.11,.29,.11);
  const elbow=part(a,0,-.30,0);mesh(elbow,'caps',dark,0,-.13,0,.095,.27,.10);mesh(elbow,'sphere',trim,0,-.27,0,.082,.10,.086);
  const l=part(body,side*.135,.84,0);legs.push({l,knee:null});
  mesh(l,'caps',armor,0,-.22,0,.115,.42,.13);
  const knee=part(l,0,-.42,0);legs.at(-1).knee=knee;
  mesh(knee,'sphere',trim,0,0,.04,.11,.12,.11);
  mesh(knee,'caps',dark,0,-.20,0,.098,.37,.11);
  mesh(knee,'box',trim,0,-.36,.035,.19,.15,.28);
 }
 const shadowG=new T.CircleGeometry(.40,22),shadowM=new T.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.25,depthWrite:false});
 allG.add(shadowG);allM.add(shadowM);const shadow=new T.Mesh(shadowG,shadowM);shadow.rotation.x=-Math.PI/2;shadow.position.y=.01;group.add(shadow);
 function update(time,moving){
  const stride=moving?Math.sin(time*10)*.52:Math.sin(time*2)*.015;
  arms[0].rotation.x=-stride;arms[1].rotation.x=stride;
  for(let i=0;i<2;i++){const phase=i===0?stride:-stride;legs[i].l.rotation.x=phase;legs[i].knee.rotation.x=Math.max(0,-phase)*.6;}
  body.position.y=moving?.035*Math.abs(Math.sin(time*10)):.009*Math.sin(time*2);
  torso.rotation.y=moving?stride*.12:0;
 }
 return {group,update,dispose(){allG.forEach(g=>g.dispose());allM.forEach(m=>m.dispose());}};
}
