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

(()=>{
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
    if(start===null){start=now;window.__eclissiR82Local.play(host,"stairs",duration/1000);}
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
 async function cable({host,from,to,route,tower,cabin,outbound,valid=()=>host.isConnected,onFinish,duration=9200}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,route,tower,cabin]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}
  // Tower art silhouette uses its authentic crossbeam, shaft and foot, not a
  // rectangle cut out of the mountains. Points live in the source art's UVs.
  const silhouette=[[.398,.355],[.425,.355],[.425,.351],[.571,.351],[.572,.355],[.61,.355],[.615,.376],[.596,.397],[.568,.405],[.548,.43],[.545,.64],[.55,.74],[.563,.81],[.587,.89],[.49,.94],[.397,.88],[.431,.80],[.449,.74],[.458,.64],[.46,.43],[.435,.405],[.404,.4],[.382,.382]];
  const towerW=tower.naturalWidth||tower.width,towerH=tower.naturalHeight||tower.height;
  let start=null;
  return new Promise(resolve=>{
   function complete(ok){view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){
    if(!valid()){complete(false);return;}
    if(start===null)start=now;
    const t=clamp((now-start)/duration),[W,H]=view.size(),departure=smooth((t-.04)/.15),arrival=smooth((t-.8)/.18);
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#151e27';ctx.fillRect(0,0,W,H);
    if(t<.17){
     const q=smooth(t/.17);cover(ctx,from,W,H,1+2.1*q,.5,outbound?.43:.82);
     // Cabin window frame comes into view while boarding the actual vehicle.
     const cw=W*1.03,ch=cw*(cabin.naturalHeight||cabin.height)/(cabin.naturalWidth||cabin.width);
     if(q>.45){ctx.globalAlpha=smooth((q-.45)/.55);ctx.drawImage(cabin,(W-cw)/2,H-ch+ch*(1-q),cw,ch);ctx.globalAlpha=1;}
    }else if(t<.89){
     const q=clamp((t-.17)/.72),pos=smooth(q),phase=outbound?pos:1-pos;
     const sway=.0045*Math.sin(q*7*Math.PI)*Math.sin(q*Math.PI),roll=.006*Math.sin(q*5*Math.PI)*Math.sin(q*Math.PI);
     // Whole view only rotates with the minute suspended-cabin sway. Distant
     // terrain moves a few pixels; depth of tower is modelled separately.
     ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-roll);ctx.translate(-W/2+sway*W,-H/2);
     if(outbound){ctx.translate(W,0);ctx.scale(-1,1);}
     cover(ctx,route,W,H,1.08+(.07*Math.pow(pos,4)),.5,.41);
     if(outbound){ctx.scale(-1,1);ctx.translate(-W,0);}
     // Reach the same central cable mast in both directions. Its top follows
     // the cable's optical convergence, ascends above the cabin and its foot
     // falls below the cabin floor as the player travels underneath.
     const p=clamp(q/.53),depth=1.08-p;
     if(q<.53){
      const sc=.30/depth,tw=W*sc,th=tw*towerH/towerW;
      // The gondola runs beside the mast, on one of the twin overhead cables:
      // the real pylon passes outside the window on the appropriate side.
      const lateral=(outbound?-1:1)*2.1*W*smooth((p-.69)/.31);
      const topY=H*(.49-.74*Math.pow(p,1.8)),dx=W*.5-tw*.5+lateral,dy=topY-th*.355;
      ctx.save();ctx.beginPath();silhouette.forEach(([u,v],i)=>i?ctx.lineTo(dx+u*tw,dy+v*th):ctx.moveTo(dx+u*tw,dy+v*th));ctx.closePath();ctx.clip();ctx.drawImage(tower,dx,dy,tw,th);ctx.restore();
     }
     ctx.restore();
     // Cabin body remains attached to the camera. It neither travels down the
     // valley as a sticker nor moves independently of the player's perspective.
     const cw=W*1.08,ch=cw*(cabin.naturalHeight||cabin.height)/(cabin.naturalWidth||cabin.width);
     ctx.save();ctx.translate(W/2,H+ch*.13);ctx.rotate(roll*.45);ctx.drawImage(cabin,-cw/2,-ch*1.13,cw,ch);ctx.restore();
    }else{
     const q=smooth((t-.89)/.11);cover(ctx,to,W,H,1+.22*(1-q),.5,.56);
     const cw=W*1.08,ch=cw*(cabin.naturalHeight||cabin.height)/(cabin.naturalWidth||cabin.width);
     ctx.drawImage(cabin,(W-cw)/2,H-ch+ch*q,cw,ch);
    }
    host.dataset.rideProgress=String(Math.round(t*100));if(t<1)requestAnimationFrame(tick);else{delete host.dataset.rideProgress;complete(true);}
   }
   requestAnimationFrame(tick);
  });
 }
 return Object.freeze({stairs,cable,img,clipNear,buildStairs,renderStairs});
})();

if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)'),KEY='eclissi.collaudo.ghiaccio.belvedere.v1';
const rooms=[
 {name:'Ilyra',role:'Ottica della cupola',line:'Da quando l’Idra Criogenica ha preso Nefelarca, la brina ha sigillato ogni passaggio. Dimostrami che puoi proteggere ciò che custodiamo.'},
 {name:'Boreas',role:'Meccanico del belvedere',line:'Ho bloccato l’ultimo ingranaggio per difendere il segreto dell’osservatorio. Se mi superi, libererò il passaggio verso la cupola.'},
 {name:'Veyra',role:'Astronoma custode',line:'La lente ha conservato una traccia celata dal gelo. Supera la mia ultima prova: ti consegnerò la gemma e il suo indizio.'}
];
const n=(tag,cls='',str='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const url=name=>new URL('arte/'+name+'.webp',media).href;
const art=(name,cls='')=>Object.assign(n('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
const button=(cls,label,text='')=>{const e=n('button',cls,text);e.type='button';e.setAttribute('aria-label',label);return e;};
const read=()=>{try{return Math.max(0,Math.min(3,Number(localStorage.getItem(KEY))||0))}catch{return 0}};
const persist=v=>localStorage.setItem(KEY,String(v));
const warm=[];if(new URLSearchParams(location.search).get('c')==='ghiaccio')for(const name of ['sala-1','sala-2','sala-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','gemma']){const i=new Image();i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
let opened=false;
function open({onClose}={}){
 if(opened)return false;opened=true;
 let cleared=read(),i=Math.min(cleared,2),moving=false,talking=false,dead=false,tm,ctx,resize,rewardError='';
 const d=n('dialog','ice-belvedere');d.id='belvedere-del-prisma';d.setAttribute('aria-label','Belvedere del Prisma');
 const world=n('div','ib-world'),plate=n('div','ib-plate'),background=art('sala-'+(i+1),'ib-bg'),gate=n('div','ib-gate'),left=art('anta','ib-leaf left'),right=art('anta','ib-leaf right');gate.append(left,right);
 const actor=button('ib-actor','Parla al custode'),fig=art('custode-'+(i+1),'ib-person');actor.append(fig);
 const passage=button('ib-passage','Entra nella sala successiva');
 const gem=button('ib-gem ib-reward','Raccogli Gemma Ghiaccio');gem.dataset.rewardPart='fragment';gem.append(art('gemma','ib-fragment'));
 const clueBtn=button('ib-clue ib-reward','Raccogli indizio della cripta');clueBtn.dataset.rewardPart='clue';
 const clueImage=window.EclissiAnelloCripta?.clueImage('ghiaccio','ib-clue-art');
 if(clueImage){clueBtn.append(clueImage);clueBtn.setAttribute('aria-label','Raccogli '+clueImage.alt);}
 const shadow=(el)=>{const s=n('span','ib-reward-contact');s.setAttribute('aria-hidden','true');el.prepend(s);};shadow(gem);shadow(clueBtn);
 plate.append(background,gate,actor,passage,gem,clueBtn);world.append(plate);
 const top=n('header','ib-top'),exit=button('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,n('h2','','Belvedere del Prisma'));
 const caption=n('p','ib-caption');caption.role='status';
 const speech=n('section','fa-speech ib-dialogue'),portrait=art('ritratto-'+(i+1),'fa-speech-portrait ib-portrait'),copy=n('div','fa-speech-copy ib-copy'),name=n('h3'),role=n('small'),quote=n('p','fa-quote'),actions=n('div','ib-actions'),challenge=button('jade-key ib-action','Continua senza duello nella prova','Continua'),dismiss=button('jade-key ib-action','Chiudi','Chiudi');actions.append(challenge,dismiss);copy.append(name,role,quote,actions);speech.append(portrait,copy);
 d.append(world,top,caption,speech);document.body.append(d);
 function sound(kind){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;ctx??=new AudioContext();void ctx.resume().catch(()=>{});const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(kind==='gem'?490:80,t);osc.frequency.exponentialRampToValueAtTime(kind==='gem'?880:38,t+.68);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.055,t+.14);gain.gain.exponentialRampToValueAtTime(.001,t+.78);osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.8)}catch{}}
 const motionCache=new Map();
 function prepareMotion(number){
  if(motionCache.has(number))return motionCache.get(number);
  const image=new Image(),entry={image,ready:false};motionCache.set(number,entry);
  image.src=url('custode-'+number+'-motion');
  void image.decode().then(()=>{entry.ready=true;entry.image=null;if(!dead&&i+1===number)render();}).catch(()=>{entry.failed=true;});
  return entry;
 }
 function render(){
 const done=cleared>i,g=rooms[i],ledger=window.EclissiAnelloCripta?.read(),gemTaken=ledger?.fragments?.ghiaccio===true,clueTaken=!!window.EclissiAnelloCripta?.discoveredClue('ghiaccio'),summit=i===2&&done&&!moving;
 d.dataset.room=String(i+1);d.dataset.action=moving?'moving':done?'cleared':'closed';
 const sceneSrc=url('sala-'+(i+1));if(background.src!==sceneSrc)background.src=sceneSrc;
 const sceneReady=background.complete&&background.naturalWidth>0;
 d.dataset.sceneReady=String(sceneReady);plate.style.visibility=sceneReady?'visible':'hidden';
 const active=sceneReady&&!reduced.matches&&!moving&&!talking;
 const cache=active?prepareMotion(i+1):null,animated=!!cache?.ready&&active;
 const custodeSrc=url('custode-'+(i+1)+(animated?'-motion':''));
 if(fig.src!==custodeSrc)fig.src=custodeSrc;
 actor.dataset.animation=animated?'native':active?'static-loading':'static';
 gate.hidden=!sceneReady||i===2;actor.hidden=!sceneReady||done||talking||moving;actor.disabled=true;actor.setAttribute('aria-label','Parla con '+g.name);
 passage.hidden=!sceneReady||!done||moving||i===2;
 gem.hidden=!sceneReady||!summit||gemTaken;clueBtn.hidden=!sceneReady||!summit||clueTaken||!clueImage;
 speech.hidden=!talking;
 caption.hidden=talking||moving;caption.textContent=!sceneReady?'Caricamento…':rewardError||(!done?'Il passaggio si libera…':i<2?'Entra nella sala successiva':gemTaken&&clueTaken?'Gemma e indizio raccolti':gemTaken?'Raccogli l’indizio':clueTaken?'Raccogli la gemma':'Raccogli la gemma e l’indizio');
 }
 actor.onclick=()=>{if(moving||cleared>i)return;talking=true;const g=rooms[i];name.textContent=g.name;role.textContent=g.role;quote.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true})};
 dismiss.onclick=()=>{talking=false;render();actor.focus({preventScroll:true})};
 function openPassage(){if(moving||cleared!==i||dead)return;talking=false;moving=true;render();window.__eclissiR82Local.play(d,"ice",reduced.matches?.12:1.85);tm=setTimeout(()=>{if(dead)return;cleared=i+1;persist(cleared);moving=false;render();if(i===2){if(!gem.hidden||!clueBtn.hidden)window.EclissiRewardFx?.play('reveal',{count:Number(!gem.hidden)+Number(!clueBtn.hidden),kind:'landmark'});(!gem.hidden?gem:!clueBtn.hidden?clueBtn:exit).focus({preventScroll:true});}else passage.focus({preventScroll:true})},reduced.matches?50:1850)};
 passage.onclick=async()=>{
  if(moving||cleared<=i||i>=2||dead)return;
  const next=i+1,from=art('sala-'+(i+1)),to=art('sala-'+(next+1)),wall=EclissiTravelR7.img(new URL('../locks/art/permafrost-room-1.webp',media).href);moving=true;
  // The door has already opened after the challenge. Do not replay the lock
  // animation while the player physically walks up the next staircase.
  d.dataset.action='cleared';passage.hidden=true;actor.hidden=true;caption.hidden=true;exit.hidden=true;
  const finish=()=>{if(dead)return;i=next;moving=false;exit.hidden=false;render();openPassage();actor.focus({preventScroll:true})};
  await EclissiTravelR7.stairs({host:d,from,to,materialImage:from,wallImage:wall,style:'ice',up:true,anchor:[i===0?.524:.499,i===0?.55:.52],valid:()=>!dead&&d.isConnected,onFinish:finish});
 };
 function pick(el,kind){
  if(i!==2||cleared!==3||moving||dead||el.hidden)return;
  const result=window.EclissiAnelloCripta?.collectPart('ghiaccio',kind);
  if(!result?.ok){rewardError='Non è stato possibile raccogliere. Riprova.';render();return;}
  rewardError='';
  if(result.first&&!window.EclissiRewardFx?.pickup(el,'inventory'))sound('gem');
  render();
  (!gem.hidden?gem:!clueBtn.hidden?clueBtn:exit).focus({preventScroll:true});
 }
 gem.onclick=()=>pick(gem,'fragment');clueBtn.onclick=()=>pick(clueBtn,'clue');
 function close(){if(dead||d.dataset.journeyProgress!==undefined)return;dead=true;opened=false;motionCache.clear();clearTimeout(tm);resize?.disconnect();if(ctx)void ctx.close().catch(()=>{});d.close();d.remove();onClose?.()}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(d.dataset.journeyProgress!==undefined)return;if(talking)dismiss.click();else close()};
 try{const h=window.parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(h&&f){const update=()=>d.style.setProperty('--ib-hud',Math.max(0,h.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');resize=new ResizeObserver(update);resize.observe(h);resize.observe(f);update()}}catch{}
 background.addEventListener('load',()=>{if(!dead){render();openPassage();}});background.addEventListener('error',()=>{if(!dead){caption.textContent='Caricamento interrotto. Rientra nel Belvedere.';caption.hidden=false;}});
 d.showModal();render();if(background.complete&&background.naturalWidth)openPassage();exit.focus({preventScroll:true});return true;
}
window.GhiaccioLandmark=Object.freeze({open});
})();

/* R80 reward hook */
