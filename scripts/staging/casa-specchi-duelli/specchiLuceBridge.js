/** Install only into the isolated Campagna 2040 staging copy. */
export const SPECCHI_REQUEST='campagna2040:prova-specchi-luce';
export const SPECCHI_RESULT='campagna2040:esito-specchi-luce';
const LUCE_ENCOUNTERS=Object.freeze({
 1:Object.freeze({identity:'TEN-RADIANT-01',motherId:'PB-10-03',name:'Lanterna di Sole'}),
 2:Object.freeze({identity:'TEN-RADIANT-05',motherId:'PB-10-02',name:'Ninfea Radiante'}),
 3:Object.freeze({identity:'TEN-RADIANT-09',motherId:'PB-10-06',name:'Guglia del Giorno'})
});
const acceptedByDocument=new WeakMap();
const outcomes=new Set(['win','loss','cancel']);
const attemptPattern=/^[a-zA-Z0-9._:-]{8,128}$/;
export function mirrorOpponent(index){
 return Number.isInteger(index)&&Object.hasOwn(LUCE_ENCOUNTERS,index)?LUCE_ENCOUNTERS[index]:null;
}
/**
 * The trusted child game must send from the currently displayed Luce frame
 * while its own matching keeper/attempt is open. Nothing in the event decides
 * the enemy, settlement, or result. Reloaded frames never receive old results.
 */
export function claimMirrorAttempt(event,frame,{active,suspended,enabled,origin}={}){
 const data=event?.data, index=data?.index, attempt=data?.attempt, profile=mirrorOpponent(index);
 if(enabled!==true||active!=='luce'||!frame||frame.dataset?.territorio!=='luce'||
  typeof origin!=='string'||origin==='null'||event.origin!==origin||event.source!==frame.contentWindow||data?.type!==SPECCHI_REQUEST||
  !profile||typeof attempt!=='string'||!attemptPattern.test(attempt))return null;
 let doc,root;
 try{doc=frame.contentDocument;root=doc?.querySelector('#casa-degli-specchi[open]');}catch{return null;}
 if(!root||root.dataset.custode!==String(index)||root.dataset.attesa!==attempt)return null;
 const seen=acceptedByDocument.get(doc)||new Set();
 if(seen.has(attempt)||seen.size>=2000)return null;
 seen.add(attempt);acceptedByDocument.set(doc,seen);
 const source=event.source;
 let sent=false;
 return Object.freeze({index,attempt,profile,blocked:suspended===true||frame.hidden===true,deliver(outcome){
  if(sent||!outcomes.has(outcome))return false;
  sent=true;
  try {
   if(frame.contentDocument!==doc||frame.contentWindow!==source||!root.open||
     root.dataset.attesa!==attempt||root.dataset.custode!==String(index))return false;
   source.postMessage({type:SPECCHI_RESULT,index,attempt,outcome},origin);
   return true;
  }catch{return false;}
 }});
}
export function mirrorBattleOutcome(battle,enemyId){
 if(battle?.phase!=='finished'||battle.sides?.B?.ships?.[0]?.id!==enemyId||!enemyId)return 'cancel';
 return battle.winner==='A'?'win':battle.winner==='B'?'loss':'cancel';
}
