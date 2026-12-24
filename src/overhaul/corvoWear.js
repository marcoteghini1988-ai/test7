import {Box3, Vector3} from 'three';
// Corvo is an upright, feathered dark-metal sculpture. Chipped edges must be
// lighter than the intact metal, with localized soot and a restrained final fade.
export function corvoWear(kind,id,rarity,hp,maxHp){
 if(kind!=='mother'||id!=='C03'||!['Comune','Rara','Epica','Leggendaria'].includes(rarity)||!Number.isFinite(hp))return null;
 if(hp<=0)return 1;
 return Number.isFinite(maxHp)&&maxHp>0?Math.min(.999999,Math.max(0,1-hp/maxHp)):0;
}
export function vortiluceWear(kind,id,rarity,hp,maxHp){return id==='E02'?corvoWear(kind,'C03',rarity,hp,maxHp):null;}
export function nefelarcaWear(kind,id,rarity,hp,maxHp){return id==='E01'?corvoWear(kind,'C03',rarity,hp,maxHp):null;}
export function falcoWear(kind,id,rarity,hp,maxHp){return id==='R01'?corvoWear(kind,'C03',rarity,hp,maxHp):null;}
const marks=`
if(uWear>0.0){
 vec3 p=vHull;
 vec2 q=p.xy;
 float n=sin(q.x*51.+sin(q.y*44.))*cos(q.y*38.+sin(q.x*37.));
 float grit=.5+.5*sin(p.x*71.+sin(p.y*59.))*cos(p.z*61.+p.y*47.);
 float edge=n*.017+(grit-.5)*.026;
 float a=length((q-vec2(.34,.58))*vec2(1.05,1.3))+edge;
 float b=length((q-vec2(.72,.40))*vec2(1.15,.85))-edge;
 float c=length((q-vec2(.5,.27))*vec2(1.3,1.1))+edge;
 float d=min(a,min(b+.035,c+.065));
 float radius=.07+.38*uWear;
 float scar=1.-smoothstep(radius*.20,radius,d);
 float rim=(1.-smoothstep(.0,.045,abs(d-radius*.60)))*scar;
 float scratch=1.-smoothstep(.03,.16,abs(sin((q.y-.58*q.x)*48.+n*.18)));
 float discontinuity=smoothstep(-.4,.4,sin(q.x*24.+q.y*25.+sin(p.z*18.)));
 float scrape=scar*scratch*discontinuity;
 diffuseColor.rgb*=1.-scar*min(.72,.10+uWear*.9)*(.74+.26*grit);
 diffuseColor.rgb+=vec3(.44,.42,.39)*(scrape*.84+rim*.21)*min(1.,uWear*4.)*(1.-uWear*.75);
 if(uWear>=1.) diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*.74;
 else diffuseColor.rgb+=vec3(1.,.31,.05)*smoothstep(.5,.8,uWear)*scar*step(.999,grit)*.25;
}
`;
export function createCorvoWear(group,{fadeEmission=false}={}){
 const materials=[],uniform={value:0},bounds=new Box3(),anchor=new Vector3();
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  const {min,max}=mesh.geometry.boundingBox;
  const extent=max.clone().sub(min).clampScalar(.0001,Infinity);
  function copy(original){
   const m=original.clone();
   materials.push([m,original]);
   m.customProgramCacheKey=()=> 'corvo-wear-v1';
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
    const fade=wear===1?.54:.19*wear;
    m.color.r*=1-fade*.93;m.color.g*=1-fade;m.color.b*=1-fade*1.02;
    m.roughness=base.roughness+(1-base.roughness)*wear*.60;
    m.metalness=base.metalness*(1-wear*.80);
    if(fadeEmission)m.emissiveIntensity=base.emissiveIntensity*(wear===1?0:1-wear*.7);
   }
  },
  smoke(ctx,t,span,reduced,camera){
   const wear=uniform.value;
   t=Math.max(0,t);
   if(wear<.75||wear===1||!camera)return;
   bounds.setFromObject(group);bounds.getCenter(anchor);
   // Center of the main body, immediately above the upper shell, projected
   // through the actual battle camera. Smoke never uses a fixed screen offset.
   anchor.y=bounds.min.y+(bounds.max.y-bounds.min.y)*.59;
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
