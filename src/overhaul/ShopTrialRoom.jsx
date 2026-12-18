import React,{useState,useRef,useEffect} from 'react';
import {shopTrial,shopReceipt,saveShopReceipt} from './arenaTrial.js';
import {readFleetInventory,writeFleetInventory,normalizeFleetInventory} from '../fleetNext/collection.js';
import {saveApprovedDeckSlot,NEXT_CARD_COSTS} from '../fleetNext/nextDeckLoadout.js';
import {cardFacePath} from '../fleetNext/rules.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
import {APPROVED_VILLAGE_TRACKS,approvedVillageView,approvedVillageUpgradeOffer,startApprovedVillageUpgrade,approvedBuildingUpgradeMinutes} from './villageProgression.js';
import {APPROVED_SHOP_PACKS,approvedOrdinaryPackPool,OFFICIAL_CARD_BY_ID as catalog,quoteApprovedSingleCard,quoteApprovedShopPack,purchaseApprovedShopPack,approvedShopDecks,quoteApprovedShopDeck,approvedDuplicateExchangeSpare,APPROVED_DUPLICATE_EXCHANGE_RECIPES as recipes,exchangeApprovedDuplicateCards} from './progressionCatalog.js';
import {PREBOSS_CARDS} from './prebossCatalog.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from '../officialBossMotherShips.js';
import {cardTextName,cardTextDescription,cardTextSvgContents,hasCardTextLayer,localizedCardText} from '../cardTextPresentation.js';
import {describeEffect} from '../fleetNext/simpleEffects.js';
import {albumFront} from './LibraryRoom.jsx';
import {robotAttackMarks} from '../robotAttackArt.js';
import './ShopTrialRoom.css';

export const shopBackdrop=new URL('./helios-counter.webp',import.meta.url).href;
const labels=`trial|Prova Mercato|Market trial|Markttest|Prueba de mercado|Essai du marché|市场试玩
loading|Carico le carte…|Opening…|Öffne…|Abriendo…|Ouverture…|正在开启…
missingArt|Immagine non disponibile|Art unavailable|Bild nicht verfügbar|Imagen no disponible|Image indisponible|图片暂不可用
retry|Ricarica le immagini|Reload images|Bilder neu laden|Recargar imágenes|Recharger les images|重新加载图片
prices|Crediti di prova · Prezzi provvisori|Trial credits · Test prices|Testguthaben · Vorläufige Preise|Créditos de prueba · Precios provisionales|Crédits et tarifs d’essai|试玩点数 · 暂定价格
instant|Migliorie istantanee solo in prova|Instant upgrades in trial only|Sofortausbau nur im Test|Mejora inmediata solo en prueba|Amélioration immédiate en essai|仅试玩可立即升级
preview|Prova il banco senza costo|Try exchange for free|Tausch kostenlos testen|Probar el cambio gratis|Essayer le troc gratuitement|免费试用兑换
packs|Pacchetti|Packs|Pakete|Paquetes|Paquets|卡包
singles|Singole|Singles|Einzelkarten|Individuales|À l’unité|单卡
decks|Mazzi|Decks|Decks|Mazos|Decks|卡组
owned|Le mie carte|My cards|Meine Karten|Mis cartas|Mes cartes|我的卡牌
machines|Macchine|Machines|Maschinen|Máquinas|Machines|机体
credits|Crediti|Credits|Credits|Créditos|Crédits|点数
mixed|Misto|Mixed|Gemischt|Mixto|Mixte|混合
daily|1 al giorno · UTC|1 per day · UTC|1 pro Tag · UTC|1 al día · UTC|1 par jour · UTC|每天一次 · UTC
limit|Limite di oggi raggiunto|Daily limit reached|Tageslimit erreicht|Límite diario alcanzado|Limite du jour atteinte|已达每日上限
open|Acquista e apri|Buy and open|Kaufen und öffnen|Comprar y abrir|Acheter et ouvrir|购买并开启
buy|Acquista|Buy|Kaufen|Comprar|Acheter|购买
newCard|Nuova|New|Neu|Nueva|Nouvelle|新卡
duplicate|Doppione|Duplicate|Duplikat|Repetida|Double|重复
count|Copie|Copies|Exemplare|Copias|Exemplaires|数量
done|Fatto|Done|Fertig|Listo|Terminé|完成
seal|Scolla il bollino verso destra|Peel the sticker to the right|Aufkleber nach rechts abziehen|Despega la pegatina hacia la derecha|Décollez la pastille vers la droite|向右撕下圆形贴纸
slide|Tira il vassoio verso il basso|Pull the tray down|Fach nach unten ziehen|Tira de la bandeja hacia abajo|Tirez le tiroir vers le bas|向下拉出托盘
turn|Tocca una carta coperta|Tap a face-down card|Eine verdeckte Karte antippen|Toca una carta boca abajo|Touchez une carte face cachée|轻触一张背面朝上的卡
resume|Riprendi il pacchetto|Resume pack|Packung fortsetzen|Continuar el paquete|Reprendre le paquet|继续开包
session|Sessione non disponibile. Riprova.|Session unavailable. Retry.|Sitzung nicht verfügbar. Erneut versuchen.|Sesión no disponible. Reintenta.|Session indisponible. Réessayez.|会话不可用，请重试
missing|Copie mancanti|Missing copies|Fehlende Karten|Copias faltantes|Exemplaires manquants|缺少
prepare|Prepara nello slot|Save to slot|In Platz speichern|Guardar en espacio|Enregistrer dans l’emplacement|存入卡组栏
replace|Sostituire il mazzo salvato?|Replace saved deck?|Deck ersetzen?|¿Reemplazar el mazo?|Remplacer le deck ?|替换已保存的卡组？
saved|Mazzo salvato|Deck saved|Deck gespeichert|Mazo guardado|Deck enregistré|已保存
slot|Slot|Slot|Platz|Espacio|Emplacement|栏位
attack|Assalto|Assault|Angriff|Asalto|Assaut|突击
defense|Difesa|Defense|Verteidigung|Defensa|Défense|防御
control|Controllo|Control|Kontrolle|Control|Contrôle|控制
exchange|Scambia|Exchange|Tauschen|Canjear|Échanger|兑换
random|Carta casuale. Conservi l’ultima copia e quelle nei mazzi.|Random card. Last copy and deck copies are kept.|Zufallskarte. Letzte und im Deck genutzte Kopien bleiben.|Carta al azar. Conservas la última copia y las del mazo.|Carte aléatoire. Dernier exemplaire et decks protégés.|随机卡。保留最后一张及卡组用牌。
spare|Doppioni liberi|Spare copies|Freie Duplikate|Copias libres|Doubles libres|可用重复卡
blocked|Limite di copie o saldo insufficiente|Copy limit or low balance|Kartenlimit oder zu wenig Guthaben|Límite de copias o saldo insuficiente|Limite de copies ou solde insuffisant|数量已满或余额不足
gate|Guardiano sconfitto per la Madre e l’accesso al Supporto. Tre stelle in una sfida per la singola pre-boss.|Beat a Guardian for its Mother and access to its Support. Earn three stars in one battle for a pre-boss offer.|Wächter besiegen für Mutter und Support-Angebot. Drei Sterne in einem Kampf für das Vorboss-Angebot.|Derrota al Guardián para obtener la Madre y desbloquear el Apoyo. Tres estrellas en un combate para la oferta previa.|Vaincre un Gardien donne la Mère et débloque le Soutien. Trois étoiles en un combat pour l’offre pré-boss.|击败守护者获得母机并解锁支援机。单场三星解锁前哨机购买。
restore|Prossimo restauro in Cripta|Next Crypt restoration|Nächste Krypta-Reparatur|Próxima restauración de Cripta|Prochaine restauration de Crypte|下次地窖修复
counter|Torna al banco|Back to counter|Zur Theke|Volver al mostrador|Au comptoir|返回柜台
cards|Carte|Cards|Karten|Cartas|Cartes|卡牌
all|Tutte|All|Alle|Todas|Toutes|全部
unlock|Sblocca al livello|Unlocks at level|Ab Stufe|Se desbloquea en el nivel|Disponible au niveau|解锁等级
only|Solo le copie mancanti|Missing copies only|Nur fehlende Karten|Solo copias faltantes|Exemplaires manquants seuls|只购买缺少的卡
single|Carta singola|Single card|Einzelkarte|Carta individual|Carte seule|单卡
back|Indietro|Back|Zurück|Atrás|Retour|返回
draw|Estrazione casuale|Random draw|Zufallsauswahl|Sorteo aleatorio|Tirage aléatoire|随机抽取
test|Prova|Trial|Test|Prueba|Essai|试玩
result|Carte ottenute|Cards received|Erhaltene Karten|Cartas obtenidas|Cartes reçues|获得卡牌
filter|Cerca carta|Find card|Karte suchen|Buscar carta|Chercher une carte|搜索卡牌
clear|Deseleziona|Clear|Abwählen|Borrar|Effacer|取消选择
more|Altre carte|More cards|Weitere Karten|Más cartas|Autres cartes|更多卡牌
view|Esamina|Inspect|Ansehen|Examinar|Examiner|查看
deckNote|Modifica il mazzo in Dotazione|Edit deck in Loadout|Deck in Ausrüstung bearbeiten|Edita el mazo en Equipo|Modifier le deck dans Équipement|在装备中编辑卡组`.split('\n').map(row=>row.split('|'));
export function shopWords(lang){
 const index=['it','en','de','es','fr','zh'].indexOf(lang)+1;
 return Object.fromEntries(labels.map(([key,...values])=>[key,values[index-1]||values[0]]));
}
const cap=APPROVED_VILLAGE_TRACKS.shop.max;
const rank=r=>SHIP_RARITIES.indexOf(r);
function persist(inv,pack=shopReceipt()?.pack){
 if(!shopTrial)throw Error('Trial only');
 if(pack||shopReceipt())saveShopReceipt(normalizeFleetInventory(inv),pack);
 const next=writeFleetInventory(inv,shopTrial);
 window.dispatchEvent(new Event('eclissi-shop-changed'));
 return next;
}
export function ShopLesson({info,words:w,level}){
 const t=shopWords(w.lang),[done,setDone]=useState(false);
 const inv=readFleetInventory(shopTrial),view=approvedVillageView(inv);
 const n=view.shopLevel,offer=approvedVillageUpgradeOffer(inv,'shop',level);
 const preview=n===cap-1&&offer.reason==='balance_pending';
 function advance(){
  const source=readFleetInventory(shopTrial);
  if(approvedVillageView(source).shopLevel!==n)return;
  if(preview){
   const v=view.village;
   persist({...source,village:{...v,tracks:{...v.tracks,shop:{level:cap,job:null}}}});
  }else{
   const result=startApprovedVillageUpgrade(source,'shop',level);
   if(!result.ok)return;
   const next=result.inventory,v=next.village;
   const shop=approvedVillageView(next,v.tracks.shop.job.readyAt).village.tracks.shop;
   persist({...next,village:{...v,tracks:{...v.tracks,shop}}});
  }
  setDone(true);
 }
 return <section className="arena-upgrade market-lesson">
  <h2>{w.shop} · {n}/{cap}</h2>
  <p>{t.trial} · {t.instant}</p>
  {info?<><p>{t.packs} · {t.singles} · {t.decks}</p>
   <ol>{w.shopLevels.map((label,i)=><li key={label}>{label} {i===n-1&&' · '+w.current}</li>)}</ol><p>{t.prices}</p><p>{t.random}</p></>:
   done?<p role="status">{w.done} · {w.shopLevels[n-1]}</p>:
   n===cap?<p>{w.max}</p>:<>
    <h3>{w.level} {n+1} · {w.shopLevels[n]}</h3>
    <p>{approvedBuildingUpgradeMinutes(n+1)/60} {w.hours}</p>
    <p>{preview?w.balance_pending:offer.plan&&[w.requires,offer.plan.xpLevel,'·',offer.plan.minerals,w.mineral].join(' ')}</p>
    <button disabled={!offer.ok&&!preview} onClick={advance}>{preview?t.preview:w.upgrade}</button>
   </>}
 </section>;
}
const CardLanguage=React.createContext('en');
function Face({id,full=false,eager=false,cover=false}){
 const lang=React.useContext(CardLanguage),uid=React.useId();
 const [index,change]=useState(0),[loaded,show]=useState(''),[engraved,print]=useState('');
 const official=albumFront(id,lang);
 const paths=[...new Set([official,cardFacePath(id)].filter(Boolean))];
 const src=paths[index],base=!cover&&src===official&&hasCardTextLayer(id);
 const layer=base?cardTextSvgContents(id,lang,uid):'';
 const ink=layer.match(/^<image href="([^"]+)"/)?.[1];
 const failed=()=>change(i=>i===index?i+1:i);
 const title=catalog[id]?(localizedCardText(catalog[id],lang)?.name||cardTextName(catalog[id])):id;
 return <span className="stall-face" data-id={id} data-ready={!!src&&loaded===src&&(!ink||ink===engraved)} aria-hidden="true">
  {src&&<img key={src} loading={full||eager?'eager':'lazy'} src={src} alt="" draggable="false" onLoad={()=>show(src)} onError={failed}/>}
  {base&&<svg viewBox="0 0 3072 4608" preserveAspectRatio="none" className="weapon-salvo-marks card-text-layer" focusable="false">
   <g dangerouslySetInnerHTML={{__html:robotAttackMarks(id)}}/>
   {ink?<image href={ink} width="3072" height="4608" onLoad={()=>print(ink)} onError={failed}/>:<g dangerouslySetInnerHTML={{__html:layer}}/>}
  </svg>}
  {!src&&<span className="missing-front">{title} · {shopWords(lang).missingArt}</span>}
 </span>;
}
function Foil({rarity,mixed,label}){
 return <span className="foil" aria-hidden="true" data-rank={rank(rarity)} data-mixed={mixed}>
  <strong>{label(rarity)}</strong>
 </span>;
}
const covers=()=>approvedShopDecks().filter(d=>d.style==='assault').map(d=>d.cards[0]);

function PackTable({inv,r,level,t,label,cash,buy,chosen,pick}){
 const rack=useRef(null),sample=useRef(null);
 React.useLayoutEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const from=rack.current.querySelector('[aria-pressed=true] .foil').getBoundingClientRect();
  const to=sample.current.getBoundingClientRect();
  const dx=from.x-to.x+(from.width-to.width)/2,dy=from.y-to.y+(from.height-to.height)/2;
  sample.current.animate([
   {transform:`translate(${dx}px,${dy}px) scale(${from.height/to.height}) rotate(5deg)`},
   {transform:'none'}
  ],{duration:510,easing:'cubic-bezier(.25,.65,.24,1)'});
 },[chosen]);
 const q=quoteApprovedShopPack(inv,chosen.id,r);
 const min=rank(chosen.minShopRarity)+1;
 const title=p=>label(p.rarity)+(p.kind==='mixed'?' · '+t.mixed:'');
 return <div className="pack-table">
  <div className="rack" ref={rack}>{APPROVED_SHOP_PACKS.map(pack=>
   <button key={pack.id} data-pack={pack.id} aria-pressed={chosen===pack} onClick={()=>pick(pack)}>
    <Foil label={label} rarity={pack.rarity} mixed={pack.kind==='mixed'}/><span>{title(pack)}</span>
   </button>)}</div>
  <div className="offer">
   <div key={chosen.id} ref={sample}><Foil label={label} rarity={chosen.rarity} mixed={chosen.kind==='mixed'}/></div>
   <div><h3>{title(chosen)}</h3>
    <p>{grouped(chosen.slots).map(([k,n])=>n+' × '+label(k)).join(' + ')}</p>
    <small>{t.draw}{chosen.dailyLimit&&' · '+t.daily}</small>
    <button className="jade-key buy-pack" disabled={!q.ok} onClick={()=>buy(chosen)}>{q.ok?t.open+' · '+cash(chosen.price):min>level?t.unlock+' '+min:q.reason.includes('oggi')?t.limit:t.blocked}</button>
   </div>
  </div>
 </div>;
}

function Pull({seal,label,finish}){
 const drag=useRef(null);
 const button=useRef(null);
 useEffect(()=>{button.current?.focus({preventScroll:true})},[]);
 function position(e){
  const g=drag.current;
  if(!g||e.pointerId!==g.id)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  const length=seal?dx:dy,cross=Math.abs(seal?dy:dx);
  if(!g.axis&&Math.max(Math.abs(length),cross)>7)g.axis=Math.abs(length)>cross?'along':'across';
  g.p=g.axis==='along'?Math.min(1,Math.max(0,length/g.travel)):0;
  g.node.style.setProperty('--pull',g.p);
 }
 function end(e,cancel=false){
  const g=drag.current;
  if(!g||e.pointerId!==g.id)return;
  if(!cancel)position(e);
  drag.current=null;
  g.node.removeAttribute('data-grab');
  g.node.style.removeProperty('--pull');
  if(!cancel&&g.p>=(seal ? .88 : .64))finish();
 }
 return <button ref={button} type="button" className={seal?'seal-pull':'tray-pull'} aria-label={label}
  onPointerDown={e=>{
   if(!e.isPrimary||e.button!==0||drag.current)return;
   const node=e.currentTarget.closest('.slipcase'),rect=node.getBoundingClientRect();
   e.currentTarget.setPointerCapture(e.pointerId);
   node.dataset.grab='true';
   drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,node,p:0,travel:seal ? e.currentTarget.parentElement.offsetWidth*1.66 : rect.height*.78};
  }}
  onPointerMove={position} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}
  onKeyDown={e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')&&!e.repeat){e.preventDefault();finish()}else if(e.repeat)e.preventDefault()}}
  onClick={e=>{if(e.detail===0&&!drag.current)finish()}}>
  {seal?<span className="sticker" aria-hidden="true"><i/></span>:<span aria-hidden="true">↓</span>}
 </button>;
}

function CaseOpening({pack,step,t,label,show,finish,name}){
 const {cards,stage,turned}=pack;
 const definition=APPROVED_SHOP_PACKS.find(p=>p.id===pack.id);
 const current=turned.at(-1),count=turned.length;
 const [retry,refresh]=useState(0),[broken,fail]=useState(false);
 const [ready,loaded]=useState(false);
 const [motion,animate]=useState(null);
 function advance(stage){
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)animate(stage);
  step({...pack,stage});
 }
 const cardsRef=useRef(null),guard=useRef(0);
 useEffect(()=>{
  const root=cardsRef.current;
  function check(){
   loaded(root.querySelectorAll('.stall-face[data-ready=true]').length===5);
   fail(!!root.querySelector('.missing-front'));
  }
  const watcher=new MutationObserver(check);
  watcher.observe(root,{subtree:true,attributes:true,childList:true});
  check();
  const timer=setTimeout(()=>fail(true),14000);
  return ()=>{watcher.disconnect();clearTimeout(timer)};
 },[retry]);
 const revealed=stage==='cards';
 const opened=stage!=='sealed';
 function turn(i){
  if(!ready||!revealed||performance.now()<guard.current)return;
  guard.current=performance.now()+420;
  if(turned.includes(i))show(cards[i].id);
  else step({...pack,turned:[...turned,i]});
 }
 const hint=!opened?t.seal:!revealed?t.slide:!ready?t.loading:count===5?t.view:t.turn;
 return <div className="unboxing" style={{'--back':'url('+import.meta.env.BASE_URL+'assets/deck-backs/neutral_starter.png)'}} data-stage={stage} data-ready={ready}>
  {(!revealed||motion==='cards')&&<div className="slipcase" data-away={revealed} onAnimationEnd={e=>{if(e.animationName==='pack-away')animate(null)}} data-rank={rank(definition.rarity)}>
   <div className="inner-tray"><div className="case-back"/>
    {opened&&!revealed&&<Pull label={t.slide} finish={()=>advance('cards')}/>}
   </div>
   <Foil rarity={definition.rarity} mixed={definition.kind==='mixed'} label={label}/>
   {!opened?<div className="tamper"><Pull seal label={t.seal} finish={()=>advance('tray')}/></div>:motion==='tray'&&<span className="detached" aria-hidden="true" onAnimationEnd={()=>animate(null)}/>}
  </div>}
  <div className="five" ref={cardsRef} key={`fan-${retry}`} inert={!revealed} data-count={count}>
   {cards.map(({id},i)=>{
    const up=turned.includes(i);
    return <button key={i} className="turn-card" data-up={up} style={{'--slot':i}}
     disabled={!ready||!revealed} aria-label={up?t.view+' · '+name(id):t.turn+' '+(i+1)}
     onClick={()=>turn(i)}>
     <span className="case-back"/><Face id={id} eager/>
    </button>;
   })}
  </div>
  {revealed&&count>0&&<button key={`face-${current}`} className="featured" aria-label={t.view+' · '+name(cards[current].id)}
    onClick={()=>turn(current)}>
    <Face id={cards[current].id} eager/>
    <small>{name(cards[current].id)} · {cards[current].fresh?t.newCard:t.duplicate}</small>
  </button>}
  <footer aria-live="polite">
   {revealed&&!ready&&broken?<button className="jade-key retry" onClick={()=>refresh(v=>v+1)}>{t.retry}</button>:
    <span>{hint}{revealed?' · '+count+'/5':''}</span>}
   {count===5&&<button className="jade-key finish-case" onClick={()=>{if(performance.now()>=guard.current)finish()}}>{t.done}</button>}
  </footer>
 </div>;
}

function Opening({reward,name,t,show,back}){
 const [ready,setReady]=useState(false),[error,setError]=useState(false),[attempt,retry]=useState(0);
 const table=useRef(null);
 useEffect(()=>{
  const node=table.current;
  const check=()=>{
   setReady(node.querySelectorAll('.stall-face[data-ready=true]').length===reward.length);
   setError(!!node.querySelector('.missing-front'));
  };
  const observer=new MutationObserver(check);
  observer.observe(node,{subtree:true,attributes:true,childList:true});
  check();
  const timer=setTimeout(()=>setError(true),14000);
  return ()=>{observer.disconnect();clearTimeout(timer)};
 },[attempt,reward]);
 return <div className="unseal" data-ready={ready}>
  <div className="deal" ref={table} key={attempt}>
   {reward.map(({id,fresh},i)=><button key={i} disabled={!ready} aria-label={name(id)} style={{'--n':i}} onClick={()=>show(id)}>
    <Face id={id} eager/><small>{fresh?t.newCard:t.duplicate}</small>
   </button>)}
  </div>
  <footer>
   {!ready?<span role="status">{error?<button className="jade-key retry" onClick={()=>{setError(false);retry(n=>n+1)}}>{t.retry}</button>:t.loading}</span>:
    null}
   <button className="jade-key" onClick={back}>{t.done}</button>
  </footer>
 </div>;
}
function grouped(cards){
 const counts={};
 for(const id of cards)counts[id]=(counts[id]||0)+1;
 return Object.entries(counts);
}
function CardGrid({ids,name,choose,caption,t}){
 const [size,setSize]=useState(18);
 return <><div className="stock">{ids.slice(0,size).map((id,i)=><button key={id+'-'+i} onClick={()=>choose(id)}><Face id={id}/>{name(id)}<small>{caption(id,i)}</small></button>)}</div>
 {ids.length>size&&<button className="jade-key" onClick={()=>setSize(size+18)}>{t.more}</button>}</>;
}
export function ShopTrialRoom({words:w,restoration}){
 const [inv,update]=useState(()=>readFleetInventory(shopTrial));
 const [pending,setPending]=useState(()=>shopReceipt()?.pack);
 const [page,go]=useState(pending?'packs':''),[rarity,filter]=useState('Comune'),[query,search]=useState('');
 const [inspect,show]=useState(null),[deck,pick]=useState(null),[slot,target]=useState(0);
 const [reward,reveal]=useState(null),[inputs,select]=useState([]),[message,tell]=useState('');
 const [confirm,ask]=useState(false);
 const lock=useRef(false),scroll=useRef(null),returnTo=useRef(null);
 const t=shopWords(w.lang),view=approvedVillageView(inv),level=view.shopLevel,r=view.shopRarity;
 const [packChoice,choosePack]=useState(()=>APPROVED_SHOP_PACKS.find(p=>p.id===pending?.id)||APPROVED_SHOP_PACKS[rank(r)]);
 const title={...t,swap:w.shopLevels[4]};
 const language=w.lang==='it'?'it':'en';
 const label=x=>w.shopLevels[rank(x)],name=id=>localizedCardText(catalog[id],language)?.name||cardTextName(catalog[id])||id;
 const cash=n=>n+' '+t.credits;
 const allowed=SHIP_RARITIES.slice(0,rank(r)+1);
 const section=page==='decks'&&deck?deck.id:page;
 useEffect(()=>{scroll.current?.scrollTo(0,0);scroll.current?.focus({preventScroll:true})},[section,inspect,reward]);
 function back(){
  tell('');ask(false);
  if(inspect){show(null);return;}
  if(reward){reveal(null);return;}
  if(deck){pick(null);return;}
  go('');select([]);search('');filter('Comune');returnTo.current?.focus({preventScroll:true});
 }
 function open(key,e){returnTo.current=e.currentTarget;go(key)}
 function commit(result,cards=[]){
  if(!result.ok){tell(t.blocked);return;}
  if(lock.current)return;
  lock.current=true;
  try{
   const next=persist(result.inventory);
   update(next);tell('');select([]);ask(false);show(null);
   if(cards.length){
    const prior={...inv.owned};

    reveal(cards.map(id=>{const fresh=!prior[id];prior[id]=(prior[id]||0)+1;return {id,fresh}}));

   }else tell(t.done);
  }finally{requestAnimationFrame(()=>{lock.current=false})}
 }
 function packBuy(pack){
  if(lock.current||shopReceipt()?.pack)return;
  lock.current=true;
  try{
   const source=readFleetInventory(shopTrial);
   const result=purchaseApprovedShopPack(source,pack.id,r);
   if(!result.ok){tell(t.blocked);return}
   const prior={...source.owned};
   const cards=result.cards.map(id=>{const fresh=!prior[id];prior[id]=(prior[id]||0)+1;return {id,fresh}});
   const receipt={id:pack.id,cards,stage:'sealed',turned:[]};
   update(persist(result.inventory,receipt));
   setPending(receipt);tell('');
  }catch{tell(t.session)}
  finally{lock.current=false}
 }
 function step(next){
  if(shopReceipt()?.pack!==pending)return;
  try{
   saveShopReceipt(readFleetInventory(shopTrial),next);
   setPending(next);tell('');
  }catch{tell(t.session)}
 }
 function prepare(){
  const current=readFleetInventory(shopTrial);
  if(!confirm&&current.village.savedDecks[slot]?.length){ask(true);return;}
  const result=saveApprovedDeckSlot(current,slot,deck.cards);
  if(result.ok){commit(result);tell(t.saved+' · '+(slot+1));}
  else tell(t.blocked);
 }
 function exchange(){
  const result=exchangeApprovedDuplicateCards(readFleetInventory(shopTrial),rarity,inputs,{shopLevel:level,rewardPolicy:'any'});
  commit(result,result.ok?[result.rewardId]:[]);
 }
 function grid(ids,caption){
  return <CardGrid key={rarity+query} ids={ids} name={name} t={t} choose={show} caption={caption}/>;
 }
 const role=d=>t[d.style==='assault'?'attack':d.style];
 const quote=deck&&quoteApprovedShopDeck(inv,deck.id,r);
 const ids=page==='owned'?Object.keys(inv.owned).filter(id=>catalog[id]&&inv.owned[id]):page==='singles'?approvedOrdinaryPackPool(rarity):[];
 const single=inspect&&quoteApprovedSingleCard(inv,inspect,r);
 const needed=Object.entries(recipes[rarity]).flatMap(([key,n])=>Array(n).fill(key));
 const required=needed[inputs.length];
 const spare=id=>approvedDuplicateExchangeSpare(inv,id)-inputs.filter(k=>k===id).length;
 const eligible=required?Object.keys(inv.owned).filter(id=>catalog[id]?.rarita===required&&spare(id)>0):[];
 const raritySelect=<select aria-label={w.shop} value={rarity} onChange={e=>{filter(e.target.value);select([]);search('')}}>{allowed.map(k=><option value={k} key={k}>{label(k)}</option>)}</select>;
 const display=covers();
 return <CardLanguage.Provider value={language}><section data-page={page} className="market-room" lang={w.lang} onKeyDown={e=>{if(page&&e.key==='Escape'){e.stopPropagation();back()}}}>
  <img className="market-scene" src={shopBackdrop} alt=""/>
  <header><b>{w.shop} · {level}/{cap}</b><span>{t.test} · {cash(inv.credits)}</span></header>
  {!page?<div className="counter">
    <button data-stall="owned" onClick={e=>open('owned',e)}><b>{t.owned}</b></button>
    <button data-stall="swap" onClick={e=>open('swap',e)}><b>{title.swap}</b></button>
    <button data-stall="machines" onClick={e=>open('machines',e)}><Face id={PREBOSS_CARDS[0].id}/><b>{t.machines}</b></button>
    <button data-stall="singles" onClick={e=>open('singles',e)}><span className="stack">{['energy-ionic','counter-d01-c',display[2]].map(id=><Face key={id} id={id}/>)}</span><b>{t.singles}</b></button>
    <button data-stall="packs" onClick={e=>open('packs',e)}><span className="pack-fan">{[r,r,r].map((x,i)=><Foil label={label} key={i} rarity={x}/>)}</span><b>{pending?t.resume:t.packs}</b></button>
    <button data-stall="decks" onClick={e=>open('decks',e)}><span className="carton"><Face id={display[3]}/></span><b>{t.decks}</b></button>
    <small>{t.prices} · {label(r)}</small>
   </div>:<div ref={scroll} tabIndex={-1} className="ledger" data-layout={inspect?'inspect':reward||(page==='packs'&&pending)?'opening':page}>
   <header><button className="jade-key" onClick={back}>{inspect||deck||reward?t.back:t.counter}</button><h2>{reward?t.result:title[page]}</h2></header>
   <div role="status">{message}</div>
   {inspect?<div className="inspect">
    <Face key={inspect} id={inspect} full/>
    <h3>{name(inspect)}</h3><p>{localizedCardText(catalog[inspect],language)?.description||cardTextDescription(catalog[inspect],describeEffect(catalog[inspect],1))}</p><p>{label(catalog[inspect].rarita)} · {t.count} {inv.owned[inspect]||0}</p>
    {page==='singles'&&<button className="jade-key purchase" disabled={!single.ok} onClick={()=>commit(quoteApprovedSingleCard(readFleetInventory(shopTrial),inspect,r),[inspect])}>{single.ok?t.buy+' · '+cash(single.price):t.blocked}</button>}
   </div>:reward?<Opening {...{reward,name,t,show,back}}/>:
    page==='packs'&&pending?<CaseOpening pack={pending} {...{step,t,label,show,name}} finish={()=>step(null)}/>:
    page==='packs'?<PackTable {...{inv,r,level,t,label,cash}} buy={packBuy} chosen={packChoice} pick={choosePack}/>:page==='singles'||page==='owned'?<>
    {page==='singles'&&raritySelect}<input type="search" aria-label={t.filter} placeholder={t.filter} value={query} onChange={e=>search(e.target.value)}/>
    {grid(ids.filter(id=>name(id).toLowerCase().includes(query.trim().toLowerCase())),id=>(page==='singles'?cash(NEXT_CARD_COSTS[rarity])+' · ':'')+t.count+' '+(inv.owned[id]||0))}
   </>:page==='decks'?deck?<>
    <h3>{role(deck)} · {label(deck.rarityCap)} · {deck.cards.length} {t.cards}</h3>
    <p>{t.missing} · {quote.missingCount}</p>
    {quote.missingCount?<button className="jade-key deck-buy" disabled={!quote.ok} onClick={()=>commit(quoteApprovedShopDeck(readFleetInventory(shopTrial),deck.id,r))}>{t.buy} · {cash(quote.price)}</button>:
     <><select value={slot} aria-label={t.slot} onChange={e=>{target(+e.target.value);ask(false)}}>{Array.from({length:view.deckSlots},(_,i)=><option key={i} value={i}>{t.slot} {i+1}</option>)}</select>
      {confirm?<><p>{t.replace}</p><button className="jade-key overwrite" onClick={prepare}>{w.enter} · {t.prepare}</button><button className="jade-key" onClick={()=>ask(false)}>{w.close}</button></>:<button className="jade-key prepare" onClick={prepare}>{t.prepare}</button>}</>}
    {grid(grouped(deck.cards).map(([id])=>id),id=>'× '+deck.cards.filter(x=>x===id).length+' · '+t.count+' '+(inv.owned[id]||0))}
   </>:<>
    {view.activeDeck?.length>0&&<details><summary>{t.slot} {view.village.activeDeckSlot+1} · {view.activeDeck.length} {t.cards}</summary>{grid(view.activeDeck,()=>t.view)}</details>}
    <p>{t.only} · {t.deckNote}</p>
    {approvedShopDecks().map(d=><article key={d.id}><Face id={d.cards[0]}/><div><strong>{role(d)} · {label(d.rarityCap)}</strong>
     <button className="jade-key" data-deck={d.id} disabled={rank(d.rarityCap)>=level} onClick={()=>pick(d)}>{rank(d.rarityCap)>=level?t.unlock+' '+(rank(d.rarityCap)+1):t.view+' · '+d.cards.length+' '+t.cards}</button></div></article>)}
   </>:page==='swap'?<>
    <p>{t.random}</p>
    {Object.entries(recipes).map(([k,row])=><p key={k}>{Object.entries(row).map(([r,n])=>n+' '+label(r)).join(' + ')} → 1 {label(k)}</p>)}
    {level<cap?<strong>{t.unlock} {cap}</strong>:<>
     {raritySelect}<button className="jade-key" onClick={()=>select([])}>{t.clear}</button>
     <p>{inputs.map(name).join(' + ')}</p>
     {required?<><h3>{t.spare} · {label(required)} ({eligible.length})</h3><div className="stock">{eligible.map(id=><button key={id} onClick={()=>select([...inputs,id])}><Face id={id}/>{name(id)} × {spare(id)}</button>)}</div></>:
      <button className="jade-key trade" onClick={exchange}>{t.exchange} → {label(rarity)}</button>}
    </>}
   </>:<>
    <p>{t.gate}</p>{restoration&&<p>{t.restore} · {restoration.element} · {restoration.plan.minerals} {w.mineral}</p>}
    <p>{APPROVED_TEN_GUARDIAN_ROSTER.map(x=>x.name).join(' · ')}</p>
    <div className="stock">{PREBOSS_CARDS.map(c=><div key={c.id}><img loading="lazy" src={c.fronts[w.lang==='it'?'it':'en'].replace(/^\/assets/,(import.meta.env.VITE_ASSET_ROOT||'/assets').replace(/\/$/,''))} alt=""/>{c.name[w.lang==='it'?'it':'en']} · ★★★</div>)}</div>
   </>}
  </div>}
 </section></CardLanguage.Provider>;
}
