/* R171: native visual commit barrier. Only building scene entry; never alters art,
 * saves, rewards, battle state or animation. Keep the actual map underneath while
 * the authoritative scene decodes. Native dialog is still opened synchronously
 * so all existing layout measurements, canvas setup, and lifecycle remain intact. */
(()=>{
'use strict';
if(window.__eclissiStageStorage!==true||window.__eclissiR171VisualReady)return;
const script=document.currentScript,base=new URL('./',script.src);
const doc=document,html=doc.documentElement;
const sceneSelector=['.fa-room','.f1-room','.cc-scena','.cgc-room','.cdt-room','.fc-room','.tf-room','.fd-room','.lsc-room','.specchi-room','.loggia-scene','.castello-scene','.ombra-custode','.term-scene','.metallo-cantiere','.ice-belvedere','.ghiaccio-turbine','.wind-landmark','.vento-rimessa','.braciere-scene','.fuoco-cantiere','.terra-room','.pendolo-scene','.gravita-cantiere','.rimessa-acqua','dialog[aria-label="Mercato del territorio"]'].join(',');
const className=e=>typeof e.className==='string'?e.className:'';
const css=doc.createElement('style');css.id='r171-visual-commit-style';css.textContent=`
[data-r171-pending="true"]{opacity:0!important;pointer-events:none!important;transition:none!important}
dialog[data-r171-pending="true"]::backdrop{background:transparent!important;opacity:0!important}
html[data-r171-opening="true"] #stage[hidden]{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:none!important}
html[data-r171-opening="true"] #app[data-voltera] #stage>.copertura{visibility:hidden!important}
html[data-r171-opening="true"] .approved-village-home .approved-village-city[data-away=true]{visibility:visible!important;opacity:1!important;filter:none!important;pointer-events:none!important}
`;html.append(css);
let ready=doc.readyState==='complete';const gates=new Set(),recent=new Map();let selected='',serial=0;
const counters={opened:0,released:0,waiting:0,failed:0,entryDeferred:0};
function sync(){if(gates.size)html.dataset.r171Opening='true';else delete html.dataset.r171Opening;}
const primary=/\b(?:.*(?:bg|backdrop|background|photo|fondo|base|upper|lower|sala|frame-art|cgc-image|cdt-picture|cc-art|room-art).*)\b/i;
const actual=(el)=>{if(!el||el.closest('[hidden]'))return false;let cs=el.ownerDocument.defaultView?.getComputedStyle(el);if(!cs||cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0)return false;for(let p=el.parentElement;p&&p!==el.ownerDocument.documentElement;p=p.parentElement){if(p.dataset.r171Pending==='true')continue;const pc=p.ownerDocument.defaultView?.getComputedStyle(p);if(pc&&(pc.display==='none'||pc.visibility==='hidden'||Number(pc.opacity)===0))return false;}const r=el.getBoundingClientRect();return r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<el.ownerDocument.defaultView.innerWidth&&r.top<el.ownerDocument.defaultView.innerHeight;};
const area=(el)=>{const r=el.getBoundingClientRect(),w=el.ownerDocument.defaultView;return r.width*r.height/Math.max(1,w.innerWidth*w.innerHeight);};
const decode=new WeakMap();
function decoded(im){const src=im.currentSrc||im.src;if(!src||!im.complete||!im.naturalWidth)return false;const responsive=!!im.srcset||!!im.closest('picture')?.querySelector('source[srcset]');if(!responsive&&im.src&&im.currentSrc&&im.src!==im.currentSrc)return false;
 let state=decode.get(im);if(state?.src===src)return state.done;
 state={src,done:false};decode.set(im,state);
 if(typeof im.decode==='function')im.decode().then(()=>{state.done=true;},()=>{state.done=!!im.complete&&im.naturalWidth>0;});else state.done=true;
 return state.done;
}
function warm(url){if(!url||url.startsWith('data:')||url.startsWith('blob:'))return Promise.resolve(true);let val=recent.get(url);if(val)return val.promise;
 const img=new Image();img.decoding='async';img.src=url;val={img,done:false,ok:false};val.promise=img.decode().then(()=>{val.done=true;val.ok=true;return true;},()=>{val.done=true;return false;});recent.set(url,val);
 // Keep a small number of scene backgrounds alive. Native browser HTTP cache
 // still serves decoded assets after the temporary warm object is released.
 if(recent.size>30){for(const [k,v] of recent){if(v.done){recent.delete(k);if(recent.size<=24)break;}}}
 return val.promise;
}
const range=(folder,name,n)=>Array.from({length:n},(_,i)=>folder+name+(i+1)+'.webp');
const sceneAssets={
 acqua:{landmark:range('loggia/arte/','sala-',3),locks:range('conchiglia/arte/','sala-',4)},
 metallo:{landmark:[...range('terminale-metallo/arte/','sala-',3),'terminale-metallo/arte/r162-hall-clean-2.webp','terminale-metallo/arte/hall-clean-3.webp'],locks:range('caveau-metallo/art/','sala-',4)},
 ghiaccio:{landmark:range('ghiaccio-interni/landmark/arte/','sala-',3),locks:range('ghiaccio-interni/locks/art/','permafrost-room-',4)},
 vento:{landmark:['vento-interni/arte/belvedere.webp'],locks:range('vento-interni/arte/','sala-',4)},
 fuoco:{landmark:['braciere/arte/r172-hall.webp','braciere/arte/r172-flame.webp',...Array.from({length:3},(_,i)=>'braciere/arte/r172-custode-'+(i+1)+'-idle.webp')],locks:range('dischi-rame/art/','sala-',4)},
 ombra:{landmark:['castello/arte/sala.webp','castello/arte/segreta.webp'],locks:['suggelli-ombra/art/sala.webp']},
 terra:{landmark:[...range('terra-interiors/art/','gallery',3),'terra-interiors/art/gallery1-open.webp','terra-interiors/art/gallery2-open.webp',...Array.from({length:3},(_,i)=>'terra-interiors/art/r163-custode-'+(i+1)+'-motion.webp')],locks:range('terra-interiors/art/','locks',4)},
 gravita:{landmark:['pendolo-due-cieli/arte/sala-r10.webp'],locks:range('cassaforte-gravita/art/','sala-',4)}
};
function city(){return new URLSearchParams(location.search).get('c')||(doc.querySelector('#app[data-voltera]')?'fulmine':'home');}
let warmSelection=null;
function preload(id){selected=id||'';const generation=++serial,slug=city(),paths=sceneAssets[slug]?.[selected]||[];
 const jobs=paths.map(p=>warm(new URL('campagna/'+p,base).href));
 if(selected==='locks'&&slug!=='fulmine'&&slug!=='home')jobs.push(...['comune','speciale'].map(k=>warm(new URL('campagna/lock-guides/'+slug+'-'+k+'.webp',base).href)));
 if(selected==='arena'&&slug==='home')jobs.push(...['assets/home-atlas-r13-PsH3_ywb.webp','assets/home-field-r8-DXEs9Mrk.webp','assets/home-door-r8-CiC6ZBnX.webp'].map(p=>warm(new URL(p,base).href)));
 else if(selected==='arena')jobs.push(import(new URL('campagna/arene-elementali/arena-art-r18-manifest.mjs',base).href).then(m=>{const a=m.REGIONAL_ART[slug];return a?Promise.all(['atlas','field','door'].map(k=>warm(new URL('campagna/arene-elementali/'+a[k],base).href))):[];}).catch(()=>[]));
 warmSelection={id,slug,generation,done:jobs.length===0};Promise.allSettled(jobs).then(()=>{if(warmSelection?.generation===generation)warmSelection.done=true;});
}
window.addEventListener('eclissi:r92-building',e=>preload(e.detail?.id));
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===doc.querySelector('iframe.approved-village-city')?.contentWindow&&e.data?.type==='eclissi:open-building'&&e.data?.building==='arena')preload('arena');});
doc.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-edificio],[data-edificio-home]');if(b){const id=b.dataset.edificio||b.dataset.edificioHome;if(id&&id!==selected)preload(id);}},true);
// Defer only an early actual Enter action, never a gameplay/upgrade button.
// DOMContentLoaded means all defer/module scene controllers have registered,
// eliminating the generic legacy inspection fallback on a fast initial tap.
if(!ready)doc.addEventListener('DOMContentLoaded',()=>{ready=true;},{once:true});
let deferred=null;
doc.addEventListener('click',e=>{const b=e.target.closest?.('button.enter,button#enter');if(!b||ready||!doc.querySelector('#app[data-scena]'))return;
 e.preventDefault();e.stopImmediatePropagation();counters.entryDeferred++;
 if(deferred===b)return;deferred=b;
 const run=()=>{if(deferred!==b)return;deferred=null;if(b.isConnected&&!b.disabled)b.click();};
 doc.addEventListener('DOMContentLoaded',run,{once:true});},true);
function imgSet(root){return [...root.querySelectorAll('img')].filter(e=>actual(e)&&(area(e)>.035||primary.test(className(e))&&area(e)>.015));}
function cssArt(root){const urls=[];for(const e of [root,...root.querySelectorAll('div,section,canvas')]){if(!actual(e)||area(e)<.28)continue;const bg=e.ownerDocument.defaultView.getComputedStyle(e).backgroundImage;for(const m of bg.matchAll(/url\(["']?(.*?)["']?\)/g)){const u=m[1];if(u&&!u.startsWith('data:'))urls.push(u);}}return [...new Set(urls)];}
function frameStatus(frame){try{const d=frame.contentDocument,w=frame.contentWindow;if(!d||!w||d.readyState!=='complete'||!d.body||!d.body.children.length||w.location.href==='about:blank')return {ok:false,reason:'iframe'};const root=d.querySelector('#root')||d.body;if(!root.childElementCount)return {ok:false,reason:'iframe-route'};
 // A territorial Shop may mount React while still showing an old Home plot.
 if(new URL(frame.src).searchParams.has('mercatoTerritorio')&&(!d.querySelector('.market-room .home-bar-foreground-r34')||[...d.querySelectorAll('button[data-edificio-home]')].some(actual)))return {ok:false,reason:'shop-route'};
 const imgs=imgSet(root);if(imgs.some(im=>!decoded(im)))return {ok:false,reason:'iframe-art'};
 return {ok:imgs.length>0||root.innerText.trim().length>0,reason:'iframe-content'};
 }catch{return {ok:false,reason:'iframe-access'};}}
function sceneStatus(dialog,home=false){
 const iframe=dialog.querySelector(':scope > iframe');if(iframe)return frameStatus(iframe);
 const imgs=imgSet(dialog),canvas=[...dialog.querySelectorAll('canvas')].filter(e=>actual(e)&&area(e)>.2);
 if(home){
  if(dialog.querySelector('.arena-room')){const final=dialog.querySelector('.arena-view canvas[data-arena-projection="smooth-circular-swipe-r18"]');if(!final||!actual(final))return {ok:false,reason:'home-arena-renderer'};}
  if(dialog.querySelector('.market-room')&&!dialog.querySelector('.home-bar-foreground-r34'))return {ok:false,reason:'home-shop-route'};
  if(dialog.querySelector('.crypt-loading'))return {ok:false,reason:'crypt-loading'};
 }
 if(dialog.matches('.fa-room')){
  const final=dialog.querySelector('canvas.fa-orbit:not([hidden])');
  if(!final||!actual(final)||!final.dataset.arenaRenderer)return {ok:false,reason:'arena-renderer'};
  const phase=dialog.dataset.fase;
  // Do not show the empty preboss field before its actual encounter arrived.
  if(phase==='prima'){const actor=dialog.querySelector('.fa-encounter,.aea-models');const error=dialog.querySelector('[data-error=true]');if(actor&&!actual(actor)&&!error&&!/in preparazione|non caricati|non riesco/i.test(dialog.textContent))return {ok:false,reason:'arena-encounter'};}
 }
 const cssUrls=cssArt(dialog);
 if(!imgs.length&&!canvas.length&&!cssUrls.length)return {ok:false,reason:'scene-art'};
 if(imgs.some(im=>!decoded(im)))return {ok:false,reason:'image-decode'};
 for(const u of cssUrls){const v=recent.get(u);if(!v){void warm(u);return {ok:false,reason:'css-art'};}if(!v.done)return {ok:false,reason:'css-art'};}
 return {ok:true,reason:'ready',signature:imgs.map(im=>im.currentSrc||im.src).join('|')+';'+canvas.map(x=>x.dataset.arenaRenderer||className(x)).join('|')};
}
function begin(dialog,home=false){
 if((!home&&(!doc.querySelector('#stage')||!dialog.matches(sceneSelector)))||dialog.dataset.r171Pending)return;
 gates.add(dialog);sync();dialog.dataset.r171Pending='true';dialog.dataset.r171Ready='false';counters.opened++;
 const started=performance.now();let stable=0,last='',reason='entry',cancelled=false;
 const prior=dialog.getAttribute('aria-busy');dialog.setAttribute('aria-busy','true');
 const hiddenPrimaries=[...dialog.querySelectorAll('img')].filter(x=>primary.test(className(x))&&x.src&&!x.src.startsWith('data:')).slice(0,12);
 const hiddenReady={done:!hiddenPrimaries.length};Promise.allSettled(hiddenPrimaries.map(i=>warm(i.src))).then(()=>hiddenReady.done=true);
 const selection=warmSelection;
 function release(ok){
  if(cancelled)return;cancelled=true;gates.delete(dialog);sync();delete dialog.dataset.r171Pending;
  dialog.dataset.r171Ready=ok?'true':'timeout';dialog.dataset.r171Delay=String(Math.round(performance.now()-started));dialog.dataset.r171Reason=reason;
  if(prior===null)dialog.removeAttribute('aria-busy');else dialog.setAttribute('aria-busy',prior);
  counters[ok?'released':'failed']++;
 }
 function tick(){
  if(!dialog.isConnected||(!home&&!dialog.open)||(home&&!homeSignature(dialog))){release(false);return;}
  const t=performance.now()-started,check=sceneStatus(dialog,home);reason=check.reason;
  const warmed=hiddenReady.done&&(!selection||selection.done);
  // Limit waiting for offscreen assets; the visible definitive scene is always
  // required. A genuine failure falls through to the scene's native error/exit.
  if(check.ok&&(warmed||t>2500)){const sig=check.signature||check.reason;stable=sig===last?stable+1:1;last=sig;if(stable>=2){release(true);return;}}
  else {stable=0;counters.waiting++;}
  if(t>12000){release(false);return;}requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
// Home's scene panels are React DOM, not native dialog. Observe only the
// approved building roots; do not touch inventory, duel, event monitor or modals.
const seenHome=new WeakMap();
function homeSignature(node){if(!node?.closest('.approved-village-home'))return '';for(const [id,sel] of [['arena','.arena-room'],['shop','.market-room'],['hangar','.machine-bay'],['library','.gallery'],['crypt','.crypt-room']])if(node.querySelector(sel))return id;return '';}
function scanHome(){if(new URLSearchParams(location.search).has('mercatoTerritorio'))return;for(const panel of doc.querySelectorAll('.approved-village-home .approved-village-panel,.approved-village-home .thread-interior')){if(panel.matches('.thread-interior')&&!panel.querySelector(':scope > .crypt-room'))continue;const sig=homeSignature(panel);if(!sig){seenHome.delete(panel);continue;}if(seenHome.get(panel)===sig||panel.closest('[hidden]')||panel.getBoundingClientRect().width<20||panel.getBoundingClientRect().height<20)continue;seenHome.set(panel,sig);begin(panel,true);}}
if(!new URLSearchParams(location.search).has('c')&&!doc.querySelector('#app[data-voltera]')){
 const observer=new MutationObserver(scanHome);observer.observe(html,{childList:true,subtree:true});doc.addEventListener('DOMContentLoaded',scanHome,{once:true});scanHome();
}
const show=HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal=function(...args){const result=show.apply(this,args);begin(this);return result;};
window.__eclissiR171VisualReady=Object.freeze({snapshot:()=>({...counters,active:gates.size,selected,preloaded:recent.size})});
})();
