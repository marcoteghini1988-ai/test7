// D01 plans a committed fictional card-game turn before any live HP loss.
// Journals stay private to the transaction; only the replay is published.
import {activeRemainders} from './counterRemainderRules.js';
import {REMAINING_COUNTER_BY_ID} from './counterRemainderCatalog.js';
export function peakEntry(b,actor){
 if(!b?.sides||!['A','B'].includes(actor))return null;
 const owner=actor==='A'?'B':'A';
 return activeRemainders(b,owner,'D01').filter(d=>d.activatedPly<b.ply)
  .map(d=>({id:d.id,source:d.source,reduction:REMAINING_COUNTER_BY_ID[d.id].effectSpec.reduction}))
  .sort((a,z)=>z.reduction-a.reduction)[0]||null;
}
export const makePeakTrace=(actor,mode='trace',choice=null)=>({actor,mode,choice,contacts:[],ordinal:0,applied:0,healing:0});
export function choosePeakTrace(j){return j.contacts.filter(c=>c.total>0).sort((a,z)=>z.total-a.total||a.ordinal-z.ordinal)[0]||null;}
const tenth=n=>Math.round(n*10)/10;
function splitPrevention(choice){
 // Whole-HP attacks retain ordinary percentage rounding. Fractional HP
 // from time-based supports uses exact 0.1 HP precision instead.
 const scale=choice.slices.every(s=>Number.isInteger(s.loss))?1:10;
 const total=Math.round(choice.total*scale);
 const wanted=total-Math.round(total*(100-choice.reduction)/100);
 const rows=choice.slices.map((s,i)=>{const n=Math.round(s.loss*scale)*wanted;return {i,base:Math.floor(n/total),frac:n%total};});
 let spare=wanted-rows.reduce((n,r)=>n+r.base,0);
 for(const r of rows.slice().sort((a,z)=>z.frac-a.frac||a.i-z.i))if(spare-->0)r.base++;
 return rows.map(r=>r.base/scale);
}
export function openPeakContact(j,entry,owner,key){
 if(!j||!entry||owner===j.actor)return null;
 const c={journal:j,entry,owner,key,ordinal:j.ordinal++,slices:[],total:0,prevented:0};
 if(j.mode==='commit'&&j.choice&&c.ordinal===j.choice.ordinal){
  if(c.key!==j.choice.key||c.entry.source!==j.choice.entry.source)throw Error('D01 deterministic contact mismatch');
  c.alloc=splitPrevention(j.choice);c.selected=true;c.reduction=j.choice.reduction;
 }
 return c;
}
export function peakLoss(c,id,loss){
 if(!c)return loss;
 loss=Math.max(0,loss||0);
 const original=loss,n=c.slices.length;loss=tenth(loss);c.slices.push({id,loss});c.total=tenth(c.total+loss);
 if(!c.selected)return original;
 const expected=c.journal.choice.slices[n];
 if(expected?.id!==id||Math.abs(expected.loss-loss)>1e-8)throw Error('D01 deterministic slice mismatch');
 const p=c.alloc[n]||0;c.prevented=tenth(c.prevented+p);return tenth(loss-p);
}
export function closePeakContact(c){
 if(!c||c.closed)return;
 c.closed=true;
 if(c.journal.mode==='trace'){c.reduction=c.entry.reduction;c.journal.contacts.push(c);}
 if(c.selected){
  if(Math.abs(c.total-c.journal.choice.total)>1e-8||c.slices.length!==c.journal.choice.slices.length)throw Error('D01 contact loss mismatch');
  c.journal.applied++;
  return c.prevented;
 }
}
