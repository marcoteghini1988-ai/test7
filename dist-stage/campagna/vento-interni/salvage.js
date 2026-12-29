/* R84 regional physical contacts */
/* R82-local original physical foley, no external recordings or music. */
;(()=>{'use strict';if(window.__eclissiR82Local)return;
const profiles={glass:[.85,[1760,2471,3150],.25,4,0],mirror:[1,[1140,2130,3410],.21,6,0],splash:[2.17,[95,205],.75,7,0],trolley:[2.65,[71,286,515],.43,12,1],hoist:[4.1,[47,123,296],.38,15,1],ice:[2.55,[650,1270,2530],.52,8,2],canopy:[4.9,[88,205],.65,5,0],gravity:[3.6,[45,67,133],.23,4,1],copper:[3.6,[107,374,813],.32,12,2],rock:[3.6,[42,117,239],.65,8,2],shadow:[.76,[52,163],.46,3,0],gate:[1.8,[75,159,426],.53,6,2],magnet:[6.2,[48,210,585],.31,13,1],flame:[1.3,[82,211],.67,9,0],pendulum:[3.5,[38,91,170],.25,5,1],cable:[9.2,[73,150,313],.31,20,1],elevator:[8.95,[42,111,225],.34,18,1],well:[7.6,[57,132,260],.52,18,1],stairs:[5.1,[100,185,305],.67,11,2],lock:[.48,[480,838,1591],.22,3,2],chain:[.82,[186,523,992],.37,7,2],brake:[.45,[68,192,460],.29,3,2]};
let ac,bus,lim,gesture=false;const cache=new Map(),active=new Map(),counts={started:0,stopped:0,muted:0};const enabled=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
const visible=d=>!!d&&d.isConnected&&d.open&&!d.hidden&&!document.hidden&&(!document.querySelector('#app')||document.querySelector('#app').dataset.presente!=='false');
function init(){if(!gesture||!enabled())return false;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;if(!ac){ac=new AC();bus=ac.createGain();bus.gain.value=.46;lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=5;bus.connect(lim).connect(ac.destination);}if(ac.state==='suspended')void ac.resume().catch(()=>{});return true;}catch{return false;}}
function buffer(name,len){let profile=profiles[name];if(!profile)return null;const [def,hz,mix,nominalHits,mode]=profile;len=Math.max(.12,Math.min(10,Number(len)||def));const hits=name==='stairs'?Math.max(1,Math.round(len*2.15)):nominalHits;let key=name+':'+len;if(cache.has(key))return cache.get(key);let rate=22050,N=Math.floor(rate*len),buf=ac.createBuffer(1,N,rate),a=buf.getChannelData(0),seed=Array.from(name).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7234),low=0,mid=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;},tau=Math.PI*2;
 for(let i=0;i<N;i++){const t=i/rate,q=t/len,white=rand();low=.978*low+.022*white;mid=.78*mid+.22*white;
 const phase=t*hits/len,fract=phase-Math.floor(phase),impact=Math.exp(-fract*(mode===2?23:9))*(1-Math.exp(-fract*75));let resonance=0;
 for(let j=0;j<hz.length;j++){let shift=mode===1?1+.045*Math.sin(tau*(1.1+j*.2)*q):1;resonance+=Math.sin(tau*hz[j]*t*shift+j*.7)/(j+2);}
 const texture=name==='ice'||name==='glass'||name==='mirror'?white-mid:name==='flame'||name==='splash'?mid*.85+white*.15:low*1.6+mid*.64;
 const env=Math.min(1,t/.045)*Math.min(1,(len-t)/Math.min(.26,len*.24));let move=mode===0?.34+.66*Math.sin(Math.PI*q)**2:mode===1?.37+.50*Math.sin(Math.PI*q)**2:.1+.9*impact;if(name==='stairs')move=impact;
 a[i]=Math.max(-.8,Math.min(.8,env*(mix*texture*move+(1-mix)*resonance*move*(mode===2?impact:.30))*.75));}
 cache.set(key,buf);if(cache.size>60)cache.delete(cache.keys().next().value);return buf;
}
function stop(d,name){for(const [n,o] of [...active])if(o.d===d&&(!name||o.name===name)){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function sweep(){for(const [n,o] of [...active])if(!visible(o.d)||!enabled()){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function play(d,name,len,vol=.72){if(!visible(d)||!enabled()||!init()||!profiles[name]){counts.muted++;return false;}stop(d,name);const b=buffer(name,len);if(!b)return false;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=Math.min(.85,Math.max(0,vol));n.connect(g).connect(bus);active.set(n,{d,name});n.onended=()=>active.delete(n);n.start();counts.started++;return true;}
function activate(){gesture=true;init();}
window.__eclissiR82Local=Object.freeze({play,stop,snapshot:()=>({...counts,active:[...active.values()].map(o=>o.name)})});
document.addEventListener('pointerdown',activate,true);document.addEventListener('keydown',activate,true);document.addEventListener('visibilitychange',sweep);window.addEventListener('storage',sweep);window.addEventListener('pagehide',()=>{for(const o of [...active.values()])stop(o.d);try{ac?.suspend()}catch{}});
new MutationObserver(sweep).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-presente']});
})();

(() => {
'use strict';
// R7 — travel inside a spatial, photo-textured environment. The authored landing
// pictures are only endpoints: every stair is an independent physical tread and
// riser; the player camera actually walks along the ordered height profile.
const EclissiTravelR7=(()=>{
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)},ease=(a,b,t)=>a+(b-a)*t;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stepHeight=.19,stepDepth=.48,steps=13,begin=1.5,end=begin+steps*stepDepth,finish=end+2.35;
 function img(src){return Object.assign(new Image(),{src,decoding:'async'});}
 async function ready(images){await Promise.allSettled(images.map(im=>im?.decode?.()));}
 function sheet(host){
  const layer=document.createElement('div'),c=document.createElement('canvas');
  layer.className='eclissi-journey-r7';layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style,{position:'absolute',inset:'0',overflow:'hidden',zIndex:'32',background:'#0b1115',pointerEvents:'auto',touchAction:'none'});
  Object.assign(c.style,{width:'100%',height:'100%',display:'block',objectFit:'cover'});
  layer.append(c);host.append(layer);
  const ctx=c.getContext('2d',{alpha:false});
  const size=()=>{const r=host.getBoundingClientRect?.()||{width:host.clientWidth,height:host.clientHeight},w=Math.max(1,r.width||393),h=Math.max(1,r.height||852),f=Math.min(1.45,560/w,1000/h);
   const W=Math.round(w*f),H=Math.round(h*f);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}return [W,H];};
  return {layer,c,ctx,size,remove(){layer.remove()}};
 }
 function crop(im,x,y,w,h){return {im,x,y,w,h};}
 function normalized(im,x,y,w,h){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;return crop(im,x*W,y*H,w*W,h*H);}
 function cover(ctx,im,W,H,scale=1,ax=.5,ay=.5){
  if(!(im?.naturalWidth||im?.width))return;
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.max(W/iw,H/ih)*scale;
  const dw=iw*s,dh=ih*s;ctx.drawImage(im,(W-dw)*ax,(H-dh)*ay,dw,dh);
 }
 // Clip in camera space rather than distorting anything crossing the eye plane.
 function clipNear(poly,near=.16){
  const out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ina=a.z>=near,inb=b.z>=near;if(ina)out.push(a);if(ina!==inb){const t=(near-a.z)/(b.z-a.z);const inter={};for(const k of ['x','y','z','u','v'])inter[k]=ease(a[k],b[k],t);out.push(inter)}}return out;
 }
 function affine(ctx,t,p,q,r){
  const A=t.x+t.w*p.u,B=t.y+t.h*p.v,C=t.x+t.w*q.u,D=t.y+t.h*q.v,E=t.x+t.w*r.u,F=t.y+t.h*r.v;
  const det=(C-A)*(F-B)-(D-B)*(E-A);if(Math.abs(det)<.001)return;
  const a=((q.sx-p.sx)*(F-B)-(r.sx-p.sx)*(D-B))/det,b=((q.sy-p.sy)*(F-B)-(r.sy-p.sy)*(D-B))/det,
   c=((C-A)*(r.sx-p.sx)-(E-A)*(q.sx-p.sx))/det,d=((C-A)*(r.sy-p.sy)-(E-A)*(q.sy-p.sy))/det,e=p.sx-a*A-c*B,f=p.sy-b*A-d*B;
  ctx.save();ctx.beginPath();
  // Fractional overlap hides hairline cracks between affine texture triangles.
  const mx=(p.sx+q.sx+r.sx)/3,my=(p.sy+q.sy+r.sy)/3;
  for(const [i,v] of [p,q,r].entries()){const len=Math.hypot(v.sx-mx,v.sy-my)||1,x=v.sx+(v.sx-mx)/len*.42,y=v.sy+(v.sy-my)/len*.42;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();ctx.clip();ctx.setTransform(a,b,c,d,e,f);ctx.drawImage(t.im,t.x,t.y,t.w,t.h,t.x,t.y,t.w,t.h);ctx.restore();
 }
 function buildStairs(sgn,tex,arrival){
  const faces=[],half=1.25,ceil=3.0,gh=z=>sgn*stepHeight*clamp((z-begin)/stepDepth,0,steps),height=(i)=>sgn*stepHeight*i;
  const quad=(verts,texture,tint=0)=>faces.push({verts,texture,tint});
  const floor=(z0,z1,y,tx=tex.floor,tint=.03)=>{
   // Preserve the photographed material's physical aspect instead of
   // stretching a single raster strip across the whole staircase.
   const span=Math.max(1,Math.ceil((z1-z0)/.62));
   for(let j=0;j<span;j++){const a=ease(z0,z1,j/span),b=ease(z0,z1,(j+1)/span);
    for(let k=0;k<3;k++){const l=ease(-half,half,k/3),r=ease(-half,half,(k+1)/3);quad([[l,y,a],[r,y,a],[r,y,b],[l,y,b]],tx,tint);}
   }
  };
  const wall=(side,z0,z1,y0,y1)=>{
   const span=Math.max(1,Math.ceil((z1-z0)/.75)),vertical=4;
   for(let j=0;j<span;j++){
    const a=ease(z0,z1,j/span),b=ease(z0,z1,(j+1)/span),ya=ease(y0,y1,j/span),yb=ease(y0,y1,(j+1)/span);
    for(let k=0;k<vertical;k++){let bot=ceil*k/vertical,top=ceil*(k+1)/vertical;
     quad([[side*half,ya+top,a],[side*half,yb+top,b],[side*half,yb+bot,b],[side*half,ya+bot,a]],tex.wall,.13);
    }
   }
  };
  function bar(x,y,z0,z1,y1,radius=.035){
   quad([[x-radius,y-radius,z0],[x+radius,y-radius,z0],[x+radius,y1-radius,z1],[x-radius,y1-radius,z1]],tex.rail,.18);
   quad([[x-radius,y+radius,z0],[x-radius,y-radius,z0],[x-radius,y1-radius,z1],[x-radius,y1+radius,z1]],tex.rail,.1);
   quad([[x-radius,y+radius,z0],[x+radius,y+radius,z0],[x+radius,y1+radius,z1],[x-radius,y1+radius,z1]],tex.rail,.06);
  }
  floor(-2,begin,0);
  for(let i=0;i<steps;i++){
   const z0=begin+i*stepDepth,z1=z0+stepDepth,y=height(i),next=height(i+1);
   // Each actual step has horizontal textured top and vertical textured edge.
   floor(z0,z1,y);
   for(let k=0;k<3;k++){const l=ease(-half,half,k/3),r=ease(-half,half,(k+1)/3);quad([[l,next,z1],[r,next,z1],[r,y,z1],[l,y,z1]],tex.riser,.18);}
  }
  floor(end,finish+1,height(steps));
  // Walls and ceiling converge in world space; they are textured panels at
  // independently spaced depths, not a photograph scaled up.
  const bounds=[-2,0,begin,...Array.from({length:steps},(_,i)=>begin+(i+1)*stepDepth),end+1.15,finish+1];
  for(let i=1;i<bounds.length;i++){
   const a=bounds[i-1],b=bounds[i],ya=gh(a),yb=gh(b);
   wall(1,a,b,ya,yb);wall(-1,a,b,ya,yb);
   for(let k=0;k<4;k++){const l=ease(-half,half,k/4),r=ease(-half,half,(k+1)/4);
    quad([[l,ya+ceil,a],[r,ya+ceil,a],[r,yb+ceil,b],[l,yb+ceil,b]],tex.wall,.38);
   }
   for(const side of [-1,1]){
    const x=side*1.03;
    bar(x,ya+.92,a,b,yb+.92);
    if(i%2===0)quad([[x-.035,ya,a],[x+.035,ya,a],[x+.035,ya+.92,a],[x-.035,ya+.92,a]],tex.rail,.11);
   }
  }
  // Exact destination view appears within the forward opening (the viewer
  // passes this plane only after climbing/descending the entire flight).
  const g=height(steps),portal=finish+.65;
  quad([[-half,g+2.95,portal],[half,g+2.95,portal],[half,g,portal],[-half,g,portal]],arrival,0);
  return {faces,gh};
 }
 function renderStairs({ctx,W,H,geometry,camera}){
  const {faces}=geometry,{x,y,z,pitch}=camera,cs=Math.cos(pitch),sn=Math.sin(pitch),f=H*.75;
  const transformed=[];for(const face of faces){
   const q=face.verts.map(([X,Y,Z],i)=>{const a=X-x,b=Y-y,c=Z-z;return {x:a,y:b*cs-c*sn,z:b*sn+c*cs,u:[0,1,1,0][i],v:[0,0,1,1][i]}});
   const clipped=clipNear(q);if(clipped.length<3)continue;
   for(const p of clipped){p.sx=W/2+f*p.x/p.z;p.sy=H*.47-f*p.y/p.z;}
   if(clipped.every(p=>p.sx<0)||clipped.every(p=>p.sx>W)||clipped.every(p=>p.sy<0)||clipped.every(p=>p.sy>H))continue;
   transformed.push({poly:clipped,texture:face.texture,tint:face.tint,depth:clipped.reduce((sum,p)=>sum+p.z,0)/clipped.length});
  }
  ctx.fillStyle='#101920';ctx.fillRect(0,0,W,H);
  transformed.sort((a,b)=>b.depth-a.depth);
  for(const {poly,texture,tint} of transformed){
   for(let i=1;i+1<poly.length;i++)affine(ctx,texture,poly[0],poly[i],poly[i+1]);
   if(tint){ctx.beginPath();poly.forEach((v,i)=>i?ctx.lineTo(v.sx,v.sy):ctx.moveTo(v.sx,v.sy));ctx.closePath();ctx.fillStyle='rgba(0,0,0,'+tint+')';ctx.fill();}
  }
  // Lighting falloff at peripheral vision, not a flat screenshot overlay.
  const shade=ctx.createRadialGradient(W/2,H*.49,H*.13,W/2,H*.49,H*.7);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(0,0,0,.32)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 }
 function material(source,style,wallImage=source){
  if(style==='ice')return {wall:normalized(wallImage,.35,.36,.30,.23),floor:normalized(wallImage,.33,.79,.34,.15),riser:normalized(source,.28,.69,.43,.025),rail:normalized(source,.45,.245,.08,.025)};
  if(style==='light')return {wall:normalized(source,.43,.42,.12,.12),floor:normalized(source,.30,.81,.45,.16),riser:normalized(source,.13,.61,.12,.07),rail:normalized(source,.205,.44,.025,.18)};
  return {wall:normalized(source,.72,.24,.13,.075),floor:normalized(source,.28,.84,.42,.13),riser:normalized(source,.035,.507,.11,.025),rail:normalized(source,.244,.367,.018,.10)};
 }
 // Host callbacks mutate game state only after the actual route has finished.
 async function stairs({host,from,to,materialImage=from,wallImage=materialImage,style='ice',up=true,anchor=[.5,.51],duration=5150,valid=()=>host.isConnected,onFinish}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,materialImage,wallImage]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}
  const sgn=up?1:-1,geo=buildStairs(sgn,material(materialImage,style,wallImage),normalized(to,0,0,1,1));
  let start=null,frame=0;
  return new Promise(resolve=>{
   function complete(ok){view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){
    if(!valid()){complete(false);return;}
    if(start===null)start=now;
    const t=clamp((now-start)/duration),[W,H]=view.size();
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
    if(t<.16){
     const q=smooth(t/.16);cover(ctx,from,W,H,1+2.25*q,anchor[0],anchor[1]);ctx.fillStyle='rgba(6,11,15,'+smooth((q-.61)/.39)*.77+')';ctx.fillRect(0,0,W,H);
    }else if(t<.90){
     const q=(t-.16)/.74,course=smooth(q),z=ease(.03,finish-1.43,course),step=(z-begin)/stepDepth,walking=clamp((z-begin)/.6)*clamp((end+1-z)/.9);
     // Vertical grade is based on the real flight slope, with a tiny organic
     // head bob for each tread. Ascent and descent follow opposite gradients.
     const bob=.045*Math.sin(step*Math.PI*2)*walking;
     const pitch=sgn*.14*walking;
     const camera={x:.026*Math.sin(step*Math.PI)*walking,y:geo.gh(z)+1.62+bob,z,pitch};
     renderStairs({ctx,W,H,geometry:geo,camera});
     if(q<.055){ctx.fillStyle='rgba(6,11,15,'+((1-q/.055)*.74)+')';ctx.fillRect(0,0,W,H);}
    }else{
     const q=smooth((t-.90)/.10),z=finish-1.43;
     // Settle exactly onto the destination's normal framing as the player
     // emerges from the portal, after every tread has already been passed.
     renderStairs({ctx,W,H,geometry:geo,camera:{x:0,y:geo.gh(z)+1.62,z,pitch:0}});
     ctx.globalAlpha=q;cover(ctx,to,W,H,1+.08*(1-q),.5,.53);ctx.globalAlpha=1;
    }
    host.dataset.journeyProgress=String(Math.round(t*100));frame++;
    if(t<1){requestAnimationFrame(tick);}else{delete host.dataset.journeyProgress;complete(true);}
   }
   requestAnimationFrame(tick);
  });
 }
 // A suspended cabin POV. Near cable tower moves in its own perspective
 // plane while distant mountains remain fixed except for small parallax.
 // The tower passes toward and above the viewer; no full-scene magnification
 // is used to impersonate travel.
 // R168 — cabin POV, fixed roof/pillars/floor and genuinely advancing world.
 // Boarding projects the stationary portal along a camera approach in its actual
 // hall. The route and landing move behind the cabin glass: no cabin sticker
 // flying towards or away from the player, and no departure/arrival scene flash.
 async function cable({host,from,to,route,tower,cabin,approach,outbound,valid=()=>host.isConnected,onFinish,duration=9600}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,route,tower,cabin,approach]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}view.layer.style.visibility='hidden';
  const I=cabin.naturalWidth||cabin.width,J=cabin.naturalHeight||cabin.height;
  const U=.34,V=.35,P=.32,Q=.24;
  // Render the authored transparent cabin. Only the two lower front glass-door
  // leaves part on the rails; the roof, uprights and floor are rigid.
  function interior(x,y,w,h,opening=0){
   if(!opening){ctx.drawImage(cabin,x,y,w,h);return;}
   const src=(sx,sy,sw,sh,dx=sx,dy=sy)=>ctx.drawImage(cabin,sx*I,sy*J,sw*I,sh*J,x+dx*w,y+dy*h,sw*w,sh*h);
   const top=.66,bottom=.81,side=.085;
   src(0,0,1,top);src(0,bottom,1,1-bottom);src(0,top,side,bottom-top);src(1-side,top,side,bottom-top);
   ctx.save();ctx.beginPath();ctx.rect(x+side*w,y+top*h,(1-2*side)*w,(bottom-top)*h);ctx.clip();
   const slip=.43*opening;src(side,top,.5-side,bottom-top,side-slip,top);src(.5,top,.5-side,bottom-top,.5+slip,top);ctx.restore();
  }
  function landscape(W,H,progress,roll=0){
   const p=clamp(progress),dir=outbound?1:-1;
   // Two actual authored perspectives of the same valley. The first includes
   // its whole support mast, cliff and cables as one physical environment; no
   // cut-out tower can float. The camera overtakes it, then emerges beyond the
   // low natural cloud bank toward the terminal visible in the second view.
   const early=clamp(p/.55),late=clamp((p-.43)/.57),blend=smooth((p-.40)/.20);
   ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-roll);ctx.translate(-W/2,-H/2);
   if(!outbound){ctx.translate(W,0);ctx.scale(-1,1);}
   if(blend<1)cover(ctx,tower,W,H,1.02+.95*smooth(early),.5+.22*smooth((early-.30)/.70),.42);
   if(blend>0){ctx.globalAlpha=blend;cover(ctx,route,W,H,1.02+.67*smooth(late),.5,.40-.026*late);ctx.globalAlpha=1;}
   if(!outbound){ctx.scale(-1,1);ctx.translate(-W,0);}
   // Mountain mist passes beneath and beside the cabin, concealing the
   // parallax seam between the two views without dimming the rigid interior.
   const veil=Math.sin(Math.PI*blend);if(veil>.01){const g=ctx.createLinearGradient(0,H*.10,W*.75,H*.94);g.addColorStop(0,'rgba(226,237,233,0)');g.addColorStop(.55,'rgba(226,237,233,'+(.83*veil)+')');g.addColorStop(1,'rgba(224,235,237,'+(.55*veil)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
   ctx.restore();
  }
  // The actual grounded terminal facade advances across the full windshield.
  // Only after we cross its own stone arch does the interior landing become
  // the camera view. No floating interior-shaped patch or rectangular inset.
  function terminal(W,H,t){
   const q=clamp(t),blend=smooth(q/.27),approachProgress=smooth((q-.10)/.78);
   landscape(W,H,1);
   if(blend>0){const z=1+(outbound?1.80:2.24)*approachProgress;ctx.globalAlpha=blend;cover(ctx,approach,W,H,z,.5,outbound?.47:.54);ctx.globalAlpha=1;}
   if(q<.34){const veil=Math.sin(Math.PI*blend);const g=ctx.createLinearGradient(0,H*.22,0,H);g.addColorStop(0,'rgba(226,237,233,0)');g.addColorStop(.55,'rgba(226,237,233,'+(.46*veil)+')');g.addColorStop(1,'rgba(224,235,237,'+(.72*veil)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
   if(q>.75){const a=smooth((q-.75)/.25);ctx.globalAlpha=a;ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}
  }
  function boarding(W,H,t){
   const q=clamp(t),f=smooth(q),z=1+(1/P-1)*f;
   // Start on exactly the original station image. The portal is fixed in world
   // space and its projection grows because the camera advances towards it.
   const cy=V+Q/2,px=(W-W*z)*.5-.16*W*Math.sin(Math.PI*q)*Math.sin(Math.PI*q),py=-H*cy*(z-1)+(H*.5-H*cy)*f+.31*H*smooth((q-.33)/.67);
   ctx.drawImage(from.r168Background||from,px,py,W*z,H*z);
   const settle=smooth((q-.76)/.24),x=(px+U*W*z)*(1-settle),y=(py+V*H*z)*(1-settle),w=P*W*z*(1-settle)+W*settle,h=Q*H*z*(1-settle)+H*settle;
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/W,h/H);landscape(W,H,0);ctx.restore();
   // The distant cabin sits in the portal, and its open doorway/pillars grow
   // together with that portal. The final projected doorway meets the view
   // boundaries exactly, without cross-fading a second cabin into existence.
   interior(x,y,w,h,smooth(q/.22)*(1-smooth((q-.68)/.32)));
   if(from.r168Foreground){ctx.drawImage(from.r168Foreground,px,py,W*z,H*z);}
  }
  let last=null,elapsed=0,phase='',passed=false;
  return new Promise(resolve=>{
   function complete(ok){delete host.dataset.rideProgress;delete host.dataset.ridePhase;window.__eclissiR82Local.stop(host,'cable');view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){try{
    if(!valid()){complete(false);return;}
    if(last!==null)elapsed+=Math.min(80,Math.max(0,now-last));last=now;
    const t=clamp(elapsed/duration),[W,H]=view.size();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#182a2e';ctx.fillRect(0,0,W,H);
    if(t<.23){boarding(W,H,t/.23);}
    else if(t<.70){const q=(t-.23)/.47,roll=.008*Math.sin(q*5*Math.PI)*Math.sin(q*Math.PI);landscape(W,H,q,roll);interior(0,0,W,H);}
    else if(t<.92){const q=(t-.70)/.22;terminal(W,H,q);interior(0,0,W,H,smooth((q-.65)/.35));}
    else{const q=smooth((t-.92)/.08);ctx.drawImage(to,0,0,W,H);const z=1+3.0*q;interior((W-W*z)/2,-H*(z-1)*.52,W*z,H*z,1);if(q>.75){ctx.globalAlpha=smooth((q-.75)/.25);ctx.drawImage(to,0,0,W,H);ctx.globalAlpha=1;}}
    const S=window.__eclissiR82Local, p=t<.23?'board':t<.70?'ride':t<.92?'dock':'exit';host.dataset.ridePhase=p;
    if(p!==phase){phase=p;if(p==='board')S.play(host,'stairs',duration*.23/1000,.32);else if(p==='ride')S.play(host,'cable',duration*.69/1000,.56);else if(p==='dock'){S.play(host,'brake',.85,.44)}else{S.stop(host,'cable');S.play(host,'stairs',duration*.08/1000,.28)}}
    if(!passed&&t>.45&&t<.70){passed=true;S.play(host,'chain',.30,.26)}
    view.layer.style.visibility='visible';host.dataset.rideProgress=String(Math.round(t*100));if(t<1)requestAnimationFrame(tick);else{delete host.dataset.rideProgress;delete host.dataset.ridePhase;complete(true);}
   }catch(e){console.warn('R168 camera frame',e);complete(false);}}
   requestAnimationFrame(tick);
  });
 }
 return Object.freeze({stairs,cable,img,clipNear,buildStairs,renderStairs});
})();

const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.vento.rimessa.v1', GEM='eclissi.collaudo.vento.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='wr-action jade-key',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));delete s.trialHelpers;s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());
// The same physical, predecoded 36-frame model used in the approved lower room.
let r168Warm=null,r168Opening=false,r168Art=null;
const r168Load=()=>r168Warm??=(import(new URL('../../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('vento')})).then(v=>(r168Art=v,v)).catch(e=>{r168Warm=null;throw e}));
if(new URLSearchParams(location.search).get('c')==='vento')void r168Load().catch(()=>{});

function open({onClose,onUpdate}={}){
 if(opened||r168Opening||window.__eclissiStageStorage!==true)return false;
 if(!r168Art){r168Opening=true;r168Load().then(()=>{r168Opening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)open({onClose,onUpdate})}).catch(e=>{r168Opening=false;console.warn('R168 upper chest atlas',e);onClose?.()});return true;}
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null,chestAnimating=false;
 const d=mk('dialog','vento-rimessa');d.id='rimessa-delle-pale';d.setAttribute('aria-label','Rimessa delle Pale');const view=mk('div','wr-view'),world=mk('div','wr-world'),upper=art('rimessa','wr-bg wr-upper'),lower=art('segreta','wr-bg wr-lower'),shaft=art('route','wr-shaft'),shaftRear=art('route-return','wr-shaft wr-shaft-rear'),platform=art('r168-cabin-interior','wr-cabina'),shaftView=mk('div','wr-ride-space'),fog=mk('div','wr-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,shaftRear,fog,platform);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','wr-landing wr-upper-scene'),lowerScene=mk('div','wr-landing wr-lower-scene');upperScene.append(upper);lowerScene.append(lower);const parked=mk('div','wr-r168-parked');parked.setAttribute('aria-hidden','true');parked.append(art('route','wr-r168-parked-view'),art('r168-cabin-interior','wr-r168-parked-frame'));upperScene.append(parked);const gate=mk('div','wr-gate');gate.append(art('anta','wr-anta left'),art('anta','wr-anta right'));upperScene.append(gate);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,shaftRear,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','wr-lock-art');const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el};
 const lock=btn('',showLock,'wr-object wr-lock','Esamina il lucchetto del portone');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'wr-object wr-chest','Baule '+(i+1));b.dataset.chest=i;const canvas=mk('canvas','wr-r168-art');canvas.setAttribute('aria-hidden','true');b.style.setProperty('--wr-r168-ratio',r168Art.a.W+'/'+r168Art.a.H);r168Art.m.paintFragmentChest(canvas,r168Art.a,s.count>=t?1:0);b.append(canvas,mk('strong','wr-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'wr-object wr-lift','Sali sulla funivia per il rifugio');
 const gem=btn('',takeGem,'wr-object wr-gem','Raccogli il frammento speciale Vento');gem.append(art('frammento-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','wr-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Rimessa delle Pale'));
 const footer=mk('div','wr-footer'),count=mk('span');footer.append(count);
 const cue=mk('div','wr-cue');cue.setAttribute('role','status');
 const panel=mk('section','wr-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);d.dataset.cittaUniforme='';exit.dataset.cittaRoomBack='';header.querySelector('h2').dataset.cittaRoomTitle='';document.body.append(d);
 // R156 — cache rewards only at destination, independent of the three letters.
 void import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{
   if(!d.isConnected)return;
   fragmentRewards=m.mountFragmentRewards({city:'vento',dialog:d,host:lowerScene,positions:[[29,73,18],[71,73,18]],active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding});
   fragmentRewards.refresh();
 }).catch(e=>console.warn('R156 vento reward scene not ready',e));
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--citta-interior-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'wr-action wr-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&!chestAnimating&&!d.dataset.boarding&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs||chestAnimating||!!d.dataset.boarding;footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating||!!d.dataset.boarding;count.textContent=thresholds.filter(t=>s.count>=t).length+' / 3 lettere';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);shareLetterBadge(b,yes);if(!chestAnimating){r168Art.m.paintFragmentChest(b.querySelector('canvas'),r168Art.a,yes?1:0);b.querySelector('.wr-letter').textContent=yes?s.code[i]:'';}b.setAttribute('aria-label','Baule '+(i+1)+(yes?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Sali sulla funivia per il rifugio':'Torna alla rimessa con la cabina');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  fragmentRewards?.refresh();
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il portone è libero. Tocca il passaggio per salire nella cabina.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna alla Rimessa delle Pale con la cabina.':'Raccogli il frammento e apri i due forzieri.');
 }
 function shareLetterSpend(city,i){
  try{return window.EclissiShareKeys?.spend('letter:'+city+':'+(i+1),10)||{ok:false,reason:'unavailable'};}catch{return {ok:false,reason:'unavailable'};}
 }
 function shareLetterBadge(chest,opened){
  let badge=chest.querySelector('.eclissi-share-key-cost');
  if(!badge){
   badge=document.createElement('span');badge.className='eclissi-share-key-cost';badge.setAttribute('aria-hidden','true');
   Object.assign(badge.style,{position:'absolute',bottom:'5%',left:'50%',transform:'translateX(-50%)',zIndex:'6',display:'inline-flex',gap:'3px',alignItems:'center',color:'#f9fff9',font:'bold clamp(11px,2.1vw,17px) system-ui',textShadow:'0 1px 3px #001c23,0 1px 5px #000',pointerEvents:'none',whiteSpace:'nowrap'});
   const icon=new Image();icon.src='/test7/collaudo-gioco/campagna/share-key.webp';icon.alt='';icon.draggable=false;Object.assign(icon.style,{position:'static',width:'clamp(22px,4vw,30px)',height:'clamp(22px,4vw,30px)',objectFit:'contain',transform:'none',margin:'0',filter:'drop-shadow(0 0 2px #dffdf5) drop-shadow(0 1px 2px #001b20)',pointerEvents:'none'});
   badge.append(icon,document.createTextNode('10'));chest.append(badge);
  }
  badge.hidden=opened;badge.style.display=opened?'none':'inline-flex';
 }
 function shareLetterError(r){return r?.reason==='keys'?'Servono 10 chiavi della condivisione.':'Chiavi della condivisione non disponibili. Riprova.';}
 
 async function openLetter(i){
  if(mode!=='upper'||panelMode||chestAnimating||s.count>=5||i!==thresholds.findIndex(t=>s.count<t))return;
  const payment=shareLetterSpend('vento',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);
  if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');const b=chests[i];b.querySelector('.wr-letter').textContent='';window.EclissiRewardFx?.chestOpen('vento-letter-'+i);try{await r168Art.m.animateFragmentChest(b.querySelector('canvas'),r168Art.a,()=>d.isConnected&&chestAnimating);if(!d.isConnected)return;}finally{chestAnimating=false;}update();}
    update();

 }
 function showChest(i){if(panelMode||chestAnimating||mode!=='upper')return;if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panelMode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{s.unlocked=true;persist(s);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);}})}).catch(e=>{panel.style.removeProperty('visibility');panelClose();console.warn(e)});
 }

 // Compose the actual fixed, already-open chests and found items into a
 // resolution-matched landing plate for the camera, so they remain in the
 // physical station as the player walks past them and reappear on return.
 function stationSnapshot(img,side){
  const rect=d.getBoundingClientRect(),c=document.createElement('canvas'),factor=Math.min(1.7,1200/Math.max(1,rect.width),1700/Math.max(1,rect.height));c.width=Math.max(1,Math.round(rect.width*factor));c.height=Math.max(1,Math.round(rect.height*factor));const W=c.width,H=c.height,baseCtx=c.getContext('2d'),foreground=document.createElement('canvas');foreground.width=W;foreground.height=H;const g=foreground.getContext('2d');baseCtx.drawImage(img,0,0,W,H);
  if(side==='upper'&&s.unlocked){const x=W*.34,y=H*.35,w=W*.32,h=H*.24,iw=shaft.naturalWidth,ih=shaft.naturalHeight,sc=Math.max(w/iw,h/ih);baseCtx.save();baseCtx.beginPath();baseCtx.rect(x,y,w,h);baseCtx.clip();baseCtx.drawImage(shaft,x+(w-iw*sc)*.5,y+(h-ih*sc)*.40,iw*sc,ih*sc);baseCtx.drawImage(platform,x,y,w,h);baseCtx.restore();}
  function overlay(canvas,x,y,width,letter=''){if(!canvas?.width||!canvas?.height)return;const w=W*width,h=w*canvas.height/canvas.width,dx=W*x-w/2,dy=H*y-h;g.save();g.shadowColor='#16110b77';g.shadowBlur=W*.006;g.shadowOffsetY=W*.005;g.drawImage(canvas,dx,dy,w,h);g.restore();if(letter){g.font='850 '+Math.max(14,W*.035)+'px Georgia';g.textAlign='center';g.fillStyle='#fff2c7';g.shadowColor='#24130b';g.shadowBlur=2;g.fillText(letter,W*x,dy+h*.69);g.shadowBlur=0;}}
  if(side==='upper'){for(const [i,b] of chests.entries())overlay(b.querySelector('.wr-r168-art'),[.183,.5,.817][i],.647,.185,s.count>=thresholds[i]?s.code[i]:'');}
  else{if(!isClaimed()){const a=gem.querySelector('img');if(a?.naturalWidth){const sw=W*.14,sh=H*.11,scale=Math.min(sw/a.naturalWidth,sh/a.naturalHeight),w=a.naturalWidth*scale,h=a.naturalHeight*scale;g.drawImage(a,W*.5-w/2,H*.53-h,w,h);}}const rewards=[...lowerScene.querySelectorAll('.r156-fragment-chest')];for(const [i,b] of rewards.entries())overlay(b.querySelector('canvas'),[.29,.71][i],.73,.18);}
  baseCtx.drawImage(foreground,0,0);c.r168Background=img;c.r168Foreground=foreground;return c;
 }
 async function travel(target){
  if(fragmentRewards?.busy()||chestAnimating||mode==='moving'||panelMode||d.dataset.boarding||!s.unlocked||mode===target)return;
  d.dataset.boarding='true';update();fragmentRewards?.refresh();
  const from=mode,down=target==='lower';
  // Same actual mast on outbound and reverse leg; the authored valley is a
  // far field and the transparent cabin is the player's foreground.
  const route=shaftRear,tower=shaft;
  const entrance=down?upper:lower,arrival=down?lower:upper,approach=art(down?'r168-approach-refuge':'r168-approach-rimessa');
  await Promise.allSettled([route.decode(),tower.decode(),platform.decode(),approach.decode(),entrance.decode(),arrival.decode(),gem.querySelector('img')?.decode()]);
  if(![route,tower,platform,approach,entrance,arrival].every(x=>x.naturalWidth)){delete d.dataset.boarding;update();message('La cabina non è ancora pronta. Riprova.');return;}
  if(!d.isConnected){delete d.dataset.boarding;return}
  d.dataset.direction=down?'down':'up';mode='moving';update();
  message(down?'Viaggio in funivia verso il rifugio nascosto':'Ritorno verso la Rimessa delle Pale');
  try{const arrived=await EclissiTravelR7.cable({host:d,from:stationSnapshot(entrance,from),to:stationSnapshot(arrival,target),route,tower,cabin:platform,approach,outbound:down,valid:()=>d.isConnected,onFinish:()=>{
   delete d.dataset.boarding;window.__eclissiR82Local.stop(d,'cable');mode=target;update();
   (down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }});if(!arrived&&d.isConnected){delete d.dataset.boarding;mode=from;update();message('Il viaggio non è riuscito. Riprova.');}}catch(e){if(d.isConnected){delete d.dataset.boarding;delete d.dataset.ridePhase;delete d.dataset.rideProgress;mode=from;update();message('Il viaggio non è riuscito. Riprova.');}console.warn('R168 cable route',e);}
 }
 function takeGem(){if(mode!=='lower'||panelMode||fragmentRewards?.busy()||isClaimed())return;localStorage.setItem(GEM,'trovato');onUpdate?.();play('incastro');panelOpen('gem','Frammento speciale Vento','Il frammento apre la serratura speciale della Camera della Rosa dei Venti.');panel.append(art('frammento-speciale','wr-gem-receipt'));window.EclissiRewardFx?.revealLandmark(panel);dismiss('Raccogli');panel.lastElementChild?.addEventListener('click',()=>{window.EclissiRewardFx?.landmark(panel,'img')},{capture:true,once:true});}
 function close(){if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding)return;clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();fragmentRewards?.dispose();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();exit.focus({preventScroll:true});return true;
}
window.VentoSalvage=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
