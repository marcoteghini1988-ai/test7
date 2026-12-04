// Ogni carta in volo corrisponde a un ID realmente mosso dal motore.
// Le coordinate sono quelle della plancia ufficiale (450 × 800).
const position=who=>who==='B'?{
 deck:[370,140],discard:[80,140],hand:[225,115],enemyDeck:[370,548],enemyDiscard:[80,548],enemyHand:[225,650],
 ownSlots:[[185,217],[266,217]],enemySlots:[[185,583],[266,583]],terrain:[225,400],energy:[395,308]
}:{
 deck:[370,548],discard:[80,548],hand:[225,714],enemyDeck:[370,140],enemyDiscard:[80,140],enemyHand:[225,215],
 ownSlots:[[185,583],[266,583]],enemySlots:[[185,217],[266,217]],terrain:[225,400],energy:[395,492]
};
const route=(id,from,via,to,options={})=>id?{
 id,from,via,to,delay:0,duration:2.7,origin:'face',destination:'face',...options
}:null;
const valid=routes=>routes.filter(Boolean);
const fan=(count,y)=>Array.from({length:count},(_,i)=>[
 225+(i-(count-1)/2)*(count>5?48:count>3?65:78),y+(i%2)*7
]);

export function strategyCardScene(event){
 const parsed=/^strategy-(\d{2})(?:-([crel]))?$/.exec(event?.cardId||'');
 const number=Number(parsed?.[1]),tier=parsed?.[2]||null;
 const who=event?.who||'A',p=position(who);
 const f=(count,y=430)=>fan(count,y);
 let routes=[];
 let opponentHand=null,shuffle=null,terrainDeploy=null,discardSpread=null;
 let timerChanges=null,turnMarkers=0,suspendedCards=null;
 switch(number){
  case 1:{const drawn=event.drawn||[];
   routes=drawn.map((id,i)=>route(id,p.deck,f(drawn.length,430)[i],
    [p.hand[0]+(i-(drawn.length-1)/2)*54,p.hand[1]],
    {key:`draw-${i}`,origin:'deck',delay:i*.16,duration:2.65}));break;}
  case 2:{const drawn=event.drawn||[];
   routes=[route(event.discardedId,p.hand,[145,490],p.discard,
    {key:'discard',delay:.04,duration:1.55}),
    ...drawn.map((id,i)=>route(id,p.deck,f(drawn.length,430)[i],
     [p.hand[0]+(i-1)*49,p.hand[1]],
     {key:`draw-${i}`,origin:'deck',delay:.52+i*.12,duration:2.28}))];break;}
  case 3:{const revealed=event.revealed||[];
   routes=revealed.map((id,i)=>route(id,p.deck,f(revealed.length,425)[i],
    i===event.choiceIndex?p.hand:p.deck,
    {key:`inspect-${i}`,origin:'deck',destination:i===event.choiceIndex?'face':'deck',
     selected:i===event.choiceIndex,delay:i*.055,duration:2.8}));
   shuffle=p.deck;break;}
  case 4:routes=[route(event.selectedId,p.discard,[225,445],p.deck,
   {key:'recover',destination:'deck',duration:2.75,selected:true})];break;
  case 5:{const seen=event.seen||[];
   routes=seen.map((id,i)=>route(id,p.deck,f(seen.length,425)[i],
    i===event.choiceIndex?p.discard:[p.hand[0]+(i===0?-38:38),p.hand[1]],
    {key:`weigh-${i}`,origin:'deck',selected:i===event.choiceIndex,
     delay:i*.09,duration:2.72}));break;}
  case 6:routes=[route(event.sacrificed,p.hand,[145,465],p.discard,
   {key:'sacrifice',duration:1.65}),
   route(event.searched,p.deck,[225,430],p.hand,
    {key:'search',origin:'deck',selected:true,delay:.65,duration:2.35})];
   shuffle=p.deck;break;
  case 7:{const seen=event.seen||[];
   routes=seen.map((id,i)=>route(id,p.deck,f(seen.length,420)[i],
    [p.hand[0]+(i-(seen.length-1)/2)*45,p.hand[1]],
    {key:`reveal-${i}`,origin:'deck',selected:i===seen.length-1,
     delay:i*.12,duration:2.65}));break;}
  case 8:{const machine=event.machineSlot??0;
   const slot=[machine===1?266:185,583];
   routes=[route(event.weaponCardId,slot,[225,440],slot,
    {key:'boost',selected:true,boost:true,duration:2.8})];break;}
  case 9:routes=[
   route(event.selectedId,[174,p.hand[1]],[160,437],p.discard,
    {key:'duplicate',duration:2.3}),
   route(event.selectedId,[270,p.hand[1]],[260,437],[225,430],
    {key:'original',selected:true,duration:1.65}),
   route(event.evolvedTo,[225,430],[225,430],p.hand,
    {key:'evolved',selected:true,evolved:true,delay:1.48,duration:1.6})];break;
  case 10:{const count=Math.max(1,event.handCount||1);
   const chosen=Math.min(count-1,Math.max(0,event.choiceIndex||0));
   const places=fan(count,p.enemyHand[1]);
   opponentHand={count,chosen,places};
   routes=[route(event.selectedId,places[chosen],
    [(places[chosen][0]+p.enemyDeck[0])/2,(places[chosen][1]+p.enemyDeck[1])/2],p.enemyDeck,
    {key:'returned',selected:true,destination:'deck',delay:.35,duration:2.65})];
   shuffle=p.enemyDeck;break;}
  case 11:case 21:routes=[route(event.selectedId,p.deck,[225,419],p.hand,
   {key:number===11?'character-search':'weapon-search',origin:'deck',selected:true,duration:3.45})];
   shuffle=p.deck;break;
  case 12:{const count=Math.max(1,event.opponentHandCount||1);
   const chosen=Math.min(count-1,Math.max(0,event.choiceIndex||0));
   const places=fan(count,p.enemyHand[1]);opponentHand={count,chosen,places};
   routes=[route(event.ownCard,p.hand,[184,406],places[chosen],
    {key:'give-card',selected:true,duration:3.35}),
    route(event.opponentCard,places[chosen],[266,406],p.hand,
    {key:'receive-card',selected:true,delay:.14,duration:3.25})];break;}
  case 14:case 24:{const recovered=event.recovered||[];
   discardSpread=(event.discardChoices||[]).slice(0,4);
   routes=recovered.map((id,i)=>route(id,p.discard,[number===14?155:238,421],p.hand,
    {key:`recover-${i}`,selected:true,duration:3.4}));break;}
  case 22:{const revealed=event.revealed||[];
   const remaining=[...(event.selected||[])];
   let chosen=0;
   routes=revealed.map((id,i)=>{
    const pick=remaining.indexOf(id),selected=pick>=0;
    if(selected)remaining.splice(pick,1);
    const ordinal=selected?chosen++:0;
    return route(id,p.deck,f(revealed.length,405)[i],selected?
     [p.hand[0]+(ordinal===0?-33:33),p.hand[1]]:p.deck,
     {key:`seven-${i}`,origin:'deck',destination:selected?'face':'deck',
      selected,delay:i*.075,duration:3.5});
   });break;}
  case 23:{const recovered=event.recovered||[],drawn=event.opponentDrawnIds||[];
   routes=[...recovered.map((id,i)=>route(id,p.discard,
    [158+i*50,409],[p.hand[0]+(i-.5)*53,p.hand[1]],
    {key:`reclaim-${i}`,selected:true,delay:i*.11,duration:3.25})),
    ...drawn.map((id,i)=>route(id,p.enemyDeck,[259+i*48,371],
     [p.enemyHand[0]+(i-.5)*53,p.enemyHand[1]],
     {key:`opponent-draw-${i}`,origin:'deck',hidden:true,delay:.45+i*.12,duration:3.05}))];break;}
  case 25:{if(event.kind==='strategy-return'){
    routes=(event.returnCards||[]).map((entry,i)=>{
     const mine=entry.owner===who,from=(mine?p.enemySlots:p.ownSlots)[entry.borrowedSlot]||
      (mine?p.enemySlots:p.ownSlots)[0];
     const to=entry.destroyed?(mine?p.discard:p.enemyDiscard):
      (mine?p.ownSlots:p.enemySlots)[entry.slot]||p.ownSlots[0];
     return route(entry.cardId,from,[i?260:190,402],to,
      {key:`return-${i}`,selected:true,duration:3.1});
    });
   }else{
    const mine=p.ownSlots[event.ownSlot]||p.ownSlots[0];
    const theirs=p.enemySlots[event.opponentSlot]||p.enemySlots[0];
    routes=[route(event.ownWeaponId,mine,[190,407],theirs,
     {key:'weapon-to-opponent',selected:true,duration:3.35}),
     route(event.opponentWeaponId,theirs,[260,407],mine,
     {key:'weapon-to-player',selected:true,delay:.1,duration:3.3})];
   }break;}
  case 26:routes=[route(event.selectedId,p.enemyDiscard,[225,397],p.hand,
   {key:'borrow-opponent-discard',selected:true,duration:3.5})];break;
  case 27:routes=[route(event.selectedId,p.discard,[180,420],p.terrain,
   {key:'deploy-shared-terrain',selected:true,duration:3.3})];
   terrainDeploy=event.selectedId;break;
  case 28:{const recycled=event.recycledIds||[];
   const places=fan(recycled.length,405).map(([x,y],i)=>[
    225+(i-(recycled.length-1)/2)*Math.min(50,280/Math.max(1,recycled.length-1)),y]);
   routes=[...recycled.map((id,i)=>route(id,p.discard,places[i],p.deck,
    {key:`recycle-${i}`,destination:'deck',delay:i*.045,duration:2.9})),
    ...(event.drawn||[]).map((id,i)=>route(id,p.deck,[225,415],p.hand,
     {key:`recycled-draw-${i}`,origin:'deck',selected:true,delay:2.45,duration:2.25}))];
   shuffle=p.deck;break;}
  case 29:routes=[route(event.selectedId,p.deck,[225,410],p.hand,
   {key:'fusion-support-search',origin:'deck',selected:true,duration:3.85})];
   shuffle=p.deck;break;
  case 30:routes=[route(event.terrainCardId,p.terrain,[225,370],
   event.terrainOwner===who?p.discard:p.enemyDiscard,
   {key:'shared-terrain-removal',selected:true,duration:3.7})];break;
  case 31:{const active=event.activeWeapons||[];
   routes=active.map((entry,i)=>{
    const at=p.ownSlots[entry.slot]||p.ownSlots[i%2];
    return route(entry.cardId,at,[175+i*95,434],at,
     {key:`first-shot-boost-${i}`,selected:true,boost:true,
      boostLabel:'+20',boostSubtitle:'PRIMO COLPO · 3 TURNI',delay:i*.2,duration:3.5});
   });turnMarkers=event.turns||3;break;}
  case 32:{const seen=event.seen||[],energies=[...(event.energy||[])],
    weapons=[...(event.Weapons||[])],active=energies.length>0;
   let weaponIndex=0,energyIndex=0;
   routes=seen.map((id,i)=>{
    const e=active?energies.indexOf(id):-1,w=active?weapons.indexOf(id):-1;
    if(e>=0){energies.splice(e,1);const at=energyIndex++;
     return route(id,p.deck,fan(seen.length,406)[i],
      [p.energy[0]-at*19,p.energy[1]],
      {key:`charge-${i}`,origin:'deck',selected:true,delay:i*.07,duration:3.55});}
    if(w>=0){weapons.splice(w,1);const at=weaponIndex++;
     return route(id,p.deck,fan(seen.length,406)[i],p.ownSlots[at%2],
      {key:`fire-setup-${i}`,origin:'deck',selected:true,delay:i*.07,duration:3.2});}
    return route(id,p.deck,fan(seen.length,406)[i],p.deck,
     {key:`shuffle-back-${i}`,origin:'deck',destination:'deck',
      delay:i*.07,duration:3.55});
   });
   if(active)routes.push(...(event.Weapons||[]).map((id,i)=>route(id,
    p.ownSlots[i%2],[225,425],p.discard,
    {key:`fired-to-discard-${i}`,selected:true,delay:2.75+i*.15,duration:2.25})));
   shuffle=p.deck;break;}
  case 33:{const ids=event.discardedEnergyIds||{};
   const all=[...(ids[who]||[]).map((id,i)=>({id,i,own:true})),
    ...(ids[who==='A'?'B':'A']||[]).map((id,i)=>({id,i,own:false}))];
   routes=all.map(({id,i,own},index)=>{
    const from=own?p.discard:p.enemyDiscard;
    return route(id,from,[205+(index%4)*27,395+(i%2)*18],from,
     {key:`energy-count-${index}`,selected:true,delay:index*.07,duration:3.8});
   });timerChanges=(event.affected||[]).map(x=>({...x,seconds:event.seconds}));break;}
  case 34:{if(event.kind==='strategy-return'){
    routes=(event.returnCards||[]).map((entry,i)=>route(entry.cardId,
     [185+i*80,388],[185+i*80,360],p.enemySlots[entry.slot]||p.enemySlots[i%2],
     {key:`weapon-restore-${i}`,selected:true,duration:3.25}));
   }else{
    const affected=event.affectedCards||[];
    routes=affected.map((entry,i)=>route(entry.cardId,
     p.enemySlots[entry.slot]||p.enemySlots[i%2],[185+i*80,385],
     tier==='l'?p.enemyDiscard:[185+i*80,385],
     {key:`weapon-${tier==='l'?'discard':'suspend'}-${i}`,selected:true,
      duration:3.75}));
    suspendedCards=tier==='l'?null:affected.map(x=>x.cardId);
   }break;}
  case 35:case 36:case 37:case 38:{
   const returning=event.kind==='strategy-return';
   const entries=number===38?(event.ids||[]).map(cardId=>({cardId})):
    (returning?event.returnCards:event.affectedCards)||[];
   const discarding=tier==='l'||number===38;
   // Centers of the projected rows, from Character (0) to Energy (5).
   const slot={35:1,36:2,37:0,38:5}[number];
   const source=[225+(slot-2.5)*(who==='A'?60:64),who==='A'?255:318];
   routes=entries.map(({cardId,owner},i)=>{
    const mid=[225+(i-(entries.length-1)/2)*Math.min(86,290/Math.max(1,entries.length-1)),441];
    const target=discarding?(owner===who?p.discard:p.enemyDiscard):mid;
    return route(cardId,returning?mid:source,mid,returning?source:target,{
     key:(returning?'restore':discarding?'discard':'suspend')+'-'+i,
     hidden:number===36,selected:true,duration:2.85,
     delay:i*Math.min(.14,.53/Math.max(1,entries.length-1))
    });
   });
   break;}
  default:break;
 }
 return {number,tier,who,p,routes:valid(routes),opponentHand,shuffle,
  terrainDeploy,discardSpread,timerChanges,turnMarkers,suspendedCards};
}
