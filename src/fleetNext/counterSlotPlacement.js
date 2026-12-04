// The two physical Counter slots share capacity. Prefer the historic open
// and covered positions when free, then use the other slot. Return physical
// HUD slot indices (1 and 2), independently of a trap's public reveal state.
export function counterSlotAssignments(entries=[],isHidden=e=>!!e.hidden){
 const used=new Set(),assignments=[];
 for(const entry of entries.filter(e=>e?.id)){
  const hidden=isHidden(entry);
  const slot=(hidden?[2,1]:[1,2]).find(i=>!used.has(i));
  if(slot!==undefined){used.add(slot);assignments.push({entry,slot,hidden});}
 }
 return assignments;
}
