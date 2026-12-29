// Static CPU rendering of the official GLB meshes for software-only browsers.
// Mesh geometry is decoded by the existing GLTF loader, not replaced by a portrait.
import {isRegionalHdMother,createRegionalHdSession} from './machine-raster-hd-r153.mjs';
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
let materialCache=new WeakMap();
function matInfo(m){
 if(!m)return {rgb:[.68,.7,.76]};
 let v=materialCache.get(m);if(v)return v;
 const c=m.color, rgb=c?[c.r,c.g,c.b].map(x=>cap(Math.pow(Math.max(x,0),1/2.2),0,1)):[1,1,1];
 let map=null;
 try{
  const im=m.map?.image||m.map?.source?.data;
  if(im?.width&&im?.height){const cv=document.createElement('canvas'),s=Math.min(1,256/Math.max(im.width,im.height));cv.width=Math.max(1,Math.round(im.width*s));cv.height=Math.max(1,Math.round(im.height*s));const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,cv.width,cv.height);map={w:cv.width,h:cv.height,p:ctx.getImageData(0,0,cv.width,cv.height).data,flip:m.map.flipY};}
 }catch{}
 v={rgb,map,opacity:m.opacity??1};materialCache.set(m,v);return v;
}
function tone(m,u,v,light){
 const rgb=m.rgb.map(x=>255*x);let alpha=m.opacity??1;
 if(m.map){const {w,h,p,flip}=m.map,x=cap(((u-Math.floor(u))*w)|0,0,w-1),y=cap(((flip?1-(v-Math.floor(v)):v-Math.floor(v))*h)|0,0,h-1),i=(y*w+x)*4;for(let k=0;k<3;k++)rgb[k]*=p[i+k]/255;alpha*=p[i+3]/255;}
 if(alpha<.25)return null;
 return 'rgba('+rgb.map((x,k)=>Math.round(cap(x*light+(k===2?3:4),0,255))).join(',')+','+Math.min(1,alpha)+')';
}
function bake(scene,{Box3,Vector3},mother,file,solo,rotation=0){
 scene.updateMatrixWorld(true);
 const b=new Box3().setFromObject(scene),sz=b.getSize(new Vector3()),mid=b.getCenter(new Vector3());
 if(b.isEmpty()||!Number.isFinite(sz.y)||sz.y<1e-6||sz.x<1e-6)throw Error('Modello senza volume');
 const front=mother?(/\/voltillery-ram\/N00-/.test(file)?-Math.PI/2:/\/falco-to3d\/R01-Leggendaria\.glb$/.test(file)?Math.PI:0):0;
 const frontWidth=Math.abs(Math.sin(front))>.9?sz.z:sz.x,scale=mother?Math.min((solo?1.18:.92)/frontWidth,1.12/sz.y):1/sz.y,ang=mother?front-.08+rotation:.10,ca=Math.cos(ang),sa=Math.sin(ang),triangles=[];
 let minX=0,maxX=0,minY=0,maxY=0,radialSq=0;
 const vec=new Vector3(),project=(obj,i)=>{
  if(obj.getVertexPosition)obj.getVertexPosition(i,vec);else vec.fromBufferAttribute(obj.geometry.attributes.position,i);
  vec.applyMatrix4(obj.matrixWorld);
  const x=(vec.x-mid.x)*scale,y=(vec.y-b.min.y)*scale,z=(vec.z-mid.z)*scale;
  radialSq=Math.max(radialSq,x*x+z*z);const X=x*ca+z*sa,Z=z*ca-x*sa,Y=-.92*y+.38*Z,depth=Z+.42*y;
  const uv=obj.geometry.attributes.uv;
  return [X,Y,depth,x,y,z,uv?uv.getX(i):0,uv?uv.getY(i):0];
 };
 scene.traverse(obj=>{
  if(!obj.isMesh||!obj.geometry?.attributes?.position)return;
  const g=obj.geometry,index=g.index,total=index?index.count:g.attributes.position.count;
  const mats=Array.isArray(obj.material)?obj.material:[obj.material];
  const groups=g.groups?.length?g.groups:[{start:0,count:total,materialIndex:0}];
  const memo=new Map(),vertex=i=>{const k=index?index.getX(i):i;if(!memo.has(k))memo.set(k,project(obj,k));return memo.get(k)};
  for(const group of groups){
   const mat=matInfo(mats[group.materialIndex]||mats[0]);
   for(let i=group.start;i+2<Math.min(group.start+group.count,total);i+=3){
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2);if(!a.every(Number.isFinite)||!b.every(Number.isFinite)||!c.every(Number.isFinite))continue;
    const ab=b.slice(3,6).map((x,k)=>x-a[3+k]),ac=c.slice(3,6).map((x,k)=>x-a[3+k]),n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],length=Math.hypot(...n)||1;
    const light=cap(.82+.41*Math.abs((n[0]*-.33+n[1]*.68+n[2]*.66)/length),.83,1.23);
    const color=tone(mat,(a[6]+b[6]+c[6])/3,(a[7]+b[7]+c[7])/3,light);if(!color)continue;
    for(const p of [a,b,c]){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);}
    triangles.push([a,b,c,(a[2]+b[2]+c[2])/3,color]);
   }
  }
 });
 if(!triangles.length)throw Error('Mesh CPU senza superfici');
 const cv=document.createElement('canvas'),unit=Math.min(430,640/Math.max(maxX-minX,maxY-minY)),pad=.025;
 minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;cv.width=Math.ceil((maxX-minX)*unit);cv.height=Math.ceil((maxY-minY)*unit);
 const ctx=cv.getContext('2d',{alpha:true});ctx.imageSmoothingEnabled=true;
 triangles.sort((a,b)=>a[3]-b[3]);
 for(const [a,b,c,_depth,color] of triangles){
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo((a[0]-minX)*unit,(a[1]-minY)*unit);ctx.lineTo((b[0]-minX)*unit,(b[1]-minY)*unit);ctx.lineTo((c[0]-minX)*unit,(c[1]-minY)*unit);ctx.closePath();ctx.fill();
 }
 return {canvas:cv,minX,minY,w:maxX-minX,h:maxY-minY,front,radius:Math.sqrt(radialSq)};
}
export async function makeEncounterCPU(canvas,base,signal,{loader,Box3,Vector3,disposeAsset,installMotherDrag,airborne=false,bossArt,loadRetry},files){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas 2D personaggi non disponibile');
 let disposed=false,layout=null,visible=true,w=0,h=0,ratio=1,sprites=[],scenes=[],lastTarget=null,motherTarget=null,angle=0,queued=0,settle=0,hdSession=null,hdPending=null,hdDrawing=false;
 const ombraIdle=/boss-(?:2-standing-idle-r178|3-standing-idle-r179|7-standing-idle-r179|6-standing-idle-r161|11-standing-human-idle-r163|14-standing-idle-r165|nadir-standing-idle-r165|19-standing-idle-r171)\.webp$/.test(bossArt||''),reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;let idleFrame=0,idleTime=0,idleLast=0;
 function idleTick(now){idleFrame=0;if(!visible||disposed||!ombraIdle||reduced())return;if(idleLast)idleTime+=Math.min(.10,(now-idleLast)*.001);idleLast=now;draw();idleFrame=requestAnimationFrame(idleTick);}
 function setIdle(on){cancelAnimationFrame(idleFrame);idleFrame=0;idleLast=0;if(on&&ombraIdle&&!reduced()&&!disposed)idleFrame=requestAnimationFrame(idleTick);}
 const regionalHd=isRegionalHdMother(files[1]),rasterApi={Box3,Vector3};
 const paintMother=async(scene,angle=0,quality=880)=>{
  const start=performance.now();hdSession??=createRegionalHdSession(scene,rasterApi,files[1],!files[0]);
  const result=await hdSession.render(angle,quality);
  if(disposed){result.canvas?.close?.();throw new DOMException('Arena chiusa','AbortError');}
  canvas.dataset.r153MachineHd=JSON.stringify({maxTexture:result.maxTexture,triangles:result.triangles,pixels:result.rasterPixels,resolution:[result.canvas.width,result.canvas.height],yaw:result.yaw,ms:result.ms,roundTripMs:Math.round(performance.now()-start),worker:result.worker});
  return result;
 };
 // Coalesce to the latest touch angle: at most one raster is in flight.
 // The existing interaction remains live while heavy native meshes shade.
 async function pumpMother(){
  if(hdDrawing||disposed||!hdPending||!scenes[1])return;
  const target=hdPending;hdPending=null;hdDrawing=true;
  try{
   const next=await paintMother(scenes[1],target.angle,target.quality);
   if(disposed){next.canvas?.close?.();return;}
   sprites[1]?.canvas?.close?.();sprites[1]=next;draw();
  }catch(error){if(!disposed)console.warn('Mother HD rotation',error);}
  finally{hdDrawing=false;if(hdPending&&!disposed)pumpMother();}
 }
 function queueMother(quality){hdPending={angle,quality};void pumpMother();}
 const abort=()=>{disposed=true;setIdle(false);clearTimeout(queued);clearTimeout(settle);hdSession?.dispose();hdPending=null;for(const sprite of sprites)if(sprite?.hd)sprite.canvas?.close?.();for(const s of scenes)if(s)disposeAsset?.(s);scenes=[];sprites=[];lastTarget=null;motherTarget=null;};signal.addEventListener('abort',abort,{once:true});
 try{
  sprites=await Promise.all(files.map(async (file,i)=>{
   if(!file)return null;
   if(i===0&&bossArt){
    const art=await new Promise((ok,fail)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>ok(a);a.onerror=()=>fail(Error('Vamor non disponibile'));a.src=new URL(bossArt,base).href;});
    if(disposed||signal.aborted)throw new DOMException('Arena chiusa','AbortError');
    const aspect=art.width/art.height;canvas.dataset.r147BossArt='authored-vamor';
    return {canvas:art,minX:-aspect*.5,minY:-1,w:aspect,h:1,front:0,radius:aspect*.5};
   }
   const gltf=await (bossArt&&loadRetry?loadRetry(()=>loader.loadAsync(new URL(file,base).href),signal):loader.loadAsync(new URL(file,base).href));
   if(disposed||signal.aborted){disposeAsset?.(gltf.scene);throw new DOMException('Arena chiusa','AbortError');}scenes[i]=gltf.scene;return i===1&&regionalHd?await paintMother(gltf.scene):bake(gltf.scene,{Box3,Vector3},i===1,file,!files[0]);
  }));
 }catch(e){abort();signal.removeEventListener('abort',abort);throw e;}
 function draw(){
  if(disposed||!layout||!w||!h)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);lastTarget=null;if(!visible)return;
  const y=layout.y,spacing=sprites[0]&&sprites[1]?sprites[0].w*.48+sprites[1].radius+.024:0,raw=sprites.map((s,i)=>s?{s,i,offset:i===0?-spacing*.5:spacing*.5}:null).filter(Boolean);if(!raw.length)return;
  const lo=Math.min(...raw.map(({s,offset,i})=>(i===1?-s.radius:s.minX)+offset)),hi=Math.max(...raw.map(({s,offset,i})=>(i===1?s.radius:s.minX+s.w)+offset)),H=Math.min(layout.height,w*.72/(hi-lo)),x=layout.x-(lo+hi)*.5*H;
  function shadow(cx,cy,rx,ry){const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rx);g.addColorStop(0,'rgba(8,10,16,.50)');g.addColorStop(1,'rgba(8,10,16,0)');ctx.save();ctx.translate(cx,cy);ctx.scale(1,ry/rx);ctx.translate(-cx,-cy);ctx.fillStyle=g;ctx.fillRect(cx-rx,cy-rx,rx*2,rx*2);ctx.restore();}
  function put(s,px,py,i){
   const x0=px+s.minX*H,y0=py+s.minY*H,ww=s.w*H,hh=s.h*H;
   if(i!==0||!ombraIdle||reduced()){ctx.drawImage(s.canvas,x0,y0,ww,hh);return;}
   const a=.016*Math.sin(idleTime*1.12)+.004*Math.sin(idleTime*2.15+.6),n=Math.max(48,Math.min(200,Math.ceil(hh*ratio))),sw=s.canvas.width,sh=s.canvas.height;
   // Continuous displacement expressed in figure heights, grounded below hips.
   // Render one horizontal source band per destination pixel; never alter height.
   for(let j=0;j<n;j++){const q=1-(j+.5)/n,u=Math.max(0,Math.min(1,(q-.40)/.56)),dx=H*a*u*u*(3-2*u);ctx.drawImage(s.canvas,0,j*sh/n,sw,sh/n,x0+dx,y0+j*hh/n,ww,hh/n);}
   canvas.dataset.r161BossIdle='active';canvas.dataset.r161BossIdlePhase=a.toFixed(5);
  }
  for(const {s,i,offset} of raw.slice().reverse()){const px=x+offset*H;shadow(px,y+H*.01,(i===1?.47:.32)*H,(i===1?.088:.09)*H);put(s,px,y-(i===1&&airborne?H*.218:0),i);if(i===1){const py=y-(airborne?H*.218:0);motherTarget={left:px+s.minX*H,right:px+(s.minX+s.w)*H,top:py+s.minY*H,bottom:py+(s.minY+s.h)*H};canvas.dataset.r145MotherBounds=JSON.stringify(motherTarget);}if(i===0)lastTarget={x:px+(s.minX+s.w*.5)*H,y:y+(s.minY+s.h*.5)*H,width:Math.max(44,s.w*H),height:Math.max(44,s.h*H+12)};}
  canvas.dataset.r107Models=String(raw.length);canvas.dataset.r107GroupCenter=String(layout.x/w);canvas.dataset.r107GroupWidth=String((hi-lo)*H/w);canvas.dataset.r107Ground=airborne?'airborne':'grounded';canvas.dataset.r143Front=String(sprites[1]?.front??0);canvas.dataset.r143ActorScale=String(H);canvas.dataset.r144Proportions=JSON.stringify({boss:sprites[0]?{width:sprites[0].w*H,height:sprites[0].h*H}:null,mother:sprites[1]?{width:sprites[1].w*H,height:sprites[1].h*H}:null});
  canvas.dataset.rendered='true';canvas.dataset.encounterRenderer='software-glb';
 }
 function resize(width,height,px,placement){if(disposed||!width||!height)return;w=width;h=height;ratio=regionalHd?Math.min(2.4,2304/Math.max(width,height),Math.max(1,px,devicePixelRatio||1)):Math.min(1.6,Math.max(1,px));canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);layout=placement??{x:width*.5,y:height*.64,height:Math.min(width*.30,height*.17,165)};draw();}
 function bossTarget(){return lastTarget;}
 installMotherDrag?.(canvas,signal,()=>motherTarget,delta=>{
  angle+=delta;canvas.dataset.r145Yaw=String(angle);
  if(regionalHd){
   clearTimeout(settle);settle=setTimeout(()=>{if(!disposed)queueMother(880);},185);
   // Aim for the actual projected device footprint; keep full source
   // texture sampling, use 360–500px while dragging and 880px when still.
   const projected=Math.max((motherTarget?.right??0)-(motherTarget?.left??0),(motherTarget?.bottom??0)-(motherTarget?.top??0));
   const preview=Math.round(Math.min(500,Math.max(360,projected*ratio*1.1)));
   queueMother(preview);return;
  }
  if(queued)return;
  queued=setTimeout(()=>{queued=0;if(!disposed&&scenes[1]){sprites[1]=bake(scenes[1],{Box3,Vector3},true,files[1],!files[0],angle);draw();}},55);
 },()=>visible&&!disposed&&!canvas.closest('[hidden]'));
 return Object.freeze({resize,visible(on){if(visible!==on||on&&!idleFrame){visible=on;setIdle(on);}draw();},dispose(){abort();signal.removeEventListener('abort',abort);},bossTarget});
}

