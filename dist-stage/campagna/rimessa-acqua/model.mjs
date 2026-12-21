export const STORAGE_KEY='eclissi.collaudo.acqua.rimessa.v1';
export const FRAGMENT_KEY='eclissi.collaudo.acqua.frammento-speciale.v1';
export const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const THRESHOLDS=Object.freeze([1,2,3]); // Fulmine: one new simulated friend per chest.
export const wrap=n=>(n%LETTERS.length+LETTERS.length)%LETTERS.length;
export function readProgress(storage,draw){
 let previous={};
 try{previous=JSON.parse(storage.getItem(STORAGE_KEY)||'{}')||{};}catch{}
 const own=typeof previous.code==='string'&&/^[A-Z]{3}$/.test(previous.code)&&new Set(previous.code).size===3&&previous.code!=='ABC';
 let code=own?previous.code:'';
 if(!own){
   const deck=Array.from(LETTERS);
   for(let i=0;i<3;i++){const j=Math.abs(Number(draw(deck.length))|0)%deck.length;code+=deck.splice(j,1)[0];}
   if(code==='ABC')code='ABZ';
 }
 const count=own&&Number.isInteger(previous.count)?Math.max(0,Math.min(3,previous.count)):0;
 const unlocked=count===3&&previous.unlocked===true;
 return {code,count,unlocked};
}
export function saveProgress(storage,state){try{storage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}catch{return false;}}
export function advanceHelp(state,index){
 if(!Number.isInteger(index)||index!==state.count||index<0||index>=3)return false;
 state.count=THRESHOLDS[index];return true;
}
export function dial(state,guess){
 if(state.count<3)return 'letters';
 if(guess!==state.code)return 'wrong';
 state.unlocked=true;return 'open';
}
export function fragmentStatus(storage){try{return storage.getItem(FRAGMENT_KEY);}catch{return null;}}
export function collectFragment(storage,state,atIsland){
 if(!state.unlocked||!atIsland)return false;
 const existing=fragmentStatus(storage);
 if(existing==='trovato'||existing==='usato')return false;
 try{storage.setItem(FRAGMENT_KEY,'trovato');return true;}catch{return false;}
}
