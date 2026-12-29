/* R156 shared fragment-zone rewards. Art/animation is the native game's
 * element-specific rigid lid atlas. Economy is exclusively the parent wallet. */
const base=new URL('./',import.meta.url),art=p=>new URL('../r134-pack-art/'+p,base).href,pub=p=>new URL('../assets/'+p,base).href;
const motion=matchMedia('(prefers-reduced-motion: reduce)'),TITLES={fulmine:'Fulmine',luce:'Luce',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità',acqua:'Acqua'};
const n=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const im=(cls,url)=>Object.assign(n('img',cls),{src:url,alt:'',decoding:'async',draggable:false});
const btn=(cls,txt,fn,aria=txt)=>{const e=n('button',cls,txt);e.type='button';e.setAttribute('aria-label',aria);e.onclick=fn;return e};
const label=(e,v)=>{e.setAttribute('aria-label',v);return e},done=(text,fn)=>btn('jade-key f1-done',text,fn);
const specs={fulmine0:[219,248],fulmine1:[236,261],luce0:[162,183],luce1:[157,176],ombra:[270,189],metallo:[220,270],ghiaccio:[270,269],vento:[260,270],fuoco:[269,270],terra:[265,270],gravita:[266,270],acqua:[240,270]},banks=new Map(),sessions=new WeakMap();
let stylePromise,manifestPromise;
function manifest(){return manifestPromise??=(fetch(new URL('r156-chest-art/manifest.json',base)).then(r=>r.ok?r.json():null).catch(()=>null));}
function styles(){
 if(stylePromise)return stylePromise;
 const urls=[new URL('../fulmine/frammento/scene.css',base).href,new URL('../r134-pack-art/style.css',base).href,new URL('r156-fragment-rewards.css',base).href];
 stylePromise=Promise.all(urls.map(url=>new Promise((resolve,reject)=>{
  const old=Array.from(document.querySelectorAll('link[rel=stylesheet]')).find(e=>e.href===url);
  if(old){if(old.sheet){resolve();return;}old.addEventListener('load',resolve,{once:true});old.addEventListener('error',reject,{once:true});return;}
  const tag=document.createElement('link');tag.rel='stylesheet';tag.href=url;tag.addEventListener('load',resolve,{once:true});tag.addEventListener('error',reject,{once:true});document.head.append(tag);
 }))).catch(()=>{stylePromise=null;throw Error('Stile dei premi non disponibile');});
 return stylePromise;
}
const key=(city,i)=>city==='fulmine'||city==='luce'?city+i:city;
function atlas(k,override){
 const cache=override?String(override.url0)+String(override.url1):k;
 if(banks.has(cache))return banks.get(cache);
 const [fw,fh]=override?[override.fw,override.fh]:specs[k],imgs=[0,1].map(i=>im('',override?String(i?override.url1:override.url0):new URL('r134-chests/atlas/'+k+'-'+i+'.webp',base).href));
 const p=Promise.all(imgs.map(x=>x.decode())).then(()=>{
  // Use one physical fixed common crop across all 36 authored poses. The
  // floor contact remains unchanged and open lid never clips on a narrow phone.
  let L=fw,T=fh,R=0,B=0;
  try{const c=document.createElement('canvas');c.width=fw;c.height=fh;const g=c.getContext('2d',{willReadFrequently:true});
   for(let f=0;f<36;f++){const j=f%18;g.clearRect(0,0,fw,fh);g.drawImage(imgs[f<18?0:1],(j%6)*fw,(j/6|0)*fh,fw,fh,0,0,fw,fh);const d=g.getImageData(0,0,fw,fh).data;
    for(let y=0;y<fh;y++)for(let x=0;x<fw;x++)if(d[(y*fw+x)*4+3]>8){L=Math.min(L,x);R=Math.max(R,x+1);T=Math.min(T,y);B=Math.max(B,y+1);}
   }
  }catch{L=0;T=0;R=fw;B=fh;}
  if(R<=L||B<=T){L=0;T=0;R=fw;B=fh;}
  L=Math.max(0,L-1);T=Math.max(0,T-1);R=Math.min(fw,R+1);B=Math.min(fh,B+1);
  return {imgs,fw,fh,L,T,W:R-L,H:B-T};
 });
 banks.set(cache,p);p.catch(()=>banks.delete(cache));return p;
}
function paint(c,a,p){if(!a)return;if(a.render){a.render(c,p);c.dataset.progress=p.toFixed(3);c.dataset.frame=String(Math.round(p*35));return;}const f=Math.max(0,Math.min(35,Math.round(p*35))),j=f%18;if(c.width!==a.W||c.height!==a.H){c.width=a.W;c.height=a.H}const g=c.getContext('2d');g.imageSmoothingQuality='high';g.clearRect(0,0,a.W,a.H);g.drawImage(a.imgs[f<18?0:1],(j%6)*a.fw+a.L,(j/6|0)*a.fh+a.T,a.W,a.H,0,0,a.W,a.H);c.dataset.progress=p.toFixed(3);c.dataset.frame=String(f);}
/* R164: reuse the same approved fragment chest art and animation for letter chests.
   This does not claim or transfer letter rewards, and the lower scene is unchanged. */
export function fragmentChestAtlas(city,i=0){return manifest().then(m=>{const e=m?.cities?.[city];return atlas(key(city,i),e?{fw:e.frame[0],fh:e.frame[1],url0:new URL('r156-chest-art/'+e.files[0],base).href,url1:new URL('r156-chest-art/'+e.files[1],base).href}:null);});}
export function paintFragmentChest(canvas,a,p){paint(canvas,a,p)}
export function animateFragmentChest(canvas,a,active=()=>canvas.isConnected){
 return new Promise(resolve=>{let elapsed=0,last=null;function tick(now){if(!active()||!canvas.isConnected){resolve(false);return;}if(last!==null)elapsed+=Math.min(34,Math.max(0,now-last));last=now;let t=motion.matches?1:Math.min(1,elapsed/1080);paint(canvas,a,t*t*(3-2*t));if(t<1)requestAnimationFrame(tick);else resolve(true);}requestAnimationFrame(tick);});
}
function packArt(city){const e=n('span','r156-pack-art');e.setAttribute('aria-hidden','true');e.append(im('r156-pack-body',art(city+'-body.webp')),im('r156-pack-plaque',art('special-plaque.webp')));return e;}
function visible(e){if(!e?.isConnected||e.closest('[hidden],[inert],[aria-hidden=true]'))return false;let r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}
function countRarity(cards){let o={common:0,rare:0,epic:0};for(const c of cards){const r=String(c.rarity).toLowerCase();if(/^(common|comun[ei])$/.test(r))o.common++;else if(/^(rare|rar[aoei])$/.test(r))o.rare++;else if(/^(epic|epic[aoie]|epiche)$/.test(r))o.epic++;else return false;}return o.common===2&&o.rare===2&&o.epic===1;}
function mount(config){const {city,dialog}=config;
 let cfg=config,dead=false,was=false,ready=false,working=false,receiving=false,packReady=false,opened=[false,false],release=[],overlay=null,inspect=null,raf=0,token=0,lastSource=null;
 const layer=n('div','r156-fragment-rewards'),canvases=[],chests=[],decoded=[null,null];
 layer.hidden=true;layer.setAttribute('aria-label','Forzieri del frammento speciale');
 const isActive=()=>{try{return !dead&&dialog?.isConnected&&dialog.open!==false&&cfg.host?.isConnected&&!!cfg.active?.()&&visible(cfg.host);}catch{return false;}};
 const busy=()=>working||receiving||!!overlay;
 const confirmed=[false,false];
 const claimed=i=>{if(confirmed[i])return true;try{return window.frameElement?.fragmentWallet?.isClaimed?.(i===0?'prisms':'pack')===true}catch{return false}};
 for(let i=0;i<2;i++){
  const chest=btn('r156-fragment-chest','',()=>open(i),i===0?'Apri il forziere dei Prismi':'Apri il forziere del pacchetto '+TITLES[city]);chest.dataset.kind=i===0?'prisms':'pack';chest.dataset.open='false';
  const c=n('canvas','r156-chest-art');c.setAttribute('aria-hidden','true');chest.append(c);layer.append(chest);chests.push(chest);canvases.push(c);
 }
 const pack=btn('r156-fragment-pack','',()=>openPack(),'Apri il pacchetto '+TITLES[city]+' del secondo forziere');pack.append(packArt(city));pack.hidden=true;layer.append(pack);
 // Catch the native touch release on the physical package (Fold/Android),
 // even if browser's synthetic click is cancelled by the animated layer.
 // Keyboard/accessible click remains supported, and drags do not open it.
 let packTouch=null;
 pack.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||pack.disabled)return;e.stopPropagation();packTouch={id:e.pointerId,x:e.clientX,y:e.clientY};try{pack.setPointerCapture(e.pointerId)}catch{}});
 pack.addEventListener('pointerup',e=>{if(packTouch?.id!==e.pointerId)return;const p=packTouch;packTouch=null;e.stopPropagation();if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<18)openPack();});
 for(const type of ['pointercancel','lostpointercapture'])pack.addEventListener(type,e=>{if(packTouch?.id===e.pointerId)packTouch=null});
 function position(){
  cfg.positions.forEach(([x,y,w],i)=>{const b=chests[i];b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');b.style.setProperty('--w',w+'%');if(decoded[i])b.style.setProperty('--ratio',decoded[i].W+'/'+decoded[i].H);});
  const [x,y,w]=cfg.positions[1];const ratio=decoded[1]?decoded[1].H/decoded[1].W:1,r=cfg.host.getBoundingClientRect();pack.style.setProperty('--x',x+'%');pack.style.setProperty('--y',(y-w*ratio*.46*(r.width/Math.max(1,r.height)))+'%');pack.style.setProperty('--w',Math.min(13,w*.57)+'%');
 }
 function refresh(){
  if(dead)return;const current=isActive();let retained=false;try{retained=!current&&!busy()&&!!cfg.retainDuringTravel?.();}catch{}
  if(!current&&!retained&&!busy()&&!visible(cfg.host)&&(opened.some(Boolean)||packReady)){opened=[false,false];packReady=false;for(let i=0;i<2;i++)if(decoded[i])paint(canvases[i],decoded[i],0);}
  if(current!==was)was=current;
  const show=(current||retained)&&ready;layer.hidden=!show;
  if(current&&ready)layer.dataset.r156FragmentRewards=city;else delete layer.dataset.r156FragmentRewards;
  if(retained&&ready)layer.dataset.r176Retained='true';else delete layer.dataset.r176Retained;
  chests.forEach((b,i)=>{const taken=claimed(i);if(taken&&!opened[i]){opened[i]=true;if(decoded[i])paint(canvases[i],decoded[i],1);}b.dataset.open=String(opened[i]);b.dataset.claimed=String(taken);b.disabled=!current||!ready||busy()||taken;b.setAttribute('aria-label',taken?'Forziere aperto e vuoto':i===0?'Apri il forziere dei Prismi':'Apri il forziere del pacchetto '+TITLES[city]);});
  pack.hidden=!show||!packReady||!!overlay||working||receiving||claimed(1);pack.disabled=!current||pack.hidden;position();
 }
 const sizeObserver=new ResizeObserver(()=>position());
 function rebind(next){cfg=next;next.host.append(layer);sizeObserver.disconnect();sizeObserver.observe(next.host);position();refresh();}
 function cleanInspect(){if(!inspect)return;const {el,source,dispose}=inspect;try{dispose?.()}catch{}el.remove();inspect=null;source?.focus({preventScroll:true});}
 function cleanOverlay(){cleanInspect();for(const f of release.splice(0)){try{f?.()}catch{}}overlay?.remove();overlay=null;}
 function closeOverlay(){if(receiving)return false;cleanOverlay();packReady=false;working=false;refresh();if(lastSource?.isConnected&&!lastSource.hidden)lastSource.focus({preventScroll:true});return true;}
 function finishReceipt(root){if(!root?.isConnected||root.querySelector('.f1-done:disabled'))return false;return window.EclissiRewardFx?.finishReceipt?.(root,closeOverlay)??closeOverlay();}
 function receiptButton(root){const b=done('Fatto',()=>finishReceipt(root));b.dataset.r80Manual='true';return b;}
 function makeOverlay(mode){cleanOverlay();overlay=n('section','f1-room r156-reward-host');overlay.setAttribute('open','');overlay.dataset.presentation=mode;dialog.append(overlay);refresh();return overlay;}
 function notice(msg){const o=makeOverlay('error'),e=n('section','f1-resources r156-error');e.style.setProperty('--x','50%');e.style.setProperty('--y','50%');e.style.setProperty('--w','80%');const foot=n('div','f1-prize-footer');foot.append(done('Chiudi',closeOverlay));e.append(n('p','f1-receipt-note',msg),foot);o.append(e);foot.firstElementChild.focus({preventScroll:true});}
 function nativeFace(container,id,path,track=true){
  // The actual parent owns the current Shop/Collection card identity and artwork.
  const frame=window.frameElement,wallet=frame?.r197RewardFace||frame?.fragmentWallet;
  if(!wallet?.canFace?.(id)||!wallet.mountFace)return null;
  try{const mounted=frame?.r197RewardFace?wallet.mountFace(container,id):wallet.mountFace(container,id,path);
   if(mounted===false)return null;container.dataset.r197Native='true';
   const free=typeof mounted==='function'?mounted:typeof mounted?.unmount==='function'?()=>mounted.unmount():null;if(free&&track)release.push(free);return free;
  }catch{return null;}
 }
 async function claim(kind){if(!isActive()||!opened[kind==='prisms'?0:1])return {ok:false};const wallet=window.frameElement?.fragmentWallet;if(!wallet)return {ok:false};dialog.dataset.r156Claim=kind;layer.dataset.r156Claim=kind;
  try{return await (kind==='prisms'?wallet.claimPrisms():wallet.claimPack());}catch{return {ok:false};}finally{delete dialog.dataset.r156Claim;delete layer.dataset.r156Claim;}
 }
 function showPrisms(result){if(result.already){closeOverlay();return;}const o=makeOverlay('receipt'),display=label(n('section','f1-resources r156-prism-receipt'),'Premi del forziere');display.dataset.r80Delivery='earned';const stack=n('ul','f1-loot');stack.dataset.count='1';const item=n('li','f1-item'),figure=n('span','f1-loot-art');item.dataset.kind='prism';item.style.setProperty('--stamp',0);figure.append(im('f1-loot-icon',pub('prisma-BNTea7Ca.webp')));item.append(figure,n('strong','f1-amount','+10'),n('span','f1-loot-caption','Prismi'));stack.append(item);const foot=n('div','f1-prize-footer');foot.append(receiptButton(display));display.append(stack,n('p','f1-receipt-note','Premio ricevuto'),foot);o.append(display);foot.firstElementChild.focus({preventScroll:true});}
 function showCards(result){if(result.already){closeOverlay();return;}const list=result.cards||[],o=makeOverlay('receipt'),display=label(n('section','f1-sample r156-five-receipt'),'Cinque carte '+TITLES[city]+' del pacchetto');display.dataset.r80Delivery='earned';const grid=n('div','f1-card-grid'),guide=n('p','f1-card-guide'),foot=n('div','f1-prize-footer');let turned=0;
  const finish=receiptButton(display);finish.disabled=true;foot.append(finish);
  const update=()=>{guide.textContent=turned===list.length?'Tocca una carta per esaminarla':'Tocca una carta coperta · '+turned+'/'+list.length;finish.disabled=turned!==list.length;};update();
  for(const [i,{id,name,rarity,path}] of list.entries()){const card=btn('f1-card','',null,'Volta carta '+(i+1));card.dataset.rarity=rarity;card.dataset.r156CardId=id;card.dataset.girata='false';card.style.setProperty('--stamp',i);const front=window.frameElement?null:im('f1-card-front',path||pub('deck-backs/neutral_starter.png')),back=im('f1-card-back',pub('deck-backs/neutral_starter.png')),native=n('span','f1-card-front r156-native-face'),caption=n('span','f1-card-caption',name+' · '+rarity);caption.hidden=true;card.append(back);if(front)card.append(front);card.append(native,caption);grid.append(card);
   nativeFace(native,id,path);
   card.onclick=()=>{if(card.dataset.girata==='true'){cleanInspect();const panel=label(n('section','f1-inspect'),'Esamina · '+name),wrap=n('div','r156-inspect-wrap'),full=window.frameElement?null:im('f1-inspect-card',path||pub('deck-backs/neutral_starter.png')),mounted=n('div','r156-native-large'),end=done('Fatto',cleanInspect);if(full){full.alt=name+' · '+rarity;wrap.append(full);}if(window.frameElement&&matchMedia('(min-width: 600px)').matches){wrap.style.overflow='visible';Object.assign(mounted.style,{position:'relative',inset:'auto',width:'min(calc(100% - 24px),44dvh)',height:'auto',aspectRatio:'2 / 3',overflow:'visible'});}wrap.append(mounted);panel.append(wrap,end);o.append(panel);const dispose=nativeFace(mounted,id,path,false);inspect={el:panel,source:card,dispose};panel.addEventListener('click',e=>{if(e.target===panel)cleanInspect()});end.focus({preventScroll:true});return;}
    card.dataset.girata='true';card.setAttribute('aria-label','Esamina · '+name+' · '+rarity);caption.hidden=false;turned++;update();};
  }
  display.append(n('p','f1-sample-caption','Carte '+TITLES[city]+' ricevute'),grid,guide,foot);o.append(display);grid.querySelector('button')?.focus({preventScroll:true});
 }
 function openPack(){if(!isActive()||!packReady||busy()||!opened[1]||claimed(1))return;lastSource=chests[1];const o=makeOverlay('unbox'),box=label(n('section','f1-unbox unboxing'),'Apertura pacchetto '+TITLES[city]);box.dataset.stage='sealed';box.style.setProperty('--back','url("'+pub('deck-backs/neutral_starter.png')+'")');const shell=n('div','slipcase'),skin=packArt(city),tray=n('div','inner-tray'),hint=n('footer'),cancel=btn('jade-key r156-pack-cancel','Chiudi',closeOverlay);skin.classList.add('foil');tray.append(n('span','case-back'));shell.append(tray,skin);box.append(shell,hint);o.append(box,cancel);
  function control(seal,finish){const description=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';hint.textContent=description+' · 5 carte '+TITLES[city];const ctl=btn(seal?'seal-pull':'tray-pull','',null,description),mark=n('span',seal?'sticker':'');mark.setAttribute('aria-hidden','true');if(seal)mark.append(n('i'));else mark.textContent='↓';ctl.append(mark);let drag=null,finished=false,noClickUntil=0;
   const complete=()=>{if(finished||receiving)return;finished=true;finish();};
   ctl.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.isPrimary||e.button!==0||drag||finished)return;ctl.setPointerCapture(e.pointerId);shell.dataset.grab='true';drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:0,travel:seal?Math.min(83,Math.max(52,ctl.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,shell.getBoundingClientRect().height*.48))};});
   function move(e){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=seal?dx:dy,cross=Math.abs(seal?dy:dx);if(!drag.axis&&Math.max(Math.abs(len),cross)>7)drag.axis=Math.abs(len)>cross?'along':'across';drag.p=drag.axis==='along'?Math.min(1,Math.max(0,len/Math.max(1,drag.travel))):0;shell.style.setProperty('--pull',drag.p);}
   function end(e,cancelled){if(!drag||e.pointerId!==drag.id)return;if(!cancelled)move(e);const {p,x,y}=drag;drag=null;delete shell.dataset.grab;shell.style.removeProperty('--pull');if(!cancelled&&p>=.66)complete();else if(cancelled||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}
   ctl.addEventListener('pointermove',move);ctl.addEventListener('pointerup',e=>end(e,false));for(const t of ['pointercancel','lostpointercapture'])ctl.addEventListener(t,e=>end(e,true));ctl.addEventListener('keydown',e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')){e.preventDefault();if(!e.repeat)complete();}});ctl.addEventListener('click',e=>{if(!drag&&(e.detail===0||performance.now()>=noClickUntil))complete();});return ctl;
  }
  const tamper=n('div','tamper');const seal=control(true,()=>{tamper.remove();box.dataset.stage='tray';const pull=control(false,()=>{shell.dataset.away='true';pull.disabled=true;cancel.disabled=true;hint.textContent='Preparazione delle cinque carte…';receiving=true;setTimeout(async()=>{
   if(dead||overlay!==o){receiving=false;return;}const r=await claim('pack');receiving=false;if(dead||overlay!==o)return;
   if(!r?.ok||r.cards?.length!==5||!countRarity(r.cards)||new Set(r.cards.map(c=>c.id)).size!==5||r.cards.some(c=>!c.id||!c.path)){cancel.disabled=false;hint.textContent='Le carte non sono disponibili. Chiudi e riprova.';return;}confirmed[1]=true;if(r.already){closeOverlay();return;}showCards(r);
  },motion.matches?30:450);});tray.append(pull);pull.focus({preventScroll:true});});tamper.append(seal);shell.append(tamper);seal.focus({preventScroll:true});
 }
 async function hinge(i){const c=canvases[i],a=decoded[i];if(opened[i]){paint(c,a,1);return true;}const ticket=++token;window.EclissiRewardFx?.chestOpen('fragment-'+city+'-'+i);return new Promise(resolve=>{let elapsed=0,last=null;function tick(now){if(dead||ticket!==token||!isActive()){resolve(false);return;}if(last!==null)elapsed+=Math.min(34,Math.max(0,now-last));last=now;let t=motion.matches?1:Math.min(1,elapsed/1080);paint(c,a,t*t*(3-2*t));if(t<1)raf=requestAnimationFrame(tick);else {opened[i]=true;resolve(true);}}raf=requestAnimationFrame(tick);});}
 async function open(i){if(!isActive()||busy()||!ready||claimed(i))return;lastSource=chests[i];working=true;packReady=false;refresh();const ok=await hinge(i);if(!ok||dead){working=false;refresh();return;}
  if(i===1){working=false;packReady=true;refresh();pack.firstElementChild.animate([{transform:'translateY(60%) scale(.55)',opacity:0},{transform:'translateY(0) scale(1)',opacity:1}],{duration:motion.matches?30:550,fill:'none'});window.EclissiRewardFx?.play('reveal');pack.focus({preventScroll:true});return;}
  receiving=true;const r=await claim('prisms');receiving=false;working=false;if(dead||!isActive()){refresh();return;}if(!r?.ok||r.prisms!==10){notice('Premio non disponibile. Chiudi e riprova.');return;}confirmed[0]=true;if(r.already){closeOverlay();return;}showPrisms(r);
 }
 // Intercept native dialog cancel before its local return handler while reward
 // overlays or lid are open. Underlying local scene retains its own navigation.
 const onCancel=e=>{if(!busy())return;e.preventDefault();e.stopImmediatePropagation();if(inspect)cleanInspect();else if(overlay&&!receiving){const receipt=overlay.querySelector('[data-r80-delivery=earned]');if(receipt){finishReceipt(receipt);return;}closeOverlay();}};
 dialog.addEventListener('cancel',onCancel,true);
 const observer=new MutationObserver(()=>refresh());observer.observe(dialog,{attributes:true,attributeFilter:['hidden','open','inert','data-cellar','data-luogo','data-floor','data-mode','data-phase','data-moving']});
 function dispose(){if(dead)return;dead=true;token++;cancelAnimationFrame(raf);observer.disconnect();sizeObserver.disconnect();removalObserver.disconnect();dialog.removeEventListener('cancel',onCancel,true);delete dialog.dataset.r156Claim;delete layer.dataset.r156Claim;cleanOverlay();layer.remove();sessions.delete(dialog);}
 const removalObserver=new MutationObserver(()=>{if(!dialog.isConnected)dispose();});if(dialog.parentNode)removalObserver.observe(dialog.parentNode,{childList:true});
 dialog.addEventListener('close',dispose,{once:true});
 rebind(cfg);
 function getAtlas(i){if(cfg.drawers?.[i])return cfg.drawers[i]();if(cfg.atlases?.[i])return atlas(key(city,i),cfg.atlases[i]);return manifest().then(m=>{const e=m?.cities?.[city];return atlas(key(city,i),e?{fw:e.frame[0],fh:e.frame[1],url0:new URL('r156-chest-art/'+e.files[0],base).href,url1:new URL('r156-chest-art/'+e.files[1],base).href}:null);});}
 const visualReady=Promise.all([styles(),...chests.map((_,i)=>getAtlas(i))]).then(([,a,b])=>{if(dead)return false;decoded[0]=a;decoded[1]=b;for(let i=0;i<2;i++)paint(canvases[i],decoded[i],0);ready=true;position();refresh();return true;}).catch(()=>{if(!dead){layer.dataset.r156AssetError='true';refresh();}return false;});
 function reset(){if(busy())return false;opened=[false,false];packReady=false;for(let i=0;i<2;i++)if(decoded[i])paint(canvases[i],decoded[i],0);refresh();return true;}
 const api=Object.freeze({refresh,dispose,busy,rebind,reset,whenReady:()=>visualReady});return api;
}
export function mountFragmentRewards(config){if(!config?.dialog||!config.host||!config.active||!TITLES[config.city]||!Array.isArray(config.positions)||config.positions.length!==2)return null;const prev=sessions.get(config.dialog);if(prev){prev.rebind(config);return prev;}const api=mount(config);sessions.set(config.dialog,api);return api;}

/* R176: registered camera art only. Native reward state remains the sole authority. */
export async function prepareFragmentRewardArt(city){const [,a,b]=await Promise.all([styles(),fragmentChestAtlas(city,0),fragmentChestAtlas(city,1)]);return [a,b];}
export function captureRegisteredLanding(background,root,selectors,matchViewport=false){
 const rect=root.getBoundingClientRect(),scale=Math.min(2.2,1100/Math.max(1,rect.width),1800/Math.max(1,rect.height)),W=matchViewport?Math.round(rect.width*scale):background.naturalWidth,H=matchViewport?Math.round(rect.height*scale):background.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;
 if(!W||!H||!rect.width||!rect.height)throw Error('Landing art not ready');const g=c.getContext('2d');g.drawImage(background,0,0,W,H);const poses=[];
 for(const n of root.querySelectorAll(selectors)){if(n.closest('[hidden]'))continue;const r=n.getBoundingClientRect();if(!r.width||!r.height)continue;const cs=getComputedStyle(n),tag=n.tagName;let x=(r.left-rect.left)*W/rect.width,y=(r.top-rect.top)*H/rect.height,w=r.width*W/rect.width,h=r.height*H/rect.height;
  if(tag==='CANVAS'||tag==='IMG'){const iw=n.naturalWidth||n.width,ih=n.naturalHeight||n.height;if(!iw||!ih)continue;
   if(tag==='IMG'&&cs.objectFit==='contain'){const z=Math.min(r.width/iw,r.height/ih),nw=iw*z*W/rect.width,nh=ih*z*H/rect.height;const pos=cs.objectPosition.split(' '),ax=parseFloat(pos[0])/100,ay=parseFloat(pos[1])/100;x+=(w-nw)*(Number.isFinite(ax)?ax:.5);y+=(h-nh)*(Number.isFinite(ay)?ay:.5);w=nw;h=nh;}
   g.save();g.globalAlpha=Math.min(1,Math.max(0,Number(cs.opacity)||0));if(tag==='CANVAS'){g.shadowColor='#17121388';g.shadowBlur=W*.004;g.shadowOffsetY=H*.002;}g.drawImage(n,x,y,w,h);g.restore();poses.push(tag==='CANVAS'?n.dataset.frame||n.dataset.progress||'canvas':'img');
  }else if(n.textContent.trim()){g.save();g.font=cs.fontWeight+' '+(parseFloat(cs.fontSize)*H/rect.height)+'px '+cs.fontFamily;g.fillStyle=cs.color;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1b1210';g.shadowBlur=W*.004;g.fillText(n.textContent.trim(),x+w/2,y+h/2);g.restore();poses.push('letter');}
 }
 c.dataset.r176Pose=poses.join(',');return c;
}
export async function registeredLandingImage(canvas){const im=new Image();im.dataset.r176Pose=canvas.dataset.r176Pose||'';im.src=canvas.toDataURL('image/png');await im.decode();return im;}
