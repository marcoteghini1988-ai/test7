// Robot Attack cross-element combinations; approved print data and per-pair physical Energy cost.
import approvedPrints from "./robotComboApprovedPrints.json" with {type:"json"};
const printByPair=Object.freeze(Object.fromEntries(approvedPrints.map(x=>[x.id,x])));
const rows=[
 // id, rarity, mode, name, cards [name, element, solo HP], bonus/combined nominal HP, effect
 ['s01','Epica','synergy','Mare Elettrico',['Tidal Jet','refrigerant',48],['Arc Spark','ionic',52],30,'area','Extra 30 HP to each operational opposing machine, including Mother.'],
 ['s02','Epica','synergy','Vortice Infernale',['Ember Spiral','plasma',48],['Gale Spiral','aerial',48],24,'burn','Extra 24 HP on the selected target, then 18 HP on each of its next two own turns.'],
 ['s03','Epica','synergy','Prigione Cristallina',['Aqua Resin','refrigerant',50],['Frost Lattice','cryogenic',48],25,'freezeSlot','Extra 25 HP; after actual damage, lock the lowest-index available opposing Robot Attack slot for its next turn.'],
 ['s04','Epica','synergy','Scudo Tellurico',['Basalt Pulse','mineral',50],['Alloy Bastion','metallic',52],25,'shield','Extra 25 HP; grant a 40 HP temporary shield to the living allied machine with the lowest HP fraction, until the next own turn.'],
 ['s05','Epica','synergy','Bufera Artica',['Crystal Volley','cryogenic',48],['White Gale','aerial',50],18,'split','Three additional 18 HP impacts distributed across living opposing machines; individual defense resolution.'],
 ['s06','Leggendaria','synergy','Sciame Fantasma',['Phantom Veil','void',76],['Alloy Swarm','metallic',80],60,'bypass','Additional 60 HP on the opposing Mother, bypassing Support coverage; ordinary Counters still apply.'],
 ['s07','Leggendaria','synergy','Risveglio Magmatico',['Cinder Bloom','plasma',78],['Bedrock Surge','mineral',82],34,'areaBurn','Extra 34 HP to each opposing machine; impacted survivors take 20 HP on their next own turn. Does not occupy the Terrain slot.'],
 ['s08','Leggendaria','synergy','Rifrazione Abissale',['Prism Flash','radiant',78],['Mirror Tide','refrigerant',76],34,'split','Three additional 34 HP impacts distributed across opposing machines; ordinary defenses apply individually.'],
 ['s09','Leggendaria','synergy','Vortice Orbitale',['Orbit Pull','gravity',76],['Cyclone Lance','aerial',80],76,'focus','Additional 76 HP concentrated on the selected legal target.'],
 ['s10','Leggendaria','synergy','Tempesta Crepuscolare',['Dusk Bolt','ionic',82],['Night Pulse','void',76],55,'suppressDefense','Additional 55 HP; after actual damage, suspend the earliest active open Counter for the next enemy turn.'],
 ['b01','Epica','symbiosis','Tempesta Magnetica',['Ferric Halo','metallic',0],['Ion Halo','ionic',0],46,'split','Three 46 HP impacts distributed across opposing machines.'],
 ['b02','Epica','symbiosis','Collasso Tettonico',['Lithic Crown','mineral',0],['Gravity Crown','gravity',0],125,'focus','One 125 HP impact on the chosen legal target.'],
 ['b03','Epica','symbiosis','Shock Termico',['Ember Rift','plasma',0],['Cryo Rift','cryogenic',0],112,'weakenDefense','One 112 HP impact; temporarily suspend the earliest active open Counter for the next enemy turn after actual damage.'],
 ['b04','Epica','symbiosis','Lama Aurora',['Solar Thread','radiant',0],['Gale Thread','aerial',0],42,'split','Three 42 HP impacts distributed among living opposing machines.'],
 ['b05','Epica','symbiosis','Marea Minerale',['Mineral Flood','mineral',0],['Tidal Flow','refrigerant',0],74,'supports','74 HP to each living opposing Support; if none remain, 74 HP to opposing Mother.'],
 ['b06','Leggendaria','symbiosis','Eclissi Assoluta',['Radiant Eclipse','radiant',0],['Umbral Eclipse','void',0],180,'cancelDefense','Suspend the earliest active open Counter for the impact, then one 180 HP attack on the selected legal target; restore the Counter if still active.'],
 ['b07','Leggendaria','symbiosis','Prisma Orbitale',['Luminous Orbit','radiant',0],['Curved Orbit','gravity',0],205,'focus','One 205 HP impact on the selected legal target.'],
 ['b08','Leggendaria','symbiosis','Sarcofago Cristallino',['Frost Casket','cryogenic',0],['Ferric Casket','metallic',0],155,'disableSupport','155 HP on a chosen living opposing Support; after actual damage, suspend its passive until the end of the next opposing turn. If no Support remains, the pair is not playable.'],
 ['b09','Leggendaria','symbiosis','Nucleo Solare',['Flare Core','plasma',0],['Thunder Core','ionic',0],185,'mother','One 185 HP impact on the opposing Mother; normal Support coverage and Counters apply.'],
 ['b10','Leggendaria','symbiosis','Singolarità Oscura',['Void Aperture','void',0],['Singularity Aperture','gravity',0],170,'energyDrain','One 170 HP impact on selected legal target; after actual damage, discard up to two physical opposing Energy cards, with their remaining charges.']
];
const freeze=Object.freeze;
export const ROBOT_COMBO_PAIRS=freeze(rows.map(([id,rarity,mode,name,a,b,damage,effect,description])=>freeze({
 id,rarity,mode,name:printByPair[id].name,nameEn:printByPair[id].nameEn,damage,effect,description:printByPair[id].descriptionEn,descriptionIt:printByPair[id].descriptionIt,comboElementId:b[1],
 cost:printByPair[id].cost, costElement:printByPair[id].costElement,
 cards:freeze([a,b].map(([name,elementId,soloDamage],i)=>freeze({
  ...printByPair[id].cards[i],elementId,soloDamage
 }))),
 durationTurns:1,burnDamage:effect==='burn'?18:effect==='areaBurn'?20:0,burnTurns:effect==='burn'?2:effect==='areaBurn'?1:0,
 shieldHp:effect==='shield'?40:0,splitHits:effect==='split'?3:0,energyDrain:effect==='energyDrain'?2:0
})));
export const ROBOT_COMBO_BY_PAIR=freeze(Object.fromEntries(ROBOT_COMBO_PAIRS.map(p=>[p.id,p])));
export const ROBOT_COMBO_CARDS=freeze(ROBOT_COMBO_PAIRS.flatMap(p=>p.cards.map((c,i)=>freeze({
 id:c.id,name:c.name,nome:c.nome,elementId:c.elementId,attackName:c.attackIt,attackNameEn:c.attackEn,
 rarita:p.rarity,rarity:p.rarity,category:'Robot Attack',categoria:'Supporto',sottotipo:'Robot Attack',kind:'support',
 nativeFace:true,visualPending:false,acquisitionPending:false,balancePending:false,
 // Gameplay validated in the authoritative HP engine; art and dedicated acquisition are approved.
 playable:true,comboPairId:p.id,comboEnergyCost:p.cost,comboCostElement:p.costElement,comboMateId:p.cards[1-i].id,comboMode:p.mode,
 maxCopiesPerDeck:p.rarity==='Epica'?3:2,
 effectProposed:(p.mode==='synergy'?'Da sola: '+c.soloDamage+' HP, senza Energia. Con '+p.cards[1-i].nome+' nello stesso turno: ':'Solo con '+p.cards[1-i].nome+' nella stessa azione: ')+p.name+'. '+p.descriptionIt+(p.cost?' Costo della coppia: '+p.cost+' Energia una sola volta.':''),
 description:(p.mode==='synergy'?'Solo: '+c.soloDamage+' nominal HP. Match '+p.cards[1-i].name+' the same turn. ':'Requires '+p.cards[1-i].name+' together. ')+p.nameEn+': '+p.description+(p.cost?' Pair cost '+p.cost+' Energy once.':''),
 effectSpec:freeze({type:'deployMachine',hp:1,power:0,damageMode:'designed-shot',elementId:c.elementId,durationTurns:1,
  weaponProfile:freeze({pattern:'elemental-combo',comboPairId:p.id,comboMateId:p.cards[1-i].id,comboMode:p.mode,baseDamage:c.soloDamage,
   comboDamage:p.damage,comboEffect:p.effect,durationTurns:1})})
}))));
export const ROBOT_COMBO_BY_ID=freeze(Object.fromEntries(ROBOT_COMBO_CARDS.map(c=>[c.id,c])));
export function robotComboPairFor(id){return ROBOT_COMBO_BY_PAIR[ROBOT_COMBO_BY_ID[id]?.comboPairId]||null;}
/** Rule-level planner: no state mutation, no duplicate activations. Only successfully resolved instances should be supplied. */
export function planRobotCombo(id,resolvedIds=[],{suppressed=false,availablePlays=2,availableSlots=2,pairedAction=false}={}){
 const c=ROBOT_COMBO_BY_ID[id],p=robotComboPairFor(id);
 if(!c)return {ok:false,reason:'unknown'};
 if(p.mode==='symbiosis'){
  if(!pairedAction||!resolvedIds.includes(c.comboMateId)||availablePlays<2||availableSlots<2)
   return {ok:false,reason:'pair-required',soloDamage:0};
  return {ok:true,soloDamage:0,combo:!suppressed,comboDamage:suppressed?0:p.damage,mode:p.mode,effect:p.effect};
 }
 const matched=resolvedIds.includes(c.comboMateId);
 return {ok:true,soloDamage:c.effectSpec.weaponProfile.baseDamage,combo:matched&&!suppressed,
  comboDamage:matched&&!suppressed?p.damage:0,mode:p.mode,effect:p.effect};
}
if(ROBOT_COMBO_PAIRS.length!==20||ROBOT_COMBO_CARDS.length!==40||
 new Set(ROBOT_COMBO_CARDS.map(c=>c.id)).size!==40||
 ROBOT_COMBO_PAIRS.some(p=>p.cards.length!==2||p.cards[0].elementId===p.cards[1].elementId||
 (p.mode==='symbiosis'?p.cards.some(c=>c.soloDamage!==0):p.cards.some(c=>c.soloDamage<=0)))||
 ROBOT_COMBO_PAIRS.filter(p=>p.mode==='synergy').length!==10||
 ROBOT_COMBO_CARDS.filter(c=>c.rarita==='Epica').length!==20||
 ROBOT_COMBO_CARDS.filter(c=>c.rarita==='Leggendaria').length!==20)throw Error('Robot Combo catalog incomplete');

// Runtime-independent deterministic targeting and exact per-pair status intent.
// Actual damage and protection are applied by the official engine, not here.
export function planRobotComboVolley(id,{target=null,targets=[],matched=false,suppressed=false,leader=true}={}){
 const c=ROBOT_COMBO_BY_ID[id],p=robotComboPairFor(id);
 if(!c||!p)return {ok:false,reason:'unknown',hits:[],status:null};
 const living=targets.filter(t=>t&&t.hp>0);
 const primary=target&&living.find(t=>t.kind===target.kind&&t.id===target.id);
 const mother=living.find(t=>t.kind==='part');
 const supports=living.filter(t=>t.kind==='escort');
 const hits=[],push=(t,damage,elementId,phase,bypass=false)=>{
  if(t&&damage>0)hits.push({targetKind:t.kind,targetId:t.id,damage,elementId,phase,bypass});
 };
 if(p.mode==='symbiosis'&&!matched)return {ok:false,reason:'pair-required',hits,status:null};
 if(p.mode==='synergy'){
  if(!primary)return {ok:false,reason:'target-required',hits,status:null};
  push(primary,c.effectSpec.weaponProfile.baseDamage,c.elementId,'solo');
 }
 if(!matched||suppressed||!leader)return {ok:true,hits,status:null,combo:false};
 const elementId=p.comboElementId; // fixed amplifier element, independent of selection order
 const effect=p.effect;
 if(effect==='disableSupport'&&primary?.kind!=='escort')return {ok:false,reason:'support-required',hits:[],status:null};
 if(['area','areaBurn'].includes(effect)){
  for(const t of [...supports,...(mother?[mother]:[])])push(t,p.damage,elementId,'combo',t.kind==='part');
 }else if(effect==='split'){
  const choices=[...supports,...(mother?[mother]:[])];
  for(let i=0;i<p.splitHits&&choices.length;i++)push(choices[i%choices.length],p.damage,elementId,'combo',choices[i%choices.length].kind==='part');
 }else if(effect==='supports'){
  for(const t of supports.length?supports:mother?[mother]:[])push(t,p.damage,elementId,'combo');
 }else if(effect==='bypass'){
  push(mother,p.damage,elementId,'combo',true);
 }else if(effect==='mother'){
  if(supports.length)return {ok:false,reason:'mother-covered',hits:[],status:null};
  push(mother,p.damage,elementId,'combo');
 }else{
  if(!primary)return {ok:false,reason:'target-required',hits:[],status:null};
  push(primary,p.damage,elementId,'combo');
 }
 if(!hits.some(h=>h.phase==='combo'))return {ok:false,reason:'no-target',hits:[],status:null};
 return {ok:true,hits,combo:true,status:{effect,damage:p.burnDamage,turns:p.burnTurns,shieldHp:p.shieldHp,energyDrain:p.energyDrain}};
}
