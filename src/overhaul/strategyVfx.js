import {strategyCardScene} from '../strategyCardRoutes.js';
import {strategyAnimationMs} from '../strategyBattleTiming.js';
import {isOverhaulStrategy,STRATEGY_INHERITANCE_CANDIDATE} from './strategyCatalog.js';
const profiles={
 1:['double-draw','draw',0xffbc72,258,[12,32,13]],2:['trade-three','draw',0xf47751,225,[12,30,17,35,12]],
 3:['inspect-five','search',0x8be9f9,414,[9,24,12]],4:['recover-weapon-top','return',0x8daceb,288,[18,35,12]],
 5:['weigh-three','choose',0xffd15d,336,[11,29,19]],6:['sacrifice-search','sacrifice',0xfa7467,180,[24,55,13]],
 7:['reveal-until-attack','search',0xb1f2aa,392,[8,18,8,18,18]],8:['support-target-boost','boost',0xff8b29,175,[22,38,15]],
 9:['duplicate-evolution','evolve',0xf5ccff,505,[17,37,21,45,29]],10:['enemy-hand-reload','return',0xcb8ef4,312,[10,38,24]],
 11:['character-search','search',0xefd283,417,[10,34,15]],12:['hand-exchange','swap',0x59cbf6,317,[16,25,16,25,16]],
 14:['terrain-recovery','return',0x9be18a,235,[18,48,18]],21:['robot-search','search',0x7cbbff,364,[8,35,18]],
 22:['matching-seven-pair','choose',0x43eac5,478,[10,23,10,23,22]],23:['reciprocal-recovery','swap',0xf4b49b,279,[15,24,15,24,22]],
 24:['chosen-relic','return',0xb4c6e9,267,[18,29,15]],25:['robot-slot-exchange','swap',0xffb76e,202,[26,36,26]],
 26:['borrow-opponent-discard','return',0x9a83ef,216,[21,32,11]],27:['terrain-deployment','deploy',0x70d58a,184,[26,32,31]],
 28:['discard-recycle','recycle',0xc9e2f9,286,[9,18,9,18,9]],29:['fusion-search','search',0xffc65d,451,[14,33,25]],
 30:['terrain-fracture','fracture',0xd7a47d,106,[42,45,22]],31:['first-shot-boost','boost',0xffd258,198,[25,34,12,25,12]],
 32:['five-card-energy-matrix','energy',0x23e4ff,362,[12,30,24,20,36]],33:['clock-drain-storm','storm',0xa5bbff,113,[27,16,34,15,27]],
 34:['robot-suspension','stasis',0xf2a564,150,[26,28,18]],35:['defense-suspension','stasis',0x61d7fc,210,[30,31,12]],
 36:['covered-trap-suspension','stasis',0x9a76c3,139,[20,37,14]],37:['character-suspension','stasis',0xe879d3,187,[20,23,21]],
 38:['energy-removal','drain',0x35c9ff,124,[28,26,12]],39:['element-neutralization','neutral',0xc8ecff,333,[22,29,22]],
 40:['turn-cap-unlock','unlock',0xffda74,460,[14,22,16,22,28]]
};
const sysMeta={command:[0x46f1d8,286],weapons:[0xffac5f,168],generator:[0x4bbdff,237],bridge:[0xa58bff,366]};
export function strategyEffectProfile(id,event={}){
 if(id==='atk-siphon-e'||id==='atk-siphon-l'){const each=id.endsWith('-l');return {id,family:each?'siphon-each':'siphon-split',motion:'siphon',color:each?0xff4e63:0xcd89fa,frequency:each?94:143,haptic:[],utilityAudio:true};}
 if(id==='trap-fusion-denial')return {id,family:'fusion-denial',motion:'fusion-denial',color:0xbf76ff,frequency:286,haptic:[],utilityAudio:true,suppressCardReveal:true};
 if(!isOverhaulStrategy(id)&&id!==STRATEGY_INHERITANCE_CANDIDATE.id)return null;
 const m=/^strategy-(\d{2})(?:-([crel]))?$/.exec(id||'');
 if(m){const p=profiles[+m[1]];if(!p)return null;return {id,family:p[0],motion:p[1],color:p[2],frequency:p[3],haptic:p[4],number:+m[1],tier:m[2]||null,returning:event.kind==='strategy-return'};}
 if(id===STRATEGY_INHERITANCE_CANDIDATE.id)return {id,family:'turn-inheritance',motion:'inherit',color:0x78e6ed,frequency:372,haptic:[12,20,12,40,28],number:null};
 if(/^fusion-ship-/.test(id||''))return {id,family:'fusion-'+id.slice(-3),motion:'fusion',color:0xffca66,frequency:286+id.charCodeAt(id.length-2)*2,haptic:[24,33,24,46,35]};
 if(id==='sys-black-hole')return {id,family:'field-collapse',motion:'collapse',color:0x5c477b,frequency:74,haptic:[48,24,58,32,20]};
 const system=/^sys-(command|weapons|generator|bridge)-(minus|plus)-([crel])$/.exec(id||'');
 if(system){const [col,f]=sysMeta[system[1]],minus=system[2]==='minus',tier='crel'.indexOf(system[3])+1;return {id,family:system[1]+'-'+system[2],motion:system[1]+'-'+system[2],system:system[1],minus,color:minus?0xff745c:col,frequency:(minus?f*.68:f)*(1+.065*tier),haptic:minus?[18+tier*5,24,10+tier*3]:[10,20,16+tier*5],tier};}
 return null;
}
export function isStrategyPresentationCard(id){return id!=='trap-fusion-denial'&&!!strategyEffectProfile(id);}
export function isVisualStrategyEvent(event){
 if(!event?.cardId||!strategyEffectProfile(event.cardId,event))return false;
 if(event.cardId==='trap-fusion-denial')return event.kind==='trap-reveal'&&!!event.blockedCardId?.startsWith('fusion-ship-');
 if(event.cardId==='atk-siphon-e'||event.cardId==='atk-siphon-l')return event.kind==='siphon-strike'&&event.totalSacrificed>0;
 if(event.kind==='fusion')return event.cardId.startsWith('fusion-ship-');
 if(event.kind==='field-reset')return event.cardId==='sys-black-hole';
 return ['strategy','strategy-return'].includes(event.kind);
}
export function strategyPresentationEvents(events=[]){
 // Authoritative normalized events win. Legacy systems without a strategy
 // event still reveal the active card, but do not fabricate successful effects.
 const visual=events.filter(isVisualStrategyEvent),present=new Set(visual.map(e=>e.who+':'+e.cardId));
 const fallback=new Set();return events.flatMap(e=>{
  if(isVisualStrategyEvent(e))return [e];
  if(e.kind==='card'&&/^sys-(command|weapons|generator|bridge)-/.test(e.cardId||'')){
   const key=e.who+':'+e.cardId;if(!present.has(key)&&!fallback.has(key)){fallback.add(key);return [{...e,kind:'strategy',revealOnly:true}];}
  }return [];
 });
}
export function strategyEventDuration(e){
 if(e?.cardId===STRATEGY_INHERITANCE_CANDIDATE.id)return 3900;
 if(e?.kind==='siphon-strike')return 3400;
 if(e?.cardId==='trap-fusion-denial')return 2050;
 if(e?.kind==='fusion')return 3300;
 if(e?.kind==='field-reset')return 3400;
 if(e?.cardId?.startsWith('sys-'))return 2750;
 return strategyAnimationMs(e);
}
const pos=who=>who==='B'?{deck:[370,140],discard:[80,140],hand:[225,115],enemyDeck:[370,548],enemyDiscard:[80,548],enemyHand:[225,714],ownSlots:[[185,217],[266,217]],enemySlots:[[185,583],[266,583]],terrain:[225,400],energy:[395,308]}:
 {deck:[370,548],discard:[80,548],hand:[225,714],enemyDeck:[370,140],enemyDiscard:[80,140],enemyHand:[225,115],ownSlots:[[185,583],[266,583]],enemySlots:[[185,217],[266,217]],terrain:[225,400],energy:[395,492]};
const makeRoute=(id,key,from,via,to,extra={})=>({id,key,from,via,to,duration:2.4,delay:0,origin:'face',destination:'face',...extra});
// All routes are produced from authoritative event IDs; secret cards are
// surrendered as card backs, with ID removed from the rendered output.
function privateRoute(route,event,viewer){
 const n=Number(/^strategy-(\d{2})/.exec(event.cardId)?.[1]);
 if(n===23&&route.key.startsWith('opponent-draw-'))return event.who===viewer;
 if(route.hidden)return true;
 if(event.who===viewer)return false;
 if([1,2,3,5,6,11,21,22,29].includes(n)){
  if(['discard','sacrifice'].includes(route.key))return false;
  if(n===5&&route.selected)return false;
  return true;
 }
 if(n===28&&route.key.startsWith('recycled-draw-'))return true;
 return false;
}
export function strategyPresentationPlan(event,viewer='A'){
 const pr=strategyEffectProfile(event?.cardId,event);if(!pr)return null;
 const who=event.who==='B'?'B':'A',p=pos(who),duration=strategyEventDuration(event);
 let scene=pr.number?strategyCardScene(event):{who,p,routes:[],timerChanges:[],terrainDeploy:null,discardSpread:null};
 scene={...scene,p:scene.p||p};
 let routes=scene.routes||[];
 if(pr.number===8){
  const at=scene.p.ownSlots[event.machineSlot??0]||scene.p.ownSlots[0];
  routes=routes.map(r=>({...r,from:at,to:at}));
 }
 if(pr.motion==='inherit'){
  const at=scene.p.ownSlots[event.targetSlot||0]||scene.p.ownSlots[0],sources=event.sourceCards||[];
  routes=sources.map(({id},i)=>makeRoute(id,'inherit-'+i,p.discard,[225+(i%5-2)*42,411],p.discard,{duration:2.9,delay:Math.min(.5,i*.035)}));
  routes.push(makeRoute(event.targetCardId,'inherit-target',at,[225,415],at,{selected:true,duration:2.9,boost:true,boostLabel:'+'+event.totalTurns}));
 }
 if(pr.motion==='collapse')for(const side of ['A','B']){
  const ids=event.removed?.[side]||[],own=side===who;
  for(let i=0;i<ids.length;i++){const from=(own?p.ownSlots:p.enemySlots)[i%2]||[225,own?570:225];
   routes.push(makeRoute(ids[i],'collapse-'+side+'-'+i,from,[225+(i%2?9:-9),400],own?p.discard:p.enemyDiscard,{duration:2.72,delay:Math.min(.46,i*.065),hidden:true}));
  }
 }
 // Non-command legacy events cannot pretend an effect was applied.
 const targetSide=event.targetSide||((pr.minus)?(who==='A'?'B':'A'):who);
 return {...scene,who,viewer,profile:pr,eventCardId:event.cardId,duration,targetSide,
  system:pr.system,escortSlot:event.escortSlot,sourceSlot:event.sourceSlot,donors:pr.motion==='siphon'?(event.sacrifices||[]).filter(s=>s.cost>0):[],impacts:pr.motion==='siphon'?(event.targets||[]):[],blockedFusion:pr.motion==='fusion-denial'?event.blockedCardId:null,returning:event.kind==='strategy-return',revealOnly:!!event.revealOnly,
  routes:routes.filter(r=>r.id).map((r,i)=>{
   const hidden=privateRoute(r,event,viewer);
   return {...r,id:hidden?null:r.id,key:r.key||'move-'+i,hidden,owner:who,ordinal:i};
  }),
  // Discard spreads refer to public discard piles; no hand/deck identities.
  discardSpread:scene.discardSpread||null,opponentHand:scene.opponentHand||null};
}
