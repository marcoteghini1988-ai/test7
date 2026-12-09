// Bridge only actual child completion callbacks into the exact parent graph ledger.
// The review profile owns no production progress and never pre-completes a gate.
import {recordMainGateReceipt,gateReceiptFor,FINAL_REGION_NATIVE_RECEIPTS,recordFinalGateReceipt} from './region2475InterconnectReceipts.js';
const list=v=>v instanceof Set?[...v]:Array.isArray(v)?v:[];
export function bindAssemblyRegionControl(index,own,blueprint,stateRef,{allowReceipt=()=>true}={}){
 const accepted=new Set((blueprint?.edges||[]).filter(e=>e.gate?.domain==='completed').map(e=>e.gate.id));
 function publish(next,id){const previous=stateRef.current;stateRef.current=next;try{if(own.onReceipt?.(next,id)===false){stateRef.current=previous;return false;}}catch(error){stateRef.current=previous;throw error;}return true;}
 function record(id){
  if(!allowReceipt(id))return false;
  // This is enabled only in the actual separate final-valley blueprint.
  if(index===12&&blueprint?.edges?.some(e=>e.id.startsWith('12:via:'))&&FINAL_REGION_NATIVE_RECEIPTS.some(r=>r.id===id)){
   const result=recordFinalGateReceipt(stateRef.current,id);if(!result.ok)return false;
   return result.changed?publish(result.state,id):true;
  }
  // The original arena's physical alignment facts survive streaming. They
  // do not count as any of the eleven elemental legacy progression gates.
  if(index===12&&['12:pettine','12:macchine','12:sigillo0','12:sigillo1','12:sigillo2','12:sigillo3','12:luce'].includes(id)){
   const sequence=['12:argano','12:pettine','12:macchine','12:sigillo0','12:sigillo1','12:sigillo2','12:sigillo3','12:luce'],pos=sequence.indexOf(id),actions=list(stateRef.current.completedActions);
   if(sequence.slice(0,pos).some(x=>!actions.includes(x)))return false;
   if(!actions.includes(id))return publish({...stateRef.current,completedActions:[...actions,id]},id);return true;
  }
  const g=gateReceiptFor(index);
  if(g?.id===id){const r=recordMainGateReceipt(stateRef.current,{region:index,motherId:g.requiredMotherId,receiptId:id,physicalCompleted:true});if(!r.ok)return false;
   // A local branch may consume that exact physical arrival as a completed
   // condition. Mirror only after canonical verified receipt, never possession.
   const actionList=list(r.state.completedActions);
   const next=g.type==='verifiedPassage'&&accepted.has(id)&&!actionList.includes(id)?{...r.state,completedActions:[...actionList,id]}:r.state;
   return r.changed||next!==stateRef.current?publish(next,id):true;
  }
  if(!accepted.has(id))return false;
  const actions=list(stateRef.current.completedActions);if(!actions.includes(id))return publish({...stateRef.current,completedActions:[...actions,id]},id);return true;
 }
 // Create own overlay without evaluating live getters. Child's control.current
 // remains live as well and receives the exact completion callbacks.
 const bound=Object.create(own),nested=Object.create(own.current||{});
 const callback=(name)=>id=>{const ok=record(id);if(ok)own[name]?.(id);return ok;};
 for(const k of ['recordAction','onVerifiedPassage','onActionComplete','onLocalAction','onComplete'])Object.defineProperty(bound,k,{value:callback(k),enumerable:true});
 Object.defineProperty(nested,'onComplete',{value:id=>{const ok=record(id);if(ok)own.current?.onComplete?.(id);return ok;},enumerable:true});
 Object.defineProperty(bound,'current',{value:nested,enumerable:true});
 Object.defineProperty(bound,'onForgeLatched',{value:()=>{const ok=record('01:saracinesca_bloccata_aperta');if(ok)own.onForgeLatched?.();return ok;},enumerable:true});
 Object.defineProperty(bound,'forgeOpen',{get:()=>list(stateRef.current.completedActions).includes('01:saracinesca_bloccata_aperta'),enumerable:true});
 Object.defineProperty(bound,'approdoOpen',{get:()=>list(stateRef.current.completedActions).includes('01:scala_bloccata_aperta'),enumerable:true});
 Object.defineProperty(bound,'saved',{get:()=>stateRef.current.regionSnapshots?.[index]||own.saved||{},enumerable:true});
 Object.defineProperty(bound,'onSave',{value:data=>{stateRef.current={...stateRef.current,regionSnapshots:{...stateRef.current.regionSnapshots,[index]:data}};own.onSave?.(data);},enumerable:true});
 return bound;
}
