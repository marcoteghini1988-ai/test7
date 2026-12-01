// Review-only entry: the real OfficialFleetBattle3D and its real combat engine,
// given a deterministic Wind hand. Nothing here changes the shipped deck.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {WIND_WEAPON_FAMILIES} from './windWeaponSpec.js';
import {WIND_APPROVED_CARD_IDS} from './windCardText.js';
import {cardFacePath} from './fleetNext/rules.js';
import reviewManifest from '../asset-sources/card-reviews/wind-20261201/cards.json';
import '../src/index.css';

const root='/asset-sources/card-reviews/wind-20261201/previews/';
const reviewFronts=new Set(reviewManifest.cards.map(front=>front.id));
const approvedFronts=new Set(WIND_APPROVED_CARD_IDS);
const reviewCardFacePath=id=>!approvedFronts.has(id)&&reviewFronts.has(id)?root+id+'-en.webp':null;
const families=Object.keys(WIND_WEAPON_FAMILIES),order=['Comune','Rara','Epica','Leggendaria'];
const variants=family=>Object.values(WEAPON_NEAR_FINAL_BY_ID).filter(c=>c.weaponFamilyId===family||c.id===family)
 .sort((a,b)=>order.indexOf(a.rarita)-order.indexOf(b.rarita));
const illustratedVariants=family=>variants(family).filter(c=>reviewFronts.has(c.id));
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
 b.sides.A.hand=[id,'weapon-base-aerial-01','weapon-base-aerial-02','energy-aerial',
  'weapon-design-20261126-aerial-boato-cosmico','weapon-design-20261126-aerial-convertitore-cinetico','energy-aerial'];
 b.sides.B.hand=['weapon-base-aerial-02','weapon-base-aerial-01','energy-aerial'];
 b.sides.B.discard=['gen-216','gen-216','gen-216'];
 return b;
}
function App(){
 const [family,setFamily]=useState(families[0]),[id,setId]=useState(families[0]),[scene,setScene]=useState(0);
 const chooseFamily=f=>{setFamily(f);setId(illustratedVariants(f)[0].id);};
 const c=WEAPON_NEAR_FINAL_BY_ID[id],preview=cardFacePath(id)||root+id+'-en.webp';
 return <><aside style={{position:'fixed',left:8,top:8,zIndex:2147483647,width:205,padding:10,
   color:'#f1faff',background:'#0a1723ef',font:'12px system-ui',border:'1px solid #6fa7bd',borderRadius:8}}>
   <b>VENTO · PROVA NELLA BATTAGLIA</b><p style={{margin:'8px 0'}}>Scegli l’arma e gioca la carta nella plancia ufficiale. Gli otto fronti approvati sono quelli del gioco.</p>
  <label>Arma<br/><select value={family} onChange={e=>chooseFamily(e.target.value)} style={{width:'100%'}}>
   {families.map((f,i)=><option value={f} key={f}>{i+1}. {WEAPON_NEAR_FINAL_BY_ID[f]?.name||f}</option>)}</select></label>
  <label>Rarità<br/><select value={id} onChange={e=>setId(e.target.value)} style={{width:'100%'}}>
   {illustratedVariants(family).map(v=><option key={v.id} value={v.id}>{v.rarita}</option>)}</select></label>
  <button onClick={()=>setScene(n=>n+1)} style={{width:'100%',marginTop:8}}>AVVIA PROVA</button>
  <img src={preview} alt="Fronte Vento in revisione" style={{width:130,display:'block',margin:'8px auto'}}/>
  <small>{c?.name} · {c?.rarita} · ID {id}<br/>Gli otto fronti approvati usano le immagini HD del gioco; la Rara della Lancia resta un'anteprima. Le altre evoluzioni grafiche sono da realizzare.</small>
 </aside><OfficialFleetBattle3D key={scene} nickname="PROVA VENTO" opponentNickname="AVVERSARIO"
  gameMode="pvp" initialBattle={makeBattle(id)} reviewCardFacePath={reviewCardFacePath}/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
