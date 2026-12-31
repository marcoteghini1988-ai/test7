/**
 * R251 — continuous spatial cable-car journey in Rimessa delle Pale, Vento.
 * All geometry references the original R168 artwork. The stations are
 * camera-projected, independent physical surfaces; the valley, support mast,
 * cables, facades, and cabin exist together in one world. There is one moving
 * perspective camera, constant focal length, and no blending of station photos.
 */
import * as THREE from '../../valigia3d/three/build/three.module.js';

const FOV=60, TAN=Math.tan(FOV*Math.PI/360), CY=.44, EYE=1.60;
const UPPER=0, UPPER_PORTAL=8.5, CAB_A=11.15, CAB_B=69.65, LOWER_PORTAL=73, LOWER=77.8;
const HALF_CAB=2.55, FLAT=.02;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const transition=(a,b,t)=>a+(b-a)*ease(t);
const v=(x,y,s)=>new THREE.Vector3(x,y,-s);

let preloaded,textureCache;
const loadImage=(name)=>new Promise((resolve,reject)=>{
  const img=new Image();img.decoding='async';img.onload=()=>resolve(img);
  img.onerror=()=>reject(new Error('R251 art not loaded: '+name));
  img.src=new URL('./arte/'+name+'.webp',import.meta.url).href;
});
export function preloadWindCable(){return preloaded??=(Promise.all(['r251-valley-clear','r251-tower','r251-refuge-facade','r251-rimessa-facade','r251-cliff-left','r251-cliff-right','r251-upper-empty','r251-upper-plinths'].map(loadImage)).catch(e=>{preloaded=null;throw e;}));}
function cropTexture(source,x,y,w,h){
  const c=document.createElement('canvas'),sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
  c.width=Math.min(896,Math.max(16,Math.round(sw*w)));c.height=Math.min(896,Math.max(16,Math.round(sh*h)));
  c.getContext('2d').drawImage(source,sw*x,sh*y,sw*w,sh*h,0,0,c.width,c.height);return c;
}
// A photographically textured rock continuation with its natural irregular
// silhouette; the cutout remains a rigid world-space depth plane. Keep
// original 2:3 dimensions and colour, never stretch a squared screenshot.
function rockContinuation(source){
  const c=cropTexture(source,.80,.78,.20,.22),g=c.getContext('2d');const w=c.width,h=c.height;
  g.globalCompositeOperation='destination-in';g.beginPath();const edge=[[.02,.08],[.16,.025],[.30,.025],[.41,0],[.54,.06],[.63,.085],[.72,.14],[.83,.11],[.93,.19],[1,.22],[1,1],[0,1],[.05,.84],[.02,.67],[.075,.54],[.035,.42],[.08,.29],[.015,.19]];for(let i=0;i<edge.length;i++){const [x,y]=edge[i];if(i)g.lineTo(x*w,y*h);else g.moveTo(x*w,y*h);}g.closePath();g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over';return c;
}
// Rectify the original trapezoid of the lower station's metallic walkway
// into a horizontal texture. The real hazard strips remain parallel once
// mapped on the physical deck, rather than acquiring a second perspective.
function rectifyWalkway(img){
  const sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height,c=document.createElement('canvas');c.width=640;c.height=384;const g=c.getContext('2d');
  for(let y=0;y<c.height;y++){const t=y/Math.max(1,c.height-1),sy=sh*(.807+.192*t),left=.185*(1-t),right=.815+.185*t;g.drawImage(img,sw*left,sy,sw*(right-left),Math.max(1,sh*.192/c.height),0,y,c.width,1);}
  return c;
}
function texture(img){
  const source=img;if(textureCache?.has(source))return textureCache.get(source);
  const max=1024, iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  if(Math.max(iw,ih)>max){const c=document.createElement('canvas');const scale=max/Math.max(iw,ih);c.width=Math.round(iw*scale);c.height=Math.round(ih*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);img=c;}
  const t=new THREE.CanvasTexture(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=1;
  t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;textureCache?.set(source,t);return t;
}
function textured(img,{alpha=false,side=THREE.DoubleSide}={}){
  return new THREE.MeshBasicMaterial({map:texture(img),side,alphaTest:alpha?.025:0,depthWrite:true,transparent:false});
}
function addQuad(group,verts,mat,uv=[[0,1],[1,1],[1,0],[0,0]]){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,mat);group.add(mesh);return mesh;
}
// Perspective reconstruction: every fragment samples the authored room photo
// using the fixed camera that originally observed it. All surface polygons
// line up exactly in that reference view, but have independent real depths.
function projectionMaterial(img,aspect,reference,alpha=false,fallback=null,floorHalf=0){
  return new THREE.ShaderMaterial({
    uniforms:{photo:{value:texture(img)},eye:{value:new THREE.Vector3(0,EYE,-reference)},a:{value:aspect},tanHalf:{value:TAN},principal:{value:CY},mask:{value:alpha?1:0},fill:{value:texture(fallback||img)},floorHalf:{value:floorHalf},referenceS:{value:reference}},
    side:THREE.DoubleSide,depthWrite:true,
    vertexShader:`
      varying vec3 worldPoint;varying vec2 meshUV;
      void main(){meshUV=uv;vec4 world=modelMatrix*vec4(position,1.); worldPoint=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}
    `,
    fragmentShader:`
      varying vec3 worldPoint;varying vec2 meshUV;uniform sampler2D photo,fill;uniform vec3 eye;uniform float a,tanHalf,principal,floorHalf,referenceS;uniform int mask;
      void main(){vec3 p=worldPoint-eye;float d=-p.z;
        float safeD=max(.01,d);vec2 uv=vec2(.5+p.x/(2.*safeD*tanHalf*a),1.-principal+p.y/(2.*safeD*tanHalf));
        bool outside=d<=.01||uv.x<-.002||uv.x>1.002||uv.y<-.002||uv.y>1.002;
        if(outside&&mask==1)discard;
        vec2 fillUV=fract(meshUV);
        if(floorHalf>.001){float fx=clamp(.5+worldPoint.x/(2.*floorHalf),0.,1.);float fz=clamp((-worldPoint.z-referenceS)/2.44,0.,1.);fillUV=vec2(fx,fz);}
        vec4 c=outside?texture2D(fill,fillUV):texture2D(photo,clamp(uv,vec2(0.),vec2(1.)));
        if(mask==1 && c.a<.025)discard;
        gl_FragColor=vec4(c.rgb,c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}
function roomPoint(aspect,ref,[u,w,d]){
  return v((u-.5)*2*d*TAN*aspect,EYE+(CY-w)*2*d*TAN,ref+d);
}
function projectedPoly(group,mat,aspect,reference,coords){
  return addQuad(group,coords.map(c=>roomPoint(aspect,reference,c)),mat);
}
function meshBox(group,mat,x,y,s,w,h,depth){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,depth),mat);o.position.copy(v(x,y,s));group.add(o);return o;
}
function planePhoto(group,mat,x,y,s,w,h,reverse=false){
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);o.position.copy(v(x,y,s));
  if(reverse)o.rotation.y=Math.PI;group.add(o);return o;
}
function floorQuad(group,material,x0,x1,s0,s1,y=FLAT,repeat=1){
  return addQuad(group,[v(x0,y,s0),v(x1,y,s0),v(x1,y,s1),v(x0,y,s1)],material,[[0,0],[1,0],[1,repeat],[0,repeat]]);
}
function buildRoom(scene,snapshot,aspect,reference,portal,openPassage,art){
  const room=new THREE.Group();scene.add(room);
  const original=snapshot.r168Background||snapshot,photo=openPassage?art.upperEmpty:original;
  const wallFill=openPassage?cropTexture(original,.290,.435,.047,.12):cropTexture(original,.240,.425,.046,.09),floorFill=openPassage?cropTexture(original,.27,.87,.42,.12):rectifyWalkway(original),roofFill=cropTexture(original,.10,.08,.14,.12);
  const m=projectionMaterial(photo,aspect,reference,false,wallFill),floorM=projectionMaterial(photo,aspect,reference,false,floorFill,openPassage?0:2.44*TAN*aspect),roofM=projectionMaterial(photo,aspect,reference,false,roofFill);
  const [ul,ur,vt,vb]=portal,D=openPassage?UPPER_PORTAL-reference:9.1;
  const far=reference+D,near=reference-.12,yFloor=.018,yTop=EYE+CY*2*TAN*D+.16,half=(.5+.04)*2*TAN*aspect*D;
  // The actual hall is a solid rectilinear space (not four billboard strips).
  // Inverse scene projection onto real floor, walls, roof and far wall gives
  // the exact authored viewpoint at the reference pose, then genuine parallax.
  floorQuad(room,floorM,-half,half,near,far,yFloor);
  addQuad(room,[v(-half,yTop,near),v(-half,yTop,far),v(-half,yFloor,far),v(-half,yFloor,near)],m);
  addQuad(room,[v(half,yTop,far),v(half,yTop,near),v(half,yFloor,near),v(half,yFloor,far)],m);
  addQuad(room,[v(-half,yTop,near),v(half,yTop,near),v(half,yTop,far),v(-half,yTop,far)],roofM);
  const left=(ul-.5)*2*TAN*aspect*D,right=(ur-.5)*2*TAN*aspect*D,top=EYE+(CY-vt)*2*TAN*D,bottom=EYE+(CY-vb)*2*TAN*D;
  const panel=(l,r,b,t)=>addQuad(room,[v(l,t,far),v(r,t,far),v(r,b,far),v(l,b,far)],m);
  if(openPassage){panel(-half,left,yFloor,yTop);panel(right,half,yFloor,yTop);panel(left,right,top,yTop);panel(left,right,yFloor,bottom);}
  else panel(-half,half,yFloor,yTop);
  // Fixed three pedestal cutouts and the active chest canvases share the same
  // physical depth, so the chests cannot drift above their foundations.
  if(openPassage){const peg=projectionMaterial(art.upperPlinths,aspect,reference,true);projectedPoly(room,peg,aspect,reference,[[0,.625,4.52],[1,.625,4.52],[1,.746,4.52],[0,.746,4.52]]);}
  if(snapshot.r168Foreground){
    const fg=projectionMaterial(snapshot.r168Foreground,aspect,reference,true);
    const add=(l,r,t,b,d)=>projectedPoly(room,fg,aspect,reference,[[l,t,d],[r,t,d],[r,b,d],[l,b,d]]);
    if(openPassage){add(0,1,.41,.69,4.515);}else{add(0,1,.55,.80,4.65);add(.35,.65,.36,.56,6.45);}
  }
  // A real short access corridor enters the broad hall through a physical
  // doorway at its rear, invisible at the original forward-facing viewpoint.
  const metal=textured(cropTexture(original,.10,.08,.14,.12));
  const stone=textured(wallFill);
  const brass=textured(cropTexture(original,openPassage?.345:.287,openPassage?.46:.39,.012,.17));
  const flooring=textured(floorFill);flooring.map.wrapT=THREE.RepeatWrapping;
  const behind=reference-(openPassage?4.7:.72),at=near,accessHalf=Math.max(1.0,aspect*1.5),accessTop=Math.min(3.35,yTop);
  if(openPassage){
  floorQuad(room,flooring,-half,half,behind,at,yFloor-.012,2);
  addQuad(room,[v(-accessHalf,accessTop,behind),v(-accessHalf,accessTop,at),v(-accessHalf,yFloor,at),v(-accessHalf,yFloor,behind)],stone);
  addQuad(room,[v(accessHalf,accessTop,at),v(accessHalf,accessTop,behind),v(accessHalf,yFloor,behind),v(accessHalf,yFloor,at)],stone);
  addQuad(room,[v(-accessHalf,accessTop,behind),v(accessHalf,accessTop,behind),v(accessHalf,accessTop,at),v(-accessHalf,accessTop,at)],metal);
  // Repeated narrow structural uprights and a long baseboard use actual
  // metallic jamb textures rather than magnified cabinets stretched on walls.
  for(const sign of [-1,1]){
    meshBox(room,brass,sign*(accessHalf-.025),yFloor+.12,(behind+at)*.5,.04,.16,at-behind);
    for(let s=behind+.35;s<at-.2;s+=1.3){meshBox(room,brass,sign*(accessHalf-.03),(yFloor+accessTop)*.5,s,.055,accessTop-yFloor,.09);meshBox(room,brass,0,accessTop-.025,s,2*accessHalf,.085,.09);}
  }
  const jamb=textured(wallFill);
  for(const sign of [-1,1]){
    meshBox(room,jamb,sign*(accessHalf+.065),(yFloor+accessTop)/2,at,.15,accessTop-yFloor,.18);
    meshBox(room,metal,sign*(accessHalf+.09),(yFloor+accessTop)/2,at-.09,.045,accessTop-yFloor,.035);
  }
  meshBox(room,jamb,0,accessTop+.08,at,2*accessHalf+.30,.16,.17);
  meshBox(room,stone,0,yFloor-.045,at,2*accessHalf+.30,.07,.17);
  addQuad(room,[v(-accessHalf,accessTop,behind),v(accessHalf,accessTop,behind),v(accessHalf,yFloor,behind),v(-accessHalf,yFloor,behind)],stone);
  }
  return {room,photo:original,metal,stone,flooring,xNear:accessHalf,yFloor,yTop};
}
function landscape(scene,art,aspect){
  const normal=textured(art.clear), reversed=textured(art.clear);
  // A fixed far panorama in world space. As the cable car traverses the
  // canyon, nearby rock faces and bridge supports change position much
  // faster than this distant view. No image-to-image transition occurs.
  planePhoto(scene,normal,57,-45,430,480,750);
  planePhoto(scene,reversed,-57,-45,-350,480,750,true);
  const L=textured(art.left,{alpha:true}),R=textured(art.right,{alpha:true});
  // Grounded slopes are in their own 3D planes at different physical depths.
  // Their alpha sources were cut from the official route views, not painted.
  for(const [s,x,y,w,h,left] of [
    [14,-13,-13.7,23,34,true],[21,13,-13.0,22,32,false],
    [34,-12,-12.1,20,30,true],[40,13,-14,23,30,false],
    [56,-13,-14.5,25,36,true],[61,12,-13.2,22,31,false],
    [71,-18,-13.5,26,38,true],[73,16,-14.5,24,34,false]
  ]) planePhoto(scene,left?L:R,x,y,s,w,h);
  const mast=textured(art.tower,{alpha:true});
  // Real tower stands below the support cable and off the carriage's track;
  // the carriage passes its crosshead beside the mast, never through an image.
  const height=28,width=height*(art.tower.width/art.tower.height),centre=-6.1;
  planePhoto(scene,mast,centre,3.83-height/2,36,width,height);
  planePhoto(scene,mast,centre,3.83-height/2,36.58,width,height,true);
  const bronze=textured(cropTexture(art.tower,.44,.47,.12,.17));
  meshBox(scene,bronze,centre,-9.6,36.29,.34,24,.6);
  meshBox(scene,bronze,centre,3.15,36.29,5.75,.28,.66);
  // The authentic R168 stations are cut together with their attached rock
  // slopes, not detached from them. The slope continues in a second independent
  // depth plane which reaches far below the cable route. All rock pixels come
  // from the original alpine views; no artificial cone, tiled block or floating
  // foundation is generated.
  planePhoto(scene,R,5.6,-11.7,LOWER_PORTAL+2.3,18,29);
  planePhoto(scene,L,-5.6,-11.7,UPPER_PORTAL-2.3,18,29,true);
  const lowerFacade=textured(art.refuge,{alpha:true,side:THREE.FrontSide}),upperFacade=textured(art.rimessaFront,{alpha:true,side:THREE.FrontSide});
  const size=6.0,H=size*1.5;
  const lowerY=(1006/1536-.5)*H,upperY=(1036/1536-.5)*H;
  // The actual lower edge of each R168 stone/rock base continues downwards
  // as a separate, fixed depth layer. Its top is slightly overlapped by the
  // foreground facade; no horizontal crop edge floats over the ravine.
  const lowerBase=textured(rockContinuation(art.refuge),{alpha:true,side:THREE.FrontSide});
  const upperBase=textured(rockContinuation(art.rimessaFront),{alpha:true,side:THREE.FrontSide});
  const baseHeight=18,baseWidth=baseHeight*(.20*1024)/(.22*1536);
  planePhoto(scene,lowerBase,4.0,lowerY-H/2+.7-baseHeight/2,LOWER_PORTAL+.36,baseWidth,baseHeight);
  planePhoto(scene,upperBase,-4.0,upperY-H/2+.7-baseHeight/2,UPPER_PORTAL-.36,baseWidth,baseHeight,true);
  planePhoto(scene,lowerFacade,0,lowerY,LOWER_PORTAL,size,H);
  planePhoto(scene,upperFacade,0,upperY,UPPER_PORTAL,size,H,true);
  // Two visible steel cables follow one stationary 3-D route. They are
  // actual tubular geometry, not painted lines that grow with a photograph.
  const cableMat=new THREE.MeshBasicMaterial({color:0x5c4c3b});
  const stripeMat=new THREE.MeshBasicMaterial({color:0xc2a57a});
  for(const xi of [-.35,.35]){
    const points=Array.from({length:45},(_,i)=>{const s=UPPER_PORTAL+(LOWER_PORTAL-UPPER_PORTAL)*i/44; return v(xi,3.72+grade(s),s)});
    const path=new THREE.CatmullRomCurve3(points);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(path,100,.037,5,false),cableMat));
    const highlight=new THREE.CatmullRomCurve3(points.map(q=>q.clone().add(new THREE.Vector3(-.017,.017,0))));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(highlight,80,.010,3,false),stripeMat));
  }
}
function grade(s){const t=clamp((s-CAB_A)/(CAB_B-CAB_A));return -.66*Math.sin(Math.PI*t);}
function makeCabin(scene,cabin,aspect){
  // Repair the tiny low-alpha spots in the solid turquoise lower carriage
  // panels. Keep every original colour pixel and the true transparent window.
  const panel=document.createElement('canvas');panel.width=cabin.naturalWidth||cabin.width;panel.height=cabin.naturalHeight||cabin.height;const g=panel.getContext('2d',{willReadFrequently:true});g.drawImage(cabin,0,0);const im=g.getImageData(0,0,panel.width,panel.height);
  for(let y=Math.round(panel.height*.66);y<Math.round(panel.height*.81);y++)for(let x=Math.round(panel.width*.10);x<Math.round(panel.width*.90);x++)im.data[(y*panel.width+x)*4+3]=255;
  g.putImageData(im,0,0);cabin=panel;
  const group=new THREE.Group();scene.add(group);
  const H=2*HALF_CAB*TAN,W=H*aspect,yBase=EYE+(CY-1)*H;
  const mat=textured(cabin,{alpha:true});
  // Each end frame is physically partitioned into rigid pieces. Two center
  // rail leaves can slide along the frame while roof and posts hold shape.
  function end(reverse){
    const frame=new THREE.Group();frame.position.z=reverse?HALF_CAB:-HALF_CAB;
    if(reverse)frame.rotation.y=Math.PI;group.add(frame);
    const pieces=[];
    function slice(u0,v0,u1,v1,moves=0){
      const w=(u1-u0)*W,h=(v1-v0)*H;
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
      const uv=mesh.geometry.attributes.uv;
      uv.setXY(0,u0,1-v0);uv.setXY(1,u1,1-v0);uv.setXY(2,u0,1-v1);uv.setXY(3,u1,1-v1);
      mesh.position.x=(u0+u1-1)*W/2;mesh.position.y=yBase+H*(1-(v0+v1)/2);frame.add(mesh);
      if(moves)pieces.push({mesh,x:mesh.position.x,moves});
    }
    const a=.66,b=.81,side=.085;
    slice(0,0,1,a);slice(0,b,1,1);slice(0,a,side,b);slice(1-side,a,1,b);
    slice(side,a,.5,b,-1);slice(.5,a,1-side,b,1);
    return {set(open){for(const p of pieces)p.mesh.position.x=p.x+p.moves*W*.44*open;}};
  }
  const front=end(false),rear=end(true);
  const metal=textured(cropTexture(cabin,.47,.76,.02,.045));
  const trim=textured(cropTexture(cabin,.49,.665,.013,.09));
  const glass=new THREE.MeshBasicMaterial({color:0x508c9b,transparent:true,opacity:.08,side:THREE.DoubleSide,depthWrite:false});
  const floor=textured(cropTexture(cabin,.25,.84,.50,.15));floor.map.wrapT=THREE.RepeatWrapping;
  // Physical deck at the right altitude, side frames, ceiling ribs.
  addQuad(group,[new THREE.Vector3(-W/2,yBase,HALF_CAB),new THREE.Vector3(W/2,yBase,HALF_CAB),new THREE.Vector3(W/2,yBase,-HALF_CAB),new THREE.Vector3(-W/2,yBase,-HALF_CAB)],floor);
  for(const sign of [-1,1]){
    const x=sign*W/2;
    meshBox(group,metal,x,yBase+.08,0,.045,.15,2*HALF_CAB);
    meshBox(group,trim,x,yBase+.59,0,.035,.045,2*HALF_CAB);
    meshBox(group,metal,x,yBase+H-.08,0,.05,.13,2*HALF_CAB);
    for(const z of [-HALF_CAB,-.85,.85,HALF_CAB]) {
      const o=meshBox(group,trim,x,yBase+H*.5,-z,.055,H,.055);
    }
    addQuad(group,[new THREE.Vector3(x,yBase+.62,HALF_CAB),new THREE.Vector3(x,yBase+.62,-HALF_CAB),new THREE.Vector3(x,yBase+H-.1,-HALF_CAB),new THREE.Vector3(x,yBase+H-.1,HALF_CAB)],glass);
  }
  // Roof braces are physically in the foreground when walking in/out.
  for(const s of [-HALF_CAB,-1.7,0,1.7,HALF_CAB])meshBox(group,metal,0,yBase+H-.04,s,W,.07,.07);
  return {group,front,rear,yBase,W,H};
}
function deck(scene,room,cab,upper){
  const width=upper?Math.max(cab.W*.60,1.12):Math.max(cab.W*.51,.75),floor=room.flooring;
  const start=upper?UPPER_PORTAL-1.6:CAB_B+HALF_CAB-.15;
  const end=upper?UPPER_PORTAL+.4:LOWER-.12;
  floorQuad(scene,floor,-width,width,start,end,cab.yBase-.06,Math.max(1,(end-start)/2));
  const brass=textured(cropTexture(room.photo,.13,.48,.012,.12)),dark=room.stone,ivory=room.stone;
  meshBox(scene,ivory,0,cab.yBase-.22,(start+end)/2,width*2,.24,end-start);
  for(const sign of [-1,1]){
    meshBox(scene,dark,sign*width*.64,cab.yBase-.025,(start+end)/2,.035,.03,end-start);
    for(let s=start+.18;s<end;s+=1.02){
      meshBox(scene,brass,sign*width,cab.yBase+.39,s,.055,.82,.055);
    }
    meshBox(scene,brass,sign*width,cab.yBase+.78,(start+end)/2,.045,.055,end-start);
  }
}
function compactStatic(scene,cabin){
  scene.updateMatrixWorld(true);const batches=new Map();
  scene.traverse(o=>{if(!o.isMesh||o.material.transparent||Array.isArray(o.material))return;let p=o;while(p){if(p===cabin)return;p=p.parent;}if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o);});
  for(const [mat,meshes] of batches){if(meshes.length<2)continue;const pos=[],uv=[],norm=[];
    for(const mesh of meshes){const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);for(const n of g.attributes.position.array)pos.push(n);for(const n of g.attributes.uv.array)uv.push(n);for(const n of g.attributes.normal.array)norm.push(n);g.dispose();mesh.parent.remove(mesh);mesh.geometry.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));scene.add(new THREE.Mesh(g,mat));
  }
}
function dispose(scene,renderer){
  const mats=new Set(),texs=new Set();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const a=Array.isArray(o.material)?o.material:[o.material];for(const m of a)mats.add(m)}});
  for(const m of mats){if(m.map)texs.add(m.map);if(m.uniforms?.photo?.value)texs.add(m.uniforms.photo.value);if(m.uniforms?.fill?.value)texs.add(m.uniforms.fill.value);m.dispose();}
  for(const t of texs)t.dispose();renderer.dispose();
}
export async function rideWindCable({host,from,to,cabin,outbound,valid=()=>host.isConnected,onFinish,duration=10400,foley=window.__eclissiR82Local}){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){if(valid())onFinish?.();return true;}
  const imgs=await preloadWindCable();
  if(!valid())return false;
  textureCache=new WeakMap();
  const art={clear:imgs[0],tower:imgs[1],refuge:imgs[2],rimessaFront:imgs[3],left:imgs[4],right:imgs[5],upperEmpty:imgs[6],upperPlinths:imgs[7]};
  const size=host.getBoundingClientRect(),aspect=Math.max(1,size.width)/Math.max(1,size.height);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x779bb0);
  const cam=new THREE.PerspectiveCamera(FOV,aspect,.075,650);
  cam.projectionMatrix.elements[9]=CY*2-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const layer=document.createElement('div');layer.className='eclissi-journey-r7 wr-cable-r251';
  Object.assign(layer.style,{position:'absolute',inset:'0',overflow:'hidden',zIndex:'32',background:'#182a2e',pointerEvents:'auto',touchAction:'none'});
  layer.setAttribute('aria-hidden','true');
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1,window.devicePixelRatio||1));renderer.setSize(size.width,size.height,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
  Object.assign(renderer.domElement.style,{width:'100%',height:'100%',display:'block'});
  layer.append(renderer.domElement);
  const upper=buildRoom(scene,outbound?from:to,aspect,UPPER,[.34,.66,.35,.59],true,art);
  const lower=buildRoom(scene,outbound?to:from,aspect,LOWER,[.32,.68,.32,.57],false,art);
  landscape(scene,art,aspect);
  const cab=makeCabin(scene,cabin,aspect);deck(scene,upper,cab,true);deck(scene,lower,cab,false);compactStatic(scene,cab.group);
  // Slight yaw and a small sideways detour during the walk keep us off the
  // central pedestal. Within the cabin the camera is rigidly attached to it.
  function pose(t){
    let s,x=0,y=EYE,yaw=0,cabS=outbound?CAB_A:CAB_B,front=0,rear=0,phase,chain=false;
    if(outbound){
      if(t<.255){
        const q=t/.255;s=transition(UPPER,CAB_A,q);x=-.36*Math.pow(Math.sin(Math.PI*q),2);y+=.022*Math.sin(q*7*Math.PI)*Math.sin(Math.PI*q);
        rear=ease(q/.17)*(1-ease((q-.84)/.16));front=0;phase='board';yaw=-x*.045;
      }else if(t<.78){
        const q=(t-.255)/.525;cabS=transition(CAB_A,CAB_B,q);s=cabS;y=EYE+grade(cabS);phase='ride';chain=cabS>=35.8;
      }else if(t<.865){
        const q=(t-.78)/.085;cabS=CAB_B;s=cabS;front=ease(q);phase='dock';
      }else{
        const q=(t-.865)/.135;cabS=CAB_B;s=transition(CAB_B,LOWER,q);front=1;phase='exit';
        y+=.016*Math.sin(q*5*Math.PI)*Math.sin(q*Math.PI);
      }
    }else{
      // The refuge entrance is behind the static room view. Turn first,
      // walk forward into the same carriage, and traverse the same world
      // backwards. Turn around only after reaching the upper hall.
      const turn=.095,boardEnd=.31,dock=.77,exit=.84,turnEnd=.93;
      if(t<turn){s=LOWER;yaw=Math.PI*ease(t/turn);front=ease(t/turn);phase='board';}
      else if(t<boardEnd){const q=(t-turn)/(boardEnd-turn);s=transition(LOWER,CAB_B,q);yaw=Math.PI;front=1-ease((q-.84)/.16);phase='board';y+=.018*Math.sin(q*6*Math.PI)*Math.sin(q*Math.PI);}
      else if(t<dock){const q=(t-boardEnd)/(dock-boardEnd);cabS=transition(CAB_B,CAB_A,q);s=cabS;yaw=Math.PI;y=EYE+grade(cabS);phase='ride';chain=cabS<=36.5;}
      else if(t<exit){const q=(t-dock)/(exit-dock);cabS=CAB_A;s=cabS;yaw=Math.PI;rear=ease(q);phase='dock';}
      else if(t<turnEnd){const q=(t-exit)/(turnEnd-exit);cabS=CAB_A;s=transition(CAB_A,UPPER,q);yaw=Math.PI;x=-.34*Math.pow(Math.sin(Math.PI*q),2);rear=1;phase='exit';}
      else{cabS=CAB_A;s=UPPER;yaw=Math.PI*(1-ease((t-turnEnd)/(1-turnEnd)));rear=1-ease((t-turnEnd)/(1-turnEnd));phase='exit';}
    }
    cab.group.position.copy(v(0,grade(cabS),cabS));
    // Negligible sway is a rigid roll of the cabin and its camera, never
    // independent distortion of the image. Both come to rest at the stations.
    const roll=phase==='ride'?.008*Math.sin(s*.37)*Math.sin(Math.PI*clamp((s-CAB_A)/(CAB_B-CAB_A))):0;
    cab.group.rotation.z=roll;cab.front.set(front);cab.rear.set(rear);
    cam.position.copy(v(x,y,s));
    cam.rotation.set(0,yaw,roll,'YXZ');
    return {phase,chain,s};
  }
  let phase='',passed=false,elapsed=0,last=null,dead=false,raf=0;
  let finish;
  function cleanup(ok){
    if(dead)return;dead=true;cancelAnimationFrame(raf);
    delete host.dataset.rideProgress;delete host.dataset.ridePhase;delete host.dataset.rideWorldDistance;
    foley?.stop(host,'cable');layer.remove();dispose(scene,renderer);
    if(ok&&valid())onFinish?.();finish?.(ok);
  }
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cleanup(false)},{once:true});
  return new Promise(resolve=>{
    finish=resolve;
    function tick(now){
      try{
        if(dead)return;if(!valid()){cleanup(false);return}
        if(last!==null)elapsed+=Math.min(200,Math.max(0,now-last));last=now;
        const t=clamp(elapsed/(outbound?duration:duration+1700));
        const bounds=host.getBoundingClientRect();
        // Keep the field of view fixed. Size adjusts only with the viewport.
        if(renderer.domElement.clientWidth!==Math.round(bounds.width)||renderer.domElement.clientHeight!==Math.round(bounds.height))renderer.setSize(bounds.width,bounds.height,false);
        const p=pose(t);
        if(phase!==p.phase){phase=p.phase;
          if(phase==='board')foley?.play(host,'stairs',2.45,.32);
          else if(phase==='ride')foley?.play(host,'cable',duration*.60/1000,.56);
          else if(phase==='dock')foley?.play(host,'brake',.85,.44);
          else{foley?.stop(host,'cable');foley?.play(host,'stairs',duration*.135/1000,.28);}
        }
        if(!passed&&p.chain){passed=true;foley?.play(host,'chain',.30,.26);}
        renderer.render(scene,cam);
        host.dataset.ridePhase=p.phase;host.dataset.rideProgress=String(Math.round(t*100));host.dataset.rideWorldDistance=p.s.toFixed(3);
        if(!layer.isConnected)host.append(layer); // first complete frame, never a black flash
        if(t<1)raf=requestAnimationFrame(tick);else cleanup(true);
      }catch(e){console.warn('R251 continuous cable camera',e);cleanup(false)}
    }
    // Draw the first physical station frame before attaching the surface.
    raf=requestAnimationFrame(tick);
  });
}
