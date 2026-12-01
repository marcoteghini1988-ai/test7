// Review-only battle using the official arena and combat engine. The newly
// illustrated cards stay outside the playable registry until author review.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {WATER_COMPLETION_VARIANTS} from './waterWeaponSpec.js';
import '../src/index.css';

const families=['low','high','lateral','isobar','ram'];
const names={low:'Low Tide Cannon',high:'High Tide Cannon',lateral:'Lateral Tide Conduit',isobar:'Isobaric Pressure Disruptor',ram:'Abyssal Hydraulic Ram'};
const faceFor=id=>{const c=WATER_COMPLETION_VARIANTS.find(row=>row.id===id);return c?'/water-review/'+c.key+'.jpg':null;};
const play=(b,who,cards)=>{const target=b.sides[who==='A'?'B':'A'].escorts[0]?.id;const r=resolvePreparedFleetTurn(b,who,{cards,pass:true,targetKind:target?'escort':'part',targetId:target||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);if(!r.ok)throw Error(r.reason);return r.battle;};
function makeBattle(c,stage){
 let b=createMaglioReviewBattle({cardId:c.id,supports:true,supportCount:2,waterCharacter:c.kind==='isobar'?'active':'none',energyCards:c.kind==='ram'?2:0});
 b.sides.A.ships[0].hp=b.sides.B.ships[0].hp=5000;
 b.sides.A.ships[0].maxHp=b.sides.B.ships[0].maxHp=5000;
 b.sides.A.discard=Array(4).fill('gen-216');b.sides.B.discard=Array(3).fill('gen-216');
 if(c.kind==='high'){
  const low=WATER_COMPLETION_VARIANTS.find(x=>x.kind==='low'&&x.rarity==='Rara');
  b.sides.A.hand=[low.id];b=play(b,'A',[0]);b=play(b,'B',[]);
  b.sides.A.hand=[c.id,'energy-refrigerant'];
 }else if(c.kind==='isobar'&&stage===2){
  b=play(b,'A',[0]);b=play(b,'B',[]);b.sides.A.hand=['energy-refrigerant'];
 }else b.sides.A.hand=[c.id,'energy-refrigerant'];
 b.sides.B.hand=[c.id,'energy-refrigerant'];
 return b;
}
function App(){
 const [family,setFamily]=useState('low'),[id,setId]=useState(WATER_COMPLETION_VARIANTS[0].id),[stage,setStage]=useState(1),[scene,setScene]=useState(0);
 const c=WATER_COMPLETION_VARIANTS.find(row=>row.id===id),variants=WATER_COMPLETION_VARIANTS.filter(row=>row.kind===family);
 const changeFamily=kind=>{setFamily(kind);setId(WATER_COMPLETION_VARIANTS.find(row=>row.kind===kind).id);setStage(1);setScene(n=>n+1);};
 return <><aside style={{position:'fixed',left:8,top:8,zIndex:2147483647,width:205,padding:10,color:'#f1faff',background:'#0a1723ef',font:'12px system-ui',border:'1px solid #6fa7bd',borderRadius:8}}>
  <b>ACQUA · BATTAGLIA UFFICIALE</b><p>Scegli una carta, gioca il fronte visibile e osserva il suo colpo.</p>
  <label>Arma<br/><select aria-label="Arma Acqua" value={family} onChange={e=>changeFamily(e.target.value)} style={{width:'100%'}}>{families.map((key,i)=><option key={key} value={key}>{i+1}. {names[key]}</option>)}</select></label>
  <label>Rarità<br/><select aria-label="Rarità Acqua" value={id} onChange={e=>{setId(e.target.value);setScene(n=>n+1);}} style={{width:'100%'}}>{variants.map(v=><option key={v.id} value={v.id}>{v.rarity}</option>)}</select></label>
  {family==='isobar'&&<label>Turno proprio<br/><select aria-label="Turno Isobarico" value={stage} onChange={e=>{setStage(Number(e.target.value));setScene(n=>n+1);}}><option value={1}>Primo</option><option value={2}>Secondo</option></select></label>}
  <button onClick={()=>setScene(n=>n+1)} style={{width:'100%',marginTop:8}}>AVVIA PROVA</button>
  <img src={faceFor(id)} alt={names[family]+' '+c.rarity} style={{width:130,display:'block',margin:'8px auto'}}/>
  <small>{names[family]} · {c.rarity}. Fonte: motore di combattimento; carta in revisione.</small>
 </aside><OfficialFleetBattle3D key={id+'-'+stage+'-'+scene} nickname="PROVA ACQUA" opponentNickname="AVVERSARIO" gameMode="pvp" initialBattle={makeBattle(c,stage)} reviewCardFacePath={faceFor}/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
