import React,{useState} from 'react';
import {VIRTUAL_PACKS,RARITY_PLAYER_LEVELS,buyVirtualPack,buyVirtualPrebuilt} from './progressionEconomy.js';
import {PREBUILT_DECKS,OFFICIAL_CARD_CATALOG,acquisitionFor,categoryOf} from './progressionCatalog.js';
import {cardDisplayFacePath} from '../fleetNext/rules.js';
import {cardTextName} from '../cardTextPresentation.js';
import {singleShopOffer,bossDeckShopOffer,SHOP_BOSS_DECKS,buyShopSingle,buyShopBossDeck} from './shopAcquisition.js';
import {useWorldLocale} from './worldUiLocale.js';
import './ShopScene.css';
const grades=['Comune','Rara','Epica','Leggendaria'],keys=['common','rare','epic','legendary'];
const art='/assets/authored-reward-art/';
const packEn={'common-5':'Common Resupply','rare-5':'Rare Loadout','mixed-5':'Common/Rare Squadron','epic-5':'Epic Vanguard','legendary-10':'Legendary Fleet'};
const categoryEn={Energia:'Energy',Strategia:'Strategy',Terreno:'Terrain',Personaggio:'Character',Counter:'Counter','Robot Attack':'Robot Attack'};
export default function ShopScene({inventory,state,level,readOnly,reveal,commit,onBack,initialDepartment='packs',inWorld=false}){
 const {t}=useWorldLocale(),[department,setDepartment]=useState(['packs','singles','decks'].includes(initialDepartment)?initialDepartment:'packs'),[index,setIndex]=useState(0),[query,setQuery]=useState('');
 const needle=query.trim().toLowerCase();const singles=OFFICIAL_CARD_CATALOG.filter(c=>!needle||String(cardTextName(c)||c.id).toLowerCase().includes(needle)||c.id.toLowerCase().includes(needle));
 const items=department==='packs'?VIRTUAL_PACKS:department==='decks'?[...grades.map(r=>PREBUILT_DECKS[r]),...SHOP_BOSS_DECKS]:singles;
 const item=items[Math.min(index,Math.max(0,items.length-1))],rarity=department==='singles'?item?.rarita:item?.rarity,grade=keys[grades.indexOf(rarity)]||'common';
 const gradeName=t(rarity||'',({Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'})[rarity]||'');
 const required=RARITY_PLAYER_LEVELS[rarity]||1,offer=department==='singles'?singleShopOffer(item?.id,inventory,state,level):item?.planetId?bossDeckShopOffer(item.id,inventory,state,level):null,locked=offer?!offer.ok:level<required,price=offer?.price??item?.price,canBuy=!!item&&!readOnly&&!reveal&&!locked&&inventory.credits>=price;
 const choose=id=>{setDepartment(id);setIndex(0);setQuery('');};
 const step=n=>setIndex(v=>(v+n+items.length)%items.length);
 const purchase=()=>{if(!canBuy)return;if(department==='packs')commit(buyVirtualPack(inventory,item.id,level),{mode:'purchase',title:t(item.name,packEn[item.id]||item.name),rarity:item.rarity,sourceId:item.id});else if(department==='singles')commit(buyShopSingle(inventory,state,level,item.id),{mode:'purchase',title:cardTextName(item),rarity,sourceId:item.id});else if(item.planetId)commit(buyShopBossDeck(inventory,state,level,item.id),{mode:'purchase',title:t('Mazzo boss: ','Boss deck: ')+item.name,rarity,sourceId:item.id});else commit(buyVirtualPrebuilt(inventory,item.rarity,level),{mode:'purchase',title:t('Mazzo ','Deck ')+gradeName,rarity:item.rarity,sourceId:item.id});};
 const name=department==='packs'?t(item?.name,packEn[item?.id]||item?.name):department==='decks'?(item?.planetId?t('Mazzo boss: ','Boss deck: ')+item.name:t('Mazzo ','Deck ')+gradeName):cardTextName(item);
 return <section className={'game-shop-scene '+(inWorld?'game-shop-scene--inworld':'')} data-department={department} data-item={item?.id||''} data-locked={locked} aria-label={t('Negozio','Shop')}>
 <header className="game-shop-head"><button className="game-shop-round" onClick={onBack} aria-label={inWorld?t('Torna al mercato','Return to market'):t('Torna al villaggio','Return to village')}>‹</button><h1>{inWorld?t(({packs:'Pacchetti',singles:'Carte singole',decks:'Mazzi pronti'})[department],({packs:'Packs',singles:'Single cards',decks:'Decks'})[department]):'SHOP'}</h1><span>◈ {inventory?.credits||0}</span></header>
 {!inWorld&&<nav className="game-shop-nav" aria-label={t('Reparti','Departments')}>{[['packs','Pacchetti','Packs','✧'],['singles','Carte singole','Single cards','♢'],['decks','Mazzi pronti','Decks','▱']].map(([id,it,en,icon])=><button key={id} aria-pressed={id===department} onClick={()=>choose(id)}><span>{icon}</span>{t(it,en)}</button>)}</nav>}
 <div className="game-shop-display">
 {department==='singles'&&<input className="game-shop-search" value={query} placeholder={t('Cerca una carta','Find a card')} onChange={e=>{setQuery(e.target.value);setIndex(0)}}/>}
 <div className="game-shop-object-row">
 <button className="game-shop-round" disabled={items.length<2} onClick={()=>step(-1)} aria-label={t('Precedente','Previous')}>‹</button>
 <div className={'game-shop-object '+grade+(locked?' game-shop-locked':'')}>
 {item&&department==='packs'&&<img src={art+'pack-'+grade+'-front.webp'} alt={name}/>}
 {item&&department==='decks'&&<div className="game-shop-stack">{[0,1,2].map(i=><img key={i} src={art+'deck-back-preview.webp'} alt="" style={{'--i':i}}/>)}</div>}
 {item&&department==='singles'&&<img className="game-shop-card" src={cardDisplayFacePath(item.id)} alt={name}/>}
 {locked&&<span className="game-shop-lock" aria-label={t('Bloccato','Locked')}>🔒</span>}
 </div>
 <button className="game-shop-round" disabled={items.length<2} onClick={()=>step(1)} aria-label={t('Successivo','Next')}>›</button></div>
 <div className="game-shop-details"><h2>{name||t('Nessun risultato','No result')}</h2>{item&&<><p>{department==='packs'?item.size+' '+t('carte','cards'):department==='decks'?'40 '+t('carte','cards'):gradeName+' · '+t(categoryOf(item),categoryEn[categoryOf(item)]||categoryOf(item))}</p>
 <p>{offer?t(offer.it,offer.en):locked?t('Si sblocca al livello ','Unlocks at level ')+required:'LV '+level+' · '+gradeName}</p><strong>◈ {price}</strong></>}</div>
 <div className="game-shop-pagination">{items.length?Math.min(index+1,items.length):0} / {items.length}</div>
 <button className="game-shop-buy" disabled={!canBuy} onClick={purchase}>{locked?t('Bloccato','Locked'):t('Acquista','Buy')}</button>
 {readOnly&&<small className="game-shop-preview">{t('Anteprima · nessun acquisto o salvataggio','Preview · no purchases or saves')}</small>}
 </div>
 </section>
}
