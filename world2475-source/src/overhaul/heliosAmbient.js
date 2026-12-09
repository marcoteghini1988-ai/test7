import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// This layer contains only the architecture in front of the painted relief.
// It is rendered to a depth texture when the static colour cache is refreshed.
const STATIC_DEPTH_LAYER=2;
const plantFlex={shrub:.058,sapling:.115,ivy:.054};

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
        transformed.x+=bend*gust;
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
        case 'fountainEast':r.y=start.y+t*.64;r.x=start.x+.12*Math.sin(t*.53);break;
        case 'fountainWest':r.y=start.y-t*.43;r.x=start.x+.14*Math.sin(t*.41);break;
        case 'commandHalo':r.y=start.y+t*.29;r.z=start.z+.085*Math.sin(t*.42);break;
        case 'commandCrest':r.z=start.z-t*.45;r.y=start.y+.39*Math.sin(t*.61);break;
        case 'commandBand':r.z=start.z+t*.19;break;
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

// Coordinates are top-down in the original painting and in the portrait camera.
// Supply the existing terrain rows, so roots stay registered on every screen size.
export function windBackdropShader(rows){
  const points=rows.map(([y,s])=>[Number(y).toFixed(6),Number(s).toFixed(6)]);
  const remap=points.slice(1).map(([endY,endS],i)=>{
    const [y,s]=points[i];return `if(v<=${endY})return mix(${s},${endS},(v-${y})/(${endY}-${y}));`;
  }).join('\n');
  return `uniform sampler2D frame, opaqueDepth, valleyMap, windMask;
    uniform float time;varying vec2 vUv;
    float sourceY(float v){${remap}return 1.;}
    vec3 displayColor(vec3 c){return sRGBTransferOETF(vec4(c,1.)).rgb;}
    void main(){
      vec4 base=texture2D(frame,vUv);
      float depth=texture2D(opaqueDepth,vUv).x;
      gl_FragDepth=depth;
      if(depth>=.999999){
        vec2 st=vec2(vUv.x,1.-sourceY(1.-vUv.y));
        vec3 mask=texture2D(windMask,st).rgb;
        if(max(mask.r,max(mask.g,mask.b))>.016){
          vec2 p=vec2(st.x,1.-st.y);
          float gust=sin(time*1.47-p.x*12.-p.y*7.)+.38*sin(time*2.6-p.x*20.-p.y*9.);
          float fine=sin(time*3.1+p.x*139.+p.y*57.);
          float branch=mask.r*4.1,flower=mask.g*2.45,grass=mask.b*1.75;
          float lean=gust*(branch+flower+grass)+fine*(flower*.30+grass*.40);
          float lift=sin(time*1.73+p.x*10.-p.y*4.)*(branch*.28+flower*.20)+fine*grass*.15;
          vec2 shift=vec2(-lean/941.,lift/1672.);
          vec3 before=displayColor(texture2D(valleyMap,st).rgb);
          vec3 after=displayColor(texture2D(valleyMap,st+shift).rgb);
          base.rgb+=after-before;
        }
      }
      gl_FragColor=base;
    }`;
}

