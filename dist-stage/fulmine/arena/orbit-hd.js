// Authored cylindrical panorama. All architecture is an illustrated HD asset;
// this module only projects the continuous scene as the player turns.
const wrap=(n,len)=>((n%len)+len)%len;
const gates=[.123,.3745,.623,.877];
const gateLongitude=position=>{
 const n=Math.floor(position),f=position-n,i=wrap(n,4),j=wrap(n+1,4);
 const from=gates[i],to=gates[j]+(j===0?1:0);
 return wrap(from+(to-from)*f,1);
};
export async function nativeOrbit(canvas,base){
 const pull=async file=>{const im=new Image();im.src=new URL(file,base).href;await im.decode();return im;};
 const [restored,ruin]=await Promise.all([pull('voltillery-panorama-ok-hd.webp'),pull('voltillery-panorama-rovina-hd.webp')]);
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas arena non disponibile');
 const drawWrapped=(im,sx,sy,sw,sh,dx,dy,dw,dh)=>{
  sx=wrap(sx,im.width);
  const a=Math.min(sw,im.width-sx),xw=dw*a/sw;
  if(a>0)ctx.drawImage(im,sx,sy,a,sh,dx,dy,xw,dh);
  if(a<sw)ctx.drawImage(im,0,sy,sw-a,sh,dx+xw,dy,dw-xw,dh);
 };
 return (position,phase='prima')=>{
  const w=canvas.width,h=canvas.height;
  if(!w||!h)return;
  const im=phase==='aperta'?restored:ruin;
  const middle=gateLongitude(position)*im.width;
  const angularScale=im.width/(Math.PI*2);
  const focal=h*angularScale/im.height;
  const step=Math.max(2,Math.round(w/330));
  const horizon=.51*im.height;
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let x=0;x<w;x+=step){
   const end=Math.min(w,x+step),thetaA=Math.atan((x-w/2)/focal),thetaB=Math.atan((end-w/2)/focal);
   const cx=Math.cos((thetaA+thetaB)/2),sy=horizon*(1-cx),sh=im.height*cx;
   const sourceX=middle+thetaA*angularScale,span=Math.max(.001,(thetaB-thetaA)*angularScale);
   drawWrapped(im,sourceX,sy,span,sh,x,0,end-x,h);
  }
  canvas.parentElement.style.setProperty('--vista',String(wrap(position/4+.5,1)-.5));
 };
}
