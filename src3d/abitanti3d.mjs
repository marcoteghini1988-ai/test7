/** Two non-interactive residents of Fulmine. Uses the existing skinned human
 * geometry / textures with modified work gear, material grading and task rigs.
 * Everything is arranged in +Y up, +Z toward viewer; the host owns WebGL. */
export async function makeWorkers({THREE:T,loadGLB,cloneSkeleton}){
 if(!T||typeof loadGLB!=='function')return [];
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=()=>new T.Quaternion(),m=(x)=>new T.MeshStandardMaterial(x);
 const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const pulse=(s,a,b,c,d)=>smooth((s-a)/(b-a))-smooth((s-c)/(d-c));
 const rust=m({color:0x805034,roughness:.72,metalness:.48}),
       brass=m({color:0xa27649,roughness:.52,metalness:.63}),
       iron=m({color:0x293e47,roughness:.78,metalness:.65}),
       wrap=m({color:0x343b32,roughness:.93}),
       coat=m({color:0x263645,roughness:.93}),
       rim=m({color:0x465c66,roughness:.86}),
       warm=m({color:0xd9a35f,emissive:0xcf7a29,emissiveIntensity:.75,roughness:.42}),
       flameMat=m({color:0xffe6aa,emissive:0xffbf62,emissiveIntensity:1.75,roughness:.33});
 function mesh(parent,g,mat,x=0,y=0,z=0){
   const o=new T.Mesh(g,mat);o.position.set(x,y,z);parent.add(o);return o;
 }
 const sphere=(p,mat,x,y,z,sx,sy,sz)=>{const a=mesh(p,new T.SphereGeometry(1,20,12),mat,x,y,z);a.scale.set(sx,sy,sz);return a;};
 const block=(p,mat,x,y,z,sx,sy,sz)=>mesh(p,new T.BoxGeometry(sx,sy,sz),mat,x,y,z);
 const cylinder=(p,mat,x,y,z,r0,r1,h,n=12)=>mesh(p,new T.CylinderGeometry(r0,r1,h,n),mat,x,y,z);
 const torus=(p,mat,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,7,30),mat,x,y,z);
 function cable(p,mat,points,r=.012){
   const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>v(x,y,z)));
   return mesh(p,new T.TubeGeometry(path,24,r,7,false),mat);
 }
 function grade(mat,work){
   const c=mat.clone();
   // Keep pores, seams and the original rain-scuffed texture. Grade its
   // orange/brown dye towards blue slate (technician) or muted green (keeper).
   if(c.map){
     const effect=work? 'vec3(.62,.85,1.08)' : 'vec3(.75,.83,.68)';
     c.onBeforeCompile=(shader)=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       float weather = dot(diffuseColor.rgb,vec3(.24,.62,.14));
       float dyed = smoothstep(.015,.20,diffuseColor.r-diffuseColor.b);
       diffuseColor.rgb = mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(weather)*${effect},.70),dyed*.81);
       `);
     };
     c.customProgramCacheKey=()=>work?'fulmine-rain-tint':'fulmine-earth-tint';
   }
   if(c.emissiveIntensity!==undefined)c.emissiveIntensity=.33;
   if(c.roughness!==undefined)c.roughness=.81;
   return c;
 }
 async function rig(name,worker){
   const loaded=await loadGLB(name);
   const s=loaded?.scene||loaded;
   if(!s?.isObject3D)throw Error('Modello residente non disponibile: '+name);
   const root=new T.Group();
   const body=cloneSkeleton?cloneSkeleton(s):s;
   root.add(body);
   const bs={};
   body.traverse(o=>{
     if(o.isBone){
       // GLTFLoader strips punctuation from node names for animation tracks.
       const name=o.name.replace(/^(upper|fore|hand|thigh|shin|foot|pocket|robe)[_. -]?([LR])(?:_\d+)?$/i,(_,bone,side)=>bone.toLowerCase()+'.'+side.toUpperCase());
       bs[name]=o;
     }
     if(o.isSkinnedMesh||o.isMesh){
       if(o.material)o.material=Array.isArray(o.material)?o.material.map(mt=>grade(mt,worker)):grade(o.material,worker);
       o.frustumCulled=false;
     }
   });
   const bind={};
   for(const [name,b] of Object.entries(bs))bind[name]={position:b.position.clone(),quaternion:b.quaternion.clone()};
   if(!bs.pelvis||!bs.head||!bs['hand.L'])throw Error('Scheletro residente non riconosciuto');
   const model=body.children[0]||body;
   const scale=Math.abs(model.scale.y)||1;
   let b=new T.Box3().setFromObject(root,true);
   const soles=b.min.y;
   const bookmarks={};
   root.updateMatrixWorld(true);
   for(const id of ['foot.L','foot.R','head','spine','pelvis']){
     bookmarks[id]={p:root.worldToLocal(bs[id].getWorldPosition(v())),r:bs[id].getWorldQuaternion(q())};
   }
   function reset(){
     for(const [name,b] of Object.entries(bs)){b.position.copy(bind[name].position);b.quaternion.copy(bind[name].quaternion);}
     root.updateMatrixWorld(true);
   }
   function anchor(parent,name,x,y,z){
     const g=new T.Group();g.name=name;
     parent.attach(g);
     g.position.set(x/scale,y/scale,z/scale);
     return g;
   }
   return {root,body,bs,bind,scale,soles,bookmarks,reset,anchor};
 }
 // IK aims the existing skinned bones; ankles are kept at fixed points on
 // the paving. Elbow/knee bending plane is authored in stage-relative space.
 function align(b,child,target){
   b.updateWorldMatrix(true,true);
   const start=b.getWorldPosition(v());
   const from=child.getWorldPosition(v()).sub(start).normalize(), to=target.clone().sub(start).normalize();
   if(from.lengthSq()<.5||to.lengthSq()<.5)return;
   const turn=q().setFromUnitVectors(from,to);
   b.quaternion.copy(b.parent.getWorldQuaternion(q()).invert().multiply(turn).multiply(b.getWorldQuaternion(q())));
   b.updateWorldMatrix(true,true);
 }
 function chain(R,a,b,c,localGoal,localPole){
   const A=R.bs[a],B=R.bs[b],C=R.bs[c];
   const p=A.getWorldPosition(v()),p1=B.getWorldPosition(v()),p2=C.getWorldPosition(v());
   const w=R.root.localToWorld(localGoal.clone()), pole=R.root.localToWorld(localPole.clone());
   const l1=p.distanceTo(p1),l2=p1.distanceTo(p2),d0=w.distanceTo(p);
   if(l1<1e-5||l2<1e-5||d0<1e-5)return;
   const d=Math.min(l1+l2-.000001,Math.max(Math.abs(l1-l2)+.000001,d0));
   const u=w.clone().sub(p).normalize(), side=pole.sub(p);
   side.addScaledVector(u,-side.dot(u)).normalize();
   const x=(l1*l1-l2*l2+d*d)/(2*d);
   const elbow=p.clone().addScaledVector(u,x).addScaledVector(side,Math.sqrt(Math.max(0,l1*l1-x*x)));
   const target=p.clone().addScaledVector(u,d);
   align(A,B,elbow);
   align(B,C,target);
 }
 function orientFromRoot(R,b,localQuaternion){
   const target=R.root.getWorldQuaternion(q()).multiply(localQuaternion);
   b.quaternion.copy(b.parent.getWorldQuaternion(q()).invert().multiply(target));b.updateWorldMatrix(true,true);
 }
 function rotateLocal(R,b,axis,theta){
   const n=R.bs[b],a=R.root.getWorldQuaternion(q());
   const turn=q().setFromAxisAngle(axis,theta);
   const world=a.clone().multiply(turn).multiply(a.clone().invert());
   n.quaternion.copy(n.parent.getWorldQuaternion(q()).invert().multiply(world).multiply(n.getWorldQuaternion(q())));
   n.updateWorldMatrix(true,true);
 }
 function outfit(R,tech){
   // Face and hair are the original detailed textured geometry. Distinct
   // modernized work accessories sit on the spine/hip, never over the face.
   const harness=new T.Group(), hip=new T.Group();
   R.root.add(harness,hip);
   const upper=R.bookmarks.spine.p.clone();harness.position.copy(upper);
   hip.position.copy(R.bookmarks.pelvis.p);
   R.bs.spine.attach(harness);R.bs.pelvis.attach(hip);
   harness.name='Equipaggiamento da pioggia';
   if(tech){
     const roll=cylinder(harness,coat,-.129,.224,-.142,.042,.044,.175,11);roll.rotation.z=.19;
     cylinder(harness,rim,-.129,.257,-.144,.045,.045,.011,12);
     const little=block(hip,coat,.140,-.007,.036,.091,.119,.068);little.rotation.z=-.16;
     const buckle=block(hip,brass,.144,-.005,.074,.029,.017,.007);buckle.rotation.z=-.16;
     cable(harness,coat,[[.146,.278,-.080],[.115,.288,.057],[.08,.22,.115],[.042,.105,.119],[-.015,.007,.084]],.013);
   }else{
     const kit=block(hip,wrap,-.149,.010,.018,.104,.135,.093);kit.rotation.z=.14;
     const flap=block(hip,wrap,-.149,.051,.056,.112,.060,.038);flap.rotation.z=.14;
     sphere(hip,brass,-.15,.027,.077,.014,.014,.006);
     torus(harness,rust,.142,.08,-.119,.061,.009).rotation.z=.34;
     torus(harness,rust,.141,.058,-.126,.058,.008).rotation.x=.12;
   }
 }
 function tool(R){
   const g=new T.Group();g.name='Brugola di rame';R.root.add(g);
   const grip=cylinder(g,iron,0,-.076,0,.016,.018,.155,9);
   grip.rotation.z=.14;
   const ring=torus(g,brass,0,.034,0,.029,.010);ring.rotation.y=.16;
   cylinder(g,rust,0,-.15,0,.016,.016,.025,9);
   return g;
 }
 function junction(R){
   const g=new T.Group();g.name='Isolatore della linea di rame';R.root.add(g);
   g.position.set(.13,R.soles+.009,.44);
   block(g,iron,0,.029,0,.30,.052,.23);
   block(g,rust,.008,.057,0,.26,.026,.188);
   const cap=cylinder(g,iron,.05,.083,.012,.048,.045,.045,12);
   torus(g,brass,.05,.109,.012,.036,.008).rotation.x=Math.PI*.5;
   for(const x of [-.106,.108])for(const z of [-.068,.068]) cylinder(g,brass,x,.080,z,.015,.018,.018,6);
   cable(g,rust,[[-.07,.06,0],[-.149,.049,.064],[-.22,.013,.105],[-.27,.010,.190]],.014);
   cable(g,rust,[[.09,.055,-.01],[.17,.020,-.01],[.215,.013,-.092],[.290,.011,-.14]],.014);
   const indicatorMat=m({color:0xe2c697,emissive:0x53a5cf,emissiveIntensity:.04,roughness:.6});
   sphere(g,indicatorMat,-.075,.074,-.008,.027,.014,.026);
   return {g,cap,indicatorMat};
 }
 function light(R){
   const g=new T.Group();g.name='Lanterna a gabbia';R.root.add(g);
   cylinder(g,rust,0,-.136,0,.088,.083,.034,12);
   cylinder(g,brass,0,-.111,0,.080,.086,.016,12);
   cylinder(g,warm,0,-.057,0,.063,.071,.104,10);
   cylinder(g,rust,0,.006,0,.084,.081,.021,12);
   cylinder(g,brass,0,.024,0,.044,.084,.024,12);
   cylinder(g,iron,0,.043,0,.030,.037,.021,12);
   sphere(g,flameMat,0,-.077,.059,.022,.035,.012);
   for(let i=0;i<6;i++){
     const a=i/6*Math.PI*2;
     const bar=cylinder(g,iron,Math.sin(a)*.075,-.052,Math.cos(a)*.075,.0065,.0076,.115,7);
     bar.rotation.z=Math.sin(a)*.06;
   }
   const handle=torus(g,brass,0,.066,0,.046,.0065);
   const lid=block(g,brass,-.052,.008,.054,.03,.015,.025);
   return {g,lid,handle};
 }
 function poseTech(R){
   const prop=tool(R),joint=junction(R);
   outfit(R,true);
   const {bs,bind}=R;
   return (t)=>{
     R.reset();
     const s=(t+.9)%8.6;
     const reach=pulse(s,.6,1.75,5.63,6.83);
     const work=pulse(s,2.1,2.42,5.25,5.60);
     const twist=Math.sin((s-2.25)*8.8)*work;
     bs.pelvis.position.y=bind.pelvis.position.y-(.225+.072*reach)/R.scale;
     bs.pelvis.position.z=bind.pelvis.position.z+(.073+.052*reach)/R.scale;
     R.root.updateMatrixWorld(true);
     rotateLocal(R,'spine',v(1,0,0),.18+.19*reach+.013*Math.sin(t*2.15));
     rotateLocal(R,'spine',v(0,0,1),.115+.07*reach);
     rotateLocal(R,'head',v(1,0,0),-.18+.02*reach);
     const ankleL=R.bookmarks['foot.L'].p.clone().add(v(.012,0,.272));
     const ankleR=R.bookmarks['foot.R'].p.clone().add(v(-.017,0,-.11));
     chain(R,'thigh.L','shin.L','foot.L',ankleL,v(.21,.56,.47));
     chain(R,'thigh.R','shin.R','foot.R',ankleR,v(-.25,.36,.25));
     orientFromRoot(R,bs['foot.L'],R.bookmarks['foot.L'].r);
     orientFromRoot(R,bs['foot.R'],R.bookmarks['foot.R'].r);
     const hand=v(.16-.04*reach,.59-.26*reach+.024*twist,.40+.046*reach);
     chain(R,'upper.L','fore.L','hand.L',hand,v(.41,.44,.17));
     chain(R,'upper.R','fore.R','hand.R',v(-.12,.52-.13*reach,.27+.13*reach),v(-.34,.49,.30));
     const wrist=R.root.worldToLocal(bs['hand.L'].getWorldPosition(v()));
     prop.position.copy(wrist).add(v(-.017,-.071,.009));
     prop.rotation.set(.16+.51*reach,.14+.65*twist,.55-.60*reach+.22*twist);
     orientFromRoot(R,bs['hand.L'],q().setFromEuler(new T.Euler(-.74,-.23,-.1+.36*twist)));
     orientFromRoot(R,bs['hand.R'],q().setFromEuler(new T.Euler(-.51,.25,.07)));
     // Small indicator briefly pulses once the repair probe makes contact.
     joint.cap.rotation.y=.33*twist;
     joint.indicatorMat.emissiveIntensity=.03+.53*work*(.58+.42*twist);
   };
 }
 function poseKeeper(R){
   const lamps=light(R);
   outfit(R,false);
   return t=>{
     R.reset();
     const s=(t+2.35)%10.3;
     const raise=pulse(s,.65,2.3,7.40,9.12);
     const tend=pulse(s,2.70,3.35,6.26,7.02);
     const stroke=Math.sin((s-3.40)*8.5)*tend;
     const l=v(.047+.038*raise,.795+.245*raise,.31+.050*raise);
     lamps.g.position.copy(l);
     lamps.g.rotation.set(-.04-.105*raise,.14+.13*raise,.07*stroke+.038*Math.sin(t*2.0));
     lamps.lid.rotation.y=.4*stroke;
     lamps.handle.rotation.y=.4*raise;
     rotateLocal(R,'spine',v(1,0,0),.04+.095*raise);
     rotateLocal(R,'head',v(1,0,0),.03+.09*raise);
     rotateLocal(R,'head',v(0,0,1),.07*stroke);
     chain(R,'upper.L','fore.L','hand.L',l.clone().add(v(.053,-.125,.001)),v(.46,.79,.06));
     chain(R,'upper.R','fore.R','hand.R',v(-.33+.31*tend,.82+.26*raise*tend+.018*stroke,.14+.26*tend),v(-.49,.78,.26));
     orientFromRoot(R,R.bs['hand.L'],q().setFromEuler(new T.Euler(-.90,.20,-.94)));
     orientFromRoot(R,R.bs['hand.R'],q().setFromEuler(new T.Euler(-.90,-.23,.83)));
   };
 }
 async function one(f,setup,settings){
   const r=await rig(f,settings.id==='riparazione-rame');
   r.root.name=settings.id;
   const animate=setup(r);
   return {...settings,model:r.root,animate};
 }
 const workers=await Promise.allSettled([
   one('character-general-03.glb',poseTech,{id:'riparazione-rame',x:52.25,y:28.42,height:4.7,yaw:.72}),
   one('character-general-02.glb',poseKeeper,{id:'controllo-lanterna',x:50.18,y:77.02,height:4.6,yaw:-.58})
 ]);
 return workers.flatMap(result=>{
   if(result.status==='fulfilled')return [result.value];
   console.warn('Abitante 3D non disponibile',result.reason);
   return [];
 });
}
