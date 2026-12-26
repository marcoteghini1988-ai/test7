/* R81: original location ambience and physical transition foley. No game state writes. */
(()=>{
'use strict';
const doc=document,win=window,script=doc.currentScript;
if(!script||win.__eclissiR81)return;
const base=new URL('./assets/',script.src),q=(s,r=doc)=>r.querySelector(s);
const cityNames=['luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'];
const rooms={luce:'glass-room',acqua:'water-room',ombra:'stone-room',metallo:'metal-room',ghiaccio:'ice-room',vento:'wind-room',fuoco:'fire-room',terra:'stone-room',gravita:'gravity-room'};
const path=location.pathname;
function vis(n){if(!n||!n.isConnected||n.closest('[hidden],[inert]'))return false;const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none'}
function frameVisible(){try{if(doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect();if(!b.width||!b.height)return false;w=w.parent;}return !w.document.hidden}catch{return false}}
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
const topWindow=(()=>{try{void win.top.document;return win.top}catch{return win}})();
const bus=topWindow.__eclissiR81Bus||(topWindow.__eclissiR81Bus=(()=>{
 let ctx,master,current=null,request=0,unlocked=false;const cache=new Map(),voices=new Set();
 function ensure(){if(!enabled())return;try{const AC=topWindow.AudioContext||topWindow.webkitAudioContext;if(!AC)return;if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination)}unlocked=true;if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 function buffer(name){if(!ctx)return Promise.resolve(null);if(!cache.has(name))cache.set(name,fetch(new URL(name+'.ogg',base)).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{cache.delete(name);return null}));return cache.get(name)}
 function cancelLoop(){request++;if(!current)return;const c=current;current=null;try{c.g.gain.cancelScheduledValues(ctx.currentTime);c.g.gain.setTargetAtTime(0,ctx.currentTime,.11);c.src.stop(ctx.currentTime+.5)}catch{}}
 function release(owner){if(current?.owner===owner)cancelLoop();for(const voice of voices)if(voice.owner===owner){try{voice.src.stop()}catch{}voices.delete(voice)}}
 function loop(owner,name,valid){if(!unlocked||!ctx||!enabled()||!valid()){release(owner);return}if(!name){release(owner);return}if(current?.owner===owner&&current.name===name)return;if(current?.owner!==owner&&current?.valid())return;cancelLoop();const id=request;const pending={owner,name,valid,g:null,src:null};current=pending;
 buffer(name).then(b=>{if(!b||request!==id||current!==pending||!valid()||!enabled()){if(current===pending)current=null;return}const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.loop=true;src.connect(g);g.connect(master);g.gain.value=0;g.gain.setTargetAtTime(.32,ctx.currentTime,.2);pending.g=g;pending.src=src;src.start();})}
 async function play(owner,name,valid,volume=.72){if(!ctx||!unlocked||!enabled()||!valid())return;const start=performance.now(),b=await buffer(name);if(!b||performance.now()-start>500||!enabled()||!valid())return;const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;g.gain.value=volume;src.connect(g);g.connect(master);const voice={owner,src};voices.add(voice);src.onended=()=>voices.delete(voice);src.start();try{win.dispatchEvent(new CustomEvent('eclissi:r81-sfx',{detail:{name}}))}catch{}}
 function quiet(){cancelLoop();for(const v of voices){try{v.src.stop()}catch{}}voices.clear()}
 return {ensure,loop,play,release,quiet};
})());
const owner={},states=new WeakMap();let mode='',loopName='',active=false,closed=false;
function valid(){return !closed&&active&&frameVisible()&&enabled()}
function play(name,v){if(valid())bus.play(owner,name,valid,v)}
function update(n,key,value,on){if(!n||!vis(n))return;let a=states.get(n);if(!a){a={};states.set(n,a)}const old=a[key];a[key]=value;if(Object.prototype.hasOwnProperty.call(a,'seen:'+key)&&old!==value)on(old,value);a['seen:'+key]=true}
function appeared(n,key,on){if(!n||!vis(n))return;let a=states.get(n);if(!a){a={};states.set(n,a)}if(!a[key]){a[key]=true;on()}}
function identify(){
 const app=q('#app'),d=app?.dataset||{},city=cityNames.includes(d.citta)?d.citta:cityNames.find(c=>d.citta?.endsWith(c));
 if(/\/helios-home\.html$/.test(path))return ['city','home'];
 if(/\/officin[ae]\//.test(path))return vis(q('#inside'))?['workshop','workshop']:['',''];
 if(/\/fulmine\/(index\.html)?$/.test(path)){
   if(vis(q('.fc-room[open]')))return ['central','']; // native engines retained
   if(vis(q('.fa-room[open]')))return ['arena','arena'];
   if(vis(q('.fd-room[open]')))return ['decision','stone-room'];
   // Native exterior sound, tower and locks supplied by R80.
   return ['',''];
 }
 if(/\/campagna\/territorio\.html$/.test(path)){
   if(vis(q('.cdt-room'))||vis(q('.luce-plant')))return ['central',''];
   if(vis(q('.arena-elementare-native[open]')))return ['arena','arena'];
   if(vis(q('.specchi-room[open]')))return ['mirror','glass-room'];
   if(d.scena==='citta'&&vis(q('#stage'))&&!app.hasAttribute('data-mercato-aperto'))return ['city',city||''];
   if(d.interno==='arena')return ['',''];
   if(d.interno==='landmark'&&city==='acqua')return ['landmark','']; // native waterfall
   if(['landmark','locks','salvage'].includes(d.interno)&&vis(q('dialog[open]')))return [d.interno,rooms[city]||'stone-room'];
   // Native markets can use embedded full-page/parent market. No ambience over modal.
   return ['',''];
 }
 if(vis(q('[data-inv76-angle],[data-kit71-angle]')))return ['case',''];
 if(vis(q('.market-room')))return ['shop','shop'];
 if(vis(q('.thread-interior.crypt-lab')))return ['crypt','crypt'];
 if(vis(q('.rr-scene.gallery')))return ['library','library'];
 if(vis(q('.bay-stage')))return ['hangar','workshop'];
 if(vis(q('.arena-view')))return ['homearena','arena'];
 return ['',''];
}
function actions(){
 if(mode==='case'){
  const n=q('[data-inv76-angle],[data-kit71-angle]');if(n){const k=Number(n.dataset.inv76Angle??n.dataset.kit71Angle);update(n,'hinge',Math.floor(k/20),(a,b)=>{if((a===0||a===4||a===5)&&Math.abs(b-a)===1)play('hinge',.57)});}
 }
 if(mode==='decision'||mode==='salvage'){
  const n=q('[data-r10-route][data-journey-progress]');if(n&&['descending-stairs','ascending-facing-away'].includes(n.dataset.r10Route)){const k=Math.floor(Number(n.dataset.journeyProgress)/9);update(n,'stair',k,(a,b)=>{if(b>a&&b-a<3)play('footstone',.38)});}
 }

 if(mode==='arena'){
  const n=q('.arena-elementare-native[open],.fa-room[open]');if(n)update(n,'portal',n.dataset.arenaPortalReady,(a,b)=>{if(a==='true'&&b==='false'&&n.dataset.fase!=='rovina')play('gate',.6)});
 }
 if(mode==='mirror'){
  const n=q('.specchi-ottica');if(n)update(n,'angle',n.style.getPropertyValue('--rotation'),(a,b)=>{if(b)play('glass-spin',.9)});
 }
 if(mode==='library'){
  const leaf=q('.turning-leaf.sheet9');if(leaf)appeared(leaf,'page',()=>play('page',.8));
  const n=q('.lift-drawing[data-lift]');if(n){const k=Number(n.dataset.lift);update(n,'lift',Math.floor(k*4),(a,b)=>{if(a===0||a===4)play('lift',.55)});}
 }
 if(mode==='shop'){
  const n=q('.feed-card');if(n)appeared(n,'feed',()=>play('card-feed',.75));
 }
 if(mode==='hangar'){
  const n=q('.bay-cell[aria-hidden="false"]');if(n)update(n,'phase',n.dataset.phase,(a,b)=>{if(a==='ready'&&b!=='ready')play('lift',.75)});
 }
 if(mode==='central'){
  const pane=q('.fc-room[open] .fc-pane[data-cf68][aria-hidden="false"]'),n=pane&&q('.cf68-worker',pane);
  if(n&&vis(n)){
   const raw=n.dataset.frame||'',m=raw.match(/^(walk|push):[^:]+:(\d+)$/);
   const p=m?Number(m[2]):-1;
   update(n,'step',p,(a,b)=>{if(a>=0&&b>=0&&((a<5&&b>=5&&b<18)||(a<29&&b>=29&&b<43)))play(m[1]==='push'?'cart-wheel':'footmetal',.56)});
   update(pane,'contact',pane.dataset.cf75Contact,(a,b)=>{if(b==='levetta')play('lever',.55);else if(/^bullone-[12]$/.test(b||''))play('wrench',.5)});
  }
 }
 if(mode==='workshop'){
  const stage=q('#stage'),n=q('.bay-cell[aria-hidden="false"] .r55-workshop-technician');if(n&&stage?.dataset.arrival==='ready'&&stage.dataset.dragging!=='true')update(n,'task',n.dataset.task,(a,b)=>{if(a==='passaggio'&&b==='banco')play('bench',.40)});
 }
 if(mode==='locks'){
  const w=q('.f1-world');if(w)update(w,'spin',w.dataset.r9Spin,(a,b)=>{if(b==='true')play('glass-spin',.75)});
  const n=q('dialog[open] .cc-pane:not([inert])[data-motion]');if(n)update(n,'motion',n.dataset.motion,(a,b)=>{if(b==='arrive'){
   if(n.matches('.cv-pane,.os-pane'))play('rail-roll',.68);
   else if(n.matches('.ig-pane'))play('ice-fracture',.65);
  }});
 }
}
function tick(){if(closed)return;const prev=mode;let pair=frameVisible()?identify():['',''];active=!!pair[0];mode=pair[0];loopName=pair[1];if(prev!==mode)bus.release(owner);if(!enabled()||!active){bus.release(owner);return}
 bus.loop(owner,loopName,valid);if(prev===mode)actions();
}
function gesture(){if(enabled()&&frameVisible())bus.ensure();}
win.addEventListener('pointerdown',gesture,{capture:true,passive:true});win.addEventListener('keydown',gesture,{capture:true,passive:true});
win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&!enabled())bus.quiet()});
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)bus.release(owner);else tick()});
win.addEventListener('pagehide',()=>{closed=true;clearInterval(timer);bus.release(owner)},{once:true});
let timer=setInterval(tick,42);
win.__eclissiR81={snapshot:()=>({mode,loop:loopName,enabled:enabled(),active:valid()})};
})();
