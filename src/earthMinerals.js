export const mineralAtlasUrl=new URL('./earthMineralsAtlas.png',import.meta.url).href;
const rows={flint:0,ram:1,shell:2,sirio:3,basalt:4,slate:5,quartz:6,dust:7};
let atlas;
export function mineralAtlas(){
  if(!atlas&&typeof Image!=='undefined'){atlas=new Image();atlas.src=mineralAtlasUrl;}
  return atlas;
}
export const clip=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
export const smooth=t=>(t=clip(t))*t*(3-2*t);
export const lerp=(a,b,t)=>a+(b-a)*t;
export const noise=i=>{const f=Math.sin(i*78.233+18.13)*43758.5453;return f-Math.floor(f);};
export const tau=Math.PI*2;
export const heading=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;
export function travel(from,to,t,bend=0,lift=0){
  const arch=Math.sin(Math.PI*t);
  return {x:lerp(from.x,to.x,t)+bend*arch,y:lerp(from.y,to.y,t)-lift*arch};
}
export function sprite(ctx,rock,x,y,size,frame=0,rotation=0,width=1,height=1,opacity=1){
  const img=mineralAtlas();
  if(!img?.naturalWidth||opacity<=0||size<=0)return;
  const cell=img.naturalWidth/8,col=((Math.floor(frame)%8)+8)%8;
  ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha*=clip(opacity);
  ctx.drawImage(img,col*cell,rows[rock]*cell,cell,cell,-size*width/2,-size*height/2,size*width,size*height);
  ctx.restore();
}
export function shape(ctx,points,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
  ctx.closePath();ctx.fill();
}
export function shadow(ctx,x,y,r,squash=.27,opacity=.55){
  ctx.save();ctx.translate(x,y);ctx.scale(1,squash);const g=ctx.createRadialGradient(0,0,r*.1,0,0,r);
  g.addColorStop(0,'rgba(11,8,7,'+opacity+')');g.addColorStop(1,'rgba(15,9,7,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
}
export function crater(ctx,p,r,age,seed=5){
  const alpha=clip(age*8)*(1-smooth((age-.72)/.28));if(alpha<=0)return;
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(p.x,p.y);ctx.scale(1,.46);r*=.76+.24*smooth(age*9);
  const rim=Array.from({length:15},(_,i)=>{const a=i*tau/15,k=r*(.74+.28*noise(i+seed));return [Math.cos(a)*k,Math.sin(a)*k];});
  shape(ctx,rim,'#9b7955');shape(ctx,rim.map(([x,y])=>[x*.85,y*.79+2]),'#30251f');
  for(let i=0;i<rim.length;i++){const [x,y]=rim[i],[nx,ny]=rim[(i+1)%rim.length];
    shape(ctx,[[x,y],[nx,ny],[(x+nx)*.39,(y+ny)*.38+2]],y<0?'#5c4836':'#b39671');}
  ctx.restore();
}
export function rubble(ctx,p,age,type,count,radius,seed=0){
  if(age<0||age>=1)return;const fade=1-smooth((age-.65)/.35);
  for(let i=0;i<count;i++){
    const s=seed+13*i,a=noise(s)*tau,dist=radius*(.29+noise(s+1)*.86);
    const t=clip(age*(.86+.31*noise(s+2))),ground=1-(1-t)**2;
    const x=p.x+Math.cos(a)*dist*ground,y=p.y+Math.sin(a)*dist*.50*ground;
    const lift=(11+dist*.50)*Math.abs(Math.sin(t*Math.PI*1.35))*(1-t);
    sprite(ctx,type,x,y-lift,(7+12*noise(s+3))*(1-.28*t),noise(s+4)*8+t*7,a+t*2,1,1,fade);
  }
}
export function dust(ctx,p,age,r,n=5,seed=0){
  if(age<0||age>=1)return;
  for(let i=0;i<n;i++){const a=noise(i+seed)*tau,rise=(6+noise(i+seed+8)*12)*age;
    sprite(ctx,'dust',p.x+Math.cos(a)*r*.60*age,p.y+Math.sin(a)*r*.21*age-rise,
      r*(.55+age*.88),i+seed,a,.99,.7,Math.sin(age*Math.PI)**.72*.56);}
}
