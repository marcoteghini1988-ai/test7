import * as T from 'three';
export {T};
export function mat(color,roughness=.85,metalness=0,emissive=0x000000){
 const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:.75});
 if(roughness>.74){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSurface=position;');
   shader.fragmentShader='varying vec3 vSurface;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grit=fract(sin(dot(floor(vSurface*64.0),vec3(12.9898,78.233,39.425)))*43758.5453); diffuseColor.rgb*=0.91+grit*.13+.04*sin(vSurface.y*21.0+sin(vSurface.x*9.0));');
  };
 }
 return m;
}
export const stone=mat(0x9a9c92), light=mat(0xc5c2ad), slate=mat(0x3c5056), dark=mat(0x242f32), metal=mat(0x667981,.44,.56), copper=mat(0xa06642,.49,.5), glass=mat(0x417c8e,.37,.31,0x0d3344), lamp=mat(0xa4dbdc,.35,.15,0x49b8cf);
export function mesh(g,m,p,x=0,y=0,z=0){const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a}
export const box=(p,m,w,h,d,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
export const cyl=(p,m,rt,rb,h,x,y,z,n=32)=>mesh(new T.CylinderGeometry(rt,rb,h,n),m,p,x,y,z);
export function rail(p,m,a,b,r=.06){const u=new T.Vector3(...a),v=new T.Vector3(...b),c=u.clone().lerp(v,.5),o=cyl(p,m,r,r,u.distanceTo(v),c.x,c.y,c.z,8);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return o}
export function stairs(p,w,n,z){for(let i=0;i<n;i++)box(p,i%2?stone:light,w,.13*(i+1),.43,0,.065*(i+1),z-i*.37)}
export function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
export function contact(p,r,rz=1){const data=new Uint8Array(64*64*4);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=4*(y*64+x),a=Math.max(0,1-Math.hypot((x-31.5)/32,(y-31.5)/32));data.set([22,28,21,Math.floor(a*a*190)],i)}const t=new T.DataTexture(data,64,64);t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(2*r,2*r*rz),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.y=.045;p.add(m)}
