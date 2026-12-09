// Physical concealed opening under the authentic courtyard boulder.
// Meshes are absent from the active walk-surface list before revelation.
export const CRYPT2475_SECRET_ENTRY=Object.freeze({x:1.20,z:1.65,y:.18});
export const CRYPT2475_SECRET_RAMP_END=Object.freeze({x:-1.7333333333333334,z:-7.7,y:-.42});
const points=Object.freeze([[1.20,1.65],[.6,-.7],[.045,-2.3],[-.59,-4.4],[-1.17,-6.2],[-1.7333333333333334,-7.7]]);
const minZ=CRYPT2475_SECRET_RAMP_END.z,maxZ=CRYPT2475_SECRET_ENTRY.z;
const half=1.32,cutHalf=1.43,CIRCUMFERENCE=7.96;
export function crypt2475SecretRampAt(z){
 if(z<minZ-.00001||z>maxZ+.00001)return null;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(z<=a[1]+.00001&&z>=b[1]-.00001){const t=(a[1]-z)/(a[1]-b[1]);return{x:a[0]+(b[0]-a[0])*t,z,y:.18-.60*(maxZ-z)/(maxZ-minZ),halfWidth:half};}}
 return null;
}
const cutWidth=(z,side=1)=>cutHalf+.055*Math.sin(z*5.4+side*.8)+.021*Math.sin(z*11.5);
function voidAt(x,z){const p=crypt2475SecretRampAt(z);return !!p&&Math.abs(x-p.x)<cutWidth(z,x<p.x?-1:1);}
export function createCrypt2475SecretGeometry(T,material,{rockMap=null,rockNormal=null}={}){
 const group=new T.Group();group.name='Actual courtyard floor opening and continuous sloping cave ramp';
 const stone=material.clone();stone.side=T.DoubleSide;
 const rampMat=material.clone();rampMat.side=T.DoubleSide;rampMat.roughness=.92;rampMat.metalness=.04;rampMat.color.setHex(0x777068);
 const wallMat=rampMat.clone();wallMat.color.setHex(0x3e403d);
 const edgeMat=rampMat.clone();edgeMat.color.setHex(0x9b9588);
 const rockOuter=new T.MeshStandardMaterial({map:rockMap,normalMap:rockNormal,normalScale:new T.Vector2(.66,.66),color:0xc1b5a1,roughness:.96,metalness:0,side:T.DoubleSide});
 const rockInner=rockOuter.clone();rockInner.color.setHex(0x655f54);
 const materials=[stone,rampMat,wallMat,edgeMat,rockOuter,rockInner],geoms=[],covers=[],vestibule=[];
 function mesh(name,vertices,indices,m,coordinates=null){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
  const uv=coordinates||[];if(!coordinates)for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]/3.2,vertices[i+2]/3.2);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();geoms.push(g);
  const model=new T.Mesh(g,m);model.name=name;model.receiveShadow=true;model.castShadow=false;group.add(model);return model;
 }
 // This is a real missing section of the courtyard mesh, not a dark decal.
 // Grid resolution ~8cm preserves both the circular boundary and curved cut.
 const n=192,v=[],ix=[],s=16/n;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push(-8+i*s,.18,-8+j*s);
 function keep(k){const x=v[3*k],z=v[3*k+2];return Math.hypot(x,z)<=CIRCUMFERENCE&&!voidAt(x,z);}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
  if(keep(a)&&keep(c)&&keep(b))ix.push(a,c,b);
  if(keep(b)&&keep(c)&&keep(d))ix.push(b,c,d);
 }
 const floor=mesh('CourtyardSecretFloor',v,ix,stone);
 const rampV=[],rampI=[],count=96;
 for(let i=0;i<=count;i++){
  const z=maxZ+(minZ-maxZ)*i/count,p=crypt2475SecretRampAt(z);
  rampV.push(p.x-half,p.y,z,p.x+half,p.y,z);
  if(i){const k=i*2;rampI.push(k-2,k-1,k+1,k-2,k+1,k);}
 }
 const ramp=mesh('CourtyardSecretRamp',rampV,rampI,rampMat);
 for(const side of [-1,1]){
  const wv=[],wi=[],ev=[],ei=[];
  for(let i=0;i<=count;i++){
   const z=maxZ+(minZ-maxZ)*i/count,p=crypt2475SecretRampAt(z),x=p.x+side*cutWidth(z,side);
   wv.push(p.x+side*half,p.y,z,x,.18,z);
   ev.push(x-side*.035,.184,z,x+side*.08,.184,z);
   if(i){const k=i*2;for(const indices of [wi,ei])indices.push(k-2,k-1,k+1,k-2,k+1,k);}
  }
  mesh('Exposed natural cut in courtyard foundation '+side,wv,wi,wallMat);
  mesh('Weathered stone lip '+side,ev,ei,edgeMat);
 }
 // A natural vaulted lip is physically beneath the original boulder's footprint.
 // It appears ONLY when the concealed opening is revealed; no pre-truth sign.
 const mouthZ=-2.03,mouth=crypt2475SecretRampAt(mouthZ),mv=[],mi=[],muv=[],sectors=36;
 for(let j=0;j<=sectors;j++){
  const a=Math.PI*j/sectors,rough=.065*Math.sin(j*.97)+.033*Math.cos(j*2.22),rx=1.43+rough,h=1.70+rough;
  const thickness=.28+.12*Math.sin(j*.61)**2;
  for(const depth of [-.45,.36])for(const shell of [0,thickness]){
   const x=mouth.x+Math.cos(a)*(rx+shell),y=mouth.y+Math.sin(a)*(h+shell),z=mouthZ+depth+.08*Math.cos(j*.71);
   mv.push(x,y,z);muv.push(x/1.25,(y+z*.27)/1.25);
  }
  if(j){const k=j*4,prev=k-4;mi.push(prev,k,k+1,prev,k+1,prev+1,prev+2,prev+3,k+3,prev+2,k+3,k+2,prev,prev+2,k+2,prev,k+2,k,prev+1,k+1,k+3,prev+1,k+3,prev+3);}
 }
 const arch=mesh('Textured geological rock lip, full depth',mv,mi,rockOuter,muv);arch.castShadow=true;
 // Genuine short curved vestibule. Two geological skins provide actual roof,
 // sides and shaded depth, rather than looking through a bare arch to white tile.
 const shellStart=-2.12,shellEnd=-4.43,sections=18,around=36;
 for(const outer of [false,true]){
  const sv=[],si=[],suv=[];
  for(let i=0;i<=sections;i++){
   const t=i/sections,z=shellStart+(shellEnd-shellStart)*t,p=crypt2475SecretRampAt(z);
   for(let j=0;j<=around;j++){
    const a=Math.PI*j/around,rough=.06*Math.sin(j*1.33+i*.44)+.04*Math.sin(j*.47+i*.91),thick=outer?.34+.09*Math.sin(i*.59+j*.37)**2:0;
    const rx=1.47+rough+thick,h=1.70+.07*Math.sin(t*Math.PI)+rough+thick;
    const x=p.x+Math.cos(a)*rx,y=p.y+Math.sin(a)*h;
    sv.push(x,y,z+.045*Math.cos(j*.83+i*.24));suv.push(a*1.65,z/1.45);
    if(i&&j){const k=i*(around+1)+j,prev=k-(around+1);si.push(prev-1,k-1,k,prev-1,k,prev);}
   }
  }
  const part=mesh(outer?'Layered natural cavern roof and exterior rock':'Shaded inside of real cave vestibule',sv,si,outer?rockOuter:rockInner,suv);part.castShadow=outer;vestibule.push(part);
 }
 // After the mouth the ancient courtyard paving is a ceiling, not a walk
 // surface. Physical raycast continues to hit the actual descending ramp.
 // The ceiling is cut away when the explorer reaches it, retaining the fixed view.
 for(let z0=-4.43;z0>minZ;z0-=1.45){
  const z1=Math.max(minZ,z0-1.45),vv=[],ii=[],pieces=14;
  for(let j=0;j<=pieces;j++){const z=z0+(z1-z0)*j/pieces,p=crypt2475SecretRampAt(z);vv.push(p.x-cutWidth(z,-1)-.045,.183,z,p.x+cutWidth(z,1)+.045,.183,z);if(j){const k=j*2;ii.push(k-2,k-1,k+1,k-2,k+1,k);}}
  const roof=mesh('Concealed courtyard paving over subterranean ramp',vv,ii,stone);covers.push({roof,z0,z1});
 }
 group.visible=false;
 function updateView(pos,onRamp){const z=pos?.z??maxZ;arch.visible=!onRamp||z>-.7;for(const part of vestibule)part.visible=!onRamp||z>-.7;for(const c of covers)c.roof.visible=!onRamp||z>-.7||c.z0<z-2.4;}
 return{group,floor,ramp,arch,vestibule,covers,updateView,walkSurfaces:[floor,ramp],dispose(){geoms.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());group.removeFromParent();}};
}
