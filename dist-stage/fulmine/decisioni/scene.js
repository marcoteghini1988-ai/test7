/* R104 authored mechanical contact and discrete footsteps */
;(()=>{'use strict';if(window.__eclissiR104Foley)return;
const W=window,D=document,voices=new Set(),cache=new Map(),stats={};let ac,master,armed=false;
const volume=()=>{try{const v=localStorage.getItem('eclissi_volume_sfx');return localStorage.getItem('eclissi_muted_sfx')==='true'?0:v==null?100:Math.max(0,Math.min(100,Number(v)||0))}catch{return 0}};
function valid(d){try{if(!d?.isConnected||!d.open||d.hidden||D.hidden||!volume())return false;let w=W;while(w!==w.top){const f=w.frameElement;if(!f?.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"]')||!f.getBoundingClientRect().width)return false;w=w.parent}return !w.document.hidden}catch{return false}}
function ensure(){if(!armed||!volume())return false;try{if(!ac){const C=W.AudioContext||W.webkitAudioContext;if(!C)return false;ac=new C();master=ac.createGain();master.gain.value=.72;master.connect(ac.destination)}if(ac.state==='suspended')void ac.resume().catch(()=>{});return true}catch{return false}}
function render(name,len){const key=name+':'+len;if(cache.has(key))return cache.get(key);const rate=24000,b=ac.createBuffer(1,Math.round(len*rate),rate),a=b.getChannelData(0);let seed=487391+name.length*191,lo=0,mid=0;const hit=(t,f,d)=>t<0?0:Math.sin(2*Math.PI*f*t)*Math.exp(-t*d),pulse=(t,d)=>t<0?0:Math.exp(-t*d);for(let i=0;i<a.length;i++){const t=i/rate,q=t/len;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;lo=.965*lo+.035*n;mid=.70*mid+.30*n;const hi=n-mid;let x=0;
 if(name==='lock'){for(const [at,v] of [[.018,1],[.116,.76]]){const z=t-at;x+=v*(.35*hi*pulse(z,80)+.23*hit(z,820,38)+.12*hit(z,1830,50)+.14*hit(z,315,30))}}
 else if(name==='hatch'){const sweep=Math.sin(Math.PI*q)**1.4;const grain=.55+.45*Math.sin(2*Math.PI*(8*t+2*t*t));x+=sweep*(lo*1.6+mid*.28)*grain+.09*sweep*hit(t,83,1.3);let z=t-.91*len;x+=.42*hit(z,69,12)+.24*hit(z,165,25)+.38*mid*pulse(z,27)+.14*hi*pulse(z,58);x+=.17*hi*pulse(t-.008,70)}
 else if(name==='door-wood'||name==='door-glass'){const glass=name==='door-glass',move=Math.sin(Math.PI*q)**1.2,z=t-.88*len;x=move*(glass?.38*mid+.32*hi:.95*lo+.32*mid)*(.78+.22*Math.sin(2*Math.PI*17*t))+.22*hit(t-.018,glass?1230:175,24)+.2*hit(z,glass?920:105,25)+.27*mid*pulse(z,28)+.15*hi*pulse(z,82)}
 else {const z=t-.015,u=t-.077;const f=name==='step-up'?108:79;x=.38*hit(z,f,22)+.20*hit(z,192,32)+.54*lo*pulse(z,20)+.23*mid*pulse(z,38)+.14*hi*pulse(z,70)+.12*mid*pulse(u,64)+.08*hit(u,147,44)}
 const edge=Math.min(1,t/.004,(len-t)/.018);a[i]=Math.max(-.86,Math.min(.86,x*edge));}cache.set(key,b);return b}
function play(d,name,len,gain=.95){if(!valid(d)||!ensure())return false;const b=render(name,len),n=ac.createBufferSource(),g=ac.createGain();g.gain.value=gain;n.buffer=b;n.connect(g).connect(master);const v={n,d,name};voices.add(v);n.onended=()=>voices.delete(v);n.start();stats[name]=(stats[name]||0)+1;return true}
function sweep(){for(const v of [...voices])if(!valid(v.d)){voices.delete(v);try{v.n.stop()}catch{}}}
function arm(e){if(!e.isTrusted)return;armed=true;ensure()}
D.addEventListener('pointerdown',arm,true);D.addEventListener('keydown',arm,true);D.addEventListener('visibilitychange',sweep);W.addEventListener('storage',sweep);W.addEventListener('eclissi:r90-volume',sweep);W.addEventListener('pagehide',()=>{for(const v of [...voices]){try{v.n.stop()}catch{}}voices.clear();try{ac?.suspend()}catch{}});new MutationObserver(sweep).observe(D.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-presente']});
W.__eclissiR104Foley=Object.freeze({play,snapshot:()=>({cues:{...stats},active:[...voices].map(v=>v.name),volume:volume()})});})();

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
 function openApproach(ctx,im,W,H,zoom,anchor,q){
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;const base=Math.max(W/iw,H/ih),dw=iw*base*zoom,dh=ih*base*zoom;
  const x=ease((W-dw)/2,W/2-anchor[0]*dw,q),y=ease((H-dh)/2,H*.54-anchor[1]*dh,q);ctx.drawImage(im,x,y,dw,dh);
 }
 function material(source,style,wallImage=source){
  if(style==='ice')return {wall:normalized(wallImage,.35,.36,.30,.23),floor:normalized(wallImage,.33,.79,.34,.15),riser:normalized(source,.28,.69,.43,.025),rail:normalized(source,.45,.245,.08,.025)};
  if(style==='light')return {wall:normalized(source,.43,.42,.12,.12),floor:normalized(source,.30,.81,.45,.16),riser:normalized(source,.13,.61,.12,.07),rail:normalized(source,.205,.44,.025,.18)};
  return {wall:normalized(source,.72,.24,.13,.075),floor:normalized(source,.28,.84,.42,.13),riser:normalized(source,.035,.507,.11,.025),rail:normalized(source,.244,.367,.018,.10)};
 }
 // Host callbacks mutate game state only after the actual route has finished.
 async function stairs({host,from,to,materialImage=from,wallImage=materialImage,style='ice',up=true,anchor=[.5,.51],duration=6550,valid=()=>host.isConnected,onFinish,finishAnchor=[.5,.51]}){
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([from,to,materialImage,wallImage]);if(!valid())return false;
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}
  const sgn=up?1:-1,geo=buildStairs(sgn,material(materialImage,style,wallImage),normalized(to,Math.max(0,finishAnchor[0]-.155),Math.max(0,finishAnchor[1]-.12),.31,.24));
  let start=null,frame=0;
  return new Promise(resolve=>{
   function complete(ok){view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){
    if(!valid()){complete(false);return;}
    if(start===null)start=now;
    const t=clamp((now-start)/duration),[W,H]=view.size();
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
    if(t<.16){
     const q=smooth(t/.16);openApproach(ctx,from,W,H,1+3.4*q,anchor,q);
    }else if(t<.90){
     const q=(t-.16)/.74,course=smooth(q),z=ease(.03,finish-1.43,course),step=(z-begin)/stepDepth,walking=clamp((z-begin)/.6)*clamp((end+1-z)/.9);
     // Vertical grade is based on the real flight slope, with a tiny organic
     // head bob for each tread. Ascent and descent follow opposite gradients.
     const bob=.045*Math.sin(step*Math.PI*2)*walking;
     const pitch=sgn*.14*walking;
     const camera={x:.026*Math.sin(step*Math.PI)*walking,y:geo.gh(z)+1.62+bob,z,pitch};
     renderStairs({ctx,W,H,geometry:geo,camera});
     if(q<.09){ctx.globalAlpha=(1-smooth(q/.09));openApproach(ctx,from,W,H,4.4,anchor,1);ctx.globalAlpha=1;}
    }else{
     const q=smooth((t-.90)/.10),z=finish-1.43;
     // Settle exactly onto the destination's normal framing as the player
     // emerges from the portal, after every tread has already been passed.
     renderStairs({ctx,W,H,geometry:geo,camera:{x:0,y:geo.gh(z)+1.62,z,pitch:0}});
     ctx.globalAlpha=smooth(q/.35);openApproach(ctx,to,W,H,1+3.4*(1-q),finishAnchor,1-q);ctx.globalAlpha=1;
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
 // R10. A photographed shaft, with two independently authored directions.
 // Every move uses the actual mouth/landing in image coordinates. The
 // perspective flight is image-based depth projection: near rails, walls
 // and treads move faster than the far opening. No geometric dummy corridor.
 function r10fit(host,im,city,upper,W,H){
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  if(upper){
   const ratio=Math.max(W/1024,H/1536);
   return {x:(W-1024*ratio)/2,y:H-1536*ratio,w:1024*ratio,h:1536*ratio};
  }
  const sc=Math.max(W/iw,H/ih),w=iw*sc,h=ih*sc,crop=Math.max(0,(w-W)/2);
  if(im.dataset?.r105Cellar==='true')return{x:(W-w)/2,y:(H-h)/2,w,h};const stair=city==='fulmine'?.18:.20;
  return{x:W/2+Math.min(crop,Math.max(0,W*.13-(w*stair-crop)))-w/2,y:(H-h)/2,w,h};
 }
 const r10point=(r,[x,y])=>[r.x+x*r.w,r.y+y*r.h];
 function r10drawFit(ctx,im,W,H,r){ctx.drawImage(im,r.x,r.y,r.w,r.h);}
 function r10bounds(poly){
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);return{l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
 }
 function r10focus(fit,poly,W,H,p,overscan=2.3){
  // First turn the camera to the visible threshold, THEN advance. Keeping
  // gaze separate from magnification avoids zooming across the chest lids.
  const box=r10bounds(poly),cx=(box.l+box.r)/2,cy=(box.t+box.b)/2,
    goal=Math.max(1.05,overscan*W/((box.r-box.l)*fit.w),overscan*H/((box.b-box.t)*fit.h));
  const z=Math.pow(goal,smooth(p)),w=fit.w*z,h=fit.h*z;
  const ax=smooth(clamp(p/.44)),baseCx=(W/2-fit.x)/fit.w,baseCy=(H/2-fit.y)/fit.h;
  let x=W/2-ease(baseCx,cx,ax)*w,y=H/2-ease(baseCy,cy,ax)*h;
  if(w>=W)x=clamp(x,W-w,0);if(h>=H)y=clamp(y,H-h,0);
  return{x,y,w,h};
 }
 function r10path(ctx,polygon){ctx.beginPath();polygon.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
 function r10flightFit(im,W,H){
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.max(W/iw,H/ih);
  return{x:(W-iw*s)/2,y:(H-ih*s)/2,w:iw*s,h:ih*s};
 }
 function r10mesh(ctx,im,W,H,move,vanish,up){
  const fit=r10flightFit(im,W,H),v=r10point(fit,vanish),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  r10drawFit(ctx,im,W,H,fit);
  // Approximate photo depth by the actual scene's vanishing point: the
  // central doorway stays distant while close stair nosing and railings pass
  // the viewer. Small, linear forward displacement plus a modest eye bob.
  const prog=smooth(move),travel=.74*prog,bob=.004*H*Math.sin(move*Math.PI*16)*Math.sin(Math.PI*move);
  function project([u,vv]){
   const vertical=vv>=vanish[1]?(vv-vanish[1])/(1-vanish[1]):(vanish[1]-vv)/vanish[1];
   const horizontal=Math.abs(u-vanish[0])/Math.max(vanish[0],1-vanish[0]);
   // The distant room and its doorframe are one rigid photographic plane.
   const threshold=up?vanish[1]+.14:.66,near=clamp((vv-threshold)/(1-threshold)),depth=1.38+5.0*(1-near)**1.55,
     k=depth/(depth-travel),a=fit.x+u*fit.w,b=fit.y+vv*fit.h;
   return {u,v:vv,sx:v[0]+(a-v[0])*k,sy:v[1]+(b-v[1])*k+bob+(up?.024:-.018)*H*prog};
  }
  if(move>0.001){
   const texture={im,x:0,y:0,w:iw,h:ih},cols=1,rows=28;
   const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>project([i/cols,j/rows])));
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];
    affine(ctx,texture,a,b,c);affine(ctx,texture,a,c,d);
   }
  }
  return p=>{const a=project(p);return [a.sx,a.sy]};
 }
 function r10mixRect(a,b,q){return{x:ease(a.x,b.x,q),y:ease(a.y,b.y,q),w:ease(a.w,b.w,q),h:ease(a.h,b.h,q)};}
 function r10arrival(fit,W,H,up){
  // Return to the upper room at eye level, seeing the actual open chests
  // straight ahead and the hatch rim below. For descent settle from the
  // left stair landing, not a crop zooming into the pedestal.
  const z=up?1.18:1.04,w=fit.w*z,h=fit.h*z;
  const cx=up?.50:clamp((W/2-fit.x)/fit.w-.025,.25,.72),cy=up?.42:clamp((H/2-fit.y)/fit.h+.012,.25,.72);
  return{x:clamp(W/2-w*cx,W-w,0),y:clamp(H/2-h*cy,H-h,0),w,h};
 }
 function r10enter(ctx,start,startFit,poly,flight,flightFit,W,H,q){
  const r=r10focus(startFit,poly,W,H,q,2.4);
  r10drawFit(ctx,start,W,H,r);
  if(q>.58){
   ctx.save();r10path(ctx,poly.map(p=>r10point(r,p)));ctx.clip();
   ctx.globalAlpha=smooth((q-.58)/.13);r10drawFit(ctx,flight,W,H,flightFit);ctx.restore();
  }
 }
 function r10exit(ctx,offCtx,off,flight,W,H,q,vanish,portal,end,endRect,up){
  // First project the same flight's final camera, then move toward its
  // true aperture. Mask the destination INSIDE the architecture until the
  // opening crosses the whole screen. Frame and rails stay in front.
  offCtx.setTransform(1,0,0,1,0,0);offCtx.globalAlpha=1;
  const project=r10mesh(offCtx,flight,W,H,1,vanish,up),poly=portal.map(project).map(([x,y])=>[x/W,y/H]);
  const fit={x:0,y:0,w:W,h:H},r=r10focus(fit,poly,W,H,q,2.5);
  r10drawFit(ctx,off,W,H,r);
  if(q>.46){
   ctx.save();r10path(ctx,poly.map(p=>r10point(r,p)));ctx.clip();ctx.globalAlpha=smooth((q-.46)/.12);
   r10drawFit(ctx,end,W,H,endRect);ctx.restore();
  }
 }
 // R30: separate photographed directions, physically correct opposite landing.
 // Keep a steady first-person travel speed with actual rails and stair risers.
 function r30camera(fit,centre,W,H,scale,progress,bob=0){
  const w=fit.w*scale,h=fit.h*scale;
  const x=clamp(W/2-centre[0]*w,W-w,0),y=clamp(H/2-centre[1]*h+bob,H-h,0);
  return {x,y,w,h};
 }
 function r30threshold(fit,poly,W,H,time,overscan=1.12){
  const box=r10bounds(poly),focus=[(box.l+box.r)/2,(box.t+box.b)/2],origin=[(W/2-fit.x)/fit.w,(H/2-fit.y)/fit.h];
  const p=smooth(time),goal=Math.max(1.04,overscan*W/((box.r-box.l)*fit.w),overscan*H/((box.b-box.t)*fit.h));
  return r30camera(fit,[ease(origin[0],focus[0],p),ease(origin[1],focus[1],p)],W,H,Math.pow(goal,p),p,0);
 }
 function r30step(ctx,im,fit,W,H,t,up,vanish){
  // The actual step nosings and handrails move with the camera, not independently.
  const prog=clamp(t),z=1+1.00*prog,origin=[(W/2-fit.x)/fit.w,(H/2-fit.y)/fit.h];
  const centre=[ease(origin[0],vanish[0],prog),ease(origin[1],vanish[1],prog)];
  const bob=Math.sin(prog*6*Math.PI)*Math.sin(Math.PI*prog)*H*.003;
  const r=r30camera(fit,centre,W,H,z,prog,bob);
  r10drawFit(ctx,im,W,H,r);return r;
 }
 function r30blend(ctx,im,r,opacity){ctx.save();ctx.globalAlpha=smooth(opacity);r10drawFit(ctx,im,0,0,r);ctx.restore();}
 async function stairs10({host,upper,lower,landing,style,city,mouth,flight:preloaded,up=false,turnStart=null,valid=()=>host.isConnected,onFinish,duration=5100}){
  const flight=preloaded;
  const destination=up?landing:lower;
  if(reduced()){if(valid())onFinish?.();return true;}
  await ready([upper,lower,flight,destination,...(turnStart?[turnStart]:[])]);if(!valid())return false;
  if(![upper,lower,flight,destination].every(im=>im?.naturalWidth)){if(valid())onFinish?.();return true;}
  const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}
  view.layer.style.visibility='hidden';view.c.dataset.r174Props=lower.dataset?.r174Props||'';view.c.dataset.r174Pose=lower.dataset?.r174Pose||'';
  const reveal=()=>{view.layer.style.visibility='visible';view.c.dataset.r174FirstFrame='true';};
  const hatch=mouth.map(([x,y])=>[x/1024,y/1536]);
  const stair=city==='fulmine'?[[.015,.15],[.385,.145],[.337,.44],[.245,.72],[.015,.73]]:[[.005,.10],[.27,.10],[.29,.50],[.25,.66],[0,.66]];
  const entrance=up?stair:hatch,vanish=up?[.50,city==='fulmine'?.36:.29]:[.50,.49];
  let startTime=null,r104Previous=0;
  return new Promise(resolve=>{
   function complete(ok){delete host.dataset.journeyProgress;delete host.dataset.r10Route;view.remove();if(ok&&valid())onFinish?.();resolve(ok);}
   function tick(now){
    if(!valid()){complete(false);return;}if(startTime===null){startTime=now;/* R84 HFL actual stair phase cue from runtime */}
    const turnMs=up&&turnStart?.naturalWidth?380:0,elapsed=now-startTime,[W,H]=view.size();if(elapsed<turnMs){const a=smooth(elapsed/turnMs),p=r10fit(host,turnStart,city,false,W,H),q=r10fit(host,lower,city,false,W,H),fit=Object.fromEntries(['x','y','w','h'].map(k=>[k,p[k]+(q[k]-p[k])*a]));ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;r10drawFit(ctx,turnStart,W,H,fit);ctx.globalAlpha=a;r10drawFit(ctx,lower,W,H,fit);ctx.globalAlpha=1;reveal();requestAnimationFrame(tick);return;}const t=clamp((elapsed-turnMs)/duration);
    const start=up?lower:upper, startFit=r10fit(host,start,city,!up,W,H), flightFit=r10flightFit(flight,W,H);
    const endFit=up?r10flightFit(destination,W,H):r10fit(host,destination,city,false,W,H);
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
    // Approach the real opening; keep the photograph opaque and the jamb in place.
    if(t<.28){
     const q=t/.28,r=r30threshold(startFit,entrance,W,H,q);
     r10drawFit(ctx,start,W,H,r);
     if(q>.48){
      ctx.save();r10path(ctx,entrance.map(p=>r10point(r,p)));ctx.clip();ctx.globalAlpha=smooth((q-.48)/.25);r10drawFit(ctx,flight,W,H,flightFit);ctx.restore();
      // The viewpoint then crosses the threshold, so the flight fills the whole camera.
      if(q>.78)r30blend(ctx,flight,flightFit,(q-.78)/.22);
     }
     host.dataset.r10Route=up?'approach-same-stairs':'open-hatch';
    }else if(t<.82){
     r30step(ctx,flight,flightFit,W,H,(t-.28)/.54,up,vanish);host.dataset.r10Route=up?'ascending-facing-away':'descending-stairs';
    }else{
     // End in authored eye-level photographs. In ascent, never draw the chest wall.
     const q=(t-.82)/.18;
     r30step(ctx,flight,flightFit,W,H,1,up,vanish);r30blend(ctx,destination,endFit,q);
     host.dataset.r10Route=up?'emerge-opposite-wall':'arrive-pedestal';
    }
    if(t>=.28&&t<=.82&&t-r104Previous<.12&&[.325,.415,.505,.595,.685,.775].some(k=>r104Previous<k&&t>=k))window.__eclissiR104Foley?.play(host,up?'step-up':'step-down',.23,.9);r104Previous=t;host.dataset.journeyProgress=String(Math.round(t*100));reveal();if(t<1)requestAnimationFrame(tick);else complete(true);
   }
   requestAnimationFrame(tick);
  });
 }

 return Object.freeze({stairs,stairs10,cable,img,clipNear,buildStairs,renderStairs});
})();

// R70 independent art-textured chest assembly. All authored components remain
// at their original world coordinates; only the hinged lid rotates.
const R70_BAULI=(()=>{
 const spec=[
 {x:166,y:940,w:219,h:248,hinge:119,rear:87,top:118,bandTop:114,bandEnd:144},
 {x:396,y:954,w:236,h:261,hinge:126,rear:121,top:154,bandTop:145,bandEnd:183},
 {x:657,y:900,w:167,h:296,hinge:105,rear:78,top:101,bandTop:95,bandEnd:131}
 ];
 const parts=['top','band','shell','cavity','face','lid'];
 const imgs=[],memo=new WeakMap();let loaded;
 const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function prepare(base){
  if(!loaded)loaded=Promise.all(spec.map(async (_,i)=>{
   const map={};await Promise.all(parts.map(async name=>{const im=new Image();im.src=new URL('r70-chest'+i+'-'+name+'.webp',base).href;await im.decode();map[name]=im;}));await window.EclissiRigidChests.prepare('fulmine'+i);imgs[i]=map;
  }));
  return loaded;
 }
 // Project a textured face along its common hinge coordinates. The same
 // anchor controls lid top, bevel and reverse face; there is never a sprite
 // substitution or a detached moving image.
 function drawPlane(g,im,y0,y1,v0,v1,opacity=1){
  if(opacity<=.001||Math.abs(v1-v0)<.1)return;
  g.save();g.globalAlpha=opacity;g.translate(0,v0);g.scale(1,(v1-v0)/(y1-y0));g.translate(0,-y0);g.drawImage(im,0,0);g.restore();
 }
 function draw(canvas,i,p){
  p=clamp(p);const a=spec[i],m=imgs[i],g=canvas.getContext('2d');const {w,h,hinge,rear,top,bandTop,bandEnd}=a;
  if(!m)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  g.clearRect(0,0,w,h);
  // Real contact shade anchored to the bottom footprint; it never moves with lid.
  g.save();g.translate(w/2,h-7);g.scale(w*.48,11);const shade=g.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'rgba(12,7,3,.72)');shade.addColorStop(.55,'rgba(12,7,3,.48)');shade.addColorStop(1,'rgba(12,7,3,0)');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
  window.EclissiRigidChests.fulmineDraw(g,m,a,i,p);
  // Body faces remain fixed when a chest is open or when returning to the room.
  memo.set(canvas,{i,p});canvas.dataset.progress=String(p.toFixed(3));
 }
 function set(canvas,i,p){cancelAnimationFrame(canvas._r70Frame||0);window.EclissiRigidChests.stop(canvas);draw(canvas,i,p)}
 function animate(canvas,i,duration=1184,done){cancelAnimationFrame(canvas._r70Frame||0);window.EclissiRigidChests.anim(canvas,p=>draw(canvas,i,p),Number(canvas.dataset.progress??0),1,duration-35,done)}
 async function travel(paint,chests){
  // The stair animation requires a full image. Rasterize the current independent
  // chest surfaces onto the cleansed transition photograph, just for that route.
  await paint.decode();const c=document.createElement('canvas');c.width=1024;c.height=1536;const g=c.getContext('2d');g.drawImage(paint,0,0,1024,1536);
  // The camera enters this exact live room. Preserve any currently
  // rendered workers on the bank in the approach frame, without changing
  // their animation or role. Their layer remains independent in gameplay.
  const world=chests[0]?.b.closest('.fd-world'),wr=world?.getBoundingClientRect();
  if(wr?.width&&wr?.height){
   for(const e of world.querySelectorAll('.fd70-ledger,.fd70-figure')){
    if(e instanceof HTMLImageElement&&!e.complete)continue;
    const r=e.getBoundingClientRect(),x=(r.left-wr.left)*1024/wr.width,y=(r.top-wr.top)*1536/wr.height,w=r.width*1024/wr.width,h=r.height*1536/wr.height;
    if(w<1||h<1)continue;
    g.save();g.filter=e.classList.contains('fd70-figure')?'brightness(.91) saturate(.88) drop-shadow(2px 3px 1px #130a0670)':'brightness(.88)';g.drawImage(e,x,y,w,h);g.restore();
   }
  }
  chests.forEach((v,i)=>{const a=spec[i];g.drawImage(v.art,a.x,a.y,a.w,a.h)});
  const result=new Image();result.src=c.toDataURL('image/webp',.94);await result.decode();return result;
 }
 return Object.freeze({prepare,set,animate,travel});
})();

const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const source=new URL('fulmine-room-base-r10.webp',base).href, demoKey='eclissi.collaudo.fulmine.decisioni.amici.v1';
const paint=new Image();paint.decoding='async';paint.src=source;
let dialog=null,opening=false;
const letters=['F','U','L'], positions=[[174,1012,203,174],[404,1058,220,155],[665,977,151,217]];
const rewards=['Crediti Fulmine','Pacchetto Fulmine','Risorsa Fulmine'];
const officialExit='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const node=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
const button=(text,action,cls='fd-action')=>{const b=node('button',cls,text);b.type='button';b.addEventListener('click',action);return b;};
const pos=(el,[x,y,w,h])=>{for(const [k,v] of [['left',x/1024],['top',y/1536],['width',w/1024],['height',h/1536]])el.style[k]=(v*100)+'%';return el;};
function load(){
 try{const x=JSON.parse(localStorage.getItem(demoKey)||sessionStorage.getItem(demoKey)||'{}');
  const count=Number.isInteger(x.count)?Math.min(3,Math.max(0,x.count)):0;
  return {count,unlocked:count===3&&x.unlocked===true};
 }catch{return{count:0,unlocked:false};}
}
async function open({onClose,onError}={}){
 if(opening||dialog?.isConnected)return false;opening=true;
 try{
  await paint.decode();await R70_BAULI.prepare(base);if(!paint.naturalWidth)throw Error('Missing room');
  const el=node('dialog','fd-room');el.setAttribute('aria-label','Stanza delle decisioni');
  const world=node('div','fd-world'), scene=paint.cloneNode();scene.className='fd-art';scene.draggable=false;scene.alt='';
  world.append(scene);
  const title=node('header','fd-title');
  title.append(node('h2','','Stanza delle decisioni'));
  const exit=button('',close,'fd-exit');exit.setAttribute('aria-label','Torna in città');exit.title='Torna in città';exit.innerHTML=officialExit;
  const panel=node('section','fd-panel');panel.hidden=true;
  const status=node('p','fd-status');status.setAttribute('role','status');
  const footer=node('div','fd-footer');footer.setAttribute('aria-label','Lettere raccolte');
  const output=node('span','fd-count');
  const collected=node('output','r30-collected');collected.setAttribute('aria-label','Lettere raccolte');
  footer.append(output,collected);
  let s=load(), mode='owner', input=[], sound=null, timer=0, toastTimer=0, closing=false;
  const save=()=>{try{localStorage.setItem(demoKey,JSON.stringify(s));sessionStorage.removeItem(demoKey);}catch{}};save();
  const coinLayer=pos(node('span','fd-coin-layer'),positions[0]);coinLayer.setAttribute('aria-hidden','true');
  coinLayer.append(node('span','fd-coin','✦'));
  const chests=positions.map((box,i)=>{
   const b=pos(button('',()=>inspect(i),'fd-chest'),box);
   const [x,y,w,h]=box;
   b.dataset.chest=String(i);b.dataset.selected='false';b.setAttribute('aria-pressed','false');
   for(const [key,value] of [['photo-x',x/(1024-w)],['photo-y',y/(1536-h)],['photo-w',1024/w],['photo-h',1536/h]])
    b.style.setProperty('--'+key,(value*100)+'%');
   const accent=node('span','fd-seam');
   const label=node('span','fd-letter r30-letter');label.hidden=true;label.setAttribute('aria-hidden','true');
   const art=node('canvas','r9-chest-art r70-chest-assembly');art.setAttribute('aria-hidden','true');art.hidden=false;R70_BAULI.set(art,i,i<s.count?1:0);b.append(art,accent,label);world.append(b);
   return {b,label,art,opened:i<s.count,settled:false,timer:0,letterTimer:0,revealing:false};
  });
  const hatch=pos(button('',showLock,'fd-hatch'),[139,1204,746,314]);
  const hatchMark=node('span','fd-hatch-mark');hatch.append(hatchMark);
  const r8Hatch=node('canvas','r8-hatch-art');r8Hatch.setAttribute('aria-hidden','true');hatch.prepend(r8Hatch);
  const r8OpenPaint=EclissiTravelR7.img(new URL('fulmine-room-open-r10.webp',base).href);let r8WasOpen=s.unlocked,r8OpenTimer=0;
  const r10Flights={down:EclissiTravelR7.img(new URL('fulmine-down-stairs-r30.webp',base).href),up:EclissiTravelR7.img(new URL('fulmine-up-stairs-r30.webp',base).href),landing:EclissiTravelR7.img(new URL('fulmine-landing-r30.webp',base).href)};
  const r39Door={open:EclissiTravelR7.img(new URL('fulmine-open-r39.webp',base).href),leaf:EclissiTravelR7.img(new URL('fulmine-leaf-r39.webp',base).href)};
  const r9HatchRevision=true;
  const r8ShowHatch=()=>{const open=s.unlocked,src=suffix=>new URL('fulmine-hatch-'+suffix+'.webp',base).href;
   r8Hatch.hidden=false;window.EclissiRigidChests.hatchAttach(r8Hatch,'fulmine',src('closed'),src('open'),open);
   if(open&&!r8WasOpen)window.__eclissiR104Foley?.play(el,'hatch',matchMedia('(prefers-reduced-motion: reduce)').matches?.24:1.372,.97);r8WasOpen=open;
  };
  const mounted=makeLock('fd-mounted-lock');
  hatch.append(mounted);
  world.append(hatch,coinLayer);
  function lockPart(file,cls){
   const el=node('img',cls);el.alt='';el.draggable=false;el.src=new URL('lucchetto-'+file+'.webp',base).href;return el;
  }
  function makeLock(cls){
   const lock=node('span',cls);lock.setAttribute('aria-hidden','true');
   const pic=node('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none';lock.append(lockPart('attacco','fd-lock-mount'),pic);return lock;
  }
  el.append(world,title,exit,footer,panel,status);
 function allineaHudStanza(){
 const observers=[], contexts=[window];let target=null,raf=0,stopped=false;
 const update=()=>{
  if(stopped)return;
  try{
   let scope=window, dy=0, frame;
   for(let depth=0;depth<5;depth++){
    frame=scope.frameElement;if(!frame)break;
    dy+=frame.getBoundingClientRect().top+frame.clientTop;
    const hud=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
    scope=scope.parent;
    if(hud){
      if(!target){target=frame;target.dataset.internoImmersivo='decisioni';
       const obs=new ResizeObserver(refresh);obs.observe(hud);obs.observe(frame);observers.push(obs);
       const change=new MutationObserver(refresh);if(frame.parentElement)change.observe(frame.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);}
      el.style.setProperty('--stage-control-offset',Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-dy))+'px');return;
    }
   }
  }catch{}
 };
 const refresh=()=>{update();cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
 try{let scope=window;while(scope!==scope.parent&&contexts.length<5){scope=scope.parent;contexts.push(scope);}}catch{}
 for(const scope of contexts)try{scope.addEventListener('resize',refresh);scope.visualViewport?.addEventListener('resize',refresh);}catch{}
 refresh();
 return ()=>{stopped=true;cancelAnimationFrame(raf);for(const ob of observers)ob.disconnect();
  for(const scope of contexts)try{scope.removeEventListener('resize',refresh);scope.visualViewport?.removeEventListener('resize',refresh);}catch{}
  if(target?.dataset.internoImmersivo==='decisioni')delete target.dataset.internoImmersivo;
 };
}
 let liberaHud=()=>{};
  const resize=()=>{const {clientWidth:w,clientHeight:h}=el;const scale=Math.max(w/1024,h/1536);
   const width=1024*scale,height=1536*scale;
   world.style.width=width+'px';world.style.height=height+'px';world.style.left=((w-width)/2)+'px';world.style.top=(h-height)+'px';
  };
  const measure=new ResizeObserver(resize);
  function ding(file){
   try{if(localStorage.getItem('eclissi_muted_sfx')==='true')return;}catch{return;}
   sound?.pause();sound=new Audio(new URL('../frammento/'+file+'.ogg',base));sound.volume=.37;void sound.play().catch(()=>{});
  }
  function showCollected(){
   const visible=chests.map((ch,i)=>i<s.count&&!ch.revealing&&ch.settled?letters[i]:'·').join('   ');
   collected.hidden=s.count===0;collected.textContent='Lettere raccolte: '+visible;
  }
  function revealLetter(c,i){
   c.revealing=true;c.label.textContent=letters[i];c.label.hidden=false;c.label.classList.remove('r30-rise');void c.label.offsetWidth;c.label.classList.add('r30-rise');
   clearTimeout(c.letterTimer);c.letterTimer=setTimeout(()=>{c.label.hidden=true;c.label.classList.remove('r30-rise');c.revealing=false;showCollected();},matchMedia('(prefers-reduced-motion: reduce)').matches?30:1420);
  }
  function update(){
   output.textContent=s.count+' / 3 lettere';
   el.dataset.r10Ready=String(s.count===3);
   chests.forEach((c,i)=>{const {b,label,art}=c;const opened=i<s.count,uri=(suffix)=>new URL('fulmine-chest'+i+'-'+suffix+'.webp',base).href;
    if(!opened){clearTimeout(c.timer);clearTimeout(c.letterTimer);art.hidden=false;R70_BAULI.set(art,i,0);label.hidden=true;label.classList.remove('r30-rise');c.opened=false;c.settled=false;c.revealing=false;}
    else if(!c.opened){art.hidden=false;c.opened=true;c.revealing=true;
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){R70_BAULI.set(art,i,1);c.settled=true;revealLetter(c,i);}
      else{R70_BAULI.animate(art,i,1184,()=>{if(!closing&&c.opened&&art.isConnected){c.settled=true;revealLetter(c,i);}});}
    }else if(c.opened&&!c.revealing&&!c.settled){art.hidden=false;R70_BAULI.set(art,i,1);c.settled=true;}
    b.dataset.state=i<s.count?'open':i===s.count?'next':'locked';shareLetterBadge(b,i<s.count);
    if(!c.revealing){label.hidden=true;label.textContent='';}
    b.setAttribute('aria-label','Baule '+(i+1)+(i<s.count?' aperto, lettera '+letters[i]:' chiuso · 10 chiavi della condivisione'));
    b.tabIndex=mode==='owner'?0:-1;
   });
   showCollected();
   hatch.tabIndex=mode==='owner'?0:-1;
   hatch.dataset.state=s.unlocked?'open':s.count===3?'ready':'locked';r8ShowHatch();
   hatchMark.textContent=s.unlocked?'Scendi':'';
   hatch.setAttribute('aria-label',s.unlocked?'Scendi dalla botola':'Lucchetto della botola');
  }
  function toast(text){
   clearTimeout(toastTimer);status.textContent=text;status.dataset.toast='';
   toastTimer=setTimeout(()=>delete status.dataset.toast,2500);
  }
  function clearPanel(){mode='owner';panel.hidden=true;panel.replaceChildren();update();}
  function showPanel(kind,heading,detail){
   mode=kind;delete status.dataset.toast;panel.hidden=false;panel.replaceChildren();panel.dataset.view=kind;
   panel.append(node('h3','',heading),node('p','',detail));update();
  }
  function closePanel(label='Torna ai bauli',focus=chests[Math.min(s.count,2)].b){
   const b=button(label,()=>{clearPanel();(focus.hidden?hatch:focus).focus();},'fd-quiet');
   panel.append(b);return b;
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
  
  function openLetter(i){
   if(closing||s.count!==i||i>=3||mode!=='owner')return;
   const payment=shareLetterSpend('fulmine',i);if(!payment?.ok){toast(shareLetterError(payment));return;}s.count=i+1;save();
   if(!window.EclissiRewardFx?.chestOpen('fulmine-letter-'+i))ding('baule');
   mode='chestOpening';update();
   chests[i].b.dataset.pulse='';status.textContent='Baule '+(i+1)+' aperto.';
   const finish=()=>{if(closing||mode!=='chestOpening')return;if(!chests[i].settled||chests[i].revealing){timer=setTimeout(finish,80);return;}mode='owner';update();chests[i].b.focus({preventScroll:true});};
   timer=setTimeout(finish,100);
  }
  function inspect(i){
   if(mode!=='owner')return;
   const already=chests[i].b.dataset.selected==='true';
   chests.forEach((v,n)=>{v.b.dataset.selected=String(n===i&&!already);v.b.setAttribute('aria-pressed',String(n===i&&!already));});
   if(i>=s.count){if(i===s.count)openLetter(i);else toast('Apri prima il baule '+(s.count+1)+'.');return;}
   showPanel('chest','Baule '+(i+1)+' · lettera '+letters[i],'Lettera raccolta.');
   closePanel('Torna ai bauli',chests[i].b).focus();
  }
  function showLock(){
   if(mode!=='owner')return;chests.forEach(v=>{v.b.dataset.selected='false';v.b.setAttribute('aria-pressed','false');});
   if(s.unlocked){void descend();return;}
   panel.style.visibility='hidden';showPanel('lock','Lucchetto a combinazione','Scorri le rotelle.');
   void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(mode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:el,letters:letters.map((l,i)=>i<s.count?l:null),code:letters,ready:()=>s.count===3,active:()=>mode==='lock',onCancel:()=>{clearPanel();hatch.focus({preventScroll:true})},onSuccess:()=>{s.unlocked=true;save();update();hatch.dataset.pulse='';if(!closing){clearPanel();hatch.focus({preventScroll:true});status.textContent='Botola aperta. Tocca l’apertura per scendere.';}}})}).catch(e=>{panel.style.removeProperty('visibility');clearPanel();console.warn(e)});
  }
  const fragmentCollected=()=>{try{return ['trovato','usato'].includes(localStorage.getItem('eclissi.collaudo.fulmine.frammento-quarto.v1'));}catch{return false;}};
  function cellar(){
   if(el._cellar)return el._cellar;
   const layer=node('div','fd-cellar-r7');layer.hidden=true;layer.setAttribute('role','region');layer.setAttribute('aria-label','Sotterraneo della Stanza delle Decisioni');
   const view=node('div','fd-cellar-view-r7'),picture=node('img','fd-cellar-picture-r7');picture.alt='Sotterraneo con piedistallo';picture.dataset.r105Cellar='true';picture.src=new URL('sotterraneo-r105.webp',base).href;const travelPicture=EclissiTravelR7.img(new URL('sotterraneo-r7.webp',base).href);
   const stairs=button('Torna sopra',ascend,'fd-cellar-stairs-r7');stairs.setAttribute('aria-label','Torna sopra');Object.assign(stairs.style,{position:'absolute',left:'50%',top:'auto',bottom:'max(18px, env(safe-area-inset-bottom))',transform:'translateX(-50%)',zIndex:'3',width:'max-content',maxWidth:'90%'});
   const gem=button('',collectFragment,'fd-cellar-gem-r7');gem.setAttribute('aria-label','Raccogli il frammento speciale di Fulmine');
   const art=node('img');art.alt='Frammento speciale di Fulmine';art.src=new URL('../frammento/quarta-frammento.webp',base).href;gem.append(art);
   view.append(picture,gem);layer.append(view,stairs);el.insertBefore(layer,title);
   const resizeBelow=()=>{const w=el.clientWidth,h=el.clientHeight,aw=picture.naturalWidth||810,ah=picture.naturalHeight||1440,scale=Math.max(w/aw,h/ah);view.style.width=aw*scale+'px';view.style.height=ah*scale+'px';view.style.left='50%';};
   const observer=new ResizeObserver(resizeBelow);observer.observe(el);el.addEventListener('close',()=>observer.disconnect(),{once:true});
   const result=el._cellar={layer,view,picture,travelPicture,stairs,gem,resizeBelow,rewards:null};
   // R156 final fragment-room treasure; no change to the letter chests.
   void import(new URL('../../campagna/r156-fragment-rewards.mjs',base).href).then(m=>{if(!closing&&el.isConnected){result.rewards=m.mountFragmentRewards({city:'fulmine',dialog:el,host:view,positions:[[29, 77, 20], [81, 77, 18]],active:()=>mode==='underground'&&s.unlocked&&!layer.hidden&&!layer.inert});result.rewards?.refresh();}}).catch(console.warn);
   return result;
  }
  function collectFragment(){
   if(mode!=='underground'||fragmentCollected()||el._cellar?.rewards?.busy())return;
   try{localStorage.setItem('eclissi.collaudo.fulmine.frammento-quarto.v1','trovato');const c=cellar();if(!window.EclissiRewardFx?.pickup(c.gem))ding('incastro');c.gem.hidden=true;toast('Frammento speciale di Fulmine raccolto.');c.stairs.focus({preventScroll:true});}catch{toast('Impossibile salvare il frammento. Riprova.');}
  }
  function r174Props(c){
   const rect=c.view.getBoundingClientRect(),W=c.picture.naturalWidth,H=c.picture.naturalHeight,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   if(!rect.width||!rect.height||!W||!H)throw Error('Sotterraneo non misurabile');
   const g=cv.getContext('2d');let props=[],poses=[];
   const project=(n,kind)=>{if(!n||n.closest('[hidden]'))return;const r=n.getBoundingClientRect();if(!r.width||!r.height)return;
    const iw=n.naturalWidth||n.width,ih=n.naturalHeight||n.height;if(!iw||!ih)return;
    let x=(r.left-rect.left)*W/rect.width,y=(r.top-rect.top)*H/rect.height,w=r.width*W/rect.width,h=r.height*H/rect.height;
    if(n.tagName==='IMG'&&getComputedStyle(n).objectFit==='contain'){const z=Math.min(w/iw,h/ih),nw=iw*z,nh=ih*z;x+=(w-nw)/2;y+=(h-nh)/2;w=nw;h=nh;}
    g.save();if(kind==='fragment'){g.shadowColor='#8ce7ff';g.shadowBlur=W*.015;}else if(kind==='chest'){g.shadowColor='#17121388';g.shadowOffsetY=H*.002;g.shadowBlur=W*.004;}
    g.drawImage(n,x,y,w,h);g.restore();props.push(kind);poses.push(kind==='chest'?n.dataset.frame:kind);
   };
   for(const n of c.view.querySelectorAll('.r156-fragment-chest canvas[data-frame]'))project(n,'chest');
   for(const n of c.view.querySelectorAll('.r156-fragment-pack img'))project(n,'pack');
   if(!fragmentCollected())project(c.gem.querySelector('img'),'fragment');
   return {cv,props,poses};
  }
  async function r174Plate(bg,props){
   await bg.decode();const cv=document.createElement('canvas');cv.width=bg.naturalWidth;cv.height=bg.naturalHeight;
   const g=cv.getContext('2d');g.drawImage(bg,0,0);g.drawImage(props.cv,0,0,cv.width,cv.height);
   const im=new Image();if(bg.dataset.r105Cellar==='true')im.dataset.r105Cellar='true';im.dataset.r174Props=props.props.join(',');im.dataset.r174Pose=props.poses.join(',');im.src=cv.toDataURL('image/png');await im.decode();return im;
  }
  async function r174PrepareArrival(c){
   // Give the native reward renderer time to decode its actual canvases;
   // no credits, letters or cards are granted during preparation.
   const end=performance.now()+15000;let rewardLayer;
   while(!closing&&performance.now()<end){rewardLayer=c.view.querySelector('.r156-fragment-rewards');if(c.rewards&&rewardLayer?.querySelectorAll('canvas[data-frame]').length===2)break;await new Promise(r=>setTimeout(r,60));}
   if(closing||!rewardLayer||rewardLayer.querySelectorAll('canvas[data-frame]').length!==2)throw Error('Forzieri non pronti');
   if(!fragmentCollected())await c.gem.querySelector('img').decode();
   c.rewards.refresh();const was={hidden:c.layer.hidden,inert:c.layer.inert,visibility:c.layer.style.visibility,rewards:rewardLayer.hidden,fragment:c.gem.hidden};
   try{c.layer.style.visibility='hidden';c.layer.inert=true;c.layer.hidden=false;c.resizeBelow();rewardLayer.hidden=false;c.gem.hidden=fragmentCollected();
    const p=r174Props(c);if(p.props.filter(x=>x==='chest').length!==2)throw Error('Forzieri non misurabili');return await r174Plate(c.picture,p);
   }finally{rewardLayer.hidden=was.rewards;c.gem.hidden=was.fragment;c.layer.hidden=was.hidden;c.layer.inert=was.inert;c.layer.style.visibility=was.visibility;}
  }
  async function descend(){
   if(!s.unlocked||mode!=='owner'||closing||Number(r8Hatch.dataset.progress)!==1)return;
   mode='descend';update();const c=cellar();let arrival;
   try{await c.picture.decode();arrival=await r174PrepareArrival(c);}catch{if(!closing){mode='owner';update();hatch.focus();toast('Non riesco ad aprire il sotterraneo. Riprova.');}return;}
   if(closing)return;
   world.inert=true;footer.hidden=true;exit.hidden=true;
   await EclissiTravelR7.stairs10({host:el,upper:await R70_BAULI.travel(r8OpenPaint,chests),lower:arrival,style:'lightning',city:'fulmine',mouth:[[262,1326],[763,1326],[846,1491],[178,1491]],flight:r10Flights.down,up:false,valid:()=>!closing&&el.isConnected,onFinish:()=>{
    c.gem.hidden=fragmentCollected();c.layer.hidden=false;c.resizeBelow();
    el.dataset.cellar='open';title.querySelector('h2').textContent='Sotterraneo';mode='underground';c.rewards?.refresh();c.stairs.focus({preventScroll:true});
   }});
  }
  async function ascend(){
   if(mode!=='underground'||closing||el._cellar?.rewards?.busy())return;
   const c=cellar();let props;try{props=r174Props(c)}catch{toast('Non riesco ad aprire le scale. Riprova.');return;}mode='ascend';c.layer.inert=true;
   let lower,turnStart;try{[lower,turnStart]=await Promise.all([r174Plate(c.travelPicture,props),r174Plate(c.picture,props)])}catch{mode='underground';c.layer.inert=false;c.rewards?.refresh();toast('Non riesco ad aprire le scale. Riprova.');return;}
   await EclissiTravelR7.stairs10({host:el,upper:await R70_BAULI.travel(r8OpenPaint,chests),lower,turnStart,style:'lightning',city:'fulmine',mouth:[[262,1326],[763,1326],[846,1491],[178,1491]],flight:r10Flights.up,landing:r10Flights.landing,up:true,valid:()=>!closing&&el.isConnected,onFinish:()=>{
    delete el.dataset.cellar;c.layer.hidden=true;c.layer.inert=false;c.rewards?.refresh();exit.hidden=false;
    title.querySelector('h2').textContent='Stanza delle Decisioni';showRearLanding();
   }});
  }
  let r39ExitAction=null;
  function showRearLanding(){
   mode='rearLanding';world.inert=true;footer.hidden=true;panel.hidden=true;
   const rear=node('div','r30-rear r39-rear');rear.setAttribute('role','region');rear.setAttribute('aria-label','Sei risalito dalla botola. I bauli sono alle tue spalle.');
   const art=node('div','r39-art');const photo=r10Flights.landing.cloneNode();photo.alt='Parete di ingresso, vista dalla botola appena risalita';photo.draggable=false;photo.className='r39-closed';
   const opened=r39Door.open.cloneNode();opened.alt='';opened.draggable=false;opened.className='r39-open';
   art.append(photo,opened);
   for(const name of ['leaf']){const part=r39Door[name].cloneNode();part.className='r39-leaf r39-'+(name==='leaf'?'single':name);part.alt='';part.draggable=false;art.append(part);}
   const controls=node('div','r39-controls');
   const turn=button('Girati',()=>{if(mode!=='rearLanding')return;r39ExitAction=null;rear.remove();delete el.dataset.r30Facing;world.inert=false;footer.hidden=false;clearPanel();hatch.focus({preventScroll:true});},'fd-action r39-turn');
   const leave=button('Esci',()=>r39ExitAction?.(),'fd-action r39-exit');
   const finish=()=>{if(!rear.isConnected||mode!=='rearExit')return;r39ExitAction=null;mode='owner';exit.disabled=false;close();};
   r39ExitAction=async()=>{
    if(mode!=='rearLanding')return;
    mode='rearExit';turn.disabled=true;leave.disabled=true;exit.disabled=true;
    rear.dataset.r39State='preparing';
    try{await Promise.all(Object.values(r39Door).map(im=>im.decode()));}catch{finish();return;}
    if(!rear.isConnected||mode!=='rearExit')return;
    rear.dataset.r39State='opening';window.__eclissiR104Foley?.play(el,'door-wood',matchMedia('(prefers-reduced-motion: reduce)').matches?.18:.87,.95);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){requestAnimationFrame(finish);return;}
    setTimeout(()=>{if(!rear.isConnected||mode!=='rearExit')return;rear.dataset.r39State='crossing';setTimeout(finish,420);},870);
   };
   controls.append(turn,leave);rear.append(art,controls);el.insertBefore(rear,title);el.dataset.r30Facing='entrance';turn.focus({preventScroll:true});
  }
  function close(){
   if(mode==='rearLanding'&&r39ExitAction){r39ExitAction();return;}
   if(mode==='rearExit')return;
   if(mode==='underground'){ascend();return;}if(mode==='descend'||mode==='ascend')return;if(!el.isConnected||closing)return;closing=true;clearTimeout(timer);clearTimeout(toastTimer);sound?.pause();measure.disconnect();liberaHud();
   el.close();el.remove();dialog=null;delete app.dataset.decisioniInterno;
   app.dispatchEvent(new Event('fulmine:presenza'));onClose?.();
  }
  el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();if(mode==='depositing'||mode==='unlocking'||mode==='descend'||mode==='ascend')return;if(mode==='underground'){ascend();return;}if(!panel.hidden){clearPanel();(s.count===3?hatch:chests[s.count].b).focus();}else close();});
  dialog=el;document.body.append(el);el.showModal();liberaHud=allineaHudStanza();measure.observe(el);resize();update();
  app.dataset.decisioniInterno='aperto';app.dispatchEvent(new Event('fulmine:presenza'));
  exit.focus({preventScroll:true});return true;
 }catch{
  dialog?.remove();dialog=null;onError?.();return false;
 }finally{opening=false;}
}
window.FulmineDecisioni=Object.freeze({open});
})();

/* R80 reward hook */
