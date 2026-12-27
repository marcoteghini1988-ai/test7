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
 return {ensure,loop,play,release,quiet,warm(names){if(unlocked&&ctx&&enabled())for(const n of names)void buffer(n);}};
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
   if(vis(plant)){const c=pickCity(plant.dataset.city)||city;/* R84 separate physical central chambers */const energy=plant.dataset.chamber==='energia'&&['acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra'].includes(c);return ['central',plant.dataset.phase==='spento'?'':energy?'r84-'+c+'-central-energy':regional(c,'central')];}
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
  /* R86: precise visible native hinge direction; R83 preserves seated latch. */
 }
 if(mode==='decision'||mode==='salvage'){
  const n=q('[data-r10-route][data-journey-progress]');if(n&&!n.matches('.fd-room,.lsc-room')&&['descending-stairs','ascending-facing-away'].includes(n.dataset.r10Route)){const k=Math.floor(Number(n.dataset.journeyProgress)/9);update(n,'stair',k,(a,b)=>{if(b>a&&b-a<3)play('footstone',.38)});}
 }

 if(mode==='arena'){
  const n=q('.arena-elementare-native[open],.fa-room[open]');if(n)update(n,'portal',n.dataset.arenaPortalReady,(a,b)=>{/* R82 physical door movement emitted by native painter */});
 }
 if(mode==='mirror'){
  const n=q('.specchi-ottica');if(n)update(n,'angle',n.style.getPropertyValue('--rotation'),(a,b)=>{if(b&&!win.__eclissiR82Local)play('glass-spin',.9)});
 }
 if(mode==='library'){
  const leaf=q('.turning-leaf.sheet9');if(leaf)appeared(leaf,'page',()=>play('page',.8));
  const n=q('.lift-drawing[data-lift]');if(n){const k=Number(n.dataset.lift);update(n,'lift',Math.floor(k*4),(a,b)=>{if(a===0||a===4)play('lift',.55)});}
 }
 if(mode==='shop'){
  const n=q('.feed-card');if(n)appeared(n,'feed',()=>play('card-feed',.75));
 }
 if(mode==='hangar'){
  const n=q('.bay-cell[aria-hidden="false"]');if(n)update(n,'phase',n.dataset.phase,(a,b)=>{/* R84 HFL native shutter/deck animation clock */});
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
  const w=q('.f1-world');if(w)update(w,'spin',w.dataset.r9Spin,(a,b)=>{if(b==='true'&&!win.__eclissiR82Local)play('glass-spin',.75)});
  const n=q('dialog[open] .cc-pane:not([inert])[data-motion]');if(n)update(n,'motion',n.dataset.motion,(a,b)=>{if(b==='arrive'){
   if(n.matches('.cv-pane,.os-pane')&&!n.closest('#caveau-delle-leghe,#sala-quattro-suggelli'))play('rail-roll',.68); // R82 local trolley/hoist already owns the physical motion in these two rooms.
   else if(n.matches('.ig-pane'))play('ice-fracture',.65);
  }});
 }
}
function tick(){if(closed)return;const prev=mode,prevLoop=loopName;let pair=frameVisible()?identify():['',''];active=!!pair[0];mode=pair[0];loopName=pair[1];if(prev!==mode)bus.release(owner);if(!enabled()||!active){bus.release(owner);return}
 /* R85: only an actual operating regional plant has a continuous physical SFX source. All generic room beds retired; separate music follows location. */
 if(mode==='central'&&loopName)bus.loop(owner,loopName,valid);else if(prev==='central'&&prevLoop)bus.release(owner);if(prev===mode)actions();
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
  if(task==='banco'&&old.f<36&&f>=36&&f<44&&f-old.f<=7)play(n,n.matches('.hangar-tecnico-locale')?['r92-hangar-diagnostic','r92-hangar-tool','r92-hangar-check'][Number(n.dataset.posto)||0]||'r92-hangar-check':'bench',n.matches('.hangar-tecnico-locale')?.66:.31)
 }
}
function tick(t){if(closed)return;if(t>=next){next=t+28;if(lastActiveNode&&!valid(lastActiveNode)){bus.release(owner);lastActiveNode=null}if(frameVisible()&&enabled()&&!reduce.matches){central();clerk();crews()}else{bus.release(owner);seen=new WeakMap();lastActiveNode=null}}raf=requestAnimationFrame(tick)}
// Exact native gate/crypt drawing hooks; no pointer-click sound.
function event(e){
 if(!e.target?.closest||!valid(e.target))return;
 const kind=e.detail?.kind;
 if(kind==='arena-gate'&&e.target.matches('canvas')&&e.target.closest('dialog[open],.arena-view,.arena-room,.approved-village-panel'))play(e.target,'gate',.58);
 if(kind==='crypt-rotate'&&e.target.matches('canvas')&&e.target.closest('.crypt-lab'))play(e.target,'r86-crypt-rotate',.64);
 if(kind==='crypt-placed'&&e.target.matches('canvas')&&e.target.closest('.crypt-lab'))play(e.target,'r86-crypt-placed',.67);
 if(kind==='crypt-restored'&&e.target.matches('canvas')&&e.target.closest('.crypt-lab'))play(e.target,'r86-crypt-restored',.61);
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
  if(!baseline)play(monitor,'r92-monitor-on',.72)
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
 if(kind==='element-tray-open'&&n.matches('.inv87-central'))play(n,'r83-tray-open',.56);
 if(kind==='element-tray-close'&&n.matches('.inv87-central'))play(n,'r83-tray-close',.53,true);
 if(kind==='machine-seat'&&n.matches('.kit40-machine-area'))play(n,'r92-machine-seat',.76);
 if(kind==='deck-card'&&n.matches('.kit56-deck'))play(n,'card-feed',.54);
 if(kind==='monitor-off'&&n.matches('.approved-village-home'))play(n,'r92-monitor-off',.65);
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

/* R84 physical contact audit: accepted actions only, no game-state changes. */
(()=>{'use strict';
if(window.__eclissiR84RegionalPhysical)return;
const win=window,doc=document,topWindow=(()=>{try{void win.top.document;return win.top}catch{return win}})();
const bus=topWindow.__eclissiR81Bus;if(!bus)return;
const cities=new Set(['acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita','luce']);
const centralCities=new Set([...cities].filter(c=>c!=='luce'));
const shareCities=new Set(['acqua','ombra','metallo']);
const channels=new Set(['central-start','dial','fragment-seat','chest-lid','coin','coin-chest','dock','cover-door','cover-advance','cover-return','cover-stop']);
const states=new WeakMap(),active=new Map(),contacts=new WeakMap();let closed=false;
const enabled=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}};
function frameVisible(){try{if(closed||doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect(),s=w.parent.getComputedStyle(f);if(!b.width||!b.height||s.display==='none'||s.visibility==='hidden')return false;w=w.parent}return !w.document.hidden}catch{return false}}
function visible(n){if(!n||!n.isConnected||n.closest('[hidden],[inert],[aria-hidden="true"]'))return false;const d=n.closest('dialog');if(d&&!d.open)return false;const s=getComputedStyle(n),b=n.getBoundingClientRect();return b.width>0&&b.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&b.right>0&&b.left<innerWidth&&b.bottom>0&&b.top<innerHeight}
function valid(node){return enabled()&&frameVisible()&&visible(node)}
function cityNow(){const p=new URLSearchParams(location.search),c=doc.querySelector('#app')?.dataset.citta||p.get('c');return cities.has(c)?c:''}
const tag=(c,k)=>'r84-'+c+'-'+k;
function release(n,ch){const m=active.get(n),record=m?.get(ch);if(!record)return;clearTimeout(record.timer);bus.release(record.owner);m.delete(ch);if(!m.size)active.delete(n)}
function duration(k){return k==='cover-advance'?3.10:k==='cover-return'?1.65:k==='central-start'?1.08:k==='dial'?.21:1}
function allowed(c,k){return cities.has(c)&&channels.has(k)&&(k.startsWith('cover-')||(k==='central-start'?centralCities.has(c):shareCities.has(c)&&(k!=='dock'||c==='acqua')))}
function fire(node,c,k,v=.55,ch=k){
 if(!allowed(c,k)||!valid(node))return false;
 if(k==='central-start'&&(!node.matches('.cdt-room[open]')||node.dataset.city!==c||node.dataset.phase!=='lavori'))return false;
 if(k.startsWith('cover-')&&(!node.matches('.bay-cell')||node.dataset.element!==c||node.getAttribute('aria-hidden')==='true'||doc.querySelector('#chooser[open]')))return false;
 const old=contacts.get(node)||{};const when=performance.now();if(k==='dial'&&when-(old.dial??-Infinity)<55)return false;old[k]=when;contacts.set(node,old);
 release(node,ch);
 const owner={},record={owner,timer:0};let m=active.get(node);if(!m){m=new Map();active.set(node,m)}m.set(ch,record);
 const current=()=>active.get(node)?.get(ch)===record&&valid(node)&&(!k.startsWith('cover-')||node.getAttribute('aria-hidden')!=='true')&&(!(k==='cover-advance'||k==='cover-return')||node.dataset.energized==='true');
 bus.play(owner,tag(c,k),current,v);record.timer=setTimeout(()=>release(node,ch),duration(k)*1000);
 return true;
}
function workshop(node,c,travel,door,elapsed,due,now,calm){
 if(!cities.has(c)||!node||!Number.isFinite(travel)||!Number.isFinite(door)||!Number.isFinite(now)||!Number.isFinite(due))return;
 const prev=states.get(node),same=prev&&prev.due===due,continuous=same&&now>prev.now&&now-prev.now<=260;
 const s=same?prev:{due,opened:false,advance:false,seated:false,returning:false,stopped:false,closed:false};
 if(!valid(node)||calm){release(node,'cover-rail');states.set(node,{...s,now,travel,door});return;}
 // First rendered frame at a genuine new job, never entering a job in progress.
 if(!same&&elapsed<=185&&door>.002){s.opened=true;fire(node,c,'cover-door',.43,'cover-door');}
 if(continuous){
  const dv=travel-prev.travel,dd=door-prev.door;
  if(!s.opened&&dd>.002&&door<.999&&elapsed<650){s.opened=true;fire(node,c,'cover-door',.43,'cover-door')}
  if(!s.advance&&dv>.002&&travel<.997&&elapsed<3700){s.advance=true;fire(node,c,'cover-advance',.38,'cover-rail')}
  if(!s.seated&&prev.travel<.999&&travel>=.999&&dv>0){s.seated=true;release(node,'cover-rail');fire(node,c,'cover-stop',.53,'cover-latch')}
  if(!s.returning&&dv<-.002&&travel>.015&&due-now<1900){s.returning=true;fire(node,c,'cover-return',.38,'cover-rail')}
  if(s.returning&&!s.stopped&&prev.travel>.025&&travel<=.025&&dv<0){s.stopped=true;release(node,'cover-rail');fire(node,c,'cover-stop',.47,'cover-latch')}
  if(!s.closed&&dd<-.006&&due-now<320){s.closed=true;fire(node,c,'cover-door',.33,'cover-door')}
 }
 states.set(node,{...s,now,travel,door});
}
function sweep(){for(const [node,map] of [...active]){if(!valid(node)){for(const ch of [...map.keys()])release(node,ch)}else if(map.has('cover-rail')&&node.dataset.energized!=='true')release(node,'cover-rail')}}
function warm(){const c=cityNow();if(!c||!enabled()||!frameVisible())return;const names=[...channels].filter(k=>allowed(c,k)).map(k=>tag(c,k));bus.warm?.(names)}
win.addEventListener('pointerdown',warm,{capture:true,passive:true});win.addEventListener('keydown',warm,{capture:true,passive:true});
win.addEventListener('storage',sweep);doc.addEventListener('visibilitychange',sweep);
const timer=setInterval(sweep,80);
win.addEventListener('pagehide',()=>{closed=true;clearInterval(timer);sweep()},{once:true});
window.__eclissiR84RegionalPhysical=Object.freeze({fire,workshop,sweep,snapshot:()=>({active:[...active.values()].flatMap(m=>[...m.keys()])})});
})();

/* R84-HFL exact visible motion Foley. No gameplay or animation writes. */
;(()=>{'use strict';if(window.__eclissiR84HFL)return;
const win=window,doc=document,topWindow=(()=>{try{void win.top.document;return win.top}catch{return win}})();
const bus=topWindow.__eclissiR81Bus;if(!bus)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),owners=new WeakMap(),voices=new Set(),pending=new Set();
let ledger=new WeakMap(),dead=false,clock=0,next=0;const stats={cues:{},skipped:0};
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function frameVisible(){try{if(dead||doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect();if(!b.width||!b.height||w.parent.getComputedStyle(f).visibility==='hidden'||w.parent.getComputedStyle(f).display==='none')return false;w=w.parent}return !w.document.hidden}catch{return false}}
function valid(n){if(!n||!n.isConnected||!enabled()||!frameVisible()||n.closest('[hidden],[inert],dialog:not([open]),.bay-cell[aria-hidden="true"],.luce-art-pane[aria-hidden="true"]'))return false;if(n.closest('.tf-floor')&&n.closest('.tf-room')?.dataset.ottica==='aperta')return false;const b=n.getBoundingClientRect(),s=getComputedStyle(n);return b.width>0&&b.height>0&&b.right>0&&b.left<innerWidth&&b.top<innerHeight&&b.bottom>0&&s.visibility!=='hidden'&&s.display!=='none'}
function play(n,cue,power){if(!valid(n)){stats.skipped++;return false;}let owner=owners.get(n);if(!owner){owner={};owners.set(n,owner);}
voices.add(n);stats.cues[cue]=(stats.cues[cue]||0)+1;bus.play(owner,cue,()=>valid(n),power);return true;}
function clearInvalid(){for(const n of [...voices])if(!valid(n)){bus.release(owners.get(n));voices.delete(n);ledger.delete(n)}}
function stopAll(){for(const n of voices)bus.release(owners.get(n));voices.clear();for(const n of pending)clearTimeout(n);pending.clear();ledger=new WeakMap();}
function later(n,fn,ms){const id=setTimeout(()=>{pending.delete(id);if(valid(n))fn()},ms);pending.add(id);}
function crossing(a,b,k,N,max=7){if(a===b||a<0||b<0)return false;let jump=(b-a+N)%N,offset=(k-a+N)%N;return jump>0&&jump<=max&&offset>0&&offset<=jump}
function update(n,key,f,N,cues,max=7){const old=ledger.get(n);ledger.set(n,{key,f});if(!old||old.key!==key)return;for(const [target,sound,gain] of cues)if(crossing(old.f,f,target,N,max))play(n,sound,gain);}
const towerRoute=[[[22,'footstone',.38],[37,'footstone',.41],[68,'r84-book-open',.42]],
 [[22,'footstone',.37],[37,'footstone',.40],[52,'footstone',.34],[82,'r84-probe-touch',.34]],
 [[21,'footstone',.36],[35,'footstone',.41],[49,'footstone',.35],[85,'r84-cloth',.16]]];
const towerActivity=[[[51,'r84-book-page',.47]],[[47,'r84-probe-touch',.27],[93,'r84-probe-touch',.31]],[[25,'r84-cloth',.12],[68,'r84-cloth',.11]],[[30,'r84-cloth',.11],[66,'r84-cloth',.10]]];
function tower(){const room=doc.querySelector('.tf-room[open]'),n=room?.querySelector('.tf-floor:not([hidden]) .tf-presenza[data-r80-canvas="true"]');
 if(!valid(n)||room.dataset.ottica==='aperta'){if(n)ledger.delete(n);return;}
 const floor=Number(room.dataset.piano),mode=n.dataset.r80Mode,f=Number(n.dataset.frame),N=Number(n.dataset.frameCount);
 if(!Number.isInteger(f)||!Number.isInteger(floor)||N<1||N>140||!['route','activity'].includes(mode)){ledger.delete(n);return}
 // Route phases match the original R80 authored visual atlas. No footsteps
 // during the stationary flip/turn, poised guard or job.
 update(n,'tower-'+floor+'-'+mode,f,N,mode==='route'?(towerRoute[floor]||[]):(towerActivity[floor]||[]),6);
}
function crew(){for(const n of doc.querySelectorAll('.fd-room[open] .fd70-person[data-frame]')){
 const host=n.closest('.fd-room');
 if(!valid(n)||host.querySelector('.fd-panel:not([hidden]),.eclissi-journey-r7')||host.dataset.r30Facing==='entrance'){ledger.delete(n);continue}
 const task=n.dataset.task,f=Number(n.dataset.frame);
 if(task==='writer')update(n,task,f,129,[[22,'r84-paper-work',.17],[75,'r84-paper-work',.15]],6);
 else if(task==='inspector')update(n,task,f,135,[[26,'r84-metal-handle',.20],[96,'r84-metal-handle',.19]],6);
}}
function luce(){const d=doc.querySelector('.luce-plant[open]'),pane=d?.querySelector('.luce-art-pane[data-attiva]'),n=pane?.querySelector('.luce-tecnico-mano');
 if(!valid(n)||d.dataset.phase==='spento'){if(n)ledger.delete(n);return}
 const a=n.getAnimations().find(s=>s.animationName==='luce-controlla-strumento');const time=Number(a?.currentTime);if(!a||a.playState!=='running'||!Number.isFinite(time)){ledger.delete(n);return;}
 // Authored hand motion at 38–50% of 7.3 s (seen at real cart and prism).
 // Start foley when hand reaches grip, not when head simply looks around.
 update(n,'luce-'+pane.dataset.view,Math.floor(time/50)%146,146,[[55,pane.dataset.view==='energia'?'r84-prism-tool':'r84-metal-handle',.23]],5);
}
function steps(){for(const n of doc.querySelectorAll('.fd-room[open][data-journey-progress],.lsc-room[open][data-journey-progress]')){
 if(!valid(n)||!['descending-stairs','ascending-facing-away'].includes(n.dataset.r10Route)){ledger.delete(n);continue}
 const p=Number(n.dataset.journeyProgress);
 // R30 camera bob is sin(6π·progress); each downstroke is an actual step
 // inside the flight (.28–.82 of the real scene transition).
 update(n,'stairs-'+n.dataset.r10Route,p,101,[[42,'footstone',.42],[60,'footstone',.41],[78,'footstone',.36]],5);
}}
function tick(t){if(dead)return;if(t>=next){next=t+28;clearInvalid();if(enabled()&&frameVisible()&&!reduced.matches){tower();crew();luce();/* R104 native stair painter owns each actual step */}else stopAll();}clock=requestAnimationFrame(tick)}
// CSS animation clock for Home Hangar; target is the actual moving pedestal,
// not the room carousel. Shutter moves at .08–.40; pedestal .40–1.
function animation(e){const n=e.target;if(e.animationName!=='roll-in'||!n.matches?.('.bay-hauler'))return;
 const cell=n.closest('.bay-cell[aria-hidden="false"]'),s=cell?.closest('.bay-stage'),phase=cell?.dataset.phase;
 if(!valid(s)||s.dataset.arrival!==phase||!['entering','leaving'].includes(phase)||reduced.matches)return;
 if(phase==='entering'){later(s,()=>{if(s.dataset.arrival==='entering')play(s,'r84-bay-shutter',.48)},148);later(s,()=>{if(s.dataset.arrival==='entering')play(s,'r84-pedestal-in',.55)},740)}
 else{play(s,'r84-pedestal-out',.55);later(s,()=>{if(s.dataset.arrival==='leaving')play(s,'r84-bay-shutter',.44)},840)}
}
// These exact sources dispatch only accepted native action/first visible frame.
function contact(n,kind){
 if(!valid(n))return false;
 if(kind==='tower-lid'&&n.matches('.tf-r73-chest-canvas'))return play(n,'r84-tower-lid',.64);
 if(kind==='optic'&&n.matches('.tf-optic')){const t=performance.now(),p=ledger.get(n);if(p&&t-p.time<180)return false;ledger.set(n,{time:t});return play(n,'r84-optic',.34)}
 if(kind==='lock-dial'&&n.matches('.fd-letter-wheel,.lsc-letter-wheel')){const t=performance.now(),p=ledger.get(n);if(p&&t-p.time<95)return false;ledger.set(n,{time:t});return play(n,'r84-lock-dial',.41)}
 if(kind==='exit-door'&&n.matches('.r39-rear'))return play(n,n.closest('.lsc-room')?'r84-glass-door':'r84-wood-door',.58);
 return false;
}
doc.addEventListener('animationstart',animation,true);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stopAll()});
win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&!enabled())stopAll()});
win.addEventListener('pagehide',()=>{dead=true;cancelAnimationFrame(clock);stopAll();doc.removeEventListener('animationstart',animation,true)},{once:true});
win.__eclissiR84HFL=Object.freeze({contact,crossing,snapshot:()=>({cues:{...stats.cues},skipped:stats.skipped,valid:enabled()&&frameVisible()})});
clock=requestAnimationFrame(tick);
})();

/* R85 ACTIONS - discrete Foley. No ambience, BGM or gameplay changes. */
;(()=>{'use strict';if(window.__eclissiR85Actions)return;
const win=window,doc=document,topWindow=(()=>{try{void win.top.document;return win.top}catch{return win}})();
const bus=topWindow.__eclissiR81Bus;if(!bus)return;
const muted=()=>{try{return localStorage.getItem('eclissi_muted_sfx')==='true'}catch{return true}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),gates=new WeakMap(),canvases=new WeakMap(),buttonTimes=new WeakMap(),owners=new WeakMap(),active=new Set();
const profiles={home:'glass',fulmine:'steel',luce:'bronze',acqua:'bronze',ombra:'steel',metallo:'steel',ghiaccio:'crystal',vento:'wood',fuoco:'steel',terra:'stone',gravita:'bronze'};
const stats={cues:{},skipped:0};let dead=false,raf=0,next=0,lastNative=-1e9,press=null,pending=new Set();
function frameVisible(){try{if(dead||doc.hidden||muted())return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect(),s=w.parent.getComputedStyle(f);if(!b.width||!b.height||s.visibility==='hidden'||s.display==='none')return false;w=w.parent}return !w.document.hidden}catch{return false}}
function visible(n){if(!frameVisible()||!n||!n.isConnected||n.closest('[hidden],[inert],dialog:not([open])'))return false;const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight&&s.visibility!=='hidden'&&s.display!=='none'}
function sound(n,name,power,rootAction=false){const valid=()=>rootAction?frameVisible():visible(n);if(!valid()){stats.skipped++;return false;}let owner=owners.get(n);if(!owner){owner={};owners.set(n,owner);}active.add(n);stats.cues[name]=(stats.cues[name]||0)+1;bus.play(owner,name==='button'?'r92-ui-button':'r85-action-'+name,valid,name==='button'?Math.max(.66,power):power);return true;}
function clear(){for(const n of active)bus.release(owners.get(n));active.clear();for(const t of pending)clearTimeout(t);pending.clear();}
function warm(){if(frameVisible()&&bus.warm){bus.warm(['r85-action-button','r85-action-transit-stone','r85-action-transit-metal','r85-action-step-stone','r85-action-step-metal',...Object.values(profiles).flatMap(m=>['r85-action-gate-'+m+'-open','r85-action-gate-'+m+'-close'])])}}
function theme(city){return profiles[city]||'steel'}
function track(city){return ['home','metallo','ghiaccio','ombra','fulmine','gravita'].includes(city)?'metal':'stone'}
// The painter calls this before replacing a native leaf texture. Sound only
// when it really advances in one direction; each physical reversal once.
function gate(canvas,leaf,target,next,city){
 if(!canvas||!leaf||!Number.isFinite(leaf.open)||!Number.isFinite(next)||Math.abs(next-leaf.open)<.00009)return false;
 const dir=next>leaf.open?'open':'close',before=gates.get(leaf);
 gates.set(leaf,dir); if(before===dir||leaf.open===-1)return false;
 // During immediate reentry from the field the renderer may reset leaves in
 // the background; no mechanical cue after the player crosses the doorway.
 if(!visible(canvas)||Number(canvas.dataset.arenaApproach||0)>.16)return false;
 if(reduced.matches)return sound(canvas,'button',.23);
 return sound(canvas,'gate-'+theme(city)+'-'+dir,dir==='open'?.61:.56);
}
// Native destination committed; a canceled pointer gesture returns the old
// target and does not play this cue. Magnitude check also excludes no-op keys.
function travel(canvas,city,from,target){
 if(!canvas||!Number.isFinite(from)||!Number.isFinite(target)||Math.abs(target-from)<.5)return false;
 if(!visible(canvas))return false;
 return sound(canvas,'transit-'+track(city),.40);
}
// A separate physical threshold advance, not a duel signal. R80 already
// emits the same unique duel sample once on each real playing battle session.
function approach(){for(const n of doc.querySelectorAll('canvas[data-arena-approach][data-arena-projection]')){
  if(!visible(n)){canvases.delete(n);continue;}const value=Number(n.dataset.arenaApproach),prev=canvases.get(n);canvases.set(n,value);
  if(reduced.matches||!Number.isFinite(value)||!Number.isFinite(prev)||value<=prev||value-prev>.25)continue;
  const city=n.dataset.r85ArenaCity||(n.closest('.arena-view')?'home':'fulmine');
  for(const k of [.33,.68])if(prev<k&&value>=k)sound(n,'step-'+track(city),.43);
 }}
// Real, enabled interface controls only. Never a touch on an image, swipe,
// wheel, camera, selected card, or transparent physical object hit region.
const scope='#app[data-scena],dialog[open],.approved-village-panel,.market-room,.machine-bay,.arena-room,.rr-scene,.crypt-lab,.kit37-overlay,.inv53-overlay,.luce-plant,.cdt-room,#inside,.r76-settings-overlay,.approved-village-home,.helios-thread,.official-embedded main';
const physical='.tf-presenza,.tf-stair,.tf-baule-vetta,.fd-chest,.lsc-chest,.fa-door,.fa-boss-hit,.arena-world-target,.bay-machine,[data-chest],.fd-letter-wheel,.lsc-letter-wheel,.specchi-mirror,.specchi-custode,.r80-reward-flight,.tf-r74-reward,.f1-piece,.f1-seat,.f1-chest,.feed-card,.official-board-card,.r76-setting-switch,[data-r76-close],.inv87-grip,[data-edificio-home],button:has(>img[data-plot]),.edificio[data-edificio],.kit40-arrow,[data-stall],.r8-monitor-power,.collaudo2040-zaino,.thread-repairs,[data-lift-handle],[data-r94-zoom="true"],.bay-arrow';
function control(target){if(!target?.closest)return null;const n=target.closest('button,input[type="button"],input[type="submit"],[role="button"]');if(!n||!n.closest(scope)||n.matches(physical)||n.disabled||n.getAttribute('aria-disabled')==='true'||n.closest('[aria-disabled="true"]')||!visible(n)||getComputedStyle(n).pointerEvents==='none')return null;
 const text=(n.innerText||n.textContent||'').trim(),label=(n.getAttribute('aria-label')||n.title||'').trim();
 // Standard buttons and actual named UI controls. An aria-only hotspot on
 // an illustration must not become a generic click machine.
 if(n.matches('.jade-key,.eclissi-room-return,.bay-arrow,.arena-actions button,.tf-exit,.fa-exit,.fd-exit,.lsc-exit,.tf-plus,.tf-minus,.tf-back-sight,.cgc-exit,.cgc-upgrade,.arena-info,.arena-action')||text.length>0&&text.length<140||label.length>0&&label.length<140&&n.closest('.approved-village-home,.helios-thread,.official-embedded main,.market-room,.machine-bay,.crypt-lab,.kit37-overlay'))return n;
 return null;
}
function down(e){if(!e.isTrusted||!e.isPrimary||e.button!==0)return;warm();const c=control(e.target);press=c?{n:c,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),drag:false,cancel:false}:null;}
function move(e){if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)press.drag=true;}
function end(e){if(press?.id!==e.pointerId)return;if(e.type==='pointercancel')press.cancel=true;press.up=performance.now();}
function click(e){const n=control(e.target);if(!n||e.button!==0)return;const now=performance.now(),p=press,same=p?.n===n&&now-p.t<1500;
 if(same&&(p.drag||p.cancel))return;if(!e.isTrusted&&!(same&&p.up&&now-p.up<350))return;
 if(now-(buttonTimes.get(n)||-1e9)<110)return;buttonTimes.set(n,now);
 // Existing native React handlers explicitly call playSound("click"). Their
 // replacement calls nativeClick synchronously; wait one tick to avoid double.
 const id=setTimeout(()=>{pending.delete(id);if(lastNative>=now-2&&lastNative-now<130)return;if(!frameVisible()||e.defaultPrevented||n.dataset.r104Mechanical==='true')return;sound(doc.documentElement,'button',.48,true)},12);pending.add(id);
}
function nativeClick(){lastNative=performance.now();if(window.__eclissiR92?.suppressNativeClick())return true;return sound(doc.documentElement,'button',.48,true);}
function keyboard(e){if(e.isTrusted&&['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)){press=null;warm();}}
function tick(t){if(dead)return;if(t>=next){next=t+28;for(const n of [...active])if(n!==doc.documentElement&&!visible(n)||!frameVisible()){bus.release(owners.get(n));active.delete(n);}if(frameVisible())approach();else clear();}raf=requestAnimationFrame(tick)}
doc.addEventListener('pointerdown',down,true);doc.addEventListener('pointermove',move,true);doc.addEventListener('pointerup',end,true);doc.addEventListener('pointercancel',end,true);doc.addEventListener('click',click,true);doc.addEventListener('keydown',keyboard,true);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)clear()});win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&muted())clear()});win.addEventListener('pagehide',()=>{dead=true;cancelAnimationFrame(raf);clear()},{once:true});
win.__eclissiR85Actions=Object.freeze({gate,travel,nativeClick,snapshot:()=>({cues:{...stats.cues},skipped:stats.skipped,enabled:!muted()})});raf=requestAnimationFrame(tick);
})();

/* R86 UI exact Foley — actual hinge travel, settings tablet power and toggles. */
;(()=>{'use strict';if(window.__eclissiR86UI)return;
const win=window,doc=document,host=(()=>{try{void win.top.document;return win.top}catch{return win}})(),bus=host.__eclissiR81Bus;
if(!bus)return;
const owner={},names=['r86-case-open','r86-case-close','r86-settings-on','r86-settings-off','r86-settings-switch','r86-crypt-rotate','r86-crypt-placed','r86-crypt-restored'];
let dead=false,raf=0,next=0,caseStates=new WeakMap(),switchStates=new WeakMap(),tablet=false,init=false,stats={};
function frameVisible(){try{if(dead||doc.hidden)return false;let w=win;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect(),s=w.parent.getComputedStyle(f);if(!b.width||!b.height||s.visibility==='hidden'||s.display==='none')return false;w=w.parent}return !w.document.hidden}catch{return false}}
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function visible(n){if(!frameVisible()||!n||!n.isConnected||n.closest('[hidden],[inert]'))return false;const b=n.getBoundingClientRect(),s=getComputedStyle(n);return b.width>0&&b.height>0&&b.right>0&&b.bottom>0&&b.left<innerWidth&&b.top<innerHeight&&s.visibility!=='hidden'&&s.display!=='none'}
function play(name,n=null,volume=.58){const valid=()=>frameVisible()&&enabled()&&(!n||visible(n));if(!valid())return;stats[name]=(stats[name]||0)+1;bus.play(owner,name,valid,volume)}
function hinge(){
 for(const n of doc.querySelectorAll('.kit37-case[data-inv76-angle]')){
  if(!visible(n)){caseStates.delete(n);continue}
  const angle=Number(n.dataset.inv76Angle??n.dataset.kit71Angle),shell=n.closest('.kit37-overlay');
  if(!Number.isFinite(angle)||!shell)continue;
  const prev=caseStates.get(n),now={angle,dir:prev?.dir||0,phase:shell.dataset.phase,drag:n.dataset.dragging||''};
  caseStates.set(n,now);if(!prev)continue;
  const delta=angle-prev.angle;
  // Any actual continuous hinge motion has a tactile rub; no sound for a
  // stationary image, resize, pointer hover, tray movement, or fake latch.
  if(Math.abs(delta)<.3){if(angle<.15||angle>89.85)now.dir=0;continue}
  const dir=Math.sign(delta);if(dir===prev.dir)continue;now.dir=dir;
  // Opening/closing only when there is native travel, including visible manual
  // lid drag. Latch is separately timed by R83 on actual committed seating.
  if(dir>0&&prev.angle<89.85)play('r86-case-open',n,.49);
  else if(dir<0&&prev.angle>.15)play('r86-case-close',n,.43);
 }
}
function settings(){
 const active=[...doc.querySelectorAll('.r76-settings-tablet')].some(visible);
 // The physical screen opens once; switching between languages/settings in the
 // same tablet is not closing and reopening it.
 if(init&&active!==tablet)play(active?'r86-settings-on':'r86-settings-off',null,.51);
 tablet=active;
 for(const n of doc.querySelectorAll('.r76-setting-switch[data-r76-switch]')){
  if(!visible(n)){switchStates.delete(n);continue}
  const value=n.getAttribute('aria-checked'),prior=switchStates.get(n);switchStates.set(n,value);
  if(init&&prior!==undefined&&prior!==value)play('r86-settings-switch',n,.48);
 }
}
function sample(){if(!frameVisible()){caseStates=new WeakMap();switchStates=new WeakMap();init=false;tablet=false;bus.release(owner);return}hinge();settings();init=true;if(!enabled())bus.release(owner)}
function tick(t){if(dead)return;if(t>=next){next=t+16;sample()}raf=requestAnimationFrame(tick)}
function warm(e){if(e.isTrusted&&enabled()&&frameVisible())bus.warm?.(names)}
// R90: one tactile confirmation per completed native slider gesture, not each input increment.
let lastSliderCommit=new WeakMap();
doc.addEventListener('change',e=>{const n=e.target.closest?.('[data-r90-volume]');if(!n||!e.isTrusted||!visible(n))return;const old=lastSliderCommit.get(n);if(old===n.value)return;lastSliderCommit.set(n,n.value);play('r86-settings-switch',n,.48)},true);
doc.addEventListener('pointerdown',warm,true);doc.addEventListener('keydown',warm,true);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)sample()});win.addEventListener('pagehide',()=>{dead=true;cancelAnimationFrame(raf);bus.release(owner)},{once:true});
win.addEventListener('storage',e=>{if(e.key==='eclissi_muted_sfx'&&!enabled())bus.release(owner)});
win.__eclissiR86UI=Object.freeze({snapshot:()=>({cues:{...stats},enabled:enabled(),tablet})});sample();raf=requestAnimationFrame(tick);
})();

/* R86 — regional exterior atmosphere. Sound effects only; no music, no state writes. */
;(()=>{'use strict';
if(window.__eclissiR86WeatherAudio||!location.pathname.endsWith('/campagna/territorio.html'))return;
const app=document.querySelector('#app'),stage=document.querySelector('#stage');
if(!app||!stage)return;
const bus=(()=>{try{return window.top.__eclissiR81Bus}catch{return window.__eclissiR81Bus}})();if(!bus)return;
const slug=new URLSearchParams(location.search).get('c');
const profiles={acqua:'water',luce:'glass',ombra:'shadow',metallo:'metal',ghiaccio:'ice',vento:'wind',fuoco:'fire',terra:'earth',gravita:'gravity'};
const effect=profiles[slug];if(!effect)return;
const owner={};let dead=false,active=false,lastCue=-Infinity,phase='',timer;const stats={cues:0,loops:0};
const sfx=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}};
function visible(){try{if(dead||document.hidden||stage.hidden||app.dataset.scena!=='citta'||app.hasAttribute('data-mercato-aperto')||document.querySelector('dialog[open]'))return false;
 let w=window;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]')||!f.getBoundingClientRect().width)return false;w=w.parent;}return !w.document.hidden&&stage.getBoundingClientRect().width>0;
 }catch{return false}}
const valid=()=>sfx()&&visible();
function refresh(){const go=valid(),p=app.dataset.r86Weather==='stabile'?'stabile':'instabile';
 if(!go){if(active)bus.release(owner);active=false;phase='';return;}
 if(!active||phase!==p){bus.release(owner);lastCue=-Infinity;stats.loops+=slug==='acqua'?1:0;}
 active=true;phase=p;
 // A real, mask-bounded continuously flowing river, not a bed applied to rooms.
 if(slug==='acqua')bus.loop(owner,'r86-weather-water-'+p,valid);
}
function unlock(){if(valid()){bus.ensure();bus.warm(slug==='acqua'?['r86-weather-water-instabile','r86-weather-water-stabile']:['r86-weather-'+effect+'-instabile','r86-weather-'+effect+'-stabile']);refresh();}}
function cue(e){if(!valid()||slug==='acqua'||e.detail?.city!==slug||e.detail?.kind!==effect)return;
 const p=app.dataset.r86Weather==='stabile'?'stabile':'instabile',now=performance.now(),min=p==='stabile'?14000:5200;
 if(now-lastCue<min)return;lastCue=now;stats.cues++;
 const eventPhase=p;
 bus.play(owner,'r86-weather-'+effect+'-'+p,()=>valid()&&(app.dataset.r86Weather==='stabile'?'stabile':'instabile')===eventPhase,p==='stabile'?.40:.53);
}
app.addEventListener('eclissi:r86-weather-cue',cue);
const watcher=new MutationObserver(refresh);watcher.observe(app,{attributes:true,attributeFilter:['data-scena','data-r86-weather','data-mercato-aperto']});watcher.observe(stage,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',refresh);window.addEventListener('storage',e=>{if(!e.key||e.key==='eclissi_muted_sfx')refresh()});
window.addEventListener('pointerdown',unlock,{capture:true,passive:true});window.addEventListener('keydown',unlock,{capture:true});
window.addEventListener('pagehide',()=>{dead=true;clearInterval(timer);watcher.disconnect();bus.release(owner)},{once:true});
timer=setInterval(refresh,180);refresh();
window.__eclissiR86WeatherAudio=Object.freeze({snapshot:()=>({city:slug,phase,active,enabled:sfx(),cues:stats.cues,loops:stats.loops})});
})();


;(()=>{'use strict';if(window.__eclissiR92)return;
const w=window,d=document,host=(()=>{try{void w.top.document;return w.top}catch{return w}})(),bus=host.__eclissiR81Bus;if(!bus)return;
const names=['home-outdoors','building','ui-button','monitor-on','monitor-off','hangar-diagnostic','hangar-tool','hangar-check','shop-decks','shop-packs','shop-singles','shop-swap','shop-move','assetto-open','assetto-close','machine-scroll','machine-seat','crypt-approach','crypt-retreat'].map(n=>'r92-'+n);
const amb={},voice={},ledger=new WeakMap(),cues={};let dead=false,raf=0,next=0,lastSpecial=-1e9,ambient=false;
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function visible(n){if(!n||!n.isConnected||n.closest('[hidden],[inert],[aria-hidden="true"]'))return false;const b=n.getBoundingClientRect(),s=n.ownerDocument.defaultView.getComputedStyle(n);return b.width>0&&b.height>0&&s.display!=='none'&&s.visibility!=='hidden'}
function frame(){try{if(dead||d.hidden)return false;let x=w;while(x!==host){if(!visible(x.frameElement))return false;x=x.parent}return !host.document.hidden}catch{return false}}
function exterior(){if(!frame())return false;try{const hd=host.document;if([...hd.querySelectorAll('.market-room,.machine-bay,.crypt-lab,.arena-view,.rr-scene.gallery,.kit37-overlay,.r76-settings-overlay,.inv53-overlay')].some(visible))return false;if(/\/helios-home\.html$/.test(location.pathname))return !visible(d.querySelector('main.interior'));return w===host&&visible(d.querySelector('.approved-village-home'))&&![...d.querySelectorAll('iframe[src*="helios-home.html"]')].some(visible)}catch{return false}}
function play(n,p=.74){if(!enabled()||!frame())return;cues[n]=(cues[n]||0)+1;bus.play(voice,'r92-'+n,()=>frame()&&enabled(),p)}
function warm(e){if(!e.isTrusted)return;bus.ensure();bus.warm(names)}
function special(e){if(e.target?.closest?.('[data-edificio-home],.edificio[data-edificio],button:has(>img[data-plot]),[data-stall],.kit40-arrow,.r8-monitor-power,.collaudo2040-zaino,.thread-repairs,[data-lift-handle],[data-r94-zoom="true"],.bay-arrow'))lastSpecial=performance.now()}
function building(e){if(e.detail?.id&&e.detail.id!=='challenges')play('building',.76)}
function action(e){const k=e.detail?.kind;if(['assetto-open','assetto-close','crypt-approach','crypt-retreat'].includes(k))play(k,.82)}
const pages=new Set(['decks','packs','singles','swap']);
function observe(n,field,value,changed){if(!visible(n)){ledger.delete(n);return}let old=ledger.get(n);if(!old){old={};ledger.set(n,old)}if(Object.hasOwn(old,field)&&old[field]!==value)changed(old[field],value);old[field]=value}
function scan(t){if(dead)return;if(t>=next){next=t+28;ambient=exterior()&&enabled();if(ambient)bus.loop(amb,'r92-home-outdoors',()=>exterior()&&enabled());else bus.release(amb);
if(frame()){for(const n of d.querySelectorAll('.market-room')){const page=n.dataset.page||'',stop=n.querySelector('.market-walk')?.dataset.stop||'';observe(n,'shop',page+'|'+stop,(a,b)=>{const [ap,as]=a.split('|'),[bp,bs]=b.split('|');if(pages.has(bp)&&ap!==bp)play('shop-'+bp);else if(pages.has(bs)&&as!==bs&&!bp)play('shop-move',.64)})}
for(const n of d.querySelectorAll('.kit40-machine-area')){const label=n.querySelector('.kit40-machine-picture[aria-label]')?.getAttribute('aria-label')||'';observe(n,'machine',label,(a,b)=>{if(a&&b&&a!==b)play('machine-scroll',.68)})}
}}
raf=requestAnimationFrame(scan)}
d.addEventListener('pointerdown',warm,true);d.addEventListener('keydown',warm,true);d.addEventListener('pointerdown',special,true);d.addEventListener('click',special,true);d.addEventListener('keydown',special,true);w.addEventListener('eclissi:r92-building',building);d.addEventListener('eclissi:r92-action',action);w.addEventListener('pagehide',()=>{dead=true;cancelAnimationFrame(raf);bus.release(amb);bus.release(voice)},{once:true});
w.__eclissiR92=Object.freeze({suppressNativeClick:()=>performance.now()-lastSpecial<180,snapshot:()=>({cues:{...cues},ambient,enabled:enabled()})});raf=requestAnimationFrame(scan)
})();

/* R95: discrete native library category rail foley. No changes to input or game state. */
;(()=>{'use strict';if(window.__eclissiR95Library)return;
const w=window,d=document,host=(()=>{try{void w.top.document;return w.top}catch{return w}})();
const bus=host.__eclissiR81Bus;if(!bus)return;
// The Home Hangar panel alone renders a duplicate credits + prisms wallet.
// Keep the global level/map/Assetto/Inventario/Settings HUD and exit untouched,
// just as the previously confirmed Biblioteca treatment does.
const walletStyle=d.createElement('style');walletStyle.id='eclissi-r95-hangar-wallet';
walletStyle.textContent=`.approved-village-home[data-home-scenica="hangar"] .thread-interior:not(.thread-kit)>.approved-village-panel:has(section.machine-bay[data-bay])>.helios-tools:has(>dl.helios-wallet:only-child){display:none!important}`;
(d.head||d.documentElement).append(walletStyle);

const selector='.rr-scene.gallery nav.wall-index.wall6',name='r95-library-scroll',owner={},states=new WeakMap();
let cues=0,up=0,down=0,closed=false;
function enabled(){try{return localStorage.getItem('eclissi_muted_sfx')!=='true'}catch{return false}}
function visible(n){if(closed||d.hidden||!n||!n.isConnected||n.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
 const b=n.getBoundingClientRect(),s=n.ownerDocument.defaultView.getComputedStyle(n);
 if(!b.width||!b.height||s.display==='none'||s.visibility==='hidden')return false;
 try{let x=w;while(x!==host){const f=x.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
 const bb=f.getBoundingClientRect(),ss=x.parent.getComputedStyle(f);if(!bb.width||!bb.height||ss.display==='none'||ss.visibility==='hidden')return false;x=x.parent;}return !host.document.hidden;}catch{return false}}
function first(rail){const h=rail.firstElementChild?.getBoundingClientRect().height||0;
 return h>0?Math.round(Math.max(0,rail.scrollTop)/h):null;}
function railOf(target){return target?.closest?.(selector)||null;}
function warm(){if(enabled()){bus.ensure();bus.warm?.([name]);}}
function arm(e){
 if(!e.isTrusted)return;const rail=railOf(e.target);if(!visible(rail))return;
 if(e.type==='pointerdown'&&(!e.isPrimary||e.button!==0))return;
 if(e.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key))return;
 const ix=first(rail);if(ix===null)return;
 const t=performance.now(),pre=states.get(rail);
 // One pulse per physical swipe, wheel burst, or vertical navigation key.
 // Native touch pointercancel is expected on scroll and must not cancel the pulse.
 if(e.type==='wheel'&&pre?.type==='wheel'&&t-pre.last<230){pre.last=t;return;}
 states.set(rail,{type:e.type,last:t,index:ix,fired:false});warm();
}
function scrolling(e){
 if(!e.isTrusted)return;const rail=e.target;if(!rail?.matches?.(selector)||!visible(rail))return;
 const s=states.get(rail),ix=first(rail);if(!s||ix===null||s.fired||performance.now()-s.last>1800||s.index===ix)return;
 // Only actual movement past a new visible icon, not taps, zero scroll or reposition on mount.
 s.fired=true;const direction=ix>s.index?'down':'up';if(!enabled())return;
 ++cues;if(direction==='down')++down;else ++up;
 bus.play(owner,name,()=>visible(rail)&&enabled(),.62);
}
for(const type of ['pointerdown','wheel','keydown'])d.addEventListener(type,arm,{capture:true,passive:true});
d.addEventListener('scroll',scrolling,{capture:true,passive:true});
// Hangar's native state, not the drag distance, owns the transition.
// data-bay is changed by the accepted swipe / arrow / keyboard selection.
const hangarSelector='section.machine-bay[data-bay]',hangarName='r95-hangar-transit',hangarOwner={};let transitions=0;
function warmHangar(e){if(!e.isTrusted)return;const bay=e.target?.closest?.(hangarSelector);if(!visible(bay)||!enabled())return;bus.ensure();bus.warm?.([hangarName]);}
for(const type of ['pointerdown','keydown'])d.addEventListener(type,warmHangar,{capture:true,passive:true});
const validBay=x=>typeof x==='string'&&/^[012]$/.test(x);
const observer=new MutationObserver(records=>{
 const changed=new Map();
 for(const r of records){if(r.type==='attributes'&&r.attributeName==='data-bay'&&r.target.matches?.(hangarSelector)&&!changed.has(r.target))changed.set(r.target,r.oldValue);}
 for(const [bay,from] of changed){const to=bay.dataset.bay;
  if(!validBay(from)||!validBay(to)||from===to||!visible(bay)||!enabled())continue;
  ++transitions;bus.play(hangarOwner,hangarName,()=>visible(bay)&&enabled(),.65);
 }
});
observer.observe(d.documentElement,{subtree:true,attributes:true,attributeFilter:['data-bay'],attributeOldValue:true});
w.__eclissiR95Hangar=Object.freeze({snapshot:()=>({transitions,enabled:enabled()})});
w.addEventListener('pagehide',()=>{closed=true;observer.disconnect();bus.release(owner);bus.release(hangarOwner)},{once:true});
w.__eclissiR95Library=Object.freeze({snapshot:()=>({cues,up,down,enabled:enabled()})});
})();
