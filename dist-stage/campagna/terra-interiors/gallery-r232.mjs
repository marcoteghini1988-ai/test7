/* R232 – actual perspective camera and depth-tested mine geometry.
 * Artwork is the game's existing stone, timber and copper material. Nothing
 * moves by rescaling a background image. The visible wall skins are projected
 * onto fixed three-dimensional station portals and stone floors. The next
 * tunnel is constructed from textured mesh surfaces, rails, beams, lamps,
 * jambs and roof facets. The camera physically walks through the apertures. */
const A=941/1672,T=.75,H=.53,E=1.65,N=.045,F=70;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(u,v,z,ref=0)=>[(u-.5)*2*T*A*(z-ref),E+(H-v)*2*T*(z-ref),z];
const project=(p,cam)=>[.5+(p[0]-cam.x)/(2*T*A*(p[2]-cam.z)),H-(p[1]-cam.y)/(2*T*(p[2]-cam.z))];
const threshold=bottom=>E/(2*T*(bottom-H));
const arch1=[[.356,.633],[.356,.513],[.38,.482],[.42,.455],[.50,.447],[.58,.455],[.62,.482],[.644,.513],[.644,.633]];
const arch2=[[.31,.662],[.31,.455],[.38,.43],[.62,.43],[.69,.455],[.69,.662]];
const archOuter1=[[.17,.69],[.17,.484],[.22,.375],[.30,.28],[.36,.254],[.64,.254],[.70,.28],[.78,.375],[.83,.484],[.83,.69]];
const archOuter2=[[.19,.727],[.19,.47],[.23,.38],[.32,.27],[.68,.27],[.77,.38],[.81,.47],[.81,.727]];
const archOuter3=[[.19,.69],[.19,.48],[.23,.37],[.32,.26],[.68,.26],[.77,.37],[.81,.48],[.81,.69]];
const circle=Array.from({length:72},(_,i)=>{const a=i/72*2*Math.PI;return [.5+.243*Math.cos(a),.4886875+.1366875*Math.sin(a)]});
const stationDepth=[threshold(.633),threshold(.662),threshold(.625375)];
const VERT=`
attribute vec3 p;
attribute vec2 uv;
attribute vec3 col;
uniform vec3 camera;
uniform vec3 motion;
uniform vec2 pivot;
varying vec3 world;
varying vec2 texcoord;
varying vec3 shade;
void main(){
 vec3 q=p;
 float c=cos(motion.z),s=sin(motion.z);
 vec2 d=q.xy-pivot;q.xy=vec2(d.x*c-d.y*s,d.x*s+d.y*c)+pivot+motion.xy;
 world=q;texcoord=uv;shade=col;
 vec3 v=q-camera;
 gl_Position=vec4(v.x/(0.75*(941.0/1672.0)),v.y/0.75+(1.0-2.0*0.53)*v.z,
 v.z*(70.045/69.955)-2.0*70.0*0.045/69.955,v.z);
}
`;
const FRAG=`
precision highp float;
varying vec3 world;
varying vec2 texcoord;
varying vec3 shade;
uniform sampler2D skin;
uniform sampler2D behindSkin;
uniform vec3 camera;
uniform float mode;
uniform float reference;
uniform float lighting;
void main(){
 vec2 uv=texcoord;float mask=1.0;vec4 backing=vec4(0.0);
 if(mode>0.5){float z=world.z-reference;
 uv=vec2(0.5+world.x/(1.5*(941.0/1672.0)*max(.015,z)),0.53-(world.y-1.65)/(1.5*max(.015,z)));
 float dist=min(min(uv.x,1.0-uv.x),min(uv.y,1.0-uv.y));
 float feather=mix(.08,.001,1.0-smoothstep(.03,.65,abs(camera.z-reference)));
 mask=smoothstep(-.003,feather,dist);
 // World-aligned stone backing beyond the original camera's texture
 // coverage; no stretched borders or empty rectangular image edges.
 vec2 tile=mode>1.5?world.xz*.57:world.xy*.53;
 backing=texture2D(behindSkin,tile);
 backing.rgb*=mode>1.5?vec3(.92,.87,.79):vec3(.73,.65,.53);
 uv=clamp(uv,vec2(.0001),vec2(.9999));
 }
 vec4 c=mix(backing,texture2D(skin,uv),mask);if(c.a<.1)discard;
 float d=max(0.0,world.z-camera.z);
 float fog=min(lighting,1.0)*min(.72,max(0.,(d-4.)/37.));
 vec3 base=c.rgb*shade;
 if(lighting>1.5){
  // The repeated lantern pools are fixed in the world. The railhead's
  // warm glints stay on the metal as the viewpoint advances.
  float pulse=pow(.5+.5*cos(world.z*2.464),4.0);
  float nearRail=exp(-abs(world.x)*.55);
  if(lighting<2.5){base*=.78+.39*pulse;base+=vec3(.18,.087,.027)*pulse*nearRail;}
  else{base*=.88+.09*pulse;base+=vec3(.10,.047,.012)*pulse*(1.0-nearRail*.65);}
 }
 vec3 rgb=mix(base,vec3(.039,.023,.016),fog);
 gl_FragColor=vec4(rgb,1.0);
}
`;
function compile(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function crop(image,x,y,w,h,size=256){
 const cv=document.createElement('canvas');cv.width=cv.height=size;
 const c=cv.getContext('2d');// Mirror edges into a continuous tile, preserving the original pixels.
 const sw=w*image.naturalWidth,sh=h*image.naturalHeight,sx=x*image.naturalWidth,sy=y*image.naturalHeight;
 if(arguments.length>7&&arguments[7]){const n=size/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.save();c.translate(i*n+(i?n:0),j*n+(j?n:0));c.scale(i?-1:1,j?-1:1);c.drawImage(image,sx,sy,sw,sh,0,0,n,n);c.restore();}}
 else c.drawImage(image,sx,sy,sw,sh,0,0,size,size);
 return cv;
}
function makeTexture(gl,image,repeat=false){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(repeat)gl.generateMipmap(gl.TEXTURE_2D);
 return t;
}
class Mesh{
 constructor(){this.batches=new Map();this.door=null}
 batch(texture,mode=0,ref=0,lit=1,door=false){const key=[texture,mode,ref,lit,door].join(':');if(!this.batches.has(key))this.batches.set(key,{texture,mode,ref,lit,door,data:[]});return this.batches.get(key)}
 tri(b,pp,uvs=[[0,0],[1,0],[1,1]],shade=[1,1,1]){for(let i=0;i<3;i++)b.data.push(...pp[i],...uvs[i],...shade)}
 quad(b,a,c,d,e,shade=[1,1,1],uw=1,vh=1){this.tri(b,[a,c,d],[[0,0],[uw,0],[uw,vh]],shade);this.tri(b,[a,d,e],[[0,0],[uw,vh],[0,vh]],shade)}
 box(b,x1,x2,y1,y2,z1,z2,c=[1,1,1],uw=1,vh=1){
 const q=(a,d,e,f,k)=>this.quad(b,a,d,e,f,c.map(x=>x*k),uw,vh);
 q([x1,y1,z1],[x2,y1,z1],[x2,y2,z1],[x1,y2,z1],.91);
 q([x2,y1,z1],[x2,y1,z2],[x2,y2,z2],[x2,y2,z1],.75);
 q([x1,y1,z2],[x1,y1,z1],[x1,y2,z1],[x1,y2,z2],.80);
 q([x1,y2,z1],[x2,y2,z1],[x2,y2,z2],[x1,y2,z2],1.06);
 q([x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2],.77);
 }
 // The hole is cut into a real mesh at the precise location of the original
 // stone/metal arch, not masked and enlarged with the entire image.
 portal(poly,z,ref,tex,thickness=.32,mat='stone',floorBottom=null){
 const bottom=floorBottom??Math.max(...poly.map(p=>p[1])),cy=poly.reduce((n,p)=>n+p[1],0)/poly.length;
 const maxU=2.2,minU=-1.2,minV=-1.2,maxV=bottom;
 const inner=poly.map(p=>V(...p,z,ref));
 // Build outer ring using ray directions with an elliptical outer margin.
 // Rectangle corners included so the full projected viewport is covered.
 const rays=poly.map(p=>Math.atan2(p[1]-cy,p[0]-.5));
 const hit=ang=>{const x=Math.cos(ang),y=Math.sin(ang);const t=Math.min(x>0?(maxU-.5)/x:x<0?(minU-.5)/x:1e9,y>0?(maxV-cy)/y:y<0?(minV-cy)/y:1e9);return [.5+x*t,cy+y*t]};
 // sort rays plus corner angles, with inner intersection on every segment.
 const events=rays.concat([[minU,minV],[maxU,minV],[maxU,maxV],[minU,maxV]].map(p=>Math.atan2(p[1]-cy,p[0]-.5))).sort((a,b)=>a-b);
 function point(ang){const d=[Math.cos(ang),Math.sin(ang)];let best=1e9;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],e=[b[0]-a[0],b[1]-a[1]],q=[a[0]-.5,a[1]-cy],den=d[0]*e[1]-d[1]*e[0];if(Math.abs(den)<1e-8)continue;const t=(q[0]*e[1]-q[1]*e[0])/den,u=(q[0]*d[1]-q[1]*d[0])/den;if(t>=0&&u>=-1e-5&&u<=1.00001)best=Math.min(best,t)}return [.5+d[0]*best,cy+d[1]*best]}
 const projected=this.batch(tex,1,ref,0),edge=this.batch(mat);
 for(let i=0;i<events.length;i++){
  const a=events[i],b=events[(i+1)%events.length],iv=V(...point(a),z,ref),jv=V(...point(b),z,ref),ov=V(...hit(a),z,ref),pv=V(...hit(b),z,ref);
  this.quad(projected,iv,jv,pv,ov);
 }
 // extruded stone/wood jambs, internal faces visible during the actual crossing
 for(let i=0;i<inner.length;i++){const a=inner[i],b=inner[(i+1)%inner.length];if(Math.abs(a[1]-b[1])<.001&&a[1]<.04)continue;this.quad(edge,a,b,[b[0],b[1],z+thickness],[a[0],a[1],z+thickness],[.66,.57,.45],1,.6)}
 }
 floor(s,e,width,tex='floor',ref=null,brightness=1){
 const b=this.batch(tex,ref===null?0:2,ref??0,ref===null?3:0);
 if(ref!==null){
  // The authored floor only exists where its original camera saw it.
  // Outside that frustum actual stone mesh remains underneath, never a
  // stretched/clamped edge or a triangular projected strip.
  const y=.009;this.quad(b,[-width,y,s],[width,y,s],[width,y,e],[-width,y,e]);return
 }
 const light=[brightness,brightness*.96,brightness*.89],uv=(x,z)=>[x*.57,z*.61];
 // Continuous UV coordinates across tiles, no checkerboard seams.
 for(let z=s;z<e-.00001;z+=2.5){const n=Math.min(e,z+2.5);for(let x=-width;x<width;x+=2.5){const x2=Math.min(width,x+2.5),a=[x,0,z],c=[x2,0,z],d=[x2,0,n],f=[x,0,n];
 this.tri(b,[a,c,d],[uv(x,z),uv(x2,z),uv(x2,n)],light);
 this.tri(b,[a,d,f],[uv(x,z),uv(x2,n),uv(x,n)],light);}}
 }
 rails(start,end,gauge=1.2){const wood=this.batch('wood'),iron=this.batch('rail',0,0,2);
 for(let z=start+.14;z<end;z+=.51)this.box(wood,-gauge*.8,gauge*.8,.012,.075,z,z+.135,[.69,.60,.48],2.7,.45);
 for(const x of [-gauge/2,gauge/2]){this.box(iron,x-.038,x+.038,.074,.135,start,end,[.80,.70,.59],.7,(end-start)*.7);this.box(iron,x-.062,x+.062,.13,.170,start,end,[1.15,1.02,.85],.7,(end-start)*.7)}
 }
 tunnel(s,e,{width=1.95,height=3.65,rail=true,chamber=false}={}){
 this.floor(s,e,width+1,'floor',null,chamber?.88:.94);if(rail)this.rails(s,e);
 const rock=this.batch('rock'),rockB=this.batch('rockB'),wood=this.batch('wood'),stone=this.batch('stone'),iron=this.batch('iron'),lamp=this.batch('lamp');
 const cross=(z)=>{const j=.10*Math.sin(z*1.23),k=.10*Math.cos(z*.91);return [[-width-.15,0,z],[-width+j,height*.52,z],[-width*.57+k,height*.9,z],[j,height+.16*Math.cos(z*1.3),z],[width*.64-k,height*.93,z],[width+j,height*.49,z],[width+.12,0,z]]};
 for(let z=s;z<e-.001;z+=1.35){const next=Math.min(e,z+1.35),a=cross(z),b=cross(next);for(let i=0;i<6;i++){const n=(i+1)%7,brightness=(i===2||i===3?.70:.90)*(1+.12*Math.cos((z-s)*1.6));this.quad((i+Math.round(z))%3===0?rockB:rock,a[i],b[i],b[n],a[n],[brightness,brightness*.91,brightness*.79],1,1)}}
 const beams=(x1,y1,x2,y2,z,t=.18)=>{
 // a rectangular solid oriented along a diagonal in the cross section
 const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),nx=-dy/len*t/2,ny=dx/len*t/2;
 const a=[x1+nx,y1+ny,z-.11],b=[x2+nx,y2+ny,z-.11],c=[x2-nx,y2-ny,z-.11],d=[x1-nx,y1-ny,z-.11],p=[a,b,c,d],q=p.map(v=>[v[0],v[1],z+.11]);
 this.quad(wood,a,b,c,d,[.92,.76,.58],Math.max(1,len),.5);for(let i=0;i<4;i++)this.quad(wood,p[i],q[i],q[(i+1)%4],p[(i+1)%4],[.65,.53,.42],.5,len);
 };
 for(let z=s+.28;z<e-.32;z+=2.55){
 const bw=width*.88,bt=height*.81;
 for(const x of [-bw,bw]){
 this.box(stone,x-.18,x+.18,0,.53,z-.18,z+.18,[.92,.86,.75]);
 this.box(wood,x-.10,x+.10,.49,bt,z-.10,z+.10,[.98,.86,.67],.55,2.4);
 // cage lanterns are fixed metal volume; emissive face is cropped game art
 const lx=x-Math.sign(x)*.20,ly=height*.52;
 this.box(iron,lx-.105,lx+.105,ly-.035,ly+.33,z-.11,z+.11,[.91,.73,.42]);
 this.quad(lamp,[lx-.083,ly+.29,z-.115],[lx+.083,ly+.29,z-.115],[lx+.083,ly,z-.115],[lx-.083,ly,z-.115],[1.33,1.13,.91]);
 }
 this.box(wood,-bw-.14,bw+.14,bt-.07,bt+.13,z-.085,z+.085,[.78,.65,.49],3,.6);
 beams(-bw,bt-.75,-bw+.77,bt,z,.13);beams(bw,bt-.75,bw-.77,bt,z,.13);
 }
 if(chamber){
 // The rear cavern is a physical stone wall with a much larger patch
 // of the game's hand-painted rock recess, not many repeated bands.
 const endRock=this.batch('rearRock');
 this.quad(endRock,[-width,height,e],[width,height,e],[width,0,e],[-width,0,e],[.93,.84,.72],1,1);
 }
 }
 station(idx,ref,pass=true){
 const tex='station'+idx,far=stationDepth[idx],outer=[archOuter1,archOuter2,archOuter3][idx],zNear=ref+threshold(Math.max(...outer.map(p=>p[1])));
 const poly=[arch1,arch2,circle][idx],zFar=ref+far;
 // Two independently positioned portals, plus the continuous physical floor.
 this.floor(ref-.05,zFar+.005,5,'floor',null,.94);this.floor(ref+.08,zFar+.002,5,tex,ref);
 this.portal(outer,zNear,ref,tex,.20,'wood');
 this.portal(poly,zFar,ref,tex,idx===2?.66:.34,idx===2?'stone':'wood');
 // The destination is physically closed until the existing local progression
 // releases it. Its actual gate image is projected onto the closed aperture.
 if(!pass){const skin=this.batch(tex,1,ref,0),pts=poly.map(p=>V(...p,zFar+.01,ref));const center=V(.5,poly.reduce((n,p)=>n+p[1],0)/poly.length,zFar+.01,ref);
  for(let i=0;i<pts.length;i++)this.tri(skin,[center,pts[i],pts[(i+1)%pts.length]]);
 }
 return {far:zFar,near:zNear};
 }
 finalDoor(depth,ref=0){
 const z=depth+.018,center=V(.5,.4886875,z,ref),b=this.batch('station2',0,0,0,true),side=this.batch('iron',0,0,1,true);
 const c=V(.5,.4886875,z,ref),pts=circle.map(p=>V(...p,z,ref));
 for(let i=0;i<pts.length;i++){let j=(i+1)%pts.length;this.tri(b,[c,pts[i],pts[j]],[[.5,.4886875],circle[i],circle[j]]);
 const a=pts[i],d=pts[j];this.quad(side,a,d,[d[0],d[1],z+.14],[a[0],a[1],z+.14],[.75,.57,.38],.7,.5)}
 this.door={center,diameter:Math.abs(pts[0][0]-center[0])*2};
 }
 altar(z){
 const rock=this.batch('stone'),bronze=this.batch('iron'),face=this.batch('plinthFace'),top=this.batch('plinthTop');
 this.box(rock,-1.04,1.04,0,.20,z-.70,z+.56,[1.10,1.02,.92],2.1,.55);
 this.box(rock,-.92,.92,.19,.32,z-.61,z+.49,[.93,.86,.74],1.9,.45);
 this.box(rock,-.78,.78,.32,1.13,z-.47,z+.40,[.89,.78,.65],1.5,1.1);
 // The original plinth's engraved face and bronze cap are texture material on
 // an immovable 3D pedestal, not an object transported through the doorway.
 this.quad(face,[-.78,1.13,z-.476],[.78,1.13,z-.476],[.78,.32,z-.476],[-.78,.32,z-.476],[1,1,1]);
 this.box(bronze,-.84,.84,1.12,1.22,z-.53,z+.45,[.98,.81,.56],2,.65);
 this.quad(top,[-.84,1.225,z-.53],[.84,1.225,z-.53],[.84,1.225,z+.45],[-.84,1.225,z+.45],[1,1,1]);
 const lamp=this.batch('lamp');
 for(const x of [-1.52,1.52]){
  this.box(rock,x-.21,x+.21,0,.24,z-.21,z+.21,[.95,.87,.76]);
  this.box(bronze,x-.037,x+.037,.24,1.6,z-.037,z+.037,[.90,.75,.48]);
  this.box(bronze,x-.15,x+.15,1.57,1.94,z-.15,z+.15,[.78,.57,.34]);
  this.quad(lamp,[x-.115,1.91,z-.153],[x+.115,1.91,z-.153],[x+.115,1.60,z-.153],[x-.115,1.60,z-.153],[1.35,1.15,.88]);
 }
 }
 finish(gl){for(const b of this.batches.values()){b.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.data),gl.STATIC_DRAW);b.count=b.data.length/8;delete b.data;}}
}
export function createGalleryView(canvas,textures,kind){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL non disponibile');
 const vs=compile(gl,gl.VERTEX_SHADER,VERT),fs=compile(gl,gl.FRAGMENT_SHADER,FRAG),prog=gl.createProgram();
 gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(.045,.027,.017,1);
 const tx={};
 const material=(name,img,x,y,w,h,repeat=true)=>tx[name]=makeTexture(gl,crop(img,x,y,w,h,512,repeat),repeat);
 for(let i=0;i<3;i++)tx['station'+i]=makeTexture(gl,textures['station'+i]);
 const corridor=textures.corridor,other=textures.corridor2;
 material('floor',textures.station0,.14,.746,.65,.205);
 material('rock',corridor,.31,.006,.42,.089);
 material('rockB',other,.24,.003,.48,.12);
 material('rearRock',textures.recess,.255,.165,.49,.48,false);
 material('wood',corridor,.05,.106,.23,.035);
 material('stone',textures.station0,.041,.574,.095,.075);
 material('iron',textures.station2,.35,.363,.075,.036);
 // The rail colour is taken from the copper framework of the native room.
 // Smooth longitudinal grain eliminates baked highlights crossing its length.
 const rail=crop(textures.station2,.358,.351,.036,.027,128),rc=rail.getContext('2d'),pixels=rc.getImageData(0,0,128,128).data;
 let rgb=[0,0,0];for(let i=0;i<pixels.length;i+=4){for(let j=0;j<3;j++)rgb[j]+=pixels[i+j]}rgb=rgb.map(x=>x/(pixels.length/4));
 // A subtle darker side and brighter railhead are determined by mesh facets.
 rc.fillStyle=`rgb(${Math.round(rgb[0]*.85+46)},${Math.round(rgb[1]*.84+32)},${Math.round(rgb[2]*.86+22)})`;rc.fillRect(0,0,128,128);rc.globalAlpha=.18;rc.drawImage(textures.station2,textures.station2.naturalWidth*.358,textures.station2.naturalHeight*.351,textures.station2.naturalWidth*.036,textures.station2.naturalHeight*.027,0,0,128,128);rc.globalAlpha=1;
 tx.rail=makeTexture(gl,rail,true);
 material('lamp',corridor,.790,.247,.037,.053,false);
 material('plinthFace',textures.plinth,.24,.30,.52,.52,false);
 material('plinthTop',textures.station2,.33,.79,.13,.048,false);
 const mesh=new Mesh();let end,gate,altarZ;
 if(kind===2||kind==='chamber'){
  gate=stationDepth[2];
  if(kind===2){mesh.station(2,0,true);mesh.finalDoor(gate)}
  // The actual aperture is large enough for a person and stays fixed.
  mesh.tunnel(gate-.015,gate+4.25,{width:2.5,height:4.7,rail:true});
  mesh.tunnel(gate+4.21,gate+15.2,{width:3.15,height:4.55,rail:false,chamber:true});
  altarZ=gate+11.30;mesh.altar(altarZ);end=altarZ-3.40;
 }else{
  gate=mesh.station(kind,0).far;
  // Actual connector continues from the source portal to the destination.
  // Its last beam remains behind the destination camera's fixed lens.
  end=gate+9.3;
  mesh.tunnel(gate-.015,end+.001,{width:1.75,height:3.55,rail:true});
  mesh.station(kind+1,end,false);
  // short join at the exact incoming room threshold, separate from the skin
  // floor starts at the destination viewpoint and is not translated.
  mesh.floor(end-.20,end+.08,4,'floor');mesh.rails(end-.20,end+2.27);
 }
 mesh.finish(gl);
 const u={};for(const k of ['camera','motion','pivot','skin','behindSkin','mode','reference','lighting'])u[k]=gl.getUniformLocation(prog,k);
 const a={};for(const k of ['p','uv','col'])a[k]=gl.getAttribLocation(prog,k);
 for(const k of Object.keys(a))gl.enableVertexAttribArray(a[k]);gl.uniform1i(u.skin,0);gl.uniform1i(u.behindSkin,1);
 let camera={x:0,y:E,z:kind==='chamber'?end:0},lost=false,disposed=false;
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true},{once:true});
 function draw(z=0,door=0,bob=0,quality=1){
  if(lost||disposed)throw Error('Contesto grafico non disponibile');
  const r=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5,900/Math.max(1,r.width),1600/Math.max(1,r.height))*quality;
  const w=Math.max(1,Math.round(r.width*ratio)),h=Math.max(1,Math.round(r.height*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const amplitude=Math.sin(Math.PI*clamp(bob,0,1))*.025;
  camera={x:amplitude*Math.sin(z*Math.PI*1.45),y:E+amplitude*.65*Math.cos(z*Math.PI*2.9),z};
  gl.uniform3f(u.camera,camera.x,camera.y,camera.z);
  for(const b of mesh.batches.values()){
   if(b.door&&door>=1)continue;
   gl.uniform1f(u.mode,b.mode);gl.uniform1f(u.reference,b.ref);gl.uniform1f(u.lighting,b.lit);
   if(b.door){const d=mesh.door;gl.uniform2f(u.pivot,d.center[0],d.center[1]);gl.uniform3f(u.motion,door*d.diameter*1.12,0,-door*1.6);}
   else{gl.uniform2f(u.pivot,0,0);gl.uniform3f(u.motion,0,0,0);}
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx[b.mode===2?'floor':'rock']);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx[b.texture]);gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);
   gl.vertexAttribPointer(a.p,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(a.uv,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(a.col,3,gl.FLOAT,false,32,20);
   gl.drawArrays(gl.TRIANGLES,0,b.count);
  }
  canvas.dataset.cameraZ=z.toFixed(3);canvas.dataset.renderQuality=quality.toFixed(2);canvas.dataset.doorProgress=door.toFixed(3);
  canvas.dataset.cameraFov=(2*Math.atan(T)*180/Math.PI).toFixed(3);canvas.dataset.triangles=String([...mesh.batches.values()].reduce((s,b)=>s+b.count/3,0));
 }
 function rewards(group){
  const controls=[...group.querySelectorAll('.r170-landmark-reward')];if(!altarZ)return;
  for(let i=0;i<controls.length;i++){const [x,y]=project([i===0?-.39:.39,1.227,altarZ-.09],camera);
   const p=project([0,1.227,altarZ-.09],camera),top=project([0,1.57,altarZ-.09],camera);
   const w=Math.max(10,100*.43/(2*T*A*(altarZ-.09-camera.z))),height=Math.max(7,(p[1]-top[1])*100*1.4);
   Object.assign(controls[i].style,{left:x*100+'%',top:y*100+'%',width:w+'%',height:height+'%'});}
 }
 function dispose(){if(disposed)return;disposed=true;for(const b of mesh.batches.values())gl.deleteBuffer(b.buffer);for(const t of Object.values(tx))gl.deleteTexture(t);gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs)}
 return {draw,dispose,rewards,end,gate,altarZ};
}
