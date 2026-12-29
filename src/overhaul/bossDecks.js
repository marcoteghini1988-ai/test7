import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {officialBossMotherShip} from '../officialBossMotherShips.js';
import {LEGENDARY_MOTHER_PROFILES} from '../fleetNext/motherBalance.js';
import {SHIP_RARITIES,rarityIndex,nativeMotherRarity,rarityUnlockedAtSector,combatLevelForRarity} from '../fleetNext/shipRarity.js';
import {activeFleetElements,FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import {npcSupportRoster} from '../fleetNext/supportCampaign.js';
import {cardCopyLimit} from '../fleetNext/rules.js';
import {energyIdForRarity} from '../fleetNext/energyCards.js';
import {OFFICIAL_CARD_CATALOG,OFFICIAL_CARD_BY_ID,categoryOf} from './progressionCatalog.js';
import {validateOfficialDeck} from './starterDecks.js';
// Cardinality plans by official mother profile. The boss commander is installed
// by the modern engine (fixed); never spend a draw slot on a second Character.
const P=(weapons,energy,counter,strategy,terrain,terrainMode,signature)=>Object.freeze({weapons,energy,counter,strategy,terrain,terrainMode,signature});
const PLAN=Object.freeze({
 // First Guardian: builder below swaps two off-element Energy for ionic cards; final 22 RA / 4 Energy.
 N00:P(20,6,6,5,3,'equilibrato','conserva energia e alterna offensive e difese'),
 C01:P(17,11,4,5,3,'offensivo','pressione Fuoco e recupero delle Robot Attack'),
 C02:P(16,11,5,5,3,'offensivo','colpi Acqua e controllo delle difese'),
 C03:P(12,11,6,8,3,'equilibrato','disturbo con sospensioni, pescate e controllo del campo'),
 R01:P(16,11,5,5,3,'offensivo','Robot Attack Metallo con Armeria Binaria'),
 R02:P(10,12,9,6,3,'difensivo','energia Fulmine e preservazione dei supporti'),
 R04:P(10,10,11,6,3,'difensivo','contrattacchi e difesa prolungata Ombra/Terra'),
 E01:P(10,10,10,7,3,'difensivo','difesa, ghiaccio e sospensione avversaria'),
 E02:P(17,11,4,5,3,'offensivo','pressione Vento e disturbo del Terreno'),
 L01:P(13,10,7,7,3,'equilibrato','tattica Luce, sacrificio e fusione dei supporti'),
 L03:P(9,10,13,5,3,'difensivo','corazza Terra, muri, reazioni e sostegno'),
 L04:P(13,12,7,5,3,'equilibrato','acqua/luce, energia, difese e fusione')
});
const preferredStrategy={N00:[1,4,30],C01:[1,4,40],C02:[35,38,4],C03:[34,37,38,30],R01:[4,1,40],R02:[35,14,1],R04:[34,35,14],E01:[34,35,37,30],E02:[30,4,40],L01:[34,37,38],L03:[34,35,30],L04:[1,14,38]};
const counterSignatures={N00:['D09','D17','D23'],C01:['D06','D17'],C02:['D08','D03'],C03:['D15','D22','D12'],R01:['D14','D05'],R02:['D09','D23'],R04:['D15','D17','D05'],E01:['D07','D04','D19'],E02:['D11','D19'],L01:['D12','D13'],L03:['D10','D14','D05','D04'],L04:['D08','D23','D18']};
const stableRank=(a,b)=>b.score-a.score||a.card.id.localeCompare(b.card.id);
const weaponType=c=>c.effectSpec?.type==='deployMachine';
function characteristics(planetId,override={}){
 const p=PHASE16A_CAMPAIGN_PLANETS.find(x=>x.id===Number(planetId));if(!p)throw Error('Regione boss inesistente');
 const shipId=officialBossMotherShip(p.id);
 if(override.shipId&&override.shipId!==shipId)throw Error('Madre diversa dall’identità ufficiale del boss');
 const sector=p.order*10,stage=rarityUnlockedAtSector(sector),native=nativeMotherRarity(shipId);
 const rarity=override.rarity||SHIP_RARITIES[Math.max(rarityIndex(stage),rarityIndex(native))];
 if(!SHIP_RARITIES.includes(rarity)||rarityIndex(rarity)<rarityIndex(native))throw Error('Rarità del boss non valida');
 const level=override.level??combatLevelForRarity(shipId,rarity);
 const supports=override.supportRoster||npcSupportRoster(shipId,'campaign',sector);
 const elements=activeFleetElements(shipId,level);
 const own=[...new Set([...elements,...supports.map(s=>s.elementId).filter(Boolean)])];
 return {p,shipId,rarity,level,supports,elements,own,plan:PLAN[shipId]};
}
function affinity(c,own){const idx=own.indexOf(c.elementId);return idx>=0?(idx===0?18:11):0;}
function scoreWeapon(c,ctx){
 const spec=c.effectSpec||{},mode=spec.damageMode||'',duration=spec.durationTurns||spec.weaponProfile?.durationTurns||1;
 const base=affinity(c,ctx.own)+rarityIndex(c.rarita)*4;
 const attack=['assalto','pressione','precisione'].includes(LEGENDARY_MOTHER_PROFILES[ctx.shipId].role);
 const defensive=ctx.plan.counter>=9;
 const conditional=['sequence','discard-attacks','escort-count'].includes(mode)||/sonda-ionica|impattatore-folgorico/.test(c.id);
 return base+(attack&&duration>1?3:0)+(defensive&&duration>1?4:0)-(conditional?12:0)
  +(ctx.supports.some(s=>s.skillId==='weapon-double')&&duration>1?4:0);
}
function scoreCounter(c,ctx){
 return rarityIndex(c.rarita)*4+affinity(c,ctx.own)+
  (counterSignatures[ctx.shipId]?.includes(c.counterFamily)?14:0)+
  (c.counterFamily==='D18'&&ctx.supports.length!==2||c.counterFamily==='D08'&&!ctx.supports.length?-30:0);
}
function scoreStrategy(c,ctx){
 const s=c.effectSpec||{};let score=rarityIndex(c.rarita)*3;
 if(s.type==='approvedStrategy')score+=preferredStrategy[ctx.shipId]?.includes(s.number)?16:0;
 if(s.type==='systemModifier')score+=s.operation==='disable'&&ctx.plan.strategy>=7?8:3;
 if(s.type==='siphonStrike')score+=ctx.supports.length>0&&(ctx.shipId==='L01'||ctx.shipId==='L04')?13:-100;
 if(s.type==='shipFusion')score+=ctx.supports.some(x=>x.rarita==='Leggendaria'&&x.shipModelId===s.shipId)?25:-100;
 return score;
}
function rotateRanked(pool,scorer,seed=0){
 const entries=pool.map(c=>({card:c,score:scorer(c)})).sort(stableRank);
 if(!seed)return entries.map(x=>x.card);
 const out=[];
 for(let i=0;i<entries.length;){let j=i+1;while(j<entries.length&&entries[j].score===entries[i].score)j++;
  const group=entries.slice(i,j),offset=Math.abs(Math.floor(seed))%group.length;
  out.push(...group.slice(offset),...group.slice(0,offset));i=j;}
 return out.map(x=>x.card);
}
export function buildBossDeck(planetId,override={}){
 const ctx=characteristics(planetId,override),maxTier=rarityIndex(ctx.rarity),seed=override.seed||0;
 const valid=OFFICIAL_CARD_CATALOG.filter(c=>!c.expansion&&c.pool!=='boss'&&categoryOf(c)!=='Personaggio'&&rarityIndex(c.rarita)<=maxTier);
 const counts={},ids=[];
 const add=(id)=>{const c=OFFICIAL_CARD_BY_ID[id];if(!c||(counts[id]||0)>=cardCopyLimit(id)||ids.length>=40)return false;ids.push(id);counts[id]=(counts[id]||0)+1;return true;};
 const catCount=category=>ids.filter(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])===category).length;
 function fill(category,total,pool,maxEach=2){
  for(let pass=1;pass<=5&&catCount(category)<total;pass++){
   for(const c of pool){
    if(catCount(category)>=total)break;
    if((counts[c.id]||0)<Math.min(cardCopyLimit(c.id),maxEach+pass-1))add(c.id);
   }
  }
  if(catCount(category)!==total)throw Error('Mazzo boss incompleto: '+ctx.p.name+' '+category);
 }
 // Deliberately include compatible energy first, lower tiers when necessary;
 // each element's cards respect canonical copy caps.
 for(const element of ctx.own){for(let i=0;i<Math.min(4,ctx.plan.energy);i++){if(catCount('Energia')>=ctx.plan.energy)break;add(energyIdForRarity(element,ctx.rarity));}}
 const energies=rotateRanked(valid.filter(c=>categoryOf(c)==='Energia'),c=>affinity(c,ctx.own)+rarityIndex(c.rarita)*3,seed);
 fill('Energia',ctx.plan.energy,energies,4);
 const attacks=rotateRanked(valid.filter(weaponType),c=>scoreWeapon(c,ctx),seed);
 const thematic=attacks.filter(c=>ctx.own.includes(c.elementId));
 const themedTarget=Math.min(Math.ceil(ctx.plan.weapons*.65),thematic.reduce((n,c)=>n+cardCopyLimit(c.id),0));
 for(let pass=0;catCount('Robot Attack')<themedTarget&&pass<5;pass++){
  for(const c of thematic){if(catCount('Robot Attack')>=themedTarget)break;add(c.id);}
 }
 fill('Robot Attack',ctx.plan.weapons,attacks,2);
 const counters=rotateRanked(valid.filter(c=>categoryOf(c)==='Counter'&&
  !(c.counterFamily==='D08'&&!ctx.supports.length)&&!(c.counterFamily==='D18'&&ctx.supports.length!==2)),c=>scoreCounter(c,ctx),seed);
 fill('Counter',ctx.plan.counter,counters,2);
 const strategies=rotateRanked(valid.filter(c=>categoryOf(c)==='Strategia'&&scoreStrategy(c,ctx)>-50),c=>scoreStrategy(c,ctx),seed);
 fill('Strategia',ctx.plan.strategy,strategies,2);
 const terrains=rotateRanked(valid.filter(c=>categoryOf(c)==='Terreno'),c=>affinity(c,ctx.own)+rarityIndex(c.rarita)*5+(c.variant===ctx.plan.terrainMode?11:0),seed);
 fill('Terreno',ctx.plan.terrain,terrains,2);
 // First boss only: following the printed three-turn Soreno duration,
 // replace two normally off-element Energy draws with his own ionic RA.
 // Do not touch HP, damage, the other eleven boss lists or AI score rules.
 if(ctx.p.id===1&&ctx.rarity==='Comune'){
  const additions=['weapon-base-ionic-02','weapon-base-ionic-03'];
  for(const replacement of additions){
   const at=ids.findIndex(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])==='Energia'&&!ctx.own.includes(OFFICIAL_CARD_BY_ID[id].elementId));
   if(at<0||(counts[replacement]||0)>=cardCopyLimit(replacement))continue;
   counts[ids[at]]--;ids[at]=replacement;counts[replacement]=(counts[replacement]||0)+1;
  }
 }
 const error=validateOfficialDeck(ids);if(error||ids.length!==40)throw Error('Mazzo boss '+ctx.p.name+': '+error);
 return Object.freeze(ids);
}
export function bossDeckIdentity(planetId,override={}){
 const c=characteristics(planetId,override);
 const cards=buildBossDeck(planetId,override);
 const composition=Object.fromEntries(['Robot Attack','Energia','Counter','Strategia','Terreno'].map(k=>[k,cards.filter(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])===k).length]));
 return {planetId:c.p.id,shipId:c.shipId,rarity:c.rarity,role:LEGENDARY_MOTHER_PROFILES[c.shipId].role,
  signature:c.plan.signature,compatibleElements:[...c.own],supportIds:c.supports.map(x=>x.shipModelId),plan:{...c.plan,weapons:composition['Robot Attack'],energy:composition.Energia,counter:composition.Counter,strategy:composition.Strategia,terrain:composition.Terreno},cards};
}
// Optional additive scorer for autoFleetTurn: caller has already performed
// engine availability/turn legality; this NEVER changes the validation order,
// damage or card rules, only CPU choice priority.
export function bossAiScoreAdjustment(battle,who,def){
 if(who!=='B'||!battle?.bossId||!def)return 0;
 let ctx;try{const mother=battle.sides.B.ships[0];ctx=characteristics(battle.bossId,{shipId:mother.id,rarity:mother.rarita||undefined,level:mother.level,supportRoster:battle.sides.B.escorts||[]});}catch{return 0;}
 const ownHp=(battle.sides.B.ships[0].hp||0)/Math.max(1,battle.sides.B.ships[0].maxHp||1),cat=categoryOf(def);
 if(cat==='Energia')return ctx.own.includes(def.elementId)?1:0;
 if(cat==='Robot Attack')return Math.min(3,(ctx.plan.weapons>=16?2:0)+(ctx.own.includes(def.elementId)?1:0));
 if(cat==='Counter')return ctx.plan.counter>=9?(ownHp<.65?6:4):counterSignatures[ctx.shipId]?.includes(def.counterFamily)?2:0;
 if(cat==='Strategia')return Math.min(4,Math.max(0,scoreStrategy(def,ctx)>14?3:ctx.plan.strategy>=7?2:0));
 if(cat==='Terreno')return ctx.own.includes(def.elementId)?(def.variant===ctx.plan.terrainMode?5:3):0;
 return 0;
}
export const BOSS_DECKS=Object.freeze(Object.fromEntries(PHASE16A_CAMPAIGN_PLANETS.map(p=>[p.id,Object.freeze(bossDeckIdentity(p.id))])));
