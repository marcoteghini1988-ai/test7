/* R80: original local music, thunder and room electricity. The visuals own the
   clock: no independent timer invents lightning strikes. Nothing auto-plays. */
(()=>{'use strict';
 const app=document.querySelector('#app');if(!app||window.__eclissiR80RoomAudio)return;
 const base=new URL('./audio-r80/',document.currentScript.src),files=['tuono-0','tuono-1','tuono-2','scarica-1','scarica-2','scarica-3','scarica-4'];
 const allowed=key=>{try{return localStorage.getItem('eclissi_muted_'+key)!=='true';}catch{return false;}};
 const src=n=>new URL(n+'.ogg',base).href;
 const presence=()=>!document.hidden&&app.dataset.presente!=='false'&&app.dataset.scena!=='home';
 const room=()=>!presence()?null:app.dataset.torreInterno==='aperto'?'torre':app.dataset.salaFrammento==='aperta'?'serrature':null;
 const city=()=>presence()&&app.dataset.scena==='citta'&&!room()&&!app.hasAttribute('data-mercato-aperto')&&app.dataset.centraleInterno!=='aperto'&&app.dataset.arenaInterno!=='aperto'&&app.dataset.decisioniInterno!=='aperto';
 const locksRoom=()=>({sinistra:1,centro:2,quarta:3,destra:4})[document.querySelector('dialog[open][data-stanza]')?.dataset.stanza]||0;
 let current=null,track=null,nonce=0,approved=parent===window,tornDown=false,ctx=null,bus=null,limiter=null;
 const binary=new Map(),buffers=new Map(),active=new Map();let lastAmbient=-Infinity,lastLockRoom=0;
 const stats={room:null,musicStarted:0,musicStops:0,thunder:0,zaps:0,skipped:0,active:0};
 // Read-only diagnostics for Android/Fold QA. No gameplay or wallet state.
 Object.defineProperty(window,'__eclissiR80RoomAudio',{value:Object.freeze({snapshot:()=>({...stats,room:current,musicAudible:!!track&&!track.paused&&allowed('bgm'),active:active.size,context:ctx?.state||'uninitialized'})})});
 const remember=name=>{if(!binary.has(name))binary.set(name,fetch(src(name)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));return binary.get(name);};
 const decode=name=>{if(!ctx)return Promise.resolve(null);if(!buffers.has(name)){const p=remember(name).then(b=>b&&ctx?ctx.decodeAudioData(b.slice(0)).catch(()=>null):null);buffers.set(name,p);}return buffers.get(name);};
 // Fetch these compact original buffers ahead of a visible strike, decode only
 // once the user's gesture has unlocked Web Audio. No new AudioContext per strike.
 for(const name of files)void remember(name);
 function stopWhere(pred=()=>true){for(const [node,kind] of [...active])if(pred(kind)){active.delete(node);try{node.stop();}catch{}}}
 function canPlay(kind,n){if(!allowed('sfx')||!ctx||ctx.state!=='running')return false;if(kind==='thunder')return city();if(room()!=='serrature')return false;let shown=locksRoom();return !shown||shown===n;}
 function unlock(){if(tornDown||!presence())return;try{const C=window.AudioContext||window.webkitAudioContext;
  if(!ctx&&C&&allowed('sfx')){ctx=new C();bus=ctx.createGain();bus.gain.value=.93;limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-8;limiter.knee.value=6;limiter.ratio.value=5;limiter.attack.value=.005;limiter.release.value=.14;bus.connect(limiter).connect(ctx.destination);for(const n of files)void decode(n);}
  if(ctx?.state==='suspended'&&allowed('sfx'))void ctx.resume().catch(()=>{});
 }catch{}sync();}
 function fire(name,kind,n,volume){
  if(!canPlay(kind,n)){stats.skipped++;return;}
  const when=performance.now(),roomAt=room(),generation=nonce;
  void decode(name).then(b=>{
   if(!b||tornDown||nonce!==generation||room()!==roomAt||performance.now()-when>250||!canPlay(kind,n)){stats.skipped++;return;}
   if(kind==='unlock')stopWhere(k=>k==='ambient');
   if(kind==='ambient'&&[...active.values()].includes('unlock'))return;
   if(kind==='ambient'&&[...active.values()].includes('ambient'))return;
   const node=ctx.createBufferSource(),g=ctx.createGain();node.buffer=b;g.gain.value=volume;node.connect(g).connect(bus);
   active.set(node,kind);node.addEventListener('ended',()=>active.delete(node),{once:true});
   // The sound file begins with the lightning snap, with the longer roll inside
   // the file at the physical distance lag. The event is the exact visual frame.
   node.start(ctx.currentTime+.012);
   if(kind==='thunder')stats.thunder++;else stats.zaps++;
  }).catch(()=>{stats.skipped++;});
 }
 function sendRoom(value){if(parent===window){approved=true;return;}approved=false;parent.postMessage({type:'eclissi:r80-room-music',room:value,nonce},location.origin);}
 function disposeTrack(){if(!track)return;try{if(!track.paused)stats.musicStops++;track.pause();track.src='';track.load();}catch{}track=null;}
 function musicSync(){
  const playable=!!current&&presence()&&allowed('bgm')&&approved;
  if(!playable){if(track&&!track.paused){track.pause();stats.musicStops++;}return;}
  if(!track){track=new Audio(src(current+'-loop'));track.preload='auto';track.loop=true;track.volume=current==='torre'?.36:.32;track.addEventListener('playing',()=>stats.musicStarted++);}
  if(track.paused)void track.play().catch(()=>{});
 }
 function sync(){if(tornDown)return;const next=room();if(next!==current){disposeTrack();stopWhere();current=next;stats.room=next;nonce++;lastAmbient=-Infinity;sendRoom(current);}else if(!presence()||!allowed('sfx'))stopWhere();
  if(!allowed('sfx'))stopWhere();else if(!city())stopWhere(k=>k==='thunder');
  const shown=current==='serrature'?locksRoom():0;if(shown!==lastLockRoom){lastLockRoom=shown;lastAmbient=-Infinity;stopWhere(k=>k!=='thunder');}
  if(current!=='serrature')stopWhere(k=>k!=='thunder');
  musicSync();
 }
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='eclissi:r80-room-music-ack'&&e.data.nonce===nonce&&e.data.room===current){approved=true;musicSync();}});
 app.addEventListener('fulmine:meteo',e=>{if(e.detail?.tipo!=='tuono'||!city())return;const v=Math.min(2,Math.max(0,Number(e.detail.variante)||0));fire('tuono-'+v,'thunder',0,[.90,.82,.74][v]*(app.dataset.r86Weather==='stabile'?.62:1));});
 window.addEventListener('eclissi:lock-lightning',e=>{const d=e.detail||{},n=Number(d.room),intensity=Math.min(1,Math.max(0,Number(d.intensity)||0));if(room()!=='serrature'||!Number.isInteger(n)||n<1||n>4)return;const kind=d.kind==='unlock'?'unlock':'ambient';if(kind==='ambient'){if(performance.now()-lastAmbient<420)return;lastAmbient=performance.now();}fire('scarica-'+n,kind,n,(kind==='unlock'?.74:.43)*(.52+.48*intensity));});
 const observer=new MutationObserver(sync);observer.observe(app,{attributes:true,attributeFilter:['data-scena','data-torre-interno','data-sala-frammento','data-presente','data-mercato-aperto','data-centrale-interno','data-arena-interno','data-decisioni-interno','data-dialoghi','data-r86-weather']});
 const lockObserver=new MutationObserver(()=>{if(current==='serrature')sync();});lockObserver.observe(document.documentElement||app,{subtree:true,attributes:true,attributeFilter:['data-stanza','open']});
 app.addEventListener('fulmine:presenza',sync);window.addEventListener('storage',e=>{if(!e.key||e.key==='eclissi_muted_bgm'||e.key==='eclissi_muted_sfx')sync();});
 document.addEventListener('visibilitychange',sync);document.addEventListener('pointerdown',unlock,true);document.addEventListener('click',unlock,true);document.addEventListener('keydown',unlock,true);
 window.addEventListener('pagehide',()=>{tornDown=true;disposeTrack();stopWhere();nonce++;current=null;sendRoom(null);if(ctx)void ctx.suspend().catch(()=>{});});
 window.addEventListener('pageshow',()=>{tornDown=false;sync();});sync();
})();
