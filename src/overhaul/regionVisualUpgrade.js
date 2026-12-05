// Original procedural PBR terrain supplements. Optional, purely visual layer.
// No campaign, combat, collision, avatar, destination or reward dependencies.
import {worldRegion,worldWaypoints} from './worldCatalog.js';

const TAU=Math.PI*2,clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),lerp=(a,b,t)=>a+(b-a)*t;
function rngFactory(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const identities={
 forest:{ground:'loam',tint:'#b3c09c',dark:'#273e2c',stone:'#697a5c',plant:'#53864c',accent:'#c1e38a',mood:'pollen'},
 canyon:{ground:'sandstone',tint:'#efbd9d',dark:'#663329',stone:'#ce8d62',plant:'#a49b69',accent:'#f9ce84',mood:'dust'},
 toxic:{ground:'sludge',tint:'#c4ce87',dark:'#414821',stone:'#77894c',plant:'#789b3f',accent:'#d6ff63',mood:'vapor'},
 clock:{ground:'slate',tint:'#d0b3b4',dark:'#463745',stone:'#9b827a',plant:'#9d826c',accent:'#ffe2a3',mood:'motes'},
 ionic:{ground:'mineral',tint:'#a6d0d0',dark:'#274251',stone:'#6b8f97',plant:'#397c7d',accent:'#83fff2',mood:'ions'},
 ocean:{ground:'ocean',tint:'#8db9c8',dark:'#244964',stone:'#5c8fa2',plant:'#4fbb9d',accent:'#8ce9fc',mood:'bubbles'},
 shadow:{ground:'obsidian',tint:'#b3a0cc',dark:'#292534',stone:'#585066',plant:'#544a66',accent:'#c893ef',mood:'ash'},
 glacier:{ground:'ice',tint:'#ccf0fc',dark:'#46697b',stone:'#b1d9eb',plant:'#bbecf4',accent:'#defaff',mood:'snow'},
 solar:{ground:'sandstone',tint:'#e6b6b9',dark:'#64414e',stone:'#a37980',plant:'#af865f',accent:'#ffe0a9',mood:'dust'},
 salvage:{ground:'scrap',tint:'#c2b49d',dark:'#413f41',stone:'#80796b',plant:'#978a69',accent:'#ffd994',mood:'sparks'},
 lava:{ground:'basalt',tint:'#d3aba1',dark:'#312725',stone:'#6e4941',plant:'#75544b',accent:'#ff803a',mood:'embers'},
 prismatic:{ground:'slate',tint:'#c7d1e7',dark:'#34344d',stone:'#8589ab',plant:'#6ea6c1',accent:'#d6e5ff',mood:'motes'}
};
const terrainColors={
 forest:['#596946','#79654b'],canyon:['#b17552','#745142'],toxic:['#788b47','#3d492b'],
 clock:['#71636e','#544a57'],ionic:['#60858d','#415867'],ocean:['#567f8d','#365b70'],
 shadow:['#514663','#2f263e'],glacier:['#c0e9f4','#83b3ca'],solar:['#a86d77','#6a5268'],
 salvage:['#8b7b68','#4e5659'],lava:['#69504a','#2e2d31'],prismatic:['#8b92b4','#575f7c']
};
export const REGION_VISUAL_IDENTITIES=Object.freeze(Object.fromEntries(Object.entries(identities).map(([k,v])=>[k,Object.freeze({...v})])));
function noiseHash(x,y,seed){let n=Math.imul(x+311,374761393)^Math.imul(y+137,668265263)^Math.imul(seed,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(u,v,n,seed){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b),wrap=x=>((x%n)+n)%n;
 return lerp(lerp(noiseHash(wrap(i),wrap(j),seed),noiseHash(wrap(i+1),wrap(j),seed),f),lerp(noiseHash(wrap(i),wrap(j+1),seed),noiseHash(wrap(i+1),wrap(j+1),seed),f),g);
}
function fbm(u,v,seed){return .51*noise(u,v,4,seed)+.27*noise(u,v,13,seed+13)+.14*noise(u,v,37,seed+31)+.08*noise(u,v,101,seed+67);}
function cells(u,v,n,seed){
 const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y);let d=100,e=100;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const k=ix+a,l=iy+b,c=((k%n)+n)%n,j=((l%n)+n)%n;
  const dx=k+.15+.7*noiseHash(c,j,seed)-x,dy=l+.15+.7*noiseHash(c,j,seed+7)-y,r=dx*dx+dy*dy;
  if(r<d){e=d;d=r;}else if(r<e)e=r;
 }return Math.sqrt(e)-Math.sqrt(d);
}
function dataTexture(T,bytes,n,{color=false,repeat=1}={}){
 const t=new T.DataTexture(bytes,n,n,T.RGBAFormat,T.UnsignedByteType);t.needsUpdate=true;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
 if(color)t.colorSpace=T.SRGBColorSpace;return t;
}
function pbr(T,kind,seed,tint,repeat=1,n=256,palette=null){
 const h=new Float32Array(n*n),albedo=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),emission=new Uint8Array(n*n*4);
 const color=new T.Color(tint),tinted=[Math.pow(color.r,1/2.2),Math.pow(color.g,1/2.2),Math.pow(color.b,1/2.2)];
 const pal=palette?.map(v=>[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)]);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=i/n,v=j/n,k=j*n+i,idx=k*4;
  const f=fbm(u,v,seed),grain=noiseHash(i,j,seed+3)-.5,fine=noise(u,v,64,seed+19),worm=noise(u,v,9,seed+17);
  let crust=.70+.28*f+.09*grain,height=f*.60+grain*.06,roughness=.82,glow=0;
  const crack=kind==='ice'||kind==='basalt'||kind==='obsidian'||kind==='slate'||kind==='mineral'?clamp((.09-cells(u+worm*.025,v+f*.025,kind==='slate'?7:9,seed))*12,0,1):0;
  switch(kind){
   case 'loam':{const moss=clamp((worm-.41)*2.8,0,1);crust=.80+.19*f+.12*grain+.12*moss; height+=moss*.12+fine*.08;roughness=.96;break;}
   case 'sandstone': {const ripple=Math.sin(TAU*(v*17+noise(u,v,5,seed)*1.6));height+=ripple*.034;crust=.82+.16*f+.032*ripple+grain*.12;roughness=.89;break;}
   case 'sludge': {const wet=clamp((f-.54)*5,0,1);crust=.64+.48*f+wet*.15;height+=wet*.1;roughness=.89-wet*.52;glow=wet*.13;break;}
   case 'slate': {crust=.76+.23*f-.34*crack;height-=.25*crack;roughness=.73+f*.2;break;}
   case 'mineral': {crust=.71+.30*f-.12*crack+fine*.13;height-=.18*crack;roughness=.63+f*.2;glow=crack*.28;break;}
   case 'ocean': {const sand=Math.sin(TAU*(u*15+v*4+worm*.8));height+=sand*.07;crust=.75+.22*f+.08*sand;roughness=.7;break;}
   case 'obsidian': {crust=.55+.40*f+.13*fine-.35*crack;height-=crack*.38;roughness=.36+.45*f;glow=crack*.11;break;}
   case 'ice': {crust=.90+.08*f-.2*crack;height-=.18*crack;roughness=.24+.37*f;break;}
   case 'scrap': {const speck=grain>.31?.15:0;crust=.76+.27*f+speck-.13*worm;height+=speck*.20;roughness=.86;break;}
   case 'basalt': {crust=.66+.22*f-.29*crack;height-=.49*crack;glow=crack*.57*clamp((worm-.30)*3,0,1);roughness=.82;break;}
   case 'metal':{
    const brushed=noise(u,v,93,seed+30),scratch=Math.abs(Math.sin(v*870+noise(u,v,8,seed)*.5))>.985?.055:0;
    const seam=Math.min((u*2)%1,(v*2)%1)<.021;
    const bolts=Math.hypot((u*2)%1-.05,(v*2)%1-.05)<.029;
    crust=.83+.13*f+brushed*.09+scratch-(seam?.22:0)+(bolts?.13:0);height=.54+brushed*.045-(seam?.16:0)+(bolts?.10:0);roughness=.45+f*.25;break;}
   case 'stone': crust=.79+.18*f+.12*grain;roughness=.91;break;
  }
  h[k]=height;
  const mix=kind==='loam'?clamp((worm-.34)*3.3,0,1):clamp((f-.31)*2.6,0,1);
  for(let c=0;c<3;c++){const base=pal?lerp(pal[1][c],pal[0][c],mix)*crust:255*crust*lerp(.94,tinted[c],.22);
   albedo[idx+c]=clamp(Math.round(base),0,255);rough[idx+c]=clamp(Math.round(roughness*255),0,255);emission[idx+c]=Math.round(glow*255);}
  albedo[idx+3]=rough[idx+3]=emission[idx+3]=255;
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*n+i,o=k*4,ax=(h[j*n+(i+n-1)%n]-h[j*n+(i+1)%n])*4.2,ay=(h[((j+n-1)%n)*n+i]-h[((j+1)%n)*n+i])*4.2,l=Math.hypot(ax,ay,1);
  normal[o]=Math.round((ax/l*.5+.5)*255);normal[o+1]=Math.round((ay/l*.5+.5)*255);normal[o+2]=Math.round((1/l*.5+.5)*255);normal[o+3]=255;
 }
 return {map:dataTexture(T,albedo,n,{color:true,repeat}),normalMap:dataTexture(T,normal,n,{repeat}),roughnessMap:dataTexture(T,rough,n,{repeat}),emissiveMap:dataTexture(T,emission,n,{repeat})};
}
function softAlpha(T,n=64){const b=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const d=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1),i=(y*n+x)*4;b[i]=b[i+1]=b[i+2]=255;b[i+3]=Math.round(255*Math.pow(clamp(1-d,0,1),2.1));
 }return dataTexture(T,b,n);}
function roughRock(T,seed,flat=false){
 const g=new T.IcosahedronGeometry(1,2),a=g.attributes.position,colors=[];
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.92+.10*Math.sin(x*13+z*9+seed)+.08*Math.cos(y*19-z*6);
  a.setXYZ(i,x*f,y*f,z*f);
  const strata=flat?.78+.21*Math.sin(y*21+.8*Math.sin(x*4+z*3)): .8+.19*Math.sin(x*15+y*17+z*13+seed);
  const c=clamp(strata,.62,1);colors.push(c,c,c);
 }g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const norms=g.attributes.normal,vec=new T.Vector3(),radial=new T.Vector3();
 for(let i=0;i<a.count;i++){
  vec.fromBufferAttribute(norms,i);radial.fromBufferAttribute(a,i).normalize();vec.lerp(radial,flat?.26:.67).normalize();norms.setXYZ(i,vec.x,vec.y,vec.z);
 }return g;
}
function erosionColumn(T,seed){
 const rng=rngFactory(seed),n=19,rows=8,verts=[],cols=[],uv=[],idx=[],radial=Array.from({length:n},()=>.84+rng()*.22);
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const a=i*TAU/n,r=radial[i]*(.94+.07*Math.sin(j*2.6+i*.6)+(j===0||j===rows-1?-.06:0)),y=-.50+j/(rows-1)+.025*Math.sin(i*3.1+j*1.3);
  verts.push(Math.cos(a)*r,y,Math.sin(a)*r);const c=.72+.14*Math.sin(j*2.1+.3*Math.cos(a*5))+.12*rng();cols.push(c,c,c);uv.push(i/n,j/(rows-1));
 }
 for(let j=0;j<rows-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;idx.push(a,c,b,b,c,d);}
 const top=verts.length/3;verts.push(0,.50,0);cols.push(.91,.91,.91);uv.push(.5,.5);
 for(let i=0;i<n;i++)idx.push(top,(rows-1)*n+(i+1)%n,(rows-1)*n+i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function evergreenBough(T,seed,compact=false){
 const rng=rngFactory(seed),rings=compact?[[.48,.01],[.20,.52],[-.10,1],[-.38,.84],[-.48,.21]]:[[.5,.015],[.28,.30],[.04,.65],[-.23,.89],[-.40,1],[-.50,.65]];
 const n=compact?11:16,vertices=[],colors=[],uv=[],idx=[];
 for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){
  const a=i*TAU/n+.16*j, [y,r]=rings[j],rr=r*(.82+rng()*.28)*(i%2?1.06:.84),yy=y+(j===0?0:(i%2?.07:-.05)*r);
  vertices.push(Math.cos(a)*rr,yy,Math.sin(a)*rr);
  const c=.68+.27*rng()+.045*j;colors.push(c,c,c);uv.push(i/n,(y+.5));
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;idx.push(a,b,c,b,d,c);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function sharpSpire(T,seed,facets=7,twist=.12){
 const r=rngFactory(seed),vertices=[],indices=[],colors=[],uvs=[],levels=[0,.14,.65,.90,1];
 for(let j=0;j<levels.length;j++)for(let i=0;i<facets;i++){
  const a=i*TAU/facets+j*twist,rad=[.85,1,.70,.43,.005][j]*(.85+.16*Math.sin(i*6.4+seed)),y=levels[j]+(j===0?0:j===4?0:.035*Math.sin(i*4+seed));
  vertices.push(Math.cos(a)*rad,y,Math.sin(a)*rad);uvs.push(i/facets,y);
  const shade=.69+.28*r();colors.push(shade,shade,shade);
 }
 for(let j=0;j<levels.length-1;j++)for(let i=0;i<facets;i++){
  const a=j*facets+i,b=j*facets+(i+1)%facets,c=(j+1)*facets+i,d=(j+1)*facets+(i+1)%facets;
  indices.push(a,c,b,b,c,d);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function bladeMesh(T){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.035,0,0,.035,0,0,-.025,.50,.035,.028,.46,.045,0,1,.22],3));g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();return g;}
function fernMesh(T){
 const pos=[],idx=[];const stem=(ax,ay,az,bx,by,bz,w)=>{const i=pos.length/3;pos.push(ax-w,ay,az,ax+w,ay,az,bx,by,bz);idx.push(i,i+1,i+2);};
 for(let s=0;s<7;s++){const a=s*TAU/7;for(let j=0;j<6;j++){
  const t=(j+1)/7,x=Math.cos(a)*t*.62,z=Math.sin(a)*t*.62,y=.12+Math.sin(t*Math.PI*.82)*.35,span=(1-t)*.20+.045;
  for(const side of [-1,1])stem(x,y,z,x+Math.cos(a+side*1.01)*span,y+.04,z+Math.sin(a+side*1.01)*span,.04*(1-t)+.02);
 }}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function batchBuilder(T,group,ownedG,ownedM){
 const batches=new Map(),dummy=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0);
 function add(g,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,tint=null){
  const key=g.uuid+'/'+m.uuid;let b=batches.get(key);if(!b){b={g,m,items:[]};batches.set(key,b);}
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();b.items.push([dummy.matrix.clone(),tint]);return b;
 }
 function line(g,m,a,b,r,tint=null){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length();if(len<.001)return;
  dummy.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);dummy.quaternion.setFromUnitVectors(up,v.normalize());dummy.scale.set(r,len,r);dummy.updateMatrix();
  const key=g.uuid+'/'+m.uuid;let o=batches.get(key);if(!o){o={g,m,items:[]};batches.set(key,o);}o.items.push([dummy.matrix.clone(),tint]);
 }
 function finish(){for(const {g,m,items} of batches.values()){const mesh=new T.InstancedMesh(g,m,items.length);mesh.name='Environmental detail batch';for(let i=0;i<items.length;i++){mesh.setMatrixAt(i,items[i][0]);if(items[i][1])mesh.setColorAt(i,items[i][1]);}
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.castShadow=!m.transparent;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 }batches.clear();}
 return {add,line,finish};
}
function routeDistance(x,z,points){let distance=Infinity;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);distance=Math.min(distance,Math.hypot(x-a.x-dx*t,z-a.z-dz*t));}return distance;}
function surfaceHeight(x,z,arena){const center=arena?0:-4,edge=Math.max(0,Math.abs(x)-(arena?13:18),Math.abs(z-center)-(arena?13:18));return -.14+clamp(edge/7,0,1)*(Math.sin(x*.65+z*.27)*1.35+Math.cos(z*.45)*.8-1.1);}
const skies={
 forest:['#a1b8a0','#284c45','#ffe3ae',0,.32,.35],canyon:['#da936f','#573436','#ffe0aa',0,.56,.38],
 toxic:['#b1be7c','#3d4a28','#f1ffc0',0,.64,.35],clock:['#a48d9f','#403247','#f9d6b0',.25,.43,.38],
 ionic:['#79aeb4','#153744','#a5f7ff',.25,.64,.38],ocean:['#5886a6','#153d65','#a7e6fd',0,.30,.55],
 shadow:['#674c83','#18172c','#cd9eff',.60,.23,.64],glacier:['#b2d2df','#426a89','#dbf9ff',.17,.20,.57],
 solar:['#e5a1a1','#703a54','#ffdc9c',.10,.35,.49],salvage:['#8a8890','#18232f','#e8cfa9',.85,.34,.47],
 lava:['#bd6555','#3c1f27','#ffb46c',0,.70,.37],prismatic:['#9ea6dd','#30355b','#dfdeff',.35,.39,.58]
};
function skyDome(T,p,group){
 const [horizon,zenith,sunHue,stars,clouds,aurora]=skies[p.biome],sphere=new T.SphereGeometry(90,32,18);
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,transparent:false,uniforms:{
  horizon:{value:new T.Color(horizon)},zenith:{value:new T.Color(zenith)},sunHue:{value:new T.Color(sunHue)},
  stars:{value:stars},cloudStrength:{value:clouds},aurora:{value:aurora},seed:{value:p.id*3.217},time:{value:0},
  sunDirection:{value:new T.Vector3(-.46,.22,-.86).normalize()}
 },vertexShader:`
 varying vec3 worldDir;
 void main(){vec4 w=modelMatrix*vec4(position,1.);worldDir=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
 `,fragmentShader:`
 varying vec3 worldDir;uniform vec3 horizon,zenith,sunHue,sunDirection;uniform float stars,cloudStrength,aurora,seed,time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed)*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
 float fbm(vec2 p){float f=0.;float a=.5;for(int i=0;i<5;i++){f+=a*noise(p);p=p*2.03+vec2(13.3,7.4);a*=.52;}return f;}
 void main(){vec3 d=normalize(worldDir);float y=clamp(d.y,0.,1.);vec3 col=mix(horizon,zenith,pow(y,.68));
 float halo=pow(max(0.,dot(d,sunDirection)),18.);col=mix(col,sunHue,halo*.46);
 vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,y);float n=fbm(vec2(uv.x*12.+time*.016,uv.y*6.));
 float cloud=smoothstep(.43,.76,n)*pow(1.-y,.4)*cloudStrength;
 col=mix(col,mix(horizon,sunHue,.30+halo*.35),cloud*.74);float shade=smoothstep(.60,.90,fbm(uv*vec2(21.,8.)+13.1))*cloudStrength;col*=1.-shade*.24;
 float stream=exp(-abs(y-(.39+.13*sin(uv.x*12.+noise(vec2(uv.x*8.,seed))*2.7)))*13.);
 float streaks=fbm(vec2(uv.x*35.,uv.y*2.5+time*.009));col+=sunHue*aurora*stream*streaks*.085;
 vec2 cell=floor(uv*vec2(520.,230.));vec2 fr=fract(uv*vec2(520.,230.))-.5;
 float star=step(.998,hash(cell))*exp(-dot(fr,fr)*38.)*smoothstep(.14,.45,y)*stars;
 col+=vec3(star)*.75;gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(sphere,material);mesh.name='Original atmospheric sky';mesh.renderOrder=-99;mesh.frustumCulled=false;group.add(mesh);
 return {g:sphere,m:material,update(t){material.uniforms.time.value=t;}};
}
function atmosphere(T,p,config,group,texture,seed,arena){
 const r=rngFactory(seed),count=arena?160:210,positions=new Float32Array(count*3),base=[];
 const color=new T.Color(config.accent),alpha=config.mood==='snow'?.62:config.mood==='bubbles'?.32:.36,m=new T.PointsMaterial({size:config.mood==='bubbles'?.19:config.mood==='snow'?.14:.105,color,transparent:true,opacity:alpha,depthWrite:false,map:texture,sizeAttenuation:true,blending:config.mood==='embers'||config.mood==='sparks'||config.mood==='ions'?T.AdditiveBlending:T.NormalBlending});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));const points=new T.Points(g,m);points.name='Volumetric '+config.mood;points.frustumCulled=false;group.add(points);
 for(let i=0;i<count;i++)base.push([(r()-.5)*48,r()*7,(r()-.5)*47-5,.15+r()*.45,r()*TAU]);
 return {g,m,update(time){for(let i=0;i<count;i++){const [x,y,z,s,a]=base[i],k=i*3,t=time*.66;
  positions[k]=x+Math.sin(t*s+a)*1.0+(config.mood==='dust'?Math.sin(t*.11+a)*2.0:0);
  positions[k+1]=config.mood==='snow'?7-((y+t*s)%7):config.mood==='bubbles'||config.mood==='embers'||config.mood==='vapor'?((y+t*s)%7):y+Math.sin(t*s+a)*.45;
  positions[k+2]=z+Math.cos(t*s+a)*.8;
 }g.attributes.position.needsUpdate=true;}};
}
function makeArenaPanels(T,batch,materials,owned,config,biome){
 const sides=['shadow','glacier','canyon'].includes(biome)?12:16;
 for(let i=0;i<sides;i++){
  const a=(i+.04)*TAU/sides,b=(i+.96)*TAU/sides,pts=[];
  for(const [r,t] of [[5.45,a],[8.8,a],[8.8,b],[5.45,b]])pts.push(Math.cos(t)*r,.365,Math.sin(t)*r);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();owned.add(g);
  batch.add(g,i%3===0?materials.panel:materials.deck,0,0,0);
  const t=(a+b)/2;
  for(let k=0;k<4;k++){const theta=a+(b-a)*(.12+k*.25);batch.add(materials.boltGeo,materials.metal,Math.cos(theta)*8.52,.391,Math.sin(theta)*8.52,.075,.037,.075,0,theta,0);}
  if(i%2===0)for(let k=0;k<5;k++)batch.add(materials.boxGeo,materials.dark,Math.cos(t)*(7.4-k*.18),.38,Math.sin(t)*(7.4-k*.18),.06,.023,.42,0,-t+Math.PI/2,0);
 }
}

function landscape(T,p,config,group,batch,geo,mats,seed,arena){
 const r=rngFactory(seed),random=(lo,hi)=>lerp(lo,hi,r()),angle=()=>r()*TAU;
 const points=[{x:0,z:13},...worldWaypoints(p.id)];
 const eligible=(x,z,margin=0)=>arena?Math.hypot(x,z)>11.7+margin:routeDistance(x,z,points)>3.2+margin&&!(Math.abs(x)<3+margin&&z>9)&&!(Math.abs(x)<3.6+margin&&z<-14);
 const color=(hex,f=.85)=>new T.Color(hex).multiplyScalar(random(f,1.12));
 const pos=(x,z)=>surfaceHeight(x,z,arena)+.04;
 const {add,line}=batch,rock=(x,z,s,y=pos(x,z),kind=geo.rock)=>add(kind,mats.stone,x,y+s*.27,z,s,s*.53,s*random(.7,1.2),random(-.22,.22),angle(),random(-.2,.22),color(config.stone,.66));
 const shadow=(x,z,s)=>{if(Math.abs(x)<17&&Math.abs(z+(arena?0:4))<17)add(geo.shadow,mats.contact,x,pos(x,z)-.002,z,s,1,s,0,angle(),0);};
 const fern=(x,z,s)=>add(geo.fern,mats.fern,x,pos(x,z)+.03,z,s,s,s,0,angle(),0,color(config.plant,.72));
 const grass=(x,z,s)=>{for(let j=0;j<5;j++)add(geo.blade,mats.grass,x+random(-.22,.22)*s,pos(x,z)+.02,z+random(-.22,.22)*s,s*random(.7,1.0),s*random(.35,.65),s,0,angle(),0,color(config.plant,.60));};
 const shrub=(x,z,s)=>{for(let j=0;j<4;j++)add(geo.leaf,mats.leaf,x+random(-.28,.28)*s,pos(x,z)+.21*s,z+random(-.28,.28)*s,.33*s,.24*s,.37*s,random(-.30,.3),angle(),0,color(config.plant,.7));};
 function pathScatter(){
  let n=0;for(let i=0;i<(arena?350:430)&&n<(arena?130:190);i++){
   let x=random(-23,23),z=random(-30,18);
   if(!eligible(x,z,-.6))continue;n++;const s=random(.36,1.15);
   if(p.biome==='forest'||p.biome==='toxic'){if(i%4===0)fern(x,z,s);else if(i%3===0)shrub(x,z,s);else grass(x,z,s);}
   else if(p.biome==='ocean'){if(i%3===0)fern(x,z,s);else if(i%2===0)grass(x,z,s*1.4);else rock(x,z,s*.40);}
   else if(p.biome==='glacier'){if(i%4===0)add(geo.spire,mats.crystal,x,pos(x,z),z,s*.20,s*.45,s*.19,random(-.18,.18),angle(),random(-.12,.12),color(config.tint,.7));else rock(x,z,s*.35,pos(x,z),geo.smoothRock);}
   else if(p.biome==='lava'||p.biome==='shadow'){rock(x,z,s*.41);if(i%6===0)add(geo.spire,mats.crystal,x,pos(x,z),z,s*.15,s*.52,s*.19,random(-.2,.2),angle(),0,color(config.accent,.55));}
   else if(p.biome==='prismatic'||p.biome==='ionic'){rock(x,z,s*.28);if(i%4===0)add(geo.spire,mats.crystal,x,pos(x,z),z,s*.18,s*.58,s*.18,0,angle(),random(-.2,.2),color(config.accent,.65));}
   else if(p.biome==='salvage'){if(i%3===0){const a=angle();add(geo.box,mats.metal,x,pos(x,z)+.09,z,.46*s,.09*s,.22*s,random(-.3,.3),a,random(-.2,.2));add(geo.bolt,mats.dark,x+.1,pos(x,z)+.15,z,.08*s,.06*s,.08*s);}else rock(x,z,s*.32);}
   else {if(i%6===0)grass(x,z,s*.65);else rock(x,z,s*.46);}
  }
 }
 pathScatter();
 // Give the player a near-field layer of natural detail around the actual
 // walking corridor, not just scattered silhouettes beyond the camera.
 if(!arena){
  const scatter=(x,z,s,i)=>{
   if(routeDistance(x,z,points)<2.15)return;
   if(p.biome==='forest'||p.biome==='toxic'){if(i%3)grass(x,z,s);else fern(x,z,s);}
   else if(p.biome==='ocean'){fern(x,z,s*1.2);if(i%3===0)grass(x+.2,z-.13,s*1.6);}
   else if(p.biome==='glacier'){rock(x,z,s*.4,pos(x,z),geo.smoothRock);if(i%4===0)add(geo.spire,mats.ice,x,pos(x,z),z,s*.16,s*.7,s*.17,0,angle(),-.1);}
   else if(p.biome==='lava'||p.biome==='shadow'||p.biome==='ionic'||p.biome==='prismatic'){rock(x,z,s*.36);if(i%6===0)add(geo.spire,mats.crystal,x,pos(x,z),z,s*.17,s*.6,s*.17,.10,angle(),.12,color(config.accent,.7));}
   else if(p.biome==='salvage'){add(geo.box,mats.dark,x,pos(x,z)+.03,z,s*.4,s*.06,s*.21,0,angle(),.1);if(i%2)rock(x,z,s*.25);}
   else if(i%2)rock(x,z,s*.30);else grass(x,z,s*.55);
  };
  let i=0;for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
   for(let tr=.30;tr<len;tr+=.70){for(const sign of [-1,1]){const offset=random(2.30,3.25)*sign,x=a.x+dx*tr/len-dz*offset/len,z=a.z+dz*tr/len+dx*offset/len;scatter(x,z,random(.40,.94),i++);}}
  }
  for(let t=0;t<65;t++){const x=random(-8,8),z=random(13.5,20);scatter(x,z,random(.45,.9),i++);}
 }
 const placed=[];
 function outskirts(count,range=24){const out=[];for(let t=0;t<500&&out.length<count;t++){
   const x=random(-range,range),z=random(-28,13);if(!eligible(x,z,2.5)||placed.some(([a,b])=>Math.hypot(a-x,b-z)<4.2))continue;
   if(!arena&&Math.abs(x)<10&&z>-8&&!(z>10&&Math.abs(x)>4.7))continue;placed.push([x,z]);out.push([x,z]);}return out;}
 function pine(x,z,s){
  const y=pos(x,z),h=s*random(3.6,5.4),tw=angle();shadow(x,z,s*2.7);
  line(geo.trunk,mats.bark,[x,y,z],[x+.07*s,y+h,z-.13*s],.24*s);
  // Radial branches have actual tapered stems and variegated foliage, not flat cones.
  for(let tier=0;tier<5;tier++){
   const height=h*(.24+tier*.155),radius=s*(1.29-tier*.19);
   for(let j=0;j<4;j++){
    const a=tw+j*TAU/4+tier*.72,ex=x+Math.cos(a)*radius,ez=z+Math.sin(a)*radius,ey=y+height+.14*s;
    line(geo.trunk,mats.bark,[x,y+height,z],[ex,ey,ez],.058*s*(1-tier*.10));
    add(geo.bough,mats.pineLeaf,lerp(x,ex,.73),ey+.10*s,lerp(z,ez,.73),radius*.65,.72*s,radius*.60,.2,a,.05,color(config.plant,.56));
   }
  }add(geo.bough,mats.pineLeaf,x,y+h-.18*s,z,.36*s,.70*s,.36*s,0,tw,0,color(config.plant,.8));
  fern(x+s*.55,z-s*.5,s);shrub(x-s*.65,z+s*.2,s*.8);
 }
 switch(p.biome){
  case 'forest':for(const [x,z] of outskirts(arena?14:18)){pine(x,z,random(.72,1.16));if(r()>.55)pine(x+random(-.7,.7),z+1.25,.58);}
   break;
  case 'canyon':for(const [x,z] of outskirts(18,25)){
    const s=random(1.3,2.8),y=pos(x,z);shadow(x,z,s*2.1);
    for(let j=0;j<4;j++)add(geo.strata,mats.strata,x+.25*j,y+s*(.32+j*.72),z-.1*j,s*(1-.13*j),s*.53,s*(.75-.11*j),random(-.15,.15),angle(),random(-.12,.12),color(config.stone,.64));
    for(let j=0;j<3;j++)rock(x+random(-s,s),z+random(-s,s),s*.29,y);
   }break;
  case 'toxic':for(const [x,z] of outskirts(18)){
    const s=random(.9,1.6),y=pos(x,z);shadow(x,z,s*2);
    add(geo.rock,mats.rockDark,x,y+.04,z,1.9*s,.24*s,1.3*s,0,angle(),0,color(config.dark,.6));
    add(geo.smoothRock,mats.sludge,x,y+.21,z,1.6*s,.11*s,1.02*s,0,angle(),0,color(config.plant,.8));
    for(let j=0;j<8;j++){const a=angle(),aX=x+Math.cos(a)*1.45*s,aZ=z+Math.sin(a)*s*.9,h=random(.45,1.0)*s;line(geo.trunk,mats.fern,[aX,y,aZ],[aX+.1*s,y+h,aZ+.1*s],.075*s);add(geo.leaf,mats.sludge,aX+.1*s,y+h,aZ+.1*s,.23*s,.15*s,.29*s,0,a,0);}
   }break;
  case 'clock':for(const [x,z] of outskirts(13)){
    const y=pos(x,z),s=random(.8,1.5),a=angle();shadow(x,z,s*2.4);
    add(geo.cylinder,mats.metal,x,y+.37*s,z,.78*s,.74*s,.78*s);
    add(geo.cylinder,mats.dark,x,y+1.6*s,z,.27*s,2.5*s,.27*s);
    add(geo.torus,mats.copper,x,y+2.8*s,z,1.14*s,1.14*s,.58*s,0,a,0);
    for(let k=0;k<18;k++){const t=k*TAU/18,aX=Math.cos(t)*1.10*s,ay=Math.sin(t)*1.10*s;add(geo.box,mats.metal,x+aX*Math.cos(a),y+2.8*s+ay,z-aX*Math.sin(a),.19*s,.22*s,.26*s,0,a,t-Math.PI/2);}
    for(let k=0;k<6;k++){const t=k*TAU/6;line(geo.trunk,mats.copper,[x,y+2.8*s,z],[x+Math.cos(t)*.97*s*Math.cos(a),y+2.8*s+Math.sin(t)*.97*s,z-Math.cos(t)*.97*s*Math.sin(a)],.09*s);}
    add(geo.sphere,mats.emissive,x,y+2.8*s,z,.25*s,.25*s,.25*s);
   }break;
  case 'ionic':for(const [x,z] of outskirts(17)){
    const s=random(.65,1.1),h=s*random(3.0,5.2),y=pos(x,z);shadow(x,z,1.75*s);add(geo.cylinder,mats.dark,x,y+.17,z,.74*s,.31,.74*s);
    for(let a=0;a<3;a++){const t=TAU*a/3;line(geo.trunk,mats.metal,[x+Math.cos(t)*.55*s,y+.2,z+Math.sin(t)*.55*s],[x+Math.cos(t)*.15*s,y+h,z+Math.sin(t)*.15*s],.085*s);}
    add(geo.cylinder,mats.metal,x,y+h*.56,z,.22*s,h*.72,.22*s);
    for(let k=0;k<6;k++)add(geo.torus,k%2?mats.copper:mats.glow,x,y+h*.45+k*.23*s,z,.53*s,.53*s,.33*s,Math.PI/2,0,0);
    add(geo.sphere,mats.emissive,x,y+h+.12*s,z,.30*s,.30*s,.30*s);
   }break;
  case 'ocean':for(const [x,z] of outskirts(22)){
    const y=pos(x,z),s=random(.75,1.6),a=angle();shadow(x,z,1.7*s);
    rock(x,z,s*.95,y);
    // Branching coral and long kelp stems. Varied warm/cool color populations.
    for(let i=0;i<5;i++){const t=a+i*TAU/5,h=random(.5,1.52)*s,x1=x+Math.cos(t)*.18*s,z1=z+Math.sin(t)*.18*s,ex=x+Math.cos(t)*.67*s,ez=z+Math.sin(t)*.67*s;
     line(geo.trunk,mats.coral,[x1,y+.18*s,z1],[ex,y+h,ez],.095*s,color(i%2?'#d18fa8':'#67c6ad',.75));
     for(let k=0;k<3;k++)add(geo.spire,mats.coral,lerp(x1,ex,.4+k*.22),y+h*(.48+k*.15),lerp(z1,ez,.4+k*.22),.05*s,.32*s,.07*s,.15,t,.22*Math.sin(t),color(i%2?'#e3ae91':'#89ceb3',.7));
    }fern(x+.5*s,z-.5*s,s*1.2);grass(x-s,z+s,s*2);
   }break;
  case 'shadow':for(const [x,z] of outskirts(18)){
    const y=pos(x,z),s=random(.8,1.6),a=angle();shadow(x,z,2.3*s);rock(x,z,s*.9,y);
    add(geo.spire,mats.obsidian,x,y,z,1.05*s,3.4*s,.95*s,.03,a,.13,color(config.dark,.7));
    add(geo.spire,mats.crystal,x+.46*s,y+.38*s,z+.45*s,.13*s,2.25*s,.17*s,.02,a,.14,color(config.accent,.8));
    for(let j=0;j<3;j++)add(geo.spire,mats.obsidian,x+Math.cos(a+j*2)*s,y+.15,z+Math.sin(a+j*2)*s,.36*s,random(.8,1.7)*s,.41*s,.24,a+j,.21,color(config.stone,.65));
   }break;
  case 'glacier':for(const [x,z] of outskirts(22,26)){
    const y=pos(x,z),s=random(.9,2.0),a=angle();shadow(x,z,s*2.1);
    add(geo.smoothRock,mats.ice,x,y+.15*s,z,2.0*s,.55*s,1.7*s,0,a,.1,color('#d7f4ff'));
    for(let j=0;j<4;j++){const t=a+j*TAU/4;add(geo.spire,j%3?mats.ice:mats.crystal,x+Math.cos(t)*.68*s,y+.1,z+Math.sin(t)*.68*s,.49*s,random(2.5,4.3)*s,.52*s,.16*Math.sin(t),t,.15*Math.cos(t),color('#a5dbea',.7));}
   }break;
  case 'solar':for(const [x,z] of outskirts(14)){
    const y=pos(x,z),s=random(1.0,1.55),a=random(-.55,.55),h=2.7*s;shadow(x,z,2.3*s);
    add(geo.cylinder,mats.dark,x,y+.18,z,.91*s,.34,.91*s);add(geo.cylinder,mats.metal,x,y+h*.45,z,.17*s,h*.88,.17*s);
    // A real curved collector made from nine faceted panels, panel frame and cell lines.
    for(let j=-4;j<=4;j++){const dx=j*.40*s,xx=x+dx*Math.cos(a),zz=z-dx*Math.sin(a),yy=y+h-.14*(j/4)**2*s;
     add(geo.box,mats.panel,xx,yy,zz,.38*s,.095*s,1.85*s,.32,a,-j*.045);
     for(let k=-2;k<=2;k++)add(geo.box,mats.cell,xx,yy+.075*s-.32*k*.31*s,zz+k*.31*s,.31*s,.035*s,.27*s,.32,a,-j*.045);
    }line(geo.trunk,mats.copper,[x,y+h,z],[x,y+h+.97*s,z+.42*s],.075*s);add(geo.sphere,mats.emissive,x,y+h+.98*s,z+.42*s,.25*s,.22*s,.25*s);
   }break;
  case 'salvage':for(const [x,z] of outskirts(16)){
    const y=pos(x,z),s=random(.75,1.45),a=angle();shadow(x,z,s*2.9);
    const at=(x1,z1)=>[x+x1*Math.cos(a)-z1*Math.sin(a),z+x1*Math.sin(a)+z1*Math.cos(a)];
    for(let j=0;j<4;j++){const [xx,zz]=at((j-1.5)*.52*s,0);add(geo.torus,j%2?mats.metal:mats.copper,xx,y+.95*s,zz,.91*s,.91*s,.9*s,0,a+Math.PI/2,.18);}
    for(let j=0;j<4;j++){const t=j*TAU/4,[xx,zz]=at(0,Math.cos(t)*.72*s);add(geo.box,mats.panel,xx,y+.98*s+Math.sin(t)*.72*s,zz,2.16*s,.16*s,.38*s,t,a,.17);for(let k=0;k<5;k++){const [bx,bz]=at((k-2)*.41*s,Math.cos(t)*.72*s);add(geo.bolt,mats.metal,bx,y+1.09*s+Math.sin(t)*.72*s,bz,.08*s,.06*s,.08*s);}}
    for(let j=0;j<4;j++)add(geo.box,mats.dark,x+random(-1.5,1.5)*s,y+.15,z+random(-1.7,1.7)*s,.50*s,.12*s,.65*s,.13,angle(),.21);
   }break;
  case 'lava':for(const [x,z] of outskirts(16)){
    const y=pos(x,z),s=random(1,2.0);shadow(x,z,s*2.5);
    for(let i=0;i<7;i++){const a=i*TAU/7;add(geo.spire,mats.obsidian,x+Math.cos(a)*.75*s,y,z+Math.sin(a)*.70*s,.65*s,random(1.6,3.7)*s,.65*s,.03,a,.06,color(config.dark,.6));}
    // Narrow channels with solid, uneven basalt banks (visual, not terrain).
    for(let j=0;j<6;j++){const a=angle(),len=random(.6,1.6)*s,ex=x+Math.cos(a)*len,ez=z+Math.sin(a)*len;if(!eligible(ex,ez,.3))continue;
     line(geo.trunk,mats.lava,[x,y+.08,z],[ex,y+.07,ez],.12*s);rock(ex,ez,.45*s,y);
    }
   }break;
  case 'prismatic':for(const [x,z] of outskirts(16)){
    const y=pos(x,z),s=random(.85,1.4),a=angle(),cols=['#e195e7','#75e2df','#ffe7a6','#9aa8fd'],col=cols[Math.floor(r()*4)];
    shadow(x,z,2.2*s);add(geo.cylinder,mats.metal,x,y+.20*s,z,1.13*s,.35*s,1.13*s);
    for(let j=0;j<5;j++){const t=a+j*TAU/5;add(geo.spire,mats.crystal,x+Math.cos(t)*.65*s,y+.33*s,z+Math.sin(t)*.65*s,.30*s,random(1.1,2.7)*s,.33*s,.1,t,.08,color(col,.85));}
    add(geo.spire,mats.crystal,x,y+.36*s,z,.52*s,3.6*s,.52*s,0,a,.04,color(col,.73));
    add(geo.torus,mats.copper,x,y+.50*s,z,1.02*s,1.02*s,.32*s,Math.PI/2,0,0);
   }break;
 }
 return placed.length;
}

/** Apply once only; returns same world objects plus additive detail. No scene or
 * gameplay mutation outside owned materials and decorative effects. */
export function upgradeRegionVisuals(T,world,planetId,{arena=false}={}){
 const p=worldRegion(planetId);if(!world?.group||!p||world.group.userData.regionVisualUpgrade)return world;
 const config=identities[p.biome];if(!config)return world;
 const group=new T.Group();group.name='Original biome surface and scenery: '+p.biome;world.group.add(group);
 const geos=new Set(),materials=new Set(),textures=new Set(),motion=[];
 const register=t=>{Object.values(t).forEach(v=>textures.add(v));return t;};
 const ground=register(pbr(T,config.ground,p.id*23+844,config.tint,9,512,terrainColors[p.biome]));
 const genericMetal=register(pbr(T,'metal',1981,'#e1e5e8',1,384));
 const genericStone=register(pbr(T,'stone',p.id*41+138,config.tint,1,256));
 const sprite=softAlpha(T);textures.add(sprite);
 // Respect actual official model materials and any upstream custom textures.
 const touched=new Set();let groundSurfaces=0,upgradedSilhouettes=0;const oldReplacement=roughRock(T,p.id*131,['canyon','lava','salvage'].includes(p.biome)),oldEvergreen=evergreenBough(T,p.id*87),oldErosion=erosionColumn(T,p.id*63);geos.add(oldReplacement);geos.add(oldEvergreen);geos.add(oldErosion);const reMat=new Map();
 const external=o=>{let v=o;while(v&&v!==world.group){if(v.userData?.worldExternal||v===group)return true;v=v.parent;}return false;};
 world.group.traverse(o=>{
  if(!o.isMesh||external(o)||Array.isArray(o.material))return;
  let m=o.material;if(!m?.isMeshStandardMaterial||m.transparent||m.emissiveIntensity>0&&m.emissive?.getHex()!==0)return;
  const naturalRock=o.geometry?.type==='IcosahedronGeometry'&&o.geometry.parameters?.detail===0&&m.metalness<.35;
  const naturalTree=p.biome==='forest'&&o.geometry?.type==='ConeGeometry'&&['365f45','6a9270'].includes(m.color?.getHexString());
  const naturalColumn=p.biome==='canyon'&&o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters?.radialSegments===6&&m.metalness<.35;
  if(naturalRock||naturalTree||naturalColumn){
   const cache=m.uuid+'/'+(naturalRock?'rock':naturalTree?'evergreen':'erosion');
   if(!reMat.has(cache)){const copy=m.clone();copy.vertexColors=true;materials.add(copy);reMat.set(cache,copy);}
   o.geometry=naturalRock?oldReplacement:naturalTree?oldEvergreen:oldErosion;o.material=m=reMat.get(cache);o.computeBoundingSphere?.();upgradedSilhouettes++;
  }
  if(m.map||touched.has(m))return;
  touched.add(m);
  const surface=m.vertexColors&&o.geometry?.type==='PlaneGeometry'||!!o.userData?.extraMaterial;
  const set=surface?ground:m.metalness>.25?genericMetal:genericStone;
  m.map=set.map;m.normalMap=set.normalMap;m.normalScale?.set(surface?.82:.36,surface?.82:.36);m.roughnessMap=set.roughnessMap;
  if(surface){groundSurfaces++;m.vertexColors=false;m.color.set('#ffffff');if(['lava','toxic','ionic','shadow'].includes(p.biome)){m.emissive=new T.Color(config.accent);m.emissiveMap=ground.emissiveMap;m.emissiveIntensity=p.biome==='lava'?.32:.10;}}
  m.needsUpdate=true;
 });
 const M=(c,opts={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:.87,metalness:.02,...opts});materials.add(m);return m;};
 const G=g=>{geos.add(g);return g;};
 const stoneProps={map:genericStone.map,normalMap:genericStone.normalMap,roughnessMap:genericStone.roughnessMap,normalScale:new T.Vector2(.45,.45)};
 const metalProps={map:genericMetal.map,normalMap:genericMetal.normalMap,roughnessMap:genericMetal.roughnessMap,normalScale:new T.Vector2(.48,.48),metalness:.62,roughness:.58};
 const geo={
  rock:G(roughRock(T,p.id*13)),smoothRock:G(new T.IcosahedronGeometry(1,2)),strata:G(roughRock(T,p.id*11,true)),
  spire:G(sharpSpire(T,p.id*27)),leaf:G(new T.IcosahedronGeometry(1,1)),bough:G(evergreenBough(T,p.id*93,true)),sphere:G(new T.SphereGeometry(1,16,10)),
  trunk:G(new T.CylinderGeometry(.73,1,1,7)),cylinder:G(new T.CylinderGeometry(1,1,1,16)),
  torus:G(new T.TorusGeometry(1,.10,7,32)),box:G(new T.BoxGeometry(1,1,1)),
  bolt:G(new T.CylinderGeometry(1,1,1,6)),blade:G(bladeMesh(T)),fern:G(fernMesh(T)),
  shadow:G(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2))
 };
 const mats={
  stone:M('#ffffff',{...stoneProps,vertexColors:true}),strata:M('#ffffff',{...stoneProps,vertexColors:true}),
  rockDark:M('#ffffff',{...stoneProps,vertexColors:true}),
  obsidian:M('#ffffff',{...stoneProps,vertexColors:true,metalness:.32,roughness:.39}),
  ice:M('#cae9f4',{...stoneProps,vertexColors:false,roughness:.38,metalness:.08}),
  leaf:M('#ffffff',{roughness:1}),pineLeaf:M('#ffffff',{vertexColors:true,roughness:.94,side:T.DoubleSide}),grass:M('#ffffff',{roughness:.96,side:T.DoubleSide}),
  fern:M('#ffffff',{roughness:.91,side:T.DoubleSide}),bark:M('#5d4b38',{...stoneProps,roughness:.97}),
  coral:M('#ffffff',{roughness:.69}),
  crystal:M('#ffffff',{...stoneProps,vertexColors:true,roughness:.28,metalness:.33,emissive:new T.Color(config.accent),emissiveIntensity:.13}),
  metal:M('#c4cdd0',metalProps),dark:M('#43505a',{...metalProps,metalness:.53}),copper:M('#bd996e',{...metalProps,roughness:.46}),
  panel:M('#899aa3',{...metalProps,roughness:.42}),deck:M('#5f717a',{...metalProps,roughness:.61}),cell:M('#365165',{metalness:.55,roughness:.28}),
  emissive:M(config.accent,{emissive:config.accent,emissiveIntensity:1.35,roughness:.4}),
  glow:M(config.accent,{emissive:config.accent,emissiveIntensity:.75,metalness:.34,roughness:.45}),
  sludge:M(config.plant,{emissive:config.accent,emissiveIntensity:.16,roughness:.25,metalness:.25}),
  lava:M('#ff8a48',{emissive:'#ff5419',emissiveIntensity:1.25,roughness:.58}),
  contact:new T.MeshBasicMaterial({color:'#11161a',map:sprite,transparent:true,opacity:.47,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 };
 materials.add(mats.contact);
 const batch=batchBuilder(T,group,geos,materials);
 const landmarks=landscape(T,p,config,group,batch,geo,mats,p.id*1913+131,arena);
 if(arena)makeArenaPanels(T,batch,{...mats,boltGeo:geo.bolt,boxGeo:geo.box},geos,config,p.biome);
 batch.finish();
 const sky=skyDome(T,p,group);geos.add(sky.g);materials.add(sky.m);motion.push(sky.update);
 const dust=atmosphere(T,p,config,group,sprite,p.id*69+217,arena);
 geos.add(dust.g);materials.add(dust.m);motion.push(dust.update);dust.update(0);
 const oldUpdate=world.update?.bind(world),oldDispose=world.dispose?.bind(world);let disposed=false;
 world.update=(t,intensity=0)=>{if(disposed)return;oldUpdate?.(t,intensity);for(const fn of motion)fn(t);};
 world.dispose=()=>{if(disposed)return;disposed=true;group.removeFromParent();for(const g of geos)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();oldDispose?.();};
 world.group.userData.regionVisualUpgrade={version:2,biome:p.biome,identity:config.ground,landmarks,groundSurfaces,upgradedSilhouettes,drawBatches:group.children.length,arena};
 return world;
}
