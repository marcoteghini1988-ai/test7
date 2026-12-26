/* R81: original location ambience and physical transition foley. No game state writes. */
(()=>{
'use strict';
const doc=document,win=window,script=doc.currentScript;
if(!script||win.__eclissiR81)return;
const base=new URL('./assets/',script.src),q=(s,r=doc)=>r.querySelector(s);
const cityNames=['luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'];
const rooms={luce:'glass-room',acqua:'water-room',ombra:'stone-room',metallo:'metal-room',ghiaccio:'ice-room',vento:'wind-room',fuoco:'fire-room',terra:'stone-room',gravita:'gravity-room'};
const path=location.pathname;
// R83 regional identity: town market iframe receives mercatoTerritorio, regional workshop receives c.
const regionalCities=new Set(['fulmine',...cityNames]);
const params=new URLSearchParams(location.search),pickCity=x=>regionalCities.has(x)?x:'';
const regional=(c,room)=>pickCity(c)?'r83-'+c+'-'+room:'';
const workshopCity=/\/fulmine\/officina\//.test(path)?'fulmine':pickCity(params.get('c'));
const marketCity=pickCity(params.get('mercatoTerritorio'));
const regionalBed=(city,room,fallback='')=>regional(city,room)||fallback;

function vis(n){if(!n||!n.isConnected||n.closest('[hidden],[inert]'))return false;const b=n.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none'}
function frameVisible(){try{if(doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect();if(!b.width||!b.height||w.parent.getComputedStyle(f).visibility==='hidden'||w.parent.getComputedStyle(f).display==='none')return false;w=w.parent;}return !w.document.hidden}catch{return false}}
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
 if(/\/officin[ae]\//.test(path)){
  const inside=q('#inside');if(!vis(inside)||vis(q('#chooser[open]')))return ['',''];
  // Native city-specific machinery owns active improvement. Only idle bed is new.
  const working=inside.dataset.r83NativeWorking==='true';
  const muted=q('#sound-toggle')?.classList.contains('muted');
  return ['workshop',working||muted?'':regionalBed(workshopCity,'workshop','workshop')];
 }
 if(/\/fulmine\/(index\.html)?$/.test(path)){
   if(vis(q('.fc-room[open]')))return ['central','']; // native engines retained
   if(vis(q('.fa-room[open]')))return ['arena',regional('fulmine','arena')];
   if(vis(q('.fd-room[open]')))return ['decision',regional('fulmine','special')];
   // Native exterior sound, tower and locks supplied by R80.
   return ['',''];
 }
 if(/\/campagna\/territorio\.html$/.test(path)){
   const plant=q('.cdt-room[open]');
   if(vis(q('.luce-plant')))return ['central','']; // Luce actual native authored plant bed.
   if(vis(plant)){const c=pickCity(plant.dataset.city)||city;return ['central',plant.dataset.phase==='spento'?'':regional(c,'central')];}
   if(vis(q('.arena-elementare-native[open],.arena-luce-native[open]')))return ['arena',regionalBed(city,'arena','arena')];
   if(vis(q('.specchi-room[open]')))return ['mirror','glass-room'];
   if(d.scena==='citta'&&vis(q('#stage'))&&!app.hasAttribute('data-mercato-aperto')&&!vis(q('dialog[open]')))return ['city',city||''];
   if(d.interno==='arena')return ['',''];
   if(d.interno==='landmark'&&city==='acqua')return ['landmark','']; // native waterfall
   if(['landmark','locks','salvage'].includes(d.interno)&&vis(q('dialog[open]')))return [d.interno,['ombra','terra'].includes(city)?regional(city,'special'):(rooms[city]||'stone-room')];
   // Native markets can use embedded full-page/parent market. No ambience over modal.
   return ['',''];
 }
 if(vis(q('[data-inv76-angle],[data-kit71-angle]')))return ['case',''];
 if(vis(q('.market-room')))return ['shop',regionalBed(marketCity,'shop','shop')];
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
  const n=q('.arena-elementare-native[open],.fa-room[open]');if(n)update(n,'portal',n.dataset.arenaPortalReady,(a,b)=>{/* R82 physical door movement emitted by native painter */});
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
   /* R82 measured gait contacts in common-foley.js */
   update(pane,'contact',pane.dataset.cf75Contact,(a,b)=>{if(b==='levetta')play('lever',.55);else if(/^bullone-[12]$/.test(b||''))play('wrench',.5)});
  }
 }
 if(mode==='workshop'){
  const stage=q('#stage'),n=q('.bay-cell[aria-hidden="false"] .r55-workshop-technician');if(n&&stage?.dataset.arrival==='ready'&&stage.dataset.dragging!=='true')update(n,'task',n.dataset.task,(a,b)=>{/* R82 actual bench contact */});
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

/* R82 common scene foley. Uses the R81 audio bus and original assets. */
(()=>{
'use strict';
if(window.__eclissiR82Common)return;
const win=window,doc=document,topWindow=(()=>{try{void win.top.document;return win.top}catch{return win}})();
const bus=topWindow.__eclissiR81Bus;if(!bus)return;
const owner={},reduce=matchMedia('(prefers-reduced-motion: reduce)');
let closed=false,raf=0,next=0,seen=new WeakMap(),lastActiveNode=null;
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function frameVisible(){try{if(closed||doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect();if(!b.width||!b.height)return false;w=w.parent}return !w.document.hidden}catch{return false}}
function visible(n){if(!n||!n.isConnected||n.closest('[hidden],[inert]'))return false;const b=n.getBoundingClientRect(),s=getComputedStyle(n);if(!b.width||!b.height||s.visibility==='hidden'||s.display==='none')return false;return b.right>0&&b.left<innerWidth&&b.bottom>0&&b.top<innerHeight}
function valid(n){return enabled()&&frameVisible()&&visible(n)}
function play(n,cue,level){if(valid(n)){lastActiveNode=n;bus.play(owner,cue,()=>valid(n),level)}}
// A bounded forward crossing accepts normal native skipped samples, not a jump
// due to a restored state, scene entry, decode stall or newly chosen gait.
function crossed(a,b,phase,length,max=7){if(a===b||a<0||b<0)return false;const jump=(b-a+length)%length,offset=(phase-a+length)%length;return jump>0&&jump<=max&&offset>0&&offset<=jump}
function state(n,v){const old=seen.get(n);seen.set(n,v);return old}
function central(){
 const pane=doc.querySelector('.fc-room[open] .fc-pane[data-cf68][aria-hidden="false"]'),n=pane?.querySelector('.cf68-worker');
 if(!valid(n)||!pane||pane.dataset.cf80Waiting){if(n)seen.delete(n);return}
 // Walk clips are the actual 48 native Rocketbox bone poses sampled at 1+36*i/48.
 // Measured ankle/heel contact (descending ankle reaches ground plateau):
 // Mira 14 & 38; Ennio 15 & 39. Stops, turns and R80 microbridges NEVER imply new steps.
 const m=(n.dataset.frame||'').match(/^(walk|push):(walk-[0-7]|push-3):(\d+)$/);
 if(!m||pane.dataset.cf80Bridge){seen.delete(n);return}
 const a={kind:m[1],atlas:m[2],f:Number(m[3]),x:Number(pane.dataset.cf68X),y:Number(pane.dataset.cf68Y)},old=state(n,a);
 if(!old||old.atlas!==a.atlas||old.kind!==a.kind||![a.x,a.y,old.x,old.y].every(Number.isFinite))return;
 a.cart=old.cart;if(Math.hypot(a.x-old.x,a.y-old.y)===0)return;
 const credits=pane.dataset.room==='crediti',targets=credits?[14,38]:[15,39];
 for(const [i,target] of targets.entries())if(crossed(old.f,a.f,target,48,8))play(n,'footmetal',i?.36:.44);
 // One quiet rolling cue only at a new cart push, no squeak per footfall.
 if(a.kind==='push'&&!a.cart){a.cart=true;play(n,'cart-wheel',.30)}
}
function clerk(){
 const n=doc.querySelector('canvas.home-bar-clerk-r34[data-frame][data-visible="true"]');
 if(!n)return;
 const view=n.closest('.market-walk'),v=view?.getBoundingClientRect(),b=n.getBoundingClientRect();
 const inView=v&&Math.min(v.right,b.right)-Math.max(v.left,b.left)>Math.min(14,b.width*.25);
 if(!valid(n)||!inView||!['walk','depart-walk'].includes(n.dataset.phase)){seen.delete(n);return}
 const f=Number(n.dataset.frame),offset=f>=1&&f<=48?1:f>=78&&f<=125?78:-1;
 if(offset<0){seen.delete(n);return}
 const a={f:f-offset,offset,x:Number(n.dataset.x),phase:n.dataset.phase},old=state(n,a);
 if(!old||old.offset!==a.offset||old.phase!==a.phase||!Number.isFinite(a.x)||Math.abs(a.x-old.x)<.01)return;
 // Both original R48 right/left atlas poses visually inspected at full cycle.
 // The boot touches down in frames 3 and 27 (zero-based), not passing pose 12.
 for(const [i,t] of [3,27].entries())if(crossed(old.f,a.f,t,48,8))play(n,'footwood',i?.27:.34)
}
function crews(){
 // Regional R55 crew and Home Hangar actual native frame ledger. No fake sounds
 // for static figures or legacy 4-frame decorations without a verified gait.
 for(const n of doc.querySelectorAll('.bay-cell[aria-hidden="false"] [data-native-frame]')){
  if(!valid(n)){seen.delete(n);continue}
  const bay=n.closest('.bay-cell'),stage=n.closest('.bay-stage')||doc.getElementById('stage');
  if(!bay||!stage||stage.dataset.arrival!=='ready'||stage.dataset.dragging==='true'){seen.delete(n);continue}
  const task=n.dataset.task||n.dataset.lavoro,f=Number(n.dataset.nativeFrame);
  if(!Number.isInteger(f)||!['passaggio','banco'].includes(task)){seen.delete(n);continue}
  const old=state(n,{task,f});
  if(!old||old.task!==task)continue;
  if(task==='passaggio'&&f>=171&&f<=200&&old.f>=171&&old.f<=200){
   // R55 shared 24 Hz, 31 samples with repeated endpoint intentionally omitted.
   // Visually inspected actual Rafi atlas, heel contacts 179 and 195; same
   // capture clock and kinematic clip for Tessa and Nora, mirrored by renderer.
   for(const [i,t] of [8,24].entries())if(crossed(old.f-171,f-171,t,30,6))play(n,'footmetal',i?.34:.41);
  }
  // Native arm reach begins at 24, hand settles at the bench near 36. No
  // metallic wrench sound if the hand merely places/checks a component.
  if(task==='banco'&&old.f<36&&f>=36&&f<44&&f-old.f<=7)play(n,'bench',.31)
 }
}
function tick(t){if(closed)return;if(t>=next){next=t+28;if(lastActiveNode&&!valid(lastActiveNode)){bus.release(owner);lastActiveNode=null}if(frameVisible()&&enabled()&&!reduce.matches){central();clerk();crews()}else{bus.release(owner);seen=new WeakMap();lastActiveNode=null}}raf=requestAnimationFrame(tick)}
// Exact native gate/crypt drawing hooks; no pointer-click sound.
function event(e){
 if(!e.target?.closest||!valid(e.target))return;
 const kind=e.detail?.kind;
 if(kind==='arena-gate'&&e.target.matches('canvas')&&e.target.closest('dialog[open],.arena-view,.arena-room,.approved-village-panel'))play(e.target,'gate',.58);
 if(kind==='crypt-rotate'&&e.target.matches('canvas')&&e.target.closest('.crypt-lab'))play(e.target,'lift',.51);
 if(kind==='crypt-activation'&&e.target.matches('canvas')&&e.target.closest('.crypt-lab'))play(e.target,'lever',.53);
}
doc.addEventListener('eclissi:r82-contact',event);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)bus.release(owner)});
win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&!enabled())bus.release(owner)});
win.addEventListener('pagehide',()=>{closed=true;cancelAnimationFrame(raf);bus.release(owner);doc.removeEventListener('eclissi:r82-contact',event)},{once:true});
win.__eclissiR82Common={crossed,snapshot:()=>({enabled:enabled(),visible:frameVisible()})};
raf=requestAnimationFrame(tick);
})();

/* R83 physical Home/UI actions. Shared R81 bus; no generic tap, reward or battle hooks. */
(()=>{
'use strict';
if(window.__eclissiR83UI)return;
const win=window,doc=document,host=(()=>{try{void win.top.document;return win.top}catch{return win}})(),bus=host.__eclissiR81Bus;
if(!bus)return;
const owner={},traySeen=new WeakSet(),monitorSeen=new WeakSet(),doorValues=new WeakMap(),claimValues=new WeakMap();
let closed=false,lastActive=null,lastReward=-Infinity;
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function frameVisible(){try{if(closed||doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect();if(!b.width||!b.height)return false;w=w.parent}return !w.document.hidden}catch{return false}}
function visible(n,closing=false){if(!n||!n.isConnected||n.closest(closing?'[hidden]':'[hidden],[inert]'))return false;const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight}
function valid(n,closing=false){return enabled()&&frameVisible()&&visible(n,closing)}
function play(n,cue,level=.5,closing=false){if(valid(n,closing)){lastActive={n,closing};bus.play(owner,cue,()=>valid(n,closing),level)}}
function mark(node,baseline=false){
 if(node.nodeType!==1)return;
 const found=selector=>node.matches(selector)?[node]:node.querySelectorAll(selector);
 for(const tray of found('.inv53-object-tray')){
  if(traySeen.has(tray))continue;traySeen.add(tray);
  if(!baseline&&tray.dataset.shutting!=='true')play(tray,'r83-tray-open',.56)
 }
 for(const monitor of found('.r8-monitor-device[data-foreground-monitor="true"]')){
  if(monitorSeen.has(monitor))continue;monitorSeen.add(monitor);
  if(!baseline)play(monitor,'r83-monitor-on',.55)
 }
 for(const door of found('.rr-scene.gallery .lift-drawing[data-door]'))doorValues.set(door,Number(door.dataset.door));
 for(const line of found('.r8-monitor-line[data-claimed]'))claimValues.set(line,line.dataset.claimed);
}
function mutate(records){
 if(closed)return;
 for(const m of records){
  if(m.type==='childList')for(const node of m.addedNodes)mark(node);
  else if(m.type==='attributes'){
   const n=m.target,attr=m.attributeName;
   if(attr==='data-shutting'&&n.matches('.inv53-object-tray')&&m.oldValue!=='true'&&n.dataset.shutting==='true'){
    // This state drives the actual native 250ms reseat animation, not a drag threshold.
    play(n,'r83-tray-close',.53,true)
   }else if(attr==='data-door'&&n.matches('.rr-scene.gallery .lift-drawing')){
    const prior=doorValues.get(n),value=Number(n.dataset.door);doorValues.set(n,value);
    // Library's native stone aperture travels before/after the pedestal. One
    // scrape at the actual start of motion, not at volume-category selection.
    if(Number.isFinite(prior)&&Number.isFinite(value)&&((prior===0&&value>0)||(prior===1&&value<1)))play(n,'r83-stone-door',.48)
   }else if(attr==='data-claimed'&&n.matches('.r8-monitor-line')){
    const prior=claimValues.get(n),value=n.dataset.claimed;claimValues.set(n,value);
    // Successful monitor state only. Don't repeat an already claimed row on entry.
    if(prior==='false'&&value==='true'){
     const monitor=n.closest('.r8-monitor-device');
     if(monitor)requestAnimationFrame(()=>{if(performance.now()-lastReward>=230)play(monitor,'r83-monitor-receipt',.46)})
    }
   }
  }
 }
 if(lastActive&&!valid(lastActive.n,lastActive.closing)){bus.release(owner);lastActive=null}
}
function action(e){
 const n=e.target,kind=e.detail?.kind;
 if(!n?.matches)return;
 if(kind==='case-latch'&&n.matches('.kit37-case'))play(n,'r83-case-latch',.57,true);
 if(kind==='machine-seat'&&n.matches('.kit40-machine-area'))play(n,'r83-slot-seat',.56);
 if(kind==='deck-card'&&n.matches('.kit56-deck'))play(n,'card-feed',.54);
 if(kind==='monitor-off'&&n.matches('.approved-village-home'))play(n,'r83-monitor-off',.46);
}
mark(doc.documentElement,true);
const observer=new MutationObserver(mutate);
observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['data-shutting','data-door','data-claimed']});
doc.addEventListener('eclissi:r83-action',action);
win.addEventListener('eclissi:r80-reward-sfx',()=>{lastReward=performance.now()});
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)bus.release(owner)});
win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&!enabled())bus.release(owner)});
const releaseTimer=setInterval(()=>{if(lastActive&&!valid(lastActive.n,lastActive.closing)){bus.release(owner);lastActive=null}},80);
win.addEventListener('pagehide',()=>{closed=true;clearInterval(releaseTimer);observer.disconnect();bus.release(owner);doc.removeEventListener('eclissi:r83-action',action)},{once:true});
win.__eclissiR83UI={snapshot:()=>({enabled:enabled(),visible:frameVisible()})};
})();
