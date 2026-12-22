import {Box3, Vector3} from 'three';
// Vespa is a single, shallow winged hull. Vary damage in X/Z, the broad surface,
// and avoid making the iridescent wing panels indistinguishable until destruction.
export function vespaWear(kind,id,rarity,hp,maxHp){
 if(kind!=='mother'||id!=='C02'||!['Comune','Rara','Epica','Leggendaria'].includes(rarity)||!Number.isFinite(hp))return null;
 if(hp<=0)return 1;
 return Number.isFinite(maxHp)&&maxHp>0?Math.min(.999999,Math.max(0,1-hp/maxHp)):0;
}
const marks=`
if(uWear>0.0){
 vec3 p=vHull;
 vec2 q=p.xz;
 float n=sin(q.x*51.+sin(q.y*44.))*cos(q.y*38.+sin(q.x*37.));
 float grit=fract(sin(dot(floor(p*180.),vec3(12.9898,78.233,37.719)))*43758.5453);
 float edge=n*.020+(grit-.5)*.032;
 float a=length((q-vec2(.55,.57))*vec2(1.25,1.0))+edge;
 float b=length((q-vec2(.39,.75))*vec2(1.05,1.35))-edge;
 float c=length((q-vec2(.74,.37))*vec2(1.35,1.1))+edge;
 float d=min(a,min(b+.055,c+.10));
 float radius=.075+.34*uWear;
 float scar=1.-smoothstep(radius*.28,radius,d);
 float scratch=1.-smoothstep(.025,.17,abs(sin((q.y-.72*q.x)*117.+n*.42)));
 float scrape=scar*scratch*step(.23,grit);
 diffuseColor.rgb*=1.-scar*min(.89,.12+uWear*1.42)*(.79+.21*grit);
 diffuseColor.rgb+=vec3(.68,.53,.42)*scrape*min(1.,uWear*4.)*(1.-uWear);
 if(uWear>=1.) diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*.68;
 else diffuseColor.rgb+=vec3(1.,.17,.03)*smoothstep(.5,.8,uWear)*scar*step(.985,grit)*.35;
}
`;
export function createVespaWear(group){
 const materials=[],uniform={value:0},bounds=new Box3(),anchor=new Vector3();
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  const {min,max}=mesh.geometry.boundingBox;
  const extent=max.clone().sub(min).clampScalar(.0001,Infinity);
  function copy(original){
   const m=original.clone();
   materials.push([m,original]);
   m.onBeforeCompile=shader=>{
    shader.uniforms.uWear=uniform;
    shader.uniforms.uOrigin={value:min};
    shader.uniforms.uExtent={value:extent};
    shader.vertexShader='varying vec3 vHull; uniform vec3 uOrigin,uExtent;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHull=(position-uOrigin)/uExtent;');
    shader.fragmentShader='varying vec3 vHull; uniform float uWear;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+marks);
   };
   return m;
  }
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material);
 });
 return {
  update(wear){
   if(uniform.value===wear)return;
   uniform.value=wear;
   for(const [m,base] of materials){
    m.color.copy(base.color);
    const fade=wear===1?.60:.42*wear;
    m.color.r*=1-fade*.93;m.color.g*=1-fade;m.color.b*=1-fade*1.02;
    m.roughness=base.roughness+(1-base.roughness)*wear*.60;
    m.metalness=base.metalness*(1-wear*.80);
   }
  },
  smoke(ctx,t,span,reduced,camera){
   const wear=uniform.value;
   t=Math.max(0,t);
   if(wear<.75||wear===1||!camera)return;
   bounds.setFromObject(group);bounds.getCenter(anchor);
   // Center of the main body, immediately above the upper shell, projected
   // through the actual battle camera. Smoke never uses a fixed screen offset.
   anchor.y=bounds.min.y+(bounds.max.y-bounds.min.y)*.86;
   anchor.project(camera);
   const {width,height}=ctx.canvas;
   const sx=(anchor.x*.5+.5)*width,sy=(-anchor.y*.5+.5)*height;
   if(!Number.isFinite(sx+sy))return;
   ctx.save();ctx.translate(sx,sy);ctx.scale(span,span);
   for(let i=0;i<7;i++){
    const u=((reduced?0:t*.42)+i/7)%1,x=.025*Math.sin(i*5+u*4)*u,y=-u*.18;
    const cloud=ctx.createRadialGradient(x,y,0,x,y,.016+u*.046);
    cloud.addColorStop(0,'rgba(72,63,59,'+(.78*(1-u))+')');
    cloud.addColorStop(1,'rgba(119,106,100,0)');
    ctx.fillStyle=cloud;ctx.fillRect(x-.07,y-.07,.14,.14);
   }
   if(!reduced)for(let i=0;i<4;i++){
    const u=(t*1.35+i*.27)%1;
    ctx.fillStyle='rgba(255,174,60,'+(1-u)+')';
    ctx.fillRect(u*Math.sin(i*12+1)*.04,-u*.07,.003,.006);
   }
   ctx.restore();
  },
  dispose(){for(const [m] of materials)m.dispose();}
 };
}
