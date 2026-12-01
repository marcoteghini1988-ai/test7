// Ogni carta in volo corrisponde a un ID realmente mosso dal motore.
// Le coordinate sono quelle della plancia ufficiale (450 × 800).
const position=who=>who==='B'?{
 deck:[370,140],discard:[80,140],hand:[225,115],enemyDeck:[370,548],enemyHand:[225,650]
}:{
 deck:[370,548],discard:[80,548],hand:[225,714],enemyDeck:[370,140],enemyHand:[225,215]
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
 let opponentHand=null,shuffle=null;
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
  default:break;
 }
 return {number,who,p,routes:valid(routes),opponentHand,shuffle};
}
