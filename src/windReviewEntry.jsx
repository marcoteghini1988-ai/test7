// Review-only entry: the real OfficialFleetBattle3D and its real combat engine,
// given a deterministic Wind hand. Nothing here changes the shipped deck.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {WEAPON_NEAR_FINAL_BY_ID,weaponAtRarity} from './fleetNext/weaponRarityEvolutions.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {WIND_WEAPON_FAMILIES} from './windWeaponSpec.js';
import {WIND_APPROVED_CARD_IDS} from './windCardText.js';
import {cardFacePath} from './fleetNext/rules.js';
import '../src/index.css';

const approvedFronts=new Set(WIND_APPROVED_CARD_IDS);
const families=Object.keys(WIND_WEAPON_FAMILIES),order=['Comune','Rara','Epica','Leggendaria'];
const variants=family=>Object.values(WEAPON_NEAR_FINAL_BY_ID).filter(c=>c.weaponFamilyId===family||c.id===family)
 .sort((a,b)=>order.indexOf(a.rarita)-order.indexOf(b.rarita));
const illustratedVariants=family=>variants(family).filter(c=>approvedFronts.has(c.id));
function makeBattle(id){
 const supports=SUPPORT_CATALOG.slice(0,2).map((s,slot)=>({supportId:s.id,instanceId:'wind-review-'+slot,slot,rarita:'Leggendaria'}));
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:supports,supportRosterB:supports,mode:'pvp',ruleset:HP_SYNC_RULESET,
  deckA:[],deckB:[],seed:251201,nowMs:Date.now(),newGeneratorCombat:true,strategicNoDeterioration:true});
 for(const side of Object.values(b.sides)){
  side.ships[0].hp=5000;side.ships[0].maxHp=5000;
  side.energyPile=Array(8).fill('energy-aerial');side.elementalCharges={aerial:8};
  side.deck=Array(20).fill('energy-aerial');
 }
 const rarity=WEAPON_NEAR_FINAL_BY_ID[id]?.rarita;
 const boom=weaponAtRarity('weapon-design-20261126-aerial-boato-cosmico',rarity)?.id||'weapon-design-20261126-aerial-boato-cosmico';
 const converter=weaponAtRarity('weapon-design-20261126-aerial-convertitore-cinetico',rarity)?.id||'weapon-design-20261126-aerial-convertitore-cinetico';
 // Keep the selected HD front and the real Boato/Convertitore pair in hand;
 // the review browser need not decode several unrelated 3072px fronts.
 b.sides.A.hand=[id,'energy-aerial','energy-aerial','energy-aerial',boom,converter,'energy-aerial'];
 if(id.includes('harmonic-pressure-harp')||id.includes('venturi-wake-shear'))
  b.sides.A.commander={id:'gen-216',source:'gen-216',untilPly:100};
 b.sides.B.hand=['weapon-base-aerial-02','weapon-base-aerial-01','energy-aerial'];
 b.sides.B.discard=['gen-216','gen-216','gen-216'];
 return b;
}
function App(){
 const [family,setFamily]=useState(families[0]),[id,setId]=useState(families[0]),[scene,setScene]=useState(0);
 const chooseFamily=f=>{setFamily(f);setId(illustratedVariants(f)[0].id);};
 const c=WEAPON_NEAR_FINAL_BY_ID[id],preview=cardFacePath(id);
 return <><aside style={{position:'fixed',left:8,top:8,zIndex:2147483647,width:205,padding:10,
   color:'#f1faff',background:'#0a1723ef',font:'12px system-ui',border:'1px solid #6fa7bd',borderRadius:8}}>
   <b>VENTO · PROVA NELLA BATTAGLIA</b><p style={{margin:'8px 0'}}>Scegli una delle dieci Robot Attack Vento e la sua evoluzione. Gioca la carta nella plancia ufficiale.</p>
  <label>Robot Attack<br/><select value={family} onChange={e=>chooseFamily(e.target.value)} style={{width:'100%'}}>
   {families.map((f,i)=><option value={f} key={f}>{i+1}. {WEAPON_NEAR_FINAL_BY_ID[f]?.name||f}</option>)}</select></label>
  <label>Rarità<br/><select value={id} onChange={e=>setId(e.target.value)} style={{width:'100%'}}>
   {illustratedVariants(family).map(v=><option key={v.id} value={v.id}>{v.rarita}</option>)}</select></label>
  <button onClick={()=>setScene(n=>n+1)} style={{width:'100%',marginTop:8}}>AVVIA PROVA</button>
  <img src={preview} alt="Fronte Vento approvato" style={{width:130,display:'block',margin:'8px auto'}}/>
  <small>{c?.name} · {c?.rarita} · ID {id}<br/>Fronte HD e attacco della variante selezionata.</small>
 </aside><OfficialFleetBattle3D key={scene} nickname="PROVA VENTO" opponentNickname="AVVERSARIO"
  gameMode="pvp" initialBattle={makeBattle(id)}/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
