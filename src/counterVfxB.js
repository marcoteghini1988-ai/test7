// Presentation only. Optical sprites are baked from original 3D density fields;
// armor is an original four-piece Cycles render. Never infer secret game state.
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/counter-vfx/b/';
const urls=Object.fromEntries(['billows','vapor','darkmatter','lensing-disk','photonic-volume','forged-titanium','pressure-shear'].map(n=>[n,ROOT+n+'.webp']));
export const COUNTER_VFX_B_ASSETS=Object.freeze(Object.values(urls));
const TAU=Math.PI*2, clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n)), mix=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x), rand=(n,s=0)=>frac(Math.sin(n*127.17+s*53.69+5.32)*43758.5453);
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const pulse=(t)=>Math.sin(Math.PI*clamp(t));
const envelope=t=>ease(0,.1,t)*(1-ease(.75,1,t));
const image=(resources,name)=>resources.getImage(urls[name]);
function cells(c,im,cols,rows,frame,x,y,w,h,ang=0,alpha=1){
 if(!im||alpha<.004||w<.05||h<.05)return;
 const ww=im.width/cols,hh=im.height/rows,i=((Math.floor(frame)%(cols*rows))+cols*rows)%(cols*rows);
 c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);if(ang)c.rotate(ang);
 c.drawImage(im,(i%cols)*ww,Math.floor(i/cols)*hh,ww,hh,-w/2,-h/2,w,h);c.restore();
}
function bloom(c,x,y,rx,ry,rgb,intensity,add=true){
 if(intensity<=.002||rx<=.02||ry<=.02)return;
 c.save();if(add)c.globalCompositeOperation='screen';c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 for(const [p,a] of [[0,1],[.08,.72],[.25,.36],[.52,.12],[1,0]])g.addColorStop(p,'rgba('+rgb+','+clamp(a*intensity)+')');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function glint(c,x,y,ang,hot,len,alpha){
 c.save();c.translate(x,y);c.rotate(ang);bloom(c,0,0,len,1.4,hot,alpha);bloom(c,0,0,2.1,2.1,'250,249,230',alpha);c.restore();
}
const framed=(c,img,frame,x,y,w,h,a=0,o=1)=>cells(c,img,4,4,frame,x,y,w,h,a,o);
const puff=(c,img,i,x,y,w,h,r=0,a=1)=>cells(c,img,4,2,i,x,y,w,h,r,a);
function floorLight(c,x,y,w,h,color,amount){bloom(c,x,y+1,w,h,color,amount);}
const ticks=(e,t)=>Number.isFinite(e.elapsedMs)?e.elapsedMs/1000:t*(e.persistent?4.2:1.75);
const facing=g=>g.owner==='B'?-1:1;
function materialSpeck(c,x,y,r,a,angle,col){
 c.save();c.globalAlpha*=clamp(a);c.translate(x,y);c.rotate(angle);
 c.fillStyle=col;c.beginPath();c.moveTo(-r*.64,-r*.51);c.lineTo(r*.78,-r*.25);c.lineTo(r*.49,r*.48);c.lineTo(-r*.49,r*.4);c.closePath();c.fill();
 c.fillStyle='#b9cec9'; c.globalAlpha*=.60;c.fillRect(-.46*r,-.42*r,.92*r,.24*r);c.restore();
}
function wind(c,e,g,t,r){
 const side=facing(g),hit=e.phase==='prevent',cy=g.owner==='A'?424:218,xx=hit?g.ship.x:225;
 const drift=xx>240?-1:1,clock=ticks(e,t);let a=e.persistent?.4:envelope(t);
 if(e.phase==='release')a=1-ease(.06,.9,t);
 const press=image(r,'pressure-shear'),smoke=image(r,'billows');
 const cx=mix(225,xx,hit?.62:0), cy2=cy+side*15;
 const wid=hit?254:338,hei=hit?120:163;
 const idx=Math.floor(clock*17)%16;
 floorLight(c,cx,cy+18,158,24,'111,176,190',a*.47);
 framed(c,press,idx,cx,cy2,wid,hei,.042*-drift,a*.98);
 // The near and far sheets have their own parallax and shedding rate.
 for(let i=0;i<36;i++){
  const k=rand(i,11),life=frac(clock*(.44+k*.4)+rand(i,9)),v=rand(i,20);
  let u=(life-.5)*2;
  const px=cx+u*wid*.55*drift,py=cy2+(-Math.sin((life*.89+.04)*Math.PI)*(.16+.27*v)*hei+Math.sin(k*17+life*9)*7+(v-.43)*32)*side;
  const sz=(9+24*v)*(1+life*.35);puff(c,smoke,i,px,py,sz*(1.9+life),sz*.65,-drift*.13+Math.sin(life*6+k)*.24,a*pulse(life)**.62*(.13+.34*v));
 }
 // Sheared sand / torn moisture flecks traveling along curved air streamlines.
 for(let i=0;i<64;i++){
  const dep=rand(i,62),u=frac(clock*(.53+.47*dep)+rand(i,30));
  const lane=(rand(i,44)-.50)*hei*.91,px=cx+(u-.5)*wid*1.38*drift;
  const py=cy2+side*(lane-(1-Math.pow(Math.abs(2*u-1),2))*(17+22*dep)+Math.sin(7*u+i*.9)*4);
  const a2=a*pulse(u)*(.3+.59*dep),sz=.7+1.9*dep;
  materialSpeck(c,px,py,sz,a2,-.25*side*drift+u*4+i,'#a4bcc4');
 }
 if(hit){
  // The actual shot has already touched the air front. Only its curved, departing
  // continuation is painted here; no second inbound projectile or hull impact.
  const path=u=>({x:xx+drift*(u*u*279+13*u),y:cy+side*(28*Math.sin(u*Math.PI)-39*u*u)});
  for(let i=0;i<36;i++){
   const k=i/35,u=t-.19*k;if(u<0||u>.88)continue;
   const p=path(ease(0,.90,u)),s=7+22*k;
   puff(c,smoke,i,p.x+(rand(i)*2-1)*s*.13,p.y+(rand(i,8)*2-1)*s*.17,s*1.55,s*.61,drift*-.09,(1-k)**1.5*a*.48);
  }
  if(t<.93){
   const u=ease(.01,.9,t),p=path(u),q=path(u+.014),dir=Math.atan2(q.y-p.y,q.x-p.x);
   c.save();c.translate(p.x,p.y);c.rotate(dir);
   bloom(c,-5,0,20,5,'252,175,70',a*.95);
   glint(c,-2,0,0,'255,221,159',13,a);
   const sh=c.createLinearGradient(0,-2.5,0,2.5);sh.addColorStop(0,'#2c3032');sh.addColorStop(.28,'#fff5cd');sh.addColorStop(.53,'#bf9358');sh.addColorStop(1,'#302b24');
   c.fillStyle=sh;c.beginPath();c.moveTo(6,0);c.lineTo(.5,-2.2);c.lineTo(-6,-1.7);c.lineTo(-5.3,1.7);c.lineTo(.5,2.1);c.closePath();c.fill();c.restore();
  }
  const impact=Math.exp(-((t-.18)**2)/.013);
  bloom(c,xx,cy,43,20,'231,246,233',impact*.82);
  for(let i=0;i<14;i++){const u=clamp((t-.02-rand(i,1)*.06)/.66),th=rand(i,5)*TAU;
   puff(c,smoke,i,xx+Math.cos(th)*u*(21+39*rand(i,8))+drift*u*25,cy+Math.sin(th)*u*24,11+30*u,8+14*u,th*.4,(1-u)*a*.4);}
 }
}
function light(c,e,g,t,r){
 const slots=g.slots?.length?g.slots:[g.weapon]; const S=e.phase==='reveal'?slots.filter(s=>s.index===e.actualSlot):slots;
 const chosen=S.length?S:slots, q=g.origin,clock=ticks(e,t),a=envelope(t),src={x:q.x,y:q.y-facing(g)*q.h*.22};
 const beam=image(r,'photonic-volume'),smoke=image(r,'billows');
 for(const [j,z] of chosen.entries()){
  const x=z.x+Math.sin(t*5+j)*z.w*.08, y=z.y;
  const dx=x-src.x,dy=y-src.y,dist=Math.max(1,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx)-Math.PI/2,sz=Math.max(z.w*.80,32);
  floorLight(c,x,y,sz*1.2,Math.max(14,z.h*.64),'105,200,255',.80*a);
  c.save();c.translate(src.x,src.y);c.rotate(angle);c.globalCompositeOperation='screen';c.globalAlpha*=a*.98;
  if(beam){
   // Collimated central shaft plus a wider particulate penumbra; texture gives
   // the projected cone real shafts and imperfect lens coating.
   c.drawImage(beam,-sz*1.20,-1,sz*2.40,dist*1.14);
   c.globalAlpha*=.61;c.drawImage(beam,-sz*.37,0,sz*.74,dist*1.08);
  }
  c.restore();
  for(let i=0;i<31;i++){
   const v=frac(rand(i,31)+clock*(.17+.10*rand(i,2))),off=(rand(i,13)-.5)*sz*1.81*v;
   const xx=src.x+dx*v-dy/dist*off,yy=src.y+dy*v+dx/dist*off;
   const flick=.32+.68*(.5+.5*Math.sin(i+clock*3))**2;
   if(i%5===0)puff(c,smoke,i,xx,yy,7+14*v,5+7*v,angle,a*flick*.16);
   else glint(c,xx,yy,angle+Math.PI*.5,'202,236,255',1.8+1.2*v,a*pulse(v)*flick);
  }
  // Raster specular caustic slides over the real card, never supplies its face.
  const sweep=clamp((t-.065)/.74);
  c.save();c.translate(z.x,z.y);c.transform(1,0,-.10,1,0,0);c.beginPath();c.roundRect(-z.w*.48,-z.h*.45,z.w*.96,z.h*.9,2.4);c.clip();c.globalCompositeOperation='screen';
  const sx=mix(-z.w*.9,z.w*.84,sweep),grad=c.createLinearGradient(sx-11,6,sx+12,-5);
  grad.addColorStop(0,'rgba(118,192,255,0)');grad.addColorStop(.36,'rgba(131,220,255,'+.30*a+')');grad.addColorStop(.47,'rgba(230,250,255,'+.83*a+')');grad.addColorStop(.61,'rgba(155,218,255,'+.30*a+')');grad.addColorStop(1,'rgba(92,167,250,0)');c.fillStyle=grad;c.fillRect(-z.w/2,-z.h/2,z.w,z.h);c.restore();
  glint(c,z.x+mix(-z.w*.42,z.w*.43,sweep),z.y-z.h*.39,-.07,'179,226,255',14,a*.9);
 }
 bloom(c,src.x,src.y,44,31,'90,172,255',a*.98);bloom(c,src.x,src.y,12,8,'220,250,255',a);glint(c,src.x,src.y,.03,'221,248,255',22,a);
}
function gravity(c,e,g,t,r){
 const z=g.slots?.length?g.slots:[g.weapon],cx=z.reduce((s,v)=>s+v.x,0)/z.length;
 const cy=z.reduce((s,v)=>s+v.y,0)/z.length; const side=facing(g);
 const a=e.phase==='release'?(1-ease(.06,.93,t)):envelope(t),k=ease(0,.32,t),clock=ticks(e,t),img=image(r,'lensing-disk'),dust=image(r,'darkmatter');
 const x=cx+10,y=cy-side*(43+12*k),wi=(116+24*k)*(e.phase==='release'?1-.4*t:.70+.30*k),hi=wi*.61;
 floorLight(c,cx,cy,86,17,'126,61,195',a*.78);
 // Dust grains leave the local surface, spiral around different inclined orbits,
 // and disappear at the horizon, never exposing the card underneath the field.
 const drawDebris=(front)=>{
  for(let i=0;i<71;i++){
   const u=frac(rand(i,5)+clock*(.18+.16*rand(i,7))),theta=rand(i,1)*TAU+u*(2.1+rand(i,3)*2.8),depth=Math.sin(theta);
   if((depth>0)!==front)continue;
   const radius=(1-u)**1.02*(70+rand(i,4)*62)+wi*.08;
   const xx=x+Math.cos(theta)*radius,yy=y+side*(Math.sin(theta)*radius*.25+ (1-u)**2*(cy-y)*side) -Math.cos(theta)*radius*.16;
   const size=(.65+2.6*rand(i,91))*(.63+.37*Math.abs(depth));
   materialSpeck(c,xx,yy,size,a*pulse(u)**.65,theta*2+clock*1.3,depth>0?'#ada0c3':'#766d86');
   if(i%7===0)puff(c,dust,i,xx,yy,12+size*5,5+size*2,-theta*.16,a*pulse(u)*.29);
  }
 };
 drawDebris(false);
 c.save();c.translate(x,y);c.rotate(-.16);
 framed(c,img,clock*13,0,0,wi,hi,0,a);
 c.restore();
 drawDebris(true);
 // Tiny dust plumes squeeze laterally out from beneath the actual sealed slots.
 for(const s of z.filter(s=>s.covered||e.phase==='activate')){
  const press=ease(.04,.40,t);bloom(c,s.x,s.y+s.h*.27,s.w*.67,6,'18,7,28',a*.85,false);
  for(let i=0;i<12;i++){
   const u=frac(clock*.58+rand(i,8)),dir=i%2?1:-1; puff(c,dust,i,s.x+dir*(s.w*.29+u*16),s.y+s.h*.25-u*9,13+17*u,4+10*u,dir*-.25,a*press*pulse(u)*.34);
  }
 }
}
function armor(c,e,g,t,r){
 const z=g.ship,im=image(r,'forged-titanium'),smoke=image(r,'billows');
 const persistent=e.persistent||e.phase==='persistent',hit=e.phase==='prevent',remove=e.phase==='release',assemble=!persistent&&!hit&&!remove;
 const W=clamp(z.w*(e.targetKind==='escort'?.92:1.04),53,160),H=clamp(z.h*(e.targetKind==='escort'?.99:1.08),45,160);
 const cx=z.x,cy=z.y+H*.045,clock=ticks(e,t),side=facing(g);
 const alpha=persistent||hit?1:remove?1-ease(.50,1,t):ease(0,.15,t);
 // Only a soft contact shadow under the mounted frame; original hull is visible
 // through the opening. The plates do not create an auxiliary HP bar.
 bloom(c,cx,cy+H*.25,W*.43,H*.13,'8,14,16',.54*alpha,false);
 for(let i=0;i<4;i++){
  const sx=i===0||i===3?1:-1,sy=i<2?-1:1,st=[.02,.16,.07,.22][i],end=st+.47;
  const u=persistent||hit?1:remove?1-ease(.0,.84,t):ease(st,end,t);
  const residual=assemble?Math.sin((t-end)*41)*Math.exp(-Math.max(0,t-end)*19)*(t>end?1:0):0;
  let xx=cx+sx*(1-u)*W*.72+sx*residual*2.7;
  let yy=cy+sy*(1-u)*H*.56-Math.sin(u*Math.PI)*H*.20-sy*residual*1.6;
  if(hit){const kick=Math.exp(-((t-.18)**2)/.0027)*2.1;yy+=side*kick;}
  const ang=(1-u)*sx*sy*.31;
  // Layer-specific actual RGBA casts a nearby shadow as it settles into place.
  c.save();c.shadowColor='rgba(2,8,11,'+(.55*alpha)+')';c.shadowBlur=2+5*(1-u);c.shadowOffsetY=1.5+5*(1-u);
  cells(c,im,2,2,i,xx,yy,W,H,ang,alpha);c.restore();
  if(assemble&&t>end-.075&&t<end+.21){
   const f=clamp((t-end+.075)/.285),lx=cx+sx*W*.28,ly=cy+sy*H*.15;
   glint(c,lx,ly,sy*sx*.21,'230,226,194',11,(1-f)**2);
   for(let j=0;j<5;j++){
    const th=rand(j+i*10)*TAU,u=f,rad=(13+rand(j,3)*16)*u;
    glint(c,lx+Math.cos(th)*rad,ly+Math.sin(th)*rad+13*u*u,th,'255,195,112',2.4*(1-u),.8*(1-u));
   }
  }
 }
 if(hit){
  const u=clamp((t-.01)/.81),f=ease(0,.11,t)*(1-ease(.13,.74,t)),px=cx-W*.22,py=cy-side*H*.17;
  bloom(c,px,py,33,25,'218,156,76',Math.exp(-((t-.15)**2)/.008)*.95);
  for(let i=0;i<39;i++){
   const k=rand(i,1),ang=(-Math.PI*.89+k*Math.PI*.99)*side;const vel=16+59*rand(i,2),life=clamp(u*(.95+rand(i,7)*.7));
   const vx=Math.cos(ang)*vel,vy=Math.sin(ang)*vel,xx=px+vx*life,yy=py+vy*life+side*22*life*life;
   glint(c,xx,yy,Math.atan2(vy+44*life*side,vx),'255,190,103',1.8+3.1*(1-life),aSpark(life)*f);
  }
  for(let i=0;i<7;i++)puff(c,i%3===0?image(r,'vapor'):smoke,i,px-i*1.5-15*u,py-side*(i+12*u),11+17*u,7+14*u,-.45,f*(1-u)*.3);
 }else if(persistent){
  // Sparse edge reflection, not an always-blinking graphic.
  const gleam=(.5+.5*Math.cos(clock*.64))**12;
  glint(c,cx-W*.30,cy-H*.19,-.4,'235,246,255',5.5,.18*gleam);
 }
}
const aSpark=x=>Math.min(1,x*15)*(1-x)**1.05;
const dissolves=new WeakMap();
function noise2(x,y,seed){
 const X=Math.floor(x),Y=Math.floor(y),u=ease(0,1,x-X),v=ease(0,1,y-Y);
 return mix(mix(rand(X+Y*43,seed),rand(X+1+Y*43,seed),u),mix(rand(X+(Y+1)*43,seed),rand(X+1+(Y+1)*43,seed),u),v);
}
// Cache in the owning document, with a weak key to release frames with the image.
// Source is the real transparent machine art. The eroding edge follows actual
// pixels instead of substituting a generic ghost, icon or placeholder silhouette.
function dissolveFrame(im,progress){
 if(!im||typeof document==='undefined')return null;
 let st=dissolves.get(im);
 if(!st){
  const w=Math.min(196,im.naturalWidth||im.width),h=Math.max(1,Math.round(w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width)));
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,w,h);
  let base;try{base=cx.getImageData(0,0,w,h);}catch{base=null;}
  const field=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x;if(base&&base.data[4*i+3]<2)continue;
   const X=x/w,Y=y/h,n=(noise2(X*7,Y*7,5)*.49+noise2(X*17,Y*17,2)*.28+noise2(X*39,Y*39,11)*.16+noise2(X*88,Y*88,7)*.07);
   field[i]=clamp(.17+.55*n+.22*X+.13*Y-.08*Math.cos(X*8+Y*5),.01,.99);
  }
  st={w,h,base,field,frames:[]};dissolves.set(im,st);
 }
 const fi=Math.round(clamp(progress)*23);if(st.frames[fi])return st.frames[fi];
 const {w,h,base,field}=st,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');const dst=cx.createImageData(w,h),src=base?.data,v=fi/23;
 if(!src){
  // Cross-origin board art may be displayable without readable pixels. Keep
  // the *same* erosion using a separate procedural alpha mask, no readback.
  for(let i=0;i<w*h;i++)dst.data[i*4+3]=255*clamp((field[i]-v)*19);
  cx.putImageData(dst,0,0);cx.globalCompositeOperation='source-in';cx.drawImage(im,0,0,w,h);
  cx.globalCompositeOperation='source-atop';cx.fillStyle='rgba(113,64,174,.22)';cx.fillRect(0,0,w,h);
  st.frames[fi]=cv;return cv;
 }
 for(let i=0;i<w*h;i++){
  const j=i*4,alpha=src[j+3];if(!alpha)continue;
  const d=field[i]-v,coverage=clamp(d*19),rim=Math.exp(-Math.max(.0,d)*14)*clamp(v*16);
  if(!coverage)continue;
  const lum=.25*src[j]+.61*src[j+1]+.14*src[j+2];
  dst.data[j]=Math.min(255,.79*src[j]+.14*lum+15+rim*133);
  dst.data[j+1]=Math.min(255,.78*src[j+1]+.11*lum+9+rim*51);
  dst.data[j+2]=Math.min(255,.80*src[j+2]+.14*lum+36+rim*157);
  dst.data[j+3]=alpha*coverage;
 }
 cx.putImageData(dst,0,0);st.frames[fi]=cv;return cv;
}
function shadow(c,e,g,t,r){
 const clock=ticks(e,t),side=facing(g),hit=e.action==='illusion-hit'&&e.phase==='prevent';
 const persistent=e.persistent||e.phase==='persistent',release=e.phase==='release';
 const a=persistent?.74:release?1-ease(.04,.92,t):hit?.90:envelope(t);
 const smoke=image(r,'darkmatter'),z=g.ship;
 // Confined to this player's half. Origin is always the owner's mother, not
 // the selected support. No selected-support geometry is inspected before hit.
 const deck=g.origin.y,minY=side>0?Math.max(305,deck-165):Math.max(22,deck-97),maxY=side>0?Math.min(675,deck+137):Math.min(298,deck+154);
 c.save();c.beginPath();c.rect(0,minY,450,maxY-minY);c.clip();
 const fog=c.createLinearGradient(0,minY,0,maxY);fog.addColorStop(0,'rgba(9,3,20,0)');fog.addColorStop(.21,'rgba(13,5,24,'+.33*a+')');fog.addColorStop(.57,'rgba(12,4,22,'+.46*a+')');fog.addColorStop(.88,'rgba(11,5,20,'+.23*a+')');fog.addColorStop(1,'rgba(10,4,16,0)');
 c.fillStyle=fog;c.fillRect(0,minY,450,maxY-minY);
 for(let i=0;i<36;i++){
  const lane=rand(i,4),p=frac(clock*(.037+.035*lane)+rand(i,2)),size=65+64*rand(i,17);
  let x=(p*610-80);const ang=.18*Math.sin(p*7+i),pad=(Math.abs(Math.sin(ang))*1.55+Math.abs(Math.cos(ang))*.77)*size*.50;
  const y=mix(minY+pad+2,maxY-pad-2,clamp(lane+Math.sin(p*9+i)*.04));
  const v=.18+.40*rand(i,7);puff(c,smoke,i,x,y,size*1.55,size*.77,.18*Math.sin(p*7+i),a*v*pulse(p)**.45);
 }
 c.restore();
 if(!hit)return;
 const art=z.art?r.getImage(z.art):null,u=ease(0,.205,t),d=ease(.41,.90,t),sgn=z.x<225?1:-1;
 const cx=z.x+sgn*(z.w*.78)*u,cy=z.y-side*(z.h*.46)*u-Math.sin(u*Math.PI)*6; const im=dissolveFrame(art,d);
 // Small, separately moving full-art double: the real machine never changes HP,
 // opacity or position. The clone's own pixels evaporate into the following plume.
 if(im&&t<.94){
  const w=z.w*(1+.12*u),h=z.h*(1+.12*u),alpha=(1-ease(.76,.94,t))*(.61+.38*ease(0,.065,t));
  bloom(c,cx,cy,w*.60,h*.53,'111,64,186',.29*alpha);
  c.save();c.translate(cx,cy);c.rotate(-sgn*.065*u);c.globalAlpha*=alpha;c.shadowBlur=5;c.shadowColor='rgba(168,99,235,.73)';c.drawImage(im,-w/2,-h/2,w,h);c.restore();
 }
 const burst=ease(.33,.51,t)*(1-ease(.77,.99,t)),field=Math.max(z.w,z.h);
 for(let i=0;i<43;i++){
  const v=clamp((t-.30-rand(i,5)*.23)/(.47+.15*rand(i,12))),az=rand(i,31)*TAU;
  const xo=(rand(i,15)-.5)*z.w*.57,yo=(rand(i,17)-.5)*z.h*.44;
  const xx=cx+xo+Math.cos(az)*v*field*.37+sgn*v*v*24, yy=cy+yo+Math.sin(az)*v*field*.2-v*v*38;
  const sz=(9+24*rand(i,18))*(.48+v*1.62);
  puff(c,smoke,i,xx,yy,sz*1.33,sz*(.77+.22*v),az*.25+v*sgn*.51,burst*pulse(v)**.58*.82);
  if(i%3===0)glint(c,xx,yy,-1.15,'189,132,242',1.6,burst*pulse(v)*.75);
 }
 // The broadside of the real-art double takes the light; sparks leave that
 // hull, not the untouched real support, while the duplicate is still intact.
 const contactX=cx-sgn*z.w*.12,contactY=cy-side*z.h*.20;
 const flash=Math.exp(-((t-.24)**2)/.006);
 bloom(c,contactX,contactY,32,19,'181,115,249',flash*.96);
 glint(c,contactX,contactY,-sgn*.34,'233,212,255',17,flash);
 for(let i=0;i<18;i++){
  const q=clamp((t-.16-rand(i,9)*.055)/(.24+.14*rand(i,12))),th=rand(i,4)*TAU;
  const vel=13+23*rand(i,28);glint(c,contactX+Math.cos(th)*vel*q,contactY+Math.sin(th)*vel*q-7*q,th,'209,160,250',2.4,pulse(q)*.8);
 }
 if(art&&t>.46&&t<.96){
  const ph=clamp((t-.46)/.50);c.save();c.globalAlpha*=(1-ph)*ease(0,.21,ph)*.85;
  for(let i=0;i<12;i++){
   const sx=.23+rand(i,96)*.54,sy=.26+rand(i,3)*.51,sw=.035+rand(i,69)*.055,sh=sw*.59;
   const xx=cx+(sx-.5)*z.w+sgn*ph*(12+rand(i,17)*21),yy=cy+(sy-.5)*z.h-ph*(12+rand(i,84)*25);
   c.drawImage(art,sx*art.width,sy*art.height,sw*art.width,sh*art.height,xx,yy,sw*z.w,sh*z.h);
  }c.restore();
 }
}
const renderers={D11:wind,D12:light,D13:gravity,D14:armor,D15:shadow};
export function drawCounterVfxB(ctx,event,geo,progress,resources){
 const paint=renderers[event?.family];if(!paint||!geo?.ship||!resources?.getImage)return;
 ctx.save();try{paint(ctx,event,geo,clamp(progress),resources);}finally{ctx.restore();}
}
