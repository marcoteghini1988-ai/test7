import {dedicatedPackDefinition,dedicatedPackContentsValid} from '../fleetNext/pairedComboAcquisition.js';
import {FullBleedInk} from '../FullBleedCard.jsx';
import {fullBleedArt} from '../legendaryFronts.js';
import React,{useState,useRef,useEffect} from 'react';
import {shopTrial,shopReceipt,saveShopReceipt} from './arenaTrial.js';
import {FLEET_INVENTORY_KEY,createFleetInventory,readFleetInventory,writeFleetInventory,normalizeFleetInventory} from '../fleetNext/collection.js';
import {saveApprovedDeckSlot,NEXT_CARD_COSTS} from '../fleetNext/nextDeckLoadout.js';
import {cardFacePath} from '../fleetNext/rules.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
import {APPROVED_VILLAGE_TRACKS,approvedVillageView,approvedVillageUpgradeOffer,startApprovedVillageUpgrade,approvedBuildingUpgradeMinutes} from './villageProgression.js';
import {normalizeApprovedShopPackPurchases} from './progressionBalance.js';
import {APPROVED_SHOP_PACKS,approvedShopPacksForMarket,approvedShopPackDefinition,approvedOrdinaryPackPool,approvedOrdinarySinglePool,OFFICIAL_CARD_BY_ID as catalog,quoteApprovedSingleCard,quoteApprovedShopPack,purchaseApprovedShopPack,approvedShopDecks,quoteApprovedShopDeck,approvedDuplicateExchangeSpare,APPROVED_DUPLICATE_EXCHANGE_RECIPES as recipes,exchangeApprovedDuplicateCards} from './progressionCatalog.js';
import {cardTextName,cardTextDescription,cardTextSvgContents,hasCardTextLayer,localizedCardText} from '../cardTextPresentation.js';
import {describeEffect} from '../fleetNext/simpleEffects.js';
import {albumFront} from './LibraryRoom.jsx';
import {robotAttackMarks} from '../robotAttackArt.js';
import {readTerritoryMarket,runTerritoryMarket} from './territoryMarket.js';
import './ShopTrialRoom.css';

export const shopBackdrop=new URL('./helios-counter.webp',import.meta.url).href;
const labels=`trial|Prova Mercato|Market trial|Markttest|Prueba de mercado|Essai du marché|市场试玩
noExtra|Trova doppioni nella vetrina Singole. La mano iniziale è protetta.|Find extra copies in Singles. Your opening hand is protected.|Mehr Kopien bei Einzelkarten. Die Starthand ist geschützt.|Busca copias en Individuales. La mano inicial está protegida.|Cherchez des doubles à l’unité. La main de départ est protégée.|在单卡区获取重复卡。起始手牌受保护。
feed|Tocca per inserire|Tap to insert|Zum Einlegen antippen|Toca para insertar|Touchez pour insérer|点按插入
collect|Prendi la carta in premio|Take your reward pack|Gewinn abholen|Recoge tu premio|Prenez votre récompense|领取奖励卡包
pan|Scorri nella sala|Swipe to move|Zum Bewegen wischen|Desliza para moverte|Balayez pour avancer|左右滑动
loading|Carico le carte…|Opening…|Öffne…|Abriendo…|Ouverture…|正在开启…
missingArt|Immagine non disponibile|Art unavailable|Bild nicht verfügbar|Imagen no disponible|Image indisponible|图片暂不可用
retry|Ricarica le immagini|Reload images|Bilder neu laden|Recargar imágenes|Recharger les images|重新加载图片
changed|Disponibilità aggiornata. Controlla e riprova.|Stock updated. Check and retry.|Bestand aktualisiert. Bitte prüfen.|Oferta actualizada. Vuelve a comprobarla.|Offre actualisée. Vérifiez à nouveau.|库存已更新，请重新确认
empty|Esaurito|Sold out|Ausverkauft|Agotado|Épuisé|已售罄
low|Crediti insufficienti|Not enough credits|Zu wenig Guthaben|Créditos insuficientes|Crédits insuffisants|点数不足
prices|Crediti di prova · Prezzi provvisori|Trial credits · Test prices|Testguthaben · Vorläufige Preise|Créditos de prueba · Precios provisionales|Crédits et tarifs d’essai|试玩点数 · 暂定价格
instant|Migliorie istantanee solo in prova|Instant upgrades in trial only|Sofortausbau nur im Test|Mejora inmediata solo en prueba|Amélioration immédiate en essai|仅试玩可立即升级
preview|Prova il banco senza costo|Try exchange for free|Tausch kostenlos testen|Probar el cambio gratis|Essayer le troc gratuitement|免费试用兑换
packs|Pacchetti|Packs|Pakete|Paquetes|Paquets|卡包
singles|Singole|Singles|Einzelkarten|Individuales|À l’unité|单卡
decks|Mazzi|Decks|Decks|Mazos|Decks|卡组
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
// Normalization always restores the opening hand. Those copies cannot be spent.
const initialHand=createFleetInventory().owned;
function receiptOf(inv,territory){
 const pack=territory?inv.market?.pack:shopTrial?shopReceipt()?.pack:inv.market?.pack;
 if(!pack)return null;
 if(pack.kind==='exchange')return SHIP_RARITIES.includes(pack.rarity)?pack:null;
 if(dedicatedPackDefinition(pack.id)&&!dedicatedPackContentsValid(pack.id,pack.cards?.map(c=>c.id)))return null;
 return pack.stage!=='dispensed'&&approvedShopPackDefinition(pack.id)?pack:null;
}
const exchangeable=(inv,id)=>Math.min(approvedDuplicateExchangeSpare(inv,id),Math.max(0,(inv.owned[id]||0)-(initialHand[id]||0)));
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
 const illustrated=!cover&&fullBleedArt(id,lang);
 const paths=[...new Set([illustrated,official,cardFacePath(id)].filter(Boolean))];
 const src=paths[index],base=!cover&&src===official&&hasCardTextLayer(id);
 const layer=base?cardTextSvgContents(id,lang,uid):'';
 const ink=layer.match(/^<image href="([^"]+)"/)?.[1];
 const failed=()=>change(i=>i===index?i+1:i);
 const title=catalog[id]?(localizedCardText(catalog[id],lang)?.name||cardTextName(catalog[id])):id;
 return <span className="stall-face" data-id={id} data-ready={!!src&&loaded===src&&(!ink||ink===engraved)} aria-hidden="true">
  {src&&<img key={src} loading={full||eager?'eager':'lazy'} src={src} alt="" draggable="false" onLoad={()=>show(src)} onError={failed}/>}
  {illustrated&&src===illustrated&&<FullBleedInk cardId={id} language={lang}/>}
  {base&&<svg viewBox="0 0 3072 4608" preserveAspectRatio="none" className="weapon-salvo-marks card-text-layer" focusable="false">
   <g dangerouslySetInnerHTML={{__html:robotAttackMarks(id)}}/>
   {ink?<image href={ink} width="3072" height="4608" onLoad={()=>print(ink)} onError={failed}/>:<g dangerouslySetInnerHTML={{__html:layer}}/>}
  </svg>}
  {!src&&<span className="missing-front">{title} · {shopWords(lang).missingArt}</span>}
 </span>;
}
function Foil({rarity,mixed,label,market,packType}){
 return <span className="foil" aria-hidden="true" data-rank={rank(rarity)} data-mixed={mixed} data-combo-pack={packType||undefined}>
  {market&&(market.glyph?<svg className="market-packet-glyph" viewBox="0 0 64 64" aria-hidden="true"><path d={market.glyph}/></svg>:<span className="market-packet-glyph" aria-hidden="true">{market.symbol}</span>)}<strong>{packType&&<small className="combo-pack-label">{packType==='combo'?'COMBO':'COMBINATA'}</small>}{label(rarity)}</strong>
 </span>;
}

function PackTable({inv,r,level,t,label,cash,buy,chosen,pick,market,language}){
 const rack=useRef(null),sample=useRef(null),it=language==='it';
 const all=approvedShopPacksForMarket(market);
 const isDedicated=chosen.kind==='dedicated';
 const visible=all.filter(p=>(p.kind==='dedicated')===isDedicated);
 const title=p=>p.kind==='dedicated'?(p.type==='combo'?'Combo':it?'Combinata':'Linked pair')+' · '+label(p.rarity):label(p.rarity)+(p.kind==='mixed'?' · '+t.mixed:'');
 const price=p=>p.kind==='dedicated'?p.price:market?.price(p.price)??p.price;
 React.useLayoutEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const from=rack.current?.querySelector('[aria-pressed=true] .foil')?.getBoundingClientRect();
  const to=sample.current?.getBoundingClientRect();if(!from||!to||!to.height)return;
  const dx=from.x-to.x+(from.width-to.width)/2,dy=from.y-to.y+(from.height-to.height)/2;
  sample.current.animate([{transform:`translate(${dx}px,${dy}px) scale(${from.height/to.height}) rotate(5deg)`},{transform:'none'}],{duration:510,easing:'cubic-bezier(.25,.65,.24,1)'});
 },[chosen]);
 const q=quoteApprovedShopPack(inv,chosen.id,r,undefined,market);
 const min=rank(chosen.minShopRarity)+1;
 const exhausted=chosen.dailyLimit&&normalizeApprovedShopPackPurchases(inv.village?.shopPackPurchases).counts[chosen.id]>=chosen.dailyLimit;
 return <div className="pack-table" data-dedicated={isDedicated}>
  <nav className="pack-categories" aria-label={it?'Tipi di pacchetto':'Pack types'}>
   <button className="jade-key" aria-pressed={!isDedicated} onClick={()=>pick(APPROVED_SHOP_PACKS[rank(r)])}>{it?'Pacchetti normali':'Standard packs'}</button>
   {all.some(p=>p.kind==='dedicated')&&<button className="jade-key" aria-pressed={isDedicated} onClick={()=>{const packs=all.filter(p=>p.kind==='dedicated');pick(packs.find(p=>p.rarity===r)||packs[0]);}}>{it?'Combo e Combinate':'Combo and linked pairs'}</button>}
  </nav>
  <div className="rack" data-dedicated={isDedicated} ref={rack}>{visible.map(pack=>
   <button key={pack.id} data-pack={pack.id} aria-pressed={chosen.id===pack.id} onClick={()=>pick(pack)}>
    <Foil market={market} label={label} rarity={pack.rarity} mixed={pack.kind==='mixed'} packType={pack.type}/><span>{title(pack)}</span>
   </button>)}</div>
  <div className="offer">
   <div key={chosen.id} ref={sample}><Foil market={market} label={label} rarity={chosen.rarity} mixed={chosen.kind==='mixed'} packType={chosen.type}/></div>
   <div><h3>{title(chosen)}</h3>
    <p>{grouped(chosen.slots).map(([k,n])=>n+' × '+label(k)).join(' + ')}</p>
    <small>{isDedicated?(chosen.type==='combo'?(it?'1 Combo da scoprire':'1 surprise Combo'):(it?'Coppia completa garantita · 2 carte da scoprire':'Guaranteed complete pair · 2 surprise cards')):t.draw}{chosen.dailyLimit&&' · '+t.daily}</small>
    <button className="jade-key buy-pack" disabled={!q.ok} onClick={()=>buy(chosen)}>{q.ok?t.open+' · '+cash(price(chosen)):min>level?t.unlock+' '+min:exhausted?t.limit:q.reason.includes('Crediti')?t.low+' · '+cash(price(chosen)):t.empty}</button>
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
   e.stopPropagation();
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

function CaseOpening({market,pack,step,t,label,show,finish,name}){
 const {cards,stage,turned}=pack;
 const definition=pack.kind==='exchange'?{rarity:pack.rarity}:approvedShopPackDefinition(pack.id);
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
   loaded(root.querySelectorAll('.stall-face[data-ready=true]').length===cards.length);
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
 const hint=!opened?t.seal:!revealed?t.slide:!ready?t.loading:count===cards.length?t.view:t.turn;
 return <div className="unboxing" data-single={cards.length===1} data-pair={cards.length===2} style={{'--back':'url('+import.meta.env.BASE_URL+'assets/deck-backs/neutral_starter.png)'}} data-stage={stage} data-ready={ready}>
  {(!revealed||motion==='cards')&&<div className="slipcase" data-away={revealed} onAnimationEnd={e=>{if(e.animationName==='pack-away')animate(null)}} data-rank={rank(definition.rarity)}>
   <div className="inner-tray"><div className="case-back"/>
    {opened&&!revealed&&<Pull label={t.slide} finish={()=>advance('cards')}/>}
   </div>
   <Foil market={market} rarity={definition.rarity} mixed={definition.kind==='mixed'} label={label} packType={definition.type}/>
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
    <span>{hint}{revealed?' · '+count+'/'+cards.length:''}</span>}
   {count===cards.length&&<button className="jade-key finish-case" onClick={()=>{if(performance.now()>=guard.current)finish()}}>{t.done}</button>}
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
const ASPECT=1983/793,centers=[.16,.392,.632,.858];
const stations=['decks','packs','singles','swap'];
function MarketWalk({position,move,page,open,title,t,r,label,level,pending,market}){
 const route=useRef(null),swipe=useRef(null),ignore=useRef(0);
 const [size,measure]=useState([390,700]);
 React.useLayoutEffect(()=>{
  const node=route.current;
  const fit=()=>measure([node.clientWidth,node.clientHeight]);
  const watch=new ResizeObserver(fit);watch.observe(node);fit();
  return ()=>watch.disconnect();
 },[]);
 const [width,height]=size;
 const span=Math.max(width*1.75,height*ASPECT);
 const center=i=>Math.max(width-span,Math.min(0,width/2-span*centers[i]));
 const offset=center(position);
 function down(e){
  if(!e.isPrimary||e.button!==0||page)return;
  const rail=route.current.firstChild;
  const x=new DOMMatrix(getComputedStyle(rail).transform).m41;
  swipe.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:x,rail,travel:0};
  rail.style.transition='none';
  rail.style.transform='translateX('+x+'px)';
  e.target.setPointerCapture(e.pointerId);
 }
 function slide(e){
  const g=swipe.current;
  if(!g||e.pointerId!==g.id)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.axis&&Math.hypot(dx,dy)>7)g.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
  if(g.axis!=='x')return;
  g.travel=dx;
  const x=Math.min(0,Math.max(width-span,g.start+dx));
  g.rail.style.transform='translateX('+x+'px)';
 }
 function end(e,cancel=false){
  const g=swipe.current;
  if(!g||e.pointerId!==g.id)return;
  if(!cancel)slide(e);
  swipe.current=null;
  g.rail.style.removeProperty('transition');
  g.rail.style.removeProperty('transform');
  if(g.axis)ignore.current=performance.now()+260;
  if(!cancel&&Math.abs(g.travel)>Math.min(64,width*.13))move(Math.min(3,Math.max(0,position-Math.sign(g.travel))));
 }
 const display=approvedShopDecks(market).filter(d=>d.rarityCap===r);
 return <div className="market-walk" ref={route} role="group" aria-label={t.pan} inert={!!page} data-stop={stations[position]}
  onPointerDown={down} onPointerMove={slide} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}
  onKeyDown={e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();
    const i=Math.min(3,Math.max(0,position+(e.key==='ArrowRight'?1:-1)));
    move(i);route.current.querySelectorAll('[data-stall]')[i].focus({preventScroll:true});
   }
  }}>
  <div className="market-rail" style={{width:span,height:span/ASPECT,'--offset':offset+'px'}}>
   <div className="market-world" style={{transformOrigin:centers[position]*100+'% 55%'}}>
    <img draggable="false" src={market?.panorama??shopBackdrop} alt=""/>
    {stations.map((id,i)=><button type="button" key={id} tabIndex={position===i?0:-1} data-stall={id} aria-label={title[id]}
     onClick={e=>{
      if(e.detail&&performance.now()<ignore.current)return;
      move(i);open(id,e);
     }}>
     {id==='packs'&&[0,1].map(row=><span className="shelf" key={row}>
      {Array.from({length:8},(_,j)=><Foil market={market} key={j} label={label} rarity={SHIP_RARITIES[(row*2+Math.floor(j/2))%(rank(r)+1)]}/>)}
     </span>)}
     {id==='decks'&&<span className="glass-stock">{display.map(d=><span className="deck-spine" key={d.id}><Face id={d.cards[0]} eager/></span>)}</span>}
     {id==='singles'&&<span className="glass-stock">{(market?approvedOrdinaryPackPool('Comune',market).slice(0,5):['energy-ionic','counter-d01-c','energy-void','energy-mineral','energy-cryogenic']).map(x=><Face key={x} id={x} eager/>)}</span>}
     {id==='swap'&&<i data-active={level===cap}/>}
    </button>)}
   </div>
  </div>
  <div className="station-caption" aria-live="polite">
   <strong>{pending&&stations[position]===(pending.kind==='exchange'?'swap':'packs')?t.resume:title[stations[position]]}{position===3&&level<cap?' · '+t.unlock+' '+cap:''}</strong>
   <span>{position>0?'‹  ':''}{t.pan}{position<3?'  ›':''}</span>
   {market?<small>Prodotti dalla centrale locale</small>:shopTrial&&<small>{t.prices}</small>}
  </div>
 </div>
}

function ExchangeUnit({market,rarity,filter,level,inputs,select,exchange,eligible,spare,required,needed,label,name,t,pending,step}){
 const [feeding,feed]=useState(null);
 const mouth=useRef(null),flight=useRef(null),busy=useRef(false);
 const ready=level===cap;
 const prize=pending?.kind==='exchange';
 const recipe=Object.entries(recipes[rarity]).map(([k,n])=>n+' '+label(k)).join(' + ');
 function insert(id,e){
  if(busy.current||!required||spare(id)<1||pending)return;
  busy.current=true;
  const b=e.currentTarget.getBoundingClientRect(),m=mouth.current.getBoundingClientRect();
  feed({id,x:b.left+b.width/2-m.left-m.width/2,y:b.top-m.top});
 }
 React.useLayoutEffect(()=>{
  if(!feeding)return;
  let live=true;
  const {x,y,id}=feeding;
  const animation=flight.current.animate([
   {transform:'translate(calc(-50% + '+x+'px),'+y+'px) rotate(-6deg)'},
   {transform:'translate(-50%,5%)',offset:.52},
   {transform:'translate(-50%,-102%)'}
  ],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:700,easing:'ease-in-out',fill:'forwards'});
  animation.finished.then(()=>{
   if(live){select(prev=>[...prev,id]);feed(null);busy.current=false}
  },()=>{});
  return ()=>{live=false;animation.cancel()};
 },[feeding]);
 return <section className="exchange-unit">
  {!prize&&<div className="dial" aria-label={t.exchange}>{SHIP_RARITIES.map(k=>
    <button key={k} disabled={!!feeding} aria-pressed={rarity===k} onClick={()=>{select([]);filter(k)}}>{label(k)}</button>
  )}</div>}
  <div className="press-body">
   <div className="intake" ref={mouth}>{feeding&&<div className="feed-card" ref={flight}><Face id={feeding.id} eager/></div>}</div>
   {prize?<button type="button" className="collect" aria-label={t.collect} onClick={()=>step({...pending,stage:'sealed'})}><Foil market={market} label={label} rarity={pending.rarity}/></button>:
     <div className="press-lights">{needed.map((r,i)=><i key={i} data-on={i<inputs.length} title={label(r)}/>)}</div>}
  </div>
  {prize?<p>{t.collect}</p>:pending?<p>{t.resume} · {t.packs}</p>:<>
   <p>{recipe} → 1 {label(rarity)}</p>
   {!ready?<strong>{t.unlock} {cap}</strong>:<>
    {required?<><strong>{t.feed} · {label(required)} · {inputs.length}/{needed.length}</strong>
      <div className="feed-stock">{eligible.map(id=>
       <button key={id} data-input={id} disabled={!!feeding} aria-label={name(id)+' × '+spare(id)} onClick={e=>insert(id,e)}>
        <Face id={id} eager/><small>× {spare(id)}</small>
       </button>)}{!eligible.length&&<p>{t.noExtra}</p>}</div>
     </>:<button className="jade-key trade" onClick={exchange}>{t.exchange} → {label(rarity)}</button>}
    {inputs.length>0&&<button className="jade-key" disabled={!!feeding} onClick={()=>select([])}>{t.clear}</button>}
   </>}
   <small>{t.random}</small>
  </>}
 </section>
}

export function ShopTrialRoom({words:w,market}){

 const [inv,update]=useState(()=>market?readTerritoryMarket(market):readFleetInventory(shopTrial||undefined));
 const [pending,setPending]=useState(()=>receiptOf(inv,market));
 const station=pending?.kind==='exchange'?'swap':'packs';
 const [position,move]=useState(stations.indexOf(station));
 const [page,go]=useState(pending?station:''),[rarity,filter]=useState('Comune'),[query,search]=useState('');
 const [inspect,show]=useState(null),[deck,pick]=useState(null),[slot,target]=useState(0);
 const [reward,reveal]=useState(null),[inputs,select]=useState([]),[message,tell]=useState('');
 const [confirm,ask]=useState(false);
 const lock=useRef(false),scroll=useRef(null),returnTo=useRef(null);
 const t={...shopWords(w.lang),...(market?{credits:'crediti centrale '+market.label,low:'Crediti della centrale insufficienti'}:{})},view=approvedVillageView(inv),level=view.shopLevel,r=view.shopRarity;
 const [packChoice,choosePack]=useState(()=>approvedShopPacksForMarket(market).find(p=>p.id===pending?.id)||APPROVED_SHOP_PACKS[rank(r)]);
 const title={...t,swap:w.shopLevels[4]};
 const language=w.lang==='it'?'it':'en';
 const label=x=>w.shopLevels[rank(x)],name=id=>localizedCardText(catalog[id],language)?.name||cardTextName(catalog[id])||id;
 const cash=n=>n+' '+t.credits;
 const allowed=SHIP_RARITIES;
 const opening=page===station&&pending&&pending.stage!=='dispensed';
 useEffect(()=>{
  let timer;
  function refresh(){
   clearTimeout(timer);
   const latest=market?readTerritoryMarket(market):readFleetInventory(shopTrial||undefined);
   if(!market)ask(false);update(latest);setPending(receiptOf(latest,market));
   const now=new Date(),tomorrow=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1);
   const end=market?Date.now()+1500:approvedVillageView(latest).village.tracks.shop.job?.readyAt;
   timer=setTimeout(refresh,Math.max(50,Math.min(end||tomorrow,tomorrow)-Date.now()+20));
  }
  refresh();
  window.addEventListener('storage',refresh);
  window.addEventListener('eclissi-shop-changed',refresh);
  return ()=>{clearTimeout(timer);window.removeEventListener('storage',refresh);window.removeEventListener('eclissi-shop-changed',refresh)};
 },[]);
 const section=page==='decks'&&deck?deck.id:page;
 useEffect(()=>{scroll.current?.scrollTo(0,0);scroll.current?.focus({preventScroll:true})},[section,inspect,reward]);
 useEffect(()=>{
  if(!page && returnTo.current) returnTo.current.closest('.market-walk')?.querySelector('[data-stall][tabindex="0"]')?.focus({preventScroll:true});
 },[page]);
 function back(){
  tell('');ask(false);
  if(inspect){show(null);return;}
  if(reward){reveal(null);return;}
  if(deck){pick(null);return;}
  go('');select([]);search('');filter('Comune');
 }
 function open(key,e){returnTo.current=e.currentTarget;go(key)}
 // Quotes are only for display. Re-read, re-price and commit once under the
 // same lock for every Home market tab. A stale gesture never advances a draw.
 async function transact(action){
  if(lock.current)return;
  lock.current=true;
  const apply=()=>{
   if(market){
    const result=runTerritoryMarket(market,inv,level,action);
    if(result.inventory){update(result.inventory);setPending(receiptOf(result.inventory,market));}
    tell(result.notice||'');if(result.clear)select([]);if(result.single){show(null);reveal([{id:result.single,fresh:!inv.owned[result.single]}]);}ask(false);return;
   }
   const store=shopTrial||window.localStorage;
   const raw=store.getItem(FLEET_INVENTORY_KEY);
   if(raw!==null&&![2,3,4].includes(JSON.parse(raw)?.schema))throw Error('Unknown inventory');
   const source=readFleetInventory(store);
   const current=receiptOf(source);
   const village=approvedVillageView(source);
   if((source.market?.revision||0)!==(inv.market?.revision||0)||
      JSON.stringify(current)!==JSON.stringify(pending)||village.shopLevel!==level){
    update(source);setPending(current);ask(false);select([]);tell(t.changed);return;
   }
   const result=action(source,village,current);
   if(!result?.ok){ask(false);update(source);tell(result?.notice||t.blocked);return}
   if(store.getItem(FLEET_INVENTORY_KEY)!==raw){tell(t.changed);return}
   const pack=result.packState===undefined?current:result.packState;
   let next;
   if(shopTrial){
    next=persist(result.inventory,pack);
   }else{
    const revision=(source.market?.revision||0)+1;
    const snapshot=normalizeFleetInventory({...result.inventory,market:{revision,pack}});
    if(!snapshot.market||!!snapshot.market.pack!==!!pack)throw Error('Invalid receipt');
    next=writeFleetInventory(snapshot,store);
    window.dispatchEvent(new Event('eclissi-shop-changed'));
   }
   update(next);setPending(receiptOf(next));tell(result.notice||'');
   if(result.clear)select([]);
   if(result.single){
    show(null);reveal([{id:result.single,fresh:!source.owned[result.single]}]);
   }
   ask(false);
  };
  try{
   if(!shopTrial&&navigator.locks)await navigator.locks.request(FLEET_INVENTORY_KEY,apply);
   else apply();
  }catch{tell(t.session)}
  finally{lock.current=false}
 }
 function buyCard(){
  transact((source,village)=>{
   const result=quoteApprovedSingleCard(source,inspect,village.shopRarity,market);
   if(result.price!==single.price||source.owned[inspect]!==inv.owned[inspect])return {notice:t.changed};
   return {...result,single:inspect};
  });
 }
 function buyDeck(){
  transact((source,village)=>{
   const result=quoteApprovedShopDeck(source,deck.id,village.shopRarity,market);
   if(!quote.ok||!quote.missingCount||result.price!==quote.price||result.missingCount!==quote.missingCount||
      deck.cards.some(id=>source.owned[id]!==inv.owned[id]))return {notice:t.changed};
   return result.ok?{...result,notice:t.done}:result;
  });
 }
 function packBuy(pack){
  transact((source,village,current)=>{
   if(current)return;
   const result=purchaseApprovedShopPack(source,pack.id,village.shopRarity,undefined,undefined,market);
   if(!result.ok)return result;
   const prior={...source.owned};
   const cards=result.cards.map(id=>{const fresh=!prior[id];prior[id]=(prior[id]||0)+1;return {id,fresh}});
   return {...result,packState:{id:pack.id,cards,stage:'sealed',turned:[]}};
  });
 }
 function step(next){
  transact((source,village,current)=>current&&{ok:true,inventory:source,packState:next});
 }
 function prepare(){
  const slotCards=view.village.savedDecks[slot];
  if(!confirm&&slotCards?.length){ask(true);return}
  transact((source,village)=>{
   if(JSON.stringify(village.village.savedDecks[slot])!==JSON.stringify(slotCards))return {notice:t.changed};
   const offer=quoteApprovedShopDeck(source,deck.id,village.shopRarity,market);
   if(!offer.ok||offer.missingCount)return;
   const saved=saveApprovedDeckSlot(source,slot,deck.cards);
   return saved.ok?{...saved,notice:t.saved+' · '+(slot+1)}:saved;
  });
 }
 function exchange(){
  transact((source,village,current)=>{
   if(current||grouped(inputs).some(([id,count])=>exchangeable(source,id)<count))return;
   const result=exchangeApprovedDuplicateCards(source,rarity,inputs,{shopLevel:village.shopLevel,rewardPolicy:'any',market});
   if(!result.ok)return result;
   const id=result.rewardId;
   return {...result,clear:true,packState:{kind:'exchange',rarity,cards:[{id,fresh:!source.owned[id]}],stage:'dispensed',turned:[]}};
  });
 }

 function grid(ids,caption){
  return <CardGrid key={rarity+query} ids={ids} name={name} t={t} choose={show} caption={caption}/>;
 }
 const role=d=>t[d.style==='assault'?'attack':d.style];
 const quote=deck&&quoteApprovedShopDeck(inv,deck.id,r,market);
 const ids=page==='singles'?approvedOrdinarySinglePool(rarity,market):[];
 const single=inspect&&quoteApprovedSingleCard(inv,inspect,r,market);
 const needed=Object.entries(recipes[rarity]).flatMap(([key,n])=>Array(n).fill(key));
 const required=needed[inputs.length];
 const spare=id=>exchangeable(inv,id)-inputs.filter(k=>k===id).length;
 const eligible=required?Object.keys(inv.owned).filter(id=>catalog[id]?.rarita===required&&spare(id)>0):[];
 const raritySelect=<select aria-label={w.shop} value={rarity} onChange={e=>{filter(e.target.value);select([]);search('')}}>{allowed.map(k=><option value={k} key={k}>{label(k)}</option>)}</select>;

 return <CardLanguage.Provider value={language}><section data-page={page} className="market-room" lang={w.lang} onKeyDown={e=>{if(page&&e.key==='Escape'){e.stopPropagation();back()}}}>
  <MarketWalk {...{position,move,page,open,title,t,r,label,level,pending,market}}/>
  <header><b>{w.shop} · {level}/{cap}</b><span>{shopTrial?t.test+' · ':''}{cash(inv.credits)}</span></header>
  {page&&<div ref={scroll} tabIndex={-1} className="ledger" data-layout={inspect?'inspect':reward||opening?'opening':page}>
   <header><button className="jade-key" onClick={back}>{inspect||deck||reward?t.back:t.counter}</button><h2>{reward?t.result:title[page]}</h2></header>
   <div role="status">{message}</div>
   {inspect?<div className="inspect">
    <Face key={inspect} id={inspect} full/>
    <h3>{name(inspect)}</h3><p>{localizedCardText(catalog[inspect],language)?.description||cardTextDescription(catalog[inspect],describeEffect(catalog[inspect],1))}</p><p>{label(catalog[inspect].rarita)} · {t.count} {inv.owned[inspect]||0}</p>
    {page==='singles'&&<button className="jade-key purchase" disabled={!single.ok} onClick={buyCard}>{single.ok?t.buy+' · '+cash(single.price):rank(catalog[inspect].rarita)>=level?t.unlock+' '+(rank(catalog[inspect].rarita)+1):single.reason.includes('Crediti')?t.low:t.empty}</button>}
   </div>:reward?<Opening {...{reward,name,t,show,back}}/>:
    opening?<CaseOpening pack={pending} {...{step,t,label,show,name,market}} finish={()=>step(null)}/>:
    page==='packs'&&pending?<button className="jade-key" onClick={()=>{move(3);go('swap')}}>{t.resume} · {title.swap}</button>:page==='packs'?<PackTable {...{inv,r,level,t,label,cash,market}} buy={packBuy} chosen={packChoice} pick={choosePack} language={language}/>:page==='singles'?<>
    {page==='singles'&&raritySelect}<input type="search" aria-label={t.filter} placeholder={t.filter} value={query} onChange={e=>search(e.target.value)}/>
    {grid(ids.filter(id=>name(id).toLowerCase().includes(query.trim().toLowerCase())),id=>(page==='singles'?cash(market?.price(NEXT_CARD_COSTS[rarity])??NEXT_CARD_COSTS[rarity])+' · ':'')+t.count+' '+(inv.owned[id]||0))}
   </>:page==='decks'?deck?<>
    <h3>{role(deck)} · {label(deck.rarityCap)} · {deck.cards.length} {t.cards}</h3>
    <p>{t.missing} · {quote.missingCount}</p>
    {quote.missingCount?<button className="jade-key deck-buy" disabled={!quote.ok} onClick={buyDeck}>{quote.ok?t.buy:t.low} · {cash(quote.price)}</button>:
     <><select value={slot} aria-label={t.slot} onChange={e=>{target(+e.target.value);ask(false)}}>{Array.from({length:view.deckSlots},(_,i)=><option key={i} value={i}>{t.slot} {i+1}</option>)}</select>
      {confirm?<><p>{t.replace}</p><button className="jade-key overwrite" onClick={prepare}>{w.enter} · {t.prepare}</button><button className="jade-key" onClick={()=>ask(false)}>{w.close}</button></>:<button className="jade-key prepare" onClick={prepare}>{t.prepare}</button>}</>}
    {grid(grouped(deck.cards).map(([id])=>id),id=>'× '+deck.cards.filter(x=>x===id).length+' · '+t.count+' '+(inv.owned[id]||0))}
   </>:<>
    {view.activeDeck?.length>0&&<details><summary>{t.slot} {view.village.activeDeckSlot+1} · {view.activeDeck.length} {t.cards}</summary>{grid(view.activeDeck,()=>t.view)}</details>}
    <p>{t.only} · {t.deckNote}</p>
    <div className="deck-display">{approvedShopDecks(market).map(d=>
     <button type="button" key={d.id} data-deck={d.id} disabled={rank(d.rarityCap)>=level} onClick={()=>pick(d)}>
      <span className="deck-spine"><Face id={d.cards[0]}/></span>
      <strong>{role(d)} · {label(d.rarityCap)}</strong>
      <small>{rank(d.rarityCap)>=level?t.unlock+' '+(rank(d.rarityCap)+1):t.view+' · '+d.cards.length+' '+t.cards}</small>
     </button>)}</div>
   </>:page==='swap'?<ExchangeUnit {...{rarity,filter,level,inputs,select,exchange,eligible,spare,required,needed,label,name,t,pending,step,market}}/>:null}
  </div>}
 </section></CardLanguage.Provider>;
}
