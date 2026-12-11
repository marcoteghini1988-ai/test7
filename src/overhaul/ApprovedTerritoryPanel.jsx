import React,{useEffect,useRef,useState} from 'react';
import {approvedCampaignAtlas} from './territoryNavigation.js';
import {readShipCollection} from '../shipCollection.js';
import {useApprovedVillageInventory} from './VillagePanels.jsx';
import {approvedSpecialChestStatus,approvedNormalChestStatus,APPROVED_TERRITORY_SECRETS,approvedTerritoryDiary} from './campaignTreasures.js';
import {saveApprovedSpecialChestDiscovery,redeemApprovedSpecialChest,saveApprovedNormalChestDiscovery,redeemApprovedNormalChest,saveApprovedTerritorySecret} from '../fleetNext/collection.js';

// Technical navigation component of the actual official Home. Final authored
// map/scene artwork (10 territories, not the old 12-arena parchment) and
// animations are pending, so the release remains gated.
export default function ApprovedTerritoryPanel({order,playerLevel=1,onSelectTerritory,onBattle,onBack}){
 const {inventory}=useApprovedVillageInventory(),[ships,setShips]=useState(()=>readShipCollection());
 const [selected,setSelected]=useState(0),[explored,setExplored]=useState(null),[notice,setNotice]=useState('');
 const start=useRef(null);
 useEffect(()=>{const update=()=>setShips(readShipCollection());window.addEventListener('eclissi-shop-changed',update);return()=>window.removeEventListener('eclissi-shop-changed',update);},[]);
 useEffect(()=>{setSelected(0);setExplored(null);},[order]);
 const atlas=approvedCampaignAtlas(ships,inventory);
 const region=atlas.find(r=>r.order===order);
 if(!region)return <section aria-label="Mappa della Campagna"><h2>Dieci territori</h2><p>La pergamena definitiva a dieci territori resta da realizzare.</p>
  <nav>{atlas.map(r=><button type="button" key={r.element} disabled={!r.unlocked} onClick={()=>onSelectTerritory(r.order)}>{r.title} · {r.unlocked?r.guardianDefeated?'Guardiano sconfitto':r.won+'/9':'Bloccato dalla Cripta'}</button>)}</nav>
 </section>;
 if(!region.unlocked)return <section><h2>{region.title}</h2><p>Completa la postazione precedente nella Cripta.</p><button onClick={onBack}>Torna alla mappa</button></section>;
 const chest=approvedSpecialChestStatus(inventory,ships).find(c=>c.element===region.element);
 const normalChests=approvedNormalChestStatus(inventory,ships).filter(c=>c.element===region.element);
 const secret=APPROVED_TERRITORY_SECRETS.find(s=>s.element===region.element),secretFound=approvedTerritoryDiary(inventory).some(s=>s.id===secret?.id);
 const changed=()=>window.dispatchEvent(new Event('eclissi-shop-changed'));
 function openNormal(c,node){const discovered=saveApprovedNormalChestDiscovery(readShipCollection(),c.chestId,node.id);if(!discovered.ok)return;const r=redeemApprovedNormalChest(readShipCollection(),c.chestId,playerLevel);if(r.ok){setNotice('Baule aperto: '+r.rewards.cards.length+' carte, '+r.rewards.credits+' crediti, '+r.rewards.minerals+' Minerale'+(r.rewards.fragments.length?' e un frammento':''));changed();}}
 const visible=region.nodes.filter(n=>n.available),index=Math.min(selected,Math.max(0,visible.length-1)),node=visible[index];
 const shift=delta=>{setExplored(null);setSelected(i=>visible.length?(i+delta+visible.length)%visible.length:0);};
 function gestureEnd(e){
  if(!start.current)return;const dx=e.clientX-start.current.x,dy=e.clientY-start.current.y;start.current=null;
  if(Math.abs(dx)>25||Math.abs(dy)>25){shift((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1);}
 }
 return <section aria-label={region.scene}><button onClick={onBack}>Torna alla mappa</button><h2>{region.title} · {region.scene}</h2><p>{region.won}/9 sfidanti sconfitti</p>
  <div data-interaction={region.touch} onPointerDown={e=>{start.current={x:e.clientX,y:e.clientY};}} onPointerUp={gestureEnd} onPointerCancel={()=>{start.current=null;}} style={{touchAction:'none',padding:'1rem'}}>
   <p>{region.action}</p>
   {node&&<><div role="status">Sfida accessibile · {node.rarity} · {'★'.repeat(node.stars)}</div><button type="button" onClick={()=>shift(-1)} disabled={visible.length<2} aria-label="Esplora precedente">‹</button><button type="button" onClick={()=>setExplored(node.id)}>{region.action}</button><button type="button" onClick={()=>shift(1)} disabled={visible.length<2} aria-label="Esplora successivo">›</button>
   {explored===node.id&&<><button type="button" onClick={()=>onBattle(node.id)}>Sfida</button>{chest?.discoveryEncounterId===node.id&&!chest.discovered&&<button type="button" onClick={()=>{const r=saveApprovedSpecialChestDiscovery(readShipCollection(),chest.chestId,node.id);if(r.ok){setNotice('Baule speciale scoperto');window.dispatchEvent(new Event('eclissi-shop-changed'));}}}>Esamina il punto nascosto</button>}{normalChests.filter(c=>c.discoveryEncounterId===node.id&&!c.opened).map(c=><button key={c.chestId} type="button" onClick={()=>openNormal(c,node)}>Apri baule normale</button>)}{secret?.encounterId===node.id&&!secretFound&&<button type="button" onClick={()=>{const r=saveApprovedTerritorySecret(readShipCollection(),secret.id,node.id);if(r.ok){setNotice('Indizio annotato nel diario'+(r.granted?.length?' e frammento trovato':''));changed();}}}>Esamina indizio nascosto</button>}</>}</>}
  </div>
  {chest?.discovered&&<section aria-label="Baule speciale scoperto"><h3>Baule speciale</h3><p>{chest.opened?'Già aperto':!chest.keyOwned?'Serve la sua chiave':!chest.rewardConfigured?'Chiave ottenuta · premio da configurare':'Pronto da aprire'}</p>{!chest.opened&&<button type="button" disabled={!chest.keyOwned||!chest.rewardConfigured} onClick={()=>{const r=redeemApprovedSpecialChest(readShipCollection(),chest.chestId,playerLevel);if(r.ok){setNotice('Ricompensa ottenuta: '+r.rewards.cards.length+' carte, '+r.rewards.credits+' crediti, '+r.rewards.minerals+' Minerale');window.dispatchEvent(new Event('eclissi-shop-changed'));}else setNotice('Apertura non disponibile');}}>Apri baule</button>}</section>}
  {notice&&<p role="status">{notice}</p>}
  {region.bossVisible&&<section aria-label="Arena rivelata"><p>{region.reveal}</p><button type="button" disabled={!region.bossPlayable} onClick={()=>onBattle(region.bossEncounterId)}>{region.guardianDefeated?'Riaffronta il Guardiano':'Accedi all’arena del Guardiano'}</button>{!region.bossPlayable&&<p>Asset originale del Guardiano ancora da completare.</p>}</section>}
 </section>;
}
