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
 const islandChests=unlocked&&Array.isArray(previous.islandChests)?[previous.islandChests[0]===true,previous.islandChests[1]===true]:[false,false];
 return {code,count,unlocked,islandChests,replay:previous.replay===true,replayFragment:previous.replay===true&&previous.replayFragment===true};
}
export function saveProgress(storage,state){try{storage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}catch{return false;}}
// Sandbox replay resets only the room sequence, never the canonical inventory or receipt ledger.
export function resetProof(storage,state,draw){const fresh=readProgress({getItem:()=>null},draw);fresh.replay=true;fresh.replayFragment=false;if(!saveProgress(storage,fresh))return false;Object.assign(state,fresh);return true;}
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

// Continuous river centerline in source artwork coordinates. At intervals
// the hull heads toward the low arch, passes it, steadies at the island.
const ROUTE=Object.freeze([[0,23.2,80],[.19,32.4,74.5],[.42,46.6,64.9],[.62,58.8,66.4],[.83,71.2,71.3],[1,82,69.8]]);
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
export function routeAt(t){
 t=clamp(t,0,1);
 let i=ROUTE.findIndex((v,j)=>j>0&&t<=v[0])-1;
 if(i<0)i=ROUTE.length-2;
 const a=ROUTE[i],b=ROUTE[i+1],before=ROUTE[Math.max(0,i-1)],after=ROUTE[Math.min(ROUTE.length-1,i+2)];
 const u=(t-a[0])/(b[0]-a[0]), span=b[0]-a[0];
 const m1=(b[2]-before[2])/(b[0]-before[0]),m2=(after[2]-a[2])/(after[0]-a[0]);
 const y=(2*u**3-3*u*u+1)*a[2]+(u**3-2*u*u+u)*span*m1+(-2*u**3+3*u*u)*b[2]+(u**3-u*u)*span*m2;
 const dx1=(b[1]-before[1])/(b[0]-before[0]),dx2=(after[1]-a[1])/(after[0]-a[0]);
 const x=(2*u**3-3*u*u+1)*a[1]+(u**3-2*u*u+u)*span*dx1+(-2*u**3+3*u*u)*b[1]+(u**3-u*u)*span*dx2;
 return [x,y];
}
export function approachVelocity(velocity,throttled,seconds){
 return clamp(velocity+(throttled?.47:-.88)*seconds,0,.24);
}
export function traverse(progress,direction,velocity,seconds){
 return clamp(progress+direction*velocity*seconds,0,1);
}
export function revealIslandChest(state,index,atIsland){
 if(!state.unlocked||!atIsland||![0,1].includes(index))return false;
 if(state.islandChests[index])return false;
 state.islandChests[index]=true;return true;
}

