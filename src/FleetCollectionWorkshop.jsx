import {systemCardPaused} from './fleetNext/newCardRegistry.js';
import {FullBleedLocale} from './FullBleedCard.jsx';
import {fullBleedArt,fullBleedFields} from './legendaryFronts.js';
import {approvedVillageView} from './overhaul/villageProgression.js';
import FusionPreparationPanel from './overhaul/FusionPreparationPanel.jsx';
import {characters} from './fleetNext/launchCharacters.js';
import {CharacterZoom,PriorityList} from './CharacterControls.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {GENERAL_CARDS,BOSS_CARDS,SHIP_CONFIGS,NEXT_COMMON_CARDS,APPROVED_STRATEGY_CARDS,ALL_COUNTER_CARDS,ENERGY_CARDS,
 cardDisplayFacePath as cardFacePath,card,cardCopyLimit,FUSION_SHIP_CARDS,FUSION_DENIAL_TRAPS,DISCARD_WEAPONS,TEMP_SUPPORT_WEAPONS,SIPHON_ATTACKS,ELEMENTAL_TERRAIN_CARDS,ELEMENTAL_TERRAIN_BY_ID} from './fleetNext/rules.js';
import {readNextDeckSelection,saveNextDeckSelection,buildNextBaseDeck,buyNextCommonCard,saveApprovedDeckSlot,selectApprovedDeckSlot,
 NEXT_CARD_COSTS,NEXT_TEMP_WEAPON_IDS,NEXT_WEAPON_COLLECTION_CARDS,NEXT_STANDALONE_COMBO_COLLECTION_CARDS,NEXT_ROBOT_COMBO_COLLECTION_CARDS,NEXT_NEW_WEAPON_BY_ID,
 MAX_WEAPON_INVENTORY_COPIES} from './fleetNext/nextDeckLoadout.js';
import {describeEffect,SIMPLE_RULES} from './fleetNext/simpleEffects.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {readShipCollection} from './shipCollection.js';
import WeaponSalvoCardMarks from './WeaponSalvoCardMarks.jsx';
import {cardTextName,cardTextDescription} from './cardTextPresentation.js';
import {useCardTextLocale} from './CardTextLayer.jsx';
import {FLEET_ELEMENTS} from './fleetNext/elementalAffinities.js';
import {ROBOT_ATTACK_ICON,robotAttackPreviewPath} from './robotAttackArt.js';
import {cardVisualFamily,cardCategoryColor,cardCategoryLabel} from './fleetNext/cardCategory.js';
import {readFleetInventory,writeFleetInventory} from './fleetNext/collection.js';
const box={padding:'9px',background:'#071a2de9',border:'1px solid #36678c',borderRadius:'8px',color:'#e3f2ff'};
const btn={background:'#17496b',color:'white',border:'1px solid #79a9c9',borderRadius:'6px',padding:'7px 9px',fontSize:'11px',fontWeight:700};
const small={fontSize:'11px',color:'#a4c7dd'};
const collectionCategory=(c,oldLabel)=>cardCategoryColor(c)?cardCategoryLabel(c):oldLabel;
const locale=n=>Number(n||0).toLocaleString('it-IT');
// La plancia e lo stile grafico delle carte non cambiano.
// Fronte ufficiale del catalogo, identico in Shop, mazzi ed arena.
function FleetCardArt({id,name,grade=1,large=false}){
 name=cardTextName(WEAPON_NEAR_FINAL_BY_ID[id]||card(id))||name;
 const width=large?114:38;
 if(characters[id])return <CharacterZoom id={id} width={width}/>;
 const illustrated=fullBleedArt(id);
 const front=illustrated||cardFacePath(id,grade),preview=!illustrated&&robotAttackPreviewPath(id);
 if(!front){
  const definition=WEAPON_NEAR_FINAL_BY_ID[id]||card(id),text=definition?cardTextDescription(definition,describeEffect(definition,grade)):name;
  return <div role="img" aria-label={'Carta '+name+' · '+text}
   style={{width,minHeight:width*1.5,aspectRatio:'2 / 3',flexShrink:0,boxSizing:'border-box',
    padding:large?9:3,border:'2px solid '+(cardCategoryColor(definition)||'#ffb24d'),
    borderRadius:6,background:'linear-gradient(145deg,#19354c,#08121f)',
    color:'#f3f9ff',display:'flex',flexDirection:'column',justifyContent:'space-between',
    margin:large?'0 auto 7px':undefined,overflow:'hidden'}}>
    <strong style={{fontSize:large?12:7,lineHeight:1.2}}>{name}</strong>
    <span aria-hidden="true" style={{fontSize:large?28:17,textAlign:'center'}}>
     {cardVisualFamily(definition)==='weapon'?<img src={ROBOT_ATTACK_ICON} width={large?36:20} alt=""/>:definition?.visualSymbol|| (definition?.effectSpec?.type==='fusion'?'⟐':definition?.effectSpec?.type==='bypass'?'➶':'⬡')}</span>
    {large&&<span style={{fontSize:9,lineHeight:1.3}}>{text}</span>}
   </div>;
 }
 return <span className="weapon-salvo-gallery" style={{width,margin:large?'0 auto 7px':undefined}}><img src={front}
   srcSet={preview?preview+' 768w, '+front+' 3072w':undefined} sizes={preview?width+'px':undefined}
  width={width} height={width*1.5} loading="lazy" decoding="async"
  alt={'Carta '+name} style={{width,aspectRatio:'2 / 3',height:'auto',display:'block',
   objectFit:'contain',flexShrink:0}}/><WeaponSalvoCardMarks cardId={id}/></span>;
}


export default function FleetCollectionWorkshop({initialTab='generic',approvedCampaign=false,approvedMotherId=null}){
 const textLocale=useCardTextLocale();
 const language=React.useContext(FullBleedLocale)??textLocale;
 const allowed=['generic','characters','boss'];
 const [inventory,setInventory]=useState(()=>readFleetInventory());
 const [selectedDeck,setSelectedDeck]=useState(()=>approvedCampaign?(approvedVillageView(readFleetInventory()).activeDeck||[]):readNextDeckSelection());
 const [tab,setTab]=useState(allowed.includes(initialTab)?initialTab:'generic');
 const [notice,setNotice]=useState('');
 const [motherId,setMotherId]=useState(()=>approvedMotherId||readFleetInventory().equippedMother);
 const [terrainElement,setTerrainElement]=useState('plasma');
 const [terrainRarity,setTerrainRarity]=useState('Comune');
 const [energyElement,setEnergyElement]=useState('ionic');
 const [energyRarity,setEnergyRarity]=useState('Comune');
 const [weaponElement,setWeaponElement]=useState('ionic');
 const [weaponRarity,setWeaponRarity]=useState('Comune');
 useEffect(()=>{
  const refresh=()=>{const fresh=readFleetInventory();setInventory(fresh);if(approvedCampaign)setSelectedDeck(approvedVillageView(fresh).activeDeck||[]);};
  window.addEventListener('eclissi-shop-changed',refresh);
  return ()=>window.removeEventListener('eclissi-shop-changed',refresh);
 },[approvedCampaign]);
 const ownedShips=useMemo(()=>{try{return readShipCollection().cards||[];}catch{return [];}},[]);
 const shipOptions=ownedShips.length?ownedShips:[{shipId:motherId,level:1}];
 const motherOwned=shipOptions.find(s=>s.shipId===motherId)||shipOptions[0];
 const activeMother=approvedMotherId||motherOwned.shipId,motherLevel=motherOwned.level||1;
 const villageView=approvedCampaign?approvedVillageView(inventory):null;
 const selectableSystems=NEXT_COMMON_CARDS.filter(c=>!systemCardPaused(c.id));
 const deckInfo=buildNextBaseDeck(inventory,activeMother,motherLevel,selectedDeck);
 const extraCards=[...NEXT_TEMP_WEAPON_IDS.map(card).filter(Boolean),...Object.values(GENERAL_CARDS),...Object.values(BOSS_CARDS)];
 function buyCommon(id){
  const purchase=buyNextCommonCard(inventory,id);
  if(!purchase.ok){setNotice(purchase.reason);return;}
  try{
   setInventory(writeFleetInventory(purchase.inventory));
   window.dispatchEvent(new Event('eclissi-shop-changed'));
   setNotice('Carta acquistata. Ora puoi aggiungerla al mazzo.');
  }catch(e){setNotice('Acquisto non salvato: '+(e?.message||'Errore'));}
 }
 function editDeck(id,add){
  const current=[...deckInfo.baseDeck];
  if(add)current.push(id);
  else {
   const index=current.lastIndexOf(id);
   if(index<0)return;
   current.splice(index,1);
  }
  if(approvedCampaign){
   const result=saveApprovedDeckSlot(readFleetInventory(),villageView.village.activeDeckSlot,current);
   if(!result.ok){setNotice(result.reason);return;}
   try{setInventory(writeFleetInventory(result.inventory));setSelectedDeck(current);window.dispatchEvent(new Event('eclissi-shop-changed'));}catch(e){setNotice(e.message);return;}
  }else{
   const result=saveNextDeckSelection(inventory,activeMother,motherLevel,current);
   if(!result.ok){setNotice(result.reason);return;}
   setSelectedDeck(result.deck);
  }
  setNotice('Nuovo mazzo salvato · '+current.length+'/40');
 }
 function genericCardTile(c){
  const owned=inventory.owned[c.id]||0,equipped=deckInfo.baseDeck.filter(id=>id===c.id).length;
  const print=fullBleedFields(c.id,language);
  const copies=Math.min(owned,cardCopyLimit(c.id));
  const isElementalTerrain=Object.hasOwn(ELEMENTAL_TERRAIN_BY_ID,c.id);
  const isEnergy=c.effectSpec?.type==='energy';
  const isWeapon=!!NEXT_NEW_WEAPON_BY_ID[c.id];
  const maxOwned=isWeapon?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(c.id);
  const price=c.standaloneCombo||c.comboPairId||c.id==='fusion-ship-universal'||isEnergy&&c.rarita!=='Comune'?null:
   ([...Object.values(GENERAL_CARDS),...NEXT_COMMON_CARDS,...APPROVED_STRATEGY_CARDS,...ENERGY_CARDS,...FUSION_SHIP_CARDS,...ALL_COUNTER_CARDS].some(def=>def.id===c.id)||NEXT_NEW_WEAPON_BY_ID[c.id])?NEXT_CARD_COSTS[c.rarita]:null;
  return <div key={c.id} style={box}>
   <FleetCardArt id={c.id} name={print?.name||c.nome||c.name} large/>
   <strong>{print?.name||cardTextName(c)}</strong>
   <div style={small}>{c.rarita||'Comune'} · {collectionCategory(c,c.sottotipo||c.category||c.kind)}{isEnergy?' · '+c.charges+' '+(c.charges===1?'carica':'cariche'):''}</div>
   <p style={small}>{print?.description||cardTextDescription(WEAPON_NEAR_FINAL_BY_ID[c.id]||c,describeEffect(WEAPON_NEAR_FINAL_BY_ID[c.id]||c))}</p>
   <p style={small}>Possedute: {owned} · Nel mazzo: {equipped} · Limite mazzo: {cardCopyLimit(c.id)}{isWeapon?' · Limite inventario: '+maxOwned:''}</p>
   <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
    <button style={btn} disabled={equipped>=copies||deckInfo.baseDeck.length>=deckInfo.capacity}
      onClick={()=>editDeck(c.id,true)}>AGGIUNGI</button>
    <button style={btn} disabled={!equipped} onClick={()=>editDeck(c.id,false)}>RIMUOVI</button>
    {!approvedCampaign&&price!=null&&<button style={btn} onClick={()=>buyCommon(c.id)}
      disabled={owned>=maxOwned||inventory.credits<price}>
      ACQUISTA · {locale(price)} ✦</button>}
   </div>
  </div>;
 }
 return <div style={{...box,display:'flex',flexDirection:'column',gap:'9px',minHeight:'310px',fontSize:'12px'}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:7,flexWrap:'wrap'}}>
   <div><strong style={{fontSize:14}}>CARTE DELLA FLOTTA</strong>
    <div style={small}>{Object.keys(GENERAL_CARDS).length} Personaggi generali · {Object.keys(BOSS_CARDS).length} Boss</div></div>
   <strong style={{color:'#ffe394'}}>✦ {locale(inventory.credits)} Crediti Stellari</strong>
  </div>
  <p style={small}>Il mazzo contiene fino a 40 carte scelte dalla collezione.</p>
  <details style={small}><summary style={{cursor:'pointer',color:'#d5ecff'}}>Come si leggono gli effetti</summary>
   <ul style={{paddingLeft:18,lineHeight:1.45}}>{SIMPLE_RULES.map(rule=><li key={rule}>{rule}</li>)}</ul></details>
  <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
   {[['generic','Mazzo · Carte'],['characters','Personaggi'],['boss','Personaggi Boss']].map(([id,label])=>
    <button key={id} style={{...btn,background:tab===id?'#236d9a':'#122e4a'}}
     onClick={()=>{setTab(id);setNotice('');}}>{label}</button>)}
  </div>
  {notice&&<div role="status" style={{...small,color:'#ffe1a7'}}>{notice}</div>}
  {tab==='generic'&&<>
   <p style={small}><strong>NUOVO MAZZO · {deckInfo.total}/40</strong> — {deckInfo.baseDeck.length}/{deckInfo.capacity} carte scelte dalla collezione. Le copie equipaggiate si pescano normalmente. Prezzi provvisori, il bilanciamento arriverà dopo.</p>
   {approvedCampaign?<div aria-label="Slot mazzi salvati">{Array.from({length:villageView.deckSlots},(_,slot)=><button type="button" key={slot} style={btn} aria-pressed={villageView.village.activeDeckSlot===slot} onClick={()=>{const result=selectApprovedDeckSlot(readFleetInventory(),slot);if(result.ok){const saved=writeFleetInventory(result.inventory);setInventory(saved);setSelectedDeck(approvedVillageView(saved).activeDeck||[]);}}}>Mazzo {slot+1}</button>)}</div>:<label style={small}>Macchina madre:
    <select style={{...box,marginLeft:6}} value={activeMother} onChange={e=>setMotherId(e.target.value)}>
     {shipOptions.map(s=><option key={s.shipId} value={s.shipId}>{SHIP_CONFIGS[s.shipId]?.name||s.shipId} · L{s.level||1}</option>)}
    </select>
   </label>}
   {deckInfo.discarded.some(systemCardPaused)?<p role='status' style={small}>Sabotaggio Generatore sospeso. Le copie restano tue. Completa il mazzo con altre carte. La prima modifica salverà il mazzo senza le carte sospese.</p>:deckInfo.discarded.length>0&&<p style={{...small,color:'#ffe19e'}}>Alcune carte non sono più disponibili per questa Macchina Madre o superano il limite. Il mazzo utilizzato sarà ridotto automaticamente.</p>}
   <h3 style={{fontSize:13}}>120 Carte Terreno elementali · 30 modelli e 4 rarità</h3>
   <p style={small}>Tre tipologie per elemento: offensivo, difensivo, equilibrato.
    Bonus continui per entrambe le flotte fino alla sostituzione del Terreno o al suo annullamento.
    Le carte sono selezionabili nel mazzo se possedute; acquisizione e prezzi verranno progettati successivamente.</p>
   <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
    <label style={small}>Elemento:
     <select aria-label="Elemento del Terreno" style={{...box,marginLeft:5}}
      value={terrainElement} onChange={e=>setTerrainElement(e.target.value)}>
      {[...new Map(ELEMENTAL_TERRAIN_CARDS.map(c=>[c.elementId,c.elementName]))].map(([id,name])=>
       <option key={id} value={id}>{name}</option>)}
     </select>
    </label>
    <label style={small}>Rarità:
     <select aria-label="Rarità del Terreno" style={{...box,marginLeft:5}}
      value={terrainRarity} onChange={e=>setTerrainRarity(e.target.value)}>
      {['Comune','Rara','Epica','Leggendaria'].map(r=><option key={r} value={r}>{r}</option>)}
     </select>
    </label>
   </div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {ELEMENTAL_TERRAIN_CARDS.filter(c=>c.elementId===terrainElement&&c.rarita===terrainRarity)
     .map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>40 Carte Energia · 10 elementi e 4 rarità</h3>
   <p style={small}>Comune: 1 carica · Rara: 2 · Epica: 3 · Leggendaria: 4. Le carte restano fisicamente nella stessa pila senza limite fino al consumo dell'ultima carica. Le rarità superiori si ottengono direttamente nei pacchetti, nello Shop o attraverso le ricompense approvate.</p>
   <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
    <label style={small}>Elemento:
     <select aria-label="Elemento dell'Energia" style={{...box,marginLeft:5}}
      value={energyElement} onChange={e=>setEnergyElement(e.target.value)}>
      {[...new Map(ENERGY_CARDS.map(c=>[c.elementId,c.name.replace('Energia ','')]))].map(([id,name])=>
       <option key={id} value={id}>{name}</option>)}
     </select>
    </label>
    <label style={small}>Rarità:
     <select aria-label="Rarità dell'Energia" style={{...box,marginLeft:5}}
      value={energyRarity} onChange={e=>setEnergyRarity(e.target.value)}>
      {['Comune','Rara','Epica','Leggendaria'].map(r=><option key={r} value={r}>{r}</option>)}
     </select>
    </label>
   </div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {ENERGY_CARDS.filter(c=>c.elementId===energyElement&&c.rarita===energyRarity).map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>{new Set(NEXT_WEAPON_COLLECTION_CARDS.map(c=>c.weaponFamilyId||c.id)).size} famiglie Robot Attack · {NEXT_WEAPON_COLLECTION_CARDS.length} carte suddivise per rarità</h3>
   <p style={small}>Comune → Rara → Epica → Leggendaria. Il tempo di attivazione
    non cresce automaticamente: gli effetti conservano la propria identita.
    Le rarità superiori si ottengono direttamente: nessuna fusione permanente di copie.</p>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:8}}>
    <label style={small}>Elemento
     <select aria-label="Elemento della carta Robot Attack" value={weaponElement}
      style={{...box,marginLeft:5}} onChange={e=>setWeaponElement(e.target.value)}>
      {[...new Map(NEXT_WEAPON_COLLECTION_CARDS.map(c=>[c.elementId,c.elementId]))].map(([id])=>
       <option key={id} value={id}>{FLEET_ELEMENTS[id]?.name||id}</option>)}
     </select>
    </label>
    <label style={small}>Rarita
     <select aria-label="Rarità della carta Robot Attack" value={weaponRarity}
      style={{...box,marginLeft:5}} onChange={e=>setWeaponRarity(e.target.value)}>
      {['Comune','Rara','Epica','Leggendaria'].map(r=><option key={r} value={r}>{r}</option>)}
     </select>
    </label>
   </div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {NEXT_WEAPON_COLLECTION_CARDS.filter(c=>c.elementId===weaponElement&&
     c.rarita===weaponRarity).map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>Robot Attack Combo · {NEXT_STANDALONE_COMBO_COLLECTION_CARDS.length} carte giocabili</h3>
   <p style={small}>Una carta, una giocata e un alloggiamento; più contributori nello stesso turno. I colpi seguono i bersagli validi e le Counter.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {NEXT_STANDALONE_COMBO_COLLECTION_CARDS.filter(c=>c.elementId===weaponElement&&c.rarita===weaponRarity).map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>Robot Attack combinate · {NEXT_ROBOT_COMBO_COLLECTION_CARDS.length} carte Epiche e Leggendarie</h3>
   <p style={small}>Due elementi per coppia. Le sinergiche attaccano anche singolarmente; le simbiotiche richiedono entrambe le carte. Pacchetto Combinata dedicato: le due carte si trovano insieme nello Shop Home per coppie miste o nello Shop del rispettivo elemento.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {NEXT_ROBOT_COMBO_COLLECTION_CARDS.filter(c=>c.elementId===weaponElement&&c.rarita===weaponRarity).map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>{selectableSystems.length} nuove carte dei sistemi e Collasso dei Due Campi</h3>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {selectableSystems.map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>Carte Strategia · {APPROVED_STRATEGY_CARDS.length} varianti numerate + {FUSION_SHIP_CARDS.length} Fusioni</h3>
   <p style={small}>33 funzioni numerate approvate (nomi provvisori).</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {APPROVED_STRATEGY_CARDS.map(genericCardTile)}
   </div>
   <h4>Fusione · una Strategia Leggendaria</h4>
   {FUSION_SHIP_CARDS.map(genericCardTile)}
   <FusionPreparationPanel inventory={inventory} deck={deckInfo.baseDeck} editDeck={editDeck}/>
   <h3 style={{fontSize:13}}>COUNTER · categoria unica</h3>
   <p style={small}>Un'unica categoria, due slot condivisi tra coperte e scoperte. Catalogo ufficiale: {ALL_COUNTER_CARDS.length} carte. Prezzi e valori soggetti al bilanciamento finale.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:7}}>
     {ALL_COUNTER_CARDS.map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>2 carte Strategia · Scarica Sifone</h3>
   <p style={small}>Epica e Leggendaria: consumano il 20% degli HP attuali di ciascun tuo supporto operativo. Con due supporti a 150 HP, ne consumano 30 per ciascuno: 60 HP in totale. Se il nemico ha due supporti e la madre, l’Epica infligge 20 HP a ciascuno; la Leggendaria 60 HP a ciascuno, prima delle Difese. Occupano uno slot Strategia solo nel turno corrente. Acquisizione e immagini da definire.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {SIPHON_ATTACKS.map(genericCardTile)}
   </div>
   <h3 style={{fontSize:13}}>Robot Attack, Personaggi e Boss posseduti</h3>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {extraCards.filter(c=>inventory.owned[c.id]>0).map(genericCardTile)}
   </div>
  </>}
  {tab==='characters'&&<>
   <PriorityList deck={deckInfo.baseDeck}/>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
   {Object.values(GENERAL_CARDS).map(genericCardTile)}
   </div></>}
  {tab==='boss'&&<>
   <p style={small}>I Personaggi Boss si ottengono solo sconfiggendo il Boss corrispondente, poi entrano automaticamente tra le carte disponibili.</p>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:7}}>
    {Object.values(BOSS_CARDS).map(c=><div key={c.id} style={box}>
     <FleetCardArt id={c.id} name={c.nome} large/><strong>{cardTextName(c)}</strong>
     <p style={small}>{cardTextDescription(c,c.effetto)}</p>
     <small style={small}>{inventory.owned[c.id]?'Ottenuto · disponibile per il mazzo':'Da ottenere sconfiggendo il Boss'}</small>
    </div>)}
   </div>
  </>}
 </div>;
}
