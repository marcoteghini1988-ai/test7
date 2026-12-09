// Region-specific physical completion facts. Ownership alone never opens a lateral gate.
// The receipt is emitted only from the child factory's verified end-of-action callback.
import {expectedRegionContract} from './region2475Contract.js';
export const MAIN_GATE_RECEIPTS=Object.freeze({
 2:{id:'02:N00',type:'completed'},
 3:{id:'03:scarico_aperto',type:'completed'},
 4:{id:'04:C02-sifone-arrival',type:'verifiedPassage'},
 5:{id:'05:C03_open',type:'completed'},
 6:{id:'06:giunto',type:'completed'},
 7:{id:'07:R02-boat-arrival',type:'verifiedPassage'},
 8:{id:'08:strada_aperta',type:'completed'},
 9:{id:'09:ghiaccio',type:'completed'},
 10:{id:'10:E02-flight-arrival',type:'verifiedPassage'},
 11:{id:'11:L01-lighted-tunnel-arrival',type:'verifiedPassage'},
 12:{id:'12:stabile',type:'completed'},
});
const has=(xs,id)=>xs instanceof Set?xs.has(id):Array.isArray(xs)&&xs.includes(id);
const fromList=xs=>Array.from(xs instanceof Set?xs:Array.isArray(xs)?xs:[]);
export function recordMainGateReceipt(state,{region,motherId,receiptId,physicalCompleted=false}={}){
 const gate=MAIN_GATE_RECEIPTS[region],expected=expectedRegionContract(region);
 if(!gate||!expected||!physicalCompleted||receiptId!==gate.id||motherId!==expected.requiredMotherId||!has(state.acquiredMotherIds,motherId))return {ok:false,state};
 const field=gate.type==='completed'?'completedActions':'verifiedPassages';
 if(has(state[field],receiptId))return {ok:true,state,changed:false};
 return {ok:true,state:{...state,[field]:[...fromList(state[field]),receiptId]},changed:true};
}
export function gateReceiptFor(index){const gate=MAIN_GATE_RECEIPTS[index];return gate?{...gate,requiredMotherId:expectedRegionContract(index).requiredMotherId}:null;}

export const FINAL_REGION_NATIVE_RECEIPTS=Object.freeze([
 ['N00','relay'],['C01','thaw'],['C02','dive','verifiedPassages'],['C03','reflection'],['R01','magnet'],['R02','current','verifiedPassages'],['R04','stone'],['E01','freeze'],['E02','flight','verifiedPassages'],['L01','light'],['L03','ground']
].map(([ship,key,field='completedActions'],i)=>Object.freeze({ship,field,gateIndex:i+1,id:'12:via:'+String(i+1).padStart(2,'0')+':'+key+':complete'})));

// Only invoked by accepted native child callbacks. The exact ordered prefix is
// checked independently from ownership, and real ride arrivals are separate.
export function recordFinalGateReceipt(state,id){
 const pos=FINAL_REGION_NATIVE_RECEIPTS.findIndex(r=>r.id===id);
 if(pos<0)return {ok:false,state};
 const row=FINAL_REGION_NATIVE_RECEIPTS[pos],prior=FINAL_REGION_NATIVE_RECEIPTS.slice(0,pos);
 if(!has(state.acquiredMotherIds,row.ship)||prior.some(r=>!has(state[r.field],r.id)))return {ok:false,state};
 if(has(state[row.field],id))return {ok:true,state,changed:false};
 let next={...state,[row.field]:[...fromList(state[row.field]),id]};
 if(row.field==='verifiedPassages'&&!has(next.completedActions,id))next={...next,completedActions:[...fromList(next.completedActions),id]};
 return {ok:true,state:next,changed:true};
}
