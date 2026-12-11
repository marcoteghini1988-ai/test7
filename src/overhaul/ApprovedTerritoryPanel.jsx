import React,{useEffect,useRef,useState} from 'react';
import {approvedCampaignAtlas} from './territoryNavigation.js';
import {readShipCollection} from '../shipCollection.js';
import {useApprovedVillageInventory} from './VillagePanels.jsx';

// Technical navigation component of the actual official Home. Final authored
// map/scene artwork (10 territories, not the old 12-arena parchment) and
// animations are pending, so the release remains gated.
export default function ApprovedTerritoryPanel({order,onSelectTerritory,onBattle,onBack}){
 const {inventory}=useApprovedVillageInventory(),[ships,setShips]=useState(()=>readShipCollection());
 const [selected,setSelected]=useState(0),[explored,setExplored]=useState(null);
 const start=useRef(null);
 useEffect(()=>{const update=()=>setShips(readShipCollection());window.addEventListener('eclissi-shop-changed',update);return()=>window.removeEventListener('eclissi-shop-changed',update);},[]);
 useEffect(()=>{setSelected(0);setExplored(null);},[order]);
 const atlas=approvedCampaignAtlas(ships,inventory);
 const region=atlas.find(r=>r.order===order);
 if(!region)return <section aria-label="Mappa della Campagna"><h2>Dieci territori</h2><p>La pergamena definitiva a dieci territori resta da realizzare.</p>
  <nav>{atlas.map(r=><button type="button" key={r.element} disabled={!r.unlocked} onClick={()=>onSelectTerritory(r.order)}>{r.title} · {r.unlocked?r.guardianDefeated?'Guardiano sconfitto':r.won+'/9':'Bloccato dalla Cripta'}</button>)}</nav>
 </section>;
 if(!region.unlocked)return <section><h2>{region.title}</h2><p>Completa la postazione precedente nella Cripta.</p><button onClick={onBack}>Torna alla mappa</button></section>;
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
   {explored===node.id&&<button type="button" onClick={()=>onBattle(node.id)}>Sfida</button>}</>}
  </div>
  {region.bossVisible&&<section aria-label="Arena rivelata"><p>{region.reveal}</p><button type="button" disabled={!region.bossPlayable} onClick={()=>onBattle(region.bossEncounterId)}>{region.guardianDefeated?'Riaffronta il Guardiano':'Accedi all’arena del Guardiano'}</button>{!region.bossPlayable&&<p>Asset originale del Guardiano ancora da completare.</p>}</section>}
 </section>;
}
