/* Native reward presentation: same official rigid case, seal/tray and card
 * flip/receipt classes as Acqua's other prize rooms. Monetary/card authority
 * stays exclusively with the parent canonical rimessaWallet. */
const base=new URL('./',import.meta.url),art=p=>new URL('../../r134-pack-art/'+p,base).href,pub=p=>new URL('../../assets/'+p,base).href;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const n=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const image=(cls,url)=>Object.assign(n('img',cls),{src:url,alt:'',decoding:'async',draggable:false});
const b=(cls,txt,fn,aria=txt)=>{const e=n('button',cls,txt);e.type='button';e.setAttribute('aria-label',aria);e.onclick=fn;return e};
const label=(e,v)=>{e.setAttribute('aria-label',v);return e};
const done=(txt,fn)=>b('jade-key f1-done',txt,fn);
export function packArtwork(){const e=n('span','rai-pack-art');e.setAttribute('aria-hidden','true');e.append(image('rai-pack-body',art('acqua-body.webp')),image('rai-pack-plaque',art('special-plaque.webp')));return e;}
export function createIslandPrizes(dialog,{claim,closed}){
 let host=null,inspect=null,receiving=false,release=[];
 const live=h=>host===h&&h?.isConnected;
 function cleanInspect(){if(!inspect)return;const {el,source,dispose}=inspect;try{dispose?.()}catch{}el.remove();inspect=null;source?.focus({preventScroll:true});}
 function remove(){cleanInspect();for(const f of release.splice(0)){try{f?.()}catch{}}host?.remove();host=null;}
 function close(){if(receiving)return false;remove();closed?.();return true;}
 function finishReceipt(root){if(!root?.isConnected||root.querySelector('.f1-done:disabled'))return false;return window.EclissiRewardFx?.finishReceipt?.(root,close)??close();}
 function receiptButton(root){const end=done('Fatto',()=>finishReceipt(root));end.dataset.r80Manual='true';return end;}
 function cancel(){if(inspect){cleanInspect();return true;}const receipt=host?.querySelector('[data-r80-delivery=earned]');return receipt?finishReceipt(receipt):close();}
 function makeHost(mode){remove();host=n('section','f1-room rai-reward-host');host.setAttribute('open','');host.dataset.presentation=mode;dialog.append(host);return host;}
 function nativeFace(container,id,path,track=true){
  const frame=window.frameElement,wallet=frame?.r197RewardFace||frame?.rimessaWallet;if(!wallet?.canFace?.(id)||!wallet.mountFace)return null;
  try{const mounted=frame?.r197RewardFace?wallet.mountFace(container,id):wallet.mountFace(container,id,path);if(mounted===false)return null;container.dataset.r197Native='true';const free=typeof mounted==='function'?mounted:typeof mounted?.unmount==='function'?()=>mounted.unmount():null;if(free&&track)release.push(free);return free}catch{return null}
 }
 function showPrisms(result){
  if(result.already){close();return;}
  const h=makeHost('receipt'),display=label(n('section','f1-resources rai-prism-receipt'),'Premi del baule'),stack=n('ul','f1-loot');display.dataset.r80Delivery='earned';stack.dataset.count='1';
  const item=n('li','f1-item'),figure=n('span','f1-loot-art');item.dataset.kind='prism';item.style.setProperty('--stamp',0);figure.append(image('f1-loot-icon',pub('prisma-BNTea7Ca.webp')));item.append(figure,n('strong','f1-amount','+10'),n('span','f1-loot-caption','Prismi'));stack.append(item);
  const footer=n('div','f1-prize-footer');footer.append(receiptButton(display));display.append(stack,n('p','f1-receipt-note','Premio ricevuto'),footer);h.append(display);footer.firstElementChild.focus({preventScroll:true});
 }
 function showCards(result){
  if(result.already){close();return;}
  const list=result.cards||[];const h=makeHost('receipt'),display=label(n('section','f1-sample rai-five-receipt'),'Cinque carte Acqua del pacchetto');display.dataset.r80Delivery='earned';
  const grid=n('div','f1-card-grid'),guide=n('p','f1-card-guide');let turned=0;const finish=receiptButton(display);finish.disabled=true;display.append(n('p','f1-sample-caption','Carte Acqua ricevute'),grid,guide);h.append(display);
  const update=()=>{guide.textContent=turned===list.length?'Tocca una carta per esaminarla':`Tocca una carta coperta · ${turned}/${list.length}`;finish.disabled=turned!==list.length;};update();
  for(const [i,c] of list.entries()){
   const {id,name,rarity,path}=c,card=b('f1-card','',null,'Volta carta '+(i+1));card.dataset.rarity=rarity;card.dataset.r155CardId=id;card.dataset.girata='false';card.style.setProperty('--stamp',i);
   const back=image('f1-card-back',pub('deck-backs/neutral_starter.png')),front=window.frameElement?null:image('f1-card-front',path||pub('deck-backs/neutral_starter.png')),native=n('span','f1-card-front rai-native-face'),caption=n('span','f1-card-caption',name+' · '+rarity);caption.hidden=true;
   front?.addEventListener('error',()=>{front.src=pub('deck-backs/neutral_starter.png')},{once:true});card.append(back);if(front)card.append(front);card.append(native,caption);grid.append(card);nativeFace(native,id,path);
   card.onclick=()=>{
    if(card.dataset.girata==='true'){
     cleanInspect();const panel=label(n('section','f1-inspect'),'Esamina · '+name),full=window.frameElement?null:image('f1-inspect-card',path||pub('deck-backs/neutral_starter.png')),mounted=n('div','rai-native-large');const end=done('Fatto',cleanInspect),wrap=n('div','rai-inspect-wrap');if(full){full.alt=name+' · '+rarity;wrap.append(full);}if(window.frameElement&&matchMedia('(min-width: 600px)').matches){wrap.style.overflow='visible';Object.assign(mounted.style,{position:'relative',inset:'auto',width:'min(calc(100% - 24px),44dvh)',height:'auto',aspectRatio:'2 / 3',overflow:'visible'});}wrap.append(mounted);panel.append(wrap,end);h.append(panel);const dispose=nativeFace(mounted,id,path,false);inspect={el:panel,source:card,dispose};panel.addEventListener('click',e=>{if(e.target===panel)cleanInspect()});end.focus({preventScroll:true});return;
    }card.dataset.girata='true';card.setAttribute('aria-label','Esamina · '+name+' · '+rarity);caption.hidden=false;turned++;update();
   };
  }
  const footer=n('div','f1-prize-footer');footer.append(finish);display.append(footer);grid.querySelector('button')?.focus({preventScroll:true});
 }
 // Same seal-right + tray-down native gestures as the confirmed Acqua case.
 function openPack(){
  const h=makeHost('unbox'),box=label(n('section','f1-unbox unboxing'),'Apertura pacchetto Acqua');box.dataset.stage='sealed';box.style.setProperty('--back','url("'+pub('deck-backs/neutral_starter.png')+'")');
  const pack=n('div','slipcase'),skin=packArtwork(),tray=n('div','inner-tray'),hint=n('footer'),cancel=b('jade-key rai-pack-cancel','Chiudi',close);skin.classList.add('foil');tray.append(n('span','case-back'));pack.append(tray,skin);box.append(pack,hint);h.append(box,cancel);
  function control(seal,finish){
   const description=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';hint.textContent=description+' · 5 carte Acqua';const ctl=b(seal?'seal-pull':'tray-pull','',null,description),mark=n('span',seal?'sticker':'');mark.setAttribute('aria-hidden','true');if(seal)mark.append(n('i'));else mark.textContent='↓';ctl.append(mark);let drag=null,finished=false,noClickUntil=0;
   const complete=()=>{if(finished||receiving)return;finished=true;finish()};
   ctl.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.isPrimary||e.button!==0||drag||finished)return;ctl.setPointerCapture(e.pointerId);pack.dataset.grab='true';drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:0,travel:seal?Math.min(83,Math.max(52,ctl.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,pack.getBoundingClientRect().height*.48))}});
   function move(e){if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=seal?dx:dy,cross=Math.abs(seal?dy:dx);if(!drag.axis&&Math.max(Math.abs(len),cross)>7)drag.axis=Math.abs(len)>cross?'along':'across';drag.p=drag.axis==='along'?Math.min(1,Math.max(0,len/Math.max(1,drag.travel))):0;pack.style.setProperty('--pull',drag.p)}
   function end(e,cancelled){if(!drag||e.pointerId!==drag.id)return;if(!cancelled)move(e);const {p,x,y}=drag;drag=null;delete pack.dataset.grab;pack.style.removeProperty('--pull');if(!cancelled&&p>=.66)complete();else if(cancelled||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}
   ctl.addEventListener('pointermove',move);ctl.addEventListener('pointerup',e=>end(e,false));for(const t of ['pointercancel','lostpointercapture'])ctl.addEventListener(t,e=>end(e,true));ctl.addEventListener('keydown',e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')){e.preventDefault();if(!e.repeat)complete()}});ctl.addEventListener('click',e=>{if(!drag&&(e.detail===0||performance.now()>=noClickUntil))complete()});return ctl;
  }
  const tamper=n('div','tamper');const seal=control(true,()=>{tamper.remove();box.dataset.stage='tray';const pull=control(false,()=>{pack.dataset.away='true';pull.disabled=true;cancel.disabled=true;hint.textContent='Preparazione delle cinque carte…';receiving=true;setTimeout(async()=>{
   let result;try{result=await claim('pack')}catch{result=null}receiving=false;if(!live(h))return;
   if(!result?.ok||result.cards?.length!==5||new Set(result.cards.map(c=>c.id)).size!==5||result.cards.map(c=>c.rarity).join(',')!=='Comune,Comune,Rara,Rara,Epica'||result.cards.some(c=>!c.id||!c.path)){cancel.disabled=false;hint.textContent='Le carte non sono disponibili. Chiudi e riprova.';return;}showCards(result);
  },reduced.matches?30:450)});tray.append(pull);pull.focus({preventScroll:true})});tamper.append(seal);pack.append(tamper);seal.focus({preventScroll:true});
 }
 return Object.freeze({showPrisms,openPack,close:cancel,isOpen:()=>!!host,dispose:remove});
}
