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
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.metallo.cantiere.v1', GEM='eclissi.collaudo.metallo.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='mc-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));delete s.trialHelpers;s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());

/* Tunnel physically projected from HD orthographic art; no enlargement of a repeating perspective screenshot. */
function MetalloTrackR3(shaftView,shaft,lower,upper){
 const c=Object.assign(document.createElement('canvas'),{className:'mc-track-render'});c.hidden=true;c.setAttribute('aria-hidden','true');shaftView.insertBefore(c,shaftView.lastElementChild);
 const gl=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 const fallback=Object.assign(document.createElement('canvas'),{className:'mc-track-render'});fallback.hidden=true;fallback.setAttribute('aria-hidden','true');shaftView.insertBefore(fallback,shaftView.lastElementChild);
 const ctx=fallback.getContext('2d',{alpha:false});let fallbackPortal=null,upperRoomCanvas=null;
 function paint2D(distance,forward,now){
  if(!ctx||!images.every(i=>i.complete&&i.naturalWidth)||!lower.naturalWidth||!upper.naturalWidth||!door.naturalWidth)return false;
  fallback.hidden=false;c.hidden=true;if(now-last<25)return true;last=now;
  const b=shaftView.getBoundingClientRect(),D=Math.min(1.25,window.devicePixelRatio||1,1120/Math.max(b.width,b.height));
  const w=Math.max(2,Math.round(b.width*D)),h=Math.max(2,Math.round(b.height*D));
  if(fallback.width!==w||fallback.height!==h){fallback.width=w;fallback.height=h}
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(!fallbackPortal)fallbackPortal=[portal(lower),portal(upper)];
  const cx=w*.5,cy=h*.47,f=Math.min(w*.89,h*.45),half=2.2,eye=1.48,ceil=3.45;
  const pos=forward?1.8+distance*23.9:26.2-distance*23.9,end=forward?28-pos:pos;
  const uv=z=>((forward?pos+z:pos-z)/5.6%1+1)%1;
  const fog=z=>(1-Math.exp(-z*.018))*.63;
  const [floor,left,right,ceiling]=images;
  ctx.fillStyle='#1c130b';ctx.fillRect(0,0,w,h);
  const a=f*half/end,top=cy-f*(ceil-eye)/end,bt=cy+f*eye/end;
  const endArt=fallbackPortal[forward?0:1],t=Math.max(0,Math.min(1,(distance-.94)/.06)),gap=.22*t*t*(3-2*t);if(!forward&&gap>0)fallback.dataset.r176Portal='authored-room';
  if(forward||gap===0)ctx.drawImage(endArt,cx-a,top,2*a,bt-top);
  else{const panel=(.5-gap)*2*a,srcw=(.5-gap)*1024;
   ctx.drawImage(upperRoomCanvas||roomPortal(upper),cx-a,top,2*a,bt-top);
   ctx.drawImage(endArt,gap*1024,0,srcw,1024,cx-a,top,panel,bt-top);
   ctx.drawImage(endArt,512,0,srcw,1024,cx+2*a*gap,top,panel,bt-top);
  }
  function stripe(im,z,dx,dy,dw,dh,horiz,flip){
   const u=uv(z);
   const texSize=horiz?im.naturalHeight:im.naturalWidth;
   const source=Math.max(0,Math.min(texSize-1,u*(texSize-1)));
   if(horiz){
    if(flip){ctx.save();ctx.translate(cx,0);ctx.scale(-1,1);ctx.translate(-cx,0)}
    ctx.drawImage(im,0,source,im.naturalWidth,1.05,dx,dy,dw,dh);
    if(flip)ctx.restore();
   }else ctx.drawImage(im,source,0,1.05,im.naturalHeight,dx,dy,dw,dh);
   ctx.fillStyle='rgba(28,19,11,'+fog(z)+')';ctx.fillRect(dx,dy,dw,dh);
  }
  for(let y=Math.ceil(cy);y<h;y++){const z=f*eye/Math.max(.5,y-cy);if(z>end)continue;const a=f*half/z;stripe(floor,z,cx-a,y,a*2,1.1,true,!forward)}
  for(let y=Math.floor(cy);y>=0;y--){const z=f*(ceil-eye)/Math.max(.5,cy-y);if(z>end)continue;const a=f*half/z;stripe(ceiling,z,cx-a,y,a*2,1.1,true,!forward)}
  for(let x=0;x<w;x++){const z=f*half/Math.max(.5,Math.abs(x-cx));if(z>end)continue;const top=cy-f*(ceil-eye)/z,bottom=cy+f*eye/z;stripe((x<cx)===forward?left:right,z,x,top,1.1,bottom-top,false,false)}
  return true;
 }
 let ready=false,dead=false,failed=!gl,program,vertex,uniforms={},textures=[],last=-Infinity;
 const images=['route-floor','route-left','route-right','route-ceiling'].map(n=>art(n)),door=art('anta');
 images.forEach(i=>i.loading='eager');
 const V='attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
 const F=`
 precision highp float;
 uniform vec2 size;
 uniform float position, direction, opening;
 uniform sampler2D floorArt,leftArt,rightArt,ceilingArt,portal,upperRoom;
 void main(){
  vec2 pixel=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  float f=min(size.x*.89,size.y*.45);
  vec3 ray=vec3((pixel.x-size.x*.5)/f,(size.y*.47-pixel.y)/f,1.);
  float halfWidth=2.2, eye=1.48, height=3.45;
  float end=direction>0.?28.-position:position;
  float z=end; int side=4;
  if(ray.y<-.00001){float d=-eye/ray.y;if(d<z){z=d;side=0;}}
  if(ray.y>.00001){float d=(height-eye)/ray.y;if(d<z){z=d;side=3;}}
  if(ray.x<-.00001){float d=-halfWidth/ray.x;if(d<z){z=d;side=1;}}
  if(ray.x>.00001){float d=halfWidth/ray.x;if(d<z){z=d;side=2;}}
  vec3 p=vec3(ray.x*z,eye+ray.y*z,position+direction*z);
  float cross=p.x*direction/(2.*halfWidth)+.5;
  float along=p.z/5.6, vertical=1.-p.y/height;
  vec3 col;
  if(side==0) col=texture2D(floorArt,vec2(cross,along)).rgb;
  else if(side==3) col=texture2D(ceilingArt,vec2(cross,along)).rgb;
  else if(side==1){if(direction>0.)col=texture2D(leftArt,vec2(along,vertical)).rgb;else col=texture2D(rightArt,vec2(along,vertical)).rgb;}
  else if(side==2){if(direction>0.)col=texture2D(rightArt,vec2(along,vertical)).rgb;else col=texture2D(leftArt,vec2(along,vertical)).rgb;}
  else {
   float u=p.x/(halfWidth*2.)+.5;
   if(direction<0. && opening>0.){
    float gap=.22*opening;
    if(abs(u-.5)<gap) col=texture2D(upperRoom,vec2(u,vertical)).rgb;
    else col=texture2D(portal,vec2(u+(u<.5?gap:-gap),vertical)).rgb;
   } else col=texture2D(portal,vec2(u,vertical)).rgb;
  }
  // Atmospheric perspective and light falloff without covering the floor or rails.
  float fog=1.-exp(-z*.018);
  col=mix(col,vec3(.11,.075,.045),fog*.63);
  float light=1.-.10*cos((p.z/5.6)*6.2831853);
  if(side!=4)col*=light;
  gl_FragColor=vec4(col,1.);
 }`;
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 function tex(image,unit,repeat){gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);return t}
 function portal(image){const b=document.createElement('canvas');b.width=b.height=1024;const g=b.getContext('2d');g.imageSmoothingQuality='high';const w=image.naturalWidth,h=image.naturalHeight;if(image===lower){g.drawImage(image,w*.12,h*.12,w*.76,h*.435,0,0,1024,1024)}else{g.fillStyle='#25211d';g.fillRect(0,0,1024,1024);g.drawImage(door,0,0,512,1024);g.save();g.translate(1024,0);g.scale(-1,1);g.drawImage(door,0,0,512,1024);g.restore()}return b}
 // Behind the moving metal panels is the actual registered destination, not a
 // black fill. Keep its original aspect in the square portal texture.
 function roomPortal(image){const b=document.createElement('canvas');b.width=b.height=1024;const g=b.getContext('2d');g.imageSmoothingQuality='high';const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,side=Math.min(w*.92,h*.62),x=(w-side)/2,y=Math.max(0,Math.min(h-side,h*.28));g.drawImage(image,x,y,side,side,0,0,1024,1024);return b;}
 function setUpperRoom(image){upperRoomCanvas=roomPortal(image||upper);shaftView.dataset.r176RoomPose=image?.dataset?.r176Pose||'room';if(ready&&!failed&&textures[6]){try{gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,textures[6]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,upperRoomCanvas);gl.generateMipmap(gl.TEXTURE_2D);}catch{}}}
 function prep(){
  if(ready||failed||dead)return ready;
  if(!images.every(i=>i.complete&&i.naturalWidth)||!lower.naturalWidth||!upper.naturalWidth||!door.naturalWidth)return false;
  try{
   program=gl.createProgram();const a=shader(gl.VERTEX_SHADER,V),b=shader(gl.FRAGMENT_SHADER,F);gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.deleteShader(a);gl.deleteShader(b);
   vertex=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
   ['size','position','direction','opening','floorArt','leftArt','rightArt','ceilingArt','portal','upperRoom'].forEach(n=>uniforms[n]=gl.getUniformLocation(program,n));images.forEach((i,j)=>tex(i,j,true));
   tex(portal(lower),4,false);tex(portal(upper),5,false);tex(upperRoomCanvas||roomPortal(upper),6,false);gl.uniform1i(uniforms.upperRoom,6);
   ['floorArt','leftArt','rightArt','ceilingArt'].forEach((n,j)=>gl.uniform1i(uniforms[n],j));ready=true;
  }catch(e){failed=true;console.warn('Cantiere HD non disponibile',e)}
  return ready
 }
 function paint(distance,forward,now){
  if(!prep())return paint2D(distance,forward,now);fallback.hidden=true;c.hidden=false;
  if(now-last<14)return true;last=now;
  const bounds=shaftView.getBoundingClientRect(),D=Math.min(1.7,window.devicePixelRatio||1,1440/Math.max(bounds.width,bounds.height));
  const w=Math.max(2,Math.round(bounds.width*D)),h=Math.max(2,Math.round(bounds.height*D));
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);
  gl.uniform2f(uniforms.size,w,h);gl.uniform1f(uniforms.position,forward?1.8+distance*23.9:26.2-distance*23.9);gl.uniform1f(uniforms.direction,forward?1:-1);const t=Math.max(0,Math.min(1,(distance-.94)/.06));gl.uniform1f(uniforms.opening,t*t*(3-2*t));if(!forward&&t>0)c.dataset.r176Portal='authored-room';gl.uniform1i(uniforms.portal,forward?4:5);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true
 }
 c.addEventListener('webglcontextlost',event=>{event.preventDefault();failed=true;ready=false;c.hidden=true});
 return{paint,setUpperRoom,reset(){c.hidden=true;fallback.hidden=true;last=-Infinity},destroy(){dead=true;if(gl){textures.forEach(t=>gl.deleteTexture(t));if(vertex)gl.deleteBuffer(vertex);if(program)gl.deleteProgram(program)}c.remove();fallback.remove()}}
}

function open({onClose}={}){
 if(opened||window.__eclissiStageStorage!==true)return false;
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null;
 const d=mk('dialog','metallo-cantiere');d.id='cantiere-del-rottame';d.setAttribute('aria-label','Cantiere del Rottame');const view=mk('div','mc-view'),world=mk('div','mc-world'),upper=art('sala','mc-bg mc-upper'),lower=art('segreta','mc-bg mc-lower'),shaft=art('corridoio-viaggio','mc-shaft'),shaftRear=art('corridoio-viaggio','mc-shaft mc-shaft-rear'),platform=art('carrello-viaggio','mc-cabina'),shaftView=mk('div','mc-ride-space'),fog=mk('div','mc-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,shaftRear,fog,platform);const track=MetalloTrackR3(shaftView,shaft,lower,upper);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','mc-landing mc-upper-scene'),lowerScene=mk('div','mc-landing mc-lower-scene');upperScene.append(upper);lowerScene.append(lower,art('carrello-viaggio','mc-parcheggiato'));const gate=mk('div','mc-gate');gate.append(art('anta','mc-anta left'),art('anta','mc-anta right'));upperScene.append(gate);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,shaftRear,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','mc-lock-art');const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el};
 const lock=btn('',showLock,'mc-object mc-lock','Esamina il lucchetto del portone');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'mc-object mc-chest','Baule '+(i+1));b.dataset.chest=i;b.append(art('baule-chiuso','mc-closed'),art('baule-aperto','mc-open'),mk('strong','mc-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'mc-object mc-lift','Entra nel deposito con il carrello');
 const gem=btn('',takeGem,'mc-object mc-gem','Raccogli il frammento speciale Metallo');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','mc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Cantiere del Rottame'));
 const footer=mk('div','mc-footer'),count=mk('span');footer.append(count);
 const cue=mk('div','mc-cue');cue.setAttribute('role','status');
 const panel=mk('section','mc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 // R156 — cache rewards only at destination, independent of the three letters.
 const r176RewardReady=import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{
   if(!d.isConnected)return;
   fragmentRewards=m.mountFragmentRewards({city:'metallo',dialog:d,host:lowerScene,positions:[[33,75,18],[67,75,18]],active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});
   fragmentRewards.refresh();return fragmentRewards.whenReady();
 }).catch(e=>{console.warn('R156 metallo reward scene not ready',e);return false;});
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--mc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'mc-action mc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&!d.dataset.boarding&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs||!!d.dataset.boarding;footer.hidden=!upstairs||s.count>=5||!!panelMode;count.textContent=thresholds.filter(t=>s.count>=t).length+' / 3 lettere';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);shareLetterBadge(b,yes);window.EclissiRigidChests.attach(b,'metallo',b.querySelector('.mc-closed').src,b.querySelector('.mc-open').src,yes,b.querySelector('.mc-letter'));b.querySelector('.mc-letter').textContent=yes?s.code[i]:'';b.setAttribute('aria-label','Baule '+(i+1)+(yes?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Entra nel deposito con il carrello':'Torna al cantiere con il carrello');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  fragmentRewards?.refresh();
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il portone è libero. Tocca il passaggio per salire sul carrello.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna al Cantiere del Rottame con il carrello.':'Raccogli il frammento e apri i due forzieri.');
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
  if(mode!=='upper'||panelMode||s.count>=5||i!==thresholds.findIndex(t=>s.count<t))return;
  const payment=shareLetterSpend('metallo',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);
  if(i>=0&&!window.EclissiRewardFx?.chestOpen('metallo-letter-'+i))window.__eclissiR84RegionalPhysical?.fire(d,'metallo','chest-lid',.54);
    update();

 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panelMode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{s.unlocked=true;persist(s);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);}})}).catch(e=>{panel.style.removeProperty('visibility');panelClose();console.warn(e)});
 }
 async function travel(target){
  if(fragmentRewards?.busy()||panelMode||!s.unlocked||mode==='moving'||target===mode||d.dataset.boarding)return;
  d.dataset.boarding='true';update();if(!await r176RewardReady||!d.isConnected){delete d.dataset.boarding;if(d.isConnected){update();message('I forzieri non sono ancora pronti. Riprova.');}return;}
  const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  if(!down){const saved=chests.map(b=>b.hidden);try{const m=await import(new URL('../../r156-fragment-rewards.mjs',base).href);await upper.decode();chests.forEach(b=>b.hidden=false);track.setUpperRoom(m.captureRegisteredLanding(upper,upperScene,'.mc-chest canvas,.mc-letter'));}catch{try{track.setUpperRoom(upper)}catch{}}finally{chests.forEach((b,i)=>b.hidden=saved[i]);}}
  d.dataset.direction=down?'down':'up';mode='moving';update();shaftView.hidden=false;
  message(down?'Viaggio verso il deposito nascosto':'Ritorno verso il Cantiere del Rottame');
  const start=performance.now(),duration=reduce.matches?100:8200;
  const source=from==='upper'?upperScene:lowerScene,destination=down?lowerScene:upperScene;
  upper.style.opacity=lower.style.opacity='1';
  const setScene=(el,alpha,scale)=>{el.style.opacity=alpha;el.style.transform=`scale(${scale})`;};
  let motor=false;
  function tick(now){
   if(!d.isConnected)return;
   const t=clamp((now-start)/duration),board=smooth(t/.18),leave=smooth((t-.82)/.18),shaftIn=smooth((t-.12)/.12),shaftOut=smooth((t-.72)/.10);
   // Accelerate gently from the landing, run steadily along the guide rails, slow before arrival.
   const course=clamp((t-.22)/.56),distance=smooth(course),position=down?distance:1-distance;
   const drive=Math.sin(Math.PI*course),h=shaftView.clientHeight;
   setScene(source,shaftOut>0?0:1,1+.15*board);setScene(destination,shaftOut>0?1:0,1+.10*(1-leave));
   shaftView.style.opacity=String(shaftIn*(1-shaftOut));// Move along the corridor towards the vanishing point with independent trolley cockpit.
   if(track.paint(distance,down,now)){shaft.style.opacity='0';shaftRear.style.opacity='0';}else{shaft.style.transform=`scale(${1+.38*distance})`;shaft.style.opacity='1';shaftRear.style.opacity='0';}
   platform.style.transform=`translate3d(0,${Math.sin(course*55)*.17*drive}%,0)`;
   fog.style.opacity=String(.025+.02*drive);
   d.dataset.rideProgress=String(Math.round(distance*100));
   if(!motor&&t>.16&&!reduce.matches){motor=true;window.__eclissiR82Local.play(d,"hoist",Math.round(duration*.84/100)/10,.5);}
   if(motor&&activeAudio){activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden?0:.22)*(.45+.55*drive);}
   if(t<1){rideFrame=requestAnimationFrame(tick);return;}
   window.__eclissiR82Local.stop(d,"hoist");activeAudio?.pause();window.__eclissiR82Local.play(d,"brake",.4);shaftView.hidden=true;shaftView.style.opacity='';track.reset();
   for(const el of [upper,lower,upperScene,lowerScene]){el.style.opacity='';el.style.transform='';}
   delete d.dataset.rideProgress;delete d.dataset.boarding;mode=target;update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);tick(start);
 }
 function takeGem(){if(d.dataset.boarding||mode!=='lower'||panelMode||fragmentRewards?.busy()||isClaimed())return;localStorage.setItem(GEM,'trovato');play('incastro');panelOpen('gem','Frammento speciale Metallo','Il frammento apre la serratura speciale del Caveau delle Leghe.');panel.append(art('gemma-speciale','mc-gem-receipt'));window.EclissiRewardFx?.revealLandmark(panel);dismiss('Raccogli');panel.lastElementChild?.addEventListener('click',()=>{window.EclissiRewardFx?.landmark(panel,'img')},{capture:true,once:true});}
 function close(){if(mode!=='upper'||panelMode||d.dataset.boarding)return;clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();fragmentRewards?.dispose();track.destroy();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();exit.focus({preventScroll:true});return true;
}
window.MetalloCantiere=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
