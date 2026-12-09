// Explicit native physical ledger. Never infer these from ownership or
// historical battle victories; only the native assembly callback commits them.
import {MAIN_GATE_RECEIPTS,FINAL_REGION_NATIVE_RECEIPTS} from './region2475InterconnectReceipts.js';
const local=['01:saracinesca_bloccata_aperta','01:scala_bloccata_aperta','02:L04','02:N00','03:scarico_aperto','04:C03_locale','05:C03_open','05:E02_down','05:R01_seated','06:asciutto','06:giunto','06:oscuro','07:L03','07:R04','07:porta_A','07:porta_O','08:strada_aperta','09:cengia','09:ghiaccio','09:loggia','10:E02-flight-arrival','10:L01','10:macchine_ferme','11:lastra_appoggiata','12:argano','12:luce','12:macchine','12:portaArchivio','12:portaCasa','12:stabile','12:pettine','12:sigillo0','12:sigillo1','12:sigillo2','12:sigillo3'];
const main=Object.values(MAIN_GATE_RECEIPTS),verified=new Set([...main.filter(r=>r.type==='verifiedPassage').map(r=>r.id),...FINAL_REGION_NATIVE_RECEIPTS.filter(r=>r.field==='verifiedPassages').map(r=>r.id)]);
const completed=new Set([...local,...main.map(r=>r.id),...FINAL_REGION_NATIVE_RECEIPTS.map(r=>r.id)]);
const has=(list,id)=>list instanceof Set?list.has(id):Array.isArray(list)&&list.includes(id);
const clean=(raw,set)=>[...new Set(Array.isArray(raw)?raw.filter(id=>set.has(id)):[])];
export function normalizeNativePhysicalFacts(raw){
 let completedActions=clean(raw?.completedActions,completed),verifiedPassages=clean(raw?.verifiedPassages,verified);
 // A typed final route is a prefix. A completed marker cannot replace an
 // authenticated transport arrival or manufacture a later physical gate.
 let prefix=true;for(const row of FINAL_REGION_NATIVE_RECEIPTS){if(!prefix||!(row.field==='verifiedPassages'?verifiedPassages:completedActions).includes(row.id)){prefix=false;completedActions=completedActions.filter(x=>x!==row.id);verifiedPassages=verifiedPassages.filter(x=>x!==row.id);}else if(row.field==='verifiedPassages'&&!completedActions.includes(row.id))completedActions.push(row.id);}
 return {completedActions,verifiedPassages};
}
export function persistNativePhysicalReceipt(progress,index,id,ledger){
 if(!Number.isInteger(index)||!id?.startsWith(String(index).padStart(2,'0')+':')||!completed.has(id))return null;
 const physical=normalizeNativePhysicalFacts(progress.journal?.nativePhysicalFacts);
 if(verified.has(id)&&!has(ledger?.verifiedPassages,id))return null;
 if(!verified.has(id)&&!has(ledger?.completedActions,id))return null;
 const next=normalizeNativePhysicalFacts({completedActions:[...physical.completedActions,id],verifiedPassages:[...physical.verifiedPassages,...(verified.has(id)?[id]:[])]});
 if(!next.completedActions.includes(id))return null;
 return {...progress,journal:{...progress.journal,nativePhysicalFacts:next}};
}
