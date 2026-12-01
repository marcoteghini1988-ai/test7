// Ogni carta in volo corrisponde a un ID realmente mosso dal motore.
// Le coordinate sono quelle della plancia ufficiale (450 × 800).
const position=who=>who==='B'?{
 deck:[370,140],discard:[80,140],hand:[225,115],enemyDeck:[370,548],enemyDiscard:[80,548],enemyHand:[225,650],
 ownSlots:[[185,217],[266,217]],enemySlots:[[185,583],[266,583]],terrain:[225,400]
}:{
 deck:[370,548],discard:[80,548],hand:[225,714],enemyDeck:[370,140],enemyDiscard:[80,140],enemyHand:[225,215],
 ownSlots:[[185,583],[266,583]],enemySlots:[[185,217],[266,217]],terrain:[225,400]
};
const route=(id,from,via,to,options={})=>id?{
 id,from,via,to,delay:0,duration:2.7,origin:'face',destination:'face',...options
}:null;
const valid=routes=>routes.filter(Boolean);
const fan=(count,y)=>Array.from({length:count},(_,i)=>[
 225+(i-(count-1)/2)*(count>5?48:count>3?65:78),y+(i%2)*7
]);

export function strategyCardScene(event){
 const number=Number(event?.cardId?.slice(-2));
 const who=event?.who||'A',p=position(who);
 const f=(count,y=430)=>fan(count,y);
 let routes=[];
 let opponentHand=null,shuffle=null,terrainDeploy=null,discardSpread=null;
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
  default:break;
 }
 return {number,who,p,routes:valid(routes),opponentHand,shuffle,terrainDeploy,discardSpread};
}
