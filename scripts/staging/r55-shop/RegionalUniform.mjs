// Runtime garment material for the existing R51 articulated clerk. Shape, pose,
// skin, hair and idle timing remain the native frames. Only the opaque terracotta
// jacket fabric changes, using the same colorimetric material test for each pose.
export const uniforms=Object.freeze({
 fulmine:[76,110,160],luce:[190,154,79],acqua:[58,132,129],ombra:[119,79,148],
 metallo:[106,123,136],ghiaccio:[121,167,196],vento:[96,146,108],
 fuoco:[183,82,42],terra:[154,119,63],gravita:[112,87,164]
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function paintRegionalUniform(canvas,city){
 const target=uniforms[city];if(!target)return;
 const ctx=canvas.getContext('2d');const w=canvas.width,h=canvas.height;
 // Crop the garment region to avoid touching the face and the lower trousers.
 const top=Math.round(h*.198),height=Math.round(h*.35);
 const im=ctx.getImageData(0,top,w,height),d=im.data;
 const tl=(.2126*target[0]+.7152*target[1]+.0722*target[2])/110;
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],a=d[i+3];
  if(a<96||r-g<28||r<g*1.56||g<b*1.12)continue;
  // Saturated rust fabric has stronger red-to-green contrast than skin.
  const blend=clamp((r-g-28)/20)*clamp((r/Math.max(1,g)-1.56)/.24)*.88;
  const lum=.2126*r+.7152*g+.0722*b;
  const scale=lum/Math.max(1,110*tl);
  for(let k=0;k<3;k++)d[i+k]=Math.round(d[i+k]*(1-blend)+clamp(target[k]*scale,0,255)*blend);
 }
 ctx.putImageData(im,0,top);
}
