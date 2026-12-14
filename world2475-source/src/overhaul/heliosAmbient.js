import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// This layer contains only the architecture in front of the painted relief.
// It is rendered to a depth texture when the static colour cache is refreshed.
const STATIC_DEPTH_LAYER=2;
const plantFlex={shrub:.017,sapling:.033,ivy:.013};

function collectFoliage(mesh,batches){
  const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
  geometry.computeBoundingBox();
  const box=geometry.boundingBox,position=geometry.attributes.position;
  const weight=new Float32Array(position.count);
  const amplitude=plantFlex[mesh.userData.ambient]*mesh.parent.getWorldScale(new T.Vector3()).y;
  for(let i=0;i<weight.length;i++){
    const h=(position.getY(i)-box.min.y)/Math.max(.00001,box.max.y-box.min.y);
    weight[i]=h*h*amplitude;
  }
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry.setAttribute('bend',new T.BufferAttribute(weight,1));
  const material=mesh.material;
  const key=material.map?material.uuid:material.color.getHexString()+'/'+material.metalness+'/'+material.roughness;
  if(!batches.has(key)) batches.set(key,{material,geometries:[]});
  batches.get(key).geometries.push(geometry);
}

function addFoliage(scene,batches,clock){
  for(const {material,geometries} of batches.values()){
    const geometry=mergeGeometries(geometries,false);
    geometries.forEach(g=>g.dispose());
    const leaves=material.clone();
    leaves.onBeforeCompile=shader=>{
      shader.uniforms.breezeTime=clock;
      shader.vertexShader='uniform float breezeTime; attribute float bend;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float phase=position.x*.67+position.z*.23;
        float gust=sin(breezeTime*1.47-phase)+.37*sin(breezeTime*2.6-phase*1.83);
        transformed.x+=bend*gust*(.78+.22*sin(breezeTime*.52-phase*.36));
        transformed.z+=bend*.38*sin(breezeTime*1.73+phase);
      `);
    };
    const mesh=new T.Mesh(geometry,leaves);mesh.receiveShadow=true;scene.add(mesh);
  }
}

export function createAmbientMotion(baseScene,roots,scene,clock){
  scene.environment=baseScene.environment;scene.environmentIntensity=baseScene.environmentIntensity;
  for(const light of baseScene.children.filter(o=>o.isLight)){
    const copy=light.clone();if(light.shadow)copy.shadow=light.shadow;scene.add(copy);
  }
  const moving=[],batches=new Map();
  function visit(object){
    const kind=object.userData.ambient;
    if(kind){
      if(Object.hasOwn(plantFlex,kind))collectFoliage(object,batches);
      else {
        const pivot=new T.Group();pivot.matrixAutoUpdate=false;pivot.matrix.copy(object.parent.matrixWorld);
        const live=object.clone(true);live.traverse(o=>{o.castShadow=false;if(o.isLineSegments)o.visible=false;});
        pivot.add(live);scene.add(pivot);
        moving.push({object,live,kind,start:object.rotation.clone(),phase:object.matrixWorld.elements[12]*.67+object.matrixWorld.elements[14]*.23});
      }
      object.visible=false;
      return;
    }
    if(object.isMesh)object.layers.enable(STATIC_DEPTH_LAYER);
    object.children.forEach(visit);
  }
  for(const root of roots){root.updateMatrixWorld(true);visit(root);}
  addFoliage(scene,batches,clock);
  return t=>{
    for(const {object,live,kind,start,phase} of moving){
      const r=live.rotation;
      switch(kind){
        case 'pennant':r.x=start.x+.095*Math.sin(phase-t*1.47)+.042*Math.sin(t*2.6-phase*1.83);r.z=start.z+.024*Math.sin(t*1.73+phase);break;
        case 'fountainCrystal':
        case 'commandCrystal':live.material.emissiveIntensity=.55+.11*Math.sin(t*1.38+phase);break;
      }
      // Raycasts still use the original building and its original site id.
      object.rotation.copy(r);
    }
  };
}

export function staticDepthCapture(renderer,baseScene,camera){
  const depthMaterial=new T.MeshBasicMaterial({colorWrite:false});
  let target;
  return (width,height)=>{
    if(!target||target.width!==width||target.height!==height){
      target?.dispose();
      target=new T.WebGLRenderTarget(width,height,{format:T.RedFormat,depthTexture:new T.DepthTexture(width,height,T.UnsignedIntType),stencilBuffer:false});
    }
    const layer=camera.layers.mask,override=baseScene.overrideMaterial,rt=renderer.getRenderTarget(),autoshadow=renderer.shadowMap.autoUpdate;
    try {
      camera.layers.set(STATIC_DEPTH_LAYER);baseScene.overrideMaterial=depthMaterial;renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(target);renderer.render(baseScene,camera);
    }finally{renderer.setRenderTarget(rt);renderer.shadowMap.autoUpdate=autoshadow;baseScene.overrideMaterial=override;camera.layers.mask=layer;}
    return target.depthTexture;
  };
}

// Composite the unmodified colour and depth before rendering the live geometry.
export const backdropShader = `uniform sampler2D frame, opaqueDepth;
uniform vec4 meadow[3]; uniform float breeze;
varying vec2 vUv;
void main(){
  gl_FragDepth=texture2D(opaqueDepth,vUv).x;
  vec4 base=texture2D(frame,vUv);
  float mask=0.;
  for(int i=0;i<3;i++){
    vec2 q=(vUv-meadow[i].xy)/meadow[i].zw;
    mask=max(mask,1.-smoothstep(.28,1.,dot(q,q)));
  }
  float green=smoothstep(.006,.060,base.g-base.r*.91)*smoothstep(.02,.15,base.g-base.b);
  if(mask*green>.001 && gl_FragDepth>.99999){
    float sway=sin(breeze*1.9+vUv.x*92.)+.33*sin(breeze*3.1+vUv.y*116.);
    vec2 wind=vec2(sway,sway*.24)*mask*green*meadow[0].z*.016;
    base=texture2D(frame,vUv+wind);
  }
  gl_FragColor=base;
}`;
