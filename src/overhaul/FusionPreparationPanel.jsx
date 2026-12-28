import {FullBleedFace} from '../FullBleedCard.jsx';
import {hasFusion40} from '../fusion40Fronts.js';
import {useCardTextLocale} from '../CardTextLayer.jsx';
import React,{useState,useEffect,useRef} from 'react';
import {readSupportCollection,equippedSupportRoster} from '../fleetNext/supportCollection.js';
import {FUSION_PAIR_CARDS,FUSION_PAIR_BY_ID,fusionPairFacePath} from '../fleetNext/fusionShipCards.js';
import {prepareFusionPlans,readPreparedFusion,savePreparedFusion,unlockedLegendaryModels} from '../fleetNext/preparedFusion.js';
import {CollectionBook} from './CollectionBook.jsx';
export default function FusionPreparationPanel({inventory,deck,editDeck}){
 const language=useCardTextLocale();
 const pairLabel=name=>language==='en'?name.replaceAll('Mammut di Basalto','Basalt Mammoth'):name;
 const face=(id,fallback)=>hasFusion40(id)?<FullBleedFace cardId={id} language={language} fallback={fallback}/>:fallback;
 const [open,setOpen]=useState(false),[inspect,setInspect]=useState(null),[choices,setChoices]=useState(readPreparedFusion);const dialog=useRef(null);
 useEffect(()=>{if(inspect&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[inspect]);
 let collection;try{collection=readSupportCollection();}catch{return null;}
 const unlocked=unlockedLegendaryModels(collection),plans=prepareFusionPlans(collection,deck,inventory,choices);
 const select=(slot,id)=>{const next={...choices,[slot]:id};savePreparedFusion(next);setChoices(next);};
 const entries=FUSION_PAIR_CARDS.map(c=>({id:c.id,name:pairLabel(c.name),front:fusionPairFacePath(c.id),owned:inventory.owned[c.id]||0}));
 const selected=FUSION_PAIR_BY_ID[inspect],owned=inventory.owned[inspect]||0,count=deck.filter(id=>id===inspect).length;
 return <section aria-label="Preparazione Fusione"><h4>91 macchine fuse · Album</h4><p>Prepara la coppia prima della partita. Le due carte devono essere in mano. Acquisizione ancora da definire.</p>
 {equippedSupportRoster(collection).filter(u=>u.rarita==='Leggendaria').map(u=><label key={u.instanceId}>Slot {u.slot+1} · {pairLabel(u.name)}<select value={choices[u.slot]||''} onChange={e=>select(u.slot,e.target.value)}><option value="">Automatico solo se univoco</option>{FUSION_PAIR_CARDS.filter(c=>c.pair.includes(u.shipModelId)&&c.pair.every(m=>unlocked.includes(m))&&deck.includes(c.id)&&inventory.owned[c.id]>0).map(c=><option key={c.id} value={c.id}>{pairLabel(c.name)}</option>)}</select>{plans.find(p=>p.slot===u.slot)?' · Preparata':' · Non preparata'}</label>)}
 <button type="button" className="cyber-btn" aria-expanded={open} onClick={()=>setOpen(!open)}>Album Fusioni · {entries.filter(e=>e.owned>0).length}/91</button>{open&&<CollectionBook renderCard={x=>face(x.id,<img src={x.front} alt={x.name} draggable={false}/>)} entries={entries} onInspect={setInspect}/>}
 {selected&&<dialog ref={dialog} className="mother-card-dialog es-math-scope" onClose={()=>setInspect(null)} aria-label={pairLabel(selected.name)}><button type="button" className="mother-card-close" onClick={()=>dialog.current?.close()}>Chiudi</button>{face(inspect,<img src={fusionPairFacePath(inspect)} alt={pairLabel(selected.name)} style={{maxWidth:'100%',maxHeight:'70vh',objectFit:'contain'}}/>)}<p>{selected.number}/91 · {owned} possedute · {count} nel mazzo</p><button disabled={count>=Math.min(owned,2)||deck.length>=40} onClick={()=>editDeck(inspect,true)}>AGGIUNGI</button><button disabled={!count} onClick={()=>editDeck(inspect,false)}>RIMUOVI</button></dialog>}
 </section>;
}
