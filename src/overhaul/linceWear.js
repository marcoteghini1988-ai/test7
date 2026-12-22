// Only editions reviewed with their own TO3D mesh belong here.
export function linceWear(kind,id,rarity,hp,maxHp){
 if(kind!=='mother'||id!=='C01'||!['Comune','Rara','Epica','Leggendaria'].includes(rarity)||!Number.isFinite(hp))return null;
 if(hp<=0)return 1;
 if(!Number.isFinite(maxHp)||maxHp<=0)return 0;
 return Math.min(.999999,Math.max(0,1-hp/maxHp));
}

// Coordinates in the original mesh, independent of camera, viewport and UV seams.
const marks=`
if(uWear>0.0){
 vec3 p=vHull;
 float n=sin(p.x*38.+sin(p.y*53.))*cos(p.y*30.+sin(p.z*44.));
 float grit=fract(sin(dot(floor(p*170.),vec3(12.9898,78.233,37.719)))*43758.5453);
 float edge=n*.028+(grit-.5)*.058;
 float a=length((p.xy-vec2(.73,.66))*vec2(1.,1.24))+edge;
 float b=length(p.xy-vec2(.25,.33))-edge;
 float c=length(p.xy-vec2(.34,.82))+edge;
 float d=min(a,min(b+.08,c+.13));
 float radius=.045+.37*uWear;
 float scar=1.-smoothstep(radius*.32,radius,d);
 float scratch=1.-smoothstep(.02,.20,abs(sin((p.y-.72*p.x)*107.+n*.6)));
 float scrape=scar*scratch*step(.3,grit);
 diffuseColor.rgb*=1.-scar*min(.88,uWear*1.32)*(.86+.14*grit);
 diffuseColor.rgb+=vec3(.38,.32,.23)*scrape*min(1.,uWear*6.)*(1.-uWear);
 if(uWear>=1.)diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*.83;
 else diffuseColor.rgb+=vec3(1.,.145,.008)*smoothstep(.49,.8,uWear)*scar*step(.965,grit)*.55;
}
`;

// The GLTF cache shares textures and materials between both fighters.
// Own only our per-fighter material copies. Never dispose shared maps.
export function createLinceWear(group,side){
 const materials=[],uniform={value:0};
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const geometry=mesh.geometry;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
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
    m.color.r*=1-wear*.66;m.color.g*=1-wear*.7;m.color.b*=1-wear*.74;
    m.roughness=base.roughness+(1-base.roughness)*wear;
    m.metalness=base.metalness*(1-wear);
   }
  },
  smoke(ctx,t,span,reduced){
   const wear=uniform.value;
   if(wear<.75||wear===1)return;
   const {width,height}=ctx.canvas;
   ctx.save();
   ctx.translate(width/2+(side==='enemy'?1:-1)*span*.23,height/2-span*.11);
   ctx.scale(span,span);
   for(let i=0;i<7;i++){
    const u=((reduced?0:t*.48)+i/7)%1,x=.045*Math.sin(i*5+u*4)*u,y=-u*.29;
    const cloud=ctx.createRadialGradient(x,y,0,x,y,.04+u*.09);
    cloud.addColorStop(0,'rgba(37,31,29,'+(.72*(1-u))+')');
    cloud.addColorStop(1,'rgba(78,74,70,0)');
    ctx.fillStyle=cloud;ctx.fillRect(x-.14,y-.14,.28,.28);
   }
   if(!reduced)for(let i=0;i<4;i++){
    const u=(t*1.35+i*.27)%1;
    ctx.fillStyle='rgba(255,174,60,'+(1-u)+')';
    ctx.fillRect(u*Math.sin(i*12+1)*.09,-u*.16,.009,.018);
   }
   ctx.restore();
  },
  dispose(){for(const [m] of materials)m.dispose();}
 };
}
