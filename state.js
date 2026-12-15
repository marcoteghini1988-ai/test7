export const encounters=Object.freeze(Array.from({length:9},(_,i)=>'TEN-IONIC-'+String(i+1).padStart(2,'0')));
export const initial=()=>({restored:false,wins:new Set()});
export function simulateWin(state,id){return encounters.includes(id)?{...state,wins:new Set([...state.wins,id])}:state}
export const isOpen=state=>encounters.every(id=>state.wins.has(id));
export const restore=state=>state.restored?state:{...state,restored:true};
