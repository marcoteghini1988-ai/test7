
globalThis.__r142QA={
 inspect(obj){const b=obj?.battle;if(!b)return {error:obj?.error};const a=b.sides.A;return {mode:b.mode,local:b.localArena?.city||null,mother:a.ships[0].id,cards:[...a.hand,...a.deck,...a.discard]}},
 elite(){return {weekly:_W(),credits:Pt().credits}},
 state(){const i=Pt(),d=Di(i);return {active:d.village.activeDeckSlot,slots:d.village.savedDecks,credits:i.credits}},
 probe(){const d=this.state(),home=this.inspect(DWe({mode:"pvp",sectorNumber:1})),regional=this.inspect(DWe({mode:"adventure",sectorNumber:1,localArena:{city:"fulmine",opponent:9}})),preboss=this.inspect(DWe({mode:"campaign",approvedEncounterId:Zs.fulmine.encounters[0].approvedId}));return {home,regional,preboss,creditUnchanged:d.credits===Pt().credits}},
 prepare(){
  const starters=Object.entries(lv).flatMap(([mother,styles])=>Object.entries(styles).map(([style,entry])=>({mother,style,...r142DeckReport(entry.cards),copyLegal:!qy(entry.cards,{rarity:"Comune",composition:true})})));
  const all=[...Mx(),...Object.values(Zs).flatMap(z=>Mx({element:z.guardian.element,price:x=>x}))];
  const catalogs=all.map(d=>({id:d.id,...r142DeckReport(d.cards),copyLegal:!qy(d.cards,{composition:true})}));
  const exclusiveViolations=all.flatMap(d=>d.cards.filter(id=>!fp(id).available||bH(id)?.kind!=="pack"));
  const build=(plan)=>{const a=[];for(const [kind,count] of Object.entries(plan)){const pool=ys.filter(c=>Rm(c.id)&&r142DeckCategory(c.id)===kind&&fp(c.id).available);let used={};for(const card of pool){const n=Math.min(count-a.filter(id=>r142DeckCategory(id)===kind).length,Hi(card.id));for(let i=0;i<n;i++)a.push(card.id);if(a.filter(id=>r142DeckCategory(id)===kind).length===count)break}}return a};
  const minAttack=build({"Robot Attack":12,Energia:10,Strategia:10,Counter:8}),maxAttack=build({"Robot Attack":16,Energia:6,Strategia:5,Counter:6,Personaggio:4,Terreno:3}),overAttack=build({"Robot Attack":17,Energia:6,Strategia:5,Counter:5,Personaggio:4,Terreno:3}),bad=build({"Robot Attack":40});
  const valid=[pie("balanced","N00").cards,pie("offensive","N00").cards];
  let ship=ji(),mother=ship.cards.find(c=>c.shipId==="N00"&&c.rarita==="Comune");if(!mother){ship=SE(ship,"N00","Comune");mother=ship.cards.at(-1)}I7({...ship,loadout:[mother.instanceId,...ship.loadout.filter(id=>id!==mother.instanceId)].slice(0,3)});
  let inv=Pt(),owned={...inv.owned};for(const deck of [...valid,bad,minAttack,maxAttack,overAttack]){const counts=uie(deck);for(const[id,count]of Object.entries(counts))owned[id]=Math.max(owned[id]||0,count)}
  inv=va({...inv,owned,village:{...inv.village,tracks:{...inv.village.tracks,arena:{level:4,job:null},deckSlots:{level:3,job:null},hangar:{level:3,job:null}},savedDecks:[],activeDeckSlot:0}});
  for(let i=0;i<valid.length;i++){const save=Py(inv,i,valid[i]);if(!save.ok)throw Error(save.reason);inv=va(save.inventory)}
  const reject=Py(inv,2,bad);if(reject.ok)throw Error("40 Robot Attack saved by validator");
  inv=va({...inv,village:{...inv.village,savedDecks:[...valid,bad],activeDeckSlot:2}});localStorage.setItem(tie,JSON.stringify(valid[0]));window.dispatchEvent(new Event("eclissi-shop-changed"));
  return {starters:starters.map(({mother,style,ok,copyLegal,counts})=>({mother,style,ok:ok&&copyLegal,counts})),catalogs:catalogs.map(({id,ok,copyLegal,counts})=>({id,ok:ok&&copyLegal,counts})),exclusiveViolations,invalid:r142DeckReport(bad),boundaries:{minAttack:r142DeckReport(minAttack),maxAttack:r142DeckReport(maxAttack),overAttack:r142DeckReport(overAttack)},reject:reject.reason,active:Di(inv).village.activeDeckSlot}
 }
};
