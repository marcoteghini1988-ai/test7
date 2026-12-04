const opponent=who=>who==='A'?'B':'A';
export function suspendZone(b,who,zone,tier,sourceCardId=null){
 const foe=b.sides[opponent(who)];
 if(zone==='character'&&foe.commander?.fixed){
  foe.commander.suspendedUntil=b.ply+2;
  return [foe.commander];
 }
 foe.machines??=[];foe.protections??=[];foe.reactions??=[];
 const cards=zone==='weapons'?(foe.machines||[]).filter(m=>m.hp>0&&!m.destroyed):
  zone==='character'?(foe.commander?[foe.commander]:[]):
  (foe.defenses||[]).filter(d=>!!d.hidden===(zone==='traps'));
 if(zone==='weapons')foe.machines=foe.machines.filter(x=>!cards.includes(x));
 else if(zone==='character')foe.commander=null;
 else {foe.defenses=foe.defenses.filter(x=>!cards.includes(x));foe.defenseSlots=foe.defenses.map(d=>d.id);}
 const sources=new Set(cards.map(item=>item.source).filter(Boolean));
 const protections=foe.protections.filter(x=>sources.has(x.source));
 const reactions=foe.reactions.filter(x=>sources.has(x.source));
 foe.protections=foe.protections.filter(x=>!sources.has(x.source));
 foe.reactions=foe.reactions.filter(x=>!sources.has(x.source));
 if(tier===4){for(const item of cards){
  const owner=item.strategyOriginalOwner||opponent(who);
  const id=item.sourceCardId||item.id;
  if(id&&!item.cardDiscarded){
   (b.sides[owner].discard??=[]).push(id);
   item.cardDiscarded=true;
  }
 }return cards;}
 foe.strategySuspensions??=[];
 foe.strategySuspensions.push({zone,cards,protections,reactions,sourceCardId,originActor:who,
  returnAtPly:b.ply+2*tier,suspendedAtPly:b.ply});
 return cards;
}
