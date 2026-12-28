// R153: high-definition fallback for the eight official regional Mother GLBs.
// Every fragment is projected from the native mesh, z-tested, and sampled with
// barycentric UVs from its native albedo texture (up to 2048px). No raster image
// is enlarged to simulate detail; this stays the same model at every yaw.
const officialIds=new Set(['C01','C02','C03','R01','E01','E02','L03','L-GRAVITY']);
export const isRegionalHdMother=file=>officialIds.has(String(file).split('/').at(-1)?.replace(/-Leggendaria\.glb$/,''));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const modelCache=new WeakMap();let textureCache=new WeakMap();
function texturePixels(tex){
 if(!tex)return null;if(textureCache.has(tex))return textureCache.get(tex);
 const im=tex.image||tex.source?.data;if(!im?.width||!im?.height)return null;
 try{
  // Preserve the model's real 1024/1536/2048 source pixels. The cap only
  // guards against unexpectedly oversized external textures.
  const cv=document.createElement('canvas'),s=Math.min(1,2048/Math.max(im.width,im.height));
  cv.width=Math.max(1,Math.round(im.width*s));cv.height=Math.max(1,Math.round(im.height*s));
  const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,cv.width,cv.height);
  const ret={w:cv.width,h:cv.height,p:ctx.getImageData(0,0,cv.width,cv.height).data,flip:tex.flipY,repX:tex.wrapS===1000,repY:tex.wrapT===1000};
  textureCache.set(tex,ret);return ret;
 }catch{return null;}
}
function matData(m,gravity=false){
 const rgb=m?.color?[m.color.r,m.color.g,m.color.b].map(x=>clamp(Math.pow(Math.max(x,0),1/2.2),0,1)):[1,1,1];
 const emissive=m?.emissive?[m.emissive.r,m.emissive.g,m.emissive.b].map(x=>clamp(Math.pow(Math.max(x,0),1/2.2)*(m.emissiveIntensity??1),0,2)):[0,0,0];
 const name=String(m?.name||'');
 // Event Horizon has TWO authored meshes: opaque black singularity and a
 // single-sided inward-facing emissive rim. Backface culling here is essential
 // to see the black core exactly as on the original WebGL material.
 const inwardRim=gravity&&name.includes('Event horizon rim'),blackCore=gravity&&name.includes('Singularity / opaque black');
 return {rgb,map:texturePixels(m?.map),emissive,em:texturePixels(m?.emissiveMap),opacity:m?.opacity??1,alphaTest:m?.alphaTest??0,inwardRim,side:m?.side??0,blackCore};
}
function sample(t,u,v,out){
 if(!t){out[0]=out[1]=out[2]=out[3]=255;return;}
 const uu=t.repX?u-Math.floor(u):clamp(u,0,1),vv=t.repY?v-Math.floor(v):clamp(v,0,1);
 const x=uu*(t.w-1),y=(t.flip?1-vv:vv)*(t.h-1),x0=x|0,y0=y|0,x1=Math.min(x0+1,t.w-1),y1=Math.min(y0+1,t.h-1),fx=x-x0,fy=y-y0;
 const a=(y0*t.w+x0)*4,b=(y0*t.w+x1)*4,c=(y1*t.w+x0)*4,d=(y1*t.w+x1)*4,p=t.p;
 for(let k=0;k<4;k++)out[k]=(p[a+k]+(p[b+k]-p[a+k])*fx)*(1-fy)+(p[c+k]+(p[d+k]-p[c+k])*fx)*fy;
}
function prepare(scene,{Box3,Vector3},file,solo){
 let hit=modelCache.get(scene);if(hit&&hit.solo===solo)return hit;
 scene.updateMatrixWorld(true);const b=new Box3().setFromObject(scene),sz=b.getSize(new Vector3()),mid=b.getCenter(new Vector3());
 if(b.isEmpty()||!Number.isFinite(sz.y)||!(sz.y>1e-6&&sz.x>1e-6))throw Error('Modello Madre HD senza volume');
 const front=/\/falco-to3d\/R01-Leggendaria\.glb$/.test(file)?Math.PI:0;
 const frontW=Math.abs(Math.sin(front))>.9?sz.z:sz.x,scale=Math.min((solo?1.18:.92)/frontW,1.12/sz.y);
 const meshes=[],vec=new Vector3();let radialSq=0,triangles=0,maxTexture=0;
 scene.traverse(obj=>{
  if(!obj.isMesh||!obj.geometry?.attributes?.position)return;
  const g=obj.geometry,pos=g.attributes.position,uv=g.attributes.uv,index=g.index,total=index?index.count:pos.count;
  if(!g.attributes.normal)g.computeVertexNormals?.();
  const normal=g.attributes.normal,xyz=new Float32Array(pos.count*3),norm=new Float32Array(pos.count*3),tex=new Float32Array(pos.count*2),nmat=obj.matrixWorld.elements;
  for(let i=0;i<pos.count;i++){
   if(obj.getVertexPosition)obj.getVertexPosition(i,vec);else vec.fromBufferAttribute(pos,i);vec.applyMatrix4(obj.matrixWorld);
   const x=(vec.x-mid.x)*scale,y=(vec.y-b.min.y)*scale,z=(vec.z-mid.z)*scale,q=i*3;
   xyz[q]=x;xyz[q+1]=y;xyz[q+2]=z;radialSq=Math.max(radialSq,x*x+z*z);
   if(normal){
    // glTF mesh normals are rotated/scaled with the authored world matrix;
    // all verified source models use uniform node scales.
    const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i),X=nmat[0]*nx+nmat[4]*ny+nmat[8]*nz,Y=nmat[1]*nx+nmat[5]*ny+nmat[9]*nz,Z=nmat[2]*nx+nmat[6]*ny+nmat[10]*nz,len=Math.hypot(X,Y,Z)||1;
    norm[q]=X/len;norm[q+1]=Y/len;norm[q+2]=Z/len;
   }else norm[q+1]=1;
   if(uv){tex[i*2]=uv.getX(i);tex[i*2+1]=uv.getY(i);}
  }
  const mats=Array.isArray(obj.material)?obj.material:[obj.material];
  const groups=(g.groups?.length?g.groups:[{start:0,count:total,materialIndex:0}]).map(group=>({...group,mat:matData(mats[group.materialIndex]||mats[0],file.includes('/event-horizon-approved/'))}));
  for(const {mat} of groups)maxTexture=Math.max(maxTexture,mat.map?.w||0,mat.map?.h||0);
  triangles+=Math.floor(total/3);meshes.push({xyz,norm,tex,index:index?.array?.slice()??null,total,groups});
 });
 hit={meshes,front,radius:Math.sqrt(radialSq),triangles,maxTexture,solo,views:new Map()};
 modelCache.set(scene,hit);return hit;
}
export function bakeRegionalHdMother(scene,api,file,solo,rotation=0,quality=880){return bakePrepared(prepare(scene,api,file,solo),rotation,quality);}
function bakePrepared(model,rotation=0,quality=880){
 const quantum=Math.PI/36; // 5 degrees, 72 real views through 360°
 const step=((Math.round(rotation/quantum)%72)+72)%72,key=step+':'+quality;
 if(model.views.has(key)){const hit=model.views.get(key);model.views.delete(key);model.views.set(key,hit);return hit;}
 const ang=model.front-.08+step*quantum,ca=Math.cos(ang),sa=Math.sin(ang);
 let minX=0,maxX=0,minY=0,maxY=0;const projected=[];
 for(const m of model.meshes){
  const n=m.xyz.length/3,px=new Float32Array(n),py=new Float32Array(n),pz=new Float32Array(n),shade=new Float32Array(n);
  for(let i=0,q=0;i<n;i++,q+=3){
   const x=m.xyz[q],y=m.xyz[q+1],z=m.xyz[q+2],X=x*ca+z*sa,Z=z*ca-x*sa,Y=-.92*y+.38*Z;
   px[i]=X;py[i]=Y;pz[i]=Z+.42*y;minX=Math.min(minX,X);maxX=Math.max(maxX,X);minY=Math.min(minY,Y);maxY=Math.max(maxY,Y);
   const nx=m.norm[q]*ca+m.norm[q+2]*sa,ny=m.norm[q+1],nz=m.norm[q+2]*ca-m.norm[q]*sa;
   shade[i]=clamp(.65+.38*Math.max(0,nx*-.34+ny*.68+nz*.66)+.22*Math.max(0,nx*.65+ny*.20+nz*-.73),.65,1.22);
  }projected.push({m,px,py,pz,shade});
 }
 const pad=.025;minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;
 const unit=quality/Math.max(maxX-minX,maxY-minY),w=Math.ceil((maxX-minX)*unit),h=Math.ceil((maxY-minY)*unit);
 const canvas=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{alpha:true}),img=ctx.createImageData(w,h),out=img.data,zbuf=new Float32Array(w*h);zbuf.fill(-Infinity);
 const rgba=new Float32Array(4),em=new Float32Array(4);
 let pixels=0;
 for(const {m,px,py,pz,shade} of projected){
  for(let i=0;i<px.length;i++){px[i]=(px[i]-minX)*unit;py[i]=(py[i]-minY)*unit;}
  const idx=m.index,uv=m.tex;
  for(const g of m.groups){
   const mat=g.mat,stop=Math.min(m.total,g.start+g.count),hasEm=mat.emissive.some(x=>x>0);
   for(let j=g.start;j+2<stop;j+=3){
    const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2;
    const ax=px[a],ay=py[a],bx=px[b],by=py[b],cx=px[c],cy=py[c],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
    if(!Number.isFinite(den)||Math.abs(den)<1e-6)continue;
    // Screen Y is downward: a camera-facing counterclockwise glTF surface
    // has negative projected area. Honor the rim's actual single-sided GLB.
    if(mat.inwardRim&&((mat.side===0&&den>0)||(mat.side===1&&den<0)))continue;
    const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))),right=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),top=Math.max(0,Math.floor(Math.min(ay,by,cy))),bottom=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
    const da=(by-cy)/den,db=(cy-ay)/den,va=(cx-bx)/den,vb=(ax-cx)/den;
    for(let y=top;y<=bottom;y++){
     let A=da*(left+.5-cx)+va*(y+.5-cy),B=db*(left+.5-cx)+vb*(y+.5-cy),p=y*w+left;
     for(let x=left;x<=right;x++,p++,A+=da,B+=db){
      const C=1-A-B;if(A<-.00001||B<-.00001||C<-.00001)continue;
      const z=A*pz[a]+B*pz[b]+C*pz[c];if(z<=zbuf[p])continue;
      const u=A*uv[2*a]+B*uv[2*b]+C*uv[2*c],v=A*uv[2*a+1]+B*uv[2*b+1]+C*uv[2*c+1];
      sample(mat.map,u,v,rgba);const alpha=rgba[3]*mat.opacity;if(alpha<Math.max(32,mat.alphaTest*255))continue;
      const l=A*shade[a]+B*shade[b]+C*shade[c],o=p*4;zbuf[p]=z;
      if(hasEm)sample(mat.em,u,v,em);
      for(let k=0;k<3;k++)out[o+k]=clamp(rgba[k]*mat.rgb[k]*l+(hasEm?em[k]*mat.emissive[k]*.78:0)+(mat.blackCore?0:(k===2?3:4)),0,255);
      out[o+3]=alpha;pixels++;
     }
    }
   }
  }
 }
 ctx.putImageData(img,0,0);
 const ret={canvas,minX,minY,w:maxX-minX,h:maxY-minY,front:model.front,radius:model.radius,hd:true,triangles:model.triangles,maxTexture:model.maxTexture,rasterPixels:pixels,yaw:step*quantum};
 model.views.set(key,ret);while(model.views.size>8)model.views.delete(model.views.keys().next().value);return ret;
}


// Keep the canvas input and animation thread responsive even for Nefelarca's
// 205k and Vortiluce's 240k native triangles. Only the immutable mesh/UV/texture
// arrays cross into the same-origin dedicated worker; no external service.
let workerModel=null;
if(typeof document==='undefined'&&typeof self!=='undefined'&&typeof self.postMessage==='function'){
 self.addEventListener('message',async e=>{
  const q=e.data;try{
   if(q.type==='init'){workerModel=q.model;return;}
   if(q.type!=='render'||!workerModel)return;
   const start=performance.now(),r=bakePrepared(workerModel,q.rotation,q.quality),image=await createImageBitmap(r.canvas);
   self.postMessage({id:q.id,result:{...r,canvas:image,ms:Math.round(performance.now()-start),worker:true}},[image]);
  }catch(error){self.postMessage({id:q.id,error:String(error)});}
 });
}
export function createRegionalHdSession(scene,api,file,solo){
 let worker=null,dead=false,seq=0,pending=new Map();
 function stop(error){
  if(worker){worker.terminate();worker=null;}
  for(const {reject} of pending.values())reject(error);pending.clear();
 }
 if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'){
  try{
   const model=prepare(scene,api,file,solo),transfer=new Set();
   for(const mesh of model.meshes){
    for(const a of [mesh.xyz,mesh.norm,mesh.tex,mesh.index])if(a?.buffer)transfer.add(a.buffer);
    for(const {mat} of mesh.groups)for(const t of [mat.map,mat.em])if(t?.p?.buffer)transfer.add(t.p.buffer);
   }
   worker=new Worker(new URL(import.meta.url),{type:'module',name:'eclissi-mother-hd'});
   worker.addEventListener('message',e=>{const q=e.data,job=pending.get(q.id);if(!job){q.result?.canvas?.close?.();return;}pending.delete(q.id);q.error?job.reject(Error(q.error)):job.resolve(q.result);});
   worker.addEventListener('error',e=>{e.preventDefault();stop(Error('Raster worker: '+e.message));});
   worker.postMessage({type:'init',model},[...transfer]);
   // Original glTF meshes/textures remain intact; only our private prepared
   // arrays were transferred. Rebuild them if the browser blocks the worker.
   modelCache.delete(scene);textureCache=new WeakMap();
  }catch(error){stop(error);modelCache.delete(scene);textureCache=new WeakMap();}
 }
 return {
  async render(rotation,quality){
   if(dead)throw new DOMException('Arena chiusa','AbortError');
   if(worker){try{const id=++seq;return await new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});worker.postMessage({type:'render',id,rotation,quality});});}
     catch(error){if(dead)throw error;stop(error);}}
   const start=performance.now(),result=bakeRegionalHdMother(scene,api,file,solo,rotation,quality);
   return {...result,ms:Math.round(performance.now()-start),worker:false};
  },
  dispose(){dead=true;stop(new DOMException('Arena chiusa','AbortError'));}
 };
}
