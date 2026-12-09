import {PILGRIMAGE_ORDER} from './secretPilgrimageLayout.js';
import {normalizeRegionGates} from './regionExploration.js';
import {normalizeNativePhysicalFacts} from './region2475PhysicalJournal.js';
import {EXPLORATION_RELICS,cryptSecretUnlocked,recoveredRelics} from './explorationCampaign.js';

// A journal records discovered clues only. Choice affects story, not inventory.
export const CLUES=Object.freeze(EXPLORATION_RELICS.flatMap(r=>[
 Object.freeze({id:r.shipId+':legend',shipId:r.shipId,kind:'legend',it:r.legendIt,en:r.legendEn}),
 Object.freeze({id:r.shipId+':mural',shipId:r.shipId,kind:'mural',it:'Un antico dipinto raffigura '+r.obstacle+'.',en:'An ancient mural shows a passage marked by '+r.en+'.'})
]));
export const ORAL_TESTIMONIES=Object.freeze([
 {id:'oral:thirteen',it:'Si racconta di un villaggio che soltanto i tredici Guardiani conoscono.',en:'They tell of a village known only to the thirteen Guardians.'},
 {id:'oral:stone',it:'Mio nonno diceva che il cuore della cripta non era sempre rimasto immobile.',en:'My grandfather said the heart of the crypt had not always stood still.'},
 {id:'oral:light',it:'Si narra che nessuno abbia raggiunto quel luogo senza la luce di un’antica macchina.',en:'It is said no one reached that place without the light of an ancient machine.'},
 {id:'oral:return',it:'Ho cercato quel luogo per anni. Mi chiedo se non siamo passati davanti alla risposta fin dall’inizio.',en:'I searched for years. Perhaps we walked past the answer from the beginning.'}
]);
// The entrance is only the first two stages of the twelve-relic pilgrimage.
export const SECRET_TRAIL=Object.freeze(PILGRIMAGE_ORDER.map(id=>EXPLORATION_RELICS.find(r=>r.shipId===id)).map((r,i)=>Object.freeze({index:i+1,shipId:r.shipId,power:r.power,obstacle:i===0?'masso della cripta':i===1?'tunnel buio':r.obstacle,it:r.it,en:r.en})));
function trailPrefix(raw){
 const requested=new Set(Array.isArray(raw.secretTrail)?raw.secretTrail:[]);
 if(raw.boulderMoved===true)requested.add('L03');
 if(raw.boulderMoved===true&&raw.tunnelLit===true)requested.add('L01');
 const prefix=[];for(const stage of SECRET_TRAIL){if(!requested.has(stage.shipId))break;prefix.push(stage.shipId);}return prefix;
}
const clueIds=new Set([...CLUES,...ORAL_TESTIMONIES].map(c=>c.id));
export function normalizeJournal(raw={}){
 const secretTrail=trailPrefix(raw||{});
 const ids=[0,...EXPLORATION_RELICS.map(r=>r.planetId)],clean=k=>Array.from(new Set(Array.isArray(raw?.[k])?raw[k].filter(x=>ids.includes(x)):[]));
 return {secretTrail,hiddenTreasureVersion:1,treasureOpened:clean('treasureOpened'),treasureChests:clean('treasureChests'),masteryCompleted:raw?.masteryCompleted===true,humilityCompleted:raw?.humilityCompleted===true,strategyCompleted:raw?.strategyCompleted===true,regionGates:normalizeRegionGates(raw?.regionGates),nativePhysicalFacts:normalizeNativePhysicalFacts(raw?.nativePhysicalFacts),discovered:Array.from(new Set(Array.isArray(raw.discovered)?raw.discovered.filter(id=>clueIds.has(id)):[])),ending:['return','custodian'].includes(raw.ending)?raw.ending:null,boulderMoved:raw.boulderMoved===true,tunnelLit:raw.boulderMoved===true&&raw.tunnelLit===true,treasureMaps:Array.from(new Set(Array.isArray(raw.treasureMaps)?raw.treasureMaps.filter(x=>Number.isInteger(x)&&[0,...EXPLORATION_RELICS.map(r=>r.planetId)].includes(x)):[]))};
}
export function discoverClue(progress,id){
 if(!clueIds.has(id))return progress;
 const journal=normalizeJournal(progress.journal);
 if(journal.discovered.includes(id))return progress;
 return {...progress,journal:{...journal,discovered:[...journal.discovered,id]}};
}
export function hiddenVillageAccess(progress){
 const journal=normalizeJournal(progress.journal);
 const fragments=EXPLORATION_RELICS.filter(r=>journal.discovered.includes(r.shipId+':mural'));
 const revealed=cryptSecretUnlocked(progress)&&fragments.length===12;return {revealed,entranceOpen:revealed&&journal.boulderMoved&&journal.tunnelLit,unlocked:revealed&&journal.secretTrail.length===SECRET_TRAIL.length,completed:journal.secretTrail.length,nextStage:revealed?SECRET_TRAIL[journal.secretTrail.length]||null:null,fragments:fragments.length,total:12};
}
export function chooseEnding(progress,choice){
 const journal=normalizeJournal(progress.journal);
 if(!hiddenVillageAccess(progress).unlocked||journal.ending||!['return','custodian'].includes(choice))return {ok:false,progress};
 return {ok:true,progress:{...progress,journal:{...journal,ending:choice}}};
}
export function displayedRelics(progress){
 return normalizeJournal(progress.journal).ending==='return'?[]:recoveredRelics(progress.campaignWins,progress.campaignStars);
}
export const expansionBranch=progress=>normalizeJournal(progress.journal).ending;

export function useCryptRelic(progress,shipId){
 const journal=normalizeJournal(progress.journal);
 const access=hiddenVillageAccess(progress);
 if(!access.revealed||access.nextStage?.shipId!==shipId)return progress;
 const secretTrail=[...journal.secretTrail,shipId];
 return {...progress,journal:{...journal,secretTrail,boulderMoved:secretTrail.includes('L03'),tunnelLit:secretTrail.includes('L01')}};
}
export function discoverTreasureMap(progress,planetId){
 const journal=normalizeJournal(progress.journal);
 if(![0,...EXPLORATION_RELICS.map(r=>r.planetId)].includes(planetId)||journal.treasureMaps.includes(planetId))return progress;
 return {...progress,journal:{...journal,treasureMaps:[...journal.treasureMaps,planetId]}};
}
