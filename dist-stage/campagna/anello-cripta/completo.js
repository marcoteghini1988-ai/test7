/* R127 · canonical Crypt clue/gem receipts, door sockets and Mother placement.
 * Internal v1 key and historical ring fields are retained for existing saves.
 * There is NO ring/pedestal input, and no award from loading or previewing.
 */
(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const KEY='eclissi.campagna.chiave-cripta.v1';
const layoutOrder=Object.freeze(['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita']);
// Confirmed by the player: this is the order of ACTUAL Mother placements.
const placementOrder=Object.freeze(['vento','fuoco','acqua','metallo','ombra','luce','ghiaccio','terra','gravita','fulmine']);
const CONFIG='r127-madre-ordine-1';
const motherRoster=Object.freeze({
 fulmine:['ionic','N00',1],luce:['radiant','L01',17],acqua:['refrigerant','C02',3],ombra:['void','C03',6],metallo:['metallic','R01',7],ghiaccio:['cryogenic','E01',11],vento:['aerial','E02',14],fuoco:['plasma','C01',2],terra:['mineral','L03',19],gravita:['gravity','L-GRAVITY',null]
});
const labels={fulmine:'di Fulmine',luce:'di Luce',acqua:'Acqua',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità'};
const sources={fulmine:'torre-vetta',luce:'casa-degli-specchi',acqua:'loggia-delle-maree',ombra:'castello-della-soglia',metallo:'terminale-merci-darsena',ghiaccio:'belvedere-del-prisma',vento:'belvedere-delle-arpe-eolie',fuoco:'braciere-delle-sette-fiamme',terra:'gallerie-della-vena-nera',gravita:'pendolo-dei-due-cieli'};
const clueId=id=>'anello-indizio-'+id;
const rewards=Object.freeze(Object.fromEntries(layoutOrder.map(id=>[id,Object.freeze({fragment:'Gemma '+labels[id],source:sources[id],clue:Object.freeze({id:clueId(id),title:'Indizio sulla sequenza della Cripta',content:id==='acqua'?'Cerca il segno della corrente dove l’acqua passa sotto la pietra.':null})})])));
const rarities=new Set(['Comune','Rara','Epica','Leggendaria']);
const configured=placementOrder.length===10&&new Set(placementOrder).size===10&&placementOrder.every(id=>layoutOrder.includes(id));
const toId=id=>layoutOrder.includes(id)?id:layoutOrder.find(v=>motherRoster[v][0]===id)||null;
function parse(k,fallback=null){try{const raw=localStorage.getItem(k);return raw===null?fallback:JSON.parse(raw)}catch{return fallback}}
function nativeState(){
 const ships=parse('eclissi_ship_collection',{})||{},fleet=parse('eclissi_fleet_collection_v2',{})||{},levels=parse('eclissi_unlocked_levels',{})||{},stars=parse('eclissi_campaign_stars',{})||{};
 const claims=new Set(Array.isArray(ships.approvedGuardianClaims)?ships.approvedGuardianClaims:[]),cards=Array.isArray(ships.cards)?ships.cards:[],stations=fleet.village?.cryptStations||{};
 const owned=layoutOrder.filter(id=>{const [element,ship,planet]=motherRoster[id];const won=claims.has('TEN-BOSS-'+element.toUpperCase())||(planet!==null&&(levels[planet]===11||(Array.isArray(stars['P'+planet+'_L10'])&&stars['P'+planet+'_L10'][0]===true)));return won&&cards.some(c=>c?.shipId===ship&&rarities.has(c.rarita))});
 // Actual stored/restored flags only: never ua()=trial shortcuts.
 const actualPlaced=layoutOrder.filter(id=>{const [element]=motherRoster[id];return owned.includes(id)&&stations[element]?.restored===true&&stations[element]?.motherPlaced===true});
 // Stale flags from older incomplete trial placements must be reset by Cripta.
 const storedFlags=layoutOrder.filter(id=>{const [element]=motherRoster[id];return stations[element]?.motherPlaced===true});
 return {owned,actualPlaced,storedFlags,allOwned:owned.length===10,allPlaced:actualPlaced.length===10,portal:fleet.village?.cryptPortalRevealed===true};
}
function snapshot(){
 let saved=null,valid=true;
 try{const raw=localStorage.getItem(KEY);if(raw!==null){saved=JSON.parse(raw);valid=!!saved&&typeof saved==='object'&&!Array.isArray(saved)&&saved.version===1;}}catch{valid=false;}
 const raw=valid&&saved?saved:{};
 const fragments={...(raw.fragments&&typeof raw.fragments==='object'?raw.fragments:{})};for(const id of layoutOrder)fragments[id]=raw.fragments?.[id]===true;
 const clues={...(raw.clues&&typeof raw.clues==='object'?raw.clues:{})};for(const id of layoutOrder){if(raw.clues?.[clueId(id)]===true)clues[clueId(id)]=true;else delete clues[clueId(id)];}
 const allGems=layoutOrder.every(id=>fragments[id]===true),ownedClues=layoutOrder.filter(id=>clues[clueId(id)]===true),allClues=ownedClues.length===10;
 const tiles=layoutOrder.map((id,i)=>raw.puzzle?.tiles?.[i]===id&&ownedClues.includes(id)?id:null),cluesSolved=tiles.every((id,i)=>id===layoutOrder[i]);
 const progress=[];if(configured&&raw.puzzle?.config===CONFIG&&cluesSolved){for(const id of Array.isArray(raw.puzzle.progress)?raw.puzzle.progress:[]){if(id!==placementOrder[progress.length]||progress.length>=10)break;progress.push(id);}}
 const pending=raw.puzzle?.config===CONFIG&&progress.length<10&&raw.puzzle?.pending===placementOrder[progress.length]?raw.puzzle.pending:null;
 const sockets=layoutOrder.filter(id=>fragments[id]===true&&Array.isArray(raw.door?.gems)&&raw.door.gems.includes(id));
 const native=nativeState(),allInserted=sockets.length===10,opened=allInserted&&native.allOwned;
 const complete=opened&&cluesSolved&&configured&&progress.length===10&&native.allPlaced;
 const legacyPortalRevealed=native.portal&&native.allPlaced&&allGems;
 const staleFlags=native.storedFlags.some(id=>!progress.includes(id)&&id!==pending)||progress.some(id=>!native.actualPlaced.includes(id));
 const state={...raw,version:1,fragments,clues,ring:{...(raw.ring&&typeof raw.ring==='object'?raw.ring:{}),found:raw.ring?.found===true,assembled:raw.ring?.assembled===true},door:{...(raw.door&&typeof raw.door==='object'?raw.door:{}),gems:sockets,allInserted,opened},puzzle:{...(raw.puzzle&&typeof raw.puzzle==='object'?raw.puzzle:{}),config:CONFIG,tiles,cluesSolved,progress,pending,sequenceComplete:complete}};
 return {valid,state,native,ownedClues,allGems,allClues,cluesSolved,complete,legacyPortalRevealed,staleFlags};
}
function notify(name,detail){let w=window;for(let i=0;i<5;i++){try{w.dispatchEvent(new w.CustomEvent(name,{detail}));if(w===w.parent)break;w=w.parent;}catch{break;}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
function read(){return snapshot().state;}
function hasReceipt(element){const id=toId(element),s=read();return !!id&&s.fragments[id]===true&&s.clues[clueId(id)]===true;}
function collect(element,kind='both'){
 const id=toId(element);if(!id||!['both','fragment','clue'].includes(kind))return null;
 const x=snapshot(),s=x.state,reward=rewards[id];if(!x.valid)return {...reward,first:false,part:kind,ok:false,reason:'invalid-ledger'};
 const gem=kind!=='clue'&&!s.fragments[id],clue=kind!=='fragment'&&s.clues[clueId(id)]!==true,first=gem||clue;
 if(first){if(gem)s.fragments[id]=true;if(clue)s.clues[clueId(id)]=true;if(!save(s))return {...reward,first:false,part:kind,ok:false,reason:'save-failed'};notify('eclissi:anello-frammento',{element:id,kind});}
 return {...reward,first,part:kind,ok:true};
}
function makeStatus(x){
 const s=x.state,opened=s.door.opened;
 let reason=null;if(!x.valid)reason='invalid-ledger';else if(x.complete||x.legacyPortalRevealed)reason='complete';else if(!configured)reason='sequence-not-configured';else if(!opened)reason='door-locked';else if(!x.cluesSolved)reason='clues-incomplete';else if(x.staleFlags)reason='stale-placement';
 return {ready:configured,canSubmit:reason===null,progress:[...s.puzzle.progress],pending:s.puzzle.pending,total:10,complete:x.complete,reason,tiles:[...s.puzzle.tiles],layoutOrder:[...layoutOrder],ownedClues:[...x.ownedClues],cluesSolved:x.cluesSolved,sequence:x.cluesSolved&&configured?[...placementOrder]:null,allGems:x.allGems,allClues:x.allClues,allMothersOwned:x.native.allOwned,allMothersPlaced:x.native.allPlaced,actualOwned:[...x.native.owned],actualPlaced:[...x.native.actualPlaced],legacyPortalRevealed:x.legacyPortalRevealed,portalReady:x.complete||x.legacyPortalRevealed,needsNativeReset:x.staleFlags&&!x.legacyPortalRevealed,door:{gems:[...s.door.gems],allInserted:s.door.allInserted,opened}};
}
// Crash-safe transaction recovery: only a previously persisted valid plan plus
// the actual native placement can commit progress. Old trial flags alone never do.
function recover(x){
 const s=x.state,id=s.puzzle.pending;if(!x.valid||!id||x.legacyPortalRevealed||!s.door.opened||!x.cluesSolved||x.staleFlags||!x.native.actualPlaced.includes(id)||id!==placementOrder[s.puzzle.progress.length])return x;
 const progress=[...s.puzzle.progress,id];const next={...s,puzzle:{...s.puzzle,progress,pending:null,sequenceComplete:progress.length===10&&x.native.allPlaced}};
 if(save(next)){notify('eclissi:anello-puzzle',{kind:'mother-placement',element:id,recovered:true});return snapshot();}return x;
}
function puzzleStatus(){return makeStatus(recover(snapshot()));}
function result(ok,reason,status,extra={}){return {ok,...(reason?{reason}:{}),...extra,status:status||puzzleStatus()};}
function placeClue(tileId,slotIndex){const id=toId(tileId),x=snapshot(),s=x.state;if(!x.valid)return result(false,'invalid-ledger');if(!id||!Number.isInteger(slotIndex)||slotIndex<0||slotIndex>=10)return result(false,'invalid-slot');if(!x.ownedClues.includes(id))return result(false,'missing-clue');if(layoutOrder[slotIndex]!==id)return result(false,'wrong-slot');if(s.puzzle.tiles[slotIndex]===id)return result(true,null,makeStatus(x),{duplicate:true});s.puzzle.tiles[slotIndex]=id;s.puzzle.cluesSolved=s.puzzle.tiles.every((v,i)=>v===layoutOrder[i]);if(!save(s))return result(false,'save-failed');notify('eclissi:anello-puzzle',{kind:'clue',element:id,slotIndex});return result(true);}
function placeDoorGem(elementId){const id=toId(elementId),x=snapshot(),s=x.state;if(!x.valid)return result(false,'invalid-ledger');if(!id||s.fragments[id]!==true)return result(false,'missing-gem');if(s.door.gems.includes(id))return result(true,null,makeStatus(x),{duplicate:true});s.door.gems.push(id);s.door.gems=layoutOrder.filter(e=>s.door.gems.includes(e));s.door.allInserted=s.door.gems.length===10;s.door.opened=s.door.allInserted&&x.native.allOwned;if(!save(s))return result(false,'save-failed');notify('eclissi:anello-puzzle',{kind:'door-gem',element:id});return result(true);}
function resetMotherSequence(){const x=snapshot(),s=x.state;if(!x.valid)return result(false,'invalid-ledger');if(x.complete||x.legacyPortalRevealed)return result(false,'already-complete',makeStatus(x));if(!s.puzzle.progress.length&&!s.puzzle.pending)return result(true,null,makeStatus(x),{duplicate:true,reset:true});s.puzzle.progress=[];s.puzzle.pending=null;s.puzzle.sequenceComplete=false;if(!save(s))return result(false,'save-failed');notify('eclissi:anello-puzzle',{kind:'mother-reset'});return result(true,null,undefined,{reset:true});}
function planMotherPlacement(elementId){
 const id=toId(elementId),x=recover(snapshot()),s=x.state,st=makeStatus(x);if(!id)return result(false,'invalid-mother',st);if(x.native.actualPlaced.includes(id)&&s.puzzle.progress.includes(id))return result(true,null,st,{duplicate:true});
 if(x.legacyPortalRevealed||x.complete)return result(false,'already-complete',st);if(st.reason==='stale-placement'){const r=resetMotherSequence();return result(false,r.ok?'stale-placement':r.reason,r.status,{reset:r.ok});}
 if(st.reason)return result(false,st.reason,st);if(!x.native.owned.includes(id))return result(false,'missing-mother',st);
 if(id!==placementOrder[s.puzzle.progress.length]){const r=resetMotherSequence();return result(false,r.ok?'wrong-mother':r.reason,r.status,{reset:r.ok});}
 if(s.puzzle.pending!==id){s.puzzle.pending=id;if(!save(s))return result(false,'save-failed',st);}
 return result(true,null,makeStatus(snapshot()));
}
function recordMotherPlacement(elementId){const id=toId(elementId),x=snapshot(),s=x.state;if(!id)return result(false,'invalid-mother');if(s.puzzle.progress.includes(id)&&x.native.actualPlaced.includes(id))return result(true,null,makeStatus(x),{duplicate:true});if(s.puzzle.pending!==id||id!==placementOrder[s.puzzle.progress.length]||!x.native.actualPlaced.includes(id)||!x.valid||!s.door.opened||!x.cluesSolved||x.staleFlags)return result(false,'placement-not-verified',makeStatus(x));const after=recover(x);if(!after.state.puzzle.progress.includes(id))return result(false,'save-failed',makeStatus(after));return result(true,null,makeStatus(after));}
function allMothersPlaced(){return nativeState().allPlaced;}
function allMothersOwned(){return nativeState().allOwned;}
window.EclissiAnelloCripta=Object.freeze({read,collect,collectPart:collect,hasReceipt,rewards,puzzleStatus,placeClue,placeDoorGem,planMotherPlacement,recordMotherPlacement,resetMotherSequence,allMothersPlaced,allMothersOwned});
})();
